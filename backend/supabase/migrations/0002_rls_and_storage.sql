-- =============================================================================
-- UPSHIFT Digital Agency Platform — Migration 0002: RBAC Seed & RLS Policies
-- Enforces strict least-privilege access on all 19 tables + storage buckets.
-- =============================================================================

-- ─── Seed System Roles (no users or hardcoded passwords) ───
insert into public.roles (slug, name, description, is_system) values
  ('super_admin', 'Super Admin', 'Complete platform access including roles, security logs, and system settings.', true),
  ('admin', 'Admin', 'Manages leads, projects, content publishing, team invitations, and agency settings.', true),
  ('editor', 'Editor', 'Creates and edits services, portfolio case studies, testimonials, CMS drafts, and video ads.', true),
  ('project_manager', 'Project Manager', 'Manages assigned client projects, deliverables, notes, media, and linked leads.', true)
on conflict (slug) do nothing;

-- Seed Role Permissions
with perms(role_slug, permission) as (
  values
    -- Super Admin
    ('super_admin', 'dashboard.read'), ('super_admin', 'leads.read'), ('super_admin', 'leads.write'),
    ('super_admin', 'leads.delete'), ('super_admin', 'leads.export'),
    ('super_admin', 'projects.read'), ('super_admin', 'projects.write'), ('super_admin', 'projects.delete'),
    ('super_admin', 'projects.convert'),
    ('super_admin', 'services.read'), ('super_admin', 'services.write'), ('super_admin', 'services.publish'), ('super_admin', 'services.delete'),
    ('super_admin', 'portfolio.read'), ('super_admin', 'portfolio.write'), ('super_admin', 'portfolio.publish'), ('super_admin', 'portfolio.delete'),
    ('super_admin', 'testimonials.read'), ('super_admin', 'testimonials.write'), ('super_admin', 'testimonials.publish'), ('super_admin', 'testimonials.delete'),
    ('super_admin', 'cms.read'), ('super_admin', 'cms.write'), ('super_admin', 'cms.publish'),
    ('super_admin', 'video.read'), ('super_admin', 'video.write'), ('super_admin', 'video.delete'),
    ('super_admin', 'media.read'), ('super_admin', 'media.write'), ('super_admin', 'media.delete'),
    ('super_admin', 'team.read'), ('super_admin', 'team.manage'),
    ('super_admin', 'settings.read'), ('super_admin', 'settings.manage'),
    ('super_admin', 'audit.read'),
    -- Admin
    ('admin', 'dashboard.read'), ('admin', 'leads.read'), ('admin', 'leads.write'),
    ('admin', 'leads.delete'), ('admin', 'leads.export'),
    ('admin', 'projects.read'), ('admin', 'projects.write'), ('admin', 'projects.delete'),
    ('admin', 'projects.convert'),
    ('admin', 'services.read'), ('admin', 'services.write'), ('admin', 'services.publish'), ('admin', 'services.delete'),
    ('admin', 'portfolio.read'), ('admin', 'portfolio.write'), ('admin', 'portfolio.publish'), ('admin', 'portfolio.delete'),
    ('admin', 'testimonials.read'), ('admin', 'testimonials.write'), ('admin', 'testimonials.publish'), ('admin', 'testimonials.delete'),
    ('admin', 'cms.read'), ('admin', 'cms.write'), ('admin', 'cms.publish'),
    ('admin', 'video.read'), ('admin', 'video.write'), ('admin', 'video.delete'),
    ('admin', 'media.read'), ('admin', 'media.write'), ('admin', 'media.delete'),
    ('admin', 'team.read'), ('admin', 'team.manage'),
    ('admin', 'settings.read'), ('admin', 'settings.manage'),
    ('admin', 'audit.read'),
    -- Editor
    ('editor', 'dashboard.read'), ('editor', 'leads.read'), ('editor', 'projects.read'),
    ('editor', 'services.read'), ('editor', 'services.write'),
    ('editor', 'portfolio.read'), ('editor', 'portfolio.write'),
    ('editor', 'testimonials.read'), ('editor', 'testimonials.write'),
    ('editor', 'cms.read'), ('editor', 'cms.write'),
    ('editor', 'video.read'), ('editor', 'video.write'),
    ('editor', 'media.read'), ('editor', 'media.write'),
    -- Project Manager
    ('project_manager', 'dashboard.read'), ('project_manager', 'leads.read'), ('project_manager', 'leads.write'),
    ('project_manager', 'projects.read'), ('project_manager', 'projects.write'), ('project_manager', 'projects.convert'),
    ('project_manager', 'services.read'), ('project_manager', 'portfolio.read'), ('project_manager', 'testimonials.read'),
    ('project_manager', 'video.read'), ('project_manager', 'video.write'),
    ('project_manager', 'media.read'), ('project_manager', 'media.write')
)
insert into public.role_permissions (role_id, permission)
select r.id, p.permission
from perms p
join public.roles r on r.slug = p.role_slug
on conflict do nothing;

