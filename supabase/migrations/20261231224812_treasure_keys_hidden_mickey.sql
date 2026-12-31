-- Bankable first-completed-activity keys and Hidden Mickey milestones.
-- This migration is additive, feature-gated OFF; no old wallet, pin, run,
-- chest receipt or Fireworks counter is rewritten or backfilled.
begin;
alter table vk_private.online_settings add column treasure_hunt_enabled boolean not null default false;
create table vk_private.treasure_bonus_progress(
 user_id uuid primary key references vk_private.profiles(user_id) on delete cascade,
 keys_earned integer not null default 0 check(keys_earned>=0),
 chests_opened integer not null default 0 check(chests_opened between 0 and keys_earned)
);
create table vk_private.treasure_bonus_awards(
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 source text not null check(source in ('safari','snow-white','small-world')),
 earned_day date not null, earned_at timestamptz not null, run_token uuid not null,
 primary key(user_id,source,earned_day),
 unique(source,run_token)
);
alter table vk_private.treasure_bonus_progress enable row level security;
alter table vk_private.treasure_bonus_awards enable row level security;
revoke all on vk_private.treasure_bonus_progress,vk_private.treasure_bonus_awards from public,anon,authenticated;

-- Caller must already hold the canonical profile row lock: all existing
-- reward and chest endpoints use that lock before mutating wallet state.
-- Only verified ride/Safari completion invokes this private helper.
create function vk_private.award_treasure_bonus_key(u uuid,source_name text,at_time timestamptz,run_id uuid) returns boolean
language plpgsql set search_path=pg_catalog as $$
begin
 if u is null or source_name is null or source_name not in ('safari','snow-white','small-world') or at_time is null or run_id is null then
  raise exception 'Invalid treasure award source';end if;
 if not coalesce((select treasure_hunt_enabled from vk_private.online_settings where id),false) then return false;end if;
 insert into vk_private.treasure_bonus_awards(user_id,source,earned_day,earned_at,run_token)
 values(u,source_name,vk_private.london_day(at_time),at_time,run_id) on conflict do nothing;
 if not found then return false;end if;
 insert into vk_private.treasure_bonus_progress(user_id,keys_earned) values(u,1)
 on conflict(user_id) do update set keys_earned=treasure_bonus_progress.keys_earned+1;
 return true;
end; $$;
revoke all on function vk_private.award_treasure_bonus_key(uuid,text,timestamptz,uuid) from public,anon,authenticated;

-- Existing Fireworks counters/progress payloads remain Fireworks-only
-- and compatible with their keys + spent <= gold-show invariant.
-- The treasure room and Pinbook use this combined banked-key projection.
create or replace function vk_private.pirates_progress_payload(p vk_private.profiles,t timestamptz) returns jsonb
language sql stable set search_path=pg_catalog as $$
 with totals as (
  select coalesce(g.keys_earned-g.chests_opened,0) as fire_keys,coalesce(b.keys_earned-b.chests_opened,0) as bonus_keys,
   coalesce(g.last_qualifying_key_day=vk_private.london_day(t),false) as fire_today,
   exists(select 1 from vk_private.treasure_bonus_awards a where a.user_id=p.user_id and a.source='safari' and a.earned_day=vk_private.london_day(t)) as safari_today,
   exists(select 1 from vk_private.treasure_bonus_awards a where a.user_id=p.user_id and a.source='snow-white' and a.earned_day=vk_private.london_day(t)) as snow_today,
   exists(select 1 from vk_private.treasure_bonus_awards a where a.user_id=p.user_id and a.source='small-world' and a.earned_day=vk_private.london_day(t)) as small_today
  from (select p.user_id as user_id) u
  left join vk_private.fireworks_progress g using(user_id)
  left join vk_private.treasure_bonus_progress b using(user_id)
 )
 select jsonb_build_object(
  'keys',a.fire_keys+a.bonus_keys,'fireworksKeys',a.fire_keys,'bonusKeys',a.bonus_keys,
  'openedToday',o.user_id is not null,'available',o.user_id is null and (a.fire_keys+a.bonus_keys)>0,
  'day',vk_private.london_day(t),'nextAt',vk_private.london_next_midnight(t),'opening',vk_private.pirates_opening_payload(o),
  'earnedToday',jsonb_build_object('fireworks',a.fire_today,'safari',a.safari_today,'snow-white',a.snow_today,'small-world',a.small_today),
  'dailyEarnedCount',a.fire_today::integer+a.safari_today::integer+a.snow_today::integer+a.small_today::integer,'dailyEarnLimit',4)
 from totals a left join vk_private.pirates_treasure_openings o on o.user_id=p.user_id and o.opening_day=vk_private.london_day(t)
