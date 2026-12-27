import { cacheLife, cacheTag } from "next/cache";
import { normalizeDivision, type DivisionId } from "@/lib/divisions";
import {
  fallbackProducts,
  PRODUCT_STATUSES,
  type ProductCtaMode,
  type ProductMockupVariant,
  type ProductPricingMode,
  type ProductStatus,
  type PublicProduct,
  type PublicProductFaq,
  type PublicProductFeature,
  type PublicProductPricingTier,
  type PublicProductScreenshot,
  type PublicProductStep,
} from "@/lib/products-shared";

interface RawProductRow {
  id: string;
  name: string;
  slug: string;
  division?: string | null;
  tagline: string | null;
  short_description: string;
  overview: string | null;
  category: string;
  product_status: string;
  is_featured: boolean;
  sort_order: number;
  cover_image_id: string | null;
  mockup_variant: string;
  screenshots: unknown;
  demo_video_url: string | null;
  demo_url: string | null;
  problem_statement: string | null;
  solution_statement: string | null;
  features: unknown;
  how_it_works: unknown;
  faqs: unknown;
  pricing_mode: string;
  pricing_label: string | null;
  pricing_note: string | null;
  pricing_tiers: unknown;
  primary_cta_label: string | null;
  primary_cta_href: string | null;
  secondary_cta_label: string | null;
  secondary_cta_href: string | null;
  cta_mode: string;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
}

const VALID_STATUSES = new Set<string>(PRODUCT_STATUSES);
const VALID_MOCKUPS = new Set<string>(["chat", "reception", "automate", "insights", "generic"]);
const VALID_PRICING = new Set<string>(["custom_quote", "tiers", "free_beta", "waitlist"]);
const VALID_CTA = new Set<string>(["demo", "waitlist", "demo_and_waitlist", "external"]);

function getSupabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

