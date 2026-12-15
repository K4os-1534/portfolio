-- Public rows are opt-in. Administration requires both the provisioned identity and MFA.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt()->>'aal' = 'aal2', false)
    and exists (select from private.admin_allowlist where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated, service_role;

alter table private.admin_allowlist enable row level security;
alter table private.rate_limits enable row level security;
alter table public.audit_log enable row level security;
revoke all on private.admin_allowlist, private.rate_limits, public.audit_log from public, anon, authenticated, service_role;
grant select on public.audit_log to authenticated, service_role;
create policy audit_reader on public.audit_log for select to authenticated using ((select public.is_admin()));

-- Rate limits are server-only. The caller supplies an HMAC and the fixed policy for its endpoint.
create function public.consume_rate_limit(key_hash text, max_hits integer, window_seconds integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n bigint; at_time timestamptz := clock_timestamp();
begin
  if max_hits is null or max_hits not between 1 and 100000 or window_seconds is null
     or window_seconds not between 1 and 86400 then raise exception 'invalid rate limit' using errcode='22023'; end if;
  insert into private.rate_limits as r values ($1,at_time + make_interval(secs=>$3),1)
  on conflict on constraint rate_limits_pkey do update set
    hits = case when r.expires_at <= at_time then 1 else least(r.hits + 1, $2::bigint + 1) end,
    expires_at = case when r.expires_at <= at_time then excluded.expires_at else r.expires_at end
  returning hits into n;
  return n <= max_hits;
end $$;
revoke all on function public.consume_rate_limit(text,integer,integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text,integer,integer) to service_role;
revoke all on all functions in schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;
grant execute on function private.web_url(text), private.valid_list(text[],boolean) to authenticated, service_role;

do $$
declare t text; visibility text;
begin
  foreach t in array array['profile','skills','certifications','ctf_events','tools','campaigns','posts','timeline_events','links','campaign_tools','campaign_posts'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public, anon, authenticated, service_role',t);
    execute format('grant select on public.%I to anon',t);
    execute format('grant select, insert, update, delete on public.%I to authenticated, service_role',t);
    visibility := case t
      when 'posts' then 'is_public and status in (''published'',''scheduled'') and published_at <= now()'
      when 'campaign_tools' then 'exists (select from public.campaigns c where c.id = campaign_id)
        and exists (select from public.tools t where t.id = tool_id)'
      when 'campaign_posts' then 'exists (select from public.campaigns c where c.id = campaign_id)
        and exists (select from public.posts p where p.id = post_id)'
      else 'is_public' end;
    execute format('create policy published_rows on public.%I for select to anon, authenticated using (%s)',t,visibility);
    execute format('create policy admin_access on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',t);
  end loop;
end $$;

-- Use separate buckets for published media, unpublished media, and private CV versions.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
  ('portfolio-public','portfolio-public',true,10485760,array['image/png','image/jpeg','image/webp','image/avif','video/mp4']),
  ('portfolio-drafts','portfolio-drafts',false,10485760,array['image/png','image/jpeg','image/webp','image/avif','video/mp4']),
  ('portfolio-cv','portfolio-cv',false,5242880,array['application/pdf']);

create policy published_media on storage.objects for select to anon, authenticated
  using (bucket_id = 'portfolio-public');
create policy admin_media on storage.objects for all to authenticated
  using (bucket_id in ('portfolio-public','portfolio-drafts','portfolio-cv') and (select public.is_admin()))
  with check (bucket_id in ('portfolio-public','portfolio-drafts','portfolio-cv') and (select public.is_admin()));

create function public.is_admin_identity() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select from private.admin_allowlist a join auth.sessions s on s.user_id=a.user_id
    where a.user_id=auth.uid() and s.id::text=auth.jwt()->>'session_id'
      and (s.not_after is null or s.not_after > now())
  );
$$;
revoke all on function public.is_admin_identity() from public, anon, authenticated;
grant execute on function public.is_admin_identity() to authenticated, service_role;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt()->>'aal'='aal2',false) and public.is_admin_identity();
$$;

create table public.cv_versions (
  id uuid primary key default gen_random_uuid(),
  label text not null check (length(label) between 1 and 160),
  object_path text not null unique,
  sha256 text not null check (sha256 ~ '^[a-f0-9]{64}$'),
  active boolean not null default false,
  updated_at timestamptz not null default now()
);
create unique index cv_single_active on public.cv_versions ((true)) where active;
alter table public.cv_versions enable row level security;
revoke all on public.cv_versions from public, anon, authenticated, service_role;
grant select, insert, update, delete on public.cv_versions to authenticated, service_role;
create policy admin_access on public.cv_versions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create trigger touch before update on public.cv_versions for each row execute function private.touch_updated_at();
create trigger audit after insert or update or delete on public.cv_versions for each row execute function private.audit_content();

create function public.publish_cv(version uuid) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise insufficient_privilege; end if;
  perform pg_advisory_xact_lock(5637142);
  if not exists(select from public.cv_versions where id=version) then raise no_data_found; end if;
  update public.cv_versions set active=false where active and id<>version;
  update public.cv_versions set active=true where id=version and not active;
end $$;
revoke all on function public.publish_cv(uuid) from public, anon, authenticated;
grant execute on function public.publish_cv(uuid) to authenticated;

create function public.reorder_certificates(ordered uuid[]) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise insufficient_privilege; end if;
  if ordered is null or cardinality(ordered) not between 1 and 1000
    or (select count(*) from public.certifications where id=any(ordered))<>cardinality(ordered)
    then raise exception 'Invalid certificate order' using errcode='22023'; end if;
  update public.certifications c set sort_order=position-1
  from unnest(ordered) with ordinality as ranks(id,position)
  where c.id=ranks.id and c.sort_order<>position-1;
end $$;
revoke all on function public.reorder_certificates(uuid[]) from public, anon, authenticated;
grant execute on function public.reorder_certificates(uuid[]) to authenticated;

create function private.audit_storage() returns trigger
language plpgsql security definer set search_path = '' as $$
declare old_row jsonb := to_jsonb(old); new_row jsonb := to_jsonb(new);
begin
  if coalesce(new_row->>'bucket_id',old_row->>'bucket_id') in ('portfolio-public','portfolio-drafts','portfolio-cv') then
    insert into public.audit_log(actor,operation,table_name,before_summary,after_summary)
    values(auth.uid(),tg_op,'storage.objects',
      case when old_row is not null then jsonb_build_object('bucket',old_row->>'bucket_id','name',old_row->>'name') end,
      case when new_row is not null then jsonb_build_object('bucket',new_row->>'bucket_id','name',new_row->>'name') end);
  end if;
  return null;
end $$;
revoke all on function private.audit_storage() from public, anon, authenticated;
create trigger portfolio_audit after insert or update or delete on storage.objects
  for each row execute function private.audit_storage();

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
create function public.restore_portfolio(content jsonb) returns void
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

begin;

lock table public.posts, public.timeline_events, public.campaign_posts, public.ctf_events in access exclusive mode;

create table if not exists private.redesign_content_archive (
  name text primary key,
  content jsonb not null check (jsonb_typeof(content) = 'array'),
  archived_at timestamptz not null default now()
);
alter table private.redesign_content_archive enable row level security;
revoke all on private.redesign_content_archive from public, anon, authenticated, service_role;

insert into private.redesign_content_archive(name, content) values
  ('posts', (select coalesce(jsonb_agg(to_jsonb(row) order by id),'[]'::jsonb) from public.posts row)),
  ('timeline_events', (select coalesce(jsonb_agg(to_jsonb(row) order by id),'[]'::jsonb) from public.timeline_events row)),
  ('campaign_posts', (select coalesce(jsonb_agg(to_jsonb(row) order by campaign_id,post_id),'[]'::jsonb) from public.campaign_posts row)),
  ('ctf_writeup_references', (select coalesce(jsonb_agg(jsonb_build_object('id',id,'writeup_post_id',writeup_post_id) order by id),'[]'::jsonb)
    from public.ctf_events where writeup_post_id is not null))
on conflict(name) do update set content = excluded.content, archived_at = now();

select public.migrate_writeup_relationships();
drop function public.migrate_writeup_relationships();
drop function public.replace_campaign_links(uuid,uuid[],uuid[]);
drop index public.ctf_events_writeup;
alter table public.ctf_events drop column writeup_post_id;
drop table public.campaign_posts, public.timeline_events, public.posts;
drop type public.post_status;

create function public.replace_campaign_links(campaign uuid, tools uuid[], cards uuid[])
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise insufficient_privilege; end if;
  if tools is null or cards is null or cardinality(tools)>32 or cardinality(cards)>32 then
    raise exception 'Invalid project links' using errcode='22023';
  end if;
  perform 1 from public.campaigns where id=campaign for update;
  if not found then raise no_data_found; end if;
  delete from public.campaign_tools where campaign_id=campaign and not (tool_id=any(tools));
  delete from public.campaign_blog_cards where campaign_id=campaign and not (blog_card_id=any(cards));
  insert into public.campaign_tools(campaign_id,tool_id)
    select campaign,id from unnest(tools) id on conflict do nothing;
  insert into public.campaign_blog_cards(campaign_id,blog_card_id)
    select campaign,id from unnest(cards) id on conflict do nothing;
end $$;
revoke all on function public.replace_campaign_links(uuid,uuid[],uuid[]) from public, anon, authenticated;
grant execute on function public.replace_campaign_links(uuid,uuid[],uuid[]) to authenticated;

create or replace function public.restore_portfolio(content jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
declare table_name text; occupied boolean;
  tables text[] := array['profile','skills','certifications','tools','campaigns','blog_cards',
    'ctf_events','links','campaign_tools','campaign_blog_cards','cv_versions'];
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

commit;

create function public.hide_sample_content() returns integer
language plpgsql security invoker set search_path = '' as $$
declare
  affected integer;
  total integer := 0;
  target text;
begin
  if not public.is_admin() then raise insufficient_privilege; end if;

  foreach target in array array['profile','skills','certifications','ctf_events','tools','campaigns','links'] loop
    execute format('update public.%I set is_public=false where is_sample and is_public', target);
    get diagnostics affected = row_count;
    total := total + affected;
  end loop;
  update public.blog_cards set published=false where is_sample and published;
  get diagnostics affected = row_count;
  return total + affected;
end $$;

revoke all on function public.hide_sample_content() from public, anon, authenticated;
grant execute on function public.hide_sample_content() to authenticated;

create function public.reorder_writeups(ordered uuid[], versions timestamptz[])
returns setof public.blog_cards
language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise insufficient_privilege; end if;
  if ordered is null or versions is null or cardinality(ordered) not between 1 and 1000
    or cardinality(ordered) <> cardinality(versions)
    or (select count(distinct item) from unnest(ordered) as ids(item)) <> cardinality(ordered)
    or array_position(versions, null) is not null
    then raise exception 'Invalid writeup order' using errcode='22023'; end if;

  -- Serialize against concurrent writes and require the exact snapshot the caller sorted.
  lock table public.blog_cards in share row exclusive mode;
  if (select count(*) from public.blog_cards) <> cardinality(ordered)
    or (select count(*) from public.blog_cards c join unnest(ordered, versions) as expected(id, stamp)
          on c.id=expected.id and c.updated_at=expected.stamp) <> cardinality(ordered)
    then raise exception 'Writeups changed during reorder' using errcode='40001'; end if;

  update public.blog_cards c set sort_order=(ranks.position - 1)::integer
  from unnest(ordered) with ordinality as ranks(id, position)
  where c.id=ranks.id and c.sort_order<>ranks.position - 1;

  return query select c.* from public.blog_cards c order by c.sort_order, c.id;
end $$;

revoke all on function public.reorder_writeups(uuid[], timestamptz[]) from public, anon, authenticated;
grant execute on function public.reorder_writeups(uuid[], timestamptz[]) to authenticated;
