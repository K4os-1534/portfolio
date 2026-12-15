-- Run on the local seeded database as postgres. Every change is rolled back.
\set ON_ERROR_STOP on
begin;
set local search_path = public,pg_catalog;
insert into auth.users(id) values ('dec00000-0000-0000-0000-000000000001');
insert into auth.sessions(id,user_id) values ('dec00000-0000-0000-0000-000000000003','dec00000-0000-0000-0000-000000000001');
delete from private.admin_allowlist;
insert into private.admin_allowlist values ('dec00000-0000-0000-0000-000000000001');

create function pg_temp.rows_are(stmt text, expected integer, allow_denied boolean default false)
returns void language plpgsql as $$
declare n bigint;
begin
  begin
    execute stmt;
    get diagnostics n = row_count;
  exception when insufficient_privilege then
    if allow_denied and expected = 0 then return; end if;
    raise;
  end;
  if n <> expected then raise exception 'Expected % rows, got % for %',expected,n,stmt; end if;
end $$;

do $$
declare
  t text; persona text; db_role text; uid text; aal text;
  can_edit boolean; row_data jsonb; n integer; predicate text; source text;
  ordered uuid[]; versions timestamptz[]; sample_total integer;
  owner_before bigint; owner_after bigint;
  content_tables text[] := array['profile','skills','certifications','ctf_events','tools','campaigns','blog_cards','links','campaign_tools','campaign_blog_cards'];
