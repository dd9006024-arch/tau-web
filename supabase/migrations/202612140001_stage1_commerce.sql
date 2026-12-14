-- Stage 1: pricing mode and next-kiln notification registrations.
alter table public.products
  add column if not exists pricing_mode text not null default 'inquiry';
do $ begin
  if not exists (select 1 from pg_constraint where conname='products_pricing_mode_check') then
    alter table public.products add constraint products_pricing_mode_check check (pricing_mode in ('fixed','inquiry'));
  end if;
end $;
do $$ begin
  if not exists (select 1 from pg_constraint where conname='products_pricing_mode_check') then
    alter table public.products add constraint products_pricing_mode_check check (pricing_mode in ('fixed','inquiry'));
  end if;
end $;
do $ begin
  if not exists (select 1 from pg_constraint where conname='products_fixed_price_required') then
    alter table public.products add constraint products_fixed_price_required check (pricing_mode <> 'fixed' or price is not null);
  end if;
end $;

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
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
drop trigger if exists touch_updated_at on public.kiln_notification_subscriptions;
create trigger touch_updated_at before update on public.kiln_notification_subscriptions for each row execute function public.touch_updated_at();

alter table public.kiln_notification_subscriptions enable row level security;
drop policy if exists "public submits kiln notification" on public.kiln_notification_subscriptions;
create policy "public submits kiln notification" on public.kiln_notification_subscriptions for insert to anon,authenticated with check (consent=true and status='待處理');
drop policy if exists "admin reads kiln notification" on public.kiln_notification_subscriptions;
create policy "admin reads kiln notification" on public.kiln_notification_subscriptions for select to authenticated using (public.is_admin());
drop policy if exists "admin updates kiln notification" on public.kiln_notification_subscriptions;
create policy "admin updates kiln notification" on public.kiln_notification_subscriptions for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes kiln notification" on public.kiln_notification_subscriptions;
create policy "admin deletes kiln notification" on public.kiln_notification_subscriptions for delete to authenticated using (public.is_admin());
