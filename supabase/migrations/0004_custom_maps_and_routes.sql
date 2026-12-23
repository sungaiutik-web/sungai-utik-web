-- Peta tampilan user: tab Navigasi (rute) dan tab Citra Satelit (peta buatan tim Geo-Digital Initiative).
-- Kolom centang tampil interaktif/cetak dan label peta dihapus karena bukan bagian dari tampilan user.
alter table public.destinations
  drop column if exists map_label,
  drop column if exists show_print,
  drop column if exists show_interactive;

create table if not exists public.custom_maps (
  id text primary key,
  title text not null,
  description text not null default '',
  image text not null default '',
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.custom_maps enable row level security;

grant select on public.custom_maps to anon, authenticated;
grant insert, update, delete on public.custom_maps to authenticated;

drop policy if exists "custom_maps public read" on public.custom_maps;
drop policy if exists "custom_maps admin insert" on public.custom_maps;
drop policy if exists "custom_maps admin update" on public.custom_maps;
drop policy if exists "custom_maps admin delete" on public.custom_maps;
create policy "custom_maps public read" on public.custom_maps for select using (true);
create policy "custom_maps admin insert" on public.custom_maps for insert with check (public.is_admin());
create policy "custom_maps admin update" on public.custom_maps for update using (public.is_admin()) with check (public.is_admin());
create policy "custom_maps admin delete" on public.custom_maps for delete using (public.is_admin());
