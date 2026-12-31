-- Additive. The existing social RPC and legacy clients keep working.
begin;
alter table vk_private.online_settings add column trading_enabled boolean not null default false;
alter table vk_private.social_players
 add column last_trade_invite timestamptz,
 add column latest_trade uuid,
 add column room_stream uuid,
 add column room_sequence bigint;

-- Pending offers never remove pins. Completed rows are immutable receipts.
create table vk_private.pin_trades (
 id uuid primary key default gen_random_uuid(),
 sender uuid not null references vk_private.social_players(user_id) on delete cascade,
 recipient uuid not null references vk_private.social_players(user_id) on delete cascade,
 zone text not null,
 phase text not null default 'invited' check (phase in ('invited','open','completed')),
 revision int not null default 1,
 offered text[] not null default '{}',
 requested text[] not null default '{}',
 sender_locked boolean not null default false,
 recipient_locked boolean not null default false,
 sender_confirmed boolean not null default false,
 recipient_confirmed boolean not null default false,
 expires_at timestamptz not null,
 completed_at timestamptz,
 check (sender <> recipient),
 check (cardinality(offered)<=5 and cardinality(requested)<=5),
 check ((phase='completed')=(completed_at is not null))
);
alter table vk_private.pin_trades enable row level security;
revoke all on vk_private.pin_trades from public,anon,authenticated;
create index pin_trades_sender on vk_private.pin_trades(sender) where phase<>'completed';
create index pin_trades_recipient on vk_private.pin_trades(recipient) where phase<>'completed';

-- Explicit opt-in. Match the game's tradeable flag minus permanently retired
-- pins. An anniversary's sale closing does not revoke existing ownership.
create function vk_private.tradeable_pin(pin text) returns boolean
language sql immutable strict set search_path=pg_catalog as $$
 select pin in (
  'alpha-tester-pin','anniversary-25-chip-and-dale-pin','anniversary-25-donald-duck-pin',
  'anniversary-25-goofy-pin','anniversary-25-mickey-mouse-pin','anniversary-25-minnie-mouse-pin',
  'anniversary-25-stitch-pin','arcade-pin','bakery-pin',
  'cafe-pin','candy-palace-pin','caseys-hotdog-pin',
  'castle-holiday-pin','castle-pin','disney-co-toy-pin',
  'disneyland-hotel-pin','esmeralda-pin','fireworks-pin',
  'gifts-pin','halloween-pin','main-street-usa-pin',
  'mouse-icon-pin','storybook-store-pin','vmk-aladdin-pin',
  'vmk-alice-wonderland-pin','vmk-animal-kingdom-pin','vmk-autopia-pin',
  'vmk-california-adventure-pin','vmk-cinderella-pin','vmk-disney-mgm-studio-pin',
  'vmk-dumbo-pin','vmk-epcot-pin','vmk-fantasyland-castle-pin',
  'vmk-haunted-mansion-pin','vmk-hong-kong-fantasyland-pin','vmk-hong-kong-main-street-pin',
  'vmk-matterhorn-pin','vmk-nightmare-before-christmas-pin','vmk-pirates-caribbean-pin',
  'vmk-rocketship-pin','vmk-snow-white-pin','winter-pin'
 )
$$;

create function vk_private.trade_live(a uuid,b uuid,room text,at_time timestamptz)
returns boolean language sql stable set search_path=pg_catalog as $$
 select not vk_private.social_blocked(a,b) and
  (select count(*)=2 from vk_private.social_presence s join vk_private.profiles p using(user_id)
   where s.user_id in (a,b) and s.zone=room and s.updated_at>at_time-interval '18 seconds'
     and p.avatar is not null and p.suspended_at is null)
$$;

-- A guest cannot leave then re-enter and revive old approvals. A stale
-- heartbeat followed by reconnection also starts a fresh room visit.
create function vk_private.drop_departed_trades() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if tg_op='DELETE' or new.zone<>old.zone or new.updated_at-old.updated_at>=interval '18 seconds' then
  delete from vk_private.pin_trades where phase<>'completed' and old.user_id in (sender,recipient);
 end if;
 return null;
