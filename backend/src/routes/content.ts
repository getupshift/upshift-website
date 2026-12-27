import { Hono } from "hono";
import {
  cmsKeyParamSchema,
  portfolioSchema,
  serviceSchema,
  testimonialSchema,
  updateCmsSectionSchema,
  updatePortfolioSchema,
  updateServiceSchema,
  updateTestimonialSchema,
} from "../../../shared/schemas/index.js";
import { getAdminClient } from "../lib/supabase.js";
import { fail, ok, zodFieldErrors } from "../lib/http.js";
import { getClientIp } from "../lib/security.js";
import { logActivity } from "../lib/audit.js";
import { revalidatePublicSite } from "../lib/revalidate.js";
import {
  mapMediaAsset,
  mapPortfolio,
  mapService,
  mapTestimonial,
  mapWebsiteContent,
} from "../lib/mappers.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

export const contentRoutes = new Hono();

contentRoutes.use("*", requireAuth);

// ─── SERVICES ───
contentRoutes.get("/services", requirePermission("services.read"), async (c) => {
  const db = getAdminClient();
  const { data, error } = await db
    .from("services")
    .select("*, featured_image:media_assets(public_url)")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) return fail(c, 500, "DB_ERROR", "Failed to load services.");
  return ok(c, (data ?? []).map((r) => mapService(r as Record<string, unknown>)));
});

contentRoutes.post("/services", requirePermission("services.write"), async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review service fields.", zodFieldErrors(parsed.error.issues));
  }
  const d = parsed.data;
  const status = d.status === "published" && !auth.permissions.includes("services.publish") ? "draft" : d.status;
  const db = getAdminClient();
  const { data, error } = await db
    .from("services")
    .insert({
      name: d.name,
      slug: d.slug,
      division: d.division,
      category: d.category,
      tagline: d.tagline || null,
      description: d.description,
      featured_image_id: d.featuredImageId ?? null,
      features: d.features,
      benefits: d.benefits,
      pricing_info: d.pricingInfo || null,
      seo_title: d.seoTitle || null,
      seo_description: d.seoDescription || null,
      status,
      sort_order: d.sortOrder,
    })
    .select("*, featured_image:media_assets(public_url)")
    .single();
  if (error || !data) {
    if (error?.code === "23505") return fail(c, 409, "DUPLICATE_SLUG", "A service with that slug already exists.");
    return fail(c, 500, "DB_ERROR", "Failed to create service.");
  }
  await logActivity({
    actorId: auth.user.id,
    action: "service.created",
    entityType: "service",
    entityId: data.id,
    summary: `Created service ${d.name} (${status}).`,
    ip: getClientIp(c.req.raw.headers),
  });
  void revalidatePublicSite(["public-services"], ["/", "/services"]);
  return ok(c, mapService(data as Record<string, unknown>), 201);
});

contentRoutes.patch("/services/:id", requirePermission("services.write"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateServiceSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review service fields.", zodFieldErrors(parsed.error.issues));
  }
  const d = parsed.data;
  if (d.status === "published" && !auth.permissions.includes("services.publish")) {
    return fail(c, 403, "FORBIDDEN", "Your role cannot publish services.");
  }
  const patch: Record<string, unknown> = {};
  if (d.name !== undefined) patch.name = d.name;
  if (d.slug !== undefined) patch.slug = d.slug;
  if (d.division !== undefined) patch.division = d.division;
  if (d.category !== undefined) patch.category = d.category;
  if (d.tagline !== undefined) patch.tagline = d.tagline || null;
  if (d.description !== undefined) patch.description = d.description;
  if (d.featuredImageId !== undefined) patch.featured_image_id = d.featuredImageId;
  if (d.features !== undefined) patch.features = d.features;
  if (d.benefits !== undefined) patch.benefits = d.benefits;
  if (d.pricingInfo !== undefined) patch.pricing_info = d.pricingInfo || null;
  if (d.seoTitle !== undefined) patch.seo_title = d.seoTitle || null;
  if (d.seoDescription !== undefined) patch.seo_description = d.seoDescription || null;
  if (d.status !== undefined) patch.status = d.status;
  if (d.sortOrder !== undefined) patch.sort_order = d.sortOrder;

  const db = getAdminClient();
  const { data, error } = await db
    .from("services")
    .update(patch)
    .eq("id", id)
    .select("*, featured_image:media_assets(public_url)")
    .maybeSingle();
  if (error || !data) return fail(c, 404, "NOT_FOUND", "Service not found.");

  await logActivity({
    actorId: auth.user.id,
    action: "service.updated",
    entityType: "service",
    entityId: id,
    summary: `Updated service ${data.name}.`,
    ip: getClientIp(c.req.raw.headers),
  });
  void revalidatePublicSite(["public-services"], ["/", "/services", `/services/${data.slug}`]);
  return ok(c, mapService(data as Record<string, unknown>));
});

