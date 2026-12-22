import { Hono } from "hono";
import {
  convertProjectToPortfolioSchema,
  createDeliverableSchema,
  createProjectNoteSchema,
  createProjectSchema,
  updateDeliverableSchema,
  updateProjectSchema,
} from "../../../shared/schemas/index.js";
import { getAdminClient } from "../lib/supabase.js";
import { buildMeta, fail, ok, parsePagination, zodFieldErrors } from "../lib/http.js";
import { getClientIp, slugify } from "../lib/security.js";
import { logActivity } from "../lib/audit.js";
import { revalidatePublicSite } from "../lib/revalidate.js";
import {
  mapActivityLog,
  mapDeliverable,
  mapMediaAsset,
  mapPortfolio,
  mapProject,
  mapProjectNote,
} from "../lib/mappers.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

export const projectsRoutes = new Hono();

projectsRoutes.use("*", requireAuth);

projectsRoutes.get("/", requirePermission("projects.read"), async (c) => {
  const db = getAdminClient();
  const { page, pageSize, from, to } = parsePagination(c);
  const status = c.req.query("status")?.trim() || "";
  const priority = c.req.query("priority")?.trim() || "";
  const search = c.req.query("search")?.trim() || "";

  let query = db.from("projects").select("*", { count: "exact" });
  if (status && status !== "all") query = query.eq("status", status);
  if (priority && priority !== "all") query = query.eq("priority", priority);
  if (search) {
    const safe = search.replace(/[%,()]/g, "");
    query = query.or(`name.ilike.%${safe}%,client_name.ilike.%${safe}%,category.ilike.%${safe}%`);
  }

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) return fail(c, 500, "DB_ERROR", "Failed to load projects.");

  const projectRows = (data ?? []) as Array<Record<string, unknown>>;
  const ids = projectRows.map((p) => String(p.id));
  const deliverablesMap = new Map<string, { total: number; done: number }>();

  if (ids.length > 0) {
    const { data: delivRows } = await db
      .from("project_deliverables")
      .select("project_id, status")
      .in("project_id", ids);
    for (const d of delivRows ?? []) {
      const pid = String(d.project_id);
      const curr = deliverablesMap.get(pid) ?? { total: 0, done: 0 };
      curr.total += 1;
      if (d.status === "done") curr.done += 1;
      deliverablesMap.set(pid, curr);
    }
  }

  const projects = projectRows.map((r) => {
    const mapped = mapProject(r);
    const counts = deliverablesMap.get(mapped.id) ?? { total: 0, done: 0 };
    return {
      ...mapped,
      deliverablesCount: counts.total,
      deliverablesDoneCount: counts.done,
    };
  });

  return ok(c, projects, 200, buildMeta(page, pageSize, count ?? 0));
});

