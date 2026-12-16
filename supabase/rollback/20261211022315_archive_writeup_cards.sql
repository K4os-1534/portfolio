begin;

lock table public.blog_cards, public.campaign_blog_cards, public.ctf_events in access exclusive mode;

create table if not exists private.redesign_content_archive (
  name text primary key,
  content jsonb not null check (jsonb_typeof(content) = 'array'),
  archived_at timestamptz not null default now()
);
alter table private.redesign_content_archive enable row level security;
revoke all on private.redesign_content_archive from public, anon, authenticated, service_role;

insert into private.redesign_content_archive(name, content) values
  ('rollback_blog_cards', (select coalesce(jsonb_agg(to_jsonb(row) order by id),'[]'::jsonb) from public.blog_cards row)),
  ('rollback_campaign_blog_cards', (select coalesce(jsonb_agg(to_jsonb(row) order by campaign_id,blog_card_id),'[]'::jsonb) from public.campaign_blog_cards row)),
  ('rollback_ctf_card_references', (select coalesce(jsonb_agg(jsonb_build_object('id',id,'writeup_blog_card_id',writeup_blog_card_id) order by id),'[]'::jsonb)
    from public.ctf_events where writeup_blog_card_id is not null))
on conflict(name) do update set content = excluded.content, archived_at = now();

drop function public.migrate_writeup_relationships();
drop index public.ctf_events_blog_card;
alter table public.ctf_events drop column writeup_blog_card_id;
drop table public.campaign_blog_cards, public.blog_cards;
drop type public.writeup_motif;

commit;