-- Seed empty CMS section keys (no fake marketing claims or fabricated reviews)
insert into public.website_content (section_key, draft_content, status) values
  ('homepage_hero', '{"headline":"","description":"","primaryCtaLabel":"Get Started","primaryCtaHref":"/contact","secondaryCtaLabel":"Explore Services","secondaryCtaHref":"/services"}'::jsonb, 'draft'),
  ('about_section', '{"heading":"","body":"","mission":""}'::jsonb, 'draft'),
  ('faqs', '{"items":[]}'::jsonb, 'draft'),
  ('footer', '{"tagline":"Built for What''s Next.","copyrightNote":""}'::jsonb, 'draft'),
  ('contact_info', '{"email":"","phone":"","location":"","responseTimeNote":""}'::jsonb, 'draft'),
  ('social_links', '{"linkedin":"","instagram":"","x":"","github":""}'::jsonb, 'draft'),
  ('agency_settings', '{"agencyName":"UPSHIFT","tagline":"Move Business Forward.","websiteUrl":""}'::jsonb, 'draft'),
  ('branding_settings', '{"primaryColor":"#315FEA","fontFamily":"Inter","logoAssetId":null}'::jsonb, 'draft'),
  ('notification_settings', '{"newLeadEmail":true,"projectUpdates":true,"deadlineReminders":true,"videoFailures":true}'::jsonb, 'draft')
on conflict (section_key) do nothing;

-- ─── SECURITY DEFINER HELPERS (avoid RLS recursion) ───
create or replace function public.has_permission(required_perm text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    join public.role_permissions rp on rp.role_id = p.role_id
    where p.id = auth.uid()
      and p.is_active = true
      and rp.permission = required_perm
  );
$$;

create or replace function public.is_project_member(target_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.project_members pm
    where pm.project_id = target_project_id
      and pm.profile_id = auth.uid()
  );
$$;

-- ─── ENABLE ROW LEVEL SECURITY ON EVERY TABLE ───
alter table public.roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.profiles enable row level security;
alter table public.auth_rate_limits enable row level security;
alter table public.media_assets enable row level security;
alter table public.services enable row level security;
alter table public.leads enable row level security;
alter table public.lead_activities enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_deliverables enable row level security;
alter table public.project_notes enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.testimonials enable row level security;
alter table public.website_content enable row level security;
alter table public.video_projects enable row level security;
alter table public.video_scenes enable row level security;
alter table public.activity_logs enable row level security;
alter table public.notifications enable row level security;

-- NOTE: auth_rate_limits has NO policies intentionally (service_role only).

-- ─── ROLES & ROLE PERMISSIONS ───
create policy "roles_select_authenticated" on public.roles
  for select to authenticated using (true);
create policy "role_permissions_select_authenticated" on public.role_permissions
  for select to authenticated using (true);

-- ─── PROFILES (prevent self role/status escalation!) ───
create or replace function public.prevent_profile_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('role', true) = 'service_role' or current_user = 'postgres' then
    return new;
  end if;

  if (new.role_id is distinct from old.role_id or new.is_active is distinct from old.is_active)
     and not public.has_permission('team.manage') then
    raise exception 'Insufficient permission to modify role or account status.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_profiles_guard_escalation on public.profiles;
create trigger trg_profiles_guard_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_privilege_escalation();

