-- Run in Supabase SQL Editor. Create admin users in Auth, then set
-- app_metadata.is_admin = true using the Supabase Dashboard or server admin API.
create extension if not exists pgcrypto;
create or replace function public.is_admin() returns boolean language sql stable as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'is_admin')::boolean, false)
$$;

create table if not exists public.products (
 id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null,
 category text not null check (category in ('生活食器','茶道器皿','花器與雕塑')),
 price integer check (price is null or price >= 0), pricing_mode text not null default 'inquiry' check (pricing_mode in ('fixed','inquiry')), constraint products_fixed_price_required check (pricing_mode <> 'fixed' or price > 0), status text not null default '可收藏' check (status in ('現正展示','可收藏','已尋得歸屬')),
 description text not null default '', images text[] not null default '{}', dimensions text, capacity text,
 clay text, kiln_month text, weather text, wood text, firing_method text, ash_pattern text,
 creator_note text, published boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.kiln_notification_subscriptions (
 id uuid primary key default gen_random_uuid(),
 source_product_id uuid references public.products(id) on delete set null,
 email text,
 messaging_account text,
 preferred_form text not null check (preferred_form in ('茶碗','花器','日用食器','茶道器皿','其他')),
 preferred_categories text[] not null default '{}',
 notes text not null default '',
 consent boolean not null check (consent = true),
 status text not null default '待處理' check (status in ('待處理','已聯絡','已完成','已取消')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint kiln_notification_contact_required check (
   (email is not null and length(trim(email)) > 0) or
   (messaging_account is not null and length(trim(messaging_account)) > 0)
 )
);
create index if not exists kiln_notification_source_created_idx on public.kiln_notification_subscriptions(source_product_id, created_at desc);
create index if not exists kiln_notification_status_created_idx on public.kiln_notification_subscriptions(status, created_at desc);

create table if not exists public.reservations (
 id uuid primary key default gen_random_uuid(), name text not null, phone text not null, email text not null,
 date date not null, slot text not null, people integer not null check (people between 1 and 12),
 age_group text, notes text, pickup_method text not null default '工坊自取' check (pickup_method in ('工坊自取','宅配寄送')),
 status text not null default '待確認' check (status in ('待確認','已確認','已完成','已取消')), consent boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index if not exists reservations_unique_active_slot on public.reservations(date,slot) where status <> '已取消';
create table if not exists public.group_inquiries (
 id uuid primary key default gen_random_uuid(), organization text not null, contact_name text not null, phone text not null,
 email text not null, participants integer not null default 1, format text, proposed_time text, storybook boolean not null default false,
 notes text, status text not null default '待回覆', consent boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.kiln_journals (
 id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null, cover_image text,
 body text not null default '', firing_record text, weather_notes text, student_story text,
 story_type text not null default 'kiln' check (story_type in ('kiln','student')), loaded_at date, opened_at date, firing_days integer check (firing_days is null or firing_days > 0), opening_photos text[] not null default '{}', student_work_images text[] not null default '{}',
 published boolean not null default false, published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.faq (
 id uuid primary key default gen_random_uuid(), category text not null, question text not null, answer text not null,
 sort_order integer not null default 0, published boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.locations (
 id uuid primary key default gen_random_uuid(), name text not null, category text not null, address text,
 description text not null default '', photo_url text, latitude double precision, longitude double precision,
 hours text, navigation_url text, sort_order integer not null default 0, published boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.events (
 id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null,
 category text not null default '工坊活動', description text not null default '',
 cover_image text, location text, starts_on date not null, ends_on date not null,
 published boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint events_date_order check (ends_on >= starts_on)
);
create index if not exists events_published_dates_idx on public.events(published, starts_on, ends_on);

create table if not exists public.site_settings (
 key text primary key, value jsonb not null default '{}', updated_at timestamptz not null default now()
);
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
do $$ declare t text; begin foreach t in array array['products','kiln_notification_subscriptions','reservations','group_inquiries','kiln_journals','faq','locations','events','site_settings'] loop
 execute format('drop trigger if exists touch_updated_at on public.%I',t);
 execute format('create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()',t);
end loop; end $$;

alter table public.products enable row level security;
alter table public.kiln_notification_subscriptions enable row level security;
alter table public.reservations enable row level security;
alter table public.group_inquiries enable row level security;
alter table public.kiln_journals enable row level security;
alter table public.faq enable row level security;
alter table public.locations enable row level security;
alter table public.events enable row level security;
alter table public.site_settings enable row level security;
drop policy if exists "public reads published products" on public.products;
create policy "public reads published products" on public.products for select to anon,authenticated using (published or public.is_admin());
drop policy if exists "admin manages products" on public.products;
create policy "admin manages products" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public submits kiln notification" on public.kiln_notification_subscriptions;
create policy "public submits kiln notification" on public.kiln_notification_subscriptions for insert to anon,authenticated with check (consent=true and status='待處理');
drop policy if exists "admin reads kiln notification" on public.kiln_notification_subscriptions;
create policy "admin reads kiln notification" on public.kiln_notification_subscriptions for select to authenticated using (public.is_admin());
drop policy if exists "admin updates kiln notification" on public.kiln_notification_subscriptions;
create policy "admin updates kiln notification" on public.kiln_notification_subscriptions for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes kiln notification" on public.kiln_notification_subscriptions;
create policy "admin deletes kiln notification" on public.kiln_notification_subscriptions for delete to authenticated using (public.is_admin());
drop policy if exists "public submits reservation" on public.reservations;
create policy "public submits reservation" on public.reservations for insert to anon,authenticated with check (status='待確認' and consent=true and date>=current_date and people between 1 and 12);
drop policy if exists "admin reads reservations" on public.reservations;
create policy "admin reads reservations" on public.reservations for select to authenticated using (public.is_admin());
drop policy if exists "admin updates reservations" on public.reservations;
create policy "admin updates reservations" on public.reservations for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public submits group inquiry" on public.group_inquiries;
create policy "public submits group inquiry" on public.group_inquiries for insert to anon,authenticated with check (status='待回覆' and consent=true);
drop policy if exists "admin reads inquiries" on public.group_inquiries;
create policy "admin reads inquiries" on public.group_inquiries for select to authenticated using (public.is_admin());
drop policy if exists "admin updates inquiries" on public.group_inquiries;
create policy "admin updates inquiries" on public.group_inquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public reads published journals" on public.kiln_journals;
create policy "public reads published journals" on public.kiln_journals for select to anon,authenticated using (published or public.is_admin());
drop policy if exists "admin manages journals" on public.kiln_journals;
create policy "admin manages journals" on public.kiln_journals for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public reads faq" on public.faq;
create policy "public reads faq" on public.faq for select to anon,authenticated using (published or public.is_admin());
drop policy if exists "admin manages faq" on public.faq;
create policy "admin manages faq" on public.faq for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public reads locations" on public.locations;
create policy "public reads locations" on public.locations for select to anon,authenticated using (published or public.is_admin());
drop policy if exists "admin manages locations" on public.locations;
create policy "admin manages locations" on public.locations for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public reads published events" on public.events;
create policy "public reads published events" on public.events for select to anon,authenticated using (published or public.is_admin());
drop policy if exists "admin manages events" on public.events;
create policy "admin manages events" on public.events for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public reads site settings" on public.site_settings;
create policy "public reads site settings" on public.site_settings for select to anon,authenticated using (key not like 'private_%' or public.is_admin());
drop policy if exists "admin manages site settings" on public.site_settings;
create policy "admin manages site settings" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Create a private Storage bucket named "workshop-media" in the dashboard.
-- For public image delivery, enable public reads; restrict uploads to authenticated admins.
insert into storage.buckets(id,name,public) values ('workshop-media','workshop-media',true) on conflict(id) do nothing;
drop policy if exists "public reads workshop media" on storage.objects;
create policy "public reads workshop media" on storage.objects for select to anon,authenticated using (bucket_id='workshop-media');
drop policy if exists "admin uploads workshop media" on storage.objects;
create policy "admin uploads workshop media" on storage.objects for insert to authenticated with check (bucket_id='workshop-media' and public.is_admin());
drop policy if exists "admin updates workshop media" on storage.objects;
create policy "admin updates workshop media" on storage.objects for update to authenticated using (bucket_id='workshop-media' and public.is_admin()) with check (bucket_id='workshop-media' and public.is_admin());
drop policy if exists "admin deletes workshop media" on storage.objects;
create policy "admin deletes workshop media" on storage.objects for delete to authenticated using (bucket_id='workshop-media' and public.is_admin());
