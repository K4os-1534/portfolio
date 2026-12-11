begin;
drop function public.replace_campaign_links(uuid,uuid[],uuid[]);
create type public.post_status as enum ('draft', 'published', 'scheduled');
create table public.posts (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  excerpt text not null, content_md text not null, tags text[] not null default '{}' check (private.valid_list(tags)),
  cover_path text, status public.post_status not null default 'draft', published_at timestamptz,
  reading_time integer not null check (reading_time > 0), legacy_url text unique
    check (legacy_url ~ '^/[^/[:space:]]' and position(chr(92) in legacy_url) = 0),
  check (status = 'draft' or published_at is not null)
);
create table public.timeline_events (
  id uuid primary key default gen_random_uuid(), semester integer not null check (semester > 0),
  title text not null, description text not null, first_seen date not null, last_seen date,
  sort_order integer not null default 0 check (sort_order >= 0), check (last_seen >= first_seen)
);
create table public.campaign_posts (
  campaign_id uuid references public.campaigns on delete cascade,
  post_id uuid references public.posts on delete cascade, primary key(campaign_id,post_id)
);

alter table public.ctf_events add column writeup_post_id uuid references public.posts on delete set null;
create index ctf_events_writeup on public.ctf_events(writeup_post_id);
create index campaign_posts_post on public.campaign_posts(post_id);


alter table public.posts add column is_sample boolean not null default false, add column is_public boolean not null default false,
  add check (length(slug) <= 160 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
alter table public.timeline_events add column is_sample boolean not null default false, add column is_public boolean not null default false;
alter table public.posts add column updated_at timestamptz not null default now();
alter table public.timeline_events add column updated_at timestamptz not null default now();
alter table public.campaign_posts add column updated_at timestamptz not null default now();

alter table public.posts
  add column source_date date,
  add column pinned boolean default false;


create index posts_publication on public.posts(published_at desc) where is_public and status <> 'draft';
create index timeline_by_order on public.timeline_events(sort_order) where is_public;

insert into public.posts
  select * from jsonb_populate_recordset(null::public.posts,(select content from private.redesign_content_archive where name = 'posts'));
insert into public.timeline_events
  select * from jsonb_populate_recordset(null::public.timeline_events,(select content from private.redesign_content_archive where name = 'timeline_events'));
insert into public.campaign_posts
  select legacy.* from jsonb_populate_recordset(null::public.campaign_posts,
    (select content from private.redesign_content_archive where name = 'campaign_posts')) legacy
  join public.campaigns current_campaign on current_campaign.id = legacy.campaign_id;
update public.ctf_events event set writeup_post_id = legacy.writeup_post_id
  from jsonb_to_recordset((select content from private.redesign_content_archive where name = 'ctf_writeup_references'))
    as legacy(id uuid, writeup_post_id uuid) where event.id = legacy.id;

do $$
declare name text;
begin
  foreach name in array array['posts','timeline_events','campaign_posts'] loop
    execute format('alter table public.%I enable row level security',name);
    execute format('revoke all on public.%I from public, anon, authenticated, service_role',name);
    execute format('grant select on public.%I to anon',name);
    execute format('grant select, insert, update, delete on public.%I to authenticated, service_role',name);
    execute format('create policy admin_access on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',name);
    execute format('create trigger touch before update on public.%I for each row execute function private.touch_updated_at()',name);
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function private.audit_content()',name);
  end loop;
end $$;
create policy published_rows on public.posts for select to anon, authenticated
  using (is_public and status in ('published','scheduled') and published_at <= now());
create policy published_rows on public.timeline_events for select to anon, authenticated using (is_public);
create policy published_rows on public.campaign_posts for select to anon, authenticated
  using (exists (select from public.campaigns c where c.id = campaign_id)
    and exists (select from public.posts p where p.id = post_id));

create function public.replace_campaign_links(campaign uuid, tools uuid[], posts uuid[])
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise insufficient_privilege; end if;
  if tools is null or posts is null or cardinality(tools)>32 or cardinality(posts)>32 then
    raise exception 'Invalid campaign links' using errcode='22023';
  end if;
  perform 1 from public.campaigns where id=campaign for update;
  if not found then raise no_data_found; end if;
  delete from public.campaign_tools where campaign_id=campaign and not (tool_id=any(tools));
  delete from public.campaign_posts where campaign_id=campaign and not (post_id=any(posts));
  insert into public.campaign_tools(campaign_id,tool_id)
    select campaign,id from unnest(tools) id on conflict do nothing;
  insert into public.campaign_posts(campaign_id,post_id)
    select campaign,id from unnest(posts) id on conflict do nothing;
end $$;
revoke all on function public.replace_campaign_links(uuid,uuid[],uuid[]) from public, anon, authenticated;
grant execute on function public.replace_campaign_links(uuid,uuid[],uuid[]) to authenticated;

-- A trusted operator can restore a backup into an empty content database.
create or replace function public.restore_portfolio(content jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
declare table_name text; occupied boolean;
  tables text[] := array['profile','skills','certifications','tools','campaigns','posts',
    'ctf_events','timeline_events','links','campaign_tools','campaign_posts','cv_versions'];
begin
  perform pg_advisory_xact_lock(5637143);
  if jsonb_typeof(content) is distinct from 'object' then raise exception 'Invalid content'; end if;
  foreach table_name in array tables loop
    if jsonb_typeof(content->table_name) is distinct from 'array' then raise exception 'Missing table: %',table_name; end if;
    execute format('select exists(select from public.%I)',table_name) into occupied;
    if occupied then raise exception 'Restore requires an empty content database'; end if;
  end loop;
  foreach table_name in array tables loop
    execute format('insert into public.%I select * from jsonb_populate_recordset(null::public.%I,$1)',table_name,table_name)
      using content->table_name;
  end loop;
end $$;
revoke all on function public.restore_portfolio(jsonb) from public, anon, authenticated;
grant execute on function public.restore_portfolio(jsonb) to service_role;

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
