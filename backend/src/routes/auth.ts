import { Hono } from "hono";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  initialSetupSchema,
  loginSchema,
  resetPasswordSchema,
} from "../../../shared/schemas/index.js";
import { ROLE_PERMISSIONS } from "../../../shared/permissions.js";
import { env, isSupabaseConfigured } from "../config/env.js";
import { createAnonAuthClient, getAdminClient } from "../lib/supabase.js";
import { buildMeta, ensureConfigured, fail, ok, zodFieldErrors } from "../lib/http.js";
import { clearRateLimit, checkRateLimit } from "../lib/rateLimit.js";
import { getClientIp, timingSafeEqualStr } from "../lib/security.js";
import { logActivity } from "../lib/audit.js";
import { mapProfile } from "../lib/mappers.js";
import { clearAuthCookies, requireAuth, setAuthCookies } from "../middleware/auth.js";
import { checkVideoProviders, detectFfmpeg, getLlmProviderInfo } from "../providers/video.js";

export const authRoutes = new Hono();

authRoutes.get("/health", async (c) => {
  const ffmpeg = await detectFfmpeg();
  return ok(c, {
    service: "upshift-backend",
    status: "ok",
    supabaseConfigured: isSupabaseConfigured,
    ffmpegAvailable: ffmpeg.available,
    timestamp: new Date().toISOString(),
  });
});

authRoutes.get("/status", async (c) => {
  const ffmpeg = await detectFfmpeg();
  const llmProvider = getLlmProviderInfo();
  const videoProviders = await checkVideoProviders();

  if (!isSupabaseConfigured) {
    return ok(c, {
      configured: false,
      databaseConnected: false,
      needsInitialSetup: false,
      ffmpegAvailable: ffmpeg.available,
      llmProvider,
      videoProviders,
      emailConfigured: false,
      storageBucketPublic: "media-public",
      storageBucketPrivate: "media-private",
    });
  }

  try {
    const db = getAdminClient();
    const { count, error } = await db
      .from("profiles")
      .select("id", { count: "exact", head: true });
    if (error) {
      return ok(c, {
        configured: true,
        databaseConnected: false,
        needsInitialSetup: false,
        ffmpegAvailable: ffmpeg.available,
        llmProvider,
        videoProviders,
        emailConfigured: false,
        storageBucketPublic: "media-public",
        storageBucketPrivate: "media-private",
      });
    }
    return ok(c, {
      configured: true,
      databaseConnected: true,
      needsInitialSetup: (count ?? 0) === 0,
      ffmpegAvailable: ffmpeg.available,
      llmProvider,
      videoProviders,
      emailConfigured: true, // Supabase Auth handles password-reset mail
      storageBucketPublic: "media-public",
      storageBucketPrivate: "media-private",
    });
  } catch {
    return ok(c, {
      configured: true,
      databaseConnected: false,
      needsInitialSetup: false,
      ffmpegAvailable: ffmpeg.available,
      llmProvider,
      videoProviders,
      emailConfigured: false,
      storageBucketPublic: "media-public",
      storageBucketPrivate: "media-private",
    });
  }
});

