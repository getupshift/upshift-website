import { Hono } from "hono";
import {
  DIVISIONS,
  DIVISION_META,
  LEAD_STATUS_META,
  PROJECT_STATUS_META,
  type Division,
  type LeadStatus,
  type ProjectStatus,
} from "../../../shared/constants.js";
import { getAdminClient } from "../lib/supabase.js";
import { fail, ok } from "../lib/http.js";
import { mapActivityLog, mapLead, mapProject, mapVideoProject } from "../lib/mappers.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

export const dashboardRoutes = new Hono();

dashboardRoutes.use("*", requireAuth, requirePermission("dashboard.read"));

function monthKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function lastNMonths(n: number): Array<{ key: string; label: string }> {
  const out: Array<{ key: string; label: string }> = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });
    out.push({ key, label });
  }
  return out;
}

dashboardRoutes.get("/", async (c) => {
  try {
    const db = getAdminClient();
    const [
      leadsRes,
      projectsRes,
      testimonialsRes,
      servicesRes,
      videosRes,
      activitiesRes,
    ] = await Promise.all([
      db.from("leads").select("id, reference_id, full_name, email, phone, company, division, service_id, required_service, budget_range, description, metadata, source, status, assigned_to, follow_up_date, consent_accepted, consent_timestamp, is_demo, created_at, updated_at").order("created_at", { ascending: false }).limit(500),
      db.from("projects").select("*").order("deadline", { ascending: true, nullsFirst: false }).limit(500),
      db.from("testimonials").select("id, status"),
      db.from("services").select("id, status"),
      db.from("video_projects").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("activity_logs").select("id, actor_id, action, entity_type, entity_id, summary, metadata, created_at, actor:profiles(full_name)").order("created_at", { ascending: false }).limit(12),
    ]);

    const leads = (leadsRes.data ?? []) as Array<Record<string, unknown>>;
    const projects = (projectsRes.data ?? []) as Array<Record<string, unknown>>;
    const testimonials = (testimonialsRes.data ?? []) as Array<{ id: string; status: string }>;
    const services = (servicesRes.data ?? []) as Array<{ id: string; status: string }>;
    const videos = (videosRes.data ?? []) as Array<Record<string, unknown>>;
    const activities = (activitiesRes.data ?? []) as Array<Record<string, unknown>>;

    const totalLeads = leads.length;
    const newLeads = leads.filter((l) => l.status === "new").length;
    const qualifiedLeads = leads.filter((l) => l.status === "qualified").length;
    const convertedLeads = leads.filter((l) => l.status === "converted").length;
    const closedLeads = leads.filter((l) => l.status === "closed").length;
    const studioLeads = leads.filter((l) => l.division === "studio").length;
    const automateLeads = leads.filter((l) => l.division === "automate").length;
    const aiLeads = leads.filter((l) => l.division === "ai").length;
    const parentLeads = leads.filter((l) => !l.division || l.division === "parent").length;
    const conversionRatePct = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 1000) / 10 : 0;

    const activeStatuses = new Set(["planning", "not_started", "in_progress", "review"]);
    const activeProjects = projects.filter((p) => activeStatuses.has(String(p.status))).length;
    const completedProjects = projects.filter((p) => p.status === "completed").length;

    const months = lastNMonths(6);
    const leadsByMonth = new Map<string, number>();
    for (const l of leads) {
      const k = monthKey(String(l.created_at));
      leadsByMonth.set(k, (leadsByMonth.get(k) ?? 0) + 1);
    }

    const projectsCreatedByMonth = new Map<string, number>();
    const projectsCompletedByMonth = new Map<string, number>();
    for (const p of projects) {
      const ck = monthKey(String(p.created_at));
      projectsCreatedByMonth.set(ck, (projectsCreatedByMonth.get(ck) ?? 0) + 1);
      if (p.status === "completed") {
        const uk = monthKey(String(p.updated_at));
        projectsCompletedByMonth.set(uk, (projectsCompletedByMonth.get(uk) ?? 0) + 1);
      }
    }

    const leadCounts = new Map<string, number>();
    for (const l of leads) {
      const s = String(l.status);
      leadCounts.set(s, (leadCounts.get(s) ?? 0) + 1);
    }

    const projectCounts = new Map<string, number>();
    for (const p of projects) {
      const s = String(p.status);
      projectCounts.set(s, (projectCounts.get(s) ?? 0) + 1);
    }

    const upcomingDeadlines = projects
      .filter((p) => p.deadline && activeStatuses.has(String(p.status)))
      .slice(0, 6)
      .map(mapProject);

    const hasDemoRecords =
      leads.some((l) => Boolean(l.is_demo)) || projects.some((p) => Boolean(p.is_demo));

    return ok(c, {
      kpis: {
        totalLeads,
        newLeads,
        qualifiedLeads,
        convertedLeads,
        closedLeads,
        studioLeads,
        automateLeads,
        aiLeads,
        parentLeads,
        conversionRatePct,
        activeProjects,
        completedProjects,
        totalTestimonials: testimonials.length,
        publishedTestimonials: testimonials.filter((t) => t.status === "published").length,
        publishedServices: services.filter((s) => s.status === "published").length,
        totalServices: services.length,
        videoProjectsTotal: videos.length,
        videoExportsCompleted: videos.filter((v) => v.export_status === "exported").length,
      },
      charts: {
        leadsOverTime: months.map((m) => ({
          label: m.label,
          count: leadsByMonth.get(m.key) ?? 0,
        })),
        leadsByDivision: DIVISIONS.map((division: Division) => ({
          division,
          label: DIVISION_META[division].label,
          count:
            division === "studio"
              ? studioLeads
              : division === "automate"
                ? automateLeads
                : division === "ai"
                  ? aiLeads
                  : parentLeads,
        })),
        leadFunnel: (Object.keys(LEAD_STATUS_META) as LeadStatus[]).map((status) => ({
          status,
          label: LEAD_STATUS_META[status].label,
          count: leadCounts.get(status) ?? 0,
        })),
        projectStatusDistribution: (Object.keys(PROJECT_STATUS_META) as ProjectStatus[]).map((status) => ({
          status,
          label: PROJECT_STATUS_META[status].label,
          count: projectCounts.get(status) ?? 0,
        })),
        monthlyProjectActivity: months.map((m) => ({
          label: m.label,
          created: projectsCreatedByMonth.get(m.key) ?? 0,
          completed: projectsCompletedByMonth.get(m.key) ?? 0,
        })),
      },
      recentLeads: leads.slice(0, 6).map(mapLead),
      upcomingDeadlines,
      recentActivities: activities.map(mapActivityLog),
      recentVideoProjects: videos.slice(0, 5).map(mapVideoProject),
      hasDemoRecords,
    });
  } catch {
    return fail(c, 500, "DASHBOARD_ERROR", "Failed to compute dashboard analytics from database.");
  }
});
