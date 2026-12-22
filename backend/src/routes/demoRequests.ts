import { Hono } from "hono";
import { updateDemoRequestSchema } from "../../../shared/schemas/index.js";
import { DEMO_REQUEST_STATUS_META, PREFERRED_CONTACT_LABELS, type DemoRequestStatus } from "../../../shared/constants.js";
import { getAdminClient } from "../lib/supabase.js";
import { buildMeta, fail, ok, parsePagination, zodFieldErrors } from "../lib/http.js";
import { csvCell, getClientIp } from "../lib/security.js";
import { logActivity } from "../lib/audit.js";
import { mapDemoRequest } from "../lib/mappers.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

export const demoRequestsRoutes = new Hono();

demoRequestsRoutes.use("*", requireAuth);

const DEMO_SELECT =
  "id, reference_id, name, business_email, company, product_id, product_name, product_slug, requirements, preferred_contact_method, contact_detail, status, internal_notes, assigned_to, consent_accepted, consent_timestamp, source_page, created_at, updated_at, assignee:profiles!demo_requests_assigned_to_fkey(id, full_name, email)";

demoRequestsRoutes.get("/", requirePermission("leads.read"), async (c) => {
  const db = getAdminClient();
  const { page, pageSize, from, to } = parsePagination(c);
  const search = c.req.query("search")?.trim() || "";
  const status = c.req.query("status")?.trim() || "";
  const productSlug = c.req.query("productSlug")?.trim() || "";

  let query = db.from("demo_requests").select(DEMO_SELECT, { count: "exact" });
  if (status && status !== "all") query = query.eq("status", status);
  if (productSlug && productSlug !== "all") query = query.eq("product_slug", productSlug);
  if (search) {
    const safe = search.replace(/[%,()]/g, "");
    query = query.or(
      `name.ilike.%${safe}%,business_email.ilike.%${safe}%,company.ilike.%${safe}%,product_name.ilike.%${safe}%,reference_id.ilike.%${safe}%`
    );
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) return fail(c, 500, "DB_ERROR", "Failed to load demo requests.");

  return ok(
    c,
    (data ?? []).map((r) => mapDemoRequest(r as Record<string, unknown>)),
    200,
    buildMeta(page, pageSize, count ?? 0)
  );
});

demoRequestsRoutes.get("/export", requirePermission("leads.export"), async (c) => {
  const db = getAdminClient();
  const status = c.req.query("status")?.trim() || "";
  let query = db
    .from("demo_requests")
    .select(DEMO_SELECT)
    .order("created_at", { ascending: false })
    .limit(5000);
  if (status && status !== "all") query = query.eq("status", status);

  const { data, error } = await query;
  if (error) return fail(c, 500, "DB_ERROR", "Failed to export demo requests.");

  const headers = [
    "Reference ID",
    "Name",
    "Business Email",
    "Company",
    "Product",
    "Preferred Contact",
    "Contact Detail",
    "Requirements",
    "Status",
    "Assigned To",
    "Internal Notes",
    "Consent Timestamp",
    "Source Page",
    "Received At",
  ];

  const rows = (data ?? []).map((r) => {
    const dr = mapDemoRequest(r as Record<string, unknown>);
    return [
      dr.referenceId ?? "",
      dr.name,
      dr.businessEmail,
      dr.company,
      dr.productName,
      PREFERRED_CONTACT_LABELS[dr.preferredContactMethod] ?? dr.preferredContactMethod,
      dr.contactDetail ?? "",
      dr.requirements,
      DEMO_REQUEST_STATUS_META[dr.status as DemoRequestStatus]?.label ?? dr.status,
      dr.assignedMember?.fullName ?? "",
      dr.internalNotes ?? "",
      dr.consentTimestamp ?? "",
      dr.sourcePage ?? "",
      dr.createdAt,
    ]
      .map(csvCell)
      .join(",");
  });

  const auth = c.get("auth");
  await logActivity({
    actorId: auth.user.id,
    action: "demo_requests.exported",
    entityType: "demo_request",
    summary: `Exported ${rows.length} demo request(s) to CSV.`,
    ip: getClientIp(c.req.raw.headers),
  });

  const csv = [headers.map(csvCell).join(","), ...rows].join("\r\n");
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="upshift-demo-requests-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
});

demoRequestsRoutes.patch("/:id", requirePermission("leads.write"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateDemoRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid demo request update.", zodFieldErrors(parsed.error.issues));
  }

  const patch: Record<string, unknown> = {};
  if (parsed.data.status !== undefined) patch.status = parsed.data.status;
  if (parsed.data.internalNotes !== undefined) patch.internal_notes = parsed.data.internalNotes;
  if (parsed.data.assignedTo !== undefined) patch.assigned_to = parsed.data.assignedTo;

  const db = getAdminClient();
  const { data, error } = await db
    .from("demo_requests")
    .update(patch)
    .eq("id", id)
    .select(DEMO_SELECT)
    .maybeSingle();

  if (error || !data) return fail(c, 404, "NOT_FOUND", "Demo request not found.");

  await logActivity({
    actorId: auth.user.id,
    action: "demo_request.updated",
    entityType: "demo_request",
    entityId: id,
    summary: `Updated demo request for ${data.name} (${data.product_name}).`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, mapDemoRequest(data as Record<string, unknown>));
});

demoRequestsRoutes.delete("/:id", requirePermission("leads.delete"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const db = getAdminClient();
  const { data: existing } = await db
    .from("demo_requests")
    .select("name, product_name")
    .eq("id", id)
    .maybeSingle();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Demo request not found.");

  const { error } = await db.from("demo_requests").delete().eq("id", id);
  if (error) return fail(c, 500, "DB_ERROR", "Failed to delete demo request.");

  await logActivity({
    actorId: auth.user.id,
    action: "demo_request.deleted",
    entityType: "demo_request",
    entityId: id,
    summary: `Deleted demo request from ${existing.name} (${existing.product_name}).`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, { deleted: true });
});
