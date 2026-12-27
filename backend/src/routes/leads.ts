import { Hono } from "hono";
import crypto from "node:crypto";
import { createLeadSchema, leadNoteSchema, updateLeadSchema } from "../../../shared/schemas/index.js";
import { DIVISION_META, LEAD_STATUS_META, type Division, type LeadStatus } from "../../../shared/constants.js";
import { getAdminClient } from "../lib/supabase.js";
import { buildMeta, fail, ok, parsePagination, zodFieldErrors } from "../lib/http.js";
import { csvCell, getClientIp } from "../lib/security.js";
import { logActivity } from "../lib/audit.js";
import { mapLead, mapLeadActivity, mapProject } from "../lib/mappers.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

export const leadsRoutes = new Hono();

leadsRoutes.use("*", requireAuth);

const LEAD_SELECT =
  "id, reference_id, full_name, email, phone, company, division, service_id, required_service, budget_range, description, metadata, source, status, assigned_to, follow_up_date, consent_accepted, consent_timestamp, is_demo, created_at, updated_at, assignee:profiles!leads_assigned_to_fkey(id, full_name, email)";

leadsRoutes.get("/", requirePermission("leads.read"), async (c) => {
  const db = getAdminClient();
  const { page, pageSize, from, to } = parsePagination(c);
  const search = c.req.query("search")?.trim() || "";
  const status = c.req.query("status")?.trim() || "";
  const division = c.req.query("division")?.trim() || "";
  const service = c.req.query("service")?.trim() || "";
  const dateFrom = c.req.query("dateFrom")?.trim() || "";
  const dateTo = c.req.query("dateTo")?.trim() || "";
  const sort = c.req.query("sort")?.trim() || "created_at";
  const dir = c.req.query("dir") === "asc";

  const allowedSort = new Set(["created_at", "updated_at", "full_name", "status", "division", "follow_up_date"]);
  const sortCol = allowedSort.has(sort) ? sort : "created_at";

  let query = db.from("leads").select(LEAD_SELECT, { count: "exact" });
  if (status && status !== "all") query = query.eq("status", status);
  if (division && division !== "all") query = query.eq("division", division);
  if (service && service !== "all") query = query.ilike("required_service", `%${service}%`);
  if (dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(dateFrom)) {
    query = query.gte("created_at", `${dateFrom}T00:00:00.000Z`);
  }
  if (dateTo && /^\d{4}-\d{2}-\d{2}$/.test(dateTo)) {
    query = query.lte("created_at", `${dateTo}T23:59:59.999Z`);
  }
  if (search) {
    const safe = search.replace(/[%,()]/g, "");
    query = query.or(
      `full_name.ilike.%${safe}%,email.ilike.%${safe}%,company.ilike.%${safe}%,reference_id.ilike.%${safe}%`
    );
  }

  const { data, count, error } = await query
    .order(sortCol, { ascending: dir, nullsFirst: false })
    .range(from, to);

  if (error) {
    return fail(c, 500, "DB_ERROR", "Failed to load leads.");
  }

  return ok(
    c,
    (data ?? []).map((r) => mapLead(r as Record<string, unknown>)),
    200,
    buildMeta(page, pageSize, count ?? 0)
  );
});

leadsRoutes.get("/export", requirePermission("leads.export"), async (c) => {
  const db = getAdminClient();
  const status = c.req.query("status")?.trim() || "";
  const division = c.req.query("division")?.trim() || "";
  let query = db.from("leads").select(LEAD_SELECT).order("created_at", { ascending: false }).limit(5000);
  if (status && status !== "all") query = query.eq("status", status);
  if (division && division !== "all") query = query.eq("division", division);

  const { data, error } = await query;
  if (error) return fail(c, 500, "DB_ERROR", "Failed to export leads.");

  const headers = [
    "Reference ID",
    "Name",
    "Email",
    "Phone",
    "Company",
    "Division",
    "Required Service",
    "Budget Range",
    "Source",
    "Status",
    "Assigned To",
    "Follow-Up Date",
    "Date Received",
    "Demo",
  ];
  const rows = (data ?? []).map((r) => {
    const lead = mapLead(r as Record<string, unknown>);
    return [
      lead.referenceId ?? "",
      lead.fullName,
      lead.email ?? "",
      lead.phone ?? "",
      lead.company ?? "",
      DIVISION_META[lead.division as Division]?.label ?? lead.division,
      lead.requiredService,
      lead.budgetRange ?? "",
      lead.source,
      LEAD_STATUS_META[lead.status]?.label ?? lead.status,
      lead.assignedMember?.fullName ?? "",
      lead.followUpDate ?? "",
      lead.createdAt,
      lead.isDemo ? "YES" : "NO",
    ]
      .map(csvCell)
      .join(",");
  });

  const auth = c.get("auth");
  await logActivity({
    actorId: auth.user.id,
    action: "leads.exported",
    entityType: "lead",
    summary: `Exported ${rows.length} lead(s) to CSV.`,
    ip: getClientIp(c.req.raw.headers),
  });

  const csv = [headers.map(csvCell).join(","), ...rows].join("\r\n");
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="upshift-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
});

