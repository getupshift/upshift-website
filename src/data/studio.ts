export interface StudioServiceItem {
  slug:
    | "website-development"
    | "landing-pages"
    | "ui-ux-design"
    | "business-websites"
    | "website-redesign";
  index: string;
  title: string;
  shortTitle: string;
  href: string;
  eyebrow: string;
  summary: string;
  heroHeadline: string;
  heroDescription: string;
  overview: string;
  mockupLabel: string;
  mockupImage: string;
  mockupImageAlt: string;
  deliverables: string[];
  benefits: string[];
  process: Array<{ step: string; title: string; description: string }>;
  faqs: Array<{ question: string; answer: string }>;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
}

export const studioServices: StudioServiceItem[] = [
  {
    slug: "website-development",
    index: "01",
    title: "Website Development",
    shortTitle: "Website Development",
    href: "/studio/website-development",
    eyebrow: "UPSHIFT Studio · Website Development",
    summary:
      "Custom websites built around your business goals, customers and brand identity.",
    heroHeadline: "Custom Websites Engineered for Speed & Clarity.",
    heroDescription:
      "We design and develop fast, responsive, search-ready websites tailored to how your business communicates, sells, and earns trust online.",
    overview:
      "Templates lock you into rigid layouts and bloated plugins. Our custom websites are built cleanly with modern React and Next.js architecture, semantic markup, accessible interactions, and straightforward inquiry flows so your digital presence performs as well as it looks.",
    mockupLabel: "Custom Web Architecture",
    mockupImage: "/images/work/atelier-web.jpg",
    mockupImageAlt: "Editorial dark-mode browser layout showcasing custom website engineering.",
    deliverables: [
      "Custom responsive frontend and layout architecture",
      "Content structure & CMS integration where needed",
      "Technical SEO baseline, metadata & XML sitemap",
      "Accessible navigation, forms & keyboard support",
      "Performance tuning & image optimization (AVIF/WebP)",
      "Deployment setup and concise handoff documentation",
    ],
    benefits: [
      "Fast page loads across mobile and desktop connections",
      "Clear user journeys that turn visitors into genuine enquiries",
      "Clean, maintainable codebase that grows with your business",
      "Consistent visual identity instead of generic template layouts",
    ],
    process: [
      { step: "01", title: "Discovery & Structure", description: "Align on business goals, target buyers, key pages, and conversion paths." },
      { step: "02", title: "Design & Prototype", description: "Craft typography, layout grids, and interactive states for desktop and mobile." },
      { step: "03", title: "Build & Integrate", description: "Develop clean code, connect forms/CMS, and wire structured SEO metadata." },
      { step: "04", title: "QA & Launch", description: "Test responsiveness, accessibility, speed, and live delivery before launch." },
    ],
    faqs: [
      {
        question: "What technology do you use for custom websites?",
        answer:
          "Most custom builds use Next.js, React, TypeScript, and Tailwind CSS for speed, SEO readiness, and long-term maintainability. We also support Shopify, Webflow, or WordPress when those fit your team better.",
      },
      {
        question: "Will I be able to update content after launch?",
        answer:
          "Yes. When ongoing content edits are important, we connect a clean CMS or your existing admin panel so your team can update pages, portfolio items, or articles safely.",
      },
      {
        question: "Are websites built mobile-first?",
        answer:
          "Every layout is designed and tested across phones, tablets, laptops, and wide desktop screens—not simply shrunk down from a desktop mockup.",
      },
    ],
    seoTitle: "Website Development — UPSHIFT Studio",
    seoDescription:
      "Custom website development by UPSHIFT Studio. Fast, responsive, SEO-ready websites built around your business goals and brand identity.",
    keywords: ["website development", "custom web development", "UPSHIFT Studio", "Next.js websites"],
  },
  {
    slug: "landing-pages",
    index: "02",
    title: "Landing Page Development",
    shortTitle: "Landing Pages",
    href: "/studio/landing-pages",
    eyebrow: "UPSHIFT Studio · Landing Pages",
    summary:
      "Conversion-focused landing pages designed to turn visitors into meaningful enquiries.",
    heroHeadline: "Focused Landing Pages Built to Convert Attention.",
    heroDescription:
      "Purpose-built campaign, launch, and service pages with sharp hierarchy, clear proof placement, and friction-free enquiry forms.",
    overview:
      "When visitors arrive from ads, referrals, or search, sending them to a cluttered homepage wastes attention. We build crisp single-purpose landing pages engineered around one clear message, scannable sections, and a direct next step.",
    mockupLabel: "Campaign & Launch Pages",
    mockupImage: "/images/work/velora-commerce.jpg",
    mockupImageAlt: "Focused dark product showcase interface representing high-clarity landing pages.",
    deliverables: [
      "Message hierarchy and section flow wireframe",
      "High-contrast responsive UI design",
      "Fast-loading mobile-first implementation",
      "Validated enquiry form connected to your CRM or email",
      "Open Graph sharing previews & page metadata",
      "Clean event-ready structure for future analytics",
    ],
    benefits: [
      "Immediate message clarity above the fold",
      "Fewer distractions between reading and enquiring",
      "Strong mobile thumb-zone usability for paid traffic",
      "Reusable section patterns for future campaigns",
    ],
    process: [
      { step: "01", title: "Offer & Audience Framing", description: "Clarify the core offer, buyer objections, and single primary action." },
      { step: "02", title: "Editorial Layout Design", description: "Design scannable hero, proof, FAQ, and form sections without clutter." },
      { step: "03", title: "Development & Form Wiring", description: "Build lightweight code and test validation, spam protection, and delivery." },
      { step: "04", title: "Launch & Review", description: "Verify mobile rendering, load speed, and social preview cards." },
    ],
    faqs: [
      {
        question: "How is a landing page different from a full website?",
        answer:
          "A full website introduces your entire business across multiple pages. A landing page strips out extra navigation distractions to guide a specific audience toward one clear action—like booking a call or requesting a quote.",
      },
      {
        question: "Do you write conversion-focused copy structure?",
        answer:
          "Yes. We structure headings, value points, FAQs, and calls to action with you so everything reads clearly in plain English and avoids vague filler.",
      },
    ],
    seoTitle: "Landing Page Development — UPSHIFT Studio",
    seoDescription:
      "Conversion-focused landing pages designed and developed by UPSHIFT Studio to turn campaign and search visitors into meaningful enquiries.",
    keywords: ["landing page development", "conversion landing pages", "UPSHIFT Studio"],
  },
  {
    slug: "ui-ux-design",
    index: "03",
    title: "UI/UX Design",
    shortTitle: "UI/UX Design",
    href: "/studio/ui-ux-design",
    eyebrow: "UPSHIFT Studio · UI/UX Design",
    summary:
      "Thoughtful digital experiences designed to make products and websites intuitive.",
    heroHeadline: "Interfaces That Feel Effortless to Understand.",
    heroDescription:
      "From information architecture and user flows to polished design systems, we craft digital interfaces that earn confidence on first interaction.",
    overview:
      "Good UI/UX is never just decoration. It removes hesitation, guides attention naturally, and ensures both first-time visitors and daily software users can complete tasks without guesswork or visual fatigue.",
    mockupLabel: "Design Systems & Flows",
    mockupImage: "/images/work/meridian-brand.jpg",
    mockupImageAlt: "Tactile monochrome brand system and layout materials with subtle lime accent.",
    deliverables: [
      "User journeys and information architecture",
      "Low-fidelity wireframes for rapid alignment",
      "Responsive visual interface design",
      "Reusable component & design-token specifications",
      "Accessible contrast, typography & focus states",
      "Developer-ready specs and interactive prototypes",
    ],
    benefits: [
      "Lower user confusion across websites and web apps",
      "Consistent visual language across every screen",
      "Faster, cleaner engineering handoff with reusable tokens",
      "Stronger perceived credibility from the first scroll",
    ],
    process: [
      { step: "01", title: "Audit & User Goals", description: "Identify friction points, competing paths, and core tasks." },
      { step: "02", title: "Flows & Wireframes", description: "Map clear page structure and interaction logic before visual polish." },
      { step: "03", title: "Visual System & UI", description: "Apply typography, spacing, surfaces, and restrained motion." },
      { step: "04", title: "Review & Handoff", description: "Validate states, edge cases, and responsive breakpoints for build." },
    ],
    faqs: [
      {
        question: "Can you design interfaces for existing software products?",
        answer:
          "Yes. We regularly design dashboards, SaaS workflows, customer portals, and marketing redesigns while respecting your established brand identity.",
      },
      {
        question: "Do you handle both design and implementation?",
        answer:
          "Yes. Designing and building under one roof means typography, spacing, and micro-interactions survive intact from concept to production.",
      },
    ],
    seoTitle: "UI/UX Design — UPSHIFT Studio",
    seoDescription:
      "Thoughtful UI/UX design for websites, web apps, and digital products by UPSHIFT Studio. Clear flows, accessible design systems, and crisp visual craft.",
    keywords: ["UI/UX design", "product design", "design systems", "UPSHIFT Studio"],
  },
  {
    slug: "business-websites",
    index: "04",
    title: "Business Websites",
    shortTitle: "Business Websites",
    href: "/studio/business-websites",
    eyebrow: "UPSHIFT Studio · Business Websites",
    summary:
      "Professional websites that help businesses communicate their value and establish credibility.",
    heroHeadline: "Credible Digital Foundations for Growing Businesses.",
    heroDescription:
      "Clear multi-page websites built for service firms, agencies, clinics, consultants, and B2B companies that want to look trustworthy and win better enquiries.",
    overview:
      "Many prospective clients check your website before they ever reply to an email or take a call. We organize your services, proof, FAQs, and contact routes cleanly so decision-makers immediately understand who you help and how to get started.",
    mockupLabel: "Company Flagship Sites",
    mockupImage: "/images/work/northstar-crm.jpg",
    mockupImageAlt: "Structured dark-interface layout representing modern business websites.",
    deliverables: [
      "Structured home, about, service, work & contact pages",
      "Clear navigation built for non-technical buyers",
      "Responsive enquiry forms with CRM/email routing",
      "Service schema, Organization schema & SEO essentials",
      "Legal page templates (Privacy & Terms)",
      "Fast hosting-ready production build",
    ],
    benefits: [
      "Strong first impression with decision-makers",
      "Plain-English explanation of what you offer",
      "Reliable inquiry capture across desktop and mobile",
      "Clean foundation ready for future content & divisions",
    ],
    process: [
      { step: "01", title: "Positioning & Sitemap", description: "Organize services, pages, and trust elements clearly." },
      { step: "02", title: "Brand-Aligned Design", description: "Tailor typography, layout pacing, and visual assets to your identity." },
      { step: "03", title: "Development & Setup", description: "Build fast pages, connect forms, and configure metadata." },
      { step: "04", title: "Testing & Launch", description: "Verify links, devices, forms, and search crawlability." },
    ],
    faqs: [
      {
        question: "How many pages are included in a business website?",
        answer:
          "Scope adapts to your business—from a lean 4–5 page flagship site up to multi-division ecosystems with service pages, portfolios, articles, and product catalogs.",
      },
      {
        question: "Can we connect our website enquiries to our CRM?",
        answer:
          "Yes. Through UPSHIFT Automate, we can route website enquiries directly into your CRM, email notifications, or internal admin dashboard.",
      },
    ],
    seoTitle: "Business Websites — UPSHIFT Studio",
    seoDescription:
      "Professional business websites built by UPSHIFT Studio to communicate your value clearly, establish credibility, and generate quality enquiries.",
    keywords: ["business websites", "corporate website design", "UPSHIFT Studio"],
  },
  {
    slug: "website-redesign",
    index: "05",
    title: "Website Redesign",
    shortTitle: "Website Redesign",
    href: "/studio/website-redesign",
    eyebrow: "UPSHIFT Studio · Website Redesign",
    summary:
      "Transform outdated websites into modern, responsive and engaging digital experiences.",
    heroHeadline: "Modernize What Already Works. Fix What Holds You Back.",
    heroDescription:
      "Upgrade aging visuals, slow mobile layouts, confusing navigation, and weak enquiry paths—without throwing away your search equity or hard-won content.",
    overview:
      "A smart redesign preserves what your business already gets right while removing the visual clutter, mobile friction, and technical debt dragging down trust and conversions. We map redirects carefully so existing links and URLs continue working seamlessly.",
    mockupLabel: "Modernization & Migration",
    mockupImage: "/images/work/foundry-erp.jpg",
    mockupImageAlt: "Refined dark architectural interface showcasing website redesign clarity.",
    deliverables: [
      "Audit of current pages, mobile UX & performance",
      "Updated visual system preserving core brand recognition",
      "Refactored responsive layouts and navigation hierarchy",
      "URL preservation & 301 redirect mapping",
      "Improved accessibility, metadata & semantic headings",
      "Pre-launch QA across devices and live routes",
    ],
    benefits: [
      "Stronger modern credibility without losing brand familiarity",
      "Much smoother mobile browsing and faster page response",
      "Preserved existing URLs and search-indexed content",
      "Clearer conversion paths across every key page",
    ],
    process: [
      { step: "01", title: "UX & Technical Audit", description: "Review what slows visitors down and which URLs must be preserved." },
      { step: "02", title: "Visual & Flow Refresh", description: "Elevate hierarchy, spacing, typography, and mobile layout." },
      { step: "03", title: "Rebuild & Redirects", description: "Implement clean code, migrate content, and configure redirects." },
      { step: "04", title: "QA & Smooth Cutover", description: "Verify routes, forms, SEO tags, and mobile performance." },
    ],
    faqs: [
      {
        question: "Will redesigning my website hurt existing search rankings?",
        answer:
          "We protect existing URLs wherever possible, configure clean redirects for any changed routes, and strengthen semantic structure, metadata, and mobile speed. Search algorithms still change independently, so no agency can guarantee exact rankings, but careful migration avoids common redesign pitfalls.",
      },
      {
        question: "Can you keep our existing brand colors and logo?",
        answer:
          "Absolutely. We extend your established brand identity intelligently rather than forcing an unnecessary rebrand.",
      },
    ],
    seoTitle: "Website Redesign — UPSHIFT Studio",
    seoDescription:
      "Transform outdated websites into fast, modern, responsive digital experiences while preserving existing brand identity and URLs.",
    keywords: ["website redesign", "site modernization", "UPSHIFT Studio"],
  },
];

