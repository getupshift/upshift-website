-- =============================================================================
-- UPSHIFT Digital Agency Platform — Migration 0001: Core Schema
-- Target: Supabase PostgreSQL (Free Tier Compatible)
-- Safety: Does NOT alter any existing public website files.
-- =============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- Shared updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── 1. ROLES & PERMISSIONS ───
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug in ('super_admin', 'admin', 'editor', 'project_manager')),
  name text not null,
  description text,
  is_system boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission text not null,
  primary key (role_id, permission)
);

-- ─── 2. PROFILES (1:1 with auth.users) ───
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  avatar_url text,
  designation text,
  role_id uuid not null references public.roles(id) on delete restrict,
  is_active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role_id on public.profiles(role_id);
create index if not exists idx_profiles_is_active on public.profiles(is_active);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ─── 3. SERVER-ONLY AUTH RATE LIMITS ───
create table if not exists public.auth_rate_limits (
  key text primary key,
  attempts integer not null default 0,
  window_started_at timestamptz not null default now(),
  locked_until timestamptz
);

-- ─── 4. MEDIA ASSETS (bytes live in Supabase Storage, NEVER in Postgres) ───
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  file_name text not null,
  storage_bucket text not null check (storage_bucket in ('media-public', 'media-private')),
  storage_path text not null unique,
  public_url text,
  mime_type text not null,
  asset_type text not null check (asset_type in ('image', 'video', 'logo', 'document', 'audio')),
  size_bytes bigint not null check (size_bytes >= 0),
  folder text not null default 'general',
  alt_text text,
  width integer,
  height integer,
  duration_sec numeric(8,2),
  project_id uuid,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_media_assets_type on public.media_assets(asset_type);
create index if not exists idx_media_assets_folder on public.media_assets(folder);
create index if not exists idx_media_assets_created on public.media_assets(created_at desc);

drop trigger if exists trg_media_assets_updated_at on public.media_assets;
create trigger trg_media_assets_updated_at
  before update on public.media_assets
  for each row execute function public.set_updated_at();

-- ─── 5. SERVICES ───
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null,
  tagline text,
  description text not null,
  featured_image_id uuid references public.media_assets(id) on delete set null,
  features jsonb not null default '[]'::jsonb,
  benefits jsonb not null default '[]'::jsonb,
  pricing_info text,
  seo_title text,
  seo_description text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_services_status_sort on public.services(status, sort_order);

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

-- ─── 6. LEADS CRM ───
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  reference_id text unique,
  full_name text not null,
  email text,
  phone text,
  company text,
  service_id uuid references public.services(id) on delete set null,
  required_service text not null,
  budget_range text,
  description text,
  source text not null default 'website_contact' check (source in ('website_contact', 'consultation_card', 'manual', 'referral', 'social', 'other')),
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'proposal_sent', 'negotiation', 'converted', 'lost')),
  assigned_to uuid references public.profiles(id) on delete set null,
  follow_up_date date,
  consent_accepted boolean not null default false,
  consent_timestamp timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_leads_status_created on public.leads(status, created_at desc);
create index if not exists idx_leads_assigned_to on public.leads(assigned_to);
create index if not exists idx_leads_service_id on public.leads(service_id);
create index if not exists idx_leads_created_at on public.leads(created_at desc);
create index if not exists idx_leads_search on public.leads using gin (
  (coalesce(full_name, '') || ' ' || coalesce(email, '') || ' ' || coalesce(company, '')) gin_trgm_ops
);

drop trigger if exists trg_leads_updated_at on public.leads;
create trigger trg_leads_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

-- ─── 7. LEAD ACTIVITIES ───
create table if not exists public.lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  activity_type text not null check (activity_type in ('created', 'status_change', 'note', 'assignment', 'follow_up', 'updated', 'converted_to_project')),
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_lead_activities_lead_created on public.lead_activities(lead_id, created_at desc);

-- ─── 8. PROJECTS ───
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client_name text not null,
  client_email text,
  client_phone text,
  category text not null,
  description text,
  lead_id uuid references public.leads(id) on delete set null,
  start_date date,
  deadline date,
  budget numeric(12,2),
  currency text not null default 'INR' check (currency in ('INR', 'USD', 'EUR', 'GBP')),
  status text not null default 'planning' check (status in ('planning', 'not_started', 'in_progress', 'review', 'on_hold', 'completed', 'cancelled')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  progress_pct integer not null default 0 check (progress_pct between 0 and 100),
  portfolio_item_id uuid,
  is_demo boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_status_deadline on public.projects(status, deadline);
create index if not exists idx_projects_created_at on public.projects(created_at desc);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- Back-link media_assets.project_id -> projects.id
alter table public.media_assets
  drop constraint if exists fk_media_assets_project,
  add constraint fk_media_assets_project foreign key (project_id) references public.projects(id) on delete set null;

create index if not exists idx_media_assets_project_id on public.media_assets(project_id);

-- ─── 9. PROJECT MEMBERS ───
create table if not exists public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role_in_project text not null default 'member',
  assigned_at timestamptz not null default now(),
  primary key (project_id, profile_id)
);

create index if not exists idx_project_members_profile on public.project_members(profile_id);

-- ─── 10. PROJECT DELIVERABLES ───
create table if not exists public.project_deliverables (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text,
  due_date date,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'review', 'done')),
  sort_order integer not null default 0,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_deliverables_project on public.project_deliverables(project_id, sort_order);

