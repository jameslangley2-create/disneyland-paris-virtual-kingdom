-- Repeatable skill rewards: private counters, server-derived keys, fixed
-- treasure chest and unique score medals. No client-supplied score or price.
begin;
create table vk_private.fireworks_progress(
 user_id uuid primary key references vk_private.profiles(user_id) on delete cascade,
 shows integer not null default 0 check(shows>=0),
 gold_shows integer not null default 0 check(gold_shows between 0 and shows),
 keys_earned integer not null default 0 check(keys_earned between 0 and gold_shows),
 chests_opened integer not null default 0 check(chests_opened between 0 and keys_earned)
);
alter table vk_private.fireworks_progress enable row level security;
revoke all on vk_private.fireworks_progress from public,anon,authenticated;
alter table vk_private.fireworks_runs add column new_best boolean not null default false,
 add column key_awarded boolean not null default false,
 add column progress_pins text[] not null default '{}';
create function vk_private.fireworks_progress_payload(p vk_private.profiles) returns jsonb
language sql stable set search_path=pg_catalog as $$
select jsonb_build_object('best',coalesce(b.score,0),'hasPlayed',b.user_id is not null,
 'shows',coalesce(g.shows,0),'goldShows',coalesce(g.gold_shows,0),
 'keys',coalesce(g.keys_earned-g.chests_opened,0),'chestsOpened',coalesce(g.chests_opened,0),
 'pins',to_jsonb(array(select id from unnest(p.pins) as id where id in
 ('fireworks-bronze-medal','fireworks-silver-medal','fireworks-gold-medal','fireworks-champion-pin','fireworks-treasure-pin'))))
