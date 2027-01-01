-- STAGED ONLY: opt-in first cosmetic magic pin. No production enablement.
-- New streak starts at 0 when the feature is enabled; no historic backfill
-- is asserted because old ranked ledgers may have been pruned. Existing
-- Gold/hat/key/coin rules, accounts, medals and reward history untouched.
begin;
alter table vk_private.online_settings add column fireworks_magic_enabled boolean not null default false;
alter table vk_private.fireworks_progress add column magic_gold_streak integer not null default 0 check(magic_gold_streak between 0 and 5), add column magic_equipped boolean not null default false;
create table vk_private.fireworks_magic_casts(
 user_id uuid primary key references vk_private.profiles(user_id) on delete cascade,
 event_id uuid unique not null default gen_random_uuid(),
 activated_at timestamptz not null,
 zone text not null check(zone in ('esplanade','park'))
);
create index fireworks_magic_cast_recent on vk_private.fireworks_magic_casts(activated_at desc);
alter table vk_private.fireworks_magic_casts enable row level security;
revoke all on vk_private.fireworks_magic_casts from public,anon,authenticated;

-- Started-and-aborted/expired verified V7 attempt breaks a consecutive
-- streak, including shared match ledgers. Pre-start cancellation/practice/
-- legacy protocols cannot affect it. Status edge makes this idempotent.
create function vk_private.fireworks_magic_break_run() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if new.ended_at>=new.started_at and exists(select 1 from vk_private.online_settings where id and fireworks_magic_enabled) then
  update vk_private.fireworks_progress set magic_gold_streak=0 where user_id=new.user_id and magic_gold_streak<>0;
 end if;
 return new;
end $$;
create trigger fireworks_magic_break_run_after_terminal after update of status on vk_private.fireworks_runs
 for each row when(old.status='active' and new.protocol_version=7 and new.status in ('aborted','expired')) execute function vk_private.fireworks_magic_break_run();
-- A queued member whose real shared show started but never polled for a
-- run_token also breaks the streak, matching the existing perfect-streak
-- behavior. Leaving before starts_at or solo_fallback never resets.
create function vk_private.fireworks_magic_break_match() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if exists(select 1 from vk_private.fireworks_v6_matches m where m.id=new.match_id and m.protocol_version=7 and m.starts_at is not null and new.terminal_at>=m.starts_at)
  and exists(select 1 from vk_private.online_settings where id and fireworks_magic_enabled) then
  update vk_private.fireworks_progress set magic_gold_streak=0 where user_id=new.user_id and magic_gold_streak<>0;
 end if;
 return new;
end $$;
create trigger fireworks_magic_break_match_after_terminal after update of state on vk_private.fireworks_v6_match_players
 for each row when(old.state='joined' and new.state in ('left','expired')) execute function vk_private.fireworks_magic_break_match();

create or replace function vk_private.fireworks_v7_progress_payload(p vk_private.profiles) returns jsonb
language sql volatile set search_path=pg_catalog as $$
 select vk_private.fireworks_progress_payload(p)||jsonb_build_object('protocolVersion',7,
   'legacyBest',coalesce((select score from vk_private.fireworks_best where user_id=p.user_id),0),
   'best',coalesce((select score from vk_private.fireworks_v7_best where user_id=p.user_id),0),
   'hasPlayed',exists(select 1 from vk_private.fireworks_v7_best where user_id=p.user_id),
   'hatQualifyingShows',coalesce((select hat_qualifying_shows from vk_private.fireworks_progress where user_id=p.user_id),0),
   'gamesPlayed',coalesce((select games_played from vk_private.fireworks_games_played where user_id=p.user_id),0),
   'magicEnabled',exists(select 1 from vk_private.online_settings where id and fireworks_magic_enabled),
   'magicGoldStreak',coalesce((select magic_gold_streak from vk_private.fireworks_progress where user_id=p.user_id),0),
   'fireworksMagicOwned','fireworks-magic-pin'=any(p.pins))