leadsRoutes.get("/:id", requirePermission("leads.read"), async (c) => {
  const db = getAdminClient();
  const id = c.req.param("id");
  const [leadRes, actRes] = await Promise.all([
    db.from("leads").select(LEAD_SELECT).eq("id", id).maybeSingle(),
    db
      .from("lead_activities")
      .select("id, lead_id, actor_id, activity_type, summary, metadata, created_at, actor:profiles(full_name)")
      .eq("lead_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (leadRes.error || !leadRes.data) {
    return fail(c, 404, "NOT_FOUND", "Lead not found.");
  }

  return ok(c, {
    lead: mapLead(leadRes.data as Record<string, unknown>),
    activities: (actRes.data ?? []).map((a) => mapLeadActivity(a as Record<string, unknown>)),
  });
});

leadsRoutes.post("/", requirePermission("leads.write"), async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = createLeadSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review the highlighted fields.", zodFieldErrors(parsed.error.issues));
  }

  const d = parsed.data;
  const referenceId = `LD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const db = getAdminClient();
  const { data, error } = await db
    .from("leads")
    .insert({
      reference_id: referenceId,
      full_name: d.fullName,
      email: d.email ? d.email.toLowerCase() : null,
      phone: d.phone || null,
      company: d.company || null,
      division: d.division,
      service_id: d.serviceId ?? null,
      required_service: d.requiredService,
      budget_range: d.budgetRange || null,
      description: d.description || null,
      metadata: d.metadata ?? {},
      source: d.source,
      status: d.status,
      assigned_to: d.assignedTo ?? null,
      follow_up_date: d.followUpDate || null,
      consent_accepted: d.consentAccepted ?? false,
      consent_timestamp: d.consentAccepted ? new Date().toISOString() : null,
    })
    .select(LEAD_SELECT)
    .single();

  if (error || !data) {
    return fail(c, 500, "DB_ERROR", "Could not create lead.");
  }

  await db.from("lead_activities").insert({
    lead_id: data.id,
    actor_id: auth.user.id,
    activity_type: "created",
    summary: `Lead created manually by ${auth.user.fullName}.`,
  });

  await logActivity({
    actorId: auth.user.id,
    action: "lead.created",
    entityType: "lead",
    entityId: data.id,
    summary: `Added lead ${d.fullName} (${d.requiredService}).`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, mapLead(data as Record<string, unknown>), 201);
});

leadsRoutes.patch("/:id", requirePermission("leads.write"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateLeadSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review the highlighted fields.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const { data: existing } = await db.from("leads").select("*").eq("id", id).maybeSingle();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Lead not found.");

  const d = parsed.data;
  const patch: Record<string, unknown> = {};
  if (d.fullName !== undefined) patch.full_name = d.fullName;
  if (d.email !== undefined) patch.email = d.email ? d.email.toLowerCase() : null;
  if (d.phone !== undefined) patch.phone = d.phone || null;
  if (d.company !== undefined) patch.company = d.company || null;
  if (d.division !== undefined) patch.division = d.division;
  if (d.serviceId !== undefined) patch.service_id = d.serviceId;
  if (d.requiredService !== undefined) patch.required_service = d.requiredService;
  if (d.budgetRange !== undefined) patch.budget_range = d.budgetRange || null;
  if (d.description !== undefined) patch.description = d.description || null;
  if (d.metadata !== undefined) patch.metadata = d.metadata;
  if (d.source !== undefined) patch.source = d.source;
  if (d.status !== undefined) patch.status = d.status;
  if (d.assignedTo !== undefined) patch.assigned_to = d.assignedTo;
  if (d.followUpDate !== undefined) patch.follow_up_date = d.followUpDate || null;

  const { data: updated, error } = await db
    .from("leads")
    .update(patch)
    .eq("id", id)
    .select(LEAD_SELECT)
    .single();

  if (error || !updated) return fail(c, 500, "DB_ERROR", "Failed to update lead.");

  const timelineInserts: Array<Record<string, unknown>> = [];
  if (d.status && d.status !== existing.status) {
    const fromLabel = LEAD_STATUS_META[existing.status as LeadStatus]?.label ?? existing.status;
    const toLabel = LEAD_STATUS_META[d.status]?.label ?? d.status;
    timelineInserts.push({
      lead_id: id,
      actor_id: auth.user.id,
      activity_type: "status_change",
      summary: `Status changed from ${fromLabel} to ${toLabel}.`,
      metadata: { from: existing.status, to: d.status },
    });
  }
  if (d.assignedTo !== undefined && d.assignedTo !== existing.assigned_to) {
    timelineInserts.push({
      lead_id: id,
      actor_id: auth.user.id,
      activity_type: "assignment",
      summary: d.assignedTo ? "Lead assigned to team member." : "Lead assignment cleared.",
      metadata: { assignedTo: d.assignedTo },
    });
  }
  if (d.followUpDate !== undefined && d.followUpDate !== existing.follow_up_date) {
    timelineInserts.push({
      lead_id: id,
      actor_id: auth.user.id,
      activity_type: "follow_up",
      summary: d.followUpDate
        ? `Follow-up scheduled for ${d.followUpDate}.`
        : "Follow-up date cleared.",
    });
  }
  if (timelineInserts.length === 0) {
    timelineInserts.push({
      lead_id: id,
      actor_id: auth.user.id,
      activity_type: "updated",
      summary: `Lead details updated by ${auth.user.fullName}.`,
    });
  }
  await db.from("lead_activities").insert(timelineInserts);

  await logActivity({
    actorId: auth.user.id,
    action: "lead.updated",
    entityType: "lead",
    entityId: id,
    summary: `Updated lead ${updated.full_name}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, mapLead(updated as Record<string, unknown>));
});

