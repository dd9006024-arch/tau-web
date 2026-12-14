alter table public.reservations add column if not exists consent boolean not null default false;
alter table public.group_inquiries add column if not exists consent boolean not null default false;
-- Stage 2: editable journal details, destinations and seasonal events.
alter table public.kiln_journals
  add column if not exists story_type text not null default 'kiln',
  add column if not exists loaded_at date,
  add column if not exists opened_at date,
  add column if not exists firing_days integer,
  add column if not exists opening_photos text[] not null default '{}',
  add column if not exists student_work_images text[] not null default '{}';
do $$ begin
  if not exists (select 1 from pg_constraint where conname='kiln_journals_story_type_check') then
    alter table public.kiln_journals add constraint kiln_journals_story_type_check check (story_type in ('kiln','student'));
  end if;
  if not exists (select 1 from pg_constraint where conname='kiln_journals_firing_days_check') then
    alter table public.kiln_journals add constraint kiln_journals_firing_days_check check (firing_days is null or firing_days > 0);
  end if;
end $$;

create table if not exists public.events (
 id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null,
 category text not null default '工坊活動', description text not null default '',
 cover_image text, location text, starts_on date not null, ends_on date not null,
 published boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint events_date_order check (ends_on >= starts_on)
);
create index if not exists events_published_dates_idx on public.events(published, starts_on, ends_on);
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
drop trigger if exists touch_updated_at on public.events;
create trigger touch_updated_at before update on public.events for each row execute function public.touch_updated_at();

alter table public.kiln_journals enable row level security;
alter table public.locations enable row level security;
alter table public.events enable row level security;
drop policy if exists "public reads published journals" on public.kiln_journals;
create policy "public reads published journals" on public.kiln_journals for select to anon,authenticated using (published or public.is_admin());
drop policy if exists "admin manages journals" on public.kiln_journals;
create policy "admin manages journals" on public.kiln_journals for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public reads published locations" on public.locations;
create policy "public reads published locations" on public.locations for select to anon,authenticated using (published or public.is_admin());
drop policy if exists "admin manages locations" on public.locations;
create policy "admin manages locations" on public.locations for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public reads published events" on public.events;
create policy "public reads published events" on public.events for select to anon,authenticated using (published or public.is_admin());
drop policy if exists "admin manages events" on public.events;
create policy "admin manages events" on public.events for all to authenticated using (public.is_admin()) with check (public.is_admin());