export const studioProcess = [
  {
    step: "01",
    phase: "Discover",
    title: "Understand goals & users",
    description: "Clarify positioning, buyer expectations, and what the website must achieve.",
  },
  {
    step: "02",
    phase: "Structure",
    title: "Architecture & direction",
    description: "Map pages, flows, content hierarchy, and visual mood before writing production code.",
  },
  {
    step: "03",
    phase: "Design",
    title: "Interface & typography",
    description: "Craft responsive layouts, refined component states, and restrained motion.",
  },
  {
    step: "04",
    phase: "Build",
    title: "Clean engineering",
    description: "Develop fast, accessible, SEO-ready pages integrated with forms and CMS.",
  },
  {
    step: "05",
    phase: "Launch",
    title: "QA & handoff",
    description: "Verify mobile/desktop fidelity, links, metadata, and live form delivery.",
  },
] as const;

export const studioCapabilities = [
  { title: "Editorial & Brand Layouts", description: "Strong typographic hierarchy and intentional spacing over cookie-cutter blocks." },
  { title: "Responsive Engineering", description: "Tailored phone, tablet, laptop, and wide-screen layouts tested end to end." },
  { title: "Technical SEO & Schema", description: "Semantic headings, unique metadata, XML sitemaps, and structured JSON-LD." },
  { title: "Performance Discipline", description: "Optimized AVIF/WebP imagery, lean bundles, and smooth GPU-composited motion." },
  { title: "Accessible Interactions", description: "Keyboard navigation, semantic landmarks, clear focus rings, and readable contrast." },
  { title: "CMS & Admin Connected", description: "Direct publishing for portfolio items, services, and products without code changes." },
] as const;

export const studioTech = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Framer Motion",
  "GSAP",
  "Shopify",
  "Webflow",
  "WordPress",
  "Supabase",
  "Vercel",
  "Figma",
] as const;

export const studioFaqs = [
  {
    question: "How long does a typical Studio project take?",
    answer:
      "Focused landing pages typically take 1–2 weeks. Custom multi-page business websites generally range from 3–6 weeks depending on content readiness, custom integrations, and revision rounds.",
  },
  {
    question: "Do you work with existing brand guidelines?",
    answer:
      "Yes. We preserve and elevate your existing logo, colors, and typography—or help refine them if you are starting fresh.",
  },
  {
    question: "Are portfolio entries on this site real client work or concepts?",
    answer:
      "Every project card clearly carries its honest label: either Client Project (published from our admin panel) or Concept Study (demonstrating our visual and engineering standards).",
  },
  {
    question: "Can Studio projects connect with UPSHIFT Automate or AI later?",
    answer:
      "Yes. Because all three divisions share one engineering foundation, you can launch a high-performing website today and plug in lead automation or AI assistants whenever your team is ready.",
  },
];
