import { z } from "zod";
import {
  CMS_SECTION_KEYS,
  DELIVERABLE_STATUSES,
  DEMO_REQUEST_STATUSES,
  DIVISIONS,
  LEAD_SOURCES,
  LEAD_STATUSES,
  MEDIA_ASSET_TYPES,
  PREFERRED_CONTACT_METHODS,
  PRODUCT_CTA_MODES,
  PRODUCT_MOCKUP_VARIANTS,
  PRODUCT_PRICING_MODES,
  PRODUCT_STATUSES,
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  PUBLISH_STATUSES,
  ROLE_SLUGS,
  VIDEO_ASPECT_RATIOS,
  VIDEO_STYLES,
  WAITLIST_STATUSES,
} from "../constants.js";

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v),
    "Must be a valid http(s) URL or relative path."
  );

const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(120, "Slug must be 120 characters or fewer.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only.");

const passwordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .max(128, "Password must be 128 characters or fewer.")
  .regex(/[A-Z]/, "Include at least one uppercase letter.")
  .regex(/[a-z]/, "Include at least one lowercase letter.")
  .regex(/\d/, "Include at least one number.");

// ─── Auth & Initial Setup ───
export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(180),
  password: z.string().min(1, "Enter your password.").max(128),
});

export const initialSetupSchema = z.object({
  setupToken: z.string().trim().min(12, "Enter the runtime ADMIN_SETUP_TOKEN."),
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(180),
  password: passwordSchema,
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(180),
});

export const resetPasswordSchema = z.object({
  accessToken: z.string().trim().min(10, "Missing reset token."),
  newPassword: passwordSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: passwordSchema,
});

// ─── Team Management ───
export const inviteMemberSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  designation: z.string().trim().max(120).optional().or(z.literal("")),
  roleSlug: z.enum(ROLE_SLUGS),
});

export const updateMemberSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  designation: z.string().trim().max(120).nullable().optional(),
  roleSlug: z.enum(ROLE_SLUGS).optional(),
  isActive: z.boolean().optional(),
});

// ─── Leads CRM ───
export const createLeadSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(140),
  email: z.string().trim().email("Enter a valid email.").max(180).optional().or(z.literal("")),
  phone: z.string().trim().max(32).optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  division: z.enum(DIVISIONS).default("parent"),
  serviceId: z.string().uuid().nullable().optional(),
  requiredService: z.string().trim().min(2, "Select a required service.").max(160),
  budgetRange: z.string().trim().max(120).optional().or(z.literal("")),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  metadata: z.record(z.string(), z.unknown()).optional(),
  source: z.enum(LEAD_SOURCES).default("manual"),
  status: z.enum(LEAD_STATUSES).default("new"),
  assignedTo: z.string().uuid().nullable().optional(),
  followUpDate: z.string().trim().optional().or(z.literal("")),
  consentAccepted: z.boolean().optional(),
});

// Pure partial with NO .default() so PATCH never overwrites omitted division/status/source
export const updateLeadSchema = createLeadSchema
  .omit({ division: true, source: true, status: true })
  .extend({
    division: z.enum(DIVISIONS).optional(),
    source: z.enum(LEAD_SOURCES).optional(),
    status: z.enum(LEAD_STATUSES).optional(),
  })
  .partial();

export const leadNoteSchema = z.object({
  body: z.string().trim().min(1, "Note cannot be empty.").max(3000),
});

// Public / Webhook Lead Ingest (compatible with existing /api/contact payloads + division metadata)
export const webhookContactPayloadSchema = z.union([
  z.object({
    referenceId: z.string().trim().max(32).optional(),
    submittedAt: z.string().optional(),
    type: z.literal("consultation"),
    division: z.enum(DIVISIONS).optional(),
    name: z.string().trim().min(2).max(140),
    phone: z.string().trim().min(7).max(32),
    needs: z.array(z.string().trim().min(1)).min(1).max(12),
    sourcePage: z.string().trim().max(240).optional(),
  }),
  z.object({
    referenceId: z.string().trim().max(32).optional(),
    submittedAt: z.string().optional(),
    type: z.literal("contact").optional(),
    division: z.enum(DIVISIONS).optional(),
    name: z.string().trim().min(2).max(140),
    businessName: z.string().trim().min(1).max(160),
    email: z.string().trim().email().max(180),
    phone: z.string().trim().max(32).nullable().optional(),
    service: z.string().trim().min(2).max(160),
    budget: z.string().trim().max(120).nullable().optional(),
    description: z.string().trim().min(5).max(4000),
    timeline: z.string().trim().max(120).nullable().optional(),
    existingTools: z.string().trim().max(400).nullable().optional(),
    businessProblem: z.string().trim().max(2000).nullable().optional(),
    expectedUsage: z.string().trim().max(300).nullable().optional(),
    additionalInfo: z.string().trim().max(2000).nullable().optional(),
    sourcePage: z.string().trim().max(240).nullable().optional(),
    consentAccepted: z.boolean().optional(),
  }),
]);

