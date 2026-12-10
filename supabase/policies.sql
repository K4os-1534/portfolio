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
