create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  phone_number text not null check (phone_number ~ '^(\+?88)?01[3-9][0-9]{8}$'),
  phone_visibility text not null default 'private' check (phone_visibility in ('private','business')),
  business_contact_consent boolean not null default false,
  constraint complaints_business_contact_consent_check check ((phone_visibility = 'business') = business_contact_consent),
  division text not null,
  district text not null,
  upazila text not null,
  description text not null check (char_length(description) between 50 and 5000),
  status text not null default 'published' check (status in ('published','hidden')),
  verified boolean not null default false check (verified = false),
  submitter_ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  deleted_by uuid references auth.users(id) on delete set null
);
create index if not exists complaints_live_recent_idx on public.complaints(created_at desc) where deleted_at is null and status = 'published';
create index if not exists complaints_location_idx on public.complaints(district, upazila) where deleted_at is null;
create index if not exists complaints_name_search_idx on public.complaints using gin (to_tsvector('simple', name));
create index if not exists complaints_phone_idx on public.complaints(phone_number);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 60),
  body text not null check (char_length(body) between 5 and 1200),
  status text not null default 'published' check (status in ('published','hidden')),
  submitter_ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  deleted_by uuid references auth.users(id) on delete set null
);
create index if not exists comments_by_complaint_idx on public.comments(complaint_id, created_at desc) where deleted_at is null and status = 'published';

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null,
  content_type text not null check (content_type in ('complaint','comment')),
  reason text not null check (reason in ('personal_info','harassment','inaccurate','other')),
  details text check (char_length(details) <= 1000),
  reporter_ip_hash text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users(id) on delete set null
);
create index if not exists reports_open_idx on public.content_reports(created_at desc) where resolved_at is null;
create index if not exists reports_content_idx on public.content_reports(content_type, content_id);
create unique index if not exists reports_unique_open_reporter_idx on public.content_reports(content_type, content_id, reporter_ip_hash) where reporter_ip_hash is not null and resolved_at is null;

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_type text not null check (target_type in ('complaint','comment')),
  target_id uuid not null,
  previous_data jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_recent_idx on public.admin_audit_logs(created_at desc);

alter table public.profiles enable row level security;
alter table public.complaints enable row level security;
alter table public.comments enable row level security;
alter table public.content_reports enable row level security;
alter table public.admin_audit_logs enable row level security;

-- Browser clients have no direct table access. Server routes use the service role only
-- after validation; dashboard routes verify Supabase user app_metadata.role === 'admin'.
revoke all on public.profiles, public.complaints, public.comments, public.content_reports, public.admin_audit_logs from anon, authenticated;
grant all on public.profiles, public.complaints, public.comments, public.content_reports, public.admin_audit_logs to service_role;

create table if not exists public.rate_limit_buckets (
  bucket_key text primary key,
  window_started_at timestamptz not null,
  hits integer not null check (hits > 0)
);
alter table public.rate_limit_buckets enable row level security;
revoke all on public.rate_limit_buckets from anon, authenticated;
grant all on public.rate_limit_buckets to service_role;

create or replace function public.consume_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare current_hits integer;
begin
  if p_limit < 1 or p_window_seconds < 1 or char_length(p_key) <> 64 then return false; end if;
  insert into public.rate_limit_buckets(bucket_key, window_started_at, hits)
  values (p_key, now(), 1)
  on conflict (bucket_key) do update set
    hits = case when public.rate_limit_buckets.window_started_at + make_interval(secs => p_window_seconds) <= now() then 1 else public.rate_limit_buckets.hits + 1 end,
    window_started_at = case when public.rate_limit_buckets.window_started_at + make_interval(secs => p_window_seconds) <= now() then now() else public.rate_limit_buckets.window_started_at end
  returning hits into current_hits;
  if random() < 0.001 then delete from public.rate_limit_buckets where window_started_at < now() - interval '1 day'; end if;
  return current_hits <= p_limit;
end;
$$;
revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;
