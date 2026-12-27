export interface AutomateWorkflowStep {
  id: string;
  label: string;
  sublabel: string;
  detail: string;
  examplePayload: string;
}

export interface AutomateServiceItem {
  slug:
    | "ai-chatbots"
    | "lead-automation"
    | "customer-enquiry-automation"
    | "workflow-automation"
    | "crm-integrations";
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
  benefits: string[];
  useCases: string[];
  workflowSteps: AutomateWorkflowStep[];
  faqs: Array<{ question: string; answer: string }>;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
}

export const defaultAutomateWorkflow: AutomateWorkflowStep[] = [
  {
    id: "enquiry",
    label: "Website Enquiry",
    sublabel: "Form or chat trigger",
    detail:
      "A prospect submits a service enquiry form on your website with validated contact details and project notes.",
    examplePayload: "source: /automate · validated JSON",
  },
  {
    id: "capture",
    label: "Lead Capture",
    sublabel: "Normalize & tag",
    detail:
      "Incoming data is sanitized, checked for spam, tagged with the right division or service, and assigned a reference ID.",
    examplePayload: "division: automate · ref: UP-4F92A1",
  },
  {
    id: "crm",
    label: "CRM Entry",
    sublabel: "Structured record",
    detail:
      "The qualified record is saved directly into your CRM or database with source metadata and initial status set to New.",
    examplePayload: "table: leads · status: new",
  },
  {
    id: "notify",
    label: "Team Notification",
    sublabel: "Instant alert",
    detail:
      "The right team owner receives an alert via email or internal workspace channel with the full context summary.",
    examplePayload: "channel: email / admin alert",
  },
  {
    id: "followup",
    label: "Follow-up",
    sublabel: "Prompt & tracked",
    detail:
      "An acknowledgement or follow-up reminder task is scheduled so warm enquiries never sit unanswered in an inbox.",
    examplePayload: "task: follow_up · due: +24h",
  },
];