// One-time secure Super Admin bootstrap (disabled permanently once a profile exists)
authRoutes.post("/setup", async (c) => {
  const unconf = ensureConfigured(c);
  if (unconf) return unconf;

  const ip = getClientIp(c.req.raw.headers);
  const limit = await checkRateLimit(`setup:${ip}`, 5, 15 * 60_000, 30 * 60_000);
  if (!limit.allowed) {
    return fail(c, 429, "RATE_LIMITED", `Too many setup attempts. Retry in ${limit.retryAfterSec}s.`);
  }

  if (!env.adminSetupToken || env.adminSetupToken.length < 12) {
    return fail(
      c,
      503,
      "SETUP_TOKEN_MISSING",
      "ADMIN_SETUP_TOKEN is not configured in backend/.env. Set a strong token before running initial setup."
    );
  }

  const body = await c.req.json().catch(() => null);
  const parsed = initialSetupSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review the highlighted fields.", zodFieldErrors(parsed.error.issues));
  }

  if (!timingSafeEqualStr(parsed.data.setupToken, env.adminSetupToken)) {
    return fail(c, 403, "INVALID_SETUP_TOKEN", "The provided setup token does not match ADMIN_SETUP_TOKEN.");
  }

  const db = getAdminClient();
  const { count } = await db.from("profiles").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) {
    return fail(c, 409, "ALREADY_INITIALIZED", "Initial setup is permanently closed because an admin account already exists.");
  }

  const { data: superRole, error: roleErr } = await db
    .from("roles")
    .select("id")
    .eq("slug", "super_admin")
    .single();
  if (roleErr || !superRole) {
    return fail(c, 500, "ROLES_MISSING", "Database migrations have not been run yet. Run 0001 and 0002 SQL files first.");
  }

  const { data: created, error: createErr } = await db.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.fullName },
  });
  if (createErr || !created.user) {
    return fail(c, 400, "AUTH_ERROR", createErr?.message || "Could not create Super Admin account.");
  }

  const { error: profErr } = await db.from("profiles").insert({
    id: created.user.id,
    email: parsed.data.email.toLowerCase(),
    full_name: parsed.data.fullName,
    designation: "Founder / Super Admin",
    role_id: superRole.id,
    is_active: true,
  });
  if (profErr) {
    await db.auth.admin.deleteUser(created.user.id);
    return fail(c, 500, "PROFILE_CREATE_FAILED", "Failed to save profile record. Rolled back auth user.");
  }

  await logActivity({
    actorId: created.user.id,
    action: "super_admin.initialized",
    entityType: "profile",
    entityId: created.user.id,
    summary: `Initialized first Super Admin account (${parsed.data.email}).`,
    ip,
  });

  // Automatically sign in the new Super Admin
  const anon = createAnonAuthClient();
  const { data: signIn } = await anon.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (signIn.session) {
    setAuthCookies(c, signIn.session.access_token, signIn.session.refresh_token, signIn.session.expires_in);
  }

  return ok(
    c,
    {
      message: "Super Admin account created. Remove ADMIN_SETUP_TOKEN from backend/.env now.",
      user: {
        id: created.user.id,
        email: parsed.data.email.toLowerCase(),
        fullName: parsed.data.fullName,
        roleSlug: "super_admin",
      },
    },
    201
  );
});

authRoutes.post("/login", async (c) => {
  const unconf = ensureConfigured(c);
  if (unconf) return unconf;

  const ip = getClientIp(c.req.raw.headers);
  const body = await c.req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Enter a valid email and password.", zodFieldErrors(parsed.error.issues));
  }

  const email = parsed.data.email.toLowerCase();
  const ipLimit = await checkRateLimit(`login:ip:${ip}`, 10, 15 * 60_000, 15 * 60_000);
  const acctLimit = await checkRateLimit(`login:email:${email}`, 5, 15 * 60_000, 15 * 60_000);
  if (!ipLimit.allowed || !acctLimit.allowed) {
    const retry = Math.max(ipLimit.retryAfterSec, acctLimit.retryAfterSec);
    return fail(c, 429, "RATE_LIMITED", `Too many failed login attempts. Try again in ${Math.ceil(retry / 60)} minute(s).`);
  }

  const anon = createAnonAuthClient();
  const { data, error } = await anon.auth.signInWithPassword({
    email,
    password: parsed.data.password,
  });

  if (error || !data.session || !data.user) {
    return fail(c, 401, "INVALID_CREDENTIALS", "Invalid email or password.");
  }

  const db = getAdminClient();
  const { data: profileRow } = await db
    .from("profiles")
    .select("id, email, full_name, avatar_url, designation, role_id, is_active, last_login_at, created_at, roles(slug, name)")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profileRow || !profileRow.is_active) {
    return fail(c, 403, "ACCOUNT_INACTIVE", "This account does not have active admin access.");
  }

  await clearRateLimit(`login:email:${email}`);
  await db
    .from("profiles")
    .update({ last_login_at: new Date().toISOString() })
    .eq("id", data.user.id);

  setAuthCookies(c, data.session.access_token, data.session.refresh_token, data.session.expires_in);

  const profile = mapProfile(profileRow as Record<string, unknown>);
  const { data: dbPerms } = await db
    .from("role_permissions")
    .select("permission")
    .eq("role_id", profileRow.role_id);
  const permissions =
    dbPerms && dbPerms.length > 0 ? dbPerms.map((p) => p.permission) : ROLE_PERMISSIONS[profile.roleSlug];

  await logActivity({
    actorId: profile.id,
    action: "auth.login",
    entityType: "profile",
    entityId: profile.id,
    summary: `${profile.fullName} signed in.`,
    ip,
  });

  return ok(c, { user: profile, permissions });
});