projectsRoutes.get("/:id", requirePermission("projects.read"), async (c) => {
  const db = getAdminClient();
  const id = c.req.param("id");
  const [projRes, memRes, delivRes, notesRes, mediaRes, histRes] = await Promise.all([
    db.from("projects").select("*").eq("id", id).maybeSingle(),
    db
      .from("project_members")
      .select("project_id, profile_id, role_in_project, assigned_at, profile:profiles(full_name, email)")
      .eq("project_id", id),
    db
      .from("project_deliverables")
      .select("*")
      .eq("project_id", id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    db
      .from("project_notes")
      .select("id, project_id, author_id, body, attachment_asset_id, created_at, author:profiles(full_name), attachment:media_assets(*)")
      .eq("project_id", id)
      .order("created_at", { ascending: false }),
    db.from("media_assets").select("*").eq("project_id", id).order("created_at", { ascending: false }),
    db
      .from("activity_logs")
      .select("id, actor_id, action, entity_type, entity_id, summary, metadata, created_at, actor:profiles(full_name)")
      .eq("entity_type", "project")
      .eq("entity_id", id)
      .order("created_at", { ascending: false })
      .limit(40),
  ]);

  if (projRes.error || !projRes.data) {
    return fail(c, 404, "NOT_FOUND", "Project not found.");
  }

  const members = (memRes.data ?? []).map((m) => {
    const prof = m.profile as unknown as { full_name?: string; email?: string } | null;
    return {
      projectId: String(m.project_id),
      profileId: String(m.profile_id),
      fullName: String(prof?.full_name ?? "Team Member"),
      email: String(prof?.email ?? ""),
      roleInProject: String(m.role_in_project ?? "member"),
      assignedAt: String(m.assigned_at),
    };
  });

  return ok(c, {
    ...mapProject(projRes.data as Record<string, unknown>),
    members,
    deliverables: (delivRes.data ?? []).map((d) => mapDeliverable(d as Record<string, unknown>)),
    notes: (notesRes.data ?? []).map((n) => mapProjectNote(n as Record<string, unknown>)),
    attachments: (mediaRes.data ?? []).map((a) => mapMediaAsset(a as Record<string, unknown>)),
    history: (histRes.data ?? []).map((h) => mapActivityLog(h as Record<string, unknown>)),
  });
});

projectsRoutes.post("/", requirePermission("projects.write"), async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review the highlighted fields.", zodFieldErrors(parsed.error.issues));
  }

  const d = parsed.data;
  const db = getAdminClient();
  const { data: project, error } = await db
    .from("projects")
    .insert({
      name: d.name,
      client_name: d.clientName,
      client_email: d.clientEmail || null,
      client_phone: d.clientPhone || null,
      category: d.category,
      description: d.description || null,
      lead_id: d.leadId ?? null,
      start_date: d.startDate || null,
      deadline: d.deadline || null,
      budget: d.budget ?? null,
      currency: d.currency,
      status: d.status,
      priority: d.priority,
      progress_pct: d.progressPct,
      created_by: auth.user.id,
    })
    .select("*")
    .single();

  if (error || !project) return fail(c, 500, "DB_ERROR", "Could not create project.");

  if (d.memberIds && d.memberIds.length > 0) {
    await db.from("project_members").insert(
      d.memberIds.map((profileId) => ({
        project_id: project.id,
        profile_id: profileId,
        role_in_project: "member",
      }))
    );
  }

  await logActivity({
    actorId: auth.user.id,
    action: "project.created",
    entityType: "project",
    entityId: project.id,
    summary: `Created project ${d.name} for ${d.clientName}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, mapProject(project as Record<string, unknown>), 201);
});

projectsRoutes.patch("/:id", requirePermission("projects.write"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateProjectSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review the highlighted fields.", zodFieldErrors(parsed.error.issues));
  }

  const d = parsed.data;
  const patch: Record<string, unknown> = {};
  if (d.name !== undefined) patch.name = d.name;
  if (d.clientName !== undefined) patch.client_name = d.clientName;
  if (d.clientEmail !== undefined) patch.client_email = d.clientEmail || null;
  if (d.clientPhone !== undefined) patch.client_phone = d.clientPhone || null;
  if (d.category !== undefined) patch.category = d.category;
  if (d.description !== undefined) patch.description = d.description || null;
  if (d.startDate !== undefined) patch.start_date = d.startDate || null;
  if (d.deadline !== undefined) patch.deadline = d.deadline || null;
  if (d.budget !== undefined) patch.budget = d.budget;
  if (d.currency !== undefined) patch.currency = d.currency;
  if (d.status !== undefined) patch.status = d.status;
  if (d.priority !== undefined) patch.priority = d.priority;
  if (d.progressPct !== undefined) patch.progress_pct = d.progressPct;

  const db = getAdminClient();
  const { data: updated, error } = await db
    .from("projects")
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error || !updated) return fail(c, 404, "NOT_FOUND", "Project not found.");

  if (d.memberIds) {
    await db.from("project_members").delete().eq("project_id", id);
    if (d.memberIds.length > 0) {
      await db.from("project_members").insert(
        d.memberIds.map((profileId) => ({
          project_id: id,
          profile_id: profileId,
          role_in_project: "member",
        }))
      );
    }
  }

  await logActivity({
    actorId: auth.user.id,
    action: "project.updated",
    entityType: "project",
    entityId: id,
    summary: `Updated project ${updated.name}${d.status ? ` (status: ${d.status})` : ""}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, mapProject(updated as Record<string, unknown>));
});