// ─── Projects ───
export const createProjectSchema = z.object({
  name: z.string().trim().min(2, "Project name is required.").max(180),
  clientName: z.string().trim().min(2, "Client name is required.").max(160),
  clientEmail: z.string().trim().email().max(180).optional().or(z.literal("")),
  clientPhone: z.string().trim().max(32).optional().or(z.literal("")),
  category: z.string().trim().min(2, "Category is required.").max(100),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  leadId: z.string().uuid().nullable().optional(),
  startDate: z.string().trim().optional().or(z.literal("")),
  deadline: z.string().trim().optional().or(z.literal("")),
  budget: z.number().nonnegative().max(999999999).nullable().optional(),
  currency: z.enum(["INR", "USD", "EUR", "GBP"]).default("INR"),
  status: z.enum(PROJECT_STATUSES).default("planning"),
  priority: z.enum(PROJECT_PRIORITIES).default("medium"),
  progressPct: z.number().int().min(0).max(100).default(0),
  memberIds: z.array(z.string().uuid()).optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const createDeliverableSchema = z.object({
  title: z.string().trim().min(2, "Deliverable title is required.").max(200),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  dueDate: z.string().trim().optional().or(z.literal("")),
  status: z.enum(DELIVERABLE_STATUSES).default("pending"),
  sortOrder: z.number().int().min(0).max(1000).optional(),
});

export const updateDeliverableSchema = createDeliverableSchema.partial();

export const createProjectNoteSchema = z.object({
  body: z.string().trim().min(1, "Note cannot be empty.").max(4000),
  attachmentAssetId: z.string().uuid().nullable().optional(),
});

export const convertProjectToPortfolioSchema = z.object({
  title: z.string().trim().min(2).max(180).optional(),
  slug: slugSchema.optional(),
  publishImmediately: z.boolean().default(false),
  results: z.array(z.string().trim().min(1).max(200)).max(10).default([]),
});

// ─── Services ───
const serviceFieldsSchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug: slugSchema,
  division: z.enum(DIVISIONS),
  category: z.string().trim().min(2).max(80),
  tagline: z.string().trim().max(240).optional().or(z.literal("")),
  description: z.string().trim().min(10).max(4000),
  featuredImageId: z.string().uuid().nullable().optional(),
  features: z.array(z.string().trim().min(1).max(240)).max(30),
  benefits: z.array(z.string().trim().min(1).max(240)).max(30),
  pricingInfo: z.string().trim().max(600).optional().or(z.literal("")),
  seoTitle: z.string().trim().max(120).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(260).optional().or(z.literal("")),
  status: z.enum(PUBLISH_STATUSES),
  sortOrder: z.number().int().min(0).max(999),
});

export const serviceSchema = serviceFieldsSchema.extend({
  division: serviceFieldsSchema.shape.division.default("parent"),
  features: serviceFieldsSchema.shape.features.default([]),
  benefits: serviceFieldsSchema.shape.benefits.default([]),
  status: serviceFieldsSchema.shape.status.default("draft"),
  sortOrder: serviceFieldsSchema.shape.sortOrder.default(0),
});

export const updateServiceSchema = serviceFieldsSchema.partial();

// ─── Portfolio ───
const portfolioFieldsSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: slugSchema,
  division: z.enum(DIVISIONS),
  clientName: z.string().trim().max(160).optional().or(z.literal("")),
  isConceptStudy: z.boolean(),
  category: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(4000),
  caseStudyContent: z
    .object({
      challenge: z.string().max(4000).optional(),
      approach: z.string().max(4000).optional(),
      architecture: z.array(z.string().max(400)).max(20).optional(),
      deliverables: z.array(z.string().max(240)).max(20).optional(),
      disclaimer: z.string().max(600).optional(),
    }),
  servicesProvided: z.array(z.string().trim().min(1).max(120)).max(20),
  results: z.array(z.string().trim().min(1).max(240)).max(15),
  imageIds: z.array(z.string().uuid()).max(20),
  videoAssetId: z.string().uuid().nullable().optional(),
  sourceProjectId: z.string().uuid().nullable().optional(),
  isFeatured: z.boolean(),
  status: z.enum(PUBLISH_STATUSES),
  sortOrder: z.number().int().min(0).max(999),
});

