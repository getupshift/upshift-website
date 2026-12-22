import { Hono } from "hono";
import crypto from "node:crypto";
import { inviteMemberSchema, updateMemberSchema } from "../../../shared/schemas/index.js";
import { env } from "../config/env.js";
import { getAdminClient } from "../lib/supabase.js";
import { buildMeta, fail, ok, parsePagination, zodFieldErrors } from "../lib/http.js";
import { getClientIp } from "../lib/security.js";
import { logActivity } from "../lib/audit.js";
import { mapActivityLog, mapNotification, mapProfile } from "../lib/mappers.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";
import { checkVideoProviders, detectFfmpeg, getLlmProviderInfo } from "../providers/video.js";

export const settingsRoutes = new Hono();

settingsRoutes.use("*", requireAuth);

/** Cryptographically random, unambiguous 14-char password satisfying password rules. */
function generateTempPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%&*";
  const all = upper + lower + digits + symbols;

  const chars: string[] = [
    upper[crypto.randomInt(upper.length)],
    lower[crypto.randomInt(lower.length)],
    digits[crypto.randomInt(digits.length)],
    symbols[crypto.randomInt(symbols.length)],
  ];
  while (chars.length < 14) {
    chars.push(all[crypto.randomInt(all.length)]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

// ─── TEAM MEMBERS ───
settingsRoutes.get("/team", requirePermission("team.read", "leads.read", "projects.read"), async (c) => {
  const db = getAdminClient();
  const { data, error } = await db
    .from("profiles")
    .select("id, email, full_name, avatar_url, designation, role_id, is_active, last_login_at, created_at, roles(slug, name)")
    .order("created_at", { ascending: true });
  if (error) return fail(c, 500, "DB_ERROR", "Failed to load team members.");
  return ok(c, (data ?? []).map((r) => mapProfile(r as Record<string, unknown>)));
});

// Create user immediately with CSPRNG password (no email rate limit; password returned once)
settingsRoutes.post("/team/create", requirePermission("team.manage"), async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = inviteMemberSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review member details.", zodFieldErrors(parsed.error.issues));
  }

  if (parsed.data.roleSlug === "super_admin" && auth.user.roleSlug !== "super_admin") {
    return fail(c, 403, "FORBIDDEN", "Only a Super Admin can create another Super Admin.");
  }

  const email = parsed.data.email.toLowerCase();
  const db = getAdminClient();
  const { data: role } = await db
    .from("roles")
    .select("id, slug, name")
    .eq("slug", parsed.data.roleSlug)
    .single();
  if (!role) return fail(c, 400, "INVALID_ROLE", "Role not found.");

  const temporaryPassword = generateTempPassword();
  const { data: created, error: createErr } = await db.auth.admin.createUser({
    email,
    password: temporaryPassword,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.fullName },
  });

  if (createErr || !created.user) {
    const msg = createErr?.message || "Could not create user account.";
    const isDup = /already|exists|registered/i.test(msg);
    return fail(c, isDup ? 409 : 400, isDup ? "EMAIL_EXISTS" : "CREATE_FAILED", msg);
  }

  const { data: profile, error: profErr } = await db
    .from("profiles")
    .insert({
      id: created.user.id,
      email,
      full_name: parsed.data.fullName,
      designation: parsed.data.designation || null,
      role_id: role.id,
      is_active: true,
    })
    .select("id, email, full_name, avatar_url, designation, role_id, is_active, last_login_at, created_at, roles(slug, name)")
    .single();

  if (profErr || !profile) {
    await db.auth.admin.deleteUser(created.user.id);
    return fail(c, 500, "PROFILE_CREATE_FAILED", "Failed to save member profile. Rolled back auth user.");
  }

  await logActivity({
    actorId: auth.user.id,
    action: "team.created",
    entityType: "profile",
    entityId: profile.id,
    summary: `Created team member ${parsed.data.fullName} (${email}) as ${role.name}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(
    c,
    {
      member: mapProfile(profile as Record<string, unknown>),
      temporaryPassword,
    },
    201
  );
});

settingsRoutes.post("/team/invite", requirePermission("team.manage"), async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = inviteMemberSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review member details.", zodFieldErrors(parsed.error.issues));
  }

  // Only Super Admin can create another Super Admin
  if (parsed.data.roleSlug === "super_admin" && auth.user.roleSlug !== "super_admin") {
    return fail(c, 403, "FORBIDDEN", "Only a Super Admin can invite another Super Admin.");
  }

  const db = getAdminClient();
  const { data: role } = await db
    .from("roles")
    .select("id, slug, name")
    .eq("slug", parsed.data.roleSlug)
    .single();
  if (!role) return fail(c, 400, "INVALID_ROLE", "Role not found.");

  const { data: invited, error } = await db.auth.admin.inviteUserByEmail(
    parsed.data.email.toLowerCase(),
    {
      data: { full_name: parsed.data.fullName },
      redirectTo: `${env.adminAppUrl}/admin/reset-password`,
    }
  );
  if (error || !invited.user) {
    return fail(c, 400, "INVITE_FAILED", error?.message || "Could not send invite email.");
  }

  const { data: profile, error: profErr } = await db
    .from("profiles")
    .insert({
      id: invited.user.id,
      email: parsed.data.email.toLowerCase(),
      full_name: parsed.data.fullName,
      designation: parsed.data.designation || null,
      role_id: role.id,
      is_active: true,
    })
    .select("id, email, full_name, avatar_url, designation, role_id, is_active, last_login_at, created_at, roles(slug, name)")
    .single();

  if (profErr || !profile) {
    return fail(c, 500, "DB_ERROR", "Invite sent but profile row could not be created.");
  }

  await logActivity({
    actorId: auth.user.id,
    action: "team.invited",
    entityType: "profile",
    entityId: profile.id,
    summary: `Invited ${parsed.data.email} as ${role.name}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, mapProfile(profile as Record<string, unknown>), 201);
});