contentRoutes.delete("/services/:id", requirePermission("services.delete"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const db = getAdminClient();
  await db.from("services").delete().eq("id", id);
  await logActivity({
    actorId: auth.user.id,
    action: "service.deleted",
    entityType: "service",
    entityId: id,
    summary: `Deleted service ${id}.`,
    ip: getClientIp(c.req.raw.headers),
  });
  void revalidatePublicSite(["public-services"], ["/", "/services"]);
  return ok(c, { deleted: true });
});

// ─── PORTFOLIO ───
contentRoutes.get("/portfolio", requirePermission("portfolio.read"), async (c) => {
  const db = getAdminClient();
  const { data, error } = await db
    .from("portfolio_items")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) return fail(c, 500, "DB_ERROR", "Failed to load portfolio items.");

  const items = (data ?? []).map((r) => mapPortfolio(r as Record<string, unknown>));
  const allImageIds = Array.from(new Set(items.flatMap((i) => i.imageIds)));
  if (allImageIds.length > 0) {
    const { data: assetRows } = await db
      .from("media_assets")
      .select("*")
      .in("id", allImageIds);
    const mapById = new Map(
      (assetRows ?? []).map((a) => [String(a.id), mapMediaAsset(a as Record<string, unknown>)])
    );
    for (const item of items) {
      item.images = item.imageIds
        .map((id) => mapById.get(id))
        .filter((v): v is NonNullable<typeof v> => Boolean(v));
    }
  }
  return ok(c, items);
});

contentRoutes.post("/portfolio", requirePermission("portfolio.write"), async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = portfolioSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review portfolio fields.", zodFieldErrors(parsed.error.issues));
  }
  const d = parsed.data;
  const status = d.status === "published" && !auth.permissions.includes("portfolio.publish") ? "draft" : d.status;
  const db = getAdminClient();
  const { data, error } = await db
    .from("portfolio_items")
    .insert({
      title: d.title,
      slug: d.slug,
      division: d.division,
      client_name: d.clientName || null,
      is_concept_study: d.isConceptStudy,
      category: d.category,
      description: d.description,
      case_study_content: d.caseStudyContent,
      services_provided: d.servicesProvided,
      results: d.results,
      image_ids: d.imageIds,
      video_asset_id: d.videoAssetId ?? null,
      source_project_id: d.sourceProjectId ?? null,
      is_featured: d.isFeatured,
      status,
      approved_by: status === "published" ? auth.user.id : null,
      approved_at: status === "published" ? new Date().toISOString() : null,
      sort_order: d.sortOrder,
    })
    .select("*")
    .single();
  if (error || !data) {
    if (error?.code === "23505") return fail(c, 409, "DUPLICATE_SLUG", "A portfolio item with that slug already exists.");
    return fail(c, 500, "DB_ERROR", "Failed to create portfolio entry.");
  }
  await logActivity({
    actorId: auth.user.id,
    action: "portfolio.created",
    entityType: "portfolio",
    entityId: data.id,
    summary: `Created portfolio entry ${d.title} (${status}).`,
    ip: getClientIp(c.req.raw.headers),
  });
  void revalidatePublicSite(["public-work"], ["/", "/studio", "/work", `/work/${data.slug}`]);
  return ok(c, mapPortfolio(data as Record<string, unknown>), 201);
});