end $$;
create trigger close_departed_trades after update or delete on vk_private.social_presence
 for each row execute function vk_private.drop_departed_trades();

create function vk_private.drop_blocked_trades() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 delete from vk_private.pin_trades where phase<>'completed'
  and (sender,recipient) in ((new.blocker,new.blocked),(new.blocked,new.blocker));
 return null;
end $$;
create trigger close_blocked_trades after insert on vk_private.social_blocks
 for each row execute function vk_private.drop_blocked_trades();

-- Re-enabling a suspended account or reopening trading must never
-- reinstate an outstanding confirmation.
create function vk_private.drop_paused_trades() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if tg_table_name='profiles' then
  delete from vk_private.pin_trades where phase<>'completed' and new.user_id in (sender,recipient);
 else
  delete from vk_private.pin_trades where phase<>'completed';
 end if;
 return null;
end $$;
create trigger close_suspended_trades after update of suspended_at on vk_private.profiles
 for each row when (new.suspended_at is not null) execute function vk_private.drop_paused_trades();
create trigger close_disabled_trades after update of trading_enabled,social_enabled on vk_private.online_settings
 for each row when (not new.trading_enabled or not new.social_enabled) execute function vk_private.drop_paused_trades();

-- Return only this guest's view of one offer. The other guest's inventory,
-- private IDs, wallet and account details never go on the wire.
create function vk_private.trade_view(u uuid,room text) returns jsonb
language plpgsql stable set search_path=pg_catalog as $$
declare t vk_private.pin_trades; other_id uuid; peer jsonb; mine boolean; ts timestamptz:=clock_timestamp();
begin
 -- Using the latest ID prevents cancelling one exchange from displaying
 -- a previous receipt, and avoids scanning historical trades on each poll.
 select * into t from vk_private.pin_trades
 where id=(select latest_trade from vk_private.social_players where user_id=u)
  and u in (sender,recipient) and zone=room and expires_at>ts;
 if not found or not vk_private.trade_live(t.sender,t.recipient,room,ts) then return null;end if;
 mine:=u=t.sender;
 other_id:=case when mine then t.recipient else t.sender end;
 select jsonb_build_object('id',sp.player_id,'nickname',vk_private.social_nickname(p.avatar)) into peer
 from vk_private.social_players sp join vk_private.profiles p using(user_id) where sp.user_id=other_id;
 return jsonb_build_object('id',t.id,'phase',t.phase,'revision',t.revision,'peer',peer,
  'incoming',not mine,'seconds',ceil(extract(epoch from t.expires_at-ts)),
  'mine',case when mine then t.offered else t.requested end,
  'theirs',case when mine then t.requested else t.offered end,
  'locked',case when mine then t.sender_locked else t.recipient_locked end,
  'peerLocked',case when mine then t.recipient_locked else t.sender_locked end,
  'confirmed',case when mine then t.sender_confirmed else t.recipient_confirmed end,
  'peerConfirmed',case when mine then t.recipient_confirmed else t.sender_confirmed end);
end $$;

-- Reuse the original authenticated heartbeat, including all privacy checks.
-- A delayed packet within this client stream rolls back its entire write.
create function public.vk_social_room_sync(p_stream uuid,p_sequence bigint,p_zone text,
 p_position jsonb,p_yaw double precision,p_wave boolean default false) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity(); payload jsonb; enabled boolean;
begin
 if p_stream is null or p_sequence is null or p_sequence<1 then
  raise exception 'Invalid room sequence' using errcode='22023';
 end if;
 payload:=public.vk_social_sync(p_zone,p_position,p_yaw,p_wave);
 update vk_private.social_players set room_stream=p_stream,room_sequence=p_sequence
 where user_id=u and (room_stream is distinct from p_stream or room_sequence<p_sequence);
 if not found then raise exception 'Superseded room update' using errcode='40001';end if;
 select trading_enabled into enabled from vk_private.online_settings where id;
 return payload||jsonb_build_object('trading',enabled,'profileVersion',
   (select version from vk_private.profiles where user_id=u),
   'trade',case when enabled and p_zone is not null then vk_private.trade_view(u,p_zone) end);
