import { cacheLife, cacheTag } from "next/cache";
import { normalizeDivision, type DivisionId } from "@/lib/divisions";
import { workProjects, type WorkCategory, type WorkProject } from "@/data/work";
import { servicesData, type ServiceCategory, type ServiceItem } from "@/data/services";
import { faqItems, type FaqItem } from "@/data/faqs";

export interface PublicTestimonial {
  id: string;
  clientName: string;
  company: string | null;
  designation: string | null;
  quote: string;
  rating: number | null;
  clientPhotoUrl: string | null;
}

export interface PublicWorkProject extends Omit<WorkProject, "badge"> {
  badge: "Concept Study" | "Client Project";
  division?: DivisionId;
  results?: string[];
  isFromCms?: boolean;
}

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

const VALID_WORK_CATEGORIES = new Set<Exclude<WorkCategory, "All">>([
  "Websites",
  "Branding",
  "E-commerce",
  "Automation",
  "Custom software",
]);

/**
 * Published portfolio items from Supabase merged ahead of static concept studies.
 * Falls back cleanly to static `workProjects` if Supabase is unreachable or empty.
 */
export async function getPublicWorkProjects(): Promise<PublicWorkProject[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-work");

  const rows = await supabasePublicSelect<{
    id: string;
    slug: string;
    division?: string | null;
    title: string;
    client_name: string | null;
    is_concept_study: boolean;
    category: string;
    description: string;
    case_study_content: {
      challenge?: string;
      approach?: string;
      architecture?: string[];
      deliverables?: string[];
      disclaimer?: string;
    } | null;
    services_provided: string[] | null;
    results: string[] | null;
    image_ids: string[] | null;
    is_featured: boolean;
  }>(
    "portfolio_items?select=id,slug,division,title,client_name,is_concept_study,category,description,case_study_content,services_provided,results,image_ids,is_featured&status=eq.published&order=is_featured.desc,sort_order.asc,created_at.desc"
  );

  if (!rows || rows.length === 0) {
    return workProjects;
  }

  const imageIds = Array.from(
    new Set(rows.flatMap((r) => (Array.isArray(r.image_ids) ? r.image_ids : [])))
  );
  const imageUrlById = new Map<string, string>();
  if (imageIds.length > 0) {
    const inList = imageIds.map((id) => encodeURIComponent(id)).join(",");
    const assets = await supabasePublicSelect<{ id: string; public_url: string | null }>(
      `media_assets?select=id,public_url&storage_bucket=eq.media-public&id=in.(${inList})`
    );
    for (const a of assets ?? []) {
      if (a.public_url) imageUrlById.set(a.id, a.public_url);
    }
  }

  const cmsProjects: PublicWorkProject[] = rows.map((r, idx) => {
    const firstImgId = Array.isArray(r.image_ids) ? r.image_ids[0] : undefined;
    const coverUrl = firstImgId ? imageUrlById.get(firstImgId) : undefined;
    const normalizedCategory = VALID_WORK_CATEGORIES.has(
      r.category as Exclude<WorkCategory, "All">
    )
      ? (r.category as Exclude<WorkCategory, "All">)
      : "Websites";
    const csc = r.case_study_content ?? {};

    return {
      slug: r.slug,
      division: normalizeDivision(r.division) ?? "studio",
      index: String(idx + 1).padStart(2, "0"),
      title: r.title,
      category: normalizedCategory,
      industry: r.client_name || (r.is_concept_study ? "Concept Study" : "Client Project"),
      badge: r.is_concept_study ? "Concept Study" : "Client Project",
      image: coverUrl || "/images/work/atelier-web.jpg",
      imageAlt: r.title,
      services:
        Array.isArray(r.services_provided) && r.services_provided.length > 0
          ? r.services_provided
          : [r.category],
      summary: r.description,
      challenge:
        csc.challenge ||
        "Partnered closely with the client to turn business goals into a fast, reliable digital product.",
      direction:
        csc.approach ||
        "Designed and engineered end-to-end with performance, clarity, and maintainability as core priorities.",
      architectureHighlights: Array.isArray(csc.architecture) ? csc.architecture : [],
      deliverables: Array.isArray(csc.deliverables) ? csc.deliverables : [],
      disclaimer:
        csc.disclaimer ||
        (r.is_concept_study
          ? "Demonstration concept study created by UPSHIFT."
          : "Published client project added via the UPSHIFT Admin Portal."),
      results: Array.isArray(r.results) ? r.results : [],
      isFromCms: true,
    } as PublicWorkProject;
  });

  const cmsSlugs = new Set(cmsProjects.map((p) => p.slug));
  const remainingStatic = workProjects
    .filter((p) => !cmsSlugs.has(p.slug))
    .map((p, idx) => ({ ...p, index: String(cmsProjects.length + idx + 1).padStart(2, "0") }));

  return [...cmsProjects, ...remainingStatic];
}