$$;
revoke all on function vk_private.pirates_progress_payload(vk_private.profiles,timestamptz) from public,anon,authenticated;

-- These five approved pins are reward-only SKUs, not rows in the buyable
-- catalogue. They can enter a rare treasure drop only when the feature is
-- enabled and not already in the guest's canonical collection.
create function vk_private.hidden_mickey_chest_pin_pool(p vk_private.profiles) returns text[]
language sql stable set search_path=pg_catalog as $$
 select coalesce(array_agg(id order by id),'{}'::text[]) from unnest(array[
 'hm-2019-barn-dance-pin','hm-2019-plane-crazy-pin','hm-2019-skeleton-dance-pin',
 'hm-2019-steamboat-willie-chaser-pin','hm-2019-two-gun-mickey-pin']) as id
 where coalesce((select treasure_hunt_enabled from vk_private.online_settings where id),false)
 and not(id=any(p.pins)) and not(id=any(p.owned_items))
$$;
revoke all on function vk_private.hidden_mickey_chest_pin_pool(vk_private.profiles) from public,anon,authenticated;

create or replace function vk_private.pirates_pin_pool(p vk_private.profiles) returns text[]
language sql stable set search_path=pg_catalog as $$
 select coalesce(array_agg(c.id order by c.id),'{}'::text[]) || vk_private.hidden_mickey_chest_pin_pool(p)
 from vk_private.pin_catalog c
 where c.price=50 and (c.sale_ends_at is null or c.sale_ends_at>statement_timestamp()) and c.id in (
  'vmk-aladdin-pin','vmk-alice-wonderland-pin','vmk-autopia-pin','vmk-cinderella-pin','vmk-disney-mgm-studio-pin','vmk-animal-kingdom-pin','vmk-california-adventure-pin','vmk-dumbo-pin','vmk-epcot-pin','vmk-fantasyland-castle-pin','vmk-hong-kong-fantasyland-pin','vmk-hong-kong-main-street-pin','main-street-usa-pin','disney-co-toy-pin','candy-palace-pin','caseys-hotdog-pin','storybook-store-pin','castle-pin','cafe-pin','gifts-pin','bakery-pin')
 and not(c.id=any(p.pins)) and not(c.id=any(p.owned_items))
$$;
revoke all on function vk_private.pirates_pin_pool(vk_private.profiles) from public,anon,authenticated;

-- Same five physical chests, same ONE opening per London calendar day.
-- Banked Fireworks keys are spent first, then bonus keys; no existing
-- Fireworks key counts, gold figures, or historical spend are rewritten.

create function vk_private.pirates_treasure_open_versioned(p_chest integer, include_hm boolean) returns jsonb
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();
 day_key date:=vk_private.london_day(t);r vk_private.pirates_treasure_openings;g vk_private.fireworks_progress; bonus vk_private.treasure_bonus_progress;
 outcome text;draw integer;kind text;coins_award integer;pin_id text;wear_id text;pool text[];
