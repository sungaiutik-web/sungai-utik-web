-- Field peta untuk dua tampilan: peta interaktif (Google Maps/Leaflet) dan peta cetak A4/A1.
alter table public.destinations
  add column if not exists map_label text not null default '',
  add column if not exists gmaps_url text not null default '',
  add column if not exists show_interactive boolean not null default true,
  add column if not exists show_print boolean not null default true;
