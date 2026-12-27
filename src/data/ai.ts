export type AiDemoMode = "chat" | "appointment" | "voice";

export interface AiServiceItem {
  slug:
    | "voice-receptionist"
    | "whatsapp-agents"
    | "customer-support"
    | "appointment-assistants";
  index: string;
  title: string;
  shortTitle: string;
  href: string;
  eyebrow: string;
  summary: string;
  heroHeadline: string;
  heroDescription: string;
  problem: string;
  solution: string;
  capabilities: string[];
  howItWorks: Array<{ step: string; title: string; description: string }>;
  useCases: string[];
  demoMode: AiDemoMode;
  usageNote: string;
  faqs: Array<{ question: string; answer: string }>;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
}

export const aiServices: AiServiceItem[] = [
  {
    slug: "voice-receptionist",
    index: "01",
    title: "AI Voice Receptionist",
    shortTitle: "Voice Receptionist",
    href: "/ai/voice-receptionist",
    eyebrow: "UPSHIFT AI · Voice Receptionist",
    summary:
      "An AI-powered receptionist concept designed to handle customer conversations and assist with routine enquiries.",
    heroHeadline: "A Calm First Voice for Incoming Customer Enquiries.",
    heroDescription:
      "Explore how AI voice receptionist workflows greet callers, gather structured intake details, answer routine FAQs, and hand urgent requests to your team.",
    problem:
      "Missed calls during busy hours or after closing lead to lost enquiries, frustrated callers, and staff spending hours returning basic voicemail questions.",
    solution:
      "An AI receptionist workflow guides callers through approved greeting scripts, collects structured intent and contact details, and produces concise summaries for your team.",
    capabilities: [
      "Configurable greeting scripts and business-hours messaging",
      "Structured capture of caller name, reason, and preferred callback",
      "Routine FAQ responses grounded in approved company notes",
      "Clear escalation and transfer triggers for urgent requests",
      "Concise call summary logged for front-desk follow-up",
    ],
    howItWorks: [
      { step: "01", title: "Define greeting & scope", description: "Approve exact tone, hours, FAQs, and when to escalate to staff." },
      { step: "02", title: "Connect telephony provider", description: "Pair with a supported SIP/voice provider account during deployment." },
      { step: "03", title: "Capture structured intake", description: "Log caller intent, contact details, and urgency consistently." },
      { step: "04", title: "Deliver summary & handoff", description: "Send clean notes to your team or booking queue for follow-up." },
    ],
    useCases: [
      "Clinics & wellness centers handling repeat hour/location calls",
      "Home-service teams capturing after-hours job requests",
      "Agencies & consultancies triaging incoming discovery calls",
    ],
    demoMode: "voice",
    usageNote:
      "Production voice receptionists require paid third-party telephony/SIP services and speech/LLM API usage billed per minute or token. The browser preview below is a simulation—not connected to a live phone network.",
    faqs: [
      {
        question: "Is the interactive preview connected to a live phone line?",
        answer:
          "No. The interactive demo on this site is a simulated browser preview illustrating call flow and summary capture. Live telephone deployments require provisioning a third-party telephony provider and testing in your environment.",
      },
      {
        question: "What ongoing costs apply in production?",
        answer:
          "Voice deployments typically incur third-party phone number/minute charges plus speech-to-text, text-to-speech, and AI model API usage fees directly from those providers.",
      },
    ],
    seoTitle: "AI Voice Receptionist — UPSHIFT AI",
    seoDescription:
      "Explore AI Voice Receptionist workflows by UPSHIFT AI for routine enquiry handling, structured caller intake, and front-desk handoff summaries.",
    keywords: ["AI voice receptionist", "virtual receptionist AI", "UPSHIFT AI"],
  },
  {
    slug: "whatsapp-agents",
    index: "02",
    title: "WhatsApp AI Agents",
    shortTitle: "WhatsApp AI",
    href: "/ai/whatsapp-agents",
    eyebrow: "UPSHIFT AI · WhatsApp AI Agents",
    summary:
      "Intelligent messaging assistants designed to respond to enquiries and help businesses manage customer conversations.",
    heroHeadline: "Smarter Customer Conversations on WhatsApp.",
    heroDescription:
      "Help prospects and customers get clear, approved answers on WhatsApp while capturing structured details for your sales or support team.",
    problem:
      "Customers expect prompt WhatsApp replies, yet manual threads pile up quickly across personal phones with inconsistent answers and lost context.",
    solution:
      "Structured messaging assistants connected via official WhatsApp Business APIs reply with approved information, collect key intake fields, and escalate smoothly to human agents.",
    capabilities: [
      "Approved FAQ and service catalog responses",
      "Guided lead intake inside natural chat threads",
      "Business-hours vs. after-hours response rules",
      "Human agent takeover with thread context preserved",
      "Structured CRM syncing for qualified enquiries",
    ],
    howItWorks: [
      { step: "01", title: "Verify WhatsApp Business API", description: "Connect through an approved Meta WhatsApp Business provider account." },
      { step: "02", title: "Load approved answers", description: "Provide service details, policies, tone guidelines, and handoff rules." },
      { step: "03", title: "Test real edge cases", description: "Review sample threads internally before enabling live customer traffic." },
      { step: "04", title: "Monitor & hand off", description: "Step into sensitive or high-value chats anytime with full history." },
    ],
    useCases: [
      "Local service brands receiving high daily WhatsApp volume",
      "E-commerce order-status & policy question triage",
      "Real estate & studio consultation pre-qualification",
    ],
    demoMode: "chat",
    usageNote:
      "Live WhatsApp AI agents require an approved WhatsApp Business API account (Meta conversation fees apply) plus LLM API usage charges for AI-generated replies.",
    faqs: [
      {
        question: "Do I need a WhatsApp Business API account?",
        answer:
          "Yes. Automated AI agents must run through the official WhatsApp Business API (not unofficial scraping tools) to protect your business number and comply with Meta policies.",
      },
      {
        question: "Are Meta messaging charges included?",
        answer:
          "No. Meta conversation fees and AI API usage are billed transparently through your own provider accounts.",
      },
    ],
    seoTitle: "WhatsApp AI Agents — UPSHIFT AI",
    seoDescription:
      "Intelligent WhatsApp AI agents by UPSHIFT AI for responsive enquiry handling, structured qualification, and seamless human takeover.",
    keywords: ["WhatsApp AI agent", "WhatsApp business automation", "UPSHIFT AI"],
  },
  {
    slug: "customer-support",
    index: "03",
    title: "AI Customer Support",
    shortTitle: "AI Customer Support",
    href: "/ai/customer-support",
    eyebrow: "UPSHIFT AI · AI Customer Support",
    summary:
      "AI-powered support experiences that help customers find information and get assistance.",
    heroHeadline: "Helpful Support Responses Without Losing the Human Touch.",
    heroDescription:
      "Guide customers to accurate answers from your approved documentation while routing tricky, billing, or sensitive tickets straight to your team.",
    problem:
      "Support queues fill up with repeatable 'how-to' and policy questions, slowing down response times for customers with genuinely urgent or nuanced problems.",
    solution:
      "Knowledge-grounded support assistants deflect routine confusion clearly, cite the approved policy area, and summarize unresolved requests cleanly for human specialists.",
    capabilities: [
      "Responses grounded strictly in approved help docs & FAQs",
      "Clear 'I don't know — escalating' fallback behavior",
      "Concise issue summary generated before human handoff",
      "Tone and restricted-topic guardrails",
      "Consistent web widget and messaging channel experience",
    ],
    howItWorks: [
      { step: "01", title: "Organize support knowledge", description: "Gather up-to-date FAQs, onboarding steps, and policy guides." },
      { step: "02", title: "Set escalation boundaries", description: "Define billing, refund, legal, or urgent topics that always go to staff." },
      { step: "03", title: "Validate accuracy", description: "Test tricky questions internally to eliminate guesswork." },
      { step: "04", title: "Refine from transcripts", description: "Update approved docs whenever new customer questions emerge." },
    ],
    useCases: [
      "SaaS & digital product onboarding questions",
      "Service policy, hours, and documentation lookup",
      "First-line ticket triage and structured intake",
    ],
    demoMode: "chat",
    usageNote:
      "Production AI support assistants require LLM API usage (and optional vector/search hosting if indexing large document libraries), scoped transparently before build.",
    faqs: [
      {
        question: "What happens if a customer asks something outside our docs?",
        answer:
          "Guardrails instruct the assistant not to guess. It politely lets the customer know it's passing the question to a teammate and captures contact details for follow-up.",
      },
    ],
    seoTitle: "AI Customer Support — UPSHIFT AI",
    seoDescription:
      "Knowledge-grounded AI customer support experiences by UPSHIFT AI with strict guardrails and clean human escalation.",
    keywords: ["AI customer support", "support automation", "UPSHIFT AI"],
  },
  {
    slug: "appointment-assistants",
    index: "04",
    title: "AI Appointment Assistants",
    shortTitle: "Appointment Assistants",
    href: "/ai/appointment-assistants",
    eyebrow: "UPSHIFT AI · Appointment Assistants",
    summary:
      "Intelligent appointment assistance for handling booking requests and scheduling workflows.",
    heroHeadline: "Turn Back-and-Forth Scheduling Into Smooth Bookings.",
    heroDescription:
      "Help clients choose the right service, share quick intake context, and submit preferred appointment slots without endless phone or chat tag.",
    problem:
      "Coordinating schedules manually across phone calls, WhatsApp, and spreadsheets leads to double-bookings, missed after-hours requests, and slow confirmations.",
    solution:
      "Guided appointment assistants collect service type, preferred day/time, and intake notes—organizing structured booking requests ready for confirmation or calendar sync.",
    capabilities: [
      "Service-type selection with duration rules",
      "Preferred date & time-slot intake flow",
      "Pre-appointment notes and contact verification",
      "Reminder and rescheduling workflow blueprints",
      "Clean front-desk handoff view",
    ],
    howItWorks: [
      { step: "01", title: "Configure services & hours", description: "List bookable services, buffer windows, and operating hours." },
      { step: "02", title: "Set intake questions", description: "Capture only the essential details needed before the visit or call." },
      { step: "03", title: "Connect calendar or queue", description: "Route requests to your calendar tool or confirmation inbox." },
      { step: "04", title: "Confirm & remind", description: "Keep clients informed with clear confirmations and reschedule options." },
    ],
    useCases: [
      "Dental, health, and wellness clinics",
      "Beauty salons, fitness studios, and personal services",
      "Consultants, advisors, and discovery-call teams",
    ],
    demoMode: "appointment",
    usageNote:
      "Calendar syncing, SMS/WhatsApp reminders, and AI message handling rely on third-party provider accounts (e.g., Google Calendar, Meta WhatsApp Business API, or LLM APIs) configured per project.",
    faqs: [
      {
        question: "Does the browser preview actually book a real calendar slot?",
        answer:
          "No. The interactive appointment preview below is a browser simulation demonstrating the intake flow. Real calendar integrations are configured cleanly during implementation.",
      },
    ],
    seoTitle: "AI Appointment Assistants — UPSHIFT AI",
    seoDescription:
      "Streamline booking requests, intake details, and scheduling workflows with AI Appointment Assistants by UPSHIFT AI.",
    keywords: ["AI appointment assistant", "automated booking assistant", "UPSHIFT AI"],
  },
];

