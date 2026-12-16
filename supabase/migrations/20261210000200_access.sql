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
