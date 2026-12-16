alter table public.posts
  add column source_date date,
  add column pinned boolean default false;