create policy "profiles_select_self_or_team" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.has_permission('team.read') or public.has_permission('leads.read'));
create policy "profiles_update_self_safe" on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.has_permission('team.manage'))
  with check (id = auth.uid() or public.has_permission('team.manage'));

-- ─── LEADS & LEAD ACTIVITIES (Zero anon access!) ───
create policy "leads_select" on public.leads
  for select to authenticated using (public.has_permission('leads.read'));
create policy "leads_insert" on public.leads
  for insert to authenticated with check (public.has_permission('leads.write'));
create policy "leads_update" on public.leads
  for update to authenticated using (public.has_permission('leads.write')) with check (public.has_permission('leads.write'));
create policy "leads_delete" on public.leads
  for delete to authenticated using (public.has_permission('leads.delete'));

create policy "lead_activities_select" on public.lead_activities
  for select to authenticated using (public.has_permission('leads.read'));
create policy "lead_activities_insert" on public.lead_activities
  for insert to authenticated with check (public.has_permission('leads.write'));

-- ─── PROJECTS ───
create policy "projects_select" on public.projects
  for select to authenticated
  using (public.has_permission('projects.read') or public.is_project_member(id));
create policy "projects_insert" on public.projects
  for insert to authenticated with check (public.has_permission('projects.write'));
create policy "projects_update" on public.projects
  for update to authenticated
  using (public.has_permission('projects.write') or public.is_project_member(id))
  with check (public.has_permission('projects.write') or public.is_project_member(id));
create policy "projects_delete" on public.projects
  for delete to authenticated using (public.has_permission('projects.delete'));

create policy "project_members_select" on public.project_members
  for select to authenticated using (public.has_permission('projects.read') or profile_id = auth.uid());
create policy "project_members_write" on public.project_members
  for all to authenticated using (public.has_permission('projects.write')) with check (public.has_permission('projects.write'));

create policy "project_deliverables_select" on public.project_deliverables
  for select to authenticated using (public.has_permission('projects.read') or public.is_project_member(project_id));
create policy "project_deliverables_write" on public.project_deliverables
  for all to authenticated using (public.has_permission('projects.write') or public.is_project_member(project_id))
  with check (public.has_permission('projects.write') or public.is_project_member(project_id));

create policy "project_notes_select" on public.project_notes
  for select to authenticated using (public.has_permission('projects.read') or public.is_project_member(project_id));
create policy "project_notes_insert" on public.project_notes
  for insert to authenticated with check (public.has_permission('projects.write') or public.is_project_member(project_id));

-- ─── PUBLIC CONTENT (anon sees ONLY published rows) ───
create policy "services_public_read" on public.services
  for select to anon using (status = 'published');
create policy "services_admin_read" on public.services
  for select to authenticated using (public.has_permission('services.read') or status = 'published');
create policy "services_insert" on public.services
  for insert to authenticated with check (public.has_permission('services.write'));
create policy "services_update" on public.services
  for update to authenticated using (public.has_permission('services.write')) with check (public.has_permission('services.write'));
create policy "services_delete" on public.services
  for delete to authenticated using (public.has_permission('services.delete'));

create policy "portfolio_public_read" on public.portfolio_items
  for select to anon using (status = 'published');
create policy "portfolio_admin_read" on public.portfolio_items
  for select to authenticated using (public.has_permission('portfolio.read') or status = 'published');
create policy "portfolio_insert" on public.portfolio_items
  for insert to authenticated with check (public.has_permission('portfolio.write'));
create policy "portfolio_update" on public.portfolio_items
  for update to authenticated using (public.has_permission('portfolio.write')) with check (public.has_permission('portfolio.write'));
create policy "portfolio_delete" on public.portfolio_items
  for delete to authenticated using (public.has_permission('portfolio.delete'));

create policy "testimonials_public_read" on public.testimonials
  for select to anon using (status = 'published');
create policy "testimonials_admin_read" on public.testimonials
  for select to authenticated using (public.has_permission('testimonials.read') or status = 'published');
create policy "testimonials_insert" on public.testimonials
  for insert to authenticated with check (public.has_permission('testimonials.write'));
