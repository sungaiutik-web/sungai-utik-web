-- Init skema Situs Sungai Utik
-- Isi situs disimpan per bagian dalam site_content, pesan kontak di messages,
-- akses admin dibatasi lewat admin_whitelist dan fungsi is_admin().

create extension if not exists pgcrypto;

create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  body text not null,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;

create table if not exists public.admin_whitelist (
  email text primary key,
  created_at timestamptz not null default now()
);
alter table public.admin_whitelist enable row level security;

create or replace function public.is_admin() returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_whitelist w
    where lower(w.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

insert into public.admin_whitelist (email)
select lower(email) from auth.users where email is not null
on conflict (email) do nothing;

drop policy if exists "site_content public read" on public.site_content;
drop policy if exists "site_content admin insert" on public.site_content;
drop policy if exists "site_content admin update" on public.site_content;
drop policy if exists "site_content admin delete" on public.site_content;
create policy "site_content public read" on public.site_content for select using (true);
create policy "site_content admin insert" on public.site_content for insert with check (public.is_admin());
create policy "site_content admin update" on public.site_content for update using (public.is_admin()) with check (public.is_admin());
create policy "site_content admin delete" on public.site_content for delete using (public.is_admin());

drop policy if exists "messages public insert" on public.messages;
drop policy if exists "messages admin read" on public.messages;
drop policy if exists "messages admin delete" on public.messages;
create policy "messages public insert" on public.messages for insert with check (true);
create policy "messages admin read" on public.messages for select using (public.is_admin());
create policy "messages admin delete" on public.messages for delete using (public.is_admin());

drop policy if exists "whitelist admin read" on public.admin_whitelist;
create policy "whitelist admin read" on public.admin_whitelist for select using (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, delete on public.messages to authenticated;
grant select on public.admin_whitelist to authenticated;

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media public read" on storage.objects;
drop policy if exists "media admin upload" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media admin upload" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());
