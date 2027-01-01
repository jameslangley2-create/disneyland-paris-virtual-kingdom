-- Economy rebalance: round coin prices and rewards. Does not rewrite earlier migrations.
begin;

update vk_private.clothing_catalog set price=150 where id='adventure';
update vk_private.clothing_catalog set price=50 where id='boots';
update vk_private.clothing_catalog set price=150 where id='cargo';
update vk_private.clothing_catalog set price=50 where id='chinos';
update vk_private.clothing_catalog set price=150 where id='coat';
update vk_private.clothing_catalog set price=50 where id='crimson';
update vk_private.clothing_catalog set price=50 where id='denim';
update vk_private.clothing_catalog set price=150 where id='ears';
update vk_private.clothing_catalog set price=150 where id='field';
update vk_private.clothing_catalog set price=50 where id='green';
update vk_private.clothing_catalog set price=50 where id='knit';
update vk_private.clothing_catalog set price=150 where id='letter';
update vk_private.clothing_catalog set price=50 where id='navy';
update vk_private.clothing_catalog set price=50 where id='red';
update vk_private.clothing_catalog set price=150 where id='reverse';
update vk_private.clothing_catalog set price=150 where id='roses';
update vk_private.clothing_catalog set price=150 where id='royal';
update vk_private.clothing_catalog set price=150 where id='safari';
update vk_private.clothing_catalog set price=50 where id='shorts';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-knight-helm';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-knight-tabard';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-knight-trousers';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-rose-jacket';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-rose-skirt';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-rose-tiara';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-royal-circlet';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-royal-coat';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-royal-trousers';
update vk_private.clothing_catalog set price=700 where id='sir-mickeys-sorcerer-hat';
update vk_private.clothing_catalog set price=400 where id='sir-mickeys-sorcerer-trousers';
update vk_private.clothing_catalog set price=500 where id='sir-mickeys-sorcerer-tunic';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-tailor-cap';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-tailor-doublet';
update vk_private.clothing_catalog set price=150 where id='sir-mickeys-tailor-trousers';
update vk_private.clothing_catalog set price=50 where id='skirt';
update vk_private.clothing_catalog set price=50 where id='specs';
update vk_private.clothing_catalog set price=50 where id='square';
update vk_private.clothing_catalog set price=50 where id='stripes';
update vk_private.clothing_catalog set price=50 where id='sun';
update vk_private.clothing_catalog set price=150 where id='varsity';
update vk_private.clothing_catalog set price=50 where id='white';
update vk_private.clothing_catalog set price=150 where id in ('motors-gent-top','motors-gent-trousers','motors-gent-boater','motors-victorian-top','motors-victorian-skirt','motors-victorian-boater','motors-dapper-top','motors-dapper-trousers','motors-dapper-boater','motors-railroad-top','motors-railroad-trousers','motors-caseys-top','motors-caseys-trousers','motors-vintage-mickey-tee','sorcerer-fleece');
update vk_private.clothing_catalog set price=50 where id in ('motors-railroad-cap','motors-caseys-cap');

update vk_private.pin_catalog set price=150 where id in ('mouse-icon-pin','fireworks-pin','arcade-pin','castle-holiday-pin','disneyland-hotel-pin','medieval-magic-mickey-knight-pin','vmk-nightmare-before-christmas-pin','vmk-rocketship-pin','vmk-snow-white-pin','vmk-haunted-mansion-pin','vmk-matterhorn-pin','vmk-pirates-caribbean-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin');

alter table vk_private.fireworks_runs drop constraint if exists fireworks_runs_coins_awarded_check;
alter table vk_private.fireworks_runs add constraint fireworks_runs_coins_awarded_check check (coins_awarded in (0,25,50,75,100,150,200));
alter table vk_private.jungle_runs drop constraint if exists jungle_runs_coins_awarded_check;
alter table vk_private.jungle_runs add constraint jungle_runs_coins_awarded_check check (coins_awarded in (0,25,50,75,100,150,200));
alter table vk_private.jungle_v2_runs drop constraint if exists jungle_v2_runs_coins_awarded_check;
alter table vk_private.jungle_v2_runs add constraint jungle_v2_runs_coins_awarded_check check (coins_awarded in (0,25,50,75,100,150,200));