export const aiHowItWorks = [
  { step: "01", title: "Start with approved knowledge", description: "Assistants rely on your verified FAQs, policies, and service notes—never invented claims." },
  { step: "02", title: "Keep guardrails strict", description: "Explicit rules define tone, restricted topics, and when a real person takes over." },
  { step: "03", title: "Connect channels cleanly", description: "Scope web chat, WhatsApp Business API, calendar, or telephony providers transparently." },
  { step: "04", title: "Review real usage", description: "Monitor conversations, refine gaps in documentation, and stay in full control." },
] as const;

export const aiFaqs = [
  {
    question: "Are the interactive demos on this page live AI or telephone services?",
    answer:
      "No. Every interactive demo widget on this page is a simulated browser preview designed to help non-technical business owners understand how conversations, booking intake, and call summaries feel. Live deployments are configured separately for your business accounts.",
  },
  {
    question: "How do I know which UPSHIFT AI products are live vs. coming soon?",
    answer:
      "Every product card reads its real status directly from our backend database (Live, Beta, Prototype, In Development, or Coming Soon) so prototypes are never presented as production-ready.",
  },
  {
    question: "Are third-party API or messaging fees included?",
    answer:
      "No. External LLM APIs, Meta WhatsApp Business API conversations, and telephony/SIP voice minutes are billed directly by those third-party providers based on actual usage.",
  },
  {
    question: "Can we test a tailored assistant for our specific business?",
    answer:
      "Yes. Use the Request an AI Demo form below to share your use case and channels, and our team will reply with honest feasibility and setup guidance.",
  },
];
