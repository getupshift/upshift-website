import type { DivisionId } from "@/lib/divisions";

export const PRODUCT_STATUSES = [
  "live",
  "beta",
  "prototype",
  "in_development",
  "coming_soon",
] as const;

export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface ProductStatusMeta {
  label: string;
  description: string;
  isAvailable: boolean;
  dotClass: string;
  badgeClass: string;
}

export const PRODUCT_STATUS_META: Record<ProductStatus, ProductStatusMeta> = {
  live: {
    label: "Live",
    description: "Generally available for production use.",
    isAvailable: true,
    dotClass: "bg-emerald-500",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  beta: {
    label: "Beta",
    description: "Open to early-access partners in active testing.",
    isAvailable: true,
    dotClass: "bg-blue-500",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-800",
  },
  prototype: {
    label: "Prototype",
    description: "Interactive concept build validating core workflows.",
    isAvailable: false,
    dotClass: "bg-violet-500",
    badgeClass: "border-violet-200 bg-violet-50 text-violet-800",
  },
  in_development: {
    label: "In Development",
    description: "Actively being engineered ahead of beta access.",
    isAvailable: false,
    dotClass: "bg-amber-500",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  coming_soon: {
    label: "Coming Soon",
    description: "Planned product open for discovery and early-access signups.",
    isAvailable: false,
    dotClass: "bg-slate-400",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
  },
};

export type ProductMockupVariant =
  | "chat"
  | "reception"
  | "automate"
  | "insights"
  | "generic";

export type ProductPricingMode =
  | "custom_quote"
  | "tiers"
  | "free_beta"
  | "waitlist";

export type ProductCtaMode =
  | "demo"
  | "waitlist"
  | "demo_and_waitlist"
  | "external";

export interface PublicProductScreenshot {
  id: string;
  mediaAssetId?: string | null;
  url: string;
  title: string;
  caption?: string;
  alt: string;
}

export interface PublicProductFeature {
  title: string;
  description: string;
  icon?: string;
}

export interface PublicProductStep {
  step: string;
  title: string;
  description: string;
}

export interface PublicProductFaq {
  question: string;
  answer: string;
}

export interface PublicProductPricingTier {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  ctaLabel?: string;
}

export interface PublicProduct {
  id: string;
  name: string;
  slug: string;
  division: DivisionId;
  tagline: string;
  shortDescription: string;
  overview: string;
  category: string;
  productStatus: ProductStatus;
  isFeatured: boolean;
  sortOrder: number;
  coverImageUrl: string | null;
  mockupVariant: ProductMockupVariant;
  screenshots: PublicProductScreenshot[];
  demoVideoUrl: string | null;
  demoUrl: string | null;
  problemStatement: string;
  solutionStatement: string;
  features: PublicProductFeature[];
  howItWorks: PublicProductStep[];
  faqs: PublicProductFaq[];
  pricingMode: ProductPricingMode;
  pricingLabel: string | null;
  pricingNote: string | null;
  pricingTiers: PublicProductPricingTier[];
  primaryCtaLabel: string;
  primaryCtaHref: string | null;
  secondaryCtaLabel: string;
  secondaryCtaHref: string | null;
  ctaMode: ProductCtaMode;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
}

/**
 * Fallback product metadata matching migration 0004_products_showcase.sql.
 * Used only if Supabase is temporarily unreachable during build or offline dev.
 */
export const fallbackProducts: PublicProduct[] = [
  {
    id: "fallback-chat",
    name: "UPSHIFT Chat",
    slug: "chat",
    division: "ai",
    tagline: "AI-powered customer communication assistant.",
    shortDescription:
      "AI-powered customer communication assistant designed to answer routine questions, qualify inquiries, and hand conversations off to your team with full context.",
    overview:
      "UPSHIFT Chat is planned as a focused communication layer for modern service and product teams. It connects to your approved knowledge base and business channels to respond promptly, gather structured inquiry details, and route complex threads to the right teammate instead of leaving prospects waiting.",
    category: "AI Assistants",
    productStatus: "coming_soon",
    isFeatured: true,
    sortOrder: 1,
    coverImageUrl: null,
    mockupVariant: "chat",
    screenshots: [],
    demoVideoUrl: null,
    demoUrl: null,
    problemStatement:
      "Growing teams lose qualified inquiries when messages arrive across web chat, WhatsApp, and email after hours or during peak workloads.",
    solutionStatement:
      "UPSHIFT Chat pairs approved business knowledge with structured handoff rules—answering common questions clearly, capturing lead context, and escalating nuanced requests straight to a human owner.",
    features: [
      { title: "Knowledge-grounded answers", description: "Responds using your approved docs, FAQs, and service pages.", icon: "MessageSquareText" },
      { title: "Structured lead qualification", description: "Captures contact details, intent, timeline, and service needs in flow.", icon: "ListChecks" },
      { title: "Omnichannel inbox", description: "Designed to unify website chat, WhatsApp Business, and email threads.", icon: "Inbox" },
      { title: "Seamless human handoff", description: "Routes complex threads to teammates with a concise context summary.", icon: "Users" },
      { title: "Configurable guardrails", description: "Define tone, escalation triggers, restricted topics, and hours.", icon: "ShieldCheck" },
      { title: "CRM sync readiness", description: "Maps qualified conversations straight to pipeline tasks.", icon: "Workflow" },
    ],
    howItWorks: [
      { step: "01", title: "Connect your knowledge", description: "Import FAQs, policies, and service notes that define approved answers." },
      { step: "02", title: "Set routing rules", description: "Choose qualification questions, escalation triggers, and team owners." },
      { step: "03", title: "Preview and validate", description: "Review sample threads internally before enabling customer access." },
      { step: "04", title: "Launch across channels", description: "Embed across website and messaging channels with full visibility." },
    ],
    faqs: [
      {
        question: "Is UPSHIFT Chat currently live?",
        answer: "No. UPSHIFT Chat is currently listed as Coming Soon. Join early access or request a concept walkthrough to share your requirements.",
      },
    ],
    pricingMode: "custom_quote",
    pricingLabel: "Pre-launch · Custom quote",
    pricingNote: "UPSHIFT Chat is currently Coming Soon. Final plans and pricing will be shared ahead of general availability.",
    pricingTiers: [],
    primaryCtaLabel: "Request a Demo",
    primaryCtaHref: null,
    secondaryCtaLabel: "Customize for yourself",
    secondaryCtaHref: "/contact?intent=start-project&service=AI+Agent+Development",
    ctaMode: "demo_and_waitlist",
    seoTitle: "UPSHIFT Chat — AI Customer Communication Assistant",
    seoDescription: "Explore UPSHIFT Chat (Coming Soon): an AI-powered customer communication assistant designed for knowledge-grounded replies and human handoff.",
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "fallback-reception",
    name: "UPSHIFT Reception",
    slug: "reception",
    division: "ai",
    tagline: "AI virtual receptionist and appointment assistant.",
    shortDescription:
      "AI virtual receptionist and appointment assistant built to answer inquiries, manage booking requests, and keep calendars organized around the clock.",
    overview:
      "UPSHIFT Reception is designed for clinics, studios, agencies, and service businesses whose teams spend too much time playing phone tag.",
    category: "Voice & Scheduling",
    productStatus: "coming_soon",
    isFeatured: true,
    sortOrder: 2,
    coverImageUrl: null,
    mockupVariant: "reception",
    screenshots: [],
    demoVideoUrl: null,
    demoUrl: null,
    problemStatement:
      "Missed calls, after-hours requests, and manual back-and-forth over time slots translate directly into lost bookings.",
    solutionStatement:
      "UPSHIFT Reception handles intake, availability checks, appointment requests, and confirmation reminders in one reliable assistant.",
    features: [
      { title: "Call & inquiry greeting", description: "Welcomes incoming callers and messages with clear, configurable prompts.", icon: "PhoneCall" },
      { title: "Calendar-aware booking", description: "Checks live availability rules, buffers, and service durations.", icon: "CalendarCheck" },
      { title: "Rescheduling & reminders", description: "Simplifies changes and reminders to cut down missed appointments.", icon: "BellRing" },
      { title: "Caller intake summaries", description: "Captures reason for visit and urgency into neat staff handoff notes.", icon: "ClipboardList" },
      { title: "After-hours coverage", description: "Accepts booking requests outside business hours.", icon: "Clock" },
      { title: "Warm transfer escalation", description: "Flags urgent requests for immediate human follow-up.", icon: "ArrowRightLeft" },
    ],
    howItWorks: [
      { step: "01", title: "Define services & hours", description: "Configure appointment types, durations, hours, and intake prompts." },
      { step: "02", title: "Link scheduling rules", description: "Connect calendars, team assignments, and buffer windows." },
      { step: "03", title: "Customize scripts", description: "Set greeting tone, FAQ answers, and escalation criteria." },
      { step: "04", title: "Track bookings", description: "Review requests, confirmed slots, and concise summaries in one view." },
    ],
    faqs: [
      {
        question: "Is UPSHIFT Reception live today?",
        answer: "Not yet. UPSHIFT Reception is currently Coming Soon. Request a walkthrough or join the early-access list.",
      },
    ],
    pricingMode: "custom_quote",
    pricingLabel: "Pre-launch · Custom quote",
    pricingNote: "UPSHIFT Reception is currently Coming Soon. Final plans and pricing will be shared ahead of general availability.",
    pricingTiers: [],
    primaryCtaLabel: "Request a Demo",
    primaryCtaHref: null,
    secondaryCtaLabel: "Customize for yourself",
    secondaryCtaHref: "/contact?intent=start-project&service=AI+Agent+Development",
    ctaMode: "demo_and_waitlist",
    seoTitle: "UPSHIFT Reception — AI Virtual Receptionist & Scheduling",
    seoDescription: "Discover UPSHIFT Reception (Coming Soon): an AI virtual receptionist and appointment assistant for inquiries and scheduling.",
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "fallback-automate",
    name: "UPSHIFT Automate",
    slug: "automate",
    division: "automate",
    tagline: "Business workflow automation platform.",
    shortDescription:
      "Business workflow automation platform designed to connect forms, CRMs, approvals, notifications, and repetitive internal handoffs without fragile scripts.",
    overview:
      "UPSHIFT Automate brings structure to the operational glue that slows growing teams down with clear trigger-to-action workflows and transparent run logs.",
    category: "Workflow Automation",
    productStatus: "coming_soon",
    isFeatured: true,
    sortOrder: 3,
    coverImageUrl: null,
    mockupVariant: "automate",
    screenshots: [],
    demoVideoUrl: null,
    demoUrl: null,
    problemStatement:
      "Teams waste hours copying leads between tools, chasing approvals, and fixing silent failures when ad-hoc scripts break.",
    solutionStatement:
      "UPSHIFT Automate models end-to-end operational flows with explicit triggers, conditional routing, human approval steps, and auditable history.",
    features: [
      { title: "Visual workflow builder", description: "Chain triggers, conditions, and actions into readable flows.", icon: "GitBranch" },
      { title: "Forms-to-CRM pipelines", description: "Clean, enrich, and route incoming inquiries straight into sales.", icon: "DatabaseZap" },
      { title: "Human approval gates", description: "Pause sensitive actions for manager sign-off before execution.", icon: "CheckSquare" },
      { title: "AI classification steps", description: "Categorize tickets and summarize requests inside automated runs.", icon: "Sparkles" },
      { title: "Notifications & alerts", description: "Deliver updates via email, WhatsApp, or internal team channels.", icon: "Send" },
      { title: "Execution logs & retries", description: "Inspect runs step-by-step with safe retry controls.", icon: "Activity" },
    ],
    howItWorks: [
      { step: "01", title: "Map a process", description: "Identify high-friction handoffs across intake, onboarding, or reminders." },
      { step: "02", title: "Connect tools", description: "Link web forms, CRM endpoints, and notification channels securely." },
      { step: "03", title: "Add rules & approvals", description: "Define branching logic, fallback owners, and approval gates." },
      { step: "04", title: "Monitor every run", description: "Track completion rates and inspect step logs transparently." },
    ],
    faqs: [
      {
        question: "Is UPSHIFT Automate currently live?",
        answer: "UPSHIFT Automate is currently marked Coming Soon. Request a demo to discuss your workflow bottlenecks.",
      },
    ],
    pricingMode: "custom_quote",
    pricingLabel: "Pre-launch · Custom quote",
    pricingNote: "UPSHIFT Automate is currently Coming Soon. Final plans and pricing will be shared ahead of general availability.",
    pricingTiers: [],
    primaryCtaLabel: "Request a Demo",
    primaryCtaHref: null,
    secondaryCtaLabel: "Customize for yourself",
    secondaryCtaHref: "/contact?intent=start-project&service=AI+Automation",
    ctaMode: "demo_and_waitlist",
    seoTitle: "UPSHIFT Automate — Business Workflow Automation Platform",
    seoDescription: "Explore UPSHIFT Automate (Coming Soon): a business workflow automation platform connecting forms, CRMs, approvals, and run logs.",
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "fallback-insights",
    name: "UPSHIFT Insights",
    slug: "insights",
    division: "parent",
    tagline: "Business analytics and reporting platform.",
    shortDescription:
      "Business analytics and reporting platform built to unify scattered operational metrics into clean dashboards, funnel views, and scheduled executive digests.",
    overview:
      "UPSHIFT Insights aims to replace sprawling weekly spreadsheet merges with a single clear view of how leads, operations, and revenue pipelines are moving.",
    category: "Analytics & Reporting",
    productStatus: "coming_soon",
    isFeatured: false,
    sortOrder: 4,
    coverImageUrl: null,
    mockupVariant: "insights",
    screenshots: [],
    demoVideoUrl: null,
    demoUrl: null,
    problemStatement:
      "Decision-makers wait days for manually compiled spreadsheets and still struggle to reconcile numbers across tools.",
    solutionStatement:
      "UPSHIFT Insights organizes key operational metrics into crisp, shareable views with consistent definitions and automated weekly digests.",
    features: [
      { title: "Unified KPI workspace", description: "Track pipeline velocity, conversions, and operational health.", icon: "BarChart3" },
      { title: "Funnel & cohort views", description: "Spot where inquiries convert or drop off across stages.", icon: "Filter" },
      { title: "Scheduled report digests", description: "Deliver concise weekly summaries directly to leadership.", icon: "MailCheck" },
      { title: "Metric definitions library", description: "Keep teams aligned on every headline KPI calculation.", icon: "BookOpen" },
      { title: "Threshold alerts", description: "Surface unusual dips or spikes early.", icon: "AlertTriangle" },
      { title: "Role-based access", description: "Share tailored dashboards safely with stakeholders.", icon: "Lock" },
    ],
    howItWorks: [
      { step: "01", title: "Select core metrics", description: "Start with the 5–10 numbers that drive weekly decisions." },
      { step: "02", title: "Connect sources", description: "Bring CRM, web inquiries, and ops logs into one model." },
      { step: "03", title: "Configure digests", description: "Set executive summaries and recurring email snapshots." },
      { step: "04", title: "Act on trends", description: "Spot bottlenecks early and share reliable numbers." },
    ],
    faqs: [
      {
        question: "Is UPSHIFT Insights live yet?",
        answer: "No. UPSHIFT Insights is currently Coming Soon. Request a walkthrough or join early access.",
      },
    ],
    pricingMode: "custom_quote",
    pricingLabel: "Pre-launch · Custom quote",
    pricingNote: "UPSHIFT Insights is currently Coming Soon. Final plans and pricing will be shared ahead of general availability.",
    pricingTiers: [],
    primaryCtaLabel: "Request a Demo",
    primaryCtaHref: null,
    secondaryCtaLabel: "Customize for yourself",
    secondaryCtaHref: "/contact?intent=start-project&service=Data+%26+Analytics",
    ctaMode: "demo_and_waitlist",
    seoTitle: "UPSHIFT Insights — Business Analytics & Reporting Platform",
    seoDescription: "Explore UPSHIFT Insights (Coming Soon): a business analytics and reporting platform for clear KPI views and digests.",
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
];

export function sanitizeHref(url: string | null | undefined, fallback: string): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (
    trimmed.startsWith("#") ||
    trimmed.startsWith("/") ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }
  return fallback;
}
