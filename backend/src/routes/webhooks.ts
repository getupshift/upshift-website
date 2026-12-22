import { Hono } from "hono";
import crypto from "node:crypto";
import { webhookContactPayloadSchema } from "../../../shared/schemas/index.js";
import { env } from "../config/env.js";
import { getAdminClient } from "../lib/supabase.js";
import { ensureConfigured, fail, ok, zodFieldErrors } from "../lib/http.js";
import { getClientIp, timingSafeEqualStr } from "../lib/security.js";
import { checkRateLimit } from "../lib/rateLimit.js";
import { logActivity, notifyRoles } from "../lib/audit.js";

export const webhookRoutes = new Hono();

/**
 * Accepts validated payloads directly from the UNTOUCHED public site's
 * existing `/api/contact` route when CONTACT_WEBHOOK_URL points here.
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

  const insertData: Record<string, unknown> =
    payload.type === "consultation"
      ? {
          reference_id: referenceId,
          full_name: payload.name,
          phone: payload.phone,
          required_service: payload.needs.join(", "),
          description: `Free consultation requested via homepage card. Needs: ${payload.needs.join(", ")}.`,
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
          required_service: payload.service,
          budget_range: payload.budget || null,
          description: payload.description,
          source: "website_contact",
          status: "new",
          consent_accepted: payload.consentAccepted ?? true,
          consent_timestamp: payload.submittedAt || new Date().toISOString(),
        };

  const { data: lead, error } = await db
    .from("leads")
    .insert(insertData)
    .select("id, reference_id, full_name, required_service")
    .single();

  if (error || !lead) {
    return fail(c, 500, "DB_ERROR", "Failed to save incoming lead.");
  }

  await db.from("lead_activities").insert({
    lead_id: lead.id,
    actor_id: null,
    activity_type: "created",
    summary: `Lead received via ${payload.type === "consultation" ? "Homepage Consultation Card" : "Website Contact Form"} (${referenceId}).`,
  });

  await logActivity({
    actorId: null,
    action: "lead.received",
    entityType: "lead",
    entityId: lead.id,
    summary: `New public lead: ${lead.full_name} — ${lead.required_service}.`,
    ip,
  });

  await notifyRoles({
    roleSlugs: ["super_admin", "admin"],
    type: "lead_new",
    title: `New lead: ${lead.full_name}`,
    body: `${lead.required_service} (${referenceId})`,
    link: `/leads/${lead.id}`,
  });

  return ok(c, { leadId: lead.id, referenceId }, 201);
});
