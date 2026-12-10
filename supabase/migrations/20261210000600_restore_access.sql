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
