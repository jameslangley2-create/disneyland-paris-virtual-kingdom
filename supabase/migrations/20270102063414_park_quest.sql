-- Permanent, opt-in A Welcome VK Adventure. Staged only; feature default disabled.
-- The exclusive reward pin is NOT a buyable catalog SKU (as with Magic and
-- achievement pins); existing treasure and trade allowlists remain unchanged.
begin;
alter table vk_private.online_settings add column park_quest_enabled boolean not null default false;
create table vk_private.park_quest (
 user_id uuid primary key references vk_private.profiles(user_id) on delete cascade,
 stage integer not null check(stage between 1 and 6),
 entered_at timestamptz not null,
 hotdog_done boolean not null default false,
 fireworks_done boolean not null default false,
 snow_white_done boolean not null default false,
 small_world_done boolean not null default false,
 chest_done boolean not null default false,
 check(stage<2 or hotdog_done),
 check(stage<3 or fireworks_done),
 check(stage<4 or (snow_white_done and small_world_done)),
 check(stage<5 or chest_done)
);
alter table vk_private.park_quest enable row level security;
revoke all on vk_private.park_quest from public,anon,authenticated;

-- Capture only canonical status transitions/actual opening insertions.
-- Durable boolean receipts survive pruning of detailed gameplay attempts.
-- Existing reward RPCs serialize on the canonical profile row before the
-- ledger write; these triggers then touch only that player's quest row.
-- Timed rides validate server start/minimum time/receipt, not physical motion.
-- Only successful purchase insertion counts, not replay or eating animation.
create function vk_private.park_quest_hotdog_receipt() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if new.item_id='caseys-classic-hot-dog' and new.purchased_at<=clock_timestamp()
  and exists(select 1 from vk_private.online_settings where id and park_quest_enabled) then
  update vk_private.park_quest set hotdog_done=true
   where user_id=new.user_id and stage=1 and not hotdog_done and entered_at<=new.purchased_at;
 end if;
 return new;
end $$;
create trigger park_quest_hotdog_receipt after insert on vk_private.caseys_food_receipts
 for each row execute function vk_private.park_quest_hotdog_receipt();

create function vk_private.park_quest_fireworks_receipt() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if new.score>0 and new.ended_at<=clock_timestamp()
  and exists(select 1 from vk_private.online_settings where id and park_quest_enabled) then
  update vk_private.park_quest set fireworks_done=true
   where user_id=new.user_id and stage=2 and not fireworks_done and entered_at<=new.ended_at;
 end if;
 return new;
end $$;
create trigger park_quest_fireworks_receipt after update of status on vk_private.fireworks_runs
 for each row when(old.status='active' and new.status='completed' and new.protocol_version=7)
 execute function vk_private.park_quest_fireworks_receipt();

create function vk_private.park_quest_ride_receipt() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if new.ended_at<=clock_timestamp() and exists(select 1 from vk_private.online_settings where id and park_quest_enabled) then
  update vk_private.park_quest set snow_white_done=snow_white_done or new.ride_id='snow-white',
   small_world_done=small_world_done or new.ride_id='small-world'
   where user_id=new.user_id and stage=3 and entered_at<=new.ended_at
     and ((new.ride_id='snow-white' and not snow_white_done) or (new.ride_id='small-world' and not small_world_done));
 end if;
 return new;
end $$;
create trigger park_quest_ride_receipt after update of status on vk_private.ride_attempts
 for each row when(old.status='active' and new.status='completed' and new.ride_id in ('snow-white','small-world'))
 execute function vk_private.park_quest_ride_receipt();

create function vk_private.park_quest_chest_receipt() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if new.opened_at<=clock_timestamp() and exists(select 1 from vk_private.online_settings where id and park_quest_enabled) then
  update vk_private.park_quest set chest_done=true
   where user_id=new.user_id and stage=4 and not chest_done and entered_at<=new.opened_at;
 end if;
 return new;
end $$;
create trigger park_quest_chest_receipt after insert on vk_private.pirates_treasure_openings
 for each row execute function vk_private.park_quest_chest_receipt();

create function vk_private.park_quest_payload(u uuid,enabled boolean) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select jsonb_build_object('status',case when enabled then 'ok' else 'unavailable' end,
  'stage',coalesce(q.stage,0),'ready',coalesce(case q.stage when 1 then q.hotdog_done when 2 then q.fireworks_done
   when 3 then q.snow_white_done and q.small_world_done when 4 then q.chest_done else false end,false),
  'steps',jsonb_build_array(
   jsonb_build_object('id','caseys-hotdog','progress',coalesce(q.hotdog_done,false)::integer,'target',1),
   jsonb_build_object('id','castle-spark','progress',coalesce(q.fireworks_done,false)::integer,'target',1),
   jsonb_build_object('id','storybook-journey','progress',coalesce(q.snow_white_done,false)::integer+coalesce(q.small_world_done,false)::integer,'target',2),
   jsonb_build_object('id','pirate-treasure','progress',coalesce(q.chest_done,false)::integer,'target',1)),
  'rewardPin','kingdom-adventurer-quest')
 from (select 1) n left join vk_private.park_quest q on enabled and q.user_id=u
