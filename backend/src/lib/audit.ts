import { getAdminClient } from "./supabase.js";
import { hashIdentifier } from "./security.js";

export async function logActivity(params: {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
  ip?: string;
}): Promise<void> {
  try {
    const db = getAdminClient();
    await db.from("activity_logs").insert({
      actor_id: params.actorId,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      summary: params.summary,
      metadata: params.metadata ?? {},
      ip_hash: params.ip ? hashIdentifier(params.ip) : null,
    });
  } catch {
    // Non-blocking audit insert error fallback
  }
}

export async function notifyRoles(params: {
  roleSlugs: string[];
  type: "lead_new" | "project_update" | "deadline_reminder" | "video_failed" | "system";
  title: string;
  body?: string;
  link?: string;
}): Promise<void> {
  try {
    const db = getAdminClient();
    const { data: roles } = await db
      .from("roles")
      .select("id")
      .in("slug", params.roleSlugs);
    const roleIds = (roles ?? []).map((r) => r.id);
    if (roleIds.length === 0) return;

    const { data: profiles } = await db
      .from("profiles")
      .select("id")
      .in("role_id", roleIds)
      .eq("is_active", true);
    if (!profiles || profiles.length === 0) return;

    await db.from("notifications").insert(
      profiles.map((p) => ({
        recipient_id: p.id,
        type: params.type,
        title: params.title,
        body: params.body ?? null,
        link: params.link ?? null,
      }))
    );
  } catch {
    // Non-blocking notification failure
  }
}
