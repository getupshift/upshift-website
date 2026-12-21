export type BlogCategory =
  | "All"
  | "AI & Automation"
  | "Engineering"
  | "Growth & Search"
  | "Data & Analytics"
  | "Cloud & DevOps";

export interface BlogPost {
  slug: string;
  index: string;
  category: Exclude<BlogCategory, "All">;
  publishedDate: string;
  readTime: string;
  title: string;
  excerpt: string;
  quickAnswer: string;
  featured?: boolean;
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
  takeaway: string;
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  "All",
  "AI & Automation",
  "Engineering",
  "Growth & Search",
  "Data & Analytics",
  "Cloud & DevOps",
];

export const blogPosts: BlogPost[] = [
  {
    slug: "how-ai-agents-help-growing-teams",
    index: "01",
    category: "AI & Automation",
    publishedDate: "2026-12-22",
    readTime: "6 min read",
    featured: true,
    title: "How Practical AI Agents Actually Help Growing Businesses",
    excerpt:
      "Moving past hype: where autonomous AI agents genuinely take repetitive multi-step tasks off your team’s plate—and how to keep humans in control.",
    quickAnswer:
      "Unlike basic FAQ chatbots, an AI agent can read approved company knowledge, qualify incoming inquiries, check calendars, draft structured summaries, and update CRM entries—escalating unusual or high-stakes requests straight to a real person.",
    sections: [
      {
        heading: "Chatbot vs. AI agent: the plain-English difference",
        paragraphs: [
          "A traditional chatbot follows a stiff decision tree—if a visitor types something slightly off-script, it hits a dead end and says 'sorry, I didn't understand.'",
          "An AI agent pairs language understanding with approved actions. It can ask clarifying questions, reference your actual service catalog, tag a lead accurately, and create a tidy task inside your CRM so your team starts every conversation with full context.",
        ],
      },
      {
        heading: "Four high-trust workflows worth deploying first",
        paragraphs: [
          "The most reliable early agent deployments share one trait: clear inputs, bounded permissions, and easy human oversight.",
        ],
        bullets: [
          "Inbound inquiry intake & qualification across website forms and WhatsApp.",
          "First-line customer support answering policy, status, or booking questions from approved docs.",
          "Internal operations assistants that summarize meetings and prepare follow-up checklists.",
          "Document triage sorting invoices, applications, or vendor PDFs into structured rows.",
        ],
      },
      {
        heading: "Guardrails matter more than clever prompts",
        paragraphs: [
          "Every production agent we build has strict scope limits: it never invents pricing, never promises unverified timelines, logs every action, and hands off calmly whenever a customer asks to speak with your team.",
        ],
      },
    ],
    takeaway:
      "Start with one clear operational bottleneck, give the agent narrow tools and approved knowledge, and expand only after real-world reliability is proven.",
  },
  {
    slug: "saas-mvp-roadmap-for-founders",
    index: "02",
    category: "Engineering",
    publishedDate: "2026-12-20",
    readTime: "5 min read",
    title: "Building a SaaS MVP Without Over-Engineering Day One",
    excerpt:
      "The exact architecture pieces worth getting right early—auth, billing, multi-tenant data, and clean UI—and what can wait until traction arrives.",
    quickAnswer:
      "Invest early in clean data modeling, secure authentication, tenant isolation, and one frictionless core workflow. Delay complex microservices, custom analytics warehouses, and speculative enterprise toggles until paying customers actually ask for them.",
    sections: [
      {
        heading: "Solve one sharp workflow brilliantly",
        paragraphs: [
          "Early SaaS products rarely fail because they lacked forty settings pages. They stall when the single core job the user hired the software to do feels slow, confusing, or incomplete.",
        ],
      },
      {
        heading: "Non-negotiable technical foundations",
        paragraphs: ["Even a lean MVP benefits from clean engineering choices that prevent painful rewrites:"],
        bullets: [
          "Relational PostgreSQL schema with explicit workspace/tenant scoping from line one.",
          "Standard authentication and role-based access control instead of homegrown login code.",
          "Simple CI/CD deployment pipeline with staging previews and automated backups.",
          "Crisp, responsive UI components that make the product immediately feel trustworthy.",
        ],
      },
    ],
    takeaway:
      "A small, well-architected SaaS launch beats an ambitious half-finished platform every time—ship the core cleanly and let real customer feedback guide version two.",
  },
  {
    slug: "seo-geo-aeo-checklist-2026",
    index: "03",
    category: "Growth & Search",
    publishedDate: "2026-12-18",
    readTime: "5 min read",
    title: "The Plain-English Search Checklist: SEO, GEO & AEO",
    excerpt:
      "A practical publishing checklist to help your website rank cleanly on traditional search engines while staying clear for AI answer tools.",
    quickAnswer:
      "Publish factually clear pages with semantic headings, fast mobile loading, clean XML sitemaps, structured Organization/Service/FAQ schema, and concise direct-answer paragraphs right beneath question-based headings.",
    sections: [
      {
        heading: "Write for clarity first, algorithms second",
        paragraphs: [
          "Both Google and modern AI assistants reward pages that answer real customer questions directly without filler paragraphs or vague buzzwords.",
        ],
      },
      {
        heading: "Five checks to run on every key page",
        paragraphs: ["Use this repeatable checklist before shipping new landing pages or guides:"],
        bullets: [
          "One specific H1 describing who the page helps and what problem it solves.",
          "A short 2–3 sentence direct answer near the top for quick-answer extraction.",
          "Valid canonical URL, meta description, Open Graph card, and XML sitemap entry.",
          "Clean internal links connecting services, case studies, FAQs, and related guides.",
          "Honest statements only—never fake reviews, unverifiable claims, or guaranteed rankings.",
        ],
      },
    ],
    takeaway:
      "SEO, GEO, and AEO are not separate tricks—they are all reinforced by fast, structured, genuinely helpful communication.",
  },
  {
    slug: "turning-scattered-data-into-dashboards",
    index: "04",
    category: "Data & Analytics",
    publishedDate: "2026-12-15",
    readTime: "4 min read",
    title: "From Messy Spreadsheets to One Clear Business Dashboard",
    excerpt:
      "How small and mid-sized teams escape Monday-morning spreadsheet assembly by unifying sales, operations, and marketing metrics cleanly.",
    quickAnswer:
      "Start by choosing 5–8 metrics your team actually uses to make weekly decisions, automate data pulls from your source tools into one structured database, and design a focused dashboard everyone reads the exact same way.",
    sections: [
      {
        heading: "Why teams stop trusting their own reports",
        paragraphs: [
          "When marketing counts leads one way, sales tracks deals inside a separate sheet, and finance reconciles invoices at month-end, meetings turn into debates over whose spreadsheet is right.",
        ],
      },
      {
        heading: "A calm three-step upgrade path",
        paragraphs: ["You rarely need an expensive enterprise warehouse overnight:"],
        bullets: [
          "Audit your core metrics and agree on one plain-English definition for each.",
          "Automate scheduled syncs from your CRM, website, billing, and ad tools.",
          "Build role-specific views—executive overview vs. daily operational queue.",
        ],
      },
    ],
    takeaway:
      "A great dashboard removes clutter instead of adding charts—clarity beats volume every single time.",
  },
  {
    slug: "mobile-app-vs-web-app-guide",
    index: "05",
    category: "Engineering",
    publishedDate: "2026-12-12",
    readTime: "4 min read",
    title: "Mobile App or Responsive Web App? Choosing Right the First Time",
    excerpt:
      "An honest breakdown of when a fast web app wins on reach and cost—and when native/cross-platform mobile truly earns the investment.",
    quickAnswer:
      "Choose a responsive web app first when users discover you through search or links and need instant zero-install access. Build a dedicated iOS/Android mobile app when push notifications, camera/GPS access, offline work, or daily repeat habits are central to value.",
    sections: [
      {
        heading: "Start with how customers return",
        paragraphs: [
          "Asking first-time visitors to download a 60MB app just to view services or place one booking adds huge friction. A lightning-fast web app meets them in one tap inside any browser.",
        ],
      },
      {
        heading: "When a dedicated mobile app shines",
        paragraphs: ["Mobile apps pay off quickly when your workflow needs:"],
        bullets: [
          "Frequent repeat sessions where a home-screen icon keeps your brand close.",
          "Timely push notifications (orders, shifts, approvals, reminders).",
          "Hardware features like barcode scanning, camera uploads, or GPS tracking.",
          "Offline-tolerant use for field teams working on spotty connections.",
        ],
      },
    ],
    takeaway:
      "Design one shared backend API early so you can launch lean on web and add iOS/Android apps seamlessly whenever user habits justify it.",
  },
  {
    slug: "cloud-and-devops-basics-for-founders",
    index: "06",
    category: "Cloud & DevOps",
    publishedDate: "2026-12-09",
    readTime: "4 min read",
    title: "Cloud & DevOps Basics Every Non-Technical Founder Should Know",
    excerpt:
      "Understanding deployments, automated backups, monitoring, and right-sized cloud costs without needing to become a systems engineer.",
    quickAnswer:
      "Healthy software infrastructure rests on four simple habits: automated zero-downtime deployments, tested regular backups, instant uptime/error alerts, and basic access security (least privilege and environment secrets).",
    sections: [
      {
        heading: "Infrastructure should feel boring",
        paragraphs: [
          "You should never have to cross your fingers every time your developer pushes a small text update or worry whether your database had a working backup last night.",
        ],
      },
      {
        heading: "Four questions to ask about your stack",
        paragraphs: ["Even without reading code, these questions keep technical risk low:"],
        bullets: [
          "Can we deploy updates safely with one click—and roll back in seconds if needed?",
          "Are database backups automated AND periodically tested for real recovery?",
          "Do we get alerted automatically when the site or an API slows down or errors?",
          "Are API keys and credentials stored securely outside source code?",
        ],
      },
    ],
    takeaway:
      "Modern DevOps isn't just for giant enterprises—simple automation gives lean teams calm, predictable reliability from day one.",
  },
];

export const getBlogPostBySlug = (slug: string) =>
  blogPosts.find((post) => post.slug === slug);