$$;
create function vk_private.park_quest_profile(u uuid) returns vk_private.profiles
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles;
begin
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null or not coalesce(p.avatar->>'starter' in ('park','explorer','classic'),false)
 then raise exception 'Create your park character first' using errcode='42501';end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501';end if;
 return p;
end $$;
-- Mirror game.js atServiceHatch exactly in x/z; only a current authenticated
-- Esplanade presence within the normal social vertical envelope is accepted.
-- Presence is client-authoritative movement, not independent proof of motion.
create function vk_private.park_quest_near_phoebe(u uuid,t timestamptz) returns boolean
language sql stable set search_path=pg_catalog as $$
 select exists(select 1 from vk_private.online_settings where id and social_enabled)
  and exists(select 1 from vk_private.social_presence where user_id=u and zone='esplanade'
   and updated_at>t-interval '12 seconds' and updated_at<=t
   and y between 0 and 3.1 and x>=-20.76 and (x+21.25)^2+(z-113)^2<25)
$$;
create function public.vk_park_quest_progress() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();enabled boolean;p vk_private.profiles;
begin
 select park_quest_enabled into enabled from vk_private.online_settings where id for share;
 if not coalesce(enabled,false) then return vk_private.park_quest_payload(u,false);end if;
 p:=vk_private.park_quest_profile(u);
 return vk_private.park_quest_payload(u,true);
end $$;
create function public.vk_park_quest_action(p_action text,p_expected_stage integer) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();p vk_private.profiles;enabled boolean;q vk_private.park_quest;
 s integer;result text;t timestamptz;
begin
 select park_quest_enabled into enabled from vk_private.online_settings where id for share;
 if not coalesce(enabled,false) then return jsonb_build_object('status','unavailable','profile',null,'quest',vk_private.park_quest_payload(u,false));end if;
 p:=vk_private.park_quest_profile(u);t:=clock_timestamp();
 select * into q from vk_private.park_quest where user_id=u;s:=coalesce(q.stage,0);
 if p_action is null or p_expected_stage is null
  or not ((p_action='start' and p_expected_stage=0) or (p_action='continue' and p_expected_stage in (1,2,3,4))
   or (p_action='claim' and p_expected_stage=5)) then result:='invalid';
 elsif s>p_expected_stage then result:='already_done';
 elsif s<>p_expected_stage then result:='stage_changed';
 elsif s in (0,5) and not vk_private.park_quest_near_phoebe(u,t) then result:='not_near_phoebe';
 elsif s=0 then
  insert into vk_private.park_quest(user_id,stage,entered_at) values(u,1,t);result:='started';
 elsif (s=1 and q.hotdog_done) or (s=2 and q.fireworks_done)
    or (s=3 and q.snow_white_done and q.small_world_done) or (s=4 and q.chest_done) then
  update vk_private.park_quest set stage=s+1,entered_at=t where user_id=u;result:='advanced';
 elsif s=5 and q.chest_done then
  -- Preserve all existing wallet, lanyard, and inventory data; do not equip.
  if not ('kingdom-adventurer-quest'=any(p.pins)) or not ('kingdom-adventurer-quest'=any(p.owned_items)) then
   update vk_private.profiles set
    pins=case when 'kingdom-adventurer-quest'=any(pins) then pins else array_append(pins,'kingdom-adventurer-quest') end,
    owned_items=case when 'kingdom-adventurer-quest'=any(owned_items) then owned_items else array_append(owned_items,'kingdom-adventurer-quest') end,
    version=version+1 where user_id=u returning * into p;
  end if;
  update vk_private.park_quest set stage=6,entered_at=t where user_id=u;result:='claimed';
 else result:='not_ready';end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p),'quest',vk_private.park_quest_payload(u,true));
end $$;
revoke all on function vk_private.park_quest_hotdog_receipt(),vk_private.park_quest_near_phoebe(uuid,timestamptz),vk_private.park_quest_fireworks_receipt(),vk_private.park_quest_ride_receipt(),
 vk_private.park_quest_chest_receipt(),vk_private.park_quest_profile(uuid),vk_private.park_quest_payload(uuid,boolean)
 from public,anon,authenticated;
revoke all on function public.vk_park_quest_progress(),public.vk_park_quest_action(text,integer) from public,anon,authenticated;
grant execute on function public.vk_park_quest_progress(),public.vk_park_quest_action(text,integer) to authenticated;
commit;
