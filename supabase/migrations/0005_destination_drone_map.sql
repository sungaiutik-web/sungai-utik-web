-- Peta citra drone disimpan per destinasi sebagai tab utama Pariwisata.
-- Tabel custom_maps dan halaman Peta terpisah di admin tidak dipakai lagi.
alter table public.destinations
  add column if not exists drone_map text not null default '';

update public.destinations set drone_map = '/maps/' || id || '.webp' where drone_map = '';

drop table if exists public.custom_maps;