begin
 if p_chest is null or p_chest not between 1 and 5 then outcome:='invalid';
 else
  select * into r from vk_private.pirates_treasure_openings where user_id=p.user_id and opening_day=day_key;
  if found then outcome:='already_opened';
  else
   select * into g from vk_private.fireworks_progress where user_id=p.user_id for update;
   select * into bonus from vk_private.treasure_bonus_progress where user_id=p.user_id for update;
   if coalesce(g.keys_earned-g.chests_opened,0)+coalesce(bonus.keys_earned-bonus.chests_opened,0)<=0 then outcome:='no_key';
   else
    draw:=vk_private.pirates_random_below(100);
    if draw<80 then kind:='normal';coins_award:=100;
    elsif draw>=98 and not('wear:pirate-treasure-hat'=any(p.owned_items)) then
     kind:='ultra';coins_award:=0;wear_id:='pirate-treasure-hat';
     p.owned_items:=array_append(p.owned_items,'wear:'||wear_id);
    else
     -- An already-owned ultra wearable converts to rare, not a duplicate.
     kind:='rare';coins_award:=250;pool:=vk_private.pirates_pin_pool(p);
     if not include_hm then pool:=array(select item from unnest(pool) as item where item not like 'hm-2019-%');end if;
     if cardinality(pool)>0 then
      pin_id:=pool[vk_private.pirates_random_below(cardinality(pool))+1];
      p.pins:=array_append(p.pins,pin_id);
      p.owned_items:=array_append(p.owned_items,pin_id);
      if cardinality(p.displayed_pins)<15 then
       p.displayed_pins:=array_append(p.displayed_pins,pin_id);p.active_pin:=coalesce(p.active_pin,pin_id);
      end if;
     end if;
    end if;
    -- Profile row lock serializes with purchases, fireworks rewards, and
    -- parallel chest calls. Ledger PK is an independent daily invariant.
    insert into vk_private.pirates_treasure_openings(user_id,opening_day,chest_number,opened_at,kind,coins,pin_id,wear_id)
     values(p.user_id,day_key,p_chest,t,kind,coins_award,pin_id,wear_id) returning * into r;
    if coalesce(g.keys_earned-g.chests_opened,0)>0 then
     update vk_private.fireworks_progress set chests_opened=chests_opened+1 where user_id=p.user_id;
    else
     update vk_private.treasure_bonus_progress set chests_opened=chests_opened+1 where user_id=p.user_id;
    end if;
    update vk_private.profiles set coins=coins+coins_award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,
      owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
    outcome:='opened';
   end if;
  end if;
 end if;
 return jsonb_build_object('status',outcome,'profile',vk_private.payload(p),'progress',vk_private.pirates_progress_payload(p,t),
  'reward',case when outcome in ('opened','already_opened') then vk_private.pirates_opening_payload(r) else null end);
end; $$;

-- Legacy cached clients cannot interpret new-series pin IDs. Preserve
-- their old drop pool, sanitize only the legacy RPC receipt projection,
-- never change the actual award or stored receipt, and expose full V2
-- receipts to the current build. All versions share the same daily lock.
revoke all on function vk_private.pirates_treasure_open_versioned(integer,boolean) from public,anon,authenticated;
create function vk_private.pirates_legacy_projection(v jsonb) returns jsonb
language plpgsql immutable set search_path=pg_catalog as $$
begin
 if v->'opening'->>'pinId' like 'hm-2019-%' then v:=jsonb_set(v,'{opening,pinId}','null'::jsonb);end if;
 if v->'reward'->>'pinId' like 'hm-2019-%' then v:=jsonb_set(v,'{reward,pinId}','null'::jsonb);end if;
 if v->'progress'->'opening'->>'pinId' like 'hm-2019-%' then v:=jsonb_set(v,'{progress,opening,pinId}','null'::jsonb);end if;
 return v;
end; $$;
revoke all on function vk_private.pirates_legacy_projection(jsonb) from public,anon,authenticated;
create or replace function public.vk_pirates_treasure_progress() returns jsonb
language sql security definer set search_path=pg_catalog as $$
 select vk_private.pirates_legacy_projection(vk_private.pirates_progress_payload(vk_private.pirates_identity(),clock_timestamp()))
$$;
create or replace function public.vk_pirates_treasure_open(p_chest integer) returns jsonb
language sql security definer set search_path=pg_catalog as $$
 select vk_private.pirates_legacy_projection(vk_private.pirates_treasure_open_versioned(p_chest,false))
$$;
create function public.vk_pirates_treasure_progress_v2() returns jsonb
language sql security definer set search_path=pg_catalog as $$
 select vk_private.pirates_progress_payload(vk_private.pirates_identity(),clock_timestamp())