leadsRoutes.post("/:id/notes", requirePermission("leads.write"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = leadNoteSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Note cannot be empty.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const { data: lead } = await db.from("leads").select("id").eq("id", id).maybeSingle();
  if (!lead) return fail(c, 404, "NOT_FOUND", "Lead not found.");

  const { data, error } = await db
    .from("lead_activities")
    .insert({
      lead_id: id,
      actor_id: auth.user.id,
      activity_type: "note",
      summary: parsed.data.body,
    })
    .select("id, lead_id, actor_id, activity_type, summary, metadata, created_at, actor:profiles(full_name)")
    .single();

  if (error || !data) return fail(c, 500, "DB_ERROR", "Failed to save note.");
  return ok(c, mapLeadActivity(data as Record<string, unknown>), 201);
});

leadsRoutes.post("/:id/convert", requirePermission("leads.write", "projects.write"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const db = getAdminClient();

  const { data: lead } = await db.from("leads").select("*").eq("id", id).maybeSingle();
  if (!lead) return fail(c, 404, "NOT_FOUND", "Lead not found.");

  const { data: project, error } = await db
    .from("projects")
    .insert({
      name: `${lead.company || lead.full_name} — ${lead.required_service}`,
      client_name: lead.company || lead.full_name,
      client_email: lead.email,
      client_phone: lead.phone,
      category: lead.required_service,
      description: lead.description,
      lead_id: lead.id,
      status: "planning",
      priority: "medium",
      progress_pct: 0,
      is_demo: Boolean(lead.is_demo),
      created_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error || !project) return fail(c, 500, "DB_ERROR", "Could not create project from lead.");

  await db.from("leads").update({ status: "converted" }).eq("id", id);
  await db.from("lead_activities").insert({
    lead_id: id,
    actor_id: auth.user.id,
    activity_type: "converted_to_project",
    summary: `Converted to project: ${project.name}.`,
    metadata: { projectId: project.id },
  });

  await logActivity({
    actorId: auth.user.id,
    action: "lead.converted",
    entityType: "project",
    entityId: project.id,
    summary: `Converted lead ${lead.full_name} into project ${project.name}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, mapProject(project as Record<string, unknown>), 201);
});

leadsRoutes.delete("/:id", requirePermission("leads.delete"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const db = getAdminClient();

  const { data: existing } = await db.from("leads").select("full_name").eq("id", id).maybeSingle();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Lead not found.");

  const { error } = await db.from("leads").delete().eq("id", id);
  if (error) return fail(c, 500, "DB_ERROR", "Failed to delete lead.");

  await logActivity({
    actorId: auth.user.id,
    action: "lead.deleted",
    entityType: "lead",
    entityId: id,
    summary: `Deleted lead ${existing.full_name}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, { deleted: true });
});