$$;

create or replace function vk_private.fireworks_v7_complete_internal(p_token uuid,p_events jsonb) returns jsonb
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;
 result text;v_score integer;v_tier text;award integer;first_pin boolean; g vk_private.fireworks_progress; old_best integer; v_new_best boolean; medal_ids text[]:='{}'; earned_pins text[]:='{}'; v_key_awarded boolean; v_hat_awarded boolean:=false; pin_id text; day_key date; verified jsonb; legacy_best integer;
begin
 select * into r from vk_private.fireworks_runs where token=p_token and user_id=p.user_id and protocol_version=7;
 if not found then result:='invalid';
 elsif r.status='completed' then result:='already_completed';
 elsif r.status='aborted' then result:='aborted';
 elsif r.status='expired' then result:='expired';
 elsif t>=r.expires_at then
  update vk_private.fireworks_runs set status='expired',ended_at=expires_at where token=r.token;
  result:='expired';
 elsif t<r.started_at+interval '442 seconds' then
  return jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from r.started_at+interval '442 seconds'-t))::integer,'profile',vk_private.payload(p));
 else
  verified:=vk_private.fireworks_v7_replay(r.seed,p_events);
  v_score:=(verified->>'score')::integer;
  if v_score is null then return jsonb_build_object('status','invalid','profile',vk_private.payload(p));end if;
  v_tier:=vk_private.fireworks_v7_tier(v_score);
  award:=case when v_score=0 then 0 when v_tier='gold' then 200 when v_tier='silver' then 150 when v_tier='bronze' then 100 else 50 end;
  first_pin:=not ('castle-fireworks-game-pin'=any(p.pins));
  if first_pin then
   p.pins:=array_append(p.pins,'castle-fireworks-game-pin');
   if cardinality(p.displayed_pins)<15 then
    p.displayed_pins:=array_append(p.displayed_pins,'castle-fireworks-game-pin');
    p.active_pin:=coalesce(p.active_pin,'castle-fireworks-game-pin');
   end if;
  end if;
  if not ('castle-fireworks-game-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'castle-fireworks-game-pin');end if;
  select score into old_best from vk_private.fireworks_v7_best where user_id=p.user_id;
  select score into legacy_best from vk_private.fireworks_best where user_id=p.user_id;
  v_new_best:=old_best is null or v_score>old_best;
  day_key:=vk_private.london_day(t);
  -- Durable daily marker prevents a second key even if older ledger rows
  -- have been pruned. The same locked profile serializes all reward RPCs.
  v_key_awarded:=v_score>=4660 and not exists(select 1 from vk_private.fireworks_progress
    where user_id=p.user_id and last_qualifying_key_day=day_key);
  insert into vk_private.fireworks_progress(user_id,shows,gold_shows,keys_earned,perfect_streak,last_qualifying_key_day,hat_qualifying_shows)
   values(p.user_id,1,case when v_score>=3200 then 1 else 0 end,case when v_key_awarded then 1 else 0 end,case when (verified->>'perfect')::boolean then 1 else 0 end,case when v_score>=4660 then day_key else null end,case when v_score>=4800 then 1 else 0 end)
   on conflict(user_id) do update set shows=fireworks_progress.shows+1,
    gold_shows=fireworks_progress.gold_shows+excluded.gold_shows,keys_earned=fireworks_progress.keys_earned+excluded.keys_earned,
    perfect_streak=case when (verified->>'perfect')::boolean then least(5,fireworks_progress.perfect_streak+1) else 0 end,
    last_qualifying_key_day=case when v_score>=4660 then day_key else fireworks_progress.last_qualifying_key_day end,
    hat_qualifying_shows=least(5,fireworks_progress.hat_qualifying_shows+excluded.hat_qualifying_shows)
   returning * into g;
  -- New Magic streak starts only once explicitly enabled. The canonical verified score (4,250+), not a client score or legacy conversion, is authoritative.
  if exists(select 1 from vk_private.online_settings where id and fireworks_magic_enabled) then
   update vk_private.fireworks_progress set magic_gold_streak=case when v_score>=4250 then least(5,magic_gold_streak+1) else 0 end
   where user_id=p.user_id returning * into g;
  end if;
  -- Any five completed verified V6 shows scoring at least 4,800 unlock the hat (non-consecutive).
  -- The canonical wardrobe item is granted once and survives later resets.
  if g.hat_qualifying_shows=5 and not ('wear:fireworks-champion-hat'=any(p.owned_items)) then
   p.owned_items:=array_append(p.owned_items,'wear:fireworks-champion-hat');
   v_hat_awarded:=true;
  end if;
  -- Previous personal best counts for the medal collection; keys and gold-show
  -- count are earned on new runs after this release.
  if greatest(v_score,coalesce(old_best,0))>=1300 or coalesce(legacy_best,0)>=11000 then medal_ids:=array_append(medal_ids,'fireworks-bronze-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=2250 or coalesce(legacy_best,0)>=19000 then medal_ids:=array_append(medal_ids,'fireworks-silver-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=3200 or coalesce(legacy_best,0)>=27000 then medal_ids:=array_append(medal_ids,'fireworks-gold-medal');end if;
  if g.gold_shows>=10 then medal_ids:=array_append(medal_ids,'fireworks-champion-pin');end if;
  foreach pin_id in array medal_ids loop
   if not (pin_id=any(p.pins)) then
    p.pins:=array_append(p.pins,pin_id);earned_pins:=array_append(earned_pins,pin_id);
    if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,pin_id);p.active_pin:=coalesce(p.active_pin,pin_id);end if;
   end if;
   if not (pin_id=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,pin_id);end if;
  end loop;
  -- The optional magic pin is permanent and account-bound. Do not silently
  -- equip it or change displayed/favourite pins: equip explicitly in Lanyard.
  if g.magic_gold_streak>=5 and exists(select 1 from vk_private.online_settings where id and fireworks_magic_enabled)
     and not ('fireworks-magic-pin'=any(p.pins)) then
   p.pins:=array_append(p.pins,'fireworks-magic-pin');
   earned_pins:=array_append(earned_pins,'fireworks-magic-pin');
   if not ('fireworks-magic-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'fireworks-magic-pin');end if;
  end if;
  update vk_private.fireworks_runs set status='completed',ended_at=t,score=v_score,tier=v_tier,coins_awarded=award,first_pin_awarded=first_pin,new_best=v_new_best,key_awarded=v_key_awarded,progress_pins=earned_pins,champion_hat_awarded=v_hat_awarded,v6_result=verified
   where token=r.token returning * into r;
  update vk_private.profiles set coins=coins+award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,
   owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
  insert into vk_private.fireworks_v7_best(user_id,score,tier,completed_at) values(p.user_id,v_score,v_tier,t)
   on conflict(user_id) do update set score=excluded.score,tier=excluded.tier,completed_at=excluded.completed_at
   where fireworks_v7_best.score<excluded.score;
  result:='completed';
 end if;
 if result in ('completed','already_completed') then
  return r.v6_result||jsonb_build_object('status',result,'protocolVersion',7,'profile',vk_private.payload(p),'score',r.score,'tier',r.tier,
   'coinsAwarded',r.coins_awarded,'firstPinAwarded',r.first_pin_awarded,'leaderboard',vk_private.fireworks_v7_leaderboard(p.user_id),
   'newBest',r.new_best,'keyAwarded',r.key_awarded,'newPins',to_jsonb(array_remove(r.progress_pins,'fireworks-magic-pin')),'magicPinAwarded',coalesce('fireworks-magic-pin'=any(r.progress_pins),false),'championHatAwarded',r.champion_hat_awarded,'progress',vk_private.fireworks_v7_progress_payload(p));
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end; $$;

-- Own progress/cooldown only. The public profile payload is deliberately
-- untouched so this migration is independent of Lanyard/trading changes.
create function public.vk_fireworks_magic_progress() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();p vk_private.profiles;t timestamptz:=clock_timestamp();streak integer;enabled boolean;equipped boolean;cast_at timestamptz;
begin
 select * into p from vk_private.profiles where user_id=u and suspended_at is null;
 if not found then raise exception 'Magic unavailable' using errcode='42501';end if;
 select fireworks_magic_enabled into enabled from vk_private.online_settings where id;
 select activated_at into cast_at from vk_private.fireworks_magic_casts where user_id=u;
 select magic_gold_streak,magic_equipped into streak,equipped from vk_private.fireworks_progress where user_id=u;
 -- Reflect a not-yet-refreshed terminal attempt without changing the ledger
 -- in this read-only endpoint. The canonical status update resets on refresh.
 if exists(select 1 from vk_private.fireworks_runs r where r.user_id=u and r.protocol_version=7 and r.status='active' and r.expires_at<=t)
  or exists(select 1 from vk_private.fireworks_v6_match_players mp join vk_private.fireworks_v6_matches m on m.id=mp.match_id
    where mp.user_id=u and mp.state='joined' and m.protocol_version=7 and m.starts_at is not null and m.starts_at+interval '12 minutes'<=t) then streak:=0;end if;
 return jsonb_build_object('enabled',coalesce(enabled,false),'goldStreak',coalesce(streak,0),'owned','fireworks-magic-pin'=any(p.pins),'equipped',coalesce(equipped,false) and 'fireworks-magic-pin'=any(p.pins),'cooldownUntil',cast_at+interval '60 seconds','serverNow',t);
end $$;

-- Explicit independent Magic slot: no legacy display/favorite/active-pin
-- alteration, no auto-equip on award, no trade-offer or profile-version change.
create function public.vk_fireworks_magic_equip(p_equipped boolean) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();p vk_private.profiles;
begin
 select * into p from vk_private.profiles where user_id=u and avatar is not null and suspended_at is null for update;
 if not found or p_equipped is null or not ('fireworks-magic-pin'=any(p.pins))
  or not exists(select 1 from vk_private.online_settings where id and fireworks_magic_enabled) then
  raise exception 'Magic equip unavailable' using errcode='42501';end if;
 insert into vk_private.fireworks_progress(user_id,magic_equipped) values(u,p_equipped)
 on conflict(user_id) do update set magic_equipped=excluded.magic_equipped;
 return public.vk_fireworks_magic_progress();
end $$;

-- Cosmetic activation: server-verified ownership + explicitly equipped
-- lanyard pin, current public outdoor presence, one atomic cooldown per
-- account. No position/target/effect score supplied by client.
create function public.vk_fireworks_magic_activate() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();p vk_private.profiles;t timestamptz;zone_name text;last_cast vk_private.fireworks_magic_casts;
begin
 select * into p from vk_private.profiles where user_id=u and avatar is not null and suspended_at is null for update;
 if not found or not exists(select 1 from vk_private.online_settings where id and fireworks_magic_enabled and social_enabled) then return jsonb_build_object('status','unavailable');end if;
 t:=clock_timestamp();
 if not ('fireworks-magic-pin'=any(p.pins)) then return jsonb_build_object('status','locked');end if;
 if not exists(select 1 from vk_private.fireworks_progress where user_id=u and magic_equipped) then return jsonb_build_object('status','not_equipped');end if;
 select zone into zone_name from vk_private.social_presence where user_id=u and zone in ('esplanade','park') and updated_at>t-interval '12 seconds';
 if zone_name is null then return jsonb_build_object('status','not_available_here');end if;
 -- Canonical ranked active attempts also disable the cosmetic outside the
 -- actual gameplay UI; stale outdoor presence cannot bypass this check.
 if exists(select 1 from vk_private.fireworks_runs where user_id=u and status='active' and expires_at>t)
  or exists(select 1 from vk_private.fireworks_v6_match_players mp join vk_private.fireworks_v6_matches m on m.id=mp.match_id where mp.user_id=u and mp.state='joined' and coalesce(m.starts_at+interval '12 minutes',m.join_deadline)>t) then
  return jsonb_build_object('status','not_available_here');end if;
 insert into vk_private.fireworks_magic_casts(user_id,activated_at,zone) values(u,t,zone_name)
 on conflict(user_id) do update set event_id=gen_random_uuid(),activated_at=excluded.activated_at,zone=excluded.zone
 where fireworks_magic_casts.activated_at<=t-interval '60 seconds' returning * into last_cast;
 if not found then select * into last_cast from vk_private.fireworks_magic_casts where user_id=u;
  return jsonb_build_object('status','cooldown','cooldownUntil',last_cast.activated_at+interval '60 seconds','serverNow',t);end if;
 return jsonb_build_object('status','cast','eventId',last_cast.event_id,'startedAt',last_cast.activated_at,'cooldownUntil',last_cast.activated_at+interval '60 seconds','serverNow',t);
end $$;

-- At most six currently visible, unblocked nearby public player IDs and
-- event timestamps. No private account identifiers, inventory or location
-- disclosed; peers already have the ordinary room presence data.
create function public.vk_fireworks_magic_nearby() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();t timestamptz:=clock_timestamp();me vk_private.social_presence;events jsonb;
begin
 if not exists(select 1 from vk_private.online_settings where id and fireworks_magic_enabled and social_enabled)
  or not exists(select 1 from vk_private.profiles p where p.user_id=u and p.suspended_at is null and p.avatar is not null) then
  return jsonb_build_object('events','[]'::jsonb,'serverNow',t);end if;
 select * into me from vk_private.social_presence where user_id=u and zone in ('esplanade','park') and updated_at>t-interval '12 seconds';
 if not found then return jsonb_build_object('events','[]'::jsonb,'serverNow',t);end if;
 select coalesce(jsonb_agg(to_jsonb(q) order by q.distance,q."startedAt"),'[]'::jsonb) into events from (
  select sp.player_id as "playerId",c.event_id as "eventId",c.activated_at as "startedAt",(pr.x-me.x)^2+(pr.z-me.z)^2 as distance
   from vk_private.fireworks_magic_casts c join vk_private.social_presence pr on pr.user_id=c.user_id and pr.zone=c.zone
   join vk_private.social_players sp on sp.user_id=c.user_id join vk_private.profiles p on p.user_id=c.user_id
   where c.user_id<>u and c.zone=me.zone and c.activated_at>t-interval '6 seconds' and pr.updated_at>t-interval '12 seconds' and p.suspended_at is null
    and abs(pr.x-me.x)<=18 and abs(pr.z-me.z)<=18 and abs(pr.y-me.y)<=3.5 and (pr.x-me.x)^2+(pr.z-me.z)^2<=324
    and not vk_private.social_blocked(u,c.user_id)
   order by distance,c.activated_at limit 6
 )q;
 -- Remove helper distance; event consumers already know visible peer IDs.
 return jsonb_build_object('events',(select coalesce(jsonb_agg(e - 'distance'),'[]'::jsonb) from jsonb_array_elements(events) e),'serverNow',t);
end $$;
revoke all on function vk_private.fireworks_magic_break_run(),vk_private.fireworks_magic_break_match() from public,anon,authenticated;
revoke all on function public.vk_fireworks_magic_progress(),public.vk_fireworks_magic_equip(boolean),public.vk_fireworks_magic_activate(),public.vk_fireworks_magic_nearby() from public,anon,authenticated;
grant execute on function public.vk_fireworks_magic_progress(),public.vk_fireworks_magic_equip(boolean),public.vk_fireworks_magic_activate(),public.vk_fireworks_magic_nearby() to authenticated;
commit;