export const automateServices: AutomateServiceItem[] = [
  {
    slug: "ai-chatbots",
    index: "01",
    title: "AI Chatbots",
    shortTitle: "AI Chatbots",
    href: "/automate/ai-chatbots",
    eyebrow: "UPSHIFT Automate · AI Chatbots",
    summary:
      "Help customers get answers faster with intelligent conversational experiences.",
    heroHeadline: "Conversational Answers Grounded in Your Business.",
    heroDescription:
      "Replace rigid FAQ dead-ends with structured chatbots that answer routine questions, capture contact details, and escalate cleanly to your team.",
    problem:
      "Visitors leave when simple questions about services, hours, or availability wait hours for a manual reply—while your team repeats the same answers daily.",
    solution:
      "We configure guarded conversational assistants tied strictly to your approved knowledge, paired with clear lead-capture prompts and human handoff rules.",
    benefits: [
      "Immediate responses to common, repetitive questions",
      "Consistent wording aligned with your approved business info",
      "Structured capture of name, contact, and intent before handoff",
      "Clear escalation paths whenever a human needs to step in",
    ],
    useCases: [
      "Website FAQ & service-selector assistant",
      "Pre-sales enquiry triage & qualification widget",
      "Internal team policy & SOP quick-lookup assistant",
      "After-hours message intake with summary forwarding",
    ],
    workflowSteps: [
      { id: "msg", label: "Visitor Question", sublabel: "Web or widget", detail: "Customer types a question about services, availability, or process.", examplePayload: "intent: pricing_check" },
      { id: "kb", label: "Approved Knowledge", sublabel: "Scoped lookup", detail: "Assistant retrieves facts strictly from approved docs and FAQs.", examplePayload: "match: approved_docs" },
      { id: "reply", label: "Clear Reply", sublabel: "Plain English", detail: "Sends a concise answer without inventing prices or unverified claims.", examplePayload: "guardrail: verified" },
      { id: "qualify", label: "Lead Capture", sublabel: "Optional intake", detail: "Offers a simple form step when the visitor wants a quote or call.", examplePayload: "fields: name, email, need" },
      { id: "handoff", label: "Team Handoff", sublabel: "Context summary", detail: "Complex requests route straight to a human owner with conversation notes.", examplePayload: "route: team_inbox" },
    ],
    faqs: [
      {
        question: "Will the chatbot make up pricing or promises?",
        answer:
          "No. We enforce strict prompt and scope guardrails so the assistant only uses approved facts and routes pricing or nuanced questions straight to your team.",
      },
      {
        question: "Are ongoing AI model API costs separate?",
        answer:
          "Yes. If your chatbot uses third-party LLM APIs (such as OpenAI or Gemini), those usage-based provider fees are billed directly to your account transparently.",
      },
    ],
    seoTitle: "AI Chatbots — UPSHIFT Automate",
    seoDescription:
      "Business-ready AI chatbots by UPSHIFT Automate that answer routine questions, capture enquiry details, and escalate cleanly to your team.",
    keywords: ["AI chatbots", "business chatbot automation", "UPSHIFT Automate"],
  },
  {
    slug: "lead-automation",
    index: "02",
    title: "Lead Automation",
    shortTitle: "Lead Automation",
    href: "/automate/lead-automation",
    eyebrow: "UPSHIFT Automate · Lead Automation",
    summary:
      "Capture, organize and route incoming leads without unnecessary manual work.",
    heroHeadline: "Every Incoming Lead Captured, Tagged & Routed Automatically.",
    heroDescription:
      "Stop copying contact details out of emails and spreadsheets. Connect forms and enquiry channels straight into a clean, trackable pipeline.",
    problem:
      "Leads arrive across contact forms, landing pages, and messages—getting buried in shared inboxes, entered late, or assigned without clear ownership.",
    solution:
      "We build validated capture pipelines that tag each lead by source and division, create structured CRM records, alert owners instantly, and log every handoff.",
    benefits: [
      "Zero manual copy-pasting between forms and spreadsheets",
      "Consistent tagging by source, division, and service type",
      "Instant internal alerts so hot enquiries aren't missed",
      "Cleaner audit trail from first contact to follow-up",
    ],
    useCases: [
      "Multi-page website forms routing into one shared CRM",
      "Paid campaign landing pages with source tagging",
      "Division-based routing (Studio, Automate, AI, or regional reps)",
      "Automated follow-up task creation for uncontacted leads",
    ],
    workflowSteps: defaultAutomateWorkflow,
    faqs: [
      {
        question: "Does this work with our existing contact form?",
        answer:
          "In most cases, yes. We can connect existing forms using secure webhooks or API endpoints without rebuilding your entire website.",
      },
      {
        question: "Can leads be categorized automatically by service?",
        answer:
          "Yes. Deterministic routing rules—and optional classification steps—tag incoming records by service, division, or priority before notifying your team.",
      },
    ],
    seoTitle: "Lead Automation — UPSHIFT Automate",
    seoDescription:
      "Capture, organize, and route incoming business leads automatically into your CRM and team inbox with UPSHIFT Automate.",
    keywords: ["lead automation", "automated lead routing", "UPSHIFT Automate"],
  },
  {
    slug: "customer-enquiry-automation",
    index: "03",
    title: "Customer Enquiry Automation",
    shortTitle: "Enquiry Automation",
    href: "/automate/customer-enquiry-automation",
    eyebrow: "UPSHIFT Automate · Customer Enquiry Automation",
    summary:
      "Make enquiry management more organized with automated responses and follow-ups.",
    heroHeadline: "Faster Acknowledgements. Organized Follow-Ups.",
    heroDescription:
      "Give every enquiry a timely, clear response and keep your team aligned with structured status updates, summaries, and reminder workflows.",
    problem:
      "Inconsistent reply times hurt trust before a first call even happens. Teams rely on memory to follow up on open enquiries from last week.",
    solution:
      "Structured intake triggers instant confirmation messages with reference IDs, concise team summaries, and gentle follow-up reminders until an enquiry is handled.",
    benefits: [
      "Consistent first response with clear expectations",
      "Every enquiry tracked with a unique reference number",
      "Scheduled follow-up prompts prevent leads going quiet",
      "Better visibility across open, contacted, and pending threads",
    ],
    useCases: [
      "Service quote requests with automatic confirmation emails",
      "Multi-channel enquiry consolidation into one queue",
      "Automated 24h/48h internal reminder nudges for unanswered items",
      "Post-call summary templates and next-step checklists",
    ],
    workflowSteps: [
      { id: "in", label: "Customer Enquiry", sublabel: "Form or email", detail: "Customer sends a request with their goal and contact preference.", examplePayload: "channel: web_form" },
      { id: "ack", label: "Instant Confirm", sublabel: "Reference ID", detail: "Sends a polite confirmation outlining typical response times.", examplePayload: "email: confirmed" },
      { id: "sum", label: "Summary Log", sublabel: "Structured note", detail: "Saves key requirements neatly for quick team scanning.", examplePayload: "record: saved" },
      { id: "remind", label: "SLA Reminder", sublabel: "If unanswered", detail: "Flags overdue enquiries inside your team queue before they slip.", examplePayload: "check: 24h_sla" },
      { id: "close", label: "Status Update", sublabel: "Tracked resolution", detail: "Records contacted, qualified, or closed status clearly.", examplePayload: "status: contacted" },
    ],
    faqs: [
      {
        question: "Does automation replace human replies completely?",
        answer:
          "No. Automated messages confirm receipt and keep tracking organized. Actual proposals, pricing, and nuanced advice stay with your team.",
      },
    ],
    seoTitle: "Customer Enquiry Automation — UPSHIFT Automate",
    seoDescription:
      "Organize customer enquiries with automated acknowledgements, structured routing, and follow-up reminders from UPSHIFT Automate.",
    keywords: ["customer enquiry automation", "automated follow-ups", "UPSHIFT Automate"],
  },
  {
    slug: "workflow-automation",
    index: "04",
    title: "Workflow Automation",
    shortTitle: "Workflow Automation",
    href: "/automate/workflow-automation",
    eyebrow: "UPSHIFT Automate · Workflow Automation",
    summary:
      "Connect repetitive business processes into structured automated workflows.",
    heroHeadline: "Turn Fragile Manual Handoffs Into Reliable Workflows.",
    heroDescription:
      "Replace error-prone copy-paste routines across onboarding, approvals, reporting, and notifications with clear trigger-to-action pipelines.",
    problem:
      "Growing businesses lose hours every week moving data between forms, docs, spreadsheets, task boards, and chat apps—often discovering missed steps days later.",
    solution:
      "We map your real operational steps first, then build transparent workflows with explicit conditions, human approval gates, error handling, and clean run logs.",
    benefits: [
      "Fewer repetitive admin hours across operations teams",
      "Predictable execution with explicit branching rules",
      "Human sign-off gates for sensitive actions",
      "Clear logs so failures are visible instead of silent",
    ],
    useCases: [
      "Client onboarding checklists triggered when a deal converts",
      "Internal approval flows for quotes, documents, or publishing",
      "Scheduled weekly KPI digests compiled from database records",
      "Cross-app webhook syncing with retry handling",
    ],
    workflowSteps: [
      { id: "trig", label: "Business Trigger", sublabel: "Event fires", detail: "A status change, form submission, or schedule kicks off the run.", examplePayload: "event: lead_converted" },
      { id: "check", label: "Rules & Validation", sublabel: "Clean inputs", detail: "Checks required fields, duplicates, and branching conditions.", examplePayload: "rule: valid_record" },
      { id: "gate", label: "Approval Gate", sublabel: "Optional human", detail: "Pauses sensitive actions until an owner confirms or edits.", examplePayload: "state: approved" },
      { id: "exec", label: "Connected Actions", sublabel: "API / Webhook", detail: "Creates project records, folders, tasks, or notifications.", examplePayload: "actions: 3 completed" },
      { id: "log", label: "Audit & Alerts", sublabel: "Transparent log", detail: "Records completion status and alerts owners if a step fails.", examplePayload: "log: ok · 412ms" },
    ],
    faqs: [
      {
        question: "Do you use custom code or workflow tools?",
        answer:
          "We choose the simplest maintainable option for your stack—whether TypeScript/Node APIs and webhooks or connecting existing tools you already pay for.",
      },
      {
        question: "What happens if a third-party service goes down?",
        answer:
          "Production workflows include request timeouts, error logging, and explicit failure alerts so nothing fails silently.",
      },
    ],
    seoTitle: "Workflow Automation — UPSHIFT Automate",
    seoDescription:
      "Design and implement structured business workflow automations with approvals, webhooks, and transparent logs via UPSHIFT Automate.",
    keywords: ["workflow automation", "business process automation", "UPSHIFT Automate"],
  },
  {
    slug: "crm-integrations",
    index: "05",
    title: "CRM Integrations",
    shortTitle: "CRM Integrations",
    href: "/automate/crm-integrations",
    eyebrow: "UPSHIFT Automate · CRM Integrations",
    summary:
      "Connect your existing business tools to create a more organized customer-management system.",
    heroHeadline: "One Reliable Source of Truth Across Your Customer Tools.",
    heroDescription:
      "Sync website forms, databases, email notifications, and customer pipelines cleanly—with secure webhook authentication and documented data mapping.",
    problem:
      "Customer details live in five different places with mismatched fields, duplicate records, and no clear view of where an enquiry stands.",
    solution:
      "We map clean field contracts between your website, API endpoints, database, and CRM platform—eliminating duplicates and keeping records current.",
    benefits: [
      "Unified lead and customer profiles across tools",
      "Consistent field mapping for source, division, and status",
      "Authenticated webhooks instead of brittle manual exports",
      "Built-in documentation so your team understands every sync",
    ],
    useCases: [
      "Public website enquiries syncing directly into admin CRM",
      "Two-way status sync between project tools and CRM records",
      "Automated CSV / database reporting feeds",
      "Custom webhook bridges for existing third-party CRMs",
    ],
    workflowSteps: [
      { id: "src", label: "Data Source", sublabel: "Forms / Apps", detail: "Website forms, demo requests, or internal updates generate events.", examplePayload: "POST /api/contact" },
      { id: "auth", label: "Secure Auth", sublabel: "Bearer secret", detail: "Signed webhook requests verify origin before touching CRM records.", examplePayload: "auth: timingSafeEqual" },
      { id: "map", label: "Field Mapping", sublabel: "Clean schema", detail: "Maps names, division tags, service, and custom metadata consistently.", examplePayload: "schema: validated" },
      { id: "sync", label: "CRM Write", sublabel: "Insert / Update", detail: "Stores clean record in PostgreSQL or your connected CRM API.", examplePayload: "db: leads inserted" },
      { id: "view", label: "Team Visibility", sublabel: "Filter & export", detail: "Staff filter by division, status, date, and service right away.", examplePayload: "admin: live sync" },
    ],
    faqs: [
      {
        question: "Which CRMs are pre-connected out of the box?",
        answer:
          "The UPSHIFT platform connects natively to its built-in Supabase/PostgreSQL Admin CRM, authenticated HTTPS webhooks, and Resend email. External CRMs (such as HubSpot, Zoho, or Pipedrive) are scoped and configured as custom integrations using your API credentials.",
      },
    ],
    seoTitle: "CRM Integrations — UPSHIFT Automate",
    seoDescription:
      "Connect websites, forms, notifications, and customer pipelines into one organized system with UPSHIFT Automate CRM integrations.",
    keywords: ["CRM integrations", "webhook CRM sync", "UPSHIFT Automate"],
  },
];

