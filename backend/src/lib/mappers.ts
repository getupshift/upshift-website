import type {
  ActivityLog,
  DemoRequest,
  Lead,
  LeadActivity,
  MediaAsset,
  NotificationItem,
  PortfolioItem,
  ProductFaq,
  ProductFeature,
  ProductPricingTier,
  ProductRecord,
  ProductScreenshot,
  ProductStep,
  ProfileSummary,
  Project,
  ProjectDeliverable,
  ProjectNote,
  ServiceRecord,
  Testimonial,
  VideoProject,
  VideoScene,
  VideoScriptData,
  WaitlistEntry,
  WebsiteContentRecord,
} from "../../../shared/types/index.js";
import type {
  CmsSectionKey,
  DeliverableStatus,
  DemoRequestStatus,
  Division,
  LeadSource,
  LeadStatus,
  MediaAssetType,
  PreferredContactMethod,
  ProductCtaMode,
  ProductMockupVariant,
  ProductPricingMode,
  ProductStatus,
  ProjectPriority,
  ProjectStatus,
  PublishStatus,
  RoleSlug,
  VideoAspectRatio,
  VideoExportStatus,
  VideoGenerationStatus,
  VideoSceneStatus,
  VideoStyle,
  WaitlistStatus,
} from "../../../shared/constants.js";

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : null);
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export function mapProfile(row: Row): ProfileSummary {
  const roleObj = (row.roles as Row | null) ?? null;
  return {
    id: String(row.id),
    email: String(row.email),
    fullName: String(row.full_name),
    avatarUrl: str(row.avatar_url),
    designation: str(row.designation),
    roleSlug: String(roleObj?.slug ?? row.role_slug ?? "editor") as RoleSlug,
    roleName: String(roleObj?.name ?? row.role_name ?? "Editor"),
    isActive: Boolean(row.is_active),
    lastLoginAt: str(row.last_login_at),
    createdAt: String(row.created_at),
  };
}