contentRoutes.patch("/portfolio/:id", requirePermission("portfolio.write"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updatePortfolioSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review portfolio fields.", zodFieldErrors(parsed.error.issues));
  }
  const d = parsed.data;
  if (d.status === "published" && !auth.permissions.includes("portfolio.publish")) {
    return fail(c, 403, "FORBIDDEN", "Your role cannot publish portfolio entries.");
  }
  const patch: Record<string, unknown> = {};
  if (d.title !== undefined) patch.title = d.title;
  if (d.slug !== undefined) patch.slug = d.slug;
  if (d.division !== undefined) patch.division = d.division;
  if (d.clientName !== undefined) patch.client_name = d.clientName || null;
  if (d.isConceptStudy !== undefined) patch.is_concept_study = d.isConceptStudy;
  if (d.category !== undefined) patch.category = d.category;
  if (d.description !== undefined) patch.description = d.description;
  if (d.caseStudyContent !== undefined) patch.case_study_content = d.caseStudyContent;
  if (d.servicesProvided !== undefined) patch.services_provided = d.servicesProvided;
  if (d.results !== undefined) patch.results = d.results;
  if (d.imageIds !== undefined) patch.image_ids = d.imageIds;
  if (d.videoAssetId !== undefined) patch.video_asset_id = d.videoAssetId;
  if (d.isFeatured !== undefined) patch.is_featured = d.isFeatured;
  if (d.sortOrder !== undefined) patch.sort_order = d.sortOrder;
  if (d.status !== undefined) {
    patch.status = d.status;
    if (d.status === "published") {
      patch.approved_by = auth.user.id;
      patch.approved_at = new Date().toISOString();
    }
  }

  const db = getAdminClient();
  const { data, error } = await db
    .from("portfolio_items")
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error || !data) return fail(c, 404, "NOT_FOUND", "Portfolio entry not found.");
  void revalidatePublicSite(["public-work"], ["/", "/studio", "/work", `/work/${data.slug}`]);
  return ok(c, mapPortfolio(data as Record<string, unknown>));
});

contentRoutes.delete("/portfolio/:id", requirePermission("portfolio.delete"), async (c) => {
  const db = getAdminClient();
  await db.from("portfolio_items").delete().eq("id", c.req.param("id"));
  void revalidatePublicSite(["public-work"], ["/", "/work"]);
  return ok(c, { deleted: true });
});

// ─── TESTIMONIALS ───
contentRoutes.get("/testimonials", requirePermission("testimonials.read"), async (c) => {
  const db = getAdminClient();
  const { data, error } = await db
    .from("testimonials")
    .select("*, client_photo:media_assets(public_url), project:projects(name)")
    .order("created_at", { ascending: false });
  if (error) return fail(c, 500, "DB_ERROR", "Failed to load testimonials.");
  return ok(c, (data ?? []).map((r) => mapTestimonial(r as Record<string, unknown>)));
});

contentRoutes.post("/testimonials", requirePermission("testimonials.write"), async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review testimonial fields.", zodFieldErrors(parsed.error.issues));
  }
  const d = parsed.data;
  const status = d.status === "published" && !auth.permissions.includes("testimonials.publish") ? "draft" : d.status;
  const db = getAdminClient();
  const { data, error } = await db
    .from("testimonials")
    .insert({
      client_name: d.clientName,
      company: d.company || null,
      designation: d.designation || null,
      quote: d.quote,
      client_photo_id: d.clientPhotoId ?? null,
      rating: d.rating ?? null,
      project_id: d.projectId ?? null,
      is_featured: d.isFeatured,
      status,
    })
    .select("*, client_photo:media_assets(public_url), project:projects(name)")
    .single();
  if (error || !data) return fail(c, 500, "DB_ERROR", "Failed to create testimonial.");
  await logActivity({
    actorId: auth.user.id,
    action: "testimonial.created",
    entityType: "testimonial",
    entityId: data.id,
    summary: `Added testimonial from ${d.clientName} (${status}).`,
    ip: getClientIp(c.req.raw.headers),
  });
  void revalidatePublicSite(["public-testimonials"], ["/"]);
  return ok(c, mapTestimonial(data as Record<string, unknown>), 201);
});

