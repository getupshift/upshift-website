-- =============================================================================
-- UPSHIFT Digital Agency Platform — Migration 0004: Products Showcase
-- Adds: public.products, public.demo_requests, public.product_waitlist
--       + products.* RBAC permissions + strict RLS + idempotent initial seeds
-- Safety: Does NOT alter or drop any existing table or policy.
-- =============================================================================

-- ─── 1. PRODUCTS CATALOG ───
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tagline text not null default '',
  short_description text not null,
  overview text not null default '',
  category text not null default 'AI Assistants',
  product_status text not null default 'coming_soon' check (
    product_status in ('live', 'beta', 'prototype', 'in_development', 'coming_soon')
  ),
  is_published boolean not null default false,
  is_archived boolean not null default false,
  is_featured boolean not null default false,
  sort_order integer not null default 0,

  -- Visuals & Demo Media
  cover_image_id uuid references public.media_assets(id) on delete set null,
  mockup_variant text not null default 'generic' check (
    mockup_variant in ('chat', 'reception', 'automate', 'insights', 'generic')
  ),
  screenshots jsonb not null default '[]'::jsonb,
  demo_video_url text,
  demo_url text,

  -- Structured Storytelling
  problem_statement text not null default '',
  solution_statement text not null default '',
  features jsonb not null default '[]'::jsonb,
  how_it_works jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,

  -- Pricing (strictly optional / honest pre-launch support)
  pricing_mode text not null default 'custom_quote' check (
    pricing_mode in ('custom_quote', 'tiers', 'free_beta', 'waitlist')
  ),
  pricing_label text,
  pricing_note text,
  pricing_tiers jsonb not null default '[]'::jsonb,

  -- Configurable CTAs
  primary_cta_label text not null default 'Request a Demo',
  primary_cta_href text,
  secondary_cta_label text not null default 'Customize for yourself',
  secondary_cta_href text,
  cta_mode text not null default 'demo_and_waitlist' check (
    cta_mode in ('demo', 'waitlist', 'demo_and_waitlist', 'external')
  ),

  -- SEO
  seo_title text,
  seo_description text,

  -- Audit
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_public_listing
  on public.products(is_published, is_archived, is_featured desc, sort_order asc, created_at desc);
create index if not exists idx_products_status on public.products(product_status);
create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_cover_image_id on public.products(cover_image_id);
create index if not exists idx_products_created_by on public.products(created_by);
create index if not exists idx_products_updated_by on public.products(updated_by);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ─── 2. DEMO REQUESTS (Admin/CRM only — ZERO anon access) ───
create table if not exists public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  reference_id text unique,
  name text not null,
  business_email text not null,
  company text not null,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_slug text,
  requirements text not null,
  preferred_contact_method text not null default 'email' check (
    preferred_contact_method in ('email', 'phone', 'whatsapp', 'video_call')
  ),
  contact_detail text,
  status text not null default 'new' check (
    status in ('new', 'contacted', 'scheduled', 'completed', 'archived')
  ),
  internal_notes text,
  assigned_to uuid references public.profiles(id) on delete set null,
  consent_accepted boolean not null default false check (consent_accepted = true),
  consent_timestamp timestamptz,
  source_page text,
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_demo_requests_status_created
  on public.demo_requests(status, created_at desc);
create index if not exists idx_demo_requests_product_id on public.demo_requests(product_id);
create index if not exists idx_demo_requests_assigned_to on public.demo_requests(assigned_to);
create index if not exists idx_demo_requests_created_at on public.demo_requests(created_at desc);

drop trigger if exists trg_demo_requests_updated_at on public.demo_requests;
create trigger trg_demo_requests_updated_at
  before update on public.demo_requests
  for each row execute function public.set_updated_at();

