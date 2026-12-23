-- Ganti penyimpanan dokumen site_content dengan tabel khusus untuk konten
-- yang dikelola admin: destinasi peta dan berita. Isi statis lain tetap di data/db.json.

create table if not exists public.destinations (
  id text primary key,
  name text not null,
  category text not null default 'budaya',
  lat double precision not null default 0,
  lng double precision not null default 0,
  summary text not null default '',
  description text not null default '',
  duration text not null default '',
  best_time text not null default '',
  access text not null default '',
  facilities jsonb not null default '[]'::jsonb,
  tips jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  sub_points jsonb not null default '[]'::jsonb,
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.destinations enable row level security;

create table if not exists public.news (
  id text primary key,
  slug text not null unique,
  title text not null,
  category text not null default 'Berita',
  date date not null default current_date,
  excerpt text not null default '',
  content text not null default '',
  cover text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  author text not null default '',
  featured boolean not null default false,
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.news enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.destinations to anon, authenticated;
grant insert, update, delete on public.destinations to authenticated;
grant select on public.news to anon, authenticated;
grant insert, update, delete on public.news to authenticated;

drop policy if exists "destinations public read" on public.destinations;
drop policy if exists "destinations admin insert" on public.destinations;
drop policy if exists "destinations admin update" on public.destinations;
drop policy if exists "destinations admin delete" on public.destinations;
create policy "destinations public read" on public.destinations for select using (true);
create policy "destinations admin insert" on public.destinations for insert with check (public.is_admin());
create policy "destinations admin update" on public.destinations for update using (public.is_admin()) with check (public.is_admin());
create policy "destinations admin delete" on public.destinations for delete using (public.is_admin());

drop policy if exists "news public read" on public.news;
drop policy if exists "news admin insert" on public.news;
drop policy if exists "news admin update" on public.news;
drop policy if exists "news admin delete" on public.news;
create policy "news public read" on public.news for select using (true);
create policy "news admin insert" on public.news for insert with check (public.is_admin());
create policy "news admin update" on public.news for update using (public.is_admin()) with check (public.is_admin());
create policy "news admin delete" on public.news for delete using (public.is_admin());

drop table if exists public.site_content;
