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
