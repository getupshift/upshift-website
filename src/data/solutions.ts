export interface SolutionStage {
  id: string;
  index: string;
  audience: string;
  headline: string;
  challenge: string;
  approach: string;
  recommendedServices: string[];
  outcomeFocus: string;
}

export const solutionsData: SolutionStage[] = [
  {
    id: "startups",
    index: "01",
    audience: "Startups & Founders",
    headline: "Launch like a company that plans to stay.",
    challenge:
      "Early-stage teams need credible branding, a crisp website, and clean lead capture—fast, without locking themselves into fragile templates.",
    approach:
      "We pair focused visual identity with a conversion-ready Next.js site, search fundamentals, and lightweight CRM or intake automation so your first impression matches your ambition.",
    recommendedServices: ["Graphic Design & Branding", "Web Development", "SEO, GEO & AEO"],
    outcomeFocus: "Credible market entry and fast iteration.",
  },
  {
    id: "smbs",
    index: "02",
    audience: "Small & Medium Businesses",
    headline: "Replace patchwork tools with steady clarity.",
    challenge:
      "Many established SMBs still rely on outdated sites, manual follow-up messages, and scattered spreadsheets that slow down daily service.",
    approach:
      "We upgrade the storefront customers see first, tighten local and AI search visibility, and introduce practical automations that protect every inbound inquiry.",
    recommendedServices: ["Web Development", "Local SEO & AEO", "AI Automation"],
    outcomeFocus: "Easier operations and clearer customer journeys.",
  },
  {
    id: "ecommerce",
    index: "03",
    audience: "E-Commerce Brands",
    headline: "Turn browsing speed into smoother checkout.",
    challenge:
      "Cluttered templates, slow product pages, and disconnected post-order support cost e-commerce brands attention and repeat loyalty.",
    approach:
      "We craft elevated storefront UI, streamline mobile discovery, optimize structured product metadata for search engines, and automate routine order updates.",
    recommendedServices: ["Web Development", "Graphic Design & Branding", "AI Automation"],
    outcomeFocus: "Fast mobile shopping and cohesive brand trust.",
  },
  {
    id: "growing-companies",
    index: "04",
    audience: "Growing Teams",
    headline: "Connect sales, delivery, and reporting.",
    challenge:
      "Growth exposes friction—leads slip through inboxes, teams repeat manual data entry, and leadership lacks one clean operational view.",
    approach:
      "We build custom CRM pipelines, connect SaaS tools through reliable APIs, and design clear executive dashboards around how your team already sells and ships.",
    recommendedServices: ["CRM Development", "AI Automation", "Web Development"],
    outcomeFocus: "Organized pipelines and less operational drag.",
  },
  {
    id: "enterprises",
    index: "05",
    audience: "Established Enterprises",
    headline: "Modernize legacy workflows without disrupting work.",
    challenge:
      "Large organizations often need specialized internal portals, ERP integrations, or phased digital transformations that rigid off-the-shelf suites cannot fit.",
    approach:
      "We architect modular custom systems—inventory, employee portals, finance visibility, and AI-assisted document handling—built in clean, auditable phases.",
    recommendedServices: [
      "ERP & Custom Business Systems",
      "AI Automation",
      "CRM Development",
    ],
    outcomeFocus: "Scalable infrastructure with human-centered adoption.",
  },
];
