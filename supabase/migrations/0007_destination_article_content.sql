-- Destinasi ditulis seperti artikel (konten HTML berformat) dan titik dikelola di peta wisata saja.
alter table public.destinations
  add column if not exists content text not null default '';

update public.destinations
set content = '<p>' || replace(replace(replace(description, '&', '&amp;'), '<', '&lt;'), '>', '&gt;') || '</p>'
where content = '' and description is not null and description <> '';

alter table public.destinations
  drop column if exists description,
  drop column if exists sub_points;
