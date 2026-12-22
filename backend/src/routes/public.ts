import { Hono } from "hono";
import crypto from "node:crypto";
import { publicDemoRequestSchema, publicWaitlistSchema } from "../../../shared/schemas/index.js";
import { isSupabaseConfigured } from "../config/env.js";
import { getAdminClient } from "../lib/supabase.js";
import { fail, ok, zodFieldErrors } from "../lib/http.js";
import { getClientIp, hashIdentifier } from "../lib/security.js";
import { checkRateLimit } from "../lib/rateLimit.js";
import { logActivity, notifyRoles } from "../lib/audit.js";
import { mapProduct } from "../lib/mappers.js";

export const publicRoutes = new Hono();

const PUBLIC_PRODUCT_SELECT =
  "*, cover_image:media_assets!products_cover_image_id_fkey(public_url)";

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

/**
 * Public published products catalog (excludes drafts & archived items).
 */
publicRoutes.get("/products", async (c) => {
  if (!isSupabaseConfigured) return ok(c, []);
  try {
    const db = getAdminClient();
    const { data, error } = await db
      .from("products")
      .select(PUBLIC_PRODUCT_SELECT)
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) return fail(c, 500, "DB_ERROR", "Failed to load products.");
    return ok(c, (data ?? []).map((r) => mapProduct(r as Record<string, unknown>)));
  } catch {
    return fail(c, 500, "DB_ERROR", "Failed to load products.");
  }
});

publicRoutes.get("/products/:slug", async (c) => {
  if (!isSupabaseConfigured) return fail(c, 503, "NOT_CONFIGURED", "Database not configured.");
  try {
    const slug = c.req.param("slug");
    const db = getAdminClient();
    const { data, error } = await db
      .from("products")
      .select(PUBLIC_PRODUCT_SELECT)
      .eq("slug", slug)
      .eq("is_published", true)
      .eq("is_archived", false)
      .maybeSingle();

    if (error || !data) return fail(c, 404, "NOT_FOUND", "Product not found.");
    return ok(c, mapProduct(data as Record<string, unknown>));
  } catch {
    return fail(c, 500, "DB_ERROR", "Failed to load product.");
  }
});

/**
 * Public Demo Request submission endpoint (rate-limited, honeypot + dwell checked,
 * consent enforced, writes via service_role — demo_requests has zero anon access).
 */