alter table vk_private.caseys_food_receipts drop constraint if exists caseys_food_receipts_cost_check;
alter table vk_private.caseys_food_receipts add constraint caseys_food_receipts_cost_check check (cost in (50,100));

create or replace function vk_private.fireworks_v7_tier(score integer) returns text
language sql immutable set search_path=pg_catalog as $$
 select case when score>=3200 then 'gold' when score>=2250 then 'silver' when score>=1300 then 'bronze' else 'complete' end
$$;

create or replace function vk_private.fireworks_v7_replay(p_seed integer,p_events jsonb) returns jsonb
language plpgsql immutable set search_path=pg_catalog as $$
declare counts integer[]:=array[14,16,18,20,22,24,26,28,30,34];
 unlocks integer[]:=array[2,3,4,5,7]; clusters integer[]:=array[1,1,1,2,2]; leads integer[]:=array[2600,2400,2200,2000,1800]; finale_counts integer[]:=array[4,5,6,7,8]; flawless_windows integer[]:=array[340,310,280,250,220];
 targets integer[]:='{}'; types integer[]:='{}'; waves integer[]:='{}'; shell_leads integer[]:='{}'; finales boolean[]:='{}'; windows integer[]:='{}';
 seen boolean[]:=array_fill(false,array[232]); attempted integer[]:='{}';round_scores integer[]:=array_fill(0,array[10]);
 rng bigint:=p_seed;draw1 bigint;draw2 bigint;n integer;level integer;unlocked integer;cluster integer;groups integer;g integer;k integer;normal_count integer;is_finale boolean;
 r integer;j integer;i integer;shell_id integer;target integer;type_id integer;
 e jsonb;kind text;id_num numeric;t_num numeric;type_num numeric;chosen integer;active_t integer;wave integer;previous_t integer:=-1;ids integer[];err integer;pts integer;
 mult2 integer:=2;score integer:=0;hits integer:=0;flawless integer:=0;streak integer:=0;max_streak integer:=0;
 next_all_at integer:=0;tier text;coins integer;