export const automateIntegrations = {
  implemented: [
    {
      name: "UPSHIFT Admin CRM",
      type: "Built-in",
      description: "Direct authenticated webhook sync from all website forms into leads & demo requests.",
    },
    {
      name: "HTTPS Webhooks",
      type: "Built-in",
      description: "Bearer-authenticated JSON webhooks compatible with modern automation receivers.",
    },
    {
      name: "Supabase & PostgreSQL",
      type: "Built-in",
      description: "Structured storage, row-level security, and real-time admin filtering.",
    },
    {
      name: "Resend Email Delivery",
      type: "Built-in",
      description: "Structured HTML enquiry notifications with reply-to support when configured.",
    },
  ],
  customTargets: [
    {
      name: "External CRMs",
      examples: "HubSpot, Zoho, Pipedrive, Salesforce",
      note: "Scoped per project using your API keys or webhook endpoints.",
    },
    {
      name: "Messaging Platforms",
      examples: "WhatsApp Business API, Slack, Teams",
      note: "Requires verified business accounts and applicable provider fees.",
    },
    {
      name: "Spreadsheets & Docs",
      examples: "Google Sheets, Airtable, Notion",
      note: "Configured via official APIs with clear rate-limit handling.",
    },
    {
      name: "Scheduling Tools",
      examples: "Google Calendar, Cal.com, Calendly",
      note: "Connected cleanly via OAuth or webhook triggers during build.",
    },
  ],
} as const;