contentRoutes.patch("/testimonials/:id", requirePermission("testimonials.write"), async (c) => {
  const auth = c.get("auth");
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => null);
  const parsed = updateTestimonialSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Review testimonial fields.", zodFieldErrors(parsed.error.issues));
  }
  const d = parsed.data;
  if (d.status === "published" && !auth.permissions.includes("testimonials.publish")) {
    return fail(c, 403, "FORBIDDEN", "Your role cannot publish testimonials.");
  }
  const patch: Record<string, unknown> = {};
  if (d.clientName !== undefined) patch.client_name = d.clientName;
  if (d.company !== undefined) patch.company = d.company || null;
  if (d.designation !== undefined) patch.designation = d.designation || null;
  if (d.quote !== undefined) patch.quote = d.quote;
  if (d.clientPhotoId !== undefined) patch.client_photo_id = d.clientPhotoId;
  if (d.rating !== undefined) patch.rating = d.rating;
  if (d.projectId !== undefined) patch.project_id = d.projectId;
  if (d.isFeatured !== undefined) patch.is_featured = d.isFeatured;
  if (d.status !== undefined) patch.status = d.status;

  const db = getAdminClient();
  const { data, error } = await db
    .from("testimonials")
    .update(patch)
    .eq("id", id)
    .select("*, client_photo:media_assets(public_url), project:projects(name)")
    .maybeSingle();
  if (error || !data) return fail(c, 404, "NOT_FOUND", "Testimonial not found.");
  void revalidatePublicSite(["public-testimonials"], ["/"]);
  return ok(c, mapTestimonial(data as Record<string, unknown>));
});

contentRoutes.delete("/testimonials/:id", requirePermission("testimonials.delete"), async (c) => {
  const db = getAdminClient();
  await db.from("testimonials").delete().eq("id", c.req.param("id"));
  void revalidatePublicSite(["public-testimonials"], ["/"]);
  return ok(c, { deleted: true });
});

// ─── WEBSITE CMS / SETTINGS SECTIONS ───
contentRoutes.get("/cms", requirePermission("cms.read", "settings.read"), async (c) => {
  const db = getAdminClient();
  const { data, error } = await db.from("website_content").select("*").order("section_key");
  if (error) return fail(c, 500, "DB_ERROR", "Failed to load CMS sections.");
  return ok(c, (data ?? []).map((r) => mapWebsiteContent(r as Record<string, unknown>)));
});

contentRoutes.put("/cms/:key", requirePermission("cms.write", "settings.manage"), async (c) => {
  const auth = c.get("auth");
  const keyParsed = cmsKeyParamSchema.safeParse(c.req.param("key"));
  if (!keyParsed.success) return fail(c, 400, "INVALID_KEY", "Unknown CMS section key.");

  const body = await c.req.json().catch(() => null);
  const parsed = updateCmsSectionSchema.safeParse(body);
  if (!parsed.success) {
    return fail(c, 400, "VALIDATION_ERROR", "Invalid draft content.", zodFieldErrors(parsed.error.issues));
  }

  const db = getAdminClient();
  const { data, error } = await db
    .from("website_content")
    .upsert(
      {
        section_key: keyParsed.data,
        draft_content: parsed.data.draftContent,
        updated_by: auth.user.id,
      },
      { onConflict: "section_key" }
    )
    .select("*")
    .single();
  if (error || !data) return fail(c, 500, "DB_ERROR", "Failed to save draft.");

  await logActivity({
    actorId: auth.user.id,
    action: "cms.draft_saved",
    entityType: "website_content",
    entityId: data.id,
    summary: `Saved draft for CMS section: ${keyParsed.data}.`,
    ip: getClientIp(c.req.raw.headers),
  });
  return ok(c, mapWebsiteContent(data as Record<string, unknown>));
});

contentRoutes.post("/cms/:key/publish", requirePermission("cms.publish", "settings.manage"), async (c) => {
  const auth = c.get("auth");
  const keyParsed = cmsKeyParamSchema.safeParse(c.req.param("key"));
  if (!keyParsed.success) return fail(c, 400, "INVALID_KEY", "Unknown CMS section key.");

  const db = getAdminClient();
  const { data: existing } = await db
    .from("website_content")
    .select("*")
    .eq("section_key", keyParsed.data)
    .maybeSingle();
  if (!existing) return fail(c, 404, "NOT_FOUND", "CMS section not found.");

  const { data, error } = await db
    .from("website_content")
    .update({
      published_content: existing.draft_content,
      status: "published",
      published_by: auth.user.id,
      published_at: new Date().toISOString(),
    })
    .eq("section_key", keyParsed.data)
    .select("*")
    .single();
  if (error || !data) return fail(c, 500, "DB_ERROR", "Failed to publish CMS section.");

  await logActivity({
    actorId: auth.user.id,
    action: "cms.published",
    entityType: "website_content",
    entityId: data.id,
    summary: `Published CMS section: ${keyParsed.data}.`,
    ip: getClientIp(c.req.raw.headers),
  });
  void revalidatePublicSite(["public-cms"], ["/"]);
  return ok(c, mapWebsiteContent(data as Record<string, unknown>));
});
