import { Hono } from "hono";
import { isSupabaseConfigured } from "../config/env.js";
import { getAdminClient } from "../lib/supabase.js";
import { fail, ok } from "../lib/http.js";

export const publicRoutes = new Hono();

/**
 * Read-only public endpoint returning ONLY explicitly published CMS sections
 * (never draft_content, never notification_settings, never private records).
 */
publicRoutes.get("/cms", async (c) => {
  if (!isSupabaseConfigured) return ok(c, {});
  try {
    const db = getAdminClient();
    const { data, error } = await db
      .from("website_content")
      .select("section_key, published_content, published_at")
      .eq("status", "published")
      .not("published_content", "is", null)
      .neq("section_key", "notification_settings");

    if (error) return fail(c, 500, "DB_ERROR", "Failed to load public content.");
    const map: Record<string, unknown> = {};
    for (const row of data ?? []) {
      map[String(row.section_key)] = row.published_content;
    }
    return ok(c, map);
  } catch {
    return fail(c, 500, "DB_ERROR", "Failed to load public content.");
  }
});