create policy "testimonials_update" on public.testimonials
  for update to authenticated using (public.has_permission('testimonials.write')) with check (public.has_permission('testimonials.write'));
create policy "testimonials_delete" on public.testimonials
  for delete to authenticated using (public.has_permission('testimonials.delete'));

create policy "website_content_admin_read" on public.website_content
  for select to authenticated using (public.has_permission('cms.read') or public.has_permission('settings.read'));
create policy "website_content_admin_write" on public.website_content
  for update to authenticated
  using (public.has_permission('cms.write') or public.has_permission('settings.manage'))
  with check (public.has_permission('cms.write') or public.has_permission('settings.manage'));

grant select on public.public_website_content to anon, authenticated;

-- ─── MEDIA ASSETS ───
create policy "media_public_read" on public.media_assets
  for select to anon using (storage_bucket = 'media-public');
create policy "media_admin_read" on public.media_assets
  for select to authenticated using (public.has_permission('media.read') or storage_bucket = 'media-public');
create policy "media_insert" on public.media_assets
  for insert to authenticated with check (public.has_permission('media.write'));
create policy "media_update" on public.media_assets
  for update to authenticated using (public.has_permission('media.write')) with check (public.has_permission('media.write'));
create policy "media_delete" on public.media_assets
  for delete to authenticated using (public.has_permission('media.delete'));

-- ─── AI VIDEO STUDIO ───
create policy "video_projects_read" on public.video_projects
  for select to authenticated using (public.has_permission('video.read'));
create policy "video_projects_write" on public.video_projects
  for insert to authenticated with check (public.has_permission('video.write'));
create policy "video_projects_update" on public.video_projects
  for update to authenticated using (public.has_permission('video.write')) with check (public.has_permission('video.write'));
create policy "video_projects_delete" on public.video_projects
  for delete to authenticated using (public.has_permission('video.delete'));

create policy "video_scenes_read" on public.video_scenes
  for select to authenticated using (public.has_permission('video.read'));
create policy "video_scenes_write" on public.video_scenes
  for all to authenticated using (public.has_permission('video.write')) with check (public.has_permission('video.write'));

-- ─── ACTIVITY LOGS (Append-only; read restricted to audit.read) ───
create policy "activity_logs_read" on public.activity_logs
  for select to authenticated using (public.has_permission('audit.read'));
create policy "activity_logs_insert" on public.activity_logs
  for insert to authenticated with check (actor_id = auth.uid());

-- ─── NOTIFICATIONS (Recipient only) ───
create policy "notifications_select_own" on public.notifications
  for select to authenticated using (recipient_id = auth.uid());
create policy "notifications_update_own" on public.notifications
  for update to authenticated using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

-- ─── STORAGE BUCKETS & POLICIES ───
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media-public', 'media-public', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif','image/svg+xml']),
  ('media-private', 'media-private', false, 52428800, array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm','video/quicktime','audio/mpeg','audio/wav','audio/ogg','audio/mp4','audio/webm','application/pdf','text/plain','text/csv','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict (id) do nothing;

drop policy if exists "media_public_objects_read" on storage.objects;
create policy "media_public_objects_read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'media-public');

drop policy if exists "media_public_objects_write" on storage.objects;
create policy "media_public_objects_write" on storage.objects
  for insert to authenticated with check (bucket_id = 'media-public' and public.has_permission('media.write'));

drop policy if exists "media_public_objects_delete" on storage.objects;
create policy "media_public_objects_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media-public' and public.has_permission('media.delete'));

drop policy if exists "media_private_objects_read" on storage.objects;
create policy "media_private_objects_read" on storage.objects
  for select to authenticated using (bucket_id = 'media-private' and (public.has_permission('media.read') or public.has_permission('projects.read') or public.has_permission('video.read')));

drop policy if exists "media_private_objects_write" on storage.objects;
create policy "media_private_objects_write" on storage.objects
  for insert to authenticated with check (bucket_id = 'media-private' and public.has_permission('media.write'));

drop policy if exists "media_private_objects_delete" on storage.objects;
create policy "media_private_objects_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media-private' and public.has_permission('media.delete'));
