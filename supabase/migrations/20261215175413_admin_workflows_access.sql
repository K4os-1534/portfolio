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
