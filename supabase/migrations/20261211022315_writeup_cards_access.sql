begin;

create type public.writeup_motif as enum ('notebook', 'terminal', 'lens');

create table public.blog_cards (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 80),
  description text not null check (char_length(trim(description)) between 1 and 160),
  url text not null unique check (
    char_length(url) <= 2048 and
    url ~ '^https://[a-zA-Z0-9]+([.-][a-zA-Z0-9]+)+(/[^[:space:]]*)?$' and
    position(chr(92) in url) = 0
  ),
  tag text check (char_length(trim(tag)) between 1 and 40),
  motif public.writeup_motif not null default 'notebook',
  cover_path text check (
    char_length(cover_path) <= 512 and
    cover_path ~ '^[a-zA-Z0-9_-]+(/[a-zA-Z0-9_-]+)*\.[a-zA-Z0-9]+$'
  ),
  sort_order integer not null default 0 check (sort_order between 0 and 1000000),
  published boolean not null default false check (not published or cover_path is null or cover_path not like 'drafts/%'),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index blog_cards_public_order on public.blog_cards(sort_order, id) where published;

create table public.campaign_blog_cards (
  campaign_id uuid references public.campaigns on delete cascade,
  blog_card_id uuid references public.blog_cards on delete cascade,
  updated_at timestamptz not null default now(),
  primary key(campaign_id, blog_card_id)
);
create index campaign_blog_cards_card on public.campaign_blog_cards(blog_card_id);

alter table public.ctf_events
  add column writeup_blog_card_id uuid references public.blog_cards on delete set null;
create index ctf_events_blog_card on public.ctf_events(writeup_blog_card_id);

do $$
declare name text;
begin
  foreach name in array array['blog_cards','campaign_blog_cards'] loop
    execute format('alter table public.%I enable row level security',name);
    execute format('revoke all on public.%I from public, anon, authenticated, service_role',name);
    execute format('grant select on public.%I to anon',name);
    execute format('grant select, insert, update, delete on public.%I to authenticated, service_role',name);
    execute format('create policy admin_access on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',name);
    execute format('create trigger touch before update on public.%I for each row execute function private.touch_updated_at()',name);
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function private.audit_content()',name);
  end loop;
end $$;

create policy published_rows on public.blog_cards for select to anon, authenticated using (published);
create policy published_rows on public.campaign_blog_cards for select to anon, authenticated
  using (
    exists (select 1 from public.campaigns where id = campaign_id and is_public)
    and exists (select 1 from public.blog_cards where id = blog_card_id and published)
  );

-- Copies only explicitly imported card IDs. Unmatched legacy references remain
-- available until the retirement transaction archives them.
create function public.migrate_writeup_relationships()
returns void language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.campaign_blog_cards(campaign_id,blog_card_id)
    select legacy.campaign_id, card.id
    from public.campaign_posts legacy join public.blog_cards card on card.id = legacy.post_id
    on conflict do nothing;
  update public.ctf_events event set writeup_blog_card_id = card.id
    from public.blog_cards card
    where event.writeup_post_id = card.id and event.writeup_blog_card_id is null;
end $$;
revoke all on function public.migrate_writeup_relationships() from public, anon, authenticated;
grant execute on function public.migrate_writeup_relationships() to service_role;

commit;