begin
 if p_seed is null or p_seed not between 1 and 2147483646 or p_events is null or jsonb_typeof(p_events)<>'array' or octet_length(p_events::text)>49152 then return null;end if;
 if jsonb_array_length(p_events)>232 then return null;end if;
 for r in 0..9 loop
  n:=counts[r+1];level:=r/2;unlocked:=unlocks[level+1];cluster:=clusters[level+1];normal_count:=n-case when r%2=1 then finale_counts[level+1] else 0 end;groups:=(normal_count+cluster-1)/cluster;
  for j in 0..n-1 loop
   rng:=(rng*48271)%2147483647;draw1:=rng;rng:=(rng*48271)%2147483647;draw2:=rng;
   rng:=(rng*48271)%2147483647;rng:=(rng*48271)%2147483647;
   g:=j/cluster;k:=j%cluster;
   is_finale:=j>=normal_count;
   target:=r*40000+case when is_finale then 36500 else 3000+g*((case when r%2=1 then 28800 else 33000 end)-(cluster-1)*550)/greatest(1,groups-1)+k*550+(draw1%101)::integer-50 end;
   type_id:=(draw2%unlocked)::integer;
   targets:=array_append(targets,target);types:=array_append(types,type_id);waves:=array_append(waves,r);shell_leads:=array_append(shell_leads,case when is_finale then 2650 else leads[level+1] end);finales:=array_append(finales,is_finale);windows:=array_append(windows,case when is_finale then 500 else flawless_windows[level+1] end);
  end loop;
 end loop;
 for e in select value from jsonb_array_elements(p_events) loop
  if jsonb_typeof(e)<>'object' or coalesce(jsonb_typeof(e->'kind'),'')<>'string' or coalesce(jsonb_typeof(e->'t'),'')<>'number' or coalesce(jsonb_typeof(e->'type'),'')<>'number' then return null;end if;
  kind:=e->>'kind';
  if kind='hit' then
   if coalesce(jsonb_typeof(e->'id'),'')<>'number' or e-'kind'-'id'-'t'-'type'<>'{}'::jsonb then return null;end if;
   id_num:=(e->>'id')::numeric;
   if id_num not between 0 and 231 or id_num<>trunc(id_num) then return null;end if;
   shell_id:=id_num::integer;
  elsif kind='finale' then
   if e-'kind'-'t'-'type'<>'{}'::jsonb then return null;end if;
  else return null;end if;
  t_num:=(e->>'t')::numeric;type_num:=(e->>'type')::numeric;
  if t_num<0 or t_num>=400000 or t_num<>trunc(t_num) or type_num<0 or type_num>6 or type_num<>trunc(type_num) then return null;end if;
  active_t:=t_num::integer;chosen:=type_num::integer;wave:=active_t/40000;
  if active_t<previous_t or chosen>=unlocks[wave/2+1] then return null;end if;
  previous_t:=active_t;
  if kind='hit' then
   i:=shell_id+1;
   if seen[i] or finales[i] or waves[i]<>wave or active_t<targets[i]-shell_leads[i] or active_t>targets[i]+1000 then return null;end if;
   ids:=array[shell_id];
  else
   if chosen<>0 or wave%2<>1 then return null;end if;
   ids:='{}';
   for i in 1..232 loop
    if finales[i] and waves[i]=wave then
     if seen[i] or active_t not between targets[i]-shell_leads[i] and targets[i]+1000 then return null;end if;
     ids:=array_append(ids,i-1);
    end if;
   end loop;
   if cardinality(ids)=0 then return null;end if;
  end if;
  foreach shell_id in array ids loop
   i:=shell_id+1;seen[i]:=true;attempted:=array_append(attempted,shell_id);
   err:=abs(active_t-targets[i]);
   if (finales[i] or chosen=types[i]) and err<=windows[i] then
    pts:=4*mult2;mult2:=least(6,mult2+1);flawless:=flawless+1;streak:=streak+1;max_streak:=greatest(max_streak,streak);
   else
    pts:=case when not finales[i] and chosen<>types[i] then 0 when err<=greatest(600,windows[i]+160) then 6 when err<=800 then 4 when err<=1000 then 2 else 0 end;
    mult2:=2;streak:=0;
   end if;
   if pts>0 then hits:=hits+1;end if;
   score:=score+pts;round_scores[wave+1]:=round_scores[wave+1]+pts;
  end loop;
 end loop;
 tier:=vk_private.fireworks_v7_tier(score);coins:=case when score=0 then 0 when tier='gold' then 200 when tier='silver' then 150 when tier='bronze' then 100 else 50 end;
 return jsonb_build_object('score',score,'hits',hits,'flawless',flawless,'multiplier',mult2/2.0,'streak',streak,'maxStreak',max_streak,
 'attemptedIds',to_jsonb(attempted),'nextAllAt',next_all_at,'perfect',flawless=232,'tier',tier,'coins',coins,'roundScores',to_jsonb(round_scores));
end $$;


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
   'newBest',r.new_best,'keyAwarded',r.key_awarded,'newPins',to_jsonb(r.progress_pins),'championHatAwarded',r.champion_hat_awarded,'progress',vk_private.fireworks_v7_progress_payload(p));
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end; $$;


create or replace function public.vk_ride_complete(p_ride_id text,p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.ride_identity_for(p_ride_id); t timestamptz:=clock_timestamp(); a vk_private.ride_attempts;
 result text; awarded boolean:=false; min_seconds integer:=vk_private.ride_min_seconds(p_ride_id); first_today boolean; ride_award integer;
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
   first_today:=not exists(select 1 from vk_private.ride_attempts x where x.user_id=p.user_id and x.ride_id=a.ride_id and x.status='completed' and x.token<>a.token and vk_private.london_day(x.ended_at)=vk_private.london_day(t));
   ride_award:=case when a.ride_id='snow-white' then case when first_today then 100 else 50 end when a.ride_id='small-world' then case when first_today then 150 else 50 end else 0 end;
   update vk_private.ride_attempts set status='completed',ended_at=t,treasure_key_awarded=awarded where token=a.token returning * into a;
   update vk_private.profiles set coins=coins+ride_award,version=version+1 where user_id=p.user_id returning * into p;
   result:='completed';
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p),
  'keyAwarded',case when result in ('completed','already_completed') then a.treasure_key_awarded else false end,
  'treasure',vk_private.pirates_progress_payload(p,t));