/**
 * Published client testimonials from Supabase. Returns [] if none exist so the
 * homepage continues to display honest reserved placeholder slots.
 */
export async function getPublicTestimonials(): Promise<PublicTestimonial[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-testimonials");

  const rows = await supabasePublicSelect<{
    id: string;
    client_name: string;
    company: string | null;
    designation: string | null;
    quote: string;
    rating: number | null;
    client_photo_id: string | null;
  }>(
    "testimonials?select=id,client_name,company,designation,quote,rating,client_photo_id&status=eq.published&order=is_featured.desc,created_at.desc"
  );

  if (!rows || rows.length === 0) return [];

  const photoIds = rows
    .map((r) => r.client_photo_id)
    .filter((v): v is string => Boolean(v));
  const photoUrlMap = new Map<string, string>();
  if (photoIds.length > 0) {
    const inList = photoIds.map((id) => encodeURIComponent(id)).join(",");
    const assets = await supabasePublicSelect<{ id: string; public_url: string | null }>(
      `media_assets?select=id,public_url&storage_bucket=eq.media-public&id=in.(${inList})`
    );
    for (const a of assets ?? []) {
      if (a.public_url) photoUrlMap.set(a.id, a.public_url);
    }
  }

  return rows.map((r) => ({
    id: r.id,
    clientName: r.client_name,
    company: r.company,
    designation: r.designation,
    quote: r.quote,
    rating: r.rating,
    clientPhotoUrl: r.client_photo_id ? photoUrlMap.get(r.client_photo_id) ?? null : null,
  }));
}

const VALID_SERVICE_CATEGORIES = new Set<ServiceCategory>([
  "AI & Automation",
  "Engineering",
  "Growth & Brand",
]);

/**
 * Published services from Supabase merged cleanly with the existing 13 services.
 */
export async function getPublicServices(): Promise<ServiceItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-services");

  const rows = await supabasePublicSelect<{
    slug: string;
    division?: string | null;
    name: string;
    category: string;
    tagline: string | null;
    description: string;
    features: string[] | null;
    benefits: string[] | null;
    sort_order: number;
  }>(
    "services?select=slug,division,name,category,tagline,description,features,benefits,sort_order&status=eq.published&order=sort_order.asc,created_at.desc"
  );

  if (!rows || rows.length === 0) return servicesData;

  const bySlug = new Map<string, ServiceItem>();
  for (const s of servicesData) bySlug.set(s.slug, s);

  for (const r of rows) {
    const existing = bySlug.get(r.slug);
    const cat: ServiceCategory = VALID_SERVICE_CATEGORIES.has(r.category as ServiceCategory)
      ? (r.category as ServiceCategory)
      : existing?.category ?? "Engineering";
    bySlug.set(r.slug, {
      slug: r.slug as ServiceItem["slug"],
      index: existing?.index ?? String(bySlug.size + 1).padStart(2, "0"),
      category: cat,
      title: r.name,
      shortTitle: existing?.shortTitle ?? r.name,
      tagline: r.tagline || existing?.tagline || r.description.slice(0, 90),
      description: r.description,
      expandedIntro: existing?.expandedIntro ?? r.description,
      plainEnglishNote: existing?.plainEnglishNote,
      deliverables:
        Array.isArray(r.features) && r.features.length > 0
          ? r.features
          : existing?.deliverables ?? [],
      idealFor: existing?.idealFor ?? [],
      outcomes:
        Array.isArray(r.benefits) && r.benefits.length > 0
          ? r.benefits
          : existing?.outcomes ?? [],
      ctaLabel: existing?.ctaLabel ?? `Discuss ${r.name}`,
      accentStyle: existing?.accentStyle ?? "grid",
    });
  }

  return Array.from(bySlug.values());
}

/**
 * Published FAQ list from backend public CMS endpoint (falls back to static faqs).
 */
export async function getPublicFaqs(): Promise<FaqItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-cms");

  const backendUrl = process.env.BACKEND_PUBLIC_URL?.trim() || "http://localhost:4000";
  try {
    const res = await fetch(`${backendUrl.replace(/\/+$/, "")}/api/public/cms`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return faqItems;
    const json = (await res.json()) as {
      ok?: boolean;
      data?: { faqs?: { items?: Array<{ id?: string; question?: string; answer?: string }> } };
    };
    const items = json.data?.faqs?.items;
    if (Array.isArray(items) && items.length > 0) {
      return items
        .filter((i) => i.question && i.answer)
        .map((i, idx) => ({
          id: i.id || `cms-faq-${idx + 1}`,
          question: String(i.question),
          answer: String(i.answer),
        }));
    }
    return faqItems;
  } catch {
    return faqItems;
  }
}