export function mapLead(row: Row): Lead {
  const assignee = (row.assignee as Row | null) ?? null;
  return {
    id: String(row.id),
    referenceId: str(row.reference_id),
    fullName: String(row.full_name),
    email: str(row.email),
    phone: str(row.phone),
    company: str(row.company),
    division: (str(row.division) ?? "parent") as Division,
    serviceId: str(row.service_id),
    requiredService: String(row.required_service),
    budgetRange: str(row.budget_range),
    description: str(row.description),
    metadata: (row.metadata as Record<string, unknown>) ?? {},
    source: String(row.source) as LeadSource,
    status: String(row.status) as LeadStatus,
    assignedTo: str(row.assigned_to),
    assignedMember: assignee
      ? {
          id: String(assignee.id),
          fullName: String(assignee.full_name),
          email: String(assignee.email),
        }
      : null,
    followUpDate: str(row.follow_up_date),
    consentAccepted: Boolean(row.consent_accepted),
    consentTimestamp: str(row.consent_timestamp),
    isDemo: Boolean(row.is_demo),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapLeadActivity(row: Row): LeadActivity {
  const actor = (row.actor as Row | null) ?? null;
  return {
    id: String(row.id),
    leadId: String(row.lead_id),
    actorId: str(row.actor_id),
    actorName: actor ? str(actor.full_name) : null,
    activityType: String(row.activity_type) as LeadActivity["activityType"],
    summary: String(row.summary),
    metadata: (row.metadata as Record<string, unknown>) ?? {},
    createdAt: String(row.created_at),
  };
}

export function mapProject(row: Row): Project {
  return {
    id: String(row.id),
    name: String(row.name),
    clientName: String(row.client_name),
    clientEmail: str(row.client_email),
    clientPhone: str(row.client_phone),
    category: String(row.category),
    description: str(row.description),
    leadId: str(row.lead_id),
    startDate: str(row.start_date),
    deadline: str(row.deadline),
    budget: num(row.budget),
    currency: String(row.currency ?? "INR"),
    status: String(row.status) as ProjectStatus,
    priority: String(row.priority) as ProjectPriority,
    progressPct: Number(row.progress_pct ?? 0),
    portfolioItemId: str(row.portfolio_item_id),
    isDemo: Boolean(row.is_demo),
    createdBy: str(row.created_by),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapDeliverable(row: Row): ProjectDeliverable {
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    title: String(row.title),
    description: str(row.description),
    dueDate: str(row.due_date),
    status: String(row.status) as DeliverableStatus,
    sortOrder: Number(row.sort_order ?? 0),
    completedAt: str(row.completed_at),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapProjectNote(row: Row): ProjectNote {
  const author = (row.author as Row | null) ?? null;
  const attachment = (row.attachment as Row | null) ?? null;
  return {
    id: String(row.id),
    projectId: String(row.project_id),
    authorId: str(row.author_id),
    authorName: author ? str(author.full_name) : null,
    body: String(row.body),
    attachmentAssetId: str(row.attachment_asset_id),
    attachment: attachment ? mapMediaAsset(attachment) : null,
    createdAt: String(row.created_at),
  };
}

export function mapMediaAsset(row: Row): MediaAsset {
  return {
    id: String(row.id),
    title: String(row.title),
    fileName: String(row.file_name),
    storageBucket: String(row.storage_bucket) as MediaAsset["storageBucket"],
    storagePath: String(row.storage_path),
    publicUrl: str(row.public_url),
    mimeType: String(row.mime_type),
    assetType: String(row.asset_type) as MediaAssetType,
    sizeBytes: Number(row.size_bytes ?? 0),
    folder: String(row.folder ?? "general"),
    altText: str(row.alt_text),
    width: num(row.width),
    height: num(row.height),
    durationSec: num(row.duration_sec),
    projectId: str(row.project_id),
    uploadedBy: str(row.uploaded_by),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapService(row: Row): ServiceRecord {
  const image = (row.featured_image as Row | null) ?? null;
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    division: (str(row.division) ?? "parent") as Division,
    category: String(row.category),
    tagline: str(row.tagline),
    description: String(row.description),
    featuredImageId: str(row.featured_image_id),
    featuredImageUrl: image ? str(image.public_url) : null,
    features: Array.isArray(row.features) ? row.features.map(String) : [],
    benefits: Array.isArray(row.benefits) ? row.benefits.map(String) : [],
    pricingInfo: str(row.pricing_info),
    seoTitle: str(row.seo_title),
    seoDescription: str(row.seo_description),
    status: String(row.status) as PublishStatus,
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapPortfolio(row: Row): PortfolioItem {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    division: (str(row.division) ?? "studio") as Division,
    clientName: str(row.client_name),
    isConceptStudy: Boolean(row.is_concept_study),
    category: String(row.category),
    description: String(row.description),
    caseStudyContent: (row.case_study_content as PortfolioItem["caseStudyContent"]) ?? {},
    servicesProvided: Array.isArray(row.services_provided)
      ? row.services_provided.map(String)
      : [],
    results: Array.isArray(row.results) ? row.results.map(String) : [],
    imageIds: Array.isArray(row.image_ids) ? row.image_ids.map(String) : [],
    videoAssetId: str(row.video_asset_id),
    sourceProjectId: str(row.source_project_id),
    isFeatured: Boolean(row.is_featured),
    status: String(row.status) as PublishStatus,
    approvedBy: str(row.approved_by),
    approvedAt: str(row.approved_at),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapTestimonial(row: Row): Testimonial {
  const photo = (row.client_photo as Row | null) ?? null;
  const project = (row.project as Row | null) ?? null;
  return {
    id: String(row.id),
    clientName: String(row.client_name),
    company: str(row.company),
    designation: str(row.designation),
    quote: String(row.quote),
    clientPhotoId: str(row.client_photo_id),
    clientPhotoUrl: photo ? str(photo.public_url) : null,
    rating: num(row.rating),
    projectId: str(row.project_id),
    projectName: project ? str(project.name) : null,
    isFeatured: Boolean(row.is_featured),
    status: String(row.status) as PublishStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapWebsiteContent(row: Row): WebsiteContentRecord {
  return {
    id: String(row.id),
    sectionKey: String(row.section_key) as CmsSectionKey,
    draftContent: (row.draft_content as Record<string, unknown>) ?? {},
    publishedContent: (row.published_content as Record<string, unknown> | null) ?? null,
    status: String(row.status) as PublishStatus,
    updatedBy: str(row.updated_by),
    publishedBy: str(row.published_by),
    publishedAt: str(row.published_at),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapVideoScene(row: Row): VideoScene {
  return {
    id: String(row.id),
    videoProjectId: String(row.video_project_id),
    sceneOrder: Number(row.scene_order ?? 1),
    title: String(row.title),
    durationSec: Number(row.duration_sec ?? 4),
    visualPrompt: String(row.visual_prompt),
    voiceoverLine: str(row.voiceover_line),
    captionText: str(row.caption_text),
    providerId: str(row.provider_id),
    providerJobId: str(row.provider_job_id),
    generationStatus: String(row.generation_status) as VideoSceneStatus,
    errorMessage: str(row.error_message),
    retryCount: Number(row.retry_count ?? 0),
    clipAssetId: str(row.clip_asset_id),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapVideoProject(row: Row): VideoProject {
  const rawScript = (row.script_data as Record<string, unknown>) ?? {};
  const scriptData: VideoScriptData = {
    hooks: Array.isArray(rawScript.hooks) ? rawScript.hooks.map(String) : [],
    selectedHook: str(rawScript.selectedHook) ?? undefined,
    adScript: String(rawScript.adScript ?? ""),
    voiceoverScript: String(rawScript.voiceoverScript ?? ""),
    captions: Array.isArray(rawScript.captions) ? rawScript.captions.map(String) : [],
    cta: String(rawScript.cta ?? ""),
    sceneBreakdown: Array.isArray(rawScript.sceneBreakdown)
      ? (rawScript.sceneBreakdown as VideoScriptData["sceneBreakdown"])
      : [],
    providerUsed: str(rawScript.providerUsed) ?? undefined,
    generatedAt: str(rawScript.generatedAt) ?? undefined,
  };
  const project = (row.linked_project as Row | null) ?? null;
  const scenes = Array.isArray(row.video_scenes)
    ? (row.video_scenes as Row[]).map(mapVideoScene).sort((a, b) => a.sceneOrder - b.sceneOrder)
    : undefined;

  return {
    id: String(row.id),
    title: String(row.title),
    brandName: String(row.brand_name),
    productService: String(row.product_service),
    description: String(row.description),
    targetAudience: str(row.target_audience),
    platform: str(row.platform),
    objective: str(row.objective),
    aspectRatio: String(row.aspect_ratio) as VideoAspectRatio,
    visualStyle: String(row.visual_style) as VideoStyle,
    scriptData,
    scriptApproved: Boolean(row.script_approved),
    audioConfig: (row.audio_config as VideoProject["audioConfig"]) ?? {},
    logoAssetId: str(row.logo_asset_id),
    thumbnailAssetId: str(row.thumbnail_asset_id),
    exportAssetId: str(row.export_asset_id),
    generationStatus: String(row.generation_status) as VideoGenerationStatus,
    exportStatus: String(row.export_status) as VideoExportStatus,
    linkedProjectId: str(row.linked_project_id),
    linkedProjectName: project ? str(project.name) : null,
    createdBy: str(row.created_by),
    scenes,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapActivityLog(row: Row): ActivityLog {
  const actor = (row.actor as Row | null) ?? null;
  return {
    id: String(row.id),
    actorId: str(row.actor_id),
    actorName: actor ? str(actor.full_name) : null,
    action: String(row.action),
    entityType: String(row.entity_type),
    entityId: str(row.entity_id),
    summary: String(row.summary),
    metadata: (row.metadata as Record<string, unknown>) ?? {},
    createdAt: String(row.created_at),
  };
}

export function mapNotification(row: Row): NotificationItem {
  return {
    id: String(row.id),
    recipientId: String(row.recipient_id),
    type: String(row.type) as NotificationItem["type"],
    title: String(row.title),
    body: str(row.body),
    link: str(row.link),
    isRead: Boolean(row.is_read),
    createdAt: String(row.created_at),
  };
}

export function mapProduct(row: Row): ProductRecord {
  const cover = (row.cover_image as Row | null) ?? null;
  const rawScreenshots = Array.isArray(row.screenshots) ? (row.screenshots as Row[]) : [];
  const screenshots: ProductScreenshot[] = rawScreenshots
    .filter((s) => s && typeof s === "object" && typeof s.url === "string")
    .map((s, idx) => ({
      id: String(s.id ?? `shot-${idx + 1}`),
      mediaAssetId: str(s.mediaAssetId ?? s.media_asset_id),
      url: String(s.url),
      title: String(s.title ?? `Screenshot ${idx + 1}`),
      caption: typeof s.caption === "string" ? s.caption : undefined,
      alt: String(s.alt ?? s.title ?? `${row.name} interface preview`),
    }));

  const rawFeatures = Array.isArray(row.features) ? (row.features as Row[]) : [];
  const features: ProductFeature[] = rawFeatures
    .filter((f) => f && typeof f === "object" && typeof f.title === "string")
    .map((f) => ({
      title: String(f.title),
      description: String(f.description ?? ""),
      icon: typeof f.icon === "string" ? f.icon : undefined,
    }));

  const rawSteps = Array.isArray(row.how_it_works) ? (row.how_it_works as Row[]) : [];
  const howItWorks: ProductStep[] = rawSteps
    .filter((st) => st && typeof st === "object" && typeof st.title === "string")
    .map((st, idx) => ({
      step: String(st.step ?? String(idx + 1).padStart(2, "0")),
      title: String(st.title),
      description: String(st.description ?? ""),
    }));

  const rawFaqs = Array.isArray(row.faqs) ? (row.faqs as Row[]) : [];
  const faqs: ProductFaq[] = rawFaqs
    .filter((fq) => fq && typeof fq === "object" && typeof fq.question === "string")
    .map((fq) => ({
      question: String(fq.question),
      answer: String(fq.answer ?? ""),
    }));

  const rawTiers = Array.isArray(row.pricing_tiers) ? (row.pricing_tiers as Row[]) : [];
  const pricingTiers: ProductPricingTier[] = rawTiers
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

  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    division: (str(row.division) ?? "ai") as Division,
    tagline: String(row.tagline ?? ""),
    shortDescription: String(row.short_description ?? ""),
    overview: String(row.overview ?? ""),
    category: String(row.category ?? "AI Assistants"),
    productStatus: String(row.product_status ?? "coming_soon") as ProductStatus,
    isPublished: Boolean(row.is_published),
    isArchived: Boolean(row.is_archived),
    isFeatured: Boolean(row.is_featured),
    sortOrder: Number(row.sort_order ?? 0),
    coverImageId: str(row.cover_image_id),
    coverImageUrl: cover ? str(cover.public_url) : str(row.cover_image_url),
    mockupVariant: String(row.mockup_variant ?? "generic") as ProductMockupVariant,
    screenshots,
    demoVideoUrl: str(row.demo_video_url),
    demoUrl: str(row.demo_url),
    problemStatement: String(row.problem_statement ?? ""),
    solutionStatement: String(row.solution_statement ?? ""),
    features,
    howItWorks,
    faqs,
    pricingMode: String(row.pricing_mode ?? "custom_quote") as ProductPricingMode,
    pricingLabel: str(row.pricing_label),
    pricingNote: str(row.pricing_note),
    pricingTiers,
    primaryCtaLabel: String(row.primary_cta_label ?? "Request a Demo"),
    primaryCtaHref: str(row.primary_cta_href),
    secondaryCtaLabel: String(row.secondary_cta_label ?? "Customize for yourself"),
    secondaryCtaHref: str(row.secondary_cta_href),
    ctaMode: String(row.cta_mode ?? "demo_and_waitlist") as ProductCtaMode,
    seoTitle: str(row.seo_title),
    seoDescription: str(row.seo_description),
    createdBy: str(row.created_by),
    updatedBy: str(row.updated_by),
    publishedAt: str(row.published_at),
    archivedAt: str(row.archived_at),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapDemoRequest(row: Row): DemoRequest {
  const assignee = (row.assignee as Row | null) ?? null;
  return {
    id: String(row.id),
    referenceId: str(row.reference_id),
    name: String(row.name),
    businessEmail: String(row.business_email),
    company: String(row.company),
    productId: str(row.product_id),
    productName: String(row.product_name),
    productSlug: str(row.product_slug),
    requirements: String(row.requirements),
    preferredContactMethod: String(row.preferred_contact_method ?? "email") as PreferredContactMethod,
    contactDetail: str(row.contact_detail),
    status: String(row.status ?? "new") as DemoRequestStatus,
    internalNotes: str(row.internal_notes),
    assignedTo: str(row.assigned_to),
    assignedMember: assignee
      ? {
          id: String(assignee.id),
          fullName: String(assignee.full_name),
          email: String(assignee.email),
        }
      : null,
    consentAccepted: Boolean(row.consent_accepted),
    consentTimestamp: str(row.consent_timestamp),
    sourcePage: str(row.source_page),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapWaitlistEntry(row: Row): WaitlistEntry {
  return {
    id: String(row.id),
    email: String(row.email),
    name: str(row.name),
    company: str(row.company),
    productId: str(row.product_id),
    productSlug: String(row.product_slug),
    productName: String(row.product_name),
    notes: str(row.notes),
    status: String(row.status ?? "waiting") as WaitlistStatus,
    consentAccepted: Boolean(row.consent_accepted),
    consentTimestamp: str(row.consent_timestamp),
    sourcePage: str(row.source_page),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}
