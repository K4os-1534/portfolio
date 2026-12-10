alter table public.certifications
  add column image_alt text check (length(btrim(image_alt)) between 1 and 240),
  add column event text,
  add column platform text,
  add column rank integer check (rank > 0),
  add column event_year integer check (event_year between 1970 and 9999),
  add constraint certificate_image_requires_alt check (image_path is null or image_alt is not null) not valid;

alter table public.tools
  add column usage_example text,
  add column requirements text[] not null default '{}' check (private.valid_list(requirements)),
  add column changelog text[] not null default '{}' check (private.valid_list(changelog));

alter table public.campaigns add column lessons text;
