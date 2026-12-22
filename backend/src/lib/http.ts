import type { Context } from "hono";
import type { PaginationMeta } from "../../../shared/types/index.js";
import { isSupabaseConfigured } from "../config/env.js";

export function ok<T>(c: Context, data: T, status: 200 | 201 = 200, meta?: PaginationMeta) {
  return c.json({ ok: true as const, data, ...(meta ? { meta } : {}) }, status);
}

export function fail(
  c: Context,
  status: 400 | 401 | 403 | 404 | 409 | 429 | 500 | 502 | 503,
  code: string,
  message: string,
  fieldErrors?: Record<string, string>
) {
  return c.json(
    { ok: false as const, code, message, ...(fieldErrors ? { fieldErrors } : {}) },
    status
  );
}

export function ensureConfigured(c: Context) {
  if (!isSupabaseConfigured) {
    return fail(
      c,
      503,
      "NOT_CONFIGURED",
      "Supabase credentials are not configured in backend/.env yet. Follow backend/README.md to connect your free-tier database."
    );
  }
  return null;
}

export function zodFieldErrors(issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export function parsePagination(c: Context): { page: number; pageSize: number; from: number; to: number } {
  const pageRaw = Number(c.req.query("page") || 1);
  const sizeRaw = Number(c.req.query("pageSize") || 20);
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  const pageSize = Number.isFinite(sizeRaw) && sizeRaw >= 1 ? Math.min(Math.floor(sizeRaw), 100) : 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  return { page, pageSize, from, to };
}

export function buildMeta(page: number, pageSize: number, total: number): PaginationMeta {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}