$$;
create function public.vk_pirates_treasure_open_v2(p_chest integer) returns jsonb
language sql security definer set search_path=pg_catalog as $$
 select vk_private.pirates_treasure_open_versioned(p_chest,true)
$$;
revoke all on function public.vk_pirates_treasure_progress_v2(),public.vk_pirates_treasure_open_v2(integer) from public,anon,authenticated;
grant execute on function public.vk_pirates_treasure_progress_v2(),public.vk_pirates_treasure_open_v2(integer) to authenticated;

-- One authoritative timed attempt per account, independent of client
-- frame time. Snow White remains a repeatable 50-coin ride; Small World
-- remains free with no coin reward. Completion-time London day awards the
-- first key for each newly completed ride after feature activation.
alter table vk_private.ride_attempts
 drop constraint ride_attempts_ride_id_check,
 add constraint ride_attempts_ride_id_check check(ride_id in ('snow-white','small-world')),
 add column treasure_key_awarded boolean not null default false;

create function vk_private.ride_min_seconds(id text) returns integer
language sql immutable set search_path=pg_catalog as $$
 select case id when 'snow-white' then 150 when 'small-world' then 227 else null end
$$;

create function vk_private.ride_identity_for(id_to_ride text) returns vk_private.profiles
language plpgsql set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();p vk_private.profiles;
begin
 -- Same settings-then-profile lock order as the original Snow White RPC.
 perform 1 from vk_private.online_settings s where s.id and
   case when id_to_ride='small-world' then s.treasure_hunt_enabled else s.snow_white_rewards_enabled end for share;
 if not found then raise exception 'Ride rewards unavailable' using errcode='42501';end if;
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null or not coalesce(p.avatar->>'starter' in ('park','explorer','classic'),false)
 then raise exception 'Create your park character first' using errcode='42501';end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501';end if;
 return p;
end; $$;
revoke all on function vk_private.ride_identity_for(text),vk_private.ride_min_seconds(text) from public,anon,authenticated;

create or replace function public.vk_ride_start(p_ride_id text) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.ride_identity_for(p_ride_id); t timestamptz:=clock_timestamp(); a vk_private.ride_attempts;
 last_end timestamptz; result text;