-- ─── 3. EARLY-ACCESS WAITLIST (Admin/CRM only — ZERO anon access) ───
create table if not exists public.product_waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text,
  company text,
  product_id uuid references public.products(id) on delete set null,
  product_slug text not null,
  product_name text not null,
  notes text,
  status text not null default 'waiting' check (
    status in ('waiting', 'invited', 'onboarded', 'archived')
  ),
  consent_accepted boolean not null default false check (consent_accepted = true),
  consent_timestamp timestamptz,
  source_page text,
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_product_waitlist_unique_email_product
  on public.product_waitlist(lower(email), product_slug);
create index if not exists idx_product_waitlist_status_created
  on public.product_waitlist(status, created_at desc);
create index if not exists idx_product_waitlist_product_id on public.product_waitlist(product_id);
create index if not exists idx_product_waitlist_created_at on public.product_waitlist(created_at desc);

drop trigger if exists trg_product_waitlist_updated_at on public.product_waitlist;
create trigger trg_product_waitlist_updated_at
  before update on public.product_waitlist
  for each row execute function public.set_updated_at();

-- ─── 4. RBAC PERMISSIONS FOR PRODUCTS ───
with perms(role_slug, permission) as (
  values
    ('super_admin', 'products.read'),
    ('super_admin', 'products.write'),
    ('super_admin', 'products.publish'),
    ('super_admin', 'products.delete'),
    ('admin', 'products.read'),
    ('admin', 'products.write'),
    ('admin', 'products.publish'),
    ('admin', 'products.delete'),
    ('editor', 'products.read'),
    ('editor', 'products.write'),
    ('project_manager', 'products.read')
)
insert into public.role_permissions (role_id, permission)
select r.id, p.permission
from perms p
join public.roles r on r.slug = p.role_slug
on conflict do nothing;

-- ─── 5. ROW LEVEL SECURITY & EXPLICIT GRANTS ───
alter table public.products enable row level security;
alter table public.demo_requests enable row level security;
alter table public.product_waitlist enable row level security;

-- Data API explicit grants (RLS still restricts every row)
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

revoke all on public.demo_requests from anon;
grant select, insert, update, delete on public.demo_requests to authenticated;

revoke all on public.product_waitlist from anon;
grant select, insert, update, delete on public.product_waitlist to authenticated;

-- Products policies: anon sees ONLY published & non-archived products
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select to anon
  using (is_published = true and is_archived = false);

drop policy if exists "products_authenticated_read" on public.products;
create policy "products_authenticated_read" on public.products
  for select to authenticated
  using (
    public.has_permission('products.read')
    or (is_published = true and is_archived = false)
  );

drop policy if exists "products_insert" on public.products;
create policy "products_insert" on public.products
  for insert to authenticated
  with check (public.has_permission('products.write'));

drop policy if exists "products_update" on public.products;
create policy "products_update" on public.products
  for update to authenticated
  using (public.has_permission('products.write'))
  with check (public.has_permission('products.write'));

drop policy if exists "products_delete" on public.products;
create policy "products_delete" on public.products
  for delete to authenticated
  using (public.has_permission('products.delete'));

-- Demo requests policies: ZERO anon access; CRM permissions only
drop policy if exists "demo_requests_select" on public.demo_requests;
create policy "demo_requests_select" on public.demo_requests
  for select to authenticated
  using (public.has_permission('leads.read'));

drop policy if exists "demo_requests_insert" on public.demo_requests;
create policy "demo_requests_insert" on public.demo_requests
  for insert to authenticated
  with check (public.has_permission('leads.write'));

drop policy if exists "demo_requests_update" on public.demo_requests;
create policy "demo_requests_update" on public.demo_requests
  for update to authenticated
  using (public.has_permission('leads.write'))
  with check (public.has_permission('leads.write'));

drop policy if exists "demo_requests_delete" on public.demo_requests;
create policy "demo_requests_delete" on public.demo_requests
  for delete to authenticated
  using (public.has_permission('leads.delete'));

-- Product waitlist policies: ZERO anon access; CRM permissions only
drop policy if exists "product_waitlist_select" on public.product_waitlist;
create policy "product_waitlist_select" on public.product_waitlist
  for select to authenticated
  using (public.has_permission('leads.read'));