end $$;

-- Check the exact proposed set again while both player profiles are locked.
create function vk_private.trade_owns(p vk_private.profiles,ids text[]) returns boolean
language sql immutable set search_path=pg_catalog as $$
 select ids is not null and cardinality(ids)<=5 and coalesce(array_ndims(ids),1)=1
  and cardinality(ids)=(select count(distinct k) from unnest(ids) k where vk_private.tradeable_pin(k))
  and ids <@ p.pins and ids <@ p.owned_items
$$;

create function vk_private.transfer_pins(u uuid,give text[],take text[]) returns void
language sql set search_path=pg_catalog as $$
 update vk_private.profiles set
  pins=array(select k from unnest(pins) k where not k=any(give))||take,
  owned_items=array(select k from unnest(owned_items) k where not k=any(give))||take,
  displayed_pins=array(select k from unnest(displayed_pins) k where not k=any(give)),
  favorite_pins=array(select k from unnest(favorite_pins) k where not k=any(give)),
  active_pin=case when active_pin=any(give) then null else active_pin end,
  version=version+1 where user_id=u
$$;

create function public.vk_pin_trade(p_action text,p_trade_id uuid default null,p_player_id uuid default null,
 p_revision integer default null,p_pins text[] default null) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare
 u uuid:=vk_private.identity(); v uuid; room text; ts timestamptz;
 t vk_private.pin_trades; a vk_private.profiles; b vk_private.profiles;
 mine boolean; result text;