export const portfolioSchema = portfolioFieldsSchema.extend({
  division: portfolioFieldsSchema.shape.division.default("studio"),
  isConceptStudy: portfolioFieldsSchema.shape.isConceptStudy.default(false),
  caseStudyContent: portfolioFieldsSchema.shape.caseStudyContent.default({}),
  servicesProvided: portfolioFieldsSchema.shape.servicesProvided.default([]),
  results: portfolioFieldsSchema.shape.results.default([]),
  imageIds: portfolioFieldsSchema.shape.imageIds.default([]),
  isFeatured: portfolioFieldsSchema.shape.isFeatured.default(false),
  status: portfolioFieldsSchema.shape.status.default("draft"),
  sortOrder: portfolioFieldsSchema.shape.sortOrder.default(0),
});

export const updatePortfolioSchema = portfolioFieldsSchema.partial();

// ─── Testimonials ───
export const testimonialSchema = z.object({
  clientName: z.string().trim().min(2).max(140),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  designation: z.string().trim().max(140).optional().or(z.literal("")),
  quote: z.string().trim().min(10, "Enter the verified client quote.").max(2000),
  clientPhotoId: z.string().uuid().nullable().optional(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  projectId: z.string().uuid().nullable().optional(),
  isFeatured: z.boolean().default(false),
  status: z.enum(PUBLISH_STATUSES).default("draft"),
});

export const updateTestimonialSchema = testimonialSchema.partial();

// ─── Website Content / CMS / Settings ───
export const updateCmsSectionSchema = z.object({
  draftContent: z.record(z.string(), z.unknown()),
});

export const cmsKeyParamSchema = z.enum(CMS_SECTION_KEYS);

export const brandingSettingsSchema = z.object({
  agencyName: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(160),
  websiteUrl: safeUrlSchema,
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  fontFamily: z.enum(["Inter", "Geist", "Manrope"]).optional(),
});

// ─── Media ───
export const mediaUpdateSchema = z.object({
  title: z.string().trim().min(1).max(180).optional(),
  folder: z.string().trim().min(1).max(60).optional(),
  altText: z.string().trim().max(300).nullable().optional(),
});

export const mediaUploadMetaSchema = z.object({
  title: z.string().trim().min(1).max(180).optional(),
  assetType: z.enum(MEDIA_ASSET_TYPES),
  folder: z.string().trim().min(1).max(60).default("general"),
  altText: z.string().trim().max(300).optional(),
  projectId: z.string().uuid().nullable().optional(),
  isPublic: z.boolean().default(false),
});

// ─── AI Video Ad Studio ───
export const createVideoProjectSchema = z.object({
  title: z.string().trim().min(2, "Video project title is required.").max(160),
  brandName: z.string().trim().min(1, "Brand name is required.").max(120),
  productService: z.string().trim().min(2, "Product or service is required.").max(160),
  description: z.string().trim().min(10, "Provide a short description.").max(3000),
  targetAudience: z.string().trim().max(400).optional().or(z.literal("")),
  platform: z.string().trim().max(100).optional().or(z.literal("")),
  objective: z.string().trim().max(100).optional().or(z.literal("")),
  aspectRatio: z.enum(VIDEO_ASPECT_RATIOS).default("9:16"),
  visualStyle: z.enum(VIDEO_STYLES).default("commercial"),
  linkedProjectId: z.string().uuid().nullable().optional(),
});

export const updateVideoProjectSchema = createVideoProjectSchema.partial().extend({
  scriptData: z.record(z.string(), z.unknown()).optional(),
  scriptApproved: z.boolean().optional(),
  audioConfig: z.record(z.string(), z.unknown()).optional(),
  logoAssetId: z.string().uuid().nullable().optional(),
  thumbnailAssetId: z.string().uuid().nullable().optional(),
});

export const createVideoSceneSchema = z.object({
  sceneOrder: z.number().int().min(1).max(30),
  title: z.string().trim().min(1).max(140),
  durationSec: z.number().min(1).max(30).default(4),
  visualPrompt: z.string().trim().min(5).max(1500),
  voiceoverLine: z.string().trim().max(800).optional().or(z.literal("")),
  captionText: z.string().trim().max(300).optional().or(z.literal("")),
  providerId: z.string().trim().max(100).optional(),
  clipAssetId: z.string().uuid().nullable().optional(),
});

export const updateVideoSceneSchema = createVideoSceneSchema.partial().extend({
  generationStatus: z
    .enum(["pending", "queued", "processing", "completed", "failed"])
    .optional(),
  errorMessage: z.string().max(1000).nullable().optional(),
});

export const generateScriptRequestSchema = z.object({
  tone: z.string().trim().max(80).optional(),
  durationSec: z.number().int().min(10).max(90).default(30),
  sceneCount: z.number().int().min(3).max(8).default(4),
});

export const generateSceneRequestSchema = z.object({
  providerId: z.string().trim().min(1).max(120),
});

export const exportVideoRequestSchema = z.object({
  includeSubtitles: z.boolean().default(true),
  musicVolume: z.number().min(0).max(1).default(0.25),
  logoPosition: z
    .enum(["top-left", "top-right", "bottom-left", "bottom-right"])
    .default("top-right"),
});

// ─── Products Showcase ───
export const productScreenshotSchema = z.object({
  id: z.string().trim().min(1).max(80),
  mediaAssetId: z.string().uuid().nullable().optional(),
  url: safeUrlSchema.refine((v) => v.length > 0, "Screenshot URL is required."),
  title: z.string().trim().min(1).max(140),
  caption: z.string().trim().max(320).optional().or(z.literal("")),
  alt: z.string().trim().min(1).max(200),
});

export const productFeatureSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(400),
  icon: z.string().trim().max(60).optional(),
});

