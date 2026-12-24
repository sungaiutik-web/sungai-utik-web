-- Peta wisata per destinasi: gambar layout A4 landscape beserta titik, jalur, dan legenda yang digambar di admin.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'destinations' and column_name = 'drone_map'
  ) then
    alter table public.destinations rename column drone_map to map_image;
  end if;
end $$;

alter table public.destinations
  add column if not exists map_image text not null default '',
  add column if not exists map_points jsonb not null default '[]'::jsonb,
  add column if not exists map_routes jsonb not null default '[]'::jsonb,
  add column if not exists map_legend jsonb not null default '[]'::jsonb;