projectsRoutes.delete("/:id", requirePermission("projects.delete"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const db = getAdminClient();
  const { data: existing } = await db.from("projects").select("name").eq("id", id).maybeSingle();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Project not found.");

  const { error } = await db.from("projects").delete().eq("id", id);
  if (error) return fail(c, 500, "DB_ERROR", "Failed to delete project.");

  await logActivity({
    actorId: auth.user.id,
    action: "project.deleted",
    entityType: "project",
    entityId: id,
    summary: `Deleted project ${existing.name}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, { deleted: true });
});

// ─── Deliverables ───
projectsRoutes.post("/:id/deliverables", requirePermission("projects.write"), async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = createDeliverableSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid deliverable data.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const { data, error } = await db
    .from("project_deliverables")
    .insert({
      project_id: id,
      title: parsed.data.title,
      description: parsed.data.description || null,
      due_date: parsed.data.dueDate || null,
      status: parsed.data.status,
      sort_order: parsed.data.sortOrder ?? 0,
      completed_at: parsed.data.status === "done" ? new Date().toISOString() : null,
    })
    .select("*")
    .single();

  if (error || !data) return fail(c, 500, "DB_ERROR", "Failed to add deliverable.");
  return ok(c, mapDeliverable(data as Record<string, unknown>), 201);
});

projectsRoutes.patch("/:id/deliverables/:deliverableId", requirePermission("projects.write"), async (c) => {
  const deliverableId = c.req.param("deliverableId");
  const projectId = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateDeliverableSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid deliverable update.", zodFieldErrors(parsed.error.issues));
  }

  const patch: Record<string, unknown> = {};
  if (parsed.data.title !== undefined) patch.title = parsed.data.title;
  if (parsed.data.description !== undefined) patch.description = parsed.data.description || null;
  if (parsed.data.dueDate !== undefined) patch.due_date = parsed.data.dueDate || null;
  if (parsed.data.sortOrder !== undefined) patch.sort_order = parsed.data.sortOrder;
  if (parsed.data.status !== undefined) {
    patch.status = parsed.data.status;
    patch.completed_at = parsed.data.status === "done" ? new Date().toISOString() : null;
  }

  const db = getAdminClient();
  const { data, error } = await db
    .from("project_deliverables")
    .update(patch)
    .eq("id", deliverableId)
    .eq("project_id", projectId)
    .select("*")
    .maybeSingle();

  if (error || !data) return fail(c, 404, "NOT_FOUND", "Deliverable not found.");
  return ok(c, mapDeliverable(data as Record<string, unknown>));
});

projectsRoutes.delete("/:id/deliverables/:deliverableId", requirePermission("projects.write"), async (c) => {
  const db = getAdminClient();
  await db
    .from("project_deliverables")
    .delete()
    .eq("id", c.req.param("deliverableId"))
    .eq("project_id", c.req.param("id"));
  return ok(c, { deleted: true });
});

// ─── Notes ───
projectsRoutes.post("/:id/notes", requirePermission("projects.write"), async (c) => {
  const auth = c.get("auth");
  const projectId = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = createProjectNoteSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Note cannot be empty.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const { data, error } = await db
    .from("project_notes")
    .insert({
      project_id: projectId,
      author_id: auth.user.id,
      body: parsed.data.body,
      attachment_asset_id: parsed.data.attachmentAssetId ?? null,
    })
    .select("id, project_id, author_id, body, attachment_asset_id, created_at, author:profiles(full_name), attachment:media_assets(*)")
    .single();

  if (error || !data) return fail(c, 500, "DB_ERROR", "Failed to add project note.");
  return ok(c, mapProjectNote(data as Record<string, unknown>), 201);
});

// ─── Convert Completed Project → Portfolio Entry ───
projectsRoutes.post("/:id/convert-portfolio", requirePermission("projects.convert"), async (c) => {
  const auth = c.get("auth");
  const projectId = c.req.param("id");
  const body = await c.req.json().catch(() => ({}));
  const parsed = convertProjectToPortfolioSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid conversion parameters.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const { data: project } = await db.from("projects").select("*").eq("id", projectId).maybeSingle();
  if (!project) return fail(c, 404, "NOT_FOUND", "Project not found.");
  if (project.status !== "completed") {
    return fail(c, 400, "NOT_COMPLETED", "Only completed projects can be converted into portfolio entries.");
  }

  const canPublish = auth.permissions.includes("portfolio.publish");
  const status = parsed.data.publishImmediately && canPublish ? "published" : "draft";
  const title = parsed.data.title || String(project.name);
  const slug = parsed.data.slug || `${slugify(title)}-${projectId.slice(0, 6)}`;

  const { data: deliverables } = await db
    .from("project_deliverables")
    .select("title")
    .eq("project_id", projectId);

  const { data: item, error } = await db
    .from("portfolio_items")
    .insert({
      title,
      slug,
      client_name: project.client_name,
      is_concept_study: false,
      category: project.category,
      description: project.description || `Completed engagement for ${project.client_name}.`,
      case_study_content: {
        deliverables: (deliverables ?? []).map((d) => String(d.title)),
      },
      services_provided: [String(project.category)],
      results: parsed.data.results,
      source_project_id: projectId,
      status,
      approved_by: status === "published" ? auth.user.id : null,
      approved_at: status === "published" ? new Date().toISOString() : null,
    })
    .select("*")
    .single();

  if (error || !item) return fail(c, 500, "DB_ERROR", "Failed to create portfolio item.");

  await db.from("projects").update({ portfolio_item_id: item.id }).eq("id", projectId);
  await logActivity({
    actorId: auth.user.id,
    action: "project.converted_to_portfolio",
    entityType: "project",
    entityId: projectId,
    summary: `Converted completed project ${project.name} to portfolio (${status}).`,
    metadata: { portfolioItemId: item.id },
    ip: getClientIp(c.req.raw.headers),
  });
  if (status === "published") {
    void revalidatePublicSite(["public-work"], ["/", "/work", `/work/${item.slug}`]);
  }

  return ok(c, mapPortfolio(item as Record<string, unknown>), 201);
});
