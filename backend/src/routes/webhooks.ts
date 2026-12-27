import { Hono } from "hono";
import crypto from "node:crypto";
import { webhookContactPayloadSchema } from "../../../shared/schemas/index.js";
import { DIVISION_META, type Division } from "../../../shared/constants.js";
import { env } from "../config/env.js";
import { getAdminClient } from "../lib/supabase.js";
import { ensureConfigured, fail, ok, zodFieldErrors } from "../lib/http.js";
import { getClientIp, timingSafeEqualStr } from "../lib/security.js";
import { checkRateLimit } from "../lib/rateLimit.js";
import { logActivity, notifyRoles } from "../lib/audit.js";

export const webhookRoutes = new Hono();

function inferDivision(serviceText: string): Division {
  const s = serviceText.toLowerCase();
  if (
    s.includes("voice") ||
    s.includes("whatsapp") ||
    s.includes("reception") ||
    s.includes("appointment") ||
    s.includes("ai customer support") ||
    s.includes("ai agent") ||
    s.includes("upshift chat")
  ) {
    return "ai";
  }
  if (
    s.includes("automation") ||
    s.includes("chatbot") ||
    s.includes("workflow") ||
    s.includes("crm") ||
    s.includes("enquiry") ||
    s.includes("lead") ||
    s.includes("erp")
  ) {
    return "automate";
  }
  if (
    s.includes("website") ||
    s.includes("landing page") ||
    s.includes("ui/ux") ||
    s.includes("redesign") ||
    s.includes("brand") ||
    s.includes("graphic") ||
    s.includes("web dev") ||
    s.includes("e-commerce")
  ) {
    return "studio";
  }
  return "parent";
}

/**
 * Accepts validated payloads directly from the public site's `/api/contact` route
 * (parent, Studio, Automate, AI, and homepage consultation card).
 */
webhookRoutes.post("/contact", async (c) => {
  const unconf = ensureConfigured(c);
  if (unconf) return unconf;

  const ip = getClientIp(c.req.raw.headers);
  const limit = await checkRateLimit(`webhook:contact:${ip}`, 30, 10 * 60_000, 10 * 60_000);
  if (!limit.allowed) {
    return fail(c, 429, "RATE_LIMITED", "Webhook rate limit exceeded.");
  }

  if (!env.contactWebhookSecret) {
    return fail(
      c,
      503,
      "WEBHOOK_SECRET_MISSING",
      "CONTACT_WEBHOOK_SECRET must be set in backend/.env to accept public lead webhooks securely."
    );
  }

  const authHeader = c.req.header("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !timingSafeEqualStr(token, env.contactWebhookSecret)) {
    return fail(c, 401, "UNAUTHORIZED", "Invalid webhook secret.");
  }

  const body = await c.req.json().catch(() => null);
  const parsed = webhookContactPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid contact webhook payload.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const payload = parsed.data;
  const referenceId =
    payload.referenceId || `UP-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const resolvedDivision: Division =
    payload.division ??
    inferDivision(payload.type === "consultation" ? payload.needs.join(", ") : payload.service);
  const divisionLabel = DIVISION_META[resolvedDivision]?.label ?? "UPSHIFT";

  const insertData: Record<string, unknown> =
    payload.type === "consultation"
      ? {
          reference_id: referenceId,
          full_name: payload.name,
          phone: payload.phone,
          division: resolvedDivision,
          required_service: payload.needs.join(", "),
          description: `Free consultation requested via homepage card. Needs: ${payload.needs.join(", ")}.`,
          metadata: payload.sourcePage ? { sourcePage: payload.sourcePage } : {},
          source: "consultation_card",
          status: "new",
          consent_accepted: true,
          consent_timestamp: payload.submittedAt || new Date().toISOString(),
        }
      : {
          reference_id: referenceId,
          full_name: payload.name,
          company: payload.businessName,
          email: payload.email.toLowerCase(),
          phone: payload.phone || null,
          division: resolvedDivision,
          required_service: payload.service,
          budget_range: payload.budget || null,
          description: payload.description,
          metadata: {
            ...(payload.timeline ? { timeline: payload.timeline } : {}),
            ...(payload.existingTools ? { existingTools: payload.existingTools } : {}),
            ...(payload.businessProblem ? { businessProblem: payload.businessProblem } : {}),
            ...(payload.expectedUsage ? { expectedUsage: payload.expectedUsage } : {}),
            ...(payload.additionalInfo ? { additionalInfo: payload.additionalInfo } : {}),
            ...(payload.sourcePage ? { sourcePage: payload.sourcePage } : {}),
          },
          source: "website_contact",
          status: "new",
          consent_accepted: payload.consentAccepted ?? true,
          consent_timestamp: payload.submittedAt || new Date().toISOString(),
        };

  const { data: lead, error } = await db
    .from("leads")
    .insert(insertData)
    .select("id, reference_id, full_name, division, required_service")
    .single();

  if (error || !lead) {
    return fail(c, 500, "DB_ERROR", "Failed to save incoming lead.");
  }

  await db.from("lead_activities").insert({
    lead_id: lead.id,
    actor_id: null,
    activity_type: "created",
    summary: `Lead received via ${divisionLabel} (${payload.type === "consultation" ? "Consultation Card" : "Inquiry Form"}, ${referenceId}).`,
  });

  await logActivity({
    actorId: null,
    action: "lead.received",
    entityType: "lead",
    entityId: lead.id,
    summary: `New ${divisionLabel} lead: ${lead.full_name} — ${lead.required_service}.`,
    ip,
  });

  await notifyRoles({
    roleSlugs: ["super_admin", "admin"],
    type: "lead_new",
    title: `New ${DIVISION_META[resolvedDivision].shortLabel} lead: ${lead.full_name}`,
    body: `${lead.required_service} (${referenceId})`,
    link: `/leads/${lead.id}`,
  });

  return ok(c, { leadId: lead.id, referenceId, division: resolvedDivision }, 201);
});