drop policy if exists "product_waitlist_insert" on public.product_waitlist;
create policy "product_waitlist_insert" on public.product_waitlist
  for insert to authenticated
  with check (public.has_permission('leads.write'));

drop policy if exists "product_waitlist_update" on public.product_waitlist;
create policy "product_waitlist_update" on public.product_waitlist
  for update to authenticated
  using (public.has_permission('leads.write'))
  with check (public.has_permission('leads.write'));

drop policy if exists "product_waitlist_delete" on public.product_waitlist;
create policy "product_waitlist_delete" on public.product_waitlist
  for delete to authenticated
  using (public.has_permission('leads.delete'));

-- ─── 6. INITIAL PRODUCT SEEDS (Conservatively marked 'coming_soon') ───
-- Update each product's live development status anytime in /admin/products.
insert into public.products (
  name,
  slug,
  tagline,
  short_description,
  overview,
  category,
  product_status,
  is_published,
  is_archived,
  is_featured,
  sort_order,
  mockup_variant,
  problem_statement,
  solution_statement,
  features,
  how_it_works,
  faqs,
  pricing_mode,
  pricing_label,
  pricing_note,
  primary_cta_label,
  secondary_cta_label,
  cta_mode,
  seo_title,
  seo_description,
  published_at
) values
(
  'UPSHIFT Chat',
  'chat',
  'AI-powered customer communication assistant.',
  'AI-powered customer communication assistant designed to answer routine questions, qualify inquiries, and hand conversations off to your team with full context.',
  'UPSHIFT Chat is planned as a focused communication layer for modern service and product teams. It connects to your approved knowledge base and business channels to respond promptly, gather structured inquiry details, and route complex threads to the right teammate instead of leaving prospects waiting.',
  'AI Assistants',
  'coming_soon',
  true,
  false,
  true,
  1,
  'chat',
  'Growing teams lose qualified inquiries when messages arrive across web chat, WhatsApp, and email after hours or during peak workloads. Manual replies slow down response times and repeat the same qualification questions.',
  'UPSHIFT Chat pairs approved business knowledge with structured handoff rules—answering common questions clearly, capturing lead context automatically, and escalating nuanced requests straight to a human owner.',
  '[
    {"title":"Knowledge-grounded answers","description":"Responds using your approved docs, FAQs, and service pages so replies stay accurate and on-brand.","icon":"MessageSquareText"},
    {"title":"Structured lead qualification","description":"Captures contact details, intent, timeline, and service needs directly inside the conversation flow.","icon":"ListChecks"},
    {"title":"Omnichannel inbox","description":"Designed to unify website chat, WhatsApp Business, and email threads in one calm workspace.","icon":"Inbox"},
    {"title":"Seamless human handoff","description":"Routes complex or sensitive threads to teammates with a concise summary and full message history.","icon":"Users"},
    {"title":"Configurable guardrails","description":"Define tone, escalation triggers, restricted topics, and operating hours without writing code.","icon":"ShieldCheck"},
    {"title":"CRM sync readiness","description":"Maps qualified conversations to leads and follow-up tasks inside your existing pipeline.","icon":"Workflow"}
  ]'::jsonb,
  '[
    {"step":"01","title":"Connect your knowledge","description":"Import FAQs, pricing notes, policies, and help articles that define what the assistant may answer."},
    {"step":"02","title":"Set routing & handoff rules","description":"Choose qualification questions, escalation triggers, and which team receives priority inquiries."},
    {"step":"03","title":"Preview and validate","description":"Review sample conversations and edge cases internally before exposing the assistant to customers."},
    {"step":"04","title":"Launch across channels","description":"Embed on your website or connect supported messaging channels with full team visibility."}
  ]'::jsonb,
  '[
    {"question":"Is UPSHIFT Chat currently live?","answer":"No. UPSHIFT Chat is currently listed as Coming Soon. Join the early-access waitlist or request a concept walkthrough to share your requirements and receive launch updates."},
    {"question":"Can it hand conversations off to a human teammate?","answer":"Yes, human-in-the-loop escalation is a core design principle. Conversations that match escalation rules or need nuanced judgment are routed to your team with a concise context summary."},
    {"question":"How does pricing work?","answer":"Pricing has not been finalized yet. Early-access partners will receive a custom quote tailored to channel volume, integration scope, and rollout requirements."},
    {"question":"Can UPSHIFT customize it for our existing CRM?","answer":"Yes. If you need a bespoke AI chat assistant today, our engineering team can scope a custom deployment around your current CRM and messaging stack."}
  ]'::jsonb,
  'custom_quote',
  'Pre-launch · Custom quote',
  'UPSHIFT Chat is currently Coming Soon. Final plans and pricing will be shared ahead of general availability.',
  'Request a Demo',
  'Customize for yourself',
  'demo_and_waitlist',
  'UPSHIFT Chat — AI Customer Communication Assistant',
  'Explore UPSHIFT Chat (Coming Soon): an AI-powered customer communication assistant designed for knowledge-grounded replies, inquiry qualification, and smooth human handoff.',
  now()
),
(
  'UPSHIFT Reception',
  'reception',
  'AI virtual receptionist and appointment assistant.',
  'AI virtual receptionist and appointment assistant built to answer inquiries, manage booking requests, and keep calendars organized around the clock.',
  'UPSHIFT Reception is designed for clinics, studios, agencies, and service businesses whose teams spend too much time playing phone tag. It aims to greet callers and message inquiries clearly, check real calendar availability, book or reschedule appointments, and deliver structured summaries to front-desk staff.',
  'Voice & Scheduling',
  'coming_soon',
  true,
  false,
  true,
  2,
  'reception',
  'Missed calls, after-hours requests, and manual back-and-forth over time slots translate directly into lost bookings and interrupted front-desk teams.',
  'UPSHIFT Reception handles intake, availability checks, appointment requests, and confirmation reminders in one reliable assistant—freeing staff to focus on in-person service.',
  '[
    {"title":"Call & inquiry greeting","description":"Welcomes incoming callers and messages promptly with clear, configurable prompts aligned to your business.","icon":"PhoneCall"},
    {"title":"Calendar-aware booking","description":"Checks live availability rules, buffers, and service durations before proposing appointment slots.","icon":"CalendarCheck"},
    {"title":"Rescheduling & reminders","description":"Simplifies booking changes and automated reminders to help cut down missed appointments.","icon":"BellRing"},
    {"title":"Caller intake summaries","description":"Captures reason for visit, preferred contact method, and urgency into neat staff handoff notes.","icon":"ClipboardList"},
    {"title":"After-hours coverage","description":"Keeps accepting booking requests and answering common location or hours questions outside office hours.","icon":"Clock"},
    {"title":"Warm transfer escalation","description":"Flags urgent or VIP requests for immediate follow-up with a human receptionist or manager.","icon":"ArrowRightLeft"}
  ]'::jsonb,
  '[
    {"step":"01","title":"Define services & hours","description":"Configure appointment types, durations, business hours, holiday exceptions, and intake questions."},
    {"step":"02","title":"Link scheduling rules","description":"Connect calendar availability, staff assignments, and buffer rules so slots remain conflict-free."},
    {"step":"03","title":"Customize scripts & escalation","description":"Set greeting tone, FAQ responses, and clear rules for transferring urgent calls to staff."},
    {"step":"04","title":"Track bookings in one view","description":"Review incoming requests, confirmed slots, and concise call summaries from a central queue."}
  ]'::jsonb,
  '[
    {"question":"Is UPSHIFT Reception available for live deployment today?","answer":"Not yet. UPSHIFT Reception is currently Coming Soon. You can request a walkthrough or join the early-access list to help prioritize features for your industry."},
    {"question":"Which businesses is UPSHIFT Reception built for?","answer":"It is being designed for appointment-driven teams—such as clinics, salons, consultancies, real estate teams, automotive centers, and B2B sales teams."},
    {"question":"Will it integrate with existing calendars?","answer":"Calendar synchronization is planned as a core capability so confirmed requests respect real-time availability, team schedules, and buffer windows."},
    {"question":"How is pricing structured?","answer":"Commercial pricing will be announced before beta/general availability. Early design partners receive tailored pilot scoping."}
  ]'::jsonb,
  'custom_quote',
  'Pre-launch · Custom quote',
  'UPSHIFT Reception is currently Coming Soon. Final plans and pricing will be shared ahead of general availability.',
  'Request a Demo',
  'Customize for yourself',
  'demo_and_waitlist',
  'UPSHIFT Reception — AI Virtual Receptionist & Scheduling',
  'Discover UPSHIFT Reception (Coming Soon): an AI virtual receptionist and appointment assistant designed to handle inquiries, bookings, and scheduling handoffs.',
  now()
),
(
  'UPSHIFT Automate',
  'automate',
  'Business workflow automation platform.',
  'Business workflow automation platform designed to connect forms, CRMs, approvals, notifications, and repetitive internal handoffs without fragile scripts.',
  'UPSHIFT Automate brings structure to the operational glue that slows growing teams down. Instead of bouncing data manually across spreadsheets, inboxes, and chat threads, teams can define clear trigger-to-action workflows with approval checkpoints, retries, and transparent run logs.',
  'Workflow Automation',
  'coming_soon',
  true,
  false,
  true,
  3,
  'automate',
  'Teams waste hours every week copying leads between tools, chasing approvals, sending repetitive status updates, and fixing silent failures when ad-hoc scripts break.',
  'UPSHIFT Automate models end-to-end operational flows with explicit triggers, conditional routing, human approval steps, and auditable execution history.',
  '[
    {"title":"Visual workflow builder","description":"Chain triggers, conditions, transformations, and actions into readable operational flows.","icon":"GitBranch"},
    {"title":"Forms-to-CRM pipelines","description":"Clean, enrich, deduplicate, and route incoming inquiries straight into the right sales stage.","icon":"DatabaseZap"},
    {"title":"Human approval gates","description":"Pause sensitive actions for one-click manager sign-off before sending quotes or updating records.","icon":"CheckSquare"},
    {"title":"AI classification steps","description":"Categorize tickets, summarize requests, and extract structured fields inside automated runs.","icon":"Sparkles"},
    {"title":"Notifications & alerts","description":"Deliver timely updates via email, WhatsApp, or internal team channels when thresholds are hit.","icon":"Send"},
    {"title":"Execution logs & retries","description":"Inspect every run step-by-step with clear error visibility and safe retry controls.","icon":"Activity"}
  ]'::jsonb,
  '[
    {"step":"01","title":"Map a repetitive process","description":"Identify a high-friction handoff such as lead intake, onboarding checklists, or invoice reminders."},
    {"step":"02","title":"Connect triggers & tools","description":"Link web forms, spreadsheets, CRM endpoints, and notification channels securely."},
    {"step":"03","title":"Add rules & approvals","description":"Define branching conditions, fallback owners, and approval gates for critical decisions."},
    {"step":"04","title":"Monitor every run","description":"Track completion rates and inspect step logs so nothing silently slips through the cracks."}
  ]'::jsonb,
  '[
    {"question":"Is UPSHIFT Automate currently live?","answer":"UPSHIFT Automate is currently marked Coming Soon. Request a demo to discuss your workflow bottlenecks or join early access for rollout updates."},
    {"question":"Can UPSHIFT build workflow automations for us right now?","answer":"Yes. While the standalone UPSHIFT Automate product is pre-launch, our AI Automation engineering practice already designs and deploys custom automation pipelines."},
    {"question":"How are errors handled inside workflows?","answer":"Workflow reliability is central to the design: explicit run logs, failure alerts, and safe retry rules ensure teams can spot and resolve issues quickly."},
    {"question":"What will pricing look like?","answer":"Plans will be shared ahead of launch, with custom scoping available for teams migrating multi-department workflows."}
  ]'::jsonb,
  'custom_quote',
  'Pre-launch · Custom quote',
  'UPSHIFT Automate is currently Coming Soon. Final plans and pricing will be shared ahead of general availability.',
  'Request a Demo',
  'Customize for yourself',
  'demo_and_waitlist',
  'UPSHIFT Automate — Business Workflow Automation Platform',
  'Explore UPSHIFT Automate (Coming Soon): a business workflow automation platform connecting forms, CRMs, approvals, notifications, and audit logs.',
  now()
),
(
  'UPSHIFT Insights',
  'insights',
  'Business analytics and reporting platform.',
  'Business analytics and reporting platform built to unify scattered operational metrics into clean dashboards, funnel views, and scheduled executive digests.',
  'UPSHIFT Insights aims to replace sprawling weekly spreadsheet merges with a single clear view of how leads, operations, and revenue pipelines are moving. Designed around clarity rather than vanity charts, it focuses on actionable KPIs, clean comparisons, and plain-English reporting.',
  'Analytics & Reporting',
  'coming_soon',
  true,
  false,
  false,
  4,
  'insights',
  'Decision-makers often wait days for manually compiled spreadsheets—and still struggle to reconcile numbers across CRM, web analytics, billing, and operations tools.',
  'UPSHIFT Insights organizes key operational metrics into crisp, shareable views with consistent definitions, anomaly highlights, and automated weekly summaries.',
  '[
    {"title":"Unified KPI workspace","description":"Track pipeline velocity, conversion stages, response times, and operational health in one view.","icon":"BarChart3"},
    {"title":"Funnel & cohort views","description":"Spot where inquiries convert or drop off across channels, products, and follow-up stages.","icon":"Filter"},
    {"title":"Scheduled report digests","description":"Deliver concise weekly or monthly summaries directly to leadership without manual slide decks.","icon":"MailCheck"},
    {"title":"Metric definitions library","description":"Keep teams aligned on how every headline KPI is calculated so reports stay trustworthy.","icon":"BookOpen"},
    {"title":"Threshold alerts","description":"Surface unusual dips or spikes in lead flow, SLA times, or fulfillment rates early.","icon":"AlertTriangle"},
    {"title":"Role-based access","description":"Share tailored dashboards with executives, ops leads, and clients without oversharing raw data.","icon":"Lock"}
  ]'::jsonb,
  '[
    {"step":"01","title":"Select your core metrics","description":"Start with the 5–10 operational numbers that actually drive weekly decisions."},
    {"step":"02","title":"Connect data sources","description":"Bring CRM records, web inquiries, project logs, and billing summaries into a consistent model."},
    {"step":"03","title":"Configure views & digests","description":"Organize executive summaries, team scorecards, and recurring email snapshots."},
    {"step":"04","title":"Act on clear trends","description":"Spot bottlenecks early and share reliable numbers across leadership and operations."}
  ]'::jsonb,
  '[
    {"question":"Is UPSHIFT Insights live yet?","answer":"No. UPSHIFT Insights is currently Coming Soon. You can request a demo walkthrough or join the early-access waitlist to be notified when preview access opens."},
    {"question":"Are any charts shown on this page live customer data?","answer":"No. Visual previews on this page are clearly labeled illustrative interface mockups demonstrating the intended product layout—never fabricated client metrics."},
    {"question":"Can UPSHIFT build custom analytics dashboards today?","answer":"Yes. Our Data & Analytics service team builds bespoke BI dashboards and automated reporting pipelines tailored to existing databases."},
    {"question":"How is pricing determined?","answer":"Final pricing will be published prior to release. Early-access teams will receive a custom quote based on data source complexity and user count."}
  ]'::jsonb,
  'custom_quote',
  'Pre-launch · Custom quote',
  'UPSHIFT Insights is currently Coming Soon. Final plans and pricing will be shared ahead of general availability.',
  'Request a Demo',
  'Customize for yourself',
  'demo_and_waitlist',
  'UPSHIFT Insights — Business Analytics & Reporting Platform',
  'Explore UPSHIFT Insights (Coming Soon): a business analytics and reporting platform turning operational metrics into clear KPI views and scheduled digests.',
  now()
)
on conflict (slug) do nothing;