begin
 if p_ride_id is null or p_ride_id not in ('snow-white','small-world') then return jsonb_build_object('status','invalid');end if;
 -- An expired attempt is never revived, even after a disconnect. Its
 -- actual expiration time (not this new request's time) anchors cooldown.
 update vk_private.ride_attempts set status='expired',ended_at=expires_at
 where user_id=p.user_id and status='active' and expires_at<=t;
 select * into a from vk_private.ride_attempts where user_id=p.user_id and status='active';
 if found then
  if a.ride_id is distinct from p_ride_id then
   return jsonb_build_object('status','other_ride_active','activeRideId',a.ride_id,'activeToken',a.token,'expiresAt',a.expires_at,'serverNow',t);
  end if;
  result:='active';
 else
  select max(ended_at) into last_end from vk_private.ride_attempts where user_id=p.user_id;
  if last_end>t-interval '10 seconds' then
    return jsonb_build_object('status','cooldown','remainingSeconds',ceil(extract(epoch from last_end+interval '10 seconds'-t))::integer);
  end if;
  insert into vk_private.ride_attempts(user_id,ride_id,started_at,expires_at)
   values(p.user_id,p_ride_id,t,t+interval '12 minutes') returning * into a;
  result:='started';
  -- Bounded per-account history. Old unknown tokens remain forever
  -- non-payable; they simply lose the detailed terminal status.
  delete from vk_private.ride_attempts where user_id=p.user_id and status<>'active'
   and (ended_at<t-interval '30 days' or token in (
      select token from vk_private.ride_attempts where user_id=p.user_id and status<>'active'
      order by started_at desc,token offset 199));
 end if;
 return jsonb_build_object('status',result,'token',a.token,'startedAt',a.started_at,
 'expiresAt',a.expires_at,'minDurationSeconds',vk_private.ride_min_seconds(a.ride_id),'rideId',a.ride_id,'serverNow',t);
end; $$;

create or replace function public.vk_ride_complete(p_ride_id text,p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.ride_identity_for(p_ride_id); t timestamptz:=clock_timestamp(); a vk_private.ride_attempts;
 result text; awarded boolean:=false; min_seconds integer:=vk_private.ride_min_seconds(p_ride_id);
begin
 if min_seconds is null or p_token is null then
   return jsonb_build_object('status','invalid','profile',vk_private.payload(p),'keyAwarded',false,'treasure',vk_private.pirates_progress_payload(p,t));end if;
 -- Lookup scoped by server-authenticated profile ID. A token from another
 -- account is indistinguishable from a random/unknown token.
 select * into a from vk_private.ride_attempts where token=p_token and user_id=p.user_id and ride_id=p_ride_id;
 if not found then result:='invalid';
 elsif a.status='completed' then result:='already_completed';
 elsif a.status='aborted' then result:='aborted';
 elsif a.status='expired' then result:='expired';
 elsif a.expires_at<=t then
   update vk_private.ride_attempts set status='expired',ended_at=expires_at where token=a.token;
   result:='expired';
 elsif t<a.started_at+min_seconds*interval '1 second' then
   return jsonb_build_object('status','too_early',
    'remainingSeconds',ceil(extract(epoch from a.started_at+min_seconds*interval '1 second'-t))::integer,
    'profile',vk_private.payload(p),'keyAwarded',false,'treasure',vk_private.pirates_progress_payload(p,t));
 else
   -- Both mutations in ONE transaction under the same account lock.
   -- A retry sees completed, receives the canonical current profile,
   -- and may never increment the wallet again.
   awarded:=vk_private.award_treasure_bonus_key(p.user_id,a.ride_id,t,a.token);
   update vk_private.ride_attempts set status='completed',ended_at=t,treasure_key_awarded=awarded where token=a.token returning * into a;
   update vk_private.profiles set coins=coins+case when a.ride_id='snow-white' then 50 else 0 end,version=version+1 where user_id=p.user_id returning * into p;
   result:='completed';
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p),
  'keyAwarded',case when result in ('completed','already_completed') then a.treasure_key_awarded else false end,
  'treasure',vk_private.pirates_progress_payload(p,t));
end; $$;

