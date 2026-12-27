import { Hono } from "hono";
import { productSchema, updateProductSchema } from "../../../shared/schemas/index.js";
import { getAdminClient } from "../lib/supabase.js";
import { fail, ok, zodFieldErrors } from "../lib/http.js";
import { getClientIp } from "../lib/security.js";
import { logActivity } from "../lib/audit.js";
import { revalidatePublicSite } from "../lib/revalidate.js";
import { mapProduct } from "../lib/mappers.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

export const productsRoutes = new Hono();

productsRoutes.use("*", requireAuth);

const PRODUCT_SELECT = "*, cover_image:media_assets!products_cover_image_id_fkey(public_url)";

productsRoutes.get("/", requirePermission("products.read"), async (c) => {
  const db = getAdminClient();
  const includeArchived = c.req.query("includeArchived") === "true";
  const status = c.req.query("status")?.trim() || "";
  const category = c.req.query("category")?.trim() || "";
  const division = c.req.query("division")?.trim() || "";
  const search = c.req.query("search")?.trim() || "";

  let query = db.from("products").select(PRODUCT_SELECT);
  if (!includeArchived) query = query.eq("is_archived", false);
  if (status && status !== "all") query = query.eq("product_status", status);
  if (category && category !== "all") query = query.eq("category", category);
  if (division && division !== "all") query = query.eq("division", division);
  if (search) {
    const safe = search.replace(/[%,()]/g, "");
    query = query.or(
      `name.ilike.%${safe}%,slug.ilike.%${safe}%,short_description.ilike.%${safe}%,category.ilike.%${safe}%`
    );
  }

  const { data, error } = await query
    .order("is_archived", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return fail(c, 500, "DB_ERROR", "Failed to load products.");
  return ok(c, (data ?? []).map((r) => mapProduct(r as Record<string, unknown>)));
});

productsRoutes.get("/:id", requirePermission("products.read"), async (c) => {
  const db = getAdminClient();
  const id = c.req.param("id");
  const { data, error } = await db
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return fail(c, 404, "NOT_FOUND", "Product not found.");
  return ok(c, mapProduct(data as Record<string, unknown>));
});

productsRoutes.post("/", requirePermission("products.write"), async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review the highlighted product fields.", zodFieldErrors(parsed.error.issues));
  }

  const d = parsed.data;
  const canPublish = auth.permissions.includes("products.publish");
  const isPublished = d.isPublished && canPublish;

  const db = getAdminClient();
  const { data, error } = await db
    .from("products")
    .insert({
      name: d.name,
      slug: d.slug,
      division: d.division,
      tagline: d.tagline,
      short_description: d.shortDescription,
      overview: d.overview,
      category: d.category,
      product_status: d.productStatus,
      is_published: isPublished,
      is_archived: d.isArchived,
      is_featured: d.isFeatured,
      sort_order: d.sortOrder,
      cover_image_id: d.coverImageId ?? null,
      mockup_variant: d.mockupVariant,
      screenshots: d.screenshots,
      demo_video_url: d.demoVideoUrl || null,
      demo_url: d.demoUrl || null,
      problem_statement: d.problemStatement,
      solution_statement: d.solutionStatement,
      features: d.features,
      how_it_works: d.howItWorks,
      faqs: d.faqs,
      pricing_mode: d.pricingMode,
      pricing_label: d.pricingLabel || null,
      pricing_note: d.pricingNote || null,
      pricing_tiers: d.pricingTiers,
      primary_cta_label: d.primaryCtaLabel,
      primary_cta_href: d.primaryCtaHref || null,
      secondary_cta_label: d.secondaryCtaLabel,
      secondary_cta_href: d.secondaryCtaHref || null,
      cta_mode: d.ctaMode,
      seo_title: d.seoTitle || null,
      seo_description: d.seoDescription || null,
      created_by: auth.user.id,
      updated_by: auth.user.id,
      published_at: isPublished ? new Date().toISOString() : null,
      archived_at: d.isArchived ? new Date().toISOString() : null,
    })
    .select(PRODUCT_SELECT)
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      return fail(c, 409, "DUPLICATE_SLUG", "A product with that URL slug already exists.");
    }
    return fail(c, 500, "DB_ERROR", "Failed to create product.");
  }

  await logActivity({
    actorId: auth.user.id,
    action: "product.created",
    entityType: "product",
    entityId: data.id,
    summary: `Created product ${d.name} (${d.productStatus}, ${isPublished ? "published" : "draft"}).`,
    ip: getClientIp(c.req.raw.headers),
  });

  await revalidatePublicSite(["public-products"], ["/", "/ai", "/automate", "/products", `/products/${data.slug}`, "/sitemap.xml"]);
  return ok(c, mapProduct(data as Record<string, unknown>), 201);
});