export const automateProcess = [
  { step: "01", title: "Map the bottleneck", description: "Document current steps, tools, and where manual errors or delays happen." },
  { step: "02", title: "Design the flow", description: "Define triggers, field mapping, approval gates, and fallback handling." },
  { step: "03", title: "Build & connect", description: "Implement secure endpoints, validations, notifications, and logging." },
  { step: "04", title: "Verify & monitor", description: "Test real edge cases end to end before turning on live traffic." },
] as const;

export const automateUseCases = [
  { title: "Service Businesses", detail: "Capture enquiries from landing pages, auto-acknowledge with a reference ID, and assign follow-ups." },
  { title: "Growing Agencies", detail: "Tag leads by division, convert won leads into project workspaces, and keep status transparent." },
  { title: "Clinics & Studios", detail: "Route booking questions and after-hours enquiries cleanly to front-desk queues." },
  { title: "B2B Operations", detail: "Replace fragile manual spreadsheet transfers with logged API and webhook workflows." },
] as const;

export const automateFaqs = [
  {
    question: "Is the interactive workflow diagram connected to a live external CRM?",
    answer:
      "The diagram on this page is an illustrative demonstration of how enquiry automation works step by step. However, the inquiry form below IS live and connects directly to our backend webhook and CRM pipeline when configured.",
  },
  {
    question: "Do you advertise third-party integrations before they are built?",
    answer:
      "No. We clearly separate built-in capabilities (UPSHIFT Admin CRM, HTTPS webhooks, Supabase/PostgreSQL, Resend email) from custom integration targets that are scoped and built for your specific tool accounts.",
  },
  {
    question: "What if we aren't sure which workflow to automate first?",
    answer:
      "Start with one repetitive handoff that causes the most missed follow-ups or manual copy-pasting each week. During consultation we help map a lean starting point.",
  },
  {
    question: "Can we automate without replacing our current software?",
    answer:
      "Usually yes. Whenever your existing tools offer APIs or webhooks, we connect around them rather than forcing an unnecessary platform switch.",
  },
];
