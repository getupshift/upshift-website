import { Hono } from "hono";
import { updateWaitlistSchema } from "../../../shared/schemas/index.js";
import { WAITLIST_STATUS_META, type WaitlistStatus } from "../../../shared/constants.js";
import { getAdminClient } from "../lib/supabase.js";
import { buildMeta, fail, ok, parsePagination, zodFieldErrors } from "../lib/http.js";
import { csvCell, getClientIp } from "../lib/security.js";
import { logActivity } from "../lib/audit.js";
import { mapWaitlistEntry } from "../lib/mappers.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

export const waitlistRoutes = new Hono();

waitlistRoutes.use("*", requireAuth);

waitlistRoutes.get("/", requirePermission("leads.read"), async (c) => {
  const db = getAdminClient();
  const { page, pageSize, from, to } = parsePagination(c);
  const search = c.req.query("search")?.trim() || "";
  const status = c.req.query("status")?.trim() || "";
  const productSlug = c.req.query("productSlug")?.trim() || "";

  let query = db.from("product_waitlist").select("*", { count: "exact" });
  if (status && status !== "all") query = query.eq("status", status);
  if (productSlug && productSlug !== "all") query = query.eq("product_slug", productSlug);
  if (search) {
    const safe = search.replace(/[%,()]/g, "");
    query = query.or(
      `email.ilike.%${safe}%,name.ilike.%${safe}%,company.ilike.%${safe}%,product_name.ilike.%${safe}%`
    );
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) return fail(c, 500, "DB_ERROR", "Failed to load waitlist entries.");

  return ok(
    c,
    (data ?? []).map((r) => mapWaitlistEntry(r as Record<string, unknown>)),
    200,
    buildMeta(page, pageSize, count ?? 0)
  );
});

waitlistRoutes.get("/export", requirePermission("leads.export"), async (c) => {
  const db = getAdminClient();
  const productSlug = c.req.query("productSlug")?.trim() || "";
  let query = db
    .from("product_waitlist")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5000);
  if (productSlug && productSlug !== "all") query = query.eq("product_slug", productSlug);

  const { data, error } = await query;
  if (error) return fail(c, 500, "DB_ERROR", "Failed to export waitlist.");

  const headers = [
    "Email",
    "Name",
    "Company",
    "Product",
    "Product Slug",
    "Status",
    "Notes",
    "Consent Timestamp",
    "Source Page",
    "Joined At",
  ];

  const rows = (data ?? []).map((r) => {
    const entry = mapWaitlistEntry(r as Record<string, unknown>);
    return [
      entry.email,
      entry.name ?? "",
      entry.company ?? "",
      entry.productName,
      entry.productSlug,
      WAITLIST_STATUS_META[entry.status as WaitlistStatus]?.label ?? entry.status,
      entry.notes ?? "",
      entry.consentTimestamp ?? "",
      entry.sourcePage ?? "",
      entry.createdAt,
    ]
      .map(csvCell)
      .join(",");
  });

  const auth = c.get("auth");
  await logActivity({
    actorId: auth.user.id,
    action: "waitlist.exported",
    entityType: "product_waitlist",
    summary: `Exported ${rows.length} waitlist entry(ies) to CSV.`,
    ip: getClientIp(c.req.raw.headers),
  });

  const csv = [headers.map(csvCell).join(","), ...rows].join("\r\n");
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="upshift-waitlist-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
});

waitlistRoutes.patch("/:id", requirePermission("leads.write"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateWaitlistSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid waitlist update.", zodFieldErrors(parsed.error.issues));
  }

  const patch: Record<string, unknown> = {};
  if (parsed.data.status !== undefined) patch.status = parsed.data.status;
  if (parsed.data.notes !== undefined) patch.notes = parsed.data.notes;

  const db = getAdminClient();
  const { data, error } = await db
    .from("product_waitlist")
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error || !data) return fail(c, 404, "NOT_FOUND", "Waitlist entry not found.");

  await logActivity({
    actorId: auth.user.id,
    action: "waitlist.updated",
    entityType: "product_waitlist",
    entityId: id,
    summary: `Updated waitlist entry ${data.email} (${data.product_name}).`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, mapWaitlistEntry(data as Record<string, unknown>));
});

waitlistRoutes.delete("/:id", requirePermission("leads.delete"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const db = getAdminClient();
  const { data: existing } = await db
    .from("product_waitlist")
    .select("email, product_name")
    .eq("id", id)
    .maybeSingle();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Waitlist entry not found.");

  const { error } = await db.from("product_waitlist").delete().eq("id", id);
  if (error) return fail(c, 500, "DB_ERROR", "Failed to delete waitlist entry.");

  await logActivity({
    actorId: auth.user.id,
    action: "waitlist.deleted",
    entityType: "product_waitlist",
    entityId: id,
    summary: `Removed waitlist entry ${existing.email} (${existing.product_name}).`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, { deleted: true });
});