productsRoutes.patch("/:id", requirePermission("products.write"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateProductSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review the highlighted product fields.", zodFieldErrors(parsed.error.issues));
  }

  const d = parsed.data;
  if (d.isPublished === true && !auth.permissions.includes("products.publish")) {
    return fail(c, 403, "FORBIDDEN", "Your role cannot publish products.");
  }

  const db = getAdminClient();
  const { data: existing } = await db
    .from("products")
    .select("id, slug, name, is_published, is_archived")
    .eq("id", id)
    .maybeSingle();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Product not found.");

  const patch: Record<string, unknown> = { updated_by: auth.user.id };
  if (d.name !== undefined) patch.name = d.name;
  if (d.slug !== undefined) patch.slug = d.slug;
  if (d.division !== undefined) patch.division = d.division;
  if (d.tagline !== undefined) patch.tagline = d.tagline;
  if (d.shortDescription !== undefined) patch.short_description = d.shortDescription;
  if (d.overview !== undefined) patch.overview = d.overview;
  if (d.category !== undefined) patch.category = d.category;
  if (d.productStatus !== undefined) patch.product_status = d.productStatus;
  if (d.isFeatured !== undefined) patch.is_featured = d.isFeatured;
  if (d.sortOrder !== undefined) patch.sort_order = d.sortOrder;
  if (d.coverImageId !== undefined) patch.cover_image_id = d.coverImageId;
  if (d.mockupVariant !== undefined) patch.mockup_variant = d.mockupVariant;
  if (d.screenshots !== undefined) patch.screenshots = d.screenshots;
  if (d.demoVideoUrl !== undefined) patch.demo_video_url = d.demoVideoUrl || null;
  if (d.demoUrl !== undefined) patch.demo_url = d.demoUrl || null;
  if (d.problemStatement !== undefined) patch.problem_statement = d.problemStatement;
  if (d.solutionStatement !== undefined) patch.solution_statement = d.solutionStatement;
  if (d.features !== undefined) patch.features = d.features;
  if (d.howItWorks !== undefined) patch.how_it_works = d.howItWorks;
  if (d.faqs !== undefined) patch.faqs = d.faqs;
  if (d.pricingMode !== undefined) patch.pricing_mode = d.pricingMode;
  if (d.pricingLabel !== undefined) patch.pricing_label = d.pricingLabel || null;
  if (d.pricingNote !== undefined) patch.pricing_note = d.pricingNote || null;
  if (d.pricingTiers !== undefined) patch.pricing_tiers = d.pricingTiers;
  if (d.primaryCtaLabel !== undefined) patch.primary_cta_label = d.primaryCtaLabel;
  if (d.primaryCtaHref !== undefined) patch.primary_cta_href = d.primaryCtaHref || null;
  if (d.secondaryCtaLabel !== undefined) patch.secondary_cta_label = d.secondaryCtaLabel;
  if (d.secondaryCtaHref !== undefined) patch.secondary_cta_href = d.secondaryCtaHref || null;
  if (d.ctaMode !== undefined) patch.cta_mode = d.ctaMode;
  if (d.seoTitle !== undefined) patch.seo_title = d.seoTitle || null;
  if (d.seoDescription !== undefined) patch.seo_description = d.seoDescription || null;

  if (d.isPublished !== undefined) {
    patch.is_published = d.isPublished;
    if (d.isPublished && !existing.is_published) {
      patch.published_at = new Date().toISOString();
    }
  }
  if (d.isArchived !== undefined) {
    patch.is_archived = d.isArchived;
    patch.archived_at = d.isArchived ? new Date().toISOString() : null;
    if (d.isArchived) {
      patch.is_published = false;
    }
  }

  const { data, error } = await db
    .from("products")
    .update(patch)
    .eq("id", id)
    .select(PRODUCT_SELECT)
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      return fail(c, 409, "DUPLICATE_SLUG", "Another product already uses that URL slug.");
    }
    return fail(c, 500, "DB_ERROR", "Failed to update product.");
  }
  if (!data) return fail(c, 404, "NOT_FOUND", "Product not found.");

  await logActivity({
    actorId: auth.user.id,
    action: "product.updated",
    entityType: "product",
    entityId: id,
    summary: `Updated product ${data.name}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  const paths = Array.from(
    new Set(["/", "/ai", "/automate", "/products", `/products/${existing.slug}`, `/products/${data.slug}`, "/sitemap.xml"])
  );
  await revalidatePublicSite(["public-products"], paths);
  return ok(c, mapProduct(data as Record<string, unknown>));
});

productsRoutes.delete("/:id", requirePermission("products.delete"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const db = getAdminClient();

  const { data: existing } = await db
    .from("products")
    .select("name, slug")
    .eq("id", id)
    .maybeSingle();
  if (!existing) return fail(c, 404, "NOT_FOUND", "Product not found.");

  const { error } = await db.from("products").delete().eq("id", id);
  if (error) return fail(c, 500, "DB_ERROR", "Failed to delete product.");

  await logActivity({
    actorId: auth.user.id,
    action: "product.deleted",
    entityType: "product",
    entityId: id,
    summary: `Deleted product ${existing.name}.`,
    ip: getClientIp(c.req.raw.headers),
  });

  await revalidatePublicSite(["public-products"], ["/products", `/products/${existing.slug}`, "/sitemap.xml"]);
  return ok(c, { deleted: true });
});