drop trigger if exists trg_deliverables_updated_at on public.project_deliverables;
create trigger trg_deliverables_updated_at
  before update on public.project_deliverables
  for each row execute function public.set_updated_at();

-- ─── 11. PROJECT NOTES ───
create table if not exists public.project_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  body text not null,
  attachment_asset_id uuid references public.media_assets(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_project_notes_project on public.project_notes(project_id, created_at desc);

-- ─── 12. PORTFOLIO ITEMS ───
create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  client_name text,
  is_concept_study boolean not null default false,
  category text not null,
  description text not null,
  case_study_content jsonb not null default '{}'::jsonb,
  services_provided jsonb not null default '[]'::jsonb,
  results jsonb not null default '[]'::jsonb,
  image_ids jsonb not null default '[]'::jsonb,
  video_asset_id uuid references public.media_assets(id) on delete set null,
  source_project_id uuid references public.projects(id) on delete set null,
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_portfolio_status_featured on public.portfolio_items(status, is_featured, sort_order);

drop trigger if exists trg_portfolio_updated_at on public.portfolio_items;
create trigger trg_portfolio_updated_at
  before update on public.portfolio_items
  for each row execute function public.set_updated_at();

alter table public.projects
  drop constraint if exists fk_projects_portfolio_item,
  add constraint fk_projects_portfolio_item foreign key (portfolio_item_id) references public.portfolio_items(id) on delete set null;

-- ─── 13. TESTIMONIALS ───
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  company text,
  designation text,
  quote text not null,
  client_photo_id uuid references public.media_assets(id) on delete set null,
  rating integer check (rating is null or (rating between 1 and 5)),
  project_id uuid references public.projects(id) on delete set null,
  is_featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_testimonials_status_featured on public.testimonials(status, is_featured);

drop trigger if exists trg_testimonials_updated_at on public.testimonials;
create trigger trg_testimonials_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

-- ─── 14. WEBSITE CONTENT / CMS / SETTINGS ───
create table if not exists public.website_content (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique check (section_key in (
    'homepage_hero',
    'about_section',
    'faqs',
    'footer',
    'contact_info',
    'social_links',
    'agency_settings',
    'branding_settings',
    'notification_settings'
  )),
  draft_content jsonb not null default '{}'::jsonb,
  published_content jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_by uuid references public.profiles(id) on delete set null,
  published_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_website_content_updated_at on public.website_content;
create trigger trg_website_content_updated_at
  before update on public.website_content
  for each row execute function public.set_updated_at();

-- Public-safe view (NEVER exposes draft_content or internal admin settings)
create or replace view public.public_website_content as
select
  section_key,
  published_content as content,
  published_at
from public.website_content
where status = 'published'
  and published_content is not null
  and section_key not in ('notification_settings');

-- ─── 15. AI VIDEO AD STUDIO ───
create table if not exists public.video_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  brand_name text not null,
  product_service text not null,
  description text not null,
  target_audience text,
  platform text,
  objective text,
  aspect_ratio text not null default '9:16' check (aspect_ratio in ('9:16', '16:9', '1:1')),
  visual_style text not null default 'commercial' check (visual_style in ('cinematic', 'commercial', 'minimalist', 'luxury', 'ugc', 'futuristic')),
  script_data jsonb not null default '{}'::jsonb,
  script_approved boolean not null default false,
  audio_config jsonb not null default '{}'::jsonb,
  logo_asset_id uuid references public.media_assets(id) on delete set null,
  thumbnail_asset_id uuid references public.media_assets(id) on delete set null,
  export_asset_id uuid references public.media_assets(id) on delete set null,
  generation_status text not null default 'draft' check (generation_status in ('draft', 'queued', 'generating', 'partial', 'ready', 'failed')),
  export_status text not null default 'none' check (export_status in ('none', 'assembling', 'exported', 'failed')),
  linked_project_id uuid references public.projects(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_video_projects_status on public.video_projects(generation_status, created_at desc);
create index if not exists idx_video_projects_linked_project on public.video_projects(linked_project_id);

drop trigger if exists trg_video_projects_updated_at on public.video_projects;
create trigger trg_video_projects_updated_at
  before update on public.video_projects
  for each row execute function public.set_updated_at();

create table if not exists public.video_scenes (
  id uuid primary key default gen_random_uuid(),
  video_project_id uuid not null references public.video_projects(id) on delete cascade,
  scene_order integer not null,
  title text not null,
  duration_sec numeric(6,2) not null default 4 check (duration_sec > 0 and duration_sec <= 60),
  visual_prompt text not null,
  voiceover_line text,
  caption_text text,
  provider_id text,
  provider_job_id text,
  generation_status text not null default 'pending' check (generation_status in ('pending', 'queued', 'processing', 'completed', 'failed')),
  error_message text,
  retry_count integer not null default 0,
  clip_asset_id uuid references public.media_assets(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_video_scenes_project_order on public.video_scenes(video_project_id, scene_order);

drop trigger if exists trg_video_scenes_updated_at on public.video_scenes;
create trigger trg_video_scenes_updated_at
  before update on public.video_scenes
  for each row execute function public.set_updated_at();

-- ─── 16. ACTIVITY LOGS (Append-Only Audit Trail) ───
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_created on public.activity_logs(created_at desc);
create index if not exists idx_activity_logs_entity on public.activity_logs(entity_type, entity_id);

-- ─── 17. NOTIFICATIONS ───
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('lead_new', 'project_update', 'deadline_reminder', 'video_failed', 'system')),
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient on public.notifications(recipient_id, is_read, created_at desc);
