create schema private;
revoke all on schema private from public, anon, authenticated;
revoke create on schema public from public, anon, authenticated;

create type public.post_status as enum ('draft', 'published', 'scheduled');
create type public.impact_level as enum ('low', 'medium', 'high');
create type public.certificate_kind as enum ('professional', 'ctf');

create function private.web_url(value text) returns boolean
language sql immutable strict set search_path = '' as $$
  select length(value) <= 2048
     and value ~ '^https://[a-zA-Z0-9]([a-zA-Z0-9.-]*[a-zA-Z0-9])?([/:?#][^[:space:][:cntrl:]]*)?$'
     and position(chr(92) in value) = 0;
$$;
create function private.valid_list(items text[], urls boolean default false) returns boolean
language sql immutable strict set search_path = '' as $$
  select cardinality(items) <= 32 and coalesce(array_ndims(items),1) = 1
    and not exists (select from unnest(items) v where v is null or length(trim(v)) = 0
      or length(v) > 2048 or (urls and not private.web_url(v)));
$$;

create table public.profile (
  id uuid primary key default gen_random_uuid(),
  tagline text not null, summary text not null, motivation text not null, origin text not null,
  avatar_path text, last_updated date not null default current_date
);
create unique index profile_single_row on public.profile ((true));

create table public.skills (
  id uuid primary key default gen_random_uuid(), name text not null, tactic text not null,
  confidence smallint not null check (confidence between 1 and 5),
  evidence_note text not null, sort_order integer not null default 0 check (sort_order >= 0)
);
create table public.certifications (
  id uuid primary key default gen_random_uuid(), name text not null, issuer text not null,
  issued_on date, verify_url text check (private.web_url(verify_url)), image_path text,
  kind public.certificate_kind not null, sort_order integer not null default 0 check (sort_order >= 0)
);
create table public.tools (
  id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null,
  purpose text not null, language text not null, features text[] not null default '{}' check (private.valid_list(features)),
  repo_url text check (private.web_url(repo_url)), demo_media_path text, status text not null,
  long_description_md text not null
);
create table public.campaigns (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  objective text not null, approach text not null, outcome text not null, impact public.impact_level not null,
  links text[] not null default '{}' check (private.valid_list(links,true))
);
create table public.posts (
  id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null,
  excerpt text not null, content_md text not null, tags text[] not null default '{}' check (private.valid_list(tags)),
  cover_path text, status public.post_status not null default 'draft', published_at timestamptz,
  reading_time integer not null check (reading_time > 0), legacy_url text unique
    check (legacy_url ~ '^/[^/[:space:]]' and position(chr(92) in legacy_url) = 0),
  check (status = 'draft' or published_at is not null)
);
create table public.ctf_events (
  id uuid primary key default gen_random_uuid(), name text not null, year integer not null check (year between 1970 and 9999),
  team text, rank integer check (rank > 0), platform text, certificate_image_path text,
  writeup_post_id uuid references public.posts on delete set null
);
create table public.timeline_events (
  id uuid primary key default gen_random_uuid(), semester integer not null check (semester > 0),
  title text not null, description text not null, first_seen date not null, last_seen date,
  sort_order integer not null default 0 check (sort_order >= 0), check (last_seen >= first_seen)
);
create table public.links (
  id uuid primary key default gen_random_uuid(), label text not null, kind text not null,
  url text check (private.web_url(url)), email_fragments text[],
  check ((kind = 'email' and url is null and email_fragments is not null and cardinality(email_fragments) between 2 and 8
    and private.valid_list(email_fragments) and position('@' in array_to_string(email_fragments,'')) = 0)
    or (kind <> 'email' and url is not null and email_fragments is null))
);
create table public.campaign_tools (
  campaign_id uuid references public.campaigns on delete cascade,
  tool_id uuid references public.tools on delete cascade, primary key(campaign_id,tool_id)
);
create table public.campaign_posts (
  campaign_id uuid references public.campaigns on delete cascade,
  post_id uuid references public.posts on delete cascade, primary key(campaign_id,post_id)
);
create index campaign_tools_tool on public.campaign_tools(tool_id);
create index campaign_posts_post on public.campaign_posts(post_id);
create index ctf_events_writeup on public.ctf_events(writeup_post_id);

create table private.admin_allowlist (
  user_id uuid primary key references auth.users on delete cascade
);
create unique index sole_admin on private.admin_allowlist ((true));
create table private.rate_limits (
  key_hash text primary key check (key_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null, hits bigint not null check (hits > 0)
);
create index rate_limits_expiry on private.rate_limits(expires_at);

create table public.audit_log (
  id bigint generated always as identity primary key, occurred_at timestamptz not null default clock_timestamp(),
  actor uuid, operation text not null check (operation in ('INSERT','UPDATE','DELETE')),
  table_name text not null, before_summary jsonb, after_summary jsonb
);

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  if tg_table_name = 'profile' then new.last_updated := current_date; end if;
  return new;
end $$;

-- Store identifiers and short identifying labels. Long markdown and private contact data stay out of the log.
create function private.audit_summary(row_data jsonb) returns jsonb
language sql immutable strict set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('id',row_data->'id','campaign_id',row_data->'campaign_id',
    'tool_id',row_data->'tool_id','post_id',row_data->'post_id','label',
    left(coalesce(row_data->>'title',row_data->>'name',row_data->>'tagline',row_data->>'label'),120),
    'is_public',row_data->'is_public','status',row_data->'status'));
$$;
create function private.audit_content() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  old_row jsonb := to_jsonb(old);
  new_row jsonb := to_jsonb(new);
  summary jsonb := private.audit_summary(new_row);
  changed_fields jsonb;
begin
  if tg_op = 'UPDATE' then
    select coalesce(jsonb_agg(field order by field), '[]'::jsonb) into changed_fields
      from jsonb_object_keys(new_row) field
      where field <> 'updated_at' and old_row->field is distinct from new_row->field;
    summary := summary || jsonb_build_object('changed_fields', changed_fields);
  end if;
  insert into public.audit_log(actor,operation,table_name,before_summary,after_summary)
  values(auth.uid(),tg_op,tg_table_name,private.audit_summary(old_row),summary);
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['profile','skills','certifications','ctf_events','tools','campaigns','posts','timeline_events','links'] loop
    execute format('alter table public.%I add column is_sample boolean not null default false, add column is_public boolean not null default false',t);
    if t in ('tools','campaigns','posts') then
      execute format('alter table public.%I add check (length(slug) <= 160 and slug ~ %L)',t,'^[a-z0-9]+(-[a-z0-9]+)*$');
    end if;
  end loop;
  foreach t in array array['profile','skills','certifications','ctf_events','tools','campaigns','posts','timeline_events','links','campaign_tools','campaign_posts'] loop
    execute format('alter table public.%I add column updated_at timestamptz not null default now()',t);
    execute format('create trigger touch before update on public.%I for each row execute function private.touch_updated_at()',t);
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function private.audit_content()',t);
  end loop;
end $$;
create index posts_publication on public.posts(published_at desc) where is_public and status <> 'draft';
create index skills_by_tactic on public.skills(tactic,sort_order) where is_public;
create index certificates_by_kind on public.certifications(kind,sort_order) where is_public;
create index timeline_by_order on public.timeline_events(sort_order) where is_public;
create index audit_by_time on public.audit_log(occurred_at desc);