end; $$;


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
  award:=case when v_score>=14000 then 200 when v_score>=10000 then 150 when v_score>=6000 then 100 when v_score>0 then 50 else 0 end;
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
  award:=case when v_score>=26000 then 200 when v_score>=18600 then 150 when v_score>=11200 then 100 when v_score>0 then 50 else 0 end;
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


create or replace function public.vk_caseys_buy_food(p_request_id uuid,p_item_id text) returns jsonb
 language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity(); p vk_private.profiles; result text:='invalid';
begin
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null or not coalesce(p.avatar->>'starter' in ('park','explorer','classic'),false) then
  raise exception 'Create your park character first' using errcode='42501';
 end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501';end if;
 if p_request_id is not null and p_item_id='caseys-classic-hot-dog' then
  if exists(select 1 from vk_private.caseys_food_receipts where user_id=u and request_id=p_request_id) then result:='already_purchased';
  elsif p.coins<50 then result:='insufficient';
  else
   insert into vk_private.caseys_food_receipts(user_id,request_id,item_id,cost) values(u,p_request_id,'caseys-classic-hot-dog' ,50);
   update vk_private.profiles set coins=coins-50,version=version+1 where user_id=u returning * into p;
   result:='purchased';
  end if;
 end if;
 return jsonb_build_object('status',result,'itemId','caseys-classic-hot-dog','cost',50,'profile',vk_private.payload(p));
end $$;
revoke all on function public.vk_caseys_buy_food(uuid,text) from public,anon,authenticated;
grant execute on function public.vk_caseys_buy_food(uuid,text) to authenticated;

-- Paid timed challenge: one debit per run; a replay must prove five timed hits.

create or replace function public.vk_caseys_challenge_start(p_request_id uuid) returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.caseys_challenge_identity(); r vk_private.caseys_challenge_runs;t timestamptz:=clock_timestamp();
begin
 if p_request_id is null then return vk_private.caseys_challenge_start_payload(p,r,'invalid',t);end if;
 update vk_private.caseys_challenge_runs set status='expired',ended_at=t where user_id=p.user_id and status='active' and expires_at<=t;
 select a.* into r from vk_private.caseys_challenge_requests q join vk_private.caseys_challenge_runs a using(token) where q.user_id=p.user_id and q.request_id=p_request_id;
 if found then return vk_private.caseys_challenge_start_payload(p,r,case when r.status='active' then 'active' else 'already_completed' end,t);end if;
 select * into r from vk_private.caseys_challenge_runs where user_id=p.user_id and status='active';
 if found then
  insert into vk_private.caseys_challenge_requests values(p.user_id,p_request_id,r.token);
  return vk_private.caseys_challenge_start_payload(p,r,'active',t);
 end if;
 if p.coins<50 then return vk_private.caseys_challenge_start_payload(p,r,'insufficient',t);end if;
 insert into vk_private.caseys_challenge_runs(user_id,seed,started_at,expires_at) values(p.user_id,1+vk_private.pirates_random_below(1000000),t,t+interval '120 seconds') returning * into r;
 insert into vk_private.caseys_challenge_requests values(p.user_id,p_request_id,r.token);
 update vk_private.profiles set coins=coins-50,version=version+1 where user_id=p.user_id returning * into p;
 return vk_private.caseys_challenge_start_payload(p,r,'started',t);
end $$;


create or replace function public.vk_esmeralda_visit() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity(); p vk_private.profiles; t timestamptz;
 first_visit boolean; result text; award integer:=50; bonus text; pool text[];
