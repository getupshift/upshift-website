export const ROLE_SLUGS = [
  "super_admin",
  "admin",
  "editor",
  "project_manager",
] as const;
export type RoleSlug = (typeof ROLE_SLUGS)[number];

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "proposal_sent",
  "negotiation",
  "converted",
  "lost",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_META: Record<
  LeadStatus,
  { label: string; tone: "blue" | "neutral" | "purple" | "amber" | "indigo" | "green" | "red" }
> = {
  new: { label: "New", tone: "blue" },
  contacted: { label: "Contacted", tone: "neutral" },
  qualified: { label: "Qualified", tone: "indigo" },
  proposal_sent: { label: "Proposal Sent", tone: "purple" },
  negotiation: { label: "Negotiation", tone: "amber" },
  converted: { label: "Converted", tone: "green" },
  lost: { label: "Lost", tone: "red" },
};

export const LEAD_SOURCES = [
  "website_contact",
  "consultation_card",
  "manual",
  "referral",
  "social",
  "other",
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  website_contact: "Website Contact Form",
  consultation_card: "Consultation Card",
  manual: "Manual Entry",
  referral: "Referral",
  social: "Social Media",
  other: "Other",
};

export const PROJECT_STATUSES = [
  "planning",
  "not_started",
  "in_progress",
  "review",
  "on_hold",
  "completed",
  "cancelled",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; tone: "blue" | "neutral" | "indigo" | "purple" | "amber" | "green" | "red" }
> = {
  planning: { label: "Planning", tone: "purple" },
  not_started: { label: "Not Started", tone: "neutral" },
  in_progress: { label: "In Progress", tone: "blue" },
  review: { label: "Review", tone: "indigo" },
  on_hold: { label: "On Hold", tone: "amber" },
  completed: { label: "Completed", tone: "green" },
  cancelled: { label: "Cancelled", tone: "red" },
};

export const PROJECT_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type ProjectPriority = (typeof PROJECT_PRIORITIES)[number];

export const DELIVERABLE_STATUSES = ["pending", "in_progress", "review", "done"] as const;
export type DeliverableStatus = (typeof DELIVERABLE_STATUSES)[number];

export const PUBLISH_STATUSES = ["draft", "published"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export const SERVICE_CATEGORIES = [
  "AI & Automation",
  "Engineering",
  "Growth & Brand",
] as const;

export const MEDIA_ASSET_TYPES = [
  "image",
  "video",
  "logo",
  "document",
  "audio",
] as const;
export type MediaAssetType = (typeof MEDIA_ASSET_TYPES)[number];

export const MEDIA_FOLDERS = [
  "general",
  "services",
  "portfolio",
  "testimonials",
  "projects",
  "logos",
  "video-scenes",
  "video-exports",
  "audio",
  "documents",
] as const;

export const VIDEO_ASPECT_RATIOS = ["9:16", "16:9", "1:1"] as const;
export type VideoAspectRatio = (typeof VIDEO_ASPECT_RATIOS)[number];

export const VIDEO_STYLES = [
  "cinematic",
  "commercial",
  "minimalist",
  "luxury",
  "ugc",
  "futuristic",
] as const;
export type VideoStyle = (typeof VIDEO_STYLES)[number];

export const VIDEO_STYLE_LABELS: Record<VideoStyle, string> = {
  cinematic: "Cinematic",
  commercial: "Commercial",
  minimalist: "Minimalist",
  luxury: "Luxury",
  ugc: "UGC-Inspired",
  futuristic: "Futuristic",
};

export const VIDEO_PLATFORMS = [
  "Instagram Reels",
  "YouTube Shorts",
  "YouTube Pre-Roll",
  "LinkedIn Video",
  "Meta Feed",
  "Website Hero",
] as const;

export const VIDEO_OBJECTIVES = [
  "Brand Awareness",
  "Lead Generation",
  "Product Launch",
  "Conversion / Sales",
  "App Installs",
  "Event Promotion",
] as const;

export const VIDEO_GENERATION_STATUSES = [
  "draft",
  "queued",
  "generating",
  "partial",
  "ready",
  "failed",
] as const;
export type VideoGenerationStatus = (typeof VIDEO_GENERATION_STATUSES)[number];

export const VIDEO_SCENE_STATUSES = [
  "pending",
  "queued",
  "processing",
  "completed",
  "failed",
] as const;
export type VideoSceneStatus = (typeof VIDEO_SCENE_STATUSES)[number];

export const VIDEO_EXPORT_STATUSES = [
  "none",
  "assembling",
  "exported",
  "failed",
] as const;
export type VideoExportStatus = (typeof VIDEO_EXPORT_STATUSES)[number];

export const CMS_SECTION_KEYS = [
  "homepage_hero",
  "about_section",
  "faqs",
  "footer",
  "contact_info",
  "social_links",
  "agency_settings",
  "branding_settings",
  "notification_settings",
] as const;
export type CmsSectionKey = (typeof CMS_SECTION_KEYS)[number];

export const UPLOAD_RULES: Record<
  MediaAssetType,
  { maxBytes: number; mimeTypes: string[]; extensions: string[] }
> = {
  image: {
    maxBytes: 5 * 1024 * 1024,
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    extensions: [".jpg", ".jpeg", ".png", ".webp", ".avif"],
  },
  logo: {
    maxBytes: 2 * 1024 * 1024,
    mimeTypes: ["image/png", "image/svg+xml", "image/webp"],
    extensions: [".png", ".svg", ".webp"],
  },
  video: {
    maxBytes: 50 * 1024 * 1024,
    mimeTypes: ["video/mp4", "video/webm", "video/quicktime"],
    extensions: [".mp4", ".webm", ".mov"],
  },
  audio: {
    maxBytes: 15 * 1024 * 1024,
    mimeTypes: ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4", "audio/webm"],
    extensions: [".mp3", ".wav", ".ogg", ".m4a", ".webm"],
  },
  document: {
    maxBytes: 10 * 1024 * 1024,
    mimeTypes: [
      "application/pdf",
      "text/plain",
      "text/csv",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ],
    extensions: [".pdf", ".txt", ".csv", ".docx", ".xlsx"],
  },
};

export const SERVICE_OPTION_DEFAULTS = [
  "AI Agent Development",
  "AI Automation",
  "Data & Analytics",
  "Data Science",
  "SaaS Product Development",
  "Custom Software & Web Apps",
  "Website Development",
  "Mobile App Development",
  "CRM Development",
  "ERP & Custom Business Systems",
  "Cloud & DevOps",
  "SEO, GEO & AEO",
  "Graphic Design & Branding",
  "Multiple Services / Full Digital Upgrade",
  "Something Different / Not Sure Yet",
] as const;

export const BUDGET_OPTION_DEFAULTS = [
  "Prefer to discuss",
  "Under ₹1,50,000 / $2k",
  "₹1,50,000 – ₹4,00,000 / $2k – $5k",
  "₹4,00,000 – ₹10,00,000 / $5k – $12k",
  "₹10,00,000+ / $12k+",
] as const;

export const DESIGN_TOKENS = {
  background: "#F8F9FB",
  card: "#FFFFFF",
  textPrimary: "#17191F",
  textSecondary: "#737782",
  accent: "#315FEA",
  border: "#E8EAF0",
  mutedSurface: "#F1F3F7",
  success: "#16865B",
  warning: "#D69A35",
  danger: "#C93B3B",
} as const;