async function supabasePublicSelect<T>(pathWithQuery: string): Promise<T[] | null> {
  const cfg = getSupabasePublicConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${pathWithQuery}`, {
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    return Array.isArray(data) ? (data as T[]) : null;
  } catch {
    return null;
  }
}

function mapRawProduct(r: RawProductRow, coverUrlMap: Map<string, string>): PublicProduct {
  const rawScreenshots = Array.isArray(r.screenshots) ? (r.screenshots as Array<Record<string, unknown>>) : [];
  const screenshots: PublicProductScreenshot[] = rawScreenshots
    .filter((s) => s && typeof s === "object" && typeof s.url === "string" && s.url.trim().length > 0)
    .map((s, idx) => ({
      id: String(s.id ?? `shot-${idx + 1}`),
      mediaAssetId: typeof s.mediaAssetId === "string" ? s.mediaAssetId : null,
      url: String(s.url),
      title: String(s.title ?? `Preview ${idx + 1}`),
      caption: typeof s.caption === "string" && s.caption.trim() ? s.caption : undefined,
      alt: String(s.alt ?? s.title ?? `${r.name} screenshot`),
    }));

  const rawFeatures = Array.isArray(r.features) ? (r.features as Array<Record<string, unknown>>) : [];
  const features: PublicProductFeature[] = rawFeatures
    .filter((f) => f && typeof f === "object" && typeof f.title === "string")
    .map((f) => ({
      title: String(f.title),
      description: String(f.description ?? ""),
      icon: typeof f.icon === "string" ? f.icon : undefined,
    }));

  const rawSteps = Array.isArray(r.how_it_works) ? (r.how_it_works as Array<Record<string, unknown>>) : [];
  const howItWorks: PublicProductStep[] = rawSteps
    .filter((st) => st && typeof st === "object" && typeof st.title === "string")
    .map((st, idx) => ({
      step: String(st.step ?? String(idx + 1).padStart(2, "0")),
      title: String(st.title),
      description: String(st.description ?? ""),
    }));

  const rawFaqs = Array.isArray(r.faqs) ? (r.faqs as Array<Record<string, unknown>>) : [];
  const faqs: PublicProductFaq[] = rawFaqs
    .filter((fq) => fq && typeof fq === "object" && typeof fq.question === "string")
    .map((fq) => ({
      question: String(fq.question),
      answer: String(fq.answer ?? ""),
    }));

  const rawTiers = Array.isArray(r.pricing_tiers) ? (r.pricing_tiers as Array<Record<string, unknown>>) : [];
  const pricingTiers: PublicProductPricingTier[] = rawTiers
    .filter((t) => t && typeof t === "object" && typeof t.name === "string")
    .map((t) => ({
      name: String(t.name),
      price: String(t.price ?? "Custom"),
      period: typeof t.period === "string" ? t.period : undefined,
      description: String(t.description ?? ""),
      features: Array.isArray(t.features) ? t.features.map(String) : [],
      highlighted: Boolean(t.highlighted),
      ctaLabel: typeof t.ctaLabel === "string" ? t.ctaLabel : undefined,
    }));

  const status: ProductStatus = VALID_STATUSES.has(r.product_status)
    ? (r.product_status as ProductStatus)
    : "coming_soon";

  const inferredDivision: DivisionId =
    normalizeDivision(r.division) ??
    (r.slug === "automate"
      ? "automate"
      : r.slug === "insights"
        ? "parent"
        : "ai");

  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    division: inferredDivision,
    tagline: r.tagline ?? "",
    shortDescription: r.short_description,
    overview: r.overview ?? r.short_description,
    category: r.category || "AI Assistants",
    productStatus: status,
    isFeatured: Boolean(r.is_featured),
    sortOrder: Number(r.sort_order ?? 0),
    coverImageUrl: r.cover_image_id ? coverUrlMap.get(r.cover_image_id) ?? null : null,
    mockupVariant: VALID_MOCKUPS.has(r.mockup_variant)
      ? (r.mockup_variant as ProductMockupVariant)
      : "generic",
    screenshots,
    demoVideoUrl: r.demo_video_url || null,
    demoUrl: r.demo_url || null,
    problemStatement: r.problem_statement ?? "",
    solutionStatement: r.solution_statement ?? "",
    features,
    howItWorks,
    faqs,
    pricingMode: VALID_PRICING.has(r.pricing_mode)
      ? (r.pricing_mode as ProductPricingMode)
      : "custom_quote",
    pricingLabel: r.pricing_label || null,
    pricingNote: r.pricing_note || null,
    pricingTiers,
    primaryCtaLabel: r.primary_cta_label || "Request a Demo",
    primaryCtaHref: r.primary_cta_href || null,
    secondaryCtaLabel: r.secondary_cta_label ?? "Customize for yourself",
    secondaryCtaHref: r.secondary_cta_href || null,
    ctaMode: VALID_CTA.has(r.cta_mode) ? (r.cta_mode as ProductCtaMode) : "demo_and_waitlist",
    seoTitle: r.seo_title || null,
    seoDescription: r.seo_description || null,
    updatedAt: r.updated_at || "2026-12-23T00:00:00.000Z",
  };
}

/**
 * Fetches published, non-archived products directly from Supabase (RLS enforced:
 * anon can only read is_published=true AND is_archived=false).
 * Falls back cleanly to matching defaults only when Supabase cannot be reached.
 */
export async function getPublicProducts(): Promise<PublicProduct[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-products");

  const rows = await supabasePublicSelect<RawProductRow>(
    "products?select=id,name,slug,division,tagline,short_description,overview,category,product_status,is_featured,sort_order,cover_image_id,mockup_variant,screenshots,demo_video_url,demo_url,problem_statement,solution_statement,features,how_it_works,faqs,pricing_mode,pricing_label,pricing_note,pricing_tiers,primary_cta_label,primary_cta_href,secondary_cta_label,secondary_cta_href,cta_mode,seo_title,seo_description,updated_at&is_published=eq.true&is_archived=eq.false&order=is_featured.desc,sort_order.asc,created_at.desc"
  );

  // If network/Supabase call failed (null), return fallback so builds stay resilient.
  // If Supabase responded with an explicit array (even []), honor the backend truth.
  if (rows === null) {
    return fallbackProducts;
  }
  if (rows.length === 0) {
    return [];
  }

  const coverIds = Array.from(
    new Set(rows.map((r) => r.cover_image_id).filter((v): v is string => Boolean(v)))
  );
  const coverUrlMap = new Map<string, string>();
  if (coverIds.length > 0) {
    const inList = coverIds.map((id) => encodeURIComponent(id)).join(",");
    const assets = await supabasePublicSelect<{ id: string; public_url: string | null }>(
      `media_assets?select=id,public_url&storage_bucket=eq.media-public&id=in.(${inList})`
    );
    for (const a of assets ?? []) {
      if (a.public_url) coverUrlMap.set(a.id, a.public_url);
    }
  }

  return rows.map((r) => mapRawProduct(r, coverUrlMap));
}

export async function getPublicProductBySlug(slug: string): Promise<PublicProduct | null> {
  const all = await getPublicProducts();
  return all.find((p) => p.slug === slug) ?? null;
}