from (select p.user_id as user_id) u
left join vk_private.fireworks_progress g using(user_id)
left join vk_private.fireworks_best b using(user_id);
$$;
revoke execute on function vk_private.fireworks_progress_payload(vk_private.profiles) from public,anon,authenticated;
create function public.vk_fireworks_progress() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin return vk_private.fireworks_progress_payload(p);end; $$;
create or replace function public.vk_fireworks_complete(p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;
 result text;v_score integer;v_tier text;award integer;first_pin boolean; g vk_private.fireworks_progress; old_best integer; v_new_best boolean; medal_ids text[]:='{}'; earned_pins text[]:='{}'; v_key_awarded boolean; pin_id text;
begin
 select * into r from vk_private.fireworks_runs where token=p_token and user_id=p.user_id;
 if not found then result:='invalid';
 elsif r.status='completed' then result:='already_completed';
 elsif r.status='aborted' then result:='aborted';
 elsif r.status='expired' then result:='expired';
 elsif t>=r.expires_at then
  update vk_private.fireworks_runs set status='expired',ended_at=expires_at where token=r.token;
  result:='expired';
 elsif t<r.started_at+interval '75 seconds' then
  return jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from r.started_at+interval '75 seconds'-t))::integer,'profile',vk_private.payload(p));
 else
  v_score:=vk_private.fireworks_score(r.seed,p_events);
  if v_score is null then return jsonb_build_object('status','invalid','profile',vk_private.payload(p));end if;
  v_tier:=vk_private.fireworks_tier(v_score);
  award:=case v_tier when 'gold' then 100 when 'silver' then 75 when 'bronze' then 50 else 25 end;
  first_pin:=not ('castle-fireworks-game-pin'=any(p.pins));
  if first_pin then
   p.pins:=array_append(p.pins,'castle-fireworks-game-pin');
   if cardinality(p.displayed_pins)<15 then
    p.displayed_pins:=array_append(p.displayed_pins,'castle-fireworks-game-pin');
    p.active_pin:=coalesce(p.active_pin,'castle-fireworks-game-pin');
   end if;
  end if;
  if not ('castle-fireworks-game-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'castle-fireworks-game-pin');end if;
  select score into old_best from vk_private.fireworks_best where user_id=p.user_id;
  v_new_best:=old_best is null or v_score>old_best;
  v_key_awarded:=v_score>=30000;
  insert into vk_private.fireworks_progress(user_id,shows,gold_shows,keys_earned)
   values(p.user_id,1,case when v_score>=27000 then 1 else 0 end,case when v_key_awarded then 1 else 0 end)
   on conflict(user_id) do update set shows=fireworks_progress.shows+1,
    gold_shows=fireworks_progress.gold_shows+excluded.gold_shows,keys_earned=fireworks_progress.keys_earned+excluded.keys_earned
   returning * into g;
  -- Previous personal best counts for the medal collection; keys and gold-show
  -- count are earned on new runs after this release.
  if greatest(v_score,coalesce(old_best,0))>=11000 then medal_ids:=array_append(medal_ids,'fireworks-bronze-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=19000 then medal_ids:=array_append(medal_ids,'fireworks-silver-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=27000 then medal_ids:=array_append(medal_ids,'fireworks-gold-medal');end if;
  if g.gold_shows>=10 then medal_ids:=array_append(medal_ids,'fireworks-champion-pin');end if;
  foreach pin_id in array medal_ids loop
   if not (pin_id=any(p.pins)) then
    p.pins:=array_append(p.pins,pin_id);earned_pins:=array_append(earned_pins,pin_id);
    if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,pin_id);p.active_pin:=coalesce(p.active_pin,pin_id);end if;
   end if;
   if not (pin_id=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,pin_id);end if;
  end loop;
  update vk_private.fireworks_runs set status='completed',ended_at=t,score=v_score,tier=v_tier,coins_awarded=award,first_pin_awarded=first_pin,new_best=v_new_best,key_awarded=v_key_awarded,progress_pins=earned_pins
   where token=r.token returning * into r;
  update vk_private.profiles set coins=coins+award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,
   owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
  insert into vk_private.fireworks_best(user_id,score,tier,completed_at) values(p.user_id,v_score,v_tier,t)
   on conflict(user_id) do update set score=excluded.score,tier=excluded.tier,completed_at=excluded.completed_at
   where fireworks_best.score<excluded.score;
  result:='completed';
 end if;
 if result in ('completed','already_completed') then
  return jsonb_build_object('status',result,'profile',vk_private.payload(p),'score',r.score,'tier',r.tier,
   'coinsAwarded',r.coins_awarded,'firstPinAwarded',r.first_pin_awarded,'leaderboard',vk_private.fireworks_leaderboard(p.user_id),
   'newBest',r.new_best,'keyAwarded',r.key_awarded,'newPins',to_jsonb(r.progress_pins),'progress',vk_private.fireworks_progress_payload(p));
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end; $$;
-- Claim ordinal is idempotent: retries cannot spend a second key.
create function public.vk_fireworks_open_chest(p_claim integer) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();g vk_private.fireworks_progress;
 outcome text;reward_pin boolean:=false;
begin
 select * into g from vk_private.fireworks_progress where user_id=p.user_id for update;
 if p_claim is null or p_claim<1 then outcome:='invalid';
 elsif not found then outcome:='no_key';
 elsif p_claim<=g.chests_opened then outcome:='already_claimed';
 elsif p_claim<>g.chests_opened+1 then outcome:='invalid';
 elsif g.keys_earned<=g.chests_opened then outcome:='no_key';
 else
  reward_pin:=not ('fireworks-treasure-pin'=any(p.pins));
  if reward_pin then
   p.pins:=array_append(p.pins,'fireworks-treasure-pin');
   if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,'fireworks-treasure-pin');p.active_pin:=coalesce(p.active_pin,'fireworks-treasure-pin');end if;
  end if;
  if not ('fireworks-treasure-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'fireworks-treasure-pin');end if;
  update vk_private.fireworks_progress set chests_opened=chests_opened+1 where user_id=p.user_id;
  update vk_private.profiles set coins=coins+25,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,
   owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
  outcome:='opened';
 end if;
 return jsonb_build_object('status',outcome,'coinsAwarded',case when outcome='opened' then 25 else 0 end,
   'pinAwarded',reward_pin,'profile',vk_private.payload(p),'progress',vk_private.fireworks_progress_payload(p));
end; $$;
revoke execute on function public.vk_fireworks_progress(),public.vk_fireworks_open_chest(integer) from public,anon,authenticated;
grant execute on function public.vk_fireworks_progress(),public.vk_fireworks_open_chest(integer) to authenticated;
commit;
