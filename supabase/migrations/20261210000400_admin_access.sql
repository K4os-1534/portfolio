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
