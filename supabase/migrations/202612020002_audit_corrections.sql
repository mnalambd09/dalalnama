-- Safe additive upgrade for databases that already applied 202612020001.
alter table public.complaints
  add column if not exists phone_visibility text not null default 'private',
  add column if not exists business_contact_consent boolean not null default false;

alter table public.complaints drop constraint if exists complaints_phone_visibility_check;
alter table public.complaints add constraint complaints_phone_visibility_check
  check (phone_visibility in ('private', 'business'));
alter table public.complaints drop constraint if exists complaints_business_contact_consent_check;
alter table public.complaints add constraint complaints_business_contact_consent_check
  check ((phone_visibility = 'business') = business_contact_consent);

-- The product now publishes ordinary comments immediately.
update public.comments set status = 'published' where status = 'pending';
alter table public.comments alter column status set default 'published';
alter table public.comments drop constraint if exists comments_status_check;
alter table public.comments add constraint comments_status_check
  check (status in ('published', 'hidden'));

-- Count one open report per content item and pseudonymous reporter.
-- Index creation fails safely if a pre-existing database contains duplicates;
-- review those rows before retrying rather than deleting reports automatically.
create unique index if not exists reports_unique_open_reporter_idx
  on public.content_reports(content_type, content_id, reporter_ip_hash)
  where reporter_ip_hash is not null and resolved_at is null;
