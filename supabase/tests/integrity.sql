\set ON_ERROR_STOP on
begin;
create function pg_temp.reject(stmt text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'Accepted invalid input: %',stmt;
exception when check_violation or invalid_text_representation or foreign_key_violation or unique_violation then null;
end $$;
select pg_temp.reject('update public.certifications set image_path=''missing-alt.png'', image_alt=null');
select pg_temp.reject('update public.skills set confidence=-1');
select pg_temp.reject('update public.skills set confidence=6');
select pg_temp.reject('update public.campaigns set impact=''unknown''');
select pg_temp.reject('update public.tools set repo_url=''javascript:example''');
select pg_temp.reject('update public.campaigns set links=array[''invalid'']');
select pg_temp.reject('update public.tools set features=array_fill(''x''::text,array[33])');
select pg_temp.reject('update public.blog_cards set title=repeat(''x'',81)');
select pg_temp.reject('update public.blog_cards set description=repeat(''x'',161)');
select pg_temp.reject('update public.blog_cards set url=''http://example.com/article''');
select pg_temp.reject('update public.blog_cards set motif=''unrecognized''');
select pg_temp.reject('update public.blog_cards set cover_path=''drafts/example.png'', published=true');
select pg_temp.reject('update public.ctf_events set writeup_blog_card_id=gen_random_uuid()');
select pg_temp.reject('insert into public.profile(tagline,summary,motivation,origin) values(''a'',''b'',''c'',''d'')');

do $$
declare target uuid; stamp timestamptz; before_count bigint; entry public.audit_log;
begin
  select id,updated_at into strict target,stamp from public.skills limit 1;
  select count(*) into before_count from public.audit_log;
  update public.skills set name='SAMPLE revised skill' where id=target;
  if (select updated_at from public.skills where id=target) <= stamp then raise exception 'Timestamp failed'; end if;
  if (select count(*) from public.audit_log) <> before_count+1 then raise exception 'Missing audit entry'; end if;
  select * into strict entry from public.audit_log order by id desc limit 1;
  if entry.operation <> 'UPDATE' or entry.table_name <> 'skills' or entry.before_summary = entry.after_summary
     or entry.after_summary->>'label' <> 'SAMPLE revised skill' then raise exception 'Audit summary failed'; end if;
  update public.skills set evidence_note='SAMPLE revised private evidence' where id=target;
  select * into strict entry from public.audit_log order by id desc limit 1;
  if entry.after_summary -> 'changed_fields' <> '["evidence_note"]'::jsonb
     or entry.after_summary ? 'evidence_note' then raise exception 'Audit redaction failed'; end if;

  update public.profile set origin='SAMPLE origin';
  if (select last_updated from public.profile) <> current_date then raise exception 'Profile date failed'; end if;

  select blog_card_id into strict target from public.campaign_blog_cards limit 1;
  update public.blog_cards set published=false where id=target;
  update public.tools set is_public=false;
  set local role anon;
  if exists(select from public.campaign_blog_cards) or exists(select from public.campaign_tools)
     then raise exception 'Hidden relationship endpoint was exposed'; end if;
  reset role;
  update public.ctf_events set writeup_blog_card_id=target;
  delete from public.blog_cards where id=target;
  if exists(select from public.ctf_events where writeup_blog_card_id is not null)
     or exists(select from public.campaign_blog_cards where blog_card_id=target) then raise exception 'Writeup FK action failed'; end if;
  delete from public.tools;
  if exists(select from public.campaign_tools) then raise exception 'Tool FK action failed'; end if;
end $$;

rollback;