export const productStepSchema = z.object({
  step: z.string().trim().min(1).max(12),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(400),
});

export const productFaqSchema = z.object({
  question: z.string().trim().min(3).max(260),
  answer: z.string().trim().min(3).max(1200),
});

export const productPricingTierSchema = z.object({
  name: z.string().trim().min(1).max(80),
  price: z.string().trim().min(1).max(60),
  period: z.string().trim().max(40).optional().or(z.literal("")),
  description: z.string().trim().max(320).default(""),
  features: z.array(z.string().trim().min(1).max(180)).max(20).default([]),
  highlighted: z.boolean().optional(),
  ctaLabel: z.string().trim().max(60).optional().or(z.literal("")),
});

const productFieldsSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(120),
  slug: slugSchema,
  division: z.enum(DIVISIONS),
  tagline: z.string().trim().max(240),
  shortDescription: z.string().trim().min(10, "Short description must be at least 10 characters.").max(500),
  overview: z.string().trim().max(5000),
  category: z.string().trim().min(2).max(80),
  productStatus: z.enum(PRODUCT_STATUSES),
  isPublished: z.boolean(),
  isArchived: z.boolean(),
  isFeatured: z.boolean(),
  sortOrder: z.number().int().min(0).max(999),
  coverImageId: z.string().uuid().nullable(),
  mockupVariant: z.enum(PRODUCT_MOCKUP_VARIANTS),
  screenshots: z.array(productScreenshotSchema).max(16),
  demoVideoUrl: safeUrlSchema.nullable(),
  demoUrl: safeUrlSchema.nullable(),
  problemStatement: z.string().trim().max(2000),
  solutionStatement: z.string().trim().max(2000),
  features: z.array(productFeatureSchema).max(24),
  howItWorks: z.array(productStepSchema).max(10),
  faqs: z.array(productFaqSchema).max(20),
  pricingMode: z.enum(PRODUCT_PRICING_MODES),
  pricingLabel: z.string().trim().max(120).nullable(),
  pricingNote: z.string().trim().max(500).nullable(),
  pricingTiers: z.array(productPricingTierSchema).max(6),
  primaryCtaLabel: z.string().trim().min(1).max(60),
  primaryCtaHref: safeUrlSchema.nullable(),
  secondaryCtaLabel: z.string().trim().max(60),
  secondaryCtaHref: safeUrlSchema.nullable(),
  ctaMode: z.enum(PRODUCT_CTA_MODES),
  seoTitle: z.string().trim().max(140).nullable(),
  seoDescription: z.string().trim().max(280).nullable(),
});

