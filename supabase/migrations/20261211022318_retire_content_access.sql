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
