-- Poligon peta wisata per destinasi dan galeri output peta.
alter table public.destinations
  add column if not exists map_polygons jsonb not null default '[]'::jsonb;

create table if not exists public.map_gallery (
  id text primary key,
  title text not null,
  category text not null default '',
  description text not null default '',
  image text not null default '',
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.map_gallery enable row level security;

grant select on public.map_gallery to anon, authenticated;
grant insert, update, delete on public.map_gallery to authenticated;

drop policy if exists "map_gallery public read" on public.map_gallery;
drop policy if exists "map_gallery admin insert" on public.map_gallery;
drop policy if exists "map_gallery admin update" on public.map_gallery;
drop policy if exists "map_gallery admin delete" on public.map_gallery;
create policy "map_gallery public read" on public.map_gallery for select using (true);
create policy "map_gallery admin insert" on public.map_gallery for insert with check (public.is_admin());
create policy "map_gallery admin update" on public.map_gallery for update using (public.is_admin()) with check (public.is_admin());
create policy "map_gallery admin delete" on public.map_gallery for delete using (public.is_admin());