export const productSchema = productFieldsSchema.extend({
  division: productFieldsSchema.shape.division.default("ai"),
  tagline: productFieldsSchema.shape.tagline.default(""),
  overview: productFieldsSchema.shape.overview.default(""),
  category: productFieldsSchema.shape.category.default("AI Assistants"),
  productStatus: productFieldsSchema.shape.productStatus.default("coming_soon"),
  isPublished: productFieldsSchema.shape.isPublished.default(false),
  isArchived: productFieldsSchema.shape.isArchived.default(false),
  isFeatured: productFieldsSchema.shape.isFeatured.default(false),
  sortOrder: productFieldsSchema.shape.sortOrder.default(0),
  coverImageId: productFieldsSchema.shape.coverImageId.optional(),
  mockupVariant: productFieldsSchema.shape.mockupVariant.default("generic"),
  screenshots: productFieldsSchema.shape.screenshots.default([]),
  demoVideoUrl: productFieldsSchema.shape.demoVideoUrl.optional(),
  demoUrl: productFieldsSchema.shape.demoUrl.optional(),
  problemStatement: productFieldsSchema.shape.problemStatement.default(""),
  solutionStatement: productFieldsSchema.shape.solutionStatement.default(""),
  features: productFieldsSchema.shape.features.default([]),
  howItWorks: productFieldsSchema.shape.howItWorks.default([]),
  faqs: productFieldsSchema.shape.faqs.default([]),
  pricingMode: productFieldsSchema.shape.pricingMode.default("custom_quote"),
  pricingLabel: productFieldsSchema.shape.pricingLabel.optional(),
  pricingNote: productFieldsSchema.shape.pricingNote.optional(),
  pricingTiers: productFieldsSchema.shape.pricingTiers.default([]),
  primaryCtaLabel: productFieldsSchema.shape.primaryCtaLabel.default("Request a Demo"),
  primaryCtaHref: productFieldsSchema.shape.primaryCtaHref.optional(),
  secondaryCtaLabel: productFieldsSchema.shape.secondaryCtaLabel.default("Customize for yourself"),
  secondaryCtaHref: productFieldsSchema.shape.secondaryCtaHref.optional(),
  ctaMode: productFieldsSchema.shape.ctaMode.default("demo_and_waitlist"),
  seoTitle: productFieldsSchema.shape.seoTitle.optional(),
  seoDescription: productFieldsSchema.shape.seoDescription.optional(),
});

// Pure partial schema with NO .default() so PATCH never overwrites omitted fields!
export const updateProductSchema = productFieldsSchema.partial();

// ─── Demo Requests ───
export const publicDemoRequestSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(140),
  businessEmail: z.string().trim().email("Enter a valid business email address.").max(180),
  company: z.string().trim().min(1, "Enter your company name.").max(160),
  productSlug: z.string().trim().max(120).optional().or(z.literal("")),
  productName: z.string().trim().min(2, "Select a product of interest.").max(140),
  requirements: z
    .string()
    .trim()
    .min(10, "Share a brief note on your requirements (at least 10 characters).")
    .max(4000),
  preferredContactMethod: z.enum(PREFERRED_CONTACT_METHODS).default("email"),
  contactDetail: z.string().trim().max(80).optional().or(z.literal("")),
  consentAccepted: z
    .boolean()
    .refine((val) => val === true, "Please accept the privacy consent to continue."),
  sourcePage: z.string().trim().max(200).optional(),
  website: z.string().max(200).optional(), // honeypot
  formStartedAt: z.number().optional(), // anti-bot dwell timestamp (ms)
});

export const updateDemoRequestSchema = z.object({
  status: z.enum(DEMO_REQUEST_STATUSES).optional(),
  internalNotes: z.string().trim().max(4000).nullable().optional(),
  assignedTo: z.string().uuid().nullable().optional(),
});

// ─── Early-Access Waitlist ───
export const publicWaitlistSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(180),
  name: z.string().trim().max(140).optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  productSlug: z.string().trim().min(2, "Select a product.").max(120),
  productName: z.string().trim().min(2).max(140).optional(),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  consentAccepted: z
    .boolean()
    .refine((val) => val === true, "Please accept the privacy consent to join early access."),
  sourcePage: z.string().trim().max(200).optional(),
  website: z.string().max(200).optional(), // honeypot
  formStartedAt: z.number().optional(),
});

export const updateWaitlistSchema = z.object({
  status: z.enum(WAITLIST_STATUSES).optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});
