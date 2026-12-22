import type { Context, MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { ProfileSummary } from "../../../shared/types/index.js";
import type { Permission } from "../../../shared/permissions.js";
import { ROLE_PERMISSIONS } from "../../../shared/permissions.js";
import { env, isSupabaseConfigured } from "../config/env.js";
import { createAnonAuthClient, getAdminClient } from "../lib/supabase.js";
import { fail } from "../lib/http.js";
import { mapProfile } from "../lib/mappers.js";

export const ACCESS_COOKIE = "upshift_admin_at";
export const REFRESH_COOKIE = "upshift_admin_rt";

export interface AuthContext {
  user: ProfileSummary;
  permissions: readonly Permission[];
  accessToken: string;
}

declare module "hono" {
  interface ContextVariableMap {
    auth: AuthContext;
  }
}

export function setAuthCookies(c: Context, accessToken: string, refreshToken: string, expiresIn = 3600) {
  setCookie(c, ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: "Lax",
    secure: env.cookieSecure,
    path: "/",
    maxAge: expiresIn,
  });
  setCookie(c, REFRESH_COOKIE, refreshToken, {
    httpOnly: true,
    sameSite: "Lax",
    secure: env.cookieSecure,
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export function clearAuthCookies(c: Context) {
  deleteCookie(c, ACCESS_COOKIE, { path: "/" });
  deleteCookie(c, REFRESH_COOKIE, { path: "/" });
}

async function resolveProfileWithPermissions(userId: string): Promise<{
  profile: ProfileSummary;
  permissions: readonly Permission[];
} | null> {
  const db = getAdminClient();
  const { data: row, error } = await db
    .from("profiles")
    .select("id, email, full_name, avatar_url, designation, role_id, is_active, last_login_at, created_at, roles(slug, name)")
    .eq("id", userId)
    .maybeSingle();

  if (error || !row || !row.is_active) return null;

  const profile = mapProfile(row as Record<string, unknown>);
  const { data: dbPerms } = await db
    .from("role_permissions")
    .select("permission")
    .eq("role_id", row.role_id);

  const permissions =
    dbPerms && dbPerms.length > 0
      ? (dbPerms.map((p) => p.permission) as Permission[])
      : ROLE_PERMISSIONS[profile.roleSlug];

  return { profile, permissions };
}

export const requireAuth: MiddlewareHandler = async (c, next) => {
  if (!isSupabaseConfigured) {
    return fail(
      c,
      503,
      "NOT_CONFIGURED",
      "Supabase is not configured in backend/.env yet."
    );
  }

  const header = c.req.header("authorization");
  let token = header?.startsWith("Bearer ") ? header.slice(7).trim() : getCookie(c, ACCESS_COOKIE);
  const refreshToken = getCookie(c, REFRESH_COOKIE);

  const db = getAdminClient();
  let userId: string | null = null;

  if (token) {
    const { data, error } = await db.auth.getUser(token);
    if (!error && data.user) {
      userId = data.user.id;
    }
  }

  if (!userId && refreshToken) {
    const anon = createAnonAuthClient();
    const { data: refreshed, error } = await anon.auth.refreshSession({
      refresh_token: refreshToken,
    });
    if (!error && refreshed.session && refreshed.user) {
      token = refreshed.session.access_token;
      userId = refreshed.user.id;
      setAuthCookies(
        c,
        refreshed.session.access_token,
        refreshed.session.refresh_token,
        refreshed.session.expires_in
      );
    }
  }

  if (!userId || !token) {
    clearAuthCookies(c);
    return fail(c, 401, "UNAUTHENTICATED", "Please sign in to access the UPSHIFT admin dashboard.");
  }

  const resolved = await resolveProfileWithPermissions(userId);
  if (!resolved) {
    clearAuthCookies(c);
    return fail(c, 403, "ACCOUNT_INACTIVE", "This admin account is deactivated or missing a role profile.");
  }

  c.set("auth", {
    user: resolved.profile,
    permissions: resolved.permissions,
    accessToken: token,
  });

  await next();
};

export function requirePermission(...needed: Permission[]): MiddlewareHandler {
  return async (c, next) => {
    const auth = c.get("auth");
    if (!auth) {
      return fail(c, 401, "UNAUTHENTICATED", "Authentication required.");
    }
    const allowed = needed.some((p) => auth.permissions.includes(p));
    if (!allowed) {
      return fail(
        c,
        403,
        "FORBIDDEN",
        `Your role (${auth.user.roleName}) does not have permission for this action.`
      );
    }
    await next();
  };
}
