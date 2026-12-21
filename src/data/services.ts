export type ServiceCategory = "AI & Automation" | "Engineering" | "Growth & Brand";

export type ServiceSlug =
  | "ai-agent-development"
  | "ai-automation"
  | "data-analytics"
  | "data-science"
  | "saas-product-development"
  | "custom-software-web-apps"
  | "web-development"
  | "mobile-app-development"
  | "crm-development"
  | "erp-custom-systems"
  | "cloud-devops"
  | "seo-geo-aeo"
  | "graphic-design-branding";

export interface ServiceItem {
  slug: ServiceSlug;
  index: string;
  category: ServiceCategory;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  expandedIntro: string;
  plainEnglishNote?: {
    heading: string;
    items: Array<{ term: string; explanation: string }>;
  };
  deliverables: string[];
  idealFor: string[];
  outcomes: string[];
  ctaLabel: string;
  accentStyle:
    | "bot"
    | "nodes"
    | "chart"
    | "science"
    | "saas"
    | "app"
    | "grid"
    | "mobile"
    | "pipeline"
    | "matrix"
    | "cloud"
    | "signal"
    | "prism";
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  "AI & Automation",
  "Engineering",
  "Growth & Brand",
];

export const servicesData: ServiceItem[] = [
  // ─── AI & AUTOMATION ───
  {
    slug: "ai-agent-development",
    index: "01",
    category: "AI & Automation",
    title: "AI Agent Development",
    shortTitle: "Autonomous AI Agents",
    tagline: "Purpose-built AI assistants that handle multi-step business work reliably.",
    description:
      "Deploy custom AI agents trained on your workflows, knowledge base, and tools—with clear guardrails keeping humans in charge.",
    expandedIntro:
      "Unlike generic chat widgets, a well-engineered AI agent can qualify leads, pull answers from internal docs, update CRM entries, draft quotes, and escalate edge cases to the right person automatically.",
    deliverables: [
      "Customer support AI agents",
      "Lead qualification & booking agents",
      "Internal knowledge assistants",
      "Tool-calling & API integrations",
      "Human-in-the-loop approval flows",
      "Evaluation & safety guardrails",
    ],
    idealFor: [
      "Teams answering high volumes of repetitive questions",
      "Founders automating scheduling, triage, and follow-ups",
      "Operations leads turning scattered docs into instant answers",
    ],
    outcomes: [
      "Faster initial responses around the clock",
      "Grounded answers tied directly to approved company info",
      "Smooth handoff to staff whenever judgment matters",
    ],
    ctaLabel: "Build an AI Agent",
    accentStyle: "bot",
  },
  {
    slug: "ai-automation",
    index: "02",
    category: "AI & Automation",
    title: "AI Automation",
    shortTitle: "Intelligent Workflows",
    tagline: "Quietly remove repetitive manual tasks across your operations.",
    description:
      "Let intelligent systems handle repetitive work so your team can focus on what matters.",
    expandedIntro:
      "Most teams lose hours every week copying leads between sheets, answering the same five customer questions, or sorting routine documents. We design practical, human-in-the-loop automations using proven APIs and workflow tools—no hype, just calmer day-to-day operations.",
    deliverables: [
      "AI-powered workflows",
      "Business process automation",
      "AI chatbots",
      "Customer support automation",
      "Lead management automation",
      "Workflow integrations",
      "AI assistants",
      "Document and data automation",
    ],
    idealFor: [
      "Lean teams stretched thin by manual follow-ups",
      "Service companies handling high volumes of inquiries",
      "Operations leads connecting disconnected SaaS tools",
    ],
    outcomes: [
      "Less repetitive data entry and fewer dropped follow-ups",
      "Faster initial response routing for customer inquiries",
      "Practical guardrails keeping humans in control",
    ],
    ctaLabel: "Explore Automation",
    accentStyle: "nodes",
  },
  {
    slug: "data-analytics",
    index: "03",
    category: "AI & Automation",
    title: "Data & Analytics",
    shortTitle: "BI & Dashboards",
    tagline: "Turn scattered spreadsheets into crisp decisions at a glance.",
    description:
      "Unify sales, marketing, and operations data into clean dashboards your leadership actually opens and trusts.",
    expandedIntro:
      "When numbers live across ad platforms, billing tools, CRMs, and spreadsheets, reporting turns into guesswork. We build clean data pipelines, automated reporting views, and executive dashboards so every decision rests on consistent, up-to-date facts.",
    deliverables: [
      "Executive & KPI dashboards",
      "Data warehouse setup & ETL pipelines",
      "Sales & funnel analytics",
      "Automated weekly/monthly reporting",
      "Spreadsheet-to-BI migrations",
      "Data quality & tracking audits",
    ],
    idealFor: [
      "Teams building manual Monday morning reports every week",
      "Founders wanting one trusted view of revenue and pipeline",
      "E-commerce & B2B teams aligning ad spend with real conversions",
    ],
    outcomes: [
      "Single consistent source of truth across departments",
      "Faster answers without waiting on manual spreadsheet exports",
      "Cleaner visibility into bottlenecks and working channels",
    ],
    ctaLabel: "Organize My Data",
    accentStyle: "chart",
  },
  {
    slug: "data-science",
    index: "04",
    category: "AI & Automation",
    title: "Data Science",
    shortTitle: "Predictive Modeling",
    tagline: "Practical forecasting, segmentation, and ML models built for real data.",
    description:
      "Go beyond looking backward—uncover patterns, forecast demand, and prioritize high-value opportunities with applied data science.",
    expandedIntro:
      "We skip academic complexity and focus on applied models that integrate right into your workflows—whether predicting customer churn, forecasting inventory needs, scoring inbound leads, or spotting anomalies early.",
    deliverables: [
      "Demand & revenue forecasting",
      "Customer segmentation & churn analysis",
      "Lead scoring & prioritization models",
      "Recommendation systems",
      "Anomaly & outlier detection",
      "Applied NLP & document classification",
    ],
    idealFor: [
      "Data-rich businesses ready for forecasting and pattern discovery",
      "E-commerce & supply-chain teams optimizing stock levels",
      "Product teams adding intelligent recommendations",
    ],
    outcomes: [
      "Evidence-backed prioritization instead of gut-only guesses",
      "Explainable models teams can understand and trust",
      "Seamless deployment into existing APIs and dashboards",
    ],
    ctaLabel: "Discuss a Data Project",
    accentStyle: "science",
  },

  // ─── ENGINEERING ───
  {
    slug: "saas-product-development",
    index: "05",
    category: "Engineering",
    title: "SaaS Product Development",
    shortTitle: "Multi-Tenant SaaS",
    tagline: "From validated MVP to subscription-ready cloud software.",
    description:
      "Design, architect, and launch scalable SaaS products built with modern authentication, billing, role permissions, and clean UX.",
    expandedIntro:
      "Building software people pay for monthly requires more than nice screens—it takes reliable multi-tenant data architecture, crisp onboarding, billing flows, and clean code ready for real user growth.",
    deliverables: [
      "MVP architecture & rapid prototyping",
      "Multi-tenant backend & auth",
      "Subscription billing & plan gating",
      "User onboarding & admin dashboards",
      "API design & third-party webhooks",
      "Product UX & design systems",
    ],
    idealFor: [
      "Founders turning industry expertise into a software product",
      "Companies productizing internal tools for external clients",
      "Startups rebuilding fragile no-code prototypes for scale",
    ],
    outcomes: [
      "Clean launch-ready codebase built to iterate rapidly",
      "Secure tenant separation and billing readiness",
      "Cohesive product interface customers enjoy returning to",
    ],
    ctaLabel: "Plan My SaaS Product",
    accentStyle: "saas",
  },
  {
    slug: "custom-software-web-apps",
    index: "06",
    category: "Engineering",
    title: "Custom Software & Web Apps",
    shortTitle: "Full-Stack Web Apps",
    tagline: "Tailored web platforms engineered around unique business workflows.",
    description:
      "Build robust client portals, booking engines, marketplaces, and internal web applications that off-the-shelf tools cannot match.",
    expandedIntro:
      "When your workflow is a competitive edge, forcing staff or customers into clunky workarounds kills speed. We design and ship clean, maintainable web applications built on React, Next.js, TypeScript, Node.js, Python, and PostgreSQL.",
    deliverables: [
      "Custom web applications",
      "Client & partner portals",
      "Booking & marketplace platforms",
      "API integrations & middleware",
      "Role-based access systems",
      "Legacy system modernization",
    ],
    idealFor: [
      "Service firms creating dedicated customer self-service portals",
      "Teams replacing fragile spreadsheets and legacy desktop software",
      "Businesses connecting multiple external APIs in one app",
    ],
    outcomes: [
      "Focused interfaces tailored to what users actually do",
      "Typed, maintainable architecture with lower technical debt",
      "Smooth performance on desktop and mobile browsers",
    ],
    ctaLabel: "Scope a Web App",
    accentStyle: "app",
  },
  {
    slug: "web-development",
    index: "07",
    category: "Engineering",
    title: "Website Development",
    shortTitle: "Websites & Storefronts",
    tagline: "Fast, conversion-focused experiences built to turn visitors into customers.",
    description:
      "We create fast, beautiful and conversion-focused websites that turn visitors into customers.",
    expandedIntro:
      "Your website is often the first conversation a potential customer has with your business. We architect responsive, high-speed web platforms that communicate value clearly, look unmistakably refined, and guide visitors naturally toward getting in touch or buying.",
    deliverables: [
      "Business websites",
      "Landing pages",
      "E-commerce websites",
      "Custom web applications",
      "Web portals",
      "UI/UX development",
      "Website redesign",
      "Performance optimization",
    ],
    idealFor: [
      "New businesses launching their first flagship presence",
      "Growing brands outgrowing a slow or dated template",
      "E-commerce stores seeking smoother mobile checkout",
    ],
    outcomes: [
      "Clarity on what you offer within seconds",
      "Faster page loads across phones and desktops",
      "Structured conversion paths designed around inquiries",
    ],
    ctaLabel: "Build My Website",
    accentStyle: "grid",
  },
  {
    slug: "mobile-app-development",
    index: "08",
    category: "Engineering",
    title: "Mobile App Development",
    shortTitle: "iOS & Android Apps",
    tagline: "Intuitive mobile apps engineered for smooth everyday use.",
    description:
      "Launch fast, reliable iOS and Android apps with clean navigation, offline resilience, push notifications, and seamless API sync.",
    expandedIntro:
      "Whether building a customer-facing app or a field-team companion, we focus on crisp mobile ergonomics, reliable cross-platform architecture, and tight integration with your web dashboard and backend systems.",
    deliverables: [
      "Cross-platform iOS & Android apps",
      "Mobile UI/UX & interactive prototypes",
      "Push notifications & real-time sync",
      "Secure auth & payment integrations",
      "Field-team & operations companion apps",
      "App Store & Play Store release prep",
    ],
    idealFor: [
      "Consumer & D2C brands launching loyalty or ordering apps",
      "Startups bringing validated mobile concepts to market",
      "Businesses equipping field or delivery teams on phones",
    ],
    outcomes: [
      "Thumb-friendly, fast experiences users keep installed",
      "Shared backend powering both web and mobile cleanly",
      "Guided launch readiness across Apple and Google stores",
    ],
    ctaLabel: "Build My Mobile App",
    accentStyle: "mobile",
  },
  {
    slug: "crm-development",
    index: "09",
    category: "Engineering",
    title: "CRM Development",
    shortTitle: "Customer Systems",
    tagline: "One organized workspace for leads, pipelines, and relationships.",
    description:
      "Manage customers, leads, sales and relationships from one organized system.",
    expandedIntro:
      "When customer notes live in chat threads, inboxes, and three separate spreadsheets, momentum leaks fast. We build tailored CRM platforms—or customize and integrate your workspace—so everyone on your team sees the exact status of every lead and client relationship.",
    deliverables: [
      "Custom CRM platforms",
      "Lead management",
      "Sales pipelines",
      "Customer dashboards",
      "Reporting",
      "Third-party integrations",
      "Workflow automation",
    ],
    idealFor: [
      "Sales teams outgrowing spreadsheets or cluttered tools",
      "Businesses with unique quoting or onboarding stages",
      "Founders wanting clear pipeline visibility at a glance",
    ],
    outcomes: [
      "Single source of truth for prospects and active clients",
      "Cleaner handoffs between marketing, sales, and delivery",
      "Dashboards tailored to the metrics your team tracks",
    ],
    ctaLabel: "Plan My CRM",
    accentStyle: "pipeline",
  },
  {
    slug: "erp-custom-systems",
    index: "10",
    category: "Engineering",
    title: "ERP Development",
    shortTitle: "ERP & Business Systems",
    tagline: "Connected software built around the way your business actually operates.",
    description:
      "Connect your business operations with technology built around the way you actually work.",
    expandedIntro:
      "Off-the-shelf software works until your process becomes your advantage. We architect custom ERP modules, internal portals, inventory workflows, and executive dashboards that tie departments together without forcing your team to bend around rigid tools.",
    deliverables: [
      "Custom ERP systems",
      "Inventory management",
      "Employee management",
      "Finance dashboards",
      "Business reporting",
      "Operations management",
      "Internal business portals",
      "Custom software",
    ],
    idealFor: [
      "Operations-heavy companies juggling disconnected software",
      "Growing enterprises consolidating stock, HR, and finance data",
      "Founders building proprietary internal platforms",
    ],
    outcomes: [
      "Connected operational data with fewer manual reconciliations",
      "Role-based views tailored to leadership and staff",
      "Modular architecture ready to expand step by step",
    ],
    ctaLabel: "Discuss an ERP System",
    accentStyle: "matrix",
  },
  {
    slug: "cloud-devops",
    index: "11",
    category: "Engineering",
    title: "Cloud & DevOps",
    shortTitle: "Infrastructure & CI/CD",
    tagline: "Reliable deployments, automated pipelines, and calmer production systems.",
    description:
      "Keep applications fast, resilient, and effortless to ship with modern cloud architecture, CI/CD pipelines, monitoring, and security basics.",
    expandedIntro:
      "Great software loses trust if deployments break or servers buckle under traffic. We streamline cloud hosting, containerization, automated testing pipelines, backups, and observability so your team ships confidently with less firefighting.",
    deliverables: [
      "Cloud architecture & migrations",
      "CI/CD deployment pipelines",
      "Docker & container orchestration",
      "Uptime monitoring & logging",
      "Security hardening & backups",
      "Cost optimization audits",
    ],
    idealFor: [
      "Teams tired of risky manual production deployments",
      "Growing SaaS products preparing for higher traffic",
      "Businesses auditing cloud bills and backup resilience",
    ],
    outcomes: [
      "Repeatable, low-stress releases in minutes",
      "Faster incident visibility before customers notice",
      "Right-sized infrastructure avoiding wasteful cloud spend",
    ],
    ctaLabel: "Review My Infrastructure",
    accentStyle: "cloud",
  },

  // ─── GROWTH & BRAND ───
  {
    slug: "seo-geo-aeo",
    index: "12",
    category: "Growth & Brand",
    title: "SEO, GEO & AEO",
    shortTitle: "Search & Digital Growth",
    tagline: "Get found on Google, AI assistants, and direct-answer search.",
    description:
      "Get discovered where your customers search — traditional search engines, AI-powered search and answer engines.",
    expandedIntro:
      "Search is no longer just a list of ten blue links. Today, people discover businesses through Google results, AI summaries, voice assistants, and conversational answer engines. We structure your site and content so both people and machines clearly understand what you do.",
    plainEnglishNote: {
      heading: "Plain-English guide to modern search",
      items: [
        {
          term: "SEO (Search Engine Optimization)",
          explanation:
            "Helping your website appear clearly when customers search Google or Bing for your services, products, or location.",
        },
        {
          term: "GEO (Generative Engine Optimization)",
          explanation:
            "Organizing factual brand details, clear descriptions, and helpful pages so AI-powered search tools (like ChatGPT, Gemini, or Perplexity) can accurately understand and reference your business.",
        },
        {
          term: "AEO (Answer Engine Optimization)",
          explanation:
            "Writing direct, concise answers to real customer questions so search engines can surface your explanations in featured snippets, voice replies, and quick-answer panels.",
        },
      ],
    },
    deliverables: [
      "Technical SEO",
      "On-page SEO",
      "Off-page SEO",
      "Local SEO",
      "Generative Engine Optimization",
      "Answer Engine Optimization",
      "Content strategy",
      "Search visibility audits",
      "Website optimization",
    ],
    idealFor: [
      "Service businesses wanting steadier organic discovery",
      "Founders preparing content for AI-assisted search",
      "Teams fixing slow or poorly indexed existing websites",
    ],
    outcomes: [
      "Stronger technical foundations crawlers can trust",
      "Clearer question-and-answer content buyers actually read",
      "Transparent reporting without unrealistic ranking promises",
    ],
    ctaLabel: "Audit My Visibility",
    accentStyle: "signal",
  },
  {
    slug: "graphic-design-branding",
    index: "13",
    category: "Growth & Brand",
    title: "Graphic Design & Branding",
    shortTitle: "Brand Identity",
    tagline: "Visual systems that make businesses recognizable and trusted.",
    description:
      "Build a brand people recognize, remember and trust.",
    expandedIntro:
      "Good design does more than decorate a page—it signals credibility before anyone reads a single sentence. We craft cohesive visual identities, product interfaces, and campaign systems that stay sharp from a tiny browser tab to a pitch deck or storefront.",
    deliverables: [
      "Logo design",
      "Brand identity",
      "Social media creatives",
      "Marketing materials",
      "UI design",
      "Creative campaigns",
      "Brand guidelines",
      "Visual communication",
    ],
    idealFor: [
      "Startups shaping a memorable category presence",
      "Established companies refreshing an outdated look",
      "Marketing teams needing consistent design systems",
    ],
    outcomes: [
      "Consistent visual language across every touchpoint",
      "Reusable guidelines your team can scale independently",
      "Sharper differentiation in crowded markets",
    ],
    ctaLabel: "Shape My Brand",
    accentStyle: "prism",
  },
];

export const getServiceBySlug = (slug: string) =>
  servicesData.find((service) => service.slug === slug);

export const getServicesByCategory = (category: ServiceCategory) =>
  servicesData.filter((service) => service.category === category);
