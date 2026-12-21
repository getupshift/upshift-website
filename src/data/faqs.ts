export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    id: "what-upshift-does",
    question: "What does UPSHIFT actually do?",
    answer:
      "UPSHIFT is a digital growth and technology agency that brings strategy, design, and engineering under one roof. We build high-performance websites, improve how customers discover you across traditional and AI search (SEO, GEO & AEO), craft cohesive brand identities, automate repetitive workflows with AI, and develop custom CRMs, ERPs, and internal business systems.",
  },
  {
    id: "technical-knowledge",
    question: "Do I need technical knowledge to work with you?",
    answer:
      "Not at all. Tell us what is slowing your business down or what you want to launch, and we will translate it into clear options in plain English—explaining tradeoffs, scope, and maintenance so you always feel confident about every decision.",
  },
  {
    id: "website-from-scratch",
    question: "Can you build a website from scratch?",
    answer:
      "Yes. Whether you need a focused landing page, a multi-page company flagship, an e-commerce store, or a custom web application, we handle everything from structure, messaging direction, and visual design through responsive development, accessibility basics, and launch optimization.",
  },
  {
    id: "seo-geo-aeo",
    question: "What is the difference between SEO, GEO and AEO?",
    answer:
      "SEO (Search Engine Optimization) helps your website appear in traditional search results like Google and Bing. GEO (Generative Engine Optimization) organizes clear, factual information about your brand and services so AI-powered search systems can accurately understand and reference you. AEO (Answer Engine Optimization) structures direct, helpful answers to real questions so search platforms can surface them in quick-answer boxes, featured snippets, and voice results. They work best together as one clear content foundation.",
  },
  {
    id: "automate-processes",
    question: "Can you automate my business processes?",
    answer:
      "Yes. We look for repetitive, rules-based tasks—like routing new inquiries, following up on leads, updating spreadsheets or CRM records, sorting routine documents, or answering common support questions—and connect them with reliable workflows and AI assistants while keeping human review where judgment matters.",
  },
  {
    id: "custom-crm-erp",
    question: "Can you build a custom CRM or ERP?",
    answer:
      "We can. First, we check whether an off-the-shelf tool or lighter integration already solves your problem cost-effectively. When your process genuinely needs tailored pipelines, inventory flows, employee portals, approvals, or unified reporting, we design and build modular custom systems around how your team actually works.",
  },
  {
    id: "work-with-startups",
    question: "Do you work with startups?",
    answer:
      "Absolutely. We love partnering with founders and early-stage teams as well as established SMBs, e-commerce brands, and enterprises. We keep foundations lean and scalable so what you launch today can grow cleanly alongside the business.",
  },
  {
    id: "single-service",
    question: "Can I hire you for just one service?",
    answer:
      "Yes. You do not need to book a full transformation package on day one. Many teams start with a single focused project—such as a website redesign, brand identity, search visibility audit, or targeted workflow automation—and expand only when it makes sense.",
  },
  {
    id: "project-process",
    question: "How does the project process work?",
    answer:
      "Every engagement follows five straightforward stages: Discover (understand goals and constraints), Strategize (define the right plan and architecture), Build (design, develop, and share regular progress), Launch (test, optimize, and go live cleanly), and Grow (monitor, refine, and support future improvements).",
  },
  {
    id: "get-started",
    question: "How do I get started?",
    answer:
      "Use the Start a Project button or visit the contact page to share a brief summary of what you are trying to build or improve. You do not need a polished specification document—a few plain sentences about your business and goals are enough to start a clear conversation.",
  },
];
