-- Player-controlled public pin shelves. No new table is exposed to the API.
begin;
alter table vk_private.social_players
 add column wanted_pins text[] not null default '{}',
 add column offered_pins text[] not null default '{}',
 add column accepts_trades boolean not null default true,
 add column shares_room boolean not null default false,
 add constraint community_shelves_limit check (cardinality(wanted_pins)<=5 and cardinality(offered_pins)<=5);
create index completed_sent_by_player on vk_private.pin_trades(sender,completed_at desc) where phase='completed';
create index completed_received_by_player on vk_private.pin_trades(recipient,completed_at desc) where phase='completed';

-- A paused inbox rejects new invitations, even from an older client. A swap
-- already under review still goes through the normal edit/confirm protocol.
create function vk_private.check_trade_inbox() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if exists(select from vk_private.social_players where user_id=new.recipient and not accepts_trades) then
  raise exception 'Trade invitations paused' using errcode='PT409';
 end if;
 return new;
end $$;
revoke all on function vk_private.check_trade_inbox() from public,anon,authenticated;
create trigger check_trade_inbox before insert on vk_private.pin_trades
 for each row execute function vk_private.check_trade_inbox();

-- Prune shelves on actual ownership changes, including purchases and trades.
create function vk_private.refresh_pin_shelves() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 update vk_private.social_players set
  wanted_pins=array(select x from unnest(wanted_pins) with ordinality q(x,n) where not x=any(new.pins) order by n),
  offered_pins=array(select x from unnest(offered_pins) with ordinality q(x,n) where x=any(new.pins) order by n)
 where user_id=new.user_id and (wanted_pins && new.pins or not offered_pins <@ new.pins);
 return new;
end $$;
revoke all on function vk_private.refresh_pin_shelves() from public,anon,authenticated;
create trigger refresh_pin_shelves after update of pins on vk_private.profiles
 for each row when (old.pins is distinct from new.pins) execute function vk_private.refresh_pin_shelves();

create function vk_private.park_community(op text,peer uuid,wanted text[],offering text[],accepts boolean,sharing boolean)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
 u uuid:=vk_private.social_identity(); target uuid:=u; result jsonb; t timestamptz:=clock_timestamp();
 owned text[]; valid_offer boolean; trading boolean; missing constant jsonb:='{"status":"unavailable"}';
begin
 select trading_enabled into trading from vk_private.online_settings where id;
 if op in ('rooms','join') then
  -- Only mutual friends who opted in. Return a public area, never a position.
  select coalesce(jsonb_agg(jsonb_build_object('id',sp.player_id,'room',pr.zone,
    'area',case when pr.zone='park' and pr.z < -87 then 'fantasyland' else pr.zone end)),'[]') into result
  from vk_private.social_friends f
  join vk_private.social_players sp on sp.user_id=case when f.user_low=u then f.user_high else f.user_low end
  join vk_private.social_presence pr using(user_id)
  join vk_private.profiles p using(user_id)
  where u in(f.user_low,f.user_high) and f.accepted and sp.shares_room
   and pr.updated_at>t-interval '18 seconds' and p.avatar is not null and p.suspended_at is null
   and not vk_private.social_blocked(u,sp.user_id)
   and (op='rooms' or (sp.player_id=peer and exists(select from vk_private.social_presence me
    where me.user_id=u and me.updated_at>t-interval '18 seconds')
    and not exists(select from vk_private.pin_trades pt where u in(pt.sender,pt.recipient)
     and pt.phase<>'completed' and pt.expires_at>t and vk_private.trade_live(pt.sender,pt.recipient,pt.zone,t))));
  if op='join' and jsonb_array_length(result)<>1 then return missing;end if;
  return jsonb_build_object('status','ok','rooms',result);
 elsif op='history' then
  -- Private, direction-correct receipts. Never expose trade or account IDs.
  select coalesce(jsonb_agg(to_jsonb(r) order by r."at" desc),'[]') into result from (
   select tr.completed_at as "at",
    case when p.suspended_at is null and not vk_private.social_blocked(u,p.user_id)
     then vk_private.social_nickname(p.avatar) else 'Park Guest' end as nickname,
    case when tr.sender=u then tr.offered else tr.requested end as gave,
    case when tr.sender=u then tr.requested else tr.offered end as received
   from vk_private.pin_trades tr join vk_private.profiles p on p.user_id=case when tr.sender=u then tr.recipient else tr.sender end
   where tr.phase='completed' and u in(tr.sender,tr.recipient)
   order by tr.completed_at desc,tr.id limit 20
  ) r;
  return jsonb_build_object('status','ok','history',result);
 elsif op='save' and peer is null then
  select p.pins,vk_private.trade_owns(p,offering) into owned,valid_offer from vk_private.profiles p where p.user_id=u;
  if wanted is null or offering is null or accepts is null or sharing is null
   or coalesce(array_ndims(wanted),1)<>1 or coalesce(array_ndims(offering),1)<>1
   or cardinality(wanted)>5 or cardinality(offering)>5
   or cardinality(wanted)+cardinality(offering)<>(select count(distinct x) from unnest(wanted||offering) x)
   or exists(select from unnest(wanted||offering) x where vk_private.tradeable_pin(x) is not true)
   or wanted && owned or valid_offer is not true then return '{"status":"invalid"}';end if;
  update vk_private.social_players set wanted_pins=wanted,offered_pins=offering,accepts_trades=accepts,shares_room=sharing where user_id=u;
 elsif op='card' then
  if peer is not null then
   select sp.user_id into target from vk_private.social_players sp
   join vk_private.social_presence pr using(user_id)
   where sp.player_id=peer and sp.user_id<>u and vk_private.trade_live(u,sp.user_id,pr.zone,t);
   if target is null then return missing;end if;
  end if;
 else return '{"status":"invalid"}';end if;

 select jsonb_build_object(
  'status','ok','id',s.player_id,'trading',trading,'accepts',s.accepts_trades,
  'trader',exists(select from vk_private.pin_trades h where target in(h.sender,h.recipient) and h.phase='completed'),
  'wanted',array(select x from unnest(s.wanted_pins) with ordinality q(x,n)
    where vk_private.tradeable_pin(x) and not x=any(p.pins) order by n),
  'offering',array(select x from unnest(s.offered_pins) with ordinality q(x,n)
    where vk_private.tradeable_pin(x) and x=any(p.pins) and x=any(p.owned_items) order by n))
  ||case when u=target then jsonb_build_object('sharing',s.shares_room) else '{}'::jsonb end into result
 from vk_private.social_players s join vk_private.profiles p using(user_id) where s.user_id=target;
 return coalesce(result,missing);
end $$;
revoke all on function vk_private.park_community(text,uuid,text[],text[],boolean,boolean) from public,anon,authenticated;
grant execute on function vk_private.park_community(text,uuid,text[],text[],boolean,boolean) to authenticated;
-- Parsed at creation so the invoker needs no USAGE grant on the private schema.
create function public.vk_community(p_action text,p_player_id uuid default null,p_wanted text[] default null,
 p_offering text[] default null,p_accepts boolean default null,p_sharing boolean default null)
returns jsonb language sql security invoker set search_path=pg_catalog
begin atomic
 select vk_private.park_community(p_action,p_player_id,p_wanted,p_offering,p_accepts,p_sharing);
end;
revoke all on function public.vk_community(text,uuid,text[],text[],boolean,boolean) from public,anon,authenticated;
grant execute on function public.vk_community(text,uuid,text[],text[],boolean,boolean) to authenticated;
commit;