begin
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null then raise exception 'Create your park character first' using errcode='42501'; end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501'; end if;
 t:=clock_timestamp();
 first_visit:=p.esmeralda_visited_at is null;
 if not first_visit and p.esmeralda_visited_at+interval '12 hours'>t then
  return jsonb_build_object('status','cooldown','nextAt',p.esmeralda_visited_at+interval '12 hours','profile',vk_private.payload(p));
 end if;
 if first_visit and not ('esmeralda-pin'=any(p.pins)) then
  p.pins:=array_append(p.pins,'esmeralda-pin');
  if cardinality(p.displayed_pins)<15 then
   p.displayed_pins:=array_append(p.displayed_pins,'esmeralda-pin');
   p.active_pin:=coalesce(p.active_pin,'esmeralda-pin');
  end if;
 end if;
 if first_visit and not ('esmeralda-pin'=any(p.owned_items)) then
  p.owned_items:=array_append(p.owned_items,'esmeralda-pin');
 end if;
 if not first_visit and random()<0.05 then
  pool:=array(select c.id from vk_private.pin_catalog c
   where c.price=50 and (c.sale_ends_at is null or c.sale_ends_at>t)
    and c.id in ('vmk-aladdin-pin','vmk-alice-wonderland-pin','vmk-autopia-pin','vmk-cinderella-pin','vmk-disney-mgm-studio-pin','vmk-animal-kingdom-pin','vmk-california-adventure-pin','vmk-dumbo-pin','vmk-epcot-pin','vmk-fantasyland-castle-pin','vmk-hong-kong-fantasyland-pin','vmk-hong-kong-main-street-pin','main-street-usa-pin','disney-co-toy-pin','candy-palace-pin','caseys-hotdog-pin','storybook-store-pin','castle-pin','cafe-pin','gifts-pin','bakery-pin')
    and not (c.id=any(p.pins)) and not (c.id=any(p.owned_items))
   order by c.id);
  if cardinality(pool)>0 then
   bonus:=pool[1+floor(random()*cardinality(pool))::int];
   p.pins:=array_append(p.pins,bonus);
   if not (bonus=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,bonus); end if;
   if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,bonus); p.active_pin:=coalesce(p.active_pin,bonus); end if;
  end if;
 end if;
 update vk_private.profiles set esmeralda_visited_at=t,coins=coins+award,pins=p.pins,
  displayed_pins=p.displayed_pins,active_pin=p.active_pin,owned_items=p.owned_items,version=version+1
 where user_id=u returning * into p;
 result:=case when first_visit then 'first' else 'returned' end;
 return jsonb_build_object('status',result,'nextAt',t+interval '12 hours','bonusPin',bonus,'profile',vk_private.payload(p));
end $$;

alter table vk_private.profiles add column if not exists dragon_visited_at timestamptz;
create or replace function public.vk_dragon_visit() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity(); p vk_private.profiles; t timestamptz;
 first_visit boolean; result text; award integer; pin_awarded boolean:=false;
begin
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null then raise exception 'Create your park character first' using errcode='42501'; end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501'; end if;
 t:=clock_timestamp();
 first_visit:=p.dragon_visited_at is null;
 if not first_visit and p.dragon_visited_at+interval '12 hours'>t then
  return jsonb_build_object('status','cooldown','nextAt',p.dragon_visited_at+interval '12 hours','coinsAwarded',0,'pinAwarded',false,'profile',vk_private.payload(p));
 end if;
 award:=case when first_visit then 100 else 50 end;
 if (first_visit or (not ('dragons-lair-pin'=any(p.pins)) and random()<0.10)) and not ('dragons-lair-pin'=any(p.pins)) then
  p.pins:=array_append(p.pins,'dragons-lair-pin');
  pin_awarded:=true;
  if cardinality(p.displayed_pins)<15 then
   p.displayed_pins:=array_append(p.displayed_pins,'dragons-lair-pin');
   p.active_pin:=coalesce(p.active_pin,'dragons-lair-pin');
  end if;
 end if;
 if pin_awarded and not ('dragons-lair-pin'=any(p.owned_items)) then
  p.owned_items:=array_append(p.owned_items,'dragons-lair-pin');
 end if;
 update vk_private.profiles set dragon_visited_at=t,coins=coins+award,pins=p.pins,
  displayed_pins=p.displayed_pins,active_pin=p.active_pin,owned_items=p.owned_items,version=version+1
 where user_id=u returning * into p;
 result:=case when first_visit then 'first' else 'returned' end;
 return jsonb_build_object('status',result,'nextAt',t+interval '12 hours','coinsAwarded',award,'pinAwarded',pin_awarded,'profile',vk_private.payload(p));
end $$;
revoke all on function public.vk_dragon_visit() from public,anon,authenticated;
grant execute on function public.vk_dragon_visit() to authenticated;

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
  'hm-2019-steamboat-willie-chaser-pin','hm-2019-two-gun-mickey-pin',
  'medieval-magic-mickey-knight-pin','dragons-lair-pin'
 )
$$;


revoke all on function vk_private.tradeable_pin(text) from public,anon,authenticated;
commit;
