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
} from "../constants.js";
import type { Permission } from "../permissions.js";

export interface ApiResponse<T> {
  ok: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiError {
  ok: false;
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ProfileSummary {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  designation: string | null;
  roleSlug: RoleSlug;
  roleName: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AuthSession {
  user: ProfileSummary;
  permissions: readonly Permission[];
  expiresAt?: string;
}

export interface SystemStatus {
  configured: boolean;
  databaseConnected: boolean;
  needsInitialSetup: boolean;
  ffmpegAvailable: boolean;
  llmProvider: {
    id: string;
    configured: boolean;
    label: string;
  };
  videoProviders: VideoProviderStatus[];
  emailConfigured: boolean;
  storageBucketPublic: string;
  storageBucketPrivate: string;
}

export interface Lead {
  id: string;
  referenceId: string | null;
  fullName: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  division: Division;
  serviceId: string | null;
  requiredService: string;
  budgetRange: string | null;
  description: string | null;
  metadata?: Record<string, unknown>;
  source: LeadSource;
  status: LeadStatus;
  assignedTo: string | null;
  assignedMember?: { id: string; fullName: string; email: string } | null;
  followUpDate: string | null;
  consentAccepted: boolean;
  consentTimestamp: string | null;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LeadActivity {
  id: string;
  leadId: string;
  actorId: string | null;
  actorName?: string | null;
  activityType:
    | "created"
    | "status_change"
    | "note"
    | "assignment"
    | "follow_up"
    | "updated"
    | "converted_to_project";
  summary: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface ProjectDeliverable {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  status: DeliverableStatus;
  sortOrder: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectNote {
  id: string;
  projectId: string;
  authorId: string | null;
  authorName?: string | null;
  body: string;
  attachmentAssetId: string | null;
  attachment?: MediaAsset | null;
  createdAt: string;
}

export interface ProjectMember {
  projectId: string;
  profileId: string;
  fullName: string;
  email: string;
  roleInProject: string;
  assignedAt: string;
}

export interface Project {
  id: string;
  name: string;
  clientName: string;
  clientEmail: string | null;
  clientPhone: string | null;
  category: string;
  description: string | null;
  leadId: string | null;
  startDate: string | null;
  deadline: string | null;
  budget: number | null;
  currency: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progressPct: number;
  portfolioItemId: string | null;
  isDemo: boolean;
  createdBy: string | null;
  members?: ProjectMember[];
  deliverablesCount?: number;
  deliverablesDoneCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDetail extends Project {
  members: ProjectMember[];
  deliverables: ProjectDeliverable[];
  notes: ProjectNote[];
  history: ActivityLog[];
  attachments: MediaAsset[];
}

export interface ServiceRecord {
  id: string;
  name: string;
  slug: string;
  division: Division;
  category: string;
  tagline: string | null;
  description: string;
  featuredImageId: string | null;
  featuredImageUrl?: string | null;
  features: string[];
  benefits: string[];
  pricingInfo: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  status: PublishStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  slug: string;
  division: Division;
  clientName: string | null;
  isConceptStudy: boolean;
  category: string;
  description: string;
  caseStudyContent: {
    challenge?: string;
    approach?: string;
    architecture?: string[];
    deliverables?: string[];
    disclaimer?: string;
  };
  servicesProvided: string[];
  results: string[];
  imageIds: string[];
  images?: MediaAsset[];
  videoAssetId: string | null;
  videoAsset?: MediaAsset | null;
  sourceProjectId: string | null;
  isFeatured: boolean;
  status: PublishStatus;
  approvedBy: string | null;
  approvedAt: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  company: string | null;
  designation: string | null;
  quote: string;
  clientPhotoId: string | null;
  clientPhotoUrl?: string | null;
  rating: number | null;
  projectId: string | null;
  projectName?: string | null;
  isFeatured: boolean;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface WebsiteContentRecord {
  id: string;
  sectionKey: CmsSectionKey;
  draftContent: Record<string, unknown>;
  publishedContent: Record<string, unknown> | null;
  status: PublishStatus;
  updatedBy: string | null;
  publishedBy: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  title: string;
  fileName: string;
  storageBucket: "media-public" | "media-private";
  storagePath: string;
  publicUrl: string | null;
  signedUrl?: string | null;
  mimeType: string;
  assetType: MediaAssetType;
  sizeBytes: number;
  folder: string;
  altText: string | null;
  width: number | null;
  height: number | null;
  durationSec: number | null;
  projectId: string | null;
  uploadedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VideoScriptScenePlan {
  sceneOrder: number;
  title: string;
  durationSec: number;
  visualPrompt: string;
  voiceoverLine: string;
  captionText: string;
}

export interface VideoScriptData {
  hooks: string[];
  selectedHook?: string;
  adScript: string;
  voiceoverScript: string;
  captions: string[];
  cta: string;
  sceneBreakdown: VideoScriptScenePlan[];
  providerUsed?: string;
  generatedAt?: string;
}

export interface VideoScene {
  id: string;
  videoProjectId: string;
  sceneOrder: number;
  title: string;
  durationSec: number;
  visualPrompt: string;
  voiceoverLine: string | null;
  captionText: string | null;
  providerId: string | null;
  providerJobId: string | null;
  generationStatus: VideoSceneStatus;
  errorMessage: string | null;
  retryCount: number;
  clipAssetId: string | null;
  clipUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VideoProject {
  id: string;
  title: string;
  brandName: string;
  productService: string;
  description: string;
  targetAudience: string | null;
  platform: string | null;
  objective: string | null;
  aspectRatio: VideoAspectRatio;
  visualStyle: VideoStyle;
  scriptData: VideoScriptData;
  scriptApproved: boolean;
  audioConfig: {
    voiceoverAssetId?: string | null;
    musicAssetId?: string | null;
    musicVolume?: number;
    includeSubtitles?: boolean;
    logoPosition?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  };
  logoAssetId: string | null;
  thumbnailAssetId: string | null;
  thumbnailUrl?: string | null;
  exportAssetId: string | null;
  exportUrl?: string | null;
  generationStatus: VideoGenerationStatus;
  exportStatus: VideoExportStatus;
  linkedProjectId: string | null;
  linkedProjectName?: string | null;
  createdBy: string | null;
  scenes?: VideoScene[];
  createdAt: string;
  updatedAt: string;
}

export interface VideoProviderStatus {
  id: string;
  name: string;
  kind: "manual" | "huggingface_space" | "ffmpeg";
  availability:
    | "available"
    | "requires_token"
    | "not_configured"
    | "sleeping"
    | "rate_limited"
    | "unavailable";
  message: string;
  isFree: true;
  checkedAt: string;
}

export interface ActivityLog {
  id: string;
  actorId: string | null;
  actorName?: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  type: "lead_new" | "project_update" | "deadline_reminder" | "video_failed" | "system";
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardAnalytics {
  kpis: {
    totalLeads: number;
    newLeads: number;
    qualifiedLeads: number;
    convertedLeads: number;
    closedLeads: number;
    studioLeads: number;
    automateLeads: number;
    aiLeads: number;
    parentLeads: number;
    conversionRatePct: number;
    activeProjects: number;
    completedProjects: number;
    totalTestimonials: number;
    publishedTestimonials: number;
    publishedServices: number;
    totalServices: number;
    videoProjectsTotal: number;
    videoExportsCompleted: number;
  };
  charts: {
    leadsOverTime: Array<{ label: string; count: number }>;
    leadsByDivision: Array<{ division: Division; label: string; count: number }>;
    leadFunnel: Array<{ status: LeadStatus; label: string; count: number }>;
    projectStatusDistribution: Array<{ status: ProjectStatus; label: string; count: number }>;
    monthlyProjectActivity: Array<{ label: string; created: number; completed: number }>;
  };
  recentLeads: Lead[];
  upcomingDeadlines: Project[];
  recentActivities: ActivityLog[];
  recentVideoProjects: VideoProject[];
  hasDemoRecords: boolean;
}

export interface ProductScreenshot {
  id: string;
  mediaAssetId?: string | null;
  url: string;
  title: string;
  caption?: string;
  alt: string;
}

export interface ProductFeature {
  title: string;
  description: string;
  icon?: string;
}

export interface ProductStep {
  step: string;
  title: string;
  description: string;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface ProductPricingTier {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  ctaLabel?: string;
}

export interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  division: Division;
  tagline: string;
  shortDescription: string;
  overview: string;
  category: string;
  productStatus: ProductStatus;
  isPublished: boolean;
  isArchived: boolean;
  isFeatured: boolean;
  sortOrder: number;
  coverImageId: string | null;
  coverImageUrl: string | null;
  mockupVariant: ProductMockupVariant;
  screenshots: ProductScreenshot[];
  demoVideoUrl: string | null;
  demoUrl: string | null;
  problemStatement: string;
  solutionStatement: string;
  features: ProductFeature[];
  howItWorks: ProductStep[];
  faqs: ProductFaq[];
  pricingMode: ProductPricingMode;
  pricingLabel: string | null;
  pricingNote: string | null;
  pricingTiers: ProductPricingTier[];
  primaryCtaLabel: string;
  primaryCtaHref: string | null;
  secondaryCtaLabel: string;
  secondaryCtaHref: string | null;
  ctaMode: ProductCtaMode;
  seoTitle: string | null;
  seoDescription: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  publishedAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DemoRequest {
  id: string;
  referenceId: string | null;
  name: string;
  businessEmail: string;
  company: string;
  productId: string | null;
  productName: string;
  productSlug: string | null;
  requirements: string;
  preferredContactMethod: PreferredContactMethod;
  contactDetail: string | null;
  status: DemoRequestStatus;
  internalNotes: string | null;
  assignedTo: string | null;
  assignedMember?: { id: string; fullName: string; email: string } | null;
  consentAccepted: boolean;
  consentTimestamp: string | null;
  sourcePage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WaitlistEntry {
  id: string;
  email: string;
  name: string | null;
  company: string | null;
  productId: string | null;
  productSlug: string;
  productName: string;
  notes: string | null;
  status: WaitlistStatus;
  consentAccepted: boolean;
  consentTimestamp: string | null;
  sourcePage: string | null;
  createdAt: string;
  updatedAt: string;
}