create or replace function public.vk_ride_abort(p_ride_id text,p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.ride_identity_for(p_ride_id); t timestamptz:=clock_timestamp(); a vk_private.ride_attempts;
 result text;
begin
 if vk_private.ride_min_seconds(p_ride_id) is null or p_token is null then return jsonb_build_object('status','invalid');end if;
 select * into a from vk_private.ride_attempts where token=p_token and user_id=p.user_id and ride_id=p_ride_id;
 if not found then result:='invalid';
 elsif a.status='completed' then result:='already_completed';
 elsif a.status='expired' then result:='expired';
 elsif a.status='aborted' then result:='aborted';
 elsif a.expires_at<=t then
   update vk_private.ride_attempts set status='expired',ended_at=expires_at where token=a.token;
   result:='expired';
 else
   update vk_private.ride_attempts set status='aborted',ended_at=t where token=a.token;
   result:='aborted';
 end if;
 return jsonb_build_object('status',result);
end; $$;



-- Legacy and V2 Safari share the SAME daily source key. The existing
-- server-verified score/replay/terminal-duration logic and rewards are
-- byte-for-byte preserved except for this new idempotent completion receipt.
alter table vk_private.jungle_runs add column treasure_key_awarded boolean not null default false;
alter table vk_private.jungle_v2_runs add column treasure_key_awarded boolean not null default false;
create or replace function public.vk_jungle_complete(p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_runs;v_score int;award int;st text;first_pin boolean; awarded boolean:=false;
begin
 select * into r from vk_private.jungle_runs where token=p_token and user_id=p.user_id;
 if not found then st:='invalid';
 elsif r.status='completed' then st:='already_completed';
 elsif r.status<>'active' then st:=r.status;
 elsif t>=r.expires_at then update vk_private.jungle_runs set status='expired',ended_at=expires_at where token=r.token;st:='expired';
 elsif t<r.started_at+interval '210 seconds' then return jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from r.started_at+interval '210 seconds'-t))::int);
 else
  v_score:=vk_private.jungle_score(r.seed,p_events);if v_score is null then return jsonb_build_object('status','invalid');end if;
  award:=case when v_score>=14000 then 100 when v_score>=10000 then 75 when v_score>=6000 then 50 when v_score>0 then 25 else 0 end;
  first_pin:=v_score>0 and not ('jungle-cruise-safari-pin'=any(p.pins));
  if first_pin then
   p.pins:=array_append(p.pins,'jungle-cruise-safari-pin');
   if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,'jungle-cruise-safari-pin');p.active_pin:=coalesce(p.active_pin,'jungle-cruise-safari-pin');end if;
  end if;
  if v_score>0 and not ('jungle-cruise-safari-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'jungle-cruise-safari-pin');end if;
  awarded:=vk_private.award_treasure_bonus_key(p.user_id,'safari',t,r.token);
  update vk_private.jungle_runs set treasure_key_awarded=awarded,status='completed',ended_at=t,score=v_score,coins_awarded=award,first_pin_awarded=first_pin where token=r.token returning * into r;
  update vk_private.profiles set coins=coins+award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
  if v_score>0 then insert into vk_private.jungle_best(user_id,score,completed_at) values(p.user_id,v_score,t) on conflict(user_id) do update set score=excluded.score,completed_at=excluded.completed_at where jungle_best.score<excluded.score;end if;
  st:='completed';
 end if;
 if st in ('completed','already_completed') then return jsonb_build_object('status',st,'score',r.score,'coinsAwarded',r.coins_awarded,'firstPinAwarded',r.first_pin_awarded,'profile',vk_private.payload(p),'keyAwarded',r.treasure_key_awarded,'treasure',vk_private.pirates_progress_payload(p,t));end if;
 return jsonb_build_object('status',st);
end $$;
create or replace function public.vk_jungle_v2_complete(p_token uuid,p_events jsonb,p_elapsed integer) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_v2_runs;result jsonb;v_score int;award int;st text;first_pin boolean; awarded boolean:=false;
begin
 select * into r from vk_private.jungle_v2_runs where token=p_token and user_id=p.user_id;
 if not found then st:='invalid';elsif r.status='completed' then st:='already_completed';elsif r.status<>'active' then st:=r.status;
 elsif t>=r.expires_at then update vk_private.jungle_v2_runs set status='expired',ended_at=expires_at where token=r.token;st:='expired';
 elsif p_elapsed is null or p_elapsed not between 0 and 720000 or p_elapsed%50<>0 then st:='invalid';
 elsif t<r.started_at+p_elapsed*interval '1 millisecond' then
  return jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from r.started_at+p_elapsed*interval '1 millisecond'-t))::int);
 else
  result:=vk_private.jungle_v2_replay(r.seed,p_events,p_elapsed);
  -- The exact terminal tick is required. A stalled or partial expedition never pays.
  if result is null or result->>'status'<>'completed' or (result->>'t')::int<>p_elapsed then return jsonb_build_object('status','invalid');end if;
  v_score:=(result->>'score')::int;
  -- Preserve relative V1 brackets on the new 83,500-point scale.
  award:=case when v_score>=26000 then 100 when v_score>=18600 then 75 when v_score>=11200 then 50 when v_score>0 then 25 else 0 end;
  first_pin:=v_score>0 and not ('jungle-cruise-safari-pin'=any(p.pins));
  if first_pin then
   p.pins:=array_append(p.pins,'jungle-cruise-safari-pin');
   if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,'jungle-cruise-safari-pin');p.active_pin:=coalesce(p.active_pin,'jungle-cruise-safari-pin');end if;
  end if;
  if v_score>0 and not ('jungle-cruise-safari-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'jungle-cruise-safari-pin');end if;
  awarded:=vk_private.award_treasure_bonus_key(p.user_id,'safari',t,r.token);
  update vk_private.jungle_v2_runs set treasure_key_awarded=awarded,status='completed',ended_at=t,score=v_score,coins_awarded=award,first_pin_awarded=first_pin,elapsed_ms=p_elapsed,captured=(result->>'captured')::int,photos=(result->>'photosTaken')::int where token=r.token returning * into r;
  update vk_private.profiles set coins=coins+award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
  if v_score>0 then insert into vk_private.jungle_v2_best(user_id,score,completed_at) values(p.user_id,v_score,t) on conflict(user_id) do update set score=excluded.score,completed_at=excluded.completed_at where jungle_v2_best.score<excluded.score;end if;
  st:='completed';
 end if;
 if st in ('completed','already_completed') then return jsonb_build_object('status',st,'protocol',2,'score',r.score,'elapsedMs',r.elapsed_ms,'captured',r.captured,'photosTaken',r.photos,'coinsAwarded',r.coins_awarded,'firstPinAwarded',r.first_pin_awarded,'profile',vk_private.payload(p),'keyAwarded',r.treasure_key_awarded,'treasure',vk_private.pirates_progress_payload(p,t));end if;
 return jsonb_build_object('status',st);
end $$;

-- Each positioned target is on the agreed outdoor park blueprint.
-- Only this server catalogue is authoritative for identity and proximity.
-- Position evidence is the caller's fresh own social-sync row; the browser
-- simulation is not a server-authoritative physics or photography engine.
-- No client coordinates, target set, threshold, pin ID, or reward amount
-- are accepted by the quest RPC. Unique rows are the permanent achievement.
create table vk_private.hidden_mickey_targets(
 id text primary key check(id ~ '^hm(0[1-9]|1[0-9]|20)$'),
 zone text not null check(zone in ('esplanade','park','village')),
 x double precision not null, z double precision not null
);
insert into vk_private.hidden_mickey_targets(id,zone,x,z) values
 ('hm01','esplanade',-8,118),
 ('hm02','esplanade',-24.8,109.5),
 ('hm03','esplanade',25.5,116.8),
 ('hm04','village',58,128.4),
 ('hm05','village',92.4,116.8),
 ('hm06','esplanade',12.2,80.4),
 ('hm07','esplanade',28.2,79.5),
 ('hm08','esplanade',7.76,56.38),
 ('hm09','park',12.7,36.85),
 ('hm10','park',5.2,34.6),
 ('hm11','park',-2.95,20),
 ('hm12','park',12.95,-1),
 ('hm13','park',-6.9,-17),
 ('hm14','park',31.52,8.1),
 ('hm15','park',-31.52,-28.7),
 ('hm16','park',3,-64.5),
 ('hm17','park',-6.8,-54.4),
 ('hm18','park',12.8,-103.1),
 ('hm19','park',4.9,-114.5),
 ('hm20','park',-51,-112.1);
create table vk_private.hidden_mickey_discoveries(
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 target_id text not null references vk_private.hidden_mickey_targets(id),
 found_at timestamptz not null,
 primary key(user_id,target_id)
);
alter table vk_private.hidden_mickey_targets enable row level security;
alter table vk_private.hidden_mickey_discoveries enable row level security;
revoke all on vk_private.hidden_mickey_targets,vk_private.hidden_mickey_discoveries from public,anon,authenticated;

create function vk_private.hidden_mickey_payload(p vk_private.profiles,result text,earned text[]) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select jsonb_build_object('status',result,'foundIds',coalesce(array_agg(d.target_id order by d.target_id),'{}'::text[]),
 'count',count(d.target_id)::integer,'total',20,'newPins',to_jsonb(earned),'profile',vk_private.payload(p))
 from vk_private.hidden_mickey_discoveries d where d.user_id=p.user_id
$$;
revoke all on function vk_private.hidden_mickey_payload(vk_private.profiles,text,text[]) from public,anon,authenticated;

create function public.vk_hidden_mickey_progress() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();st text;
begin
 st:=case when (select treasure_hunt_enabled from vk_private.online_settings where id) then 'progress' else 'disabled' end;
 return vk_private.hidden_mickey_payload(p,st,'{}'::text[]);
end; $$;

create function public.vk_hidden_mickey_record(p_target_id text) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();
 target vk_private.hidden_mickey_targets; num_found integer; rewards text[]:='{}'; earned text[]:='{}'; pin text;
begin
 if not coalesce((select treasure_hunt_enabled from vk_private.online_settings where id),false) then
  return vk_private.hidden_mickey_payload(p,'disabled',earned);
 end if;
 if p_target_id is null or octet_length(p_target_id)<>4 then
  return vk_private.hidden_mickey_payload(p,'invalid',earned);end if;
 select * into target from vk_private.hidden_mickey_targets where id=p_target_id;
 if not found then return vk_private.hidden_mickey_payload(p,'invalid',earned);end if;
 if exists(select 1 from vk_private.hidden_mickey_discoveries where user_id=p.user_id and target_id=target.id) then
  return vk_private.hidden_mickey_payload(p,'already_found',earned);end if;
 -- Presence is the player's own recent registered-account park visit.
 -- The 7.5m horizontal allowance covers the client's 6.5m photo distance,
 -- projection to the actual wall mesh, and the next network heartbeat.
 if not exists(select 1 from vk_private.social_presence s where s.user_id=p.user_id and s.zone=target.zone
   and s.updated_at>t-interval '18 seconds' and s.updated_at<=t and s.y between 0 and 3.1
   and (s.x-target.x)^2+(s.z-target.z)^2<=56.25) then
  return vk_private.hidden_mickey_payload(p,'not_near',earned);end if;
 insert into vk_private.hidden_mickey_discoveries(user_id,target_id,found_at)
 values(p.user_id,target.id,t) on conflict do nothing;
 if not found then return vk_private.hidden_mickey_payload(p,'already_found',earned);end if;
 select count(*)::integer into num_found from vk_private.hidden_mickey_discoveries where user_id=p.user_id;
 if num_found>=10 then rewards:=array_append(rewards,'hm-2019-barnyard-concert-pin');end if;
 if num_found>=20 then rewards:=array_append(rewards,'hm-2019-steamboat-willie-pin');end if;
 foreach pin in array rewards loop
  if not(pin=any(p.pins)) then
   p.pins:=array_append(p.pins,pin);earned:=array_append(earned,pin);
   if cardinality(p.displayed_pins)<15 then
    p.displayed_pins:=array_append(p.displayed_pins,pin);p.active_pin:=coalesce(p.active_pin,pin);
   end if;
  end if;
  if not(pin=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,pin);end if;
 end loop;
 update vk_private.profiles set pins=p.pins,owned_items=p.owned_items,displayed_pins=p.displayed_pins,
  active_pin=p.active_pin,version=version+1 where user_id=p.user_id returning * into p;
 return vk_private.hidden_mickey_payload(p,'found',earned);
end; $$;
revoke all on function public.vk_hidden_mickey_progress(),public.vk_hidden_mickey_record(text) from public,anon,authenticated;
grant execute on function public.vk_hidden_mickey_progress(),public.vk_hidden_mickey_record(text) to authenticated;


-- Chest loot may be traded legitimately; the two quest achievement pins
-- deliberately remain excluded from the tradeable allowlist.
create or replace function vk_private.tradeable_pin(pin text) returns boolean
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
  'vmk-rocketship-pin','vmk-snow-white-pin','winter-pin',
  'hm-2019-barn-dance-pin','hm-2019-plane-crazy-pin','hm-2019-skeleton-dance-pin',
  'hm-2019-steamboat-willie-chaser-pin','hm-2019-two-gun-mickey-pin'
 )
$$;

revoke all on function vk_private.tradeable_pin(text) from public,anon,authenticated;

-- Explicitly retain the established RPC grants. All new helpers/tables
-- remain private; only authenticated identity-checked public endpoints.
revoke execute on function public.vk_ride_start(text),public.vk_ride_complete(text,uuid),public.vk_ride_abort(text,uuid),public.vk_jungle_complete(uuid,jsonb),public.vk_jungle_v2_complete(uuid,jsonb,integer),public.vk_pirates_treasure_open(integer) from public,anon,authenticated;
grant execute on function public.vk_ride_start(text),public.vk_ride_complete(text,uuid),public.vk_ride_abort(text,uuid),public.vk_jungle_complete(uuid,jsonb),public.vk_jungle_v2_complete(uuid,jsonb,integer),public.vk_pirates_treasure_open(integer) to authenticated;
commit;