begin
  -- Fail closed if a new application table is added without a role test.
  if (select count(*) from pg_tables where schemaname in ('public','private')) <> cardinality(content_tables)+5 then
    raise exception 'Review table coverage'; end if;
  if exists(select from pg_tables where schemaname in ('public','private') and not rowsecurity)
    then raise exception 'RLS disabled'; end if;
  foreach persona in array array['anon','user','admin-aal1','admin-aal2','service_role'] loop
    db_role := case when persona in ('anon','service_role') then persona else 'authenticated' end;
    uid := case when persona like 'admin-%' then 'dec00000-0000-0000-0000-000000000001'
                when persona='user' then 'dec00000-0000-0000-0000-000000000002' end;
    -- Even an ordinary user who completed MFA is not an administrator.
    aal := case when persona in ('admin-aal2','user') then 'aal2' else 'aal1' end;
    perform set_config('request.jwt.claims',jsonb_strip_nulls(jsonb_build_object('sub',uid,'aal',aal,'role',db_role,'session_id','dec00000-0000-0000-0000-000000000003'))::text,true);
    can_edit := persona in ('admin-aal2','service_role');
    foreach t in array content_tables loop
      select case t when 'campaign_tools' then 'campaign_id,tool_id' when 'campaign_blog_cards' then 'campaign_id,blog_card_id' else 'id' end into source;
      execute format('select to_jsonb(r) from public.%I r order by %s limit 1',t,source) into strict row_data;
      select string_agg(format('%I=%L',key,row_data->>key),' and ') into predicate from unnest(string_to_array(source,',')) key;
      begin
        execute format('set local role %I',db_role);
        perform pg_temp.rows_are(format('select 1 from public.%I where %s',t,predicate),1);
        perform pg_temp.rows_are(format('update public.%I set updated_at=updated_at where %s',t,predicate),can_edit::int,true);
        perform pg_temp.rows_are(format('delete from public.%I where %s',t,predicate),can_edit::int,true);
        perform pg_temp.rows_are(format('insert into public.%I select * from jsonb_populate_record(null::public.%I,%L)',t,t,row_data),can_edit::int,true);
        reset role;
        if t in ('campaign_tools','campaign_blog_cards') then
          update public.campaigns set is_public=false;
        elsif t='blog_cards' then
          update public.blog_cards set published=false;
        else
          execute format('update public.%I set is_public=false',t);
        end if;
        execute format('set local role %I',db_role);
        perform pg_temp.rows_are(format('select 1 from public.%I where %s',t,predicate),can_edit::int);
        raise sqlstate 'P0901' using message='rollback role case';
      exception when sqlstate 'P0901' then null;
      end;
    end loop;

    execute format('set local role %I',db_role);
    begin
      perform pg_temp.rows_are(
        'insert into public.cv_versions(label,object_path,sha256) values (''SAMPLE CV'',''sample.pdf'',repeat(''a'',64))',
        can_edit::int,true);
      perform pg_temp.rows_are('select 1 from public.cv_versions',can_edit::int,true);
      perform pg_temp.rows_are('update public.cv_versions set label=label',can_edit::int,true);
      perform pg_temp.rows_are('delete from public.cv_versions',can_edit::int,true);
      raise sqlstate 'P0901' using message='rollback CV check';
    exception when sqlstate 'P0901' then null;
    end;
    reset role;

    -- Operational tables are writable only through their privileged functions or provisioning SQL.
    execute format('set local role %I',db_role);
    foreach t in array array['private.admin_allowlist','private.rate_limits','private.redesign_content_archive','public.audit_log'] loop
      perform pg_temp.rows_are(format('select 1 from %s limit 1',t),(can_edit and t='public.audit_log')::int,true);
      perform pg_temp.rows_are(format('delete from %s',t),0,true);
      begin
        execute format('insert into %s default values',t);
        raise exception 'Unexpected insert on %',t;
      exception when insufficient_privilege then null; end;
      begin
        execute case t when 'private.admin_allowlist' then 'update private.admin_allowlist set user_id=user_id'
          when 'private.rate_limits' then 'update private.rate_limits set hits=hits'
          when 'private.redesign_content_archive' then 'update private.redesign_content_archive set content=content'
          else 'update public.audit_log set operation=operation' end;
        raise exception 'Unexpected update on %',t;
      exception when insufficient_privilege then null; end;
    end loop;
    if persona='service_role' then
      if not public.consume_rate_limit(repeat('a',64),1,60) or public.consume_rate_limit(repeat('a',64),1,60)
        then raise exception 'Rate limit boundary failed'; end if;
    else
      begin
        perform public.consume_rate_limit(repeat('a',64),1,60);
        raise exception 'Rate limit RPC exposed';
      exception when insufficient_privilege then null; end;
    end if;
    if persona='admin-aal2' then
      select array_agg(id order by sort_order desc,id desc), array_agg(updated_at order by sort_order desc,id desc)
        into ordered,versions from public.blog_cards;
      begin
        perform public.reorder_writeups(ordered,versions);
        if (select array_agg(id order by sort_order,id) from public.blog_cards) <> ordered
          then raise exception 'Writeup order did not persist'; end if;
        begin
          perform public.reorder_writeups(ordered, array_fill('2000-01-01'::timestamptz,array[cardinality(ordered)]));
          raise exception 'Stale writeup versions accepted';
        exception when serialization_failure then null; end;
        begin
          perform public.reorder_writeups(array[ordered[1],ordered[1]], array[versions[1],versions[1]]);
          raise exception 'Duplicate writeup IDs accepted';
        exception when invalid_parameter_value then null; end;
        sample_total := 0;
        foreach t in array array['profile','skills','certifications','ctf_events','tools','campaigns','links','blog_cards'] loop
          source := case when t='blog_cards' then 'published' else 'is_public' end;
          execute format('select count(*) from public.%I where is_sample and %I',t,source) into n;
          sample_total := sample_total + n;
        end loop;
        select count(*) into owner_before from public.blog_cards where published and not is_sample;
        if public.hide_sample_content() <> sample_total or public.hide_sample_content() <> 0
          then raise exception 'Hide samples count or retry failed'; end if;
        foreach t in array array['profile','skills','certifications','ctf_events','tools','campaigns','links','blog_cards'] loop
          source := case when t='blog_cards' then 'published' else 'is_public' end;
          perform pg_temp.rows_are(format('select 1 from public.%I where is_sample and %I',t,source),0);
        end loop;
        select count(*) into owner_after from public.blog_cards where published and not is_sample;
        if owner_before<>owner_after then raise exception 'Owner visibility changed'; end if;
        raise sqlstate 'P0901' using message='rollback admin workflow checks';
      exception when sqlstate 'P0901' then null;
      end;
    else
      begin
        perform public.hide_sample_content();
        raise exception 'Hide samples RPC exposed';
      exception when insufficient_privilege then null; end;
      begin
        perform public.reorder_writeups(null,null);
        raise exception 'Writeup reorder RPC exposed';
      exception when insufficient_privilege then null; end;
    end if;

    reset role;
    raise notice 'PASS %: 10 content and relationship tables, 4 operational tables and RPC',persona;
  end loop;
end $$;
rollback;