settingsRoutes.patch("/team/:id", requirePermission("team.manage"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateMemberSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid member update.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const { data: target } = await db
    .from("profiles")
    .select("id, full_name, roles(slug)")
    .eq("id", id)
    .maybeSingle();
  if (!target) return fail(c, 404, "NOT_FOUND", "Team member not found.");

  const targetSlug = (target.roles as unknown as { slug?: string } | null)?.slug;
  if (auth.user.roleSlug !== "super_admin") {
    if (targetSlug === "admin" || targetSlug === "super_admin") {
      return fail(
        c,
        403,
        "FORBIDDEN",
        "Only a Super Admin can edit, deactivate, or reactivate Admin and Super Admin accounts."
      );
    }
    if (parsed.data.roleSlug === "super_admin") {
      return fail(c, 403, "FORBIDDEN", "Only a Super Admin can assign the Super Admin role.");
    }
  }

  if (id === auth.user.id && parsed.data.isActive === false) {
    return fail(c, 400, "CANNOT_DEACTIVATE_SELF", "You cannot deactivate your own active account.");
  }

  const patch: Record<string, unknown> = {};
  if (parsed.data.fullName !== undefined) patch.full_name = parsed.data.fullName;
  if (parsed.data.designation !== undefined) patch.designation = parsed.data.designation;
  if (parsed.data.isActive !== undefined) patch.is_active = parsed.data.isActive;
  if (parsed.data.roleSlug) {
    const { data: role } = await db.from("roles").select("id").eq("slug", parsed.data.roleSlug).single();
    if (role) patch.role_id = role.id;
  }

  const { data: updated, error } = await db
    .from("profiles")
    .update(patch)
    .eq("id", id)
    .select("id, email, full_name, avatar_url, designation, role_id, is_active, last_login_at, created_at, roles(slug, name)")
    .single();
  if (error || !updated) return fail(c, 500, "DB_ERROR", "Failed to update team member.");

  await logActivity({
    actorId: auth.user.id,
    action: "team.updated",
    entityType: "profile",
    entityId: id,
    summary: `Updated team member ${updated.full_name}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, mapProfile(updated as Record<string, unknown>));
});

settingsRoutes.delete("/team/:id", requirePermission("team.manage"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");

  if (auth.user.roleSlug !== "super_admin") {
    return fail(c, 403, "FORBIDDEN", "Only a Super Admin can delete team members.");
  }

  if (id === auth.user.id) {
    return fail(c, 400, "CANNOT_DELETE_SELF", "You cannot delete your own active account.");
  }

  const db = getAdminClient();
  const { data: target } = await db
    .from("profiles")
    .select("id, full_name, email, is_active, roles(slug)")
    .eq("id", id)
    .maybeSingle();
  if (!target) return fail(c, 404, "NOT_FOUND", "Team member not found.");

  const targetSlug = (target.roles as unknown as { slug?: string } | null)?.slug;
  if (targetSlug === "super_admin" && auth.user.roleSlug !== "super_admin") {
    return fail(c, 403, "FORBIDDEN", "Only a Super Admin can delete another Super Admin.");
  }

  if (targetSlug === "super_admin" && target.is_active) {
    const { data: superRole } = await db.from("roles").select("id").eq("slug", "super_admin").single();
    if (superRole) {
      const { count } = await db
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role_id", superRole.id)
        .eq("is_active", true);
      if ((count ?? 0) <= 1) {
        return fail(c, 400, "LAST_SUPER_ADMIN", "Cannot delete the last active Super Admin.");
      }
    }
  }

  const { error: authDelErr } = await db.auth.admin.deleteUser(id);
  if (authDelErr) {
    // Fallback if user record was already removed from auth.users
    const { error: profDelErr } = await db.from("profiles").delete().eq("id", id);
    if (profDelErr) return fail(c, 500, "DELETE_FAILED", authDelErr.message || "Could not delete team member.");
  } else {
    // Ensure profile row is gone even if cascade took a moment
    await db.from("profiles").delete().eq("id", id);
  }

  await logActivity({
    actorId: auth.user.id,
    action: "team.deleted",
    entityType: "profile",
    entityId: id,
    summary: `Deleted team member ${target.full_name} (${target.email}).`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, { deleted: true });
});

// ─── NOTIFICATIONS ───
settingsRoutes.get("/notifications", async (c) => {
  const auth = c.get("auth");
  const db = getAdminClient();
  const { data, error } = await db
    .from("notifications")
    .select("*")
    .eq("recipient_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(30);
  if (error) return fail(c, 500, "DB_ERROR", "Failed to load notifications.");
  return ok(c, (data ?? []).map((r) => mapNotification(r as Record<string, unknown>)));
});

settingsRoutes.post("/notifications/:id/read", async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const db = getAdminClient();
  await db
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .eq("recipient_id", auth.user.id);
  return ok(c, { read: true });
});

settingsRoutes.post("/notifications/read-all", async (c) => {
  const auth = c.get("auth");
  const db = getAdminClient();
  await db
    .from("notifications")
    .update({ is_read: true })
    .eq("recipient_id", auth.user.id)
    .eq("is_read", false);
  return ok(c, { readAll: true });
});

// ─── AUDIT LOGS ───
settingsRoutes.get("/audit-logs", requirePermission("audit.read"), async (c) => {
  const db = getAdminClient();
  const { page, pageSize, from, to } = parsePagination(c);
  const { data, count, error } = await db
    .from("activity_logs")
    .select("id, actor_id, action, entity_type, entity_id, summary, metadata, created_at, actor:profiles(full_name)", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(from, to);
  if (error) return fail(c, 500, "DB_ERROR", "Failed to load audit logs.");
  return ok(
    c,
    (data ?? []).map((r) => mapActivityLog(r as Record<string, unknown>)),
    200,
    buildMeta(page, pageSize, count ?? 0)
  );
});

// ─── INTEGRATIONS STATUS ───
settingsRoutes.get("/integrations", requirePermission("settings.read"), async (c) => {
  const [videoProviders, ffmpeg] = await Promise.all([checkVideoProviders(), detectFfmpeg()]);
  return ok(c, {
    supabase: {
      configured: Boolean(env.supabaseUrl && env.supabaseServiceRoleKey),
      url: env.supabaseUrl ? env.supabaseUrl.replace(/^(https?:\/\/[^.]+)\..*/, "$1.•••") : null,
    },
    webhook: {
      secretConfigured: Boolean(env.contactWebhookSecret),
      endpointPath: "/api/webhooks/contact",
    },
    llm: getLlmProviderInfo(),
    ffmpeg: { available: ffmpeg.available, version: ffmpeg.version ?? null },
    videoProviders,
    storage: {
      publicBucket: "media-public",
      privateBucket: "media-private",
    },
  });
});