begin
 perform 1 from vk_private.online_settings where id and social_enabled and trading_enabled for share;
 if not found then raise exception 'Trading unavailable' using errcode='42501';end if;
 if p_action='invite' then
  select user_id into v from vk_private.social_players where player_id=p_player_id;
 else
  select case when sender=u then recipient else sender end into v from vk_private.pin_trades
   where id=p_trade_id and u in (sender,recipient) and phase<>'completed';
 end if;
 if v is null or v=u then return jsonb_build_object('status','unavailable');end if;

 -- In the same order for either caller. Both profiles are the mutex for
 -- invitations, purchases, avatar saves, presence, blocks and final swaps.
 -- Do not upgrade the caller-only shared lock taken by social_identity().
 perform 1 from vk_private.profiles where user_id in (u,v) order by user_id for no key update;
 ts:=clock_timestamp();
 if p_action='invite' then
  select zone into room from vk_private.social_presence where user_id=u;
  if room is null or not vk_private.trade_live(u,v,room,ts) then
   return jsonb_build_object('status','unavailable');
  end if;
  delete from vk_private.pin_trades where phase<>'completed' and (sender in (u,v) or recipient in (u,v))
   and (expires_at<=ts or not vk_private.trade_live(sender,recipient,zone,ts));
  if exists(select 1 from vk_private.pin_trades where phase<>'completed'
     and (sender in (u,v) or recipient in (u,v))) then return jsonb_build_object('status','busy');end if;
  update vk_private.social_players set last_trade_invite=ts where user_id=u
   and (last_trade_invite is null or last_trade_invite<=ts-interval '10 seconds');
  if not found then return jsonb_build_object('status','rate_limited');end if;
  insert into vk_private.pin_trades(sender,recipient,zone,expires_at)
   values(u,v,room,ts+interval '45 seconds') returning * into t;
  update vk_private.social_players set latest_trade=t.id where user_id in (u,v);
  return jsonb_build_object('status','invited');
 end if;

 select * into t from vk_private.pin_trades where id=p_trade_id and u in (sender,recipient)
  and phase<>'completed' for update;
 if not found then return jsonb_build_object('status','unavailable');end if;
 mine:=t.sender=u;
 if p_action='cancel' or t.expires_at<=ts or not vk_private.trade_live(u,v,t.zone,ts) then
  delete from vk_private.pin_trades where id=t.id;
  return jsonb_build_object('status',case when p_action='cancel' then 'cancelled' else 'expired' end);
 end if;
 if t.revision is distinct from p_revision then return jsonb_build_object('status','changed');end if;
 if p_action='accept' and t.phase='invited' and not mine then
  update vk_private.pin_trades set phase='open',revision=revision+1,expires_at=ts+interval '5 minutes' where id=t.id;
  return jsonb_build_object('status','accepted');
 end if;
 if t.phase<>'open' then return jsonb_build_object('status','invalid');end if;
 select * into strict a from vk_private.profiles where user_id=t.sender;
 select * into strict b from vk_private.profiles where user_id=t.recipient;

 if p_action in ('offer','unlock') then
  if p_action='unlock' and not (case when mine then t.sender_locked else t.recipient_locked end) then
   return jsonb_build_object('status','invalid');
  end if;
  if p_action='offer' then
   if (mine and t.sender_locked) or (not mine and t.recipient_locked) or
      not vk_private.trade_owns(case when mine then a else b end,p_pins) then
    return jsonb_build_object('status','invalid');
   end if;
   if mine then t.offered:=p_pins;else t.requested:=p_pins;end if;
  end if;
  -- A revision identifies immutable terms. Even unlocking the same pins
  -- invalidates confirmations already in flight from either browser.
  update vk_private.pin_trades set offered=t.offered,requested=t.requested,
   sender_locked=false,recipient_locked=false,sender_confirmed=false,recipient_confirmed=false,
   revision=revision+1 where id=t.id;
  return jsonb_build_object('status','updated');
 end if;
 if cardinality(t.offered)=0 or cardinality(t.requested)=0 or
    not vk_private.trade_owns(a,t.offered) or not vk_private.trade_owns(b,t.requested) or
    t.offered && (b.pins||b.owned_items) or t.requested && (a.pins||a.owned_items) then
  return jsonb_build_object('status','conflict');
 end if;

 if p_action='lock' then
  update vk_private.pin_trades set sender_locked=sender_locked or mine,
   recipient_locked=recipient_locked or not mine where id=t.id;
  result:='locked';
 elsif p_action='confirm' and t.sender_locked and t.recipient_locked then
  if mine then t.sender_confirmed:=true;else t.recipient_confirmed:=true;end if;
  if t.sender_confirmed and t.recipient_confirmed then
   perform vk_private.transfer_pins(t.sender,t.offered,t.requested);
   perform vk_private.transfer_pins(t.recipient,t.requested,t.offered);
   update vk_private.pin_trades set phase='completed',completed_at=ts,expires_at=ts+interval '20 seconds',
    sender_confirmed=true,recipient_confirmed=true where id=t.id;
   result:='completed';
  else
   update vk_private.pin_trades set sender_confirmed=t.sender_confirmed,recipient_confirmed=t.recipient_confirmed where id=t.id;
   result:='confirmed';
  end if;
 else result:='invalid';
 end if;
 return jsonb_build_object('status',result);
end $$;

revoke all on function vk_private.tradeable_pin(text),vk_private.trade_live(uuid,uuid,text,timestamptz),
 vk_private.drop_departed_trades(),vk_private.drop_blocked_trades(),vk_private.drop_paused_trades(),
 vk_private.trade_view(uuid,text),vk_private.trade_owns(vk_private.profiles,text[]),
 vk_private.transfer_pins(uuid,text[],text[]) from public,anon,authenticated;
revoke all on function public.vk_pin_trade(text,uuid,uuid,integer,text[]),
 public.vk_social_room_sync(uuid,bigint,text,jsonb,double precision,boolean) from public,anon,authenticated;
grant execute on function public.vk_pin_trade(text,uuid,uuid,integer,text[]),
 public.vk_social_room_sync(uuid,bigint,text,jsonb,double precision,boolean) to authenticated;
commit;
