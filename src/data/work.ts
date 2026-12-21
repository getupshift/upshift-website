export type WorkCategory =
  | "All"
  | "Websites"
  | "Branding"
  | "E-commerce"
  | "Automation"
  | "Custom software";

export interface WorkProject {
  slug: string;
  index: string;
  title: string;
  category: Exclude<WorkCategory, "All">;
  industry: string;
  badge: "Concept Study";
  image: string;
  imageAlt: string;
  services: string[];
  summary: string;
  challenge: string;
  direction: string;
  architectureHighlights: string[];
  deliverables: string[];
  disclaimer: string;
}

export const WORK_CATEGORIES: WorkCategory[] = [
  "All",
  "Websites",
  "Branding",
  "E-commerce",
  "Automation",
  "Custom software",
];

/**
 * NOTE: No real client names, fabricated metrics, or unverified results are used.
 * Every entry below is explicitly presented as a demonstration Concept Study
 * showing design, architecture, and systems direction.
 */
export const workProjects: WorkProject[] = [
  {
    slug: "atelier-flagship-web",
    index: "01",
    title: "Modular Studio Flagship",
    category: "Websites",
    industry: "Architecture & Spatial Design (Concept)",
    badge: "Concept Study",
    image: "/images/work/atelier-web.jpg",
    imageAlt:
      "Floating dark-graphite browser frames and frosted glass layout panels displaying minimalist architectural studies with a subtle chartreuse accent line.",
    services: ["Web Development", "UI/UX Design", "Technical SEO"],
    summary:
      "An editorial, grid-driven website architecture designed to showcase spatial photography with calm pacing, fast image delivery, and clear inquiry flows.",
    challenge:
      "Design-led firms often lose visual impact inside heavy, slow-loading gallery templates that bury contact pathways and struggle on mobile screens.",
    direction:
      "A disciplined dark-canvas layout with asymmetric breathing room, responsive AVIF/WebP imagery, semantic case-study markup, and direct project inquiry triggers.",
    architectureHighlights: [
      "Semantic Next.js App Router structure built for fast crawlability",
      "Progressive image loading tuned to protect layout stability",
      "Accessible keyboard navigation across galleries and modals",
      "Structured metadata ready for search and AI summary discovery",
    ],
    deliverables: [
      "Responsive layout system",
      "Interactive portfolio showcase",
      "Inquiry funnel architecture",
      "Technical SEO baseline",
    ],
    disclaimer:
      "Demonstration concept study created to illustrate UPSHIFT design and engineering standards. Not a commissioned client project.",
  },
  {
    slug: "velora-commerce-concept",
    index: "02",
    title: "Direct-to-Consumer Hardware Store",
    category: "E-commerce",
    industry: "Consumer Audio & Hardware (Concept)",
    badge: "Concept Study",
    image: "/images/work/velora-commerce.jpg",
    imageAlt:
      "Dark-studio product render featuring a floating matte-black showcase tablet above an obsidian plinth flanked by smoked glass panels and hardware silhouettes.",
    services: ["E-commerce Development", "UI Design", "Performance Optimization"],
    summary:
      "A sleek product storytelling storefront balancing rich dark-studio photography with frictionless product comparisons and mobile-first checkout clarity.",
    challenge:
      "High-consideration hardware buyers want tactile visual detail without wading through cluttered pop-ups, slow scripts, or confusing spec sheets.",
    direction:
      "Restrained dark surfaces let matte hardware textures shine, paired with crisp micro-interactions, structured product schema, and instant variant feedback.",
    architectureHighlights: [
      "Componentized product detail modules built for rapid catalog updates",
      "Mobile-thumb-friendly cart and checkout progression",
      "Clean Product and FAQ structured-data patterns",
      "Lean client bundle avoiding bloated storefront plugins",
    ],
    deliverables: [
      "Storefront UI kit",
      "Product storytelling template",
      "Checkout UX blueprint",
      "Speed & metadata checklist",
    ],
    disclaimer:
      "Demonstration concept study created to illustrate e-commerce capability. No real brand or sales figures are represented.",
  },
  {
    slug: "meridian-identity-system",
    index: "03",
    title: "Monolith Brand & Visual System",
    category: "Branding",
    industry: "Technology & Advisory (Concept)",
    badge: "Concept Study",
    image: "/images/work/meridian-brand.jpg",
    imageAlt:
      "Macro studio photograph of matte-black cotton stationery cards, debossed obsidian packaging box, anodized metal card, and frosted acrylic sheet with fine chartreuse foil edges.",
    services: ["Brand Identity", "Visual Communication", "Brand Guidelines"],
    summary:
      "A tactile geometric identity language translating effortlessly across digital screens, stationery, packaging, and investor presentations.",
    challenge:
      "Growing technology brands frequently look identical—relying on generic gradients and stock icons that fail to earn executive trust.",
    direction:
      "A disciplined palette rooted in obsidian, brushed metal, and one signature electric accent, supported by crisp typography rules and grid-based print specs.",
    architectureHighlights: [
      "Scalable vector mark engineered for 16px favicons through large signage",
      "Print and digital color specifications with accessible contrast ratios",
      "Component-ready typography hierarchy for decks, web, and social",
      "Modular grid rules keeping future campaigns visually unified",
    ],
    deliverables: [
      "Monogram & logo system",
      "Typography & color tokens",
      "Stationery & packaging mockups",
      "Digital usage guidelines",
    ],
    disclaimer:
      "Demonstration identity concept exploring tactile brand systems. Not associated with an external client.",
  },
  {
    slug: "pulseflow-automation-studio",
    index: "04",
    title: "Autonomous Operations Workflow",
    category: "Automation",
    industry: "B2B Operations & Support (Concept)",
    badge: "Concept Study",
    image: "/images/work/pulseflow-ai.jpg",
    imageAlt:
      "Three floating ultra-thin smoked glass planes linked by fine electric chartreuse and silver fiber-optic pathways connecting matte-black node cubes.",
    services: ["AI Automation", "Workflow Integrations", "Lead Routing"],
    summary:
      "A layered orchestration concept demonstrating how intake forms, CRM records, document triage, and human review checkpoints connect reliably.",
    challenge:
      "Teams waste hours copying customer details across email, spreadsheets, and chat tools—creating slow replies and inconsistent records.",
    direction:
      "Clear event-driven pipelines with automated enrichment, rule-based routing, exception alerts, and explicit human approval steps for sensitive replies.",
    architectureHighlights: [
      "Structured intake validation preventing noisy downstream CRM records",
      "Automated routing tags matching service category and priority",
      "Audit-friendly logging for every workflow execution step",
      "Graceful fallbacks when external APIs rate-limit or pause",
    ],
    deliverables: [
      "Process mapping diagram",
      "Webhook & API integration layer",
      "AI triage prompt guardrails",
      "Operations handoff playbook",
    ],
    disclaimer:
      "Demonstration systems architecture illustrating practical AI workflow automation. No real customer throughput data is claimed.",
  },
  {
    slug: "northstar-revenue-crm",
    index: "05",
    title: "Unified Pipeline & CRM Platform",
    category: "Custom software",
    industry: "Multi-Stage Sales Teams (Concept)",
    badge: "Concept Study",
    image: "/images/work/northstar-crm.jpg",
    imageAlt:
      "Angled obsidian glass display floating above a charcoal architectural pedestal showing minimalist monochrome data bars and subtle chartreuse progress rings.",
    services: ["CRM Development", "Dashboards", "Workflow Automation"],
    summary:
      "A focused internal CRM interface concept built to replace bloated enterprise menus with crisp pipeline visibility, activity logs, and follow-up clarity.",
    challenge:
      "Sales and delivery teams often abandon rigid CRM tools because entering routine updates takes too many clicks and key context stays hidden.",
    direction:
      "A fast, distraction-free dark interface uniting lead status, owner notes, proposal milestones, and reporting inside one consistent workflow.",
    architectureHighlights: [
      "Role-scoped pipeline views separating leadership metrics from daily tasks",
      "Unified timeline linking inquiries, calls, files, and status changes",
      "Automated reminders surfacing overdue follow-ups clearly",
      "Exportable, audit-ready reporting structures",
    ],
    deliverables: [
      "Data model & permissions spec",
      "Pipeline & contact UI",
      "Reporting dashboard system",
      "Third-party sync connectors",
    ],
    disclaimer:
      "Demonstration custom-software concept. Interface renders contain purely geometric placeholders with no fabricated revenue figures.",
  },
  {
    slug: "foundry-operations-erp",
    index: "06",
    title: "Connected Operations ERP Grid",
    category: "Custom software",
    industry: "Inventory, HR & Finance Ops (Concept)",
    badge: "Concept Study",
    image: "/images/work/foundry-erp.jpg",
    imageAlt:
      "Isometric architectural render of dark anodized aluminum cubes, beveled optical glass blocks, and brushed titanium rails illuminated along a central chartreuse spine.",
    services: ["ERP Development", "Internal Portals", "Custom Software"],
    summary:
      "A modular business-systems architecture illustrating how inventory, staff management, approvals, and financial summaries can operate from one shared core.",
    challenge:
      "Expanding businesses frequently run separate tools for procurement, stock, attendance, and billing—resulting in mismatched numbers every month-end.",
    direction:
      "Incremental modular architecture: unify core master records first, then layer inventory, internal portals, and executive reporting without halting operations.",
    architectureHighlights: [
      "Shared relational schema ensuring consistent counts across modules",
      "Granular role-based access control tailored to each department",
      "Phased rollout design reducing team retraining friction",
      "API-first backend ready for accounting and logistics integrations",
    ],
    deliverables: [
      "Systems blueprint",
      "Modular database architecture",
      "Department portal prototypes",
      "Deployment & security plan",
    ],
    disclaimer:
      "Demonstration ERP architecture concept illustrating modular enterprise design. Not a live client deployment.",
  },
];

export const getWorkBySlug = (slug: string) =>
  workProjects.find((project) => project.slug === slug);
