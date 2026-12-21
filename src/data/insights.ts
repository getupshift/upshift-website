export interface InsightArticle {
  slug: string;
  index: string;
  category: string;
  readTime: string;
  publishedDate: string;
  title: string;
  excerpt: string;
  quickAnswer: string;
  sections: Array<{
    heading: string;
    body: string[];
    bullets?: string[];
  }>;
  takeaway: string;
}

export const insightsArticles: InsightArticle[] = [
  {
    slug: "seo-geo-aeo-plain-english-guide",
    index: "01",
    category: "Search Visibility",
    readTime: "5 min read",
    publishedDate: "2026-12-22",
    title: "SEO, GEO & AEO Explained in Plain English",
    excerpt:
      "How traditional search engines, AI assistants, and quick-answer panels read your website—and what businesses should focus on first.",
    quickAnswer:
      "SEO helps search engines index and rank your pages. GEO makes factual brand and service information easy for AI search tools to understand and reference. AEO structures concise, direct answers to common customer questions so search platforms can feature them clearly.",
    sections: [
      {
        heading: "Why search visibility feels different now",
        body: [
          "For years, search optimization meant picking keywords, fixing page speed, and hoping a customer clicked one of ten links on a results page. Those fundamentals still matter—but the way people ask questions has shifted.",
          "Buyers now compare services inside AI summaries, ask follow-up questions in conversational chat interfaces, and expect straightforward explanations right away. Websites built around vague buzzwords are harder for both people and automated systems to interpret.",
        ],
      },
      {
        heading: "Breaking down the three layers",
        body: [
          "Instead of treating SEO, GEO, and AEO as three unrelated buzzwords, think of them as three ways of answering customer intent clearly:",
        ],
        bullets: [
          "SEO (Search Engine Optimization): Clean URLs, fast mobile performance, descriptive titles, semantic headings, internal linking, and crawlable XML sitemaps.",
          "GEO (Generative Engine Optimization): Consistent company descriptions, unambiguous service definitions, factual copy without hype, and structured data describing your organization and offerings.",
          "AEO (Answer Engine Optimization): Question-based headings, concise direct-answer paragraphs, practical FAQs, and plain-English glossaries for technical topics.",
        ],
      },
      {
        heading: "What no honest agency should promise",
        body: [
          "No one controls third-party search algorithms or AI model ranking behavior. Any promise of 'guaranteed #1 rankings' or 'guaranteed AI citations' should be treated cautiously. What you can control is clarity, technical soundness, helpful content, and steady iteration.",
        ],
      },
    ],
    takeaway:
      "Start with a technically sound, clearly written site that answers real buyer questions without jargon. Strong fundamentals serve traditional search and AI discovery equally well.",
  },
  {
    slug: "practical-ai-automation-for-growing-teams",
    index: "02",
    category: "AI Automation",
    readTime: "4 min read",
    publishedDate: "2026-12-22",
    title: "Where AI Automation Actually Saves Time (And Where It Shouldn’t)",
    excerpt:
      "A grounded framework for choosing reliable workflow automations instead of chasing flashy demos that create more cleanup.",
    quickAnswer:
      "The best early automations remove repetitive administrative work—lead routing, intake tagging, follow-up reminders, and routine document sorting—while keeping humans responsible for nuanced judgment, pricing, and sensitive customer conversations.",
    sections: [
      {
        heading: "Start with friction, not technology",
        body: [
          "Many automation projects stall because teams start by asking 'where can we put AI?' instead of 'where do we lose hours every week doing the exact same step twice?'",
          "When you map a simple inquiry-to-delivery process on one page, the clearest wins usually jump straight off the board.",
        ],
      },
      {
        heading: "High-trust starting workflows",
        body: ["These patterns tend to deliver calm, maintainable value right away:"],
        bullets: [
          "Structured contact intake that validates fields, routes inquiries by service type, and logs clean records into your CRM.",
          "Drafting routine internal summaries from meeting notes or forms for a team member to review before sending.",
          "Automated status notifications and reminder tasks so warm leads never go quiet inside a busy inbox.",
          "Document extraction and sorting for standardized invoices, applications, or onboarding checklists.",
        ],
      },
      {
        heading: "Keep humans in the loop",
        body: [
          "Automations should have clear boundaries, error alerts, and easy manual overrides. When a customer asks an unusual question or a negotiation requires empathy, technology should route the right context to a real person—not guess on their behalf.",
        ],
      },
    ],
    takeaway:
      "Automate repeatable steps first, log everything cleanly, and keep people at the center of decisions that affect trust.",
  },
  {
    slug: "custom-crm-vs-off-the-shelf-software",
    index: "03",
    category: "Business Systems",
    readTime: "5 min read",
    publishedDate: "2026-12-22",
    title: "Custom CRM or Off-the-Shelf? How to Decide Without Overbuilding",
    excerpt:
      "Honest criteria for knowing when a ready-made SaaS tool is plenty—and when tailored software genuinely pays off.",
    quickAnswer:
      "Use off-the-shelf software when your sales and customer process closely matches standard pipelines. Consider a custom CRM when rigid workflows, disconnected operational data, manual workarounds, or per-seat pricing make everyday work harder than necessary.",
    sections: [
      {
        heading: "When ready-made tools are the smarter move",
        body: [
          "If your team is small, follows a standard lead-to-proposal-to-won flow, and mostly needs tidy contact tracking and email reminders, configuring an established CRM plus smart integrations is usually faster and more economical than writing software from scratch.",
        ],
      },
      {
        heading: "Signs a custom platform makes sense",
        body: ["Custom CRM or internal portal development becomes compelling when:"],
        bullets: [
          "Your team maintains separate spreadsheets beside your CRM because required fields or workflows do not fit.",
          "Quotes, approvals, inventory checks, or delivery milestones depend on live data across multiple departments.",
          "You want a clean, focused interface tailored to the handful of screens staff actually use every day.",
          "Data ownership, custom permissions, or specialized reporting rules are essential to operations.",
        ],
      },
      {
        heading: "Build modularly, not all at once",
        body: [
          "The safest path to custom business software is phasing. Start with core customer records and the primary workflow bottleneck, put it in front of real users early, and expand reporting or ERP modules once the core runs smoothly.",
        ],
      },
    ],
    takeaway:
      "Never build custom software for pride—build it when fitting your real process into generic tools costs more time and clarity than owning the right system.",
  },
  {
    slug: "what-makes-a-website-convert-without-gimmicks",
    index: "04",
    category: "Web & Brand",
    readTime: "4 min read",
    publishedDate: "2026-12-22",
    title: "Designing Websites That Convert Without Looking Loud",
    excerpt:
      "Why calm hierarchy, fast loading, plain language, and honest proof consistently outperform countdown timers and pop-up overload.",
    quickAnswer:
      "High-converting modern websites answer three visitor questions within seconds: what do you do, who is it for, and what is the easiest next step? Strong visual craft earns attention, while speed, clarity, and low-friction forms turn interest into real inquiries.",
    sections: [
      {
        heading: "Clarity is a luxury signal",
        body: [
          "Serious buyers—whether Gen Z founders or established enterprise leaders—can sense when a website is trying too hard to disguise a weak offer. Restraint, generous spacing, direct headlines, and consistent typography communicate confidence immediately.",
        ],
      },
      {
        heading: "Five essentials on every conversion page",
        body: ["Before adding fancy scroll effects or interactive layers, make sure these fundamentals stand strong:"],
        bullets: [
          "A specific headline explaining the outcome in plain English rather than vague slogans.",
          "Scannable service descriptions focused on real business problems solved.",
          "Honest credibility—real projects, clearly labeled concept work, and zero fake urgency.",
          "Fast mobile usability with thumb-friendly navigation and zero layout shift.",
          "A short, approachable inquiry form with clear validation and privacy reassurance.",
        ],
      },
    ],
    takeaway:
      "Motion and visual ambition should elevate a clear message—never compete with it. When visitors understand you effortlessly, starting a conversation feels easy.",
  },
];

export const getInsightBySlug = (slug: string) =>
  insightsArticles.find((article) => article.slug === slug);