publicRoutes.post("/demo-requests", async (c) => {
  if (!isSupabaseConfigured) {
    return fail(c, 503, "NOT_CONFIGURED", "Demo request storage is not configured in this environment.");
  }

  const ip = getClientIp(c.req.raw.headers);
  const limit = await checkRateLimit(`public:demo:${ip}`, 8, 10 * 60_000, 15 * 60_000);
  if (!limit.allowed) {
    return fail(
      c,
      429,
      "RATE_LIMITED",
      `Too many requests submitted recently. Please wait ${Math.max(1, Math.ceil(limit.retryAfterSec / 60))} minute(s) and try again.`
    );
  }

  const body = await c.req.json().catch(() => null);
  const parsed = publicDemoRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Please review the highlighted fields.", zodFieldErrors(parsed.error.issues));
  }

  const d = parsed.data;
  if (d.website && d.website.trim().length > 0) {
    return fail(c, 400, "SPAM_DETECTED", "Submission could not be accepted.");
  }
  if (typeof d.formStartedAt === "number" && Date.now() - d.formStartedAt < 1200) {
    return fail(c, 400, "SPAM_DETECTED", "Please take a moment before submitting the form.");
  }

  const db = getAdminClient();
  let productId: string | null = null;
  let productSlug: string | null = d.productSlug?.trim() || null;
  let productName = d.productName;

  if (productSlug) {
    const { data: prod } = await db
      .from("products")
      .select("id, name, slug")
      .eq("slug", productSlug)
      .eq("is_archived", false)
      .maybeSingle();
    if (prod) {
      productId = String(prod.id);
      productName = String(prod.name);
      productSlug = String(prod.slug);
    }
  }

  const referenceId = `DM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const nowIso = new Date().toISOString();

  const { data: inserted, error } = await db
    .from("demo_requests")
    .insert({
      reference_id: referenceId,
      name: d.name,
      business_email: d.businessEmail.toLowerCase(),
      company: d.company,
      product_id: productId,
      product_name: productName,
      product_slug: productSlug,
      requirements: d.requirements,
      preferred_contact_method: d.preferredContactMethod,
      contact_detail: d.contactDetail || null,
      status: "new",
      consent_accepted: true,
      consent_timestamp: nowIso,
      source_page: d.sourcePage || null,
      ip_hash: hashIdentifier(ip),
    })
    .select("id, reference_id, name, product_name")
    .single();

  if (error || !inserted) {
    return fail(c, 500, "DB_ERROR", "We could not save your demo request right now. Please try again.");
  }

  await logActivity({
    actorId: null,
    action: "demo_request.received",
    entityType: "demo_request",
    entityId: inserted.id,
    summary: `New demo request: ${inserted.name} (${d.company}) — ${inserted.product_name}.`,
    ip,
  });

  await notifyRoles({
    roleSlugs: ["super_admin", "admin"],
    type: "lead_new",
    title: `Demo request: ${inserted.product_name}`,
    body: `${d.name} from ${d.company} (${referenceId})`,
    link: "/products?tab=demos",
  });

  return ok(
    c,
    {
      id: inserted.id,
      referenceId: inserted.reference_id,
      message: "Thank you — your demo request has been saved. Our team will reach out using your preferred contact method.",
    },
    201
  );
});

/**
 * Public Early-Access Waitlist signup endpoint (duplicate-safe, rate-limited,
 * honeypot + dwell checked, consent enforced).
 */
publicRoutes.post("/waitlist", async (c) => {
  if (!isSupabaseConfigured) {
    return fail(c, 503, "NOT_CONFIGURED", "Early-access waitlist is not configured in this environment.");
  }

  const ip = getClientIp(c.req.raw.headers);
  const limit = await checkRateLimit(`public:waitlist:${ip}`, 10, 10 * 60_000, 15 * 60_000);
  if (!limit.allowed) {
    return fail(c, 429, "RATE_LIMITED", "Too many signup attempts. Please wait a few minutes and try again.");
  }

  const body = await c.req.json().catch(() => null);
  const parsed = publicWaitlistSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Please review the highlighted fields.", zodFieldErrors(parsed.error.issues));
  }

  const d = parsed.data;
  if (d.website && d.website.trim().length > 0) {
    return fail(c, 400, "SPAM_DETECTED", "Submission could not be accepted.");
  }
  if (typeof d.formStartedAt === "number" && Date.now() - d.formStartedAt < 1200) {
    return fail(c, 400, "SPAM_DETECTED", "Please take a moment before submitting the form.");
  }

  const db = getAdminClient();
  const normalizedEmail = d.email.toLowerCase();
  const { data: prod } = await db
    .from("products")
    .select("id, name, slug")
    .eq("slug", d.productSlug)
    .eq("is_archived", false)
    .maybeSingle();

  const productId = prod ? String(prod.id) : null;
  const productName = prod ? String(prod.name) : d.productName || d.productSlug;

  // Check duplicate gracefully before insert
  const { data: existing } = await db
    .from("product_waitlist")
    .select("id")
    .eq("product_slug", d.productSlug)
    .ilike("email", normalizedEmail)
    .maybeSingle();

  if (existing) {
    return ok(
      c,
      {
        id: existing.id,
        alreadyJoined: true,
        message: `You're already on the early-access list for ${productName}. We'll reach out as soon as previews open.`,
      },
      200
    );
  }

  const { data: inserted, error } = await db
    .from("product_waitlist")
    .insert({
      email: normalizedEmail,
      name: d.name || null,
      company: d.company || null,
      product_id: productId,
      product_slug: d.productSlug,
      product_name: productName,
      notes: d.notes || null,
      status: "waiting",
      consent_accepted: true,
      consent_timestamp: new Date().toISOString(),
      source_page: d.sourcePage || null,
      ip_hash: hashIdentifier(ip),
    })
    .select("id, email, product_name")
    .single();

  if (error || !inserted) {
    if (error?.code === "23505") {
      return ok(
        c,
        {
          alreadyJoined: true,
          message: `You're already on the early-access list for ${productName}.`,
        },
        200
      );
    }
    return fail(c, 500, "DB_ERROR", "We could not save your waitlist signup right now.");
  }

  await logActivity({
    actorId: null,
    action: "waitlist.joined",
    entityType: "product_waitlist",
    entityId: inserted.id,
    summary: `Early-access signup for ${inserted.product_name}: ${inserted.email}.`,
    ip,
  });

  await notifyRoles({
    roleSlugs: ["super_admin", "admin"],
    type: "lead_new",
    title: `Early access: ${inserted.product_name}`,
    body: `${d.name ? `${d.name} (${inserted.email})` : inserted.email}`,
    link: "/products?tab=waitlist",
  });

  return ok(
    c,
    {
      id: inserted.id,
      alreadyJoined: false,
      message: `You're on the early-access list for ${productName}. We'll notify you when previews open.`,
    },
    201
  );
});
