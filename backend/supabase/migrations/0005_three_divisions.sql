-- =============================================================================
-- UPSHIFT Digital Business Ecosystem — Migration 0005: Three-Division Architecture
-- Adds division tagging across leads, products, portfolio_items, and services,
-- plus leads.metadata for structured division-specific inquiry fields and the
-- 'closed' lead status option (retaining all existing statuses & records).
-- Safety: Strictly additive & idempotent. Never modifies product_status or drops data.
-- =============================================================================

-- ─── 1. LEADS: division + structured metadata + 'closed' status ───
alter table public.leads
  add column if not exists division text not null default 'parent',
  add column if not exists metadata jsonb not null default '{}'::jsonb;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'leads_division_check'
      and conrelid = 'public.leads'::regclass
  ) then
    alter table public.leads
      add constraint leads_division_check
      check (division in ('parent', 'studio', 'automate', 'ai'));
  end if;
end $$;

-- Safely widen status check to include 'closed' while preserving 'negotiation' and 'lost'
alter table public.leads drop constraint if exists leads_status_check;
alter table public.leads
  add constraint leads_status_check
  check (status in ('new', 'contacted', 'qualified', 'proposal_sent', 'negotiation', 'converted', 'closed', 'lost'));

create index if not exists idx_leads_division_status_created
  on public.leads(division, status, created_at desc);

-- ─── 2. PRODUCTS: division column + safe backfill (NEVER alters product_status) ───
alter table public.products
  add column if not exists division text not null default 'ai';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'products_division_check'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_division_check
      check (division in ('parent', 'studio', 'automate', 'ai'));
  end if;
end $$;

update public.products set division = 'ai' where slug in ('chat', 'reception');
update public.products set division = 'automate' where slug = 'automate';
update public.products set division = 'parent' where slug = 'insights';

create index if not exists idx_products_division
  on public.products(division);

-- ─── 3. PORTFOLIO ITEMS: division column (defaults to 'studio') ───
alter table public.portfolio_items
  add column if not exists division text not null default 'studio';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'portfolio_items_division_check'
      and conrelid = 'public.portfolio_items'::regclass
  ) then
    alter table public.portfolio_items
      add constraint portfolio_items_division_check
      check (division in ('parent', 'studio', 'automate', 'ai'));
  end if;
end $$;

create index if not exists idx_portfolio_items_division
  on public.portfolio_items(division);

-- ─── 4. SERVICES: division column (defaults to 'parent') ───
alter table public.services
  add column if not exists division text not null default 'parent';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'services_division_check'
      and conrelid = 'public.services'::regclass
  ) then
    alter table public.services
      add constraint services_division_check
      check (division in ('parent', 'studio', 'automate', 'ai'));
  end if;
end $$;

create index if not exists idx_services_division
  on public.services(division);