authRoutes.post("/logout", async (c) => {
  clearAuthCookies(c);
  return ok(c, { signedOut: true });
});

authRoutes.post("/forgot-password", async (c) => {
  const unconf = ensureConfigured(c);
  if (unconf) return unconf;

  const ip = getClientIp(c.req.raw.headers);
  const limit = await checkRateLimit(`reset:${ip}`, 5, 15 * 60_000, 15 * 60_000);
  if (!limit.allowed) {
    return fail(c, 429, "RATE_LIMITED", "Too many password reset requests. Wait a few minutes.");
  }

  const body = await c.req.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Enter a valid email address.", zodFieldErrors(parsed.error.issues));
  }

  try {
    const anon = createAnonAuthClient();
    await anon.auth.resetPasswordForEmail(parsed.data.email.toLowerCase(), {
      redirectTo: `${env.adminAppUrl}/admin/reset-password`,
    });
  } catch {
    // Do not leak account existence
  }

  return ok(c, {
    message: "If an active admin account matches that email, a reset link has been sent.",
  });
});

authRoutes.post("/reset-password", async (c) => {
  const unconf = ensureConfigured(c);
  if (unconf) return unconf;

  const body = await c.req.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review the password requirements.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const { data: userData, error: userErr } = await db.auth.getUser(parsed.data.accessToken);
  if (userErr || !userData.user) {
    return fail(c, 401, "INVALID_TOKEN", "This password reset link is invalid or expired.");
  }

  const { error: updErr } = await db.auth.admin.updateUserById(userData.user.id, {
    password: parsed.data.newPassword,
  });
  if (updErr) {
    return fail(c, 400, "UPDATE_FAILED", updErr.message);
  }

  await logActivity({
    actorId: userData.user.id,
    action: "auth.password_reset",
    entityType: "profile",
    entityId: userData.user.id,
    summary: "Password updated via recovery link.",
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, { message: "Password updated. You can now sign in with your new password." });
});

authRoutes.get("/me", requireAuth, async (c) => {
  const auth = c.get("auth");
  return ok(c, {
    user: auth.user,
    permissions: auth.permissions,
  });
});

authRoutes.post("/change-password", requireAuth, async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review the password requirements.", zodFieldErrors(parsed.error.issues));
  }

  const anon = createAnonAuthClient();
  const { error: verifyErr } = await anon.auth.signInWithPassword({
    email: auth.user.email,
    password: parsed.data.currentPassword,
  });
  if (verifyErr) {
    return fail(c, 401, "WRONG_PASSWORD", "Your current password is incorrect.");
  }

  const db = getAdminClient();
  const { error: updErr } = await db.auth.admin.updateUserById(auth.user.id, {
    password: parsed.data.newPassword,
  });
  if (updErr) {
    return fail(c, 400, "UPDATE_FAILED", updErr.message);
  }

  await logActivity({
    actorId: auth.user.id,
    action: "auth.password_changed",
    entityType: "profile",
    entityId: auth.user.id,
    summary: `${auth.user.fullName} changed their password.`,
    ip: getClientIp(c.req.raw.headers),
  });

  return ok(c, { message: "Password changed successfully." });
});

// Helper re-export placeholder not needed here
void buildMeta;
