-- Grand Finale protocol V7. Additive, feature gate initially OFF.
-- Existing V1 and V6 runs/receipts/rewards remain unchanged. All versions use one
-- profile-lock and run ledger; V6/V7 reuse the same locked match membership.
begin;
alter table vk_private.online_settings add column fireworks_v7_enabled boolean not null default false;
alter table vk_private.fireworks_runs drop constraint fireworks_runs_protocol_version_check,
 drop constraint fireworks_v6_receipt_check,
 add constraint fireworks_runs_protocol_version_check check(protocol_version in (1,6,7)),
 add constraint fireworks_v6_receipt_check check(
  (protocol_version=1 and v6_result is null) or
  (protocol_version in (6,7) and ((status<>'completed' and v6_result is null) or
   (status='completed' and score between 0 and 5528 and v6_result is not null and jsonb_typeof(v6_result)='object'))));
alter table vk_private.fireworks_v6_matches add column protocol_version smallint not null default 6 check(protocol_version in (6,7));
create table vk_private.fireworks_v7_best(
 user_id uuid primary key references vk_private.profiles(user_id) on delete cascade,
 public_id uuid unique not null default gen_random_uuid(),
 score integer not null check(score between 0 and 5528),
 tier text not null check(tier in ('complete','bronze','silver','gold')),
 completed_at timestamptz not null
);
create index fireworks_v7_best_rank_idx on vk_private.fireworks_v7_best(score desc,completed_at,public_id);
alter table vk_private.fireworks_v7_best enable row level security;
revoke all on vk_private.fireworks_v7_best from public,anon,authenticated;
create trigger count_perfect_fireworks_v7_after_verify after update of status,score on vk_private.fireworks_runs
 for each row when(old.status='active' and new.status='completed' and new.protocol_version=7 and new.score=5528 and new.ended_at is not null)
 execute function vk_private.count_perfect_fireworks();
create function vk_private.fireworks_match_version(mid uuid) returns smallint
language sql stable set search_path=pg_catalog as $$select protocol_version from vk_private.fireworks_v6_matches where id=mid$$;

create function vk_private.fireworks_v7_identity() returns vk_private.profiles
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin
 if not exists(select 1 from vk_private.online_settings where id and fireworks_v6_enabled and fireworks_v7_enabled) then
  raise exception 'Fireworks v7 unavailable' using errcode='42501';
 end if;
 return p;
end $$;

create function vk_private.fireworks_v7_tier(score integer) returns text
language sql immutable set search_path=pg_catalog as $$
 select case when score>=4190 then 'gold' when score>=2950 then 'silver' when score>=1700 then 'bronze' else 'complete' end
$$;

create function vk_private.fireworks_v7_leaderboard(u uuid) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select coalesce(jsonb_agg(to_jsonb(q) order by q.rank),'[]'::jsonb) from (
  select row_number() over(order by b.score desc,b.completed_at,b.public_id) as rank,b.public_id as id,
   vk_private.social_nickname(p.avatar) as nickname,b.score,b.tier,b.completed_at as "completedAt",7 as "protocolVersion"
  from vk_private.fireworks_v7_best b join vk_private.profiles p using(user_id)
  where p.suspended_at is null and p.avatar is not null and not vk_private.social_blocked(u,b.user_id)
  order by b.score desc,b.completed_at,b.public_id limit 20
 ) q
$$;

create function vk_private.fireworks_v7_progress_payload(p vk_private.profiles) returns jsonb
language sql volatile set search_path=pg_catalog as $$
 select vk_private.fireworks_progress_payload(p)||jsonb_build_object('protocolVersion',7,
   'legacyBest',coalesce((select score from vk_private.fireworks_best where user_id=p.user_id),0),
   'best',coalesce((select score from vk_private.fireworks_v7_best where user_id=p.user_id),0),
   'hasPlayed',exists(select 1 from vk_private.fireworks_v7_best where user_id=p.user_id),
   'hatQualifyingShows',coalesce((select hat_qualifying_shows from vk_private.fireworks_progress where user_id=p.user_id),0),
   'gamesPlayed',coalesce((select games_played from vk_private.fireworks_games_played where user_id=p.user_id),0))
$$;

create function vk_private.fireworks_v7_replay(p_seed integer,p_events jsonb) returns jsonb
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
 tier:=vk_private.fireworks_v7_tier(score);coins:=case when score=0 then 0 when tier='gold' then 100 when tier='silver' then 75 when tier='bronze' then 50 else 25 end;
 return jsonb_build_object('score',score,'hits',hits,'flawless',flawless,'multiplier',mult2/2.0,'streak',streak,'maxStreak',max_streak,
 'attemptedIds',to_jsonb(attempted),'nextAllAt',next_all_at,'perfect',flawless=232,'tier',tier,'coins',coins,'roundScores',to_jsonb(round_scores));
end $$;

create function vk_private.fireworks_v7_complete_internal(p_token uuid,p_events jsonb) returns jsonb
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
  award:=case when v_score=0 then 0 when v_tier='gold' then 100 when v_tier='silver' then 75 when v_tier='bronze' then 50 else 25 end;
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
   values(p.user_id,1,case when v_score>=4190 then 1 else 0 end,case when v_key_awarded then 1 else 0 end,case when (verified->>'perfect')::boolean then 1 else 0 end,case when v_score>=4660 then day_key else null end,case when v_score>=4800 then 1 else 0 end)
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
  if greatest(v_score,coalesce(old_best,0))>=1700 or coalesce(legacy_best,0)>=11000 then medal_ids:=array_append(medal_ids,'fireworks-bronze-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=2950 or coalesce(legacy_best,0)>=19000 then medal_ids:=array_append(medal_ids,'fireworks-silver-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=4190 or coalesce(legacy_best,0)>=27000 then medal_ids:=array_append(medal_ids,'fireworks-gold-medal');end if;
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

create or replace function vk_private.fireworks_v6_match_refresh(u uuid,t timestamptz) returns vk_private.fireworks_v6_match_players
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.fireworks_v6_match_players;m vk_private.fireworks_v6_matches;r vk_private.fireworks_runs;enabled boolean;
begin
 select * into p from vk_private.fireworks_v6_match_players where user_id=u and state='joined' for update;
 if not found then return null;end if;
 select * into m from vk_private.fireworks_v6_matches where id=p.match_id for update;
 t:=clock_timestamp(); -- actual instant after any lock wait
 select fireworks_v6_enabled and (m.protocol_version=6 or fireworks_v7_enabled) into enabled from vk_private.online_settings where id;

 if not enabled then
  if p.run_token is not null then
   update vk_private.fireworks_runs set status=case when expires_at<=t then 'expired' else 'aborted' end,
    ended_at=case when expires_at<=t then expires_at else t end where token=p.run_token and status='active';
  elsif m.starts_at is not null and t>=m.starts_at then
   update vk_private.fireworks_progress set perfect_streak=0 where user_id=u and perfect_streak<>0;
  end if;
  update vk_private.fireworks_v6_match_players set state='left',terminal_at=t where match_id=p.match_id and user_id=u returning * into p;
  return p;
 end if;
 if m.starts_at is null and t>=m.join_deadline then
  update vk_private.fireworks_v6_match_players set state='solo_fallback',terminal_at=t where match_id=p.match_id and user_id=u returning * into p;
  return p;
 end if;
 if m.starts_at is not null and t>=m.starts_at+interval '12 minutes' then
  if p.run_token is not null then
   update vk_private.fireworks_runs set status='expired',ended_at=expires_at where token=p.run_token and status='active';
  else
   -- A queued player whose shared show really started but never returned
   -- still broke their consecutive-show streak.
   update vk_private.fireworks_progress set perfect_streak=0 where user_id=u and perfect_streak<>0;
  end if;
  update vk_private.fireworks_v6_match_players set state='expired',terminal_at=t where match_id=p.match_id and user_id=u returning * into p;
  return p;
 end if;
 if m.starts_at is not null and t>=m.starts_at and p.run_token is null then
  -- Shared seed/clock, but a private reward ledger token per member.
  -- No reward token is ever returned by a match RPC.
  update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=u and status='active' and expires_at<=t;
  if exists(select 1 from vk_private.fireworks_runs where user_id=u and status='active') then
   raise exception 'Another ranked fireworks run is active' using errcode='55000';
  end if;
  insert into vk_private.fireworks_runs(user_id,seed,started_at,expires_at,protocol_version)
   values(u,m.seed,m.starts_at,m.starts_at+interval '12 minutes',m.protocol_version) returning * into r;
  update vk_private.fireworks_v6_match_players set run_token=r.token where match_id=p.match_id and user_id=u returning * into p;
  -- Same bounded ledger policy as the existing solo start path.
  delete from vk_private.fireworks_runs where user_id=u and status<>'active' and
    (ended_at<t-interval '30 days' or token in (select token from vk_private.fireworks_runs where user_id=u and status<>'active'
       order by started_at desc,token offset 199));
 end if;
 return p;
end $$;

create or replace function vk_private.fireworks_v6_match_payload(u uuid,mid uuid,t timestamptz) returns jsonb
language plpgsql stable set search_path=pg_catalog as $$
declare own vk_private.fireworks_v6_match_players;m vk_private.fireworks_v6_matches;clock_state jsonb;phase text;rows jsonb;
begin
 select * into own from vk_private.fireworks_v6_match_players where match_id=mid and user_id=u;
 if not found then return jsonb_build_object('status','invalid');end if;
 select * into m from vk_private.fireworks_v6_matches where id=mid;
 if not found then return jsonb_build_object('status','invalid');end if;
 clock_state:=vk_private.fireworks_v6_match_clock(m,t);phase:=clock_state->>'phase';
 if own.state<>'joined' then phase:=own.state;end if;
 -- Never expose auth IDs, emails, member/reward tokens, event logs or
 -- private profile data of another participant. Mutual block and suspension
 -- filters match existing public leaderboard policy.
 select coalesce(jsonb_agg(to_jsonb(q) order by q.score desc,q.id),'[]'::jsonb) into rows from (
  select row_number() over(order by mp.score desc,mp.public_id) as rank,mp.public_id as id,vk_private.social_nickname(p.avatar) as nickname,vk_private.social_look(p.avatar) as look,mp.score,mp.state as status,
   mp.submitted_round as "submittedRound",mp.user_id=u as "isSelf",mp.state='finished' as finished
  from vk_private.fireworks_v6_match_players mp join vk_private.profiles p using(user_id)
  where mp.match_id=mid and p.suspended_at is null and p.avatar is not null
   and (mp.user_id=u or not vk_private.social_blocked(u,mp.user_id))
   and (mp.state in ('joined','finished','expired') or mp.state='left' and m.starts_at is not null and mp.terminal_at>=m.starts_at or mp.user_id=u)
   and (mp.user_id=u or not (own.state='solo_fallback' or own.state='left' and (m.starts_at is null or own.terminal_at<m.starts_at)))
 )q;
 return clock_state||jsonb_build_object('status',phase,'phase',phase,'matchId',m.id,'token',own.member_token,
  'seed',case when m.starts_at is not null then m.seed else null end,'startsAt',m.starts_at,'startedAt',m.starts_at,
  'joinDeadline',m.join_deadline,'serverNow',t,'protocolVersion',m.protocol_version,'durationMs',400000,'wallDurationMs',442000,'intermissions',jsonb_build_array(2000,8000,2000,8000,2000,8000,2000,8000,2000),
  'cuts',jsonb_build_array(40000,80000,120000,160000,200000,240000,280000,320000,360000),'players',rows,'ownEvents',own.events,
  'submittedRound',own.submitted_round,'score',own.score,'ownStatus',own.state);
end $$;

create function vk_private.fireworks_v7_match_identity() returns vk_private.profiles
language plpgsql set search_path=pg_catalog as $$begin return vk_private.fireworks_v7_identity();end $$;

create function vk_private.fireworks_v7_match_replay(seed integer,prior jsonb,events jsonb,lower_ms integer,upper_ms integer) returns integer
language plpgsql immutable set search_path=pg_catalog as $$
declare n integer;v integer;i integer;event jsonb;
begin
 v:=(vk_private.fireworks_v7_replay(seed,events)->>'score')::integer;
 if v is null or prior is null or jsonb_typeof(prior)<>'array' then return null;end if;
 n:=jsonb_array_length(prior);
 if jsonb_array_length(events)<n then return null;end if;
 for i in 0..n-1 loop if events->i<>prior->i then return null;end if;end loop;
 for i in n..jsonb_array_length(events)-1 loop
  event:=events->i;
  if (event->>'t')::numeric<lower_ms or (event->>'t')::numeric>=upper_ms then return null;end if;
 end loop;
 return v;
end $$;

create or replace function public.vk_fireworks_v6_match_join(p_request_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v6_match_identity();t timestamptz;member vk_private.fireworks_v6_match_players;m vk_private.fireworks_v6_matches;mid uuid;last_end timestamptz;member_count integer;got_candidate boolean;
begin
 if p_request_id is null then return jsonb_build_object('status','invalid');end if;
 -- A matchmaking-only transaction lock prevents >8 seats or two starts.
 -- It never serializes checkpoint/finish traffic from unrelated matches.
 perform pg_advisory_xact_lock(125881719,1);
 t:=clock_timestamp();
 member:=vk_private.fireworks_v6_match_refresh(p.user_id,t);
 select match_id into mid from vk_private.fireworks_v6_match_requests where user_id=p.user_id and request_id=p_request_id;
 if not found then select match_id into mid from vk_private.fireworks_v6_match_players where user_id=p.user_id and request_id=p_request_id;end if;
 if mid is not null and vk_private.fireworks_match_version(mid)<>6 then return jsonb_build_object('status','active_other_version');end if;
 if mid is not null then return vk_private.fireworks_v6_match_payload(p.user_id,mid,t);end if;
 if member.match_id is not null and member.state='joined' and vk_private.fireworks_match_version(member.match_id)<>6 then return jsonb_build_object('status','active_other_version');end if;
 if member.match_id is not null and member.state='joined' then
  -- Persist a bounded set of retries/reconnect request IDs.
  if (select count(*) from vk_private.fireworks_v6_match_requests where match_id=member.match_id and user_id=p.user_id)>=16 then
   return jsonb_build_object('status','invalid'); -- reject, do not acknowledge an unrecorded request
  end if;
  insert into vk_private.fireworks_v6_match_requests(user_id,request_id,match_id) values(p.user_id,p_request_id,member.match_id) on conflict do nothing;
  return vk_private.fireworks_v6_match_payload(p.user_id,member.match_id,t);
 end if;
 if exists(select 1 from vk_private.online_settings where id and fireworks_v7_enabled) then return jsonb_build_object('status','active_other_version');end if;
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 if exists(select 1 from vk_private.fireworks_runs where user_id=p.user_id and status='active') then
  return jsonb_build_object('status','active_solo');
 end if;
 select max(ended_at) into last_end from vk_private.fireworks_runs where user_id=p.user_id;
 if last_end>t-interval '15 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',
  ceil(extract(epoch from last_end+interval '15 seconds'-t))::integer);end if;
 -- Bound rapid waiting-queue recycling independently of reward cooldown.
 if (select count(*) from vk_private.fireworks_v6_match_players where user_id=p.user_id and joined_at>t-interval '1 minute')>=8 then
  return jsonb_build_object('status','cooldown','remainingSeconds',15);
 end if;
 -- Old, fully terminal rows can be pruned; an absent user's still-joined
 -- membership remains until they return so their streak is reset correctly.
 delete from vk_private.fireworks_v6_matches old
  where old.id in(select gone.id from vk_private.fireworks_v6_matches gone
    where gone.created_at<t-interval '30 days' and not exists(select 1 from vk_private.fireworks_v6_match_players q where q.match_id=gone.id and q.state='joined')
    order by gone.created_at limit 100);
 select candidate.* into m from vk_private.fireworks_v6_matches candidate
 where candidate.protocol_version=6 and (candidate.starts_at>t or candidate.starts_at is null and candidate.join_deadline>t)
  and (select count(*) from vk_private.fireworks_v6_match_players q where q.match_id=candidate.id and q.state='joined') between 1 and 7
  and not exists(select 1 from vk_private.fireworks_v6_match_players q join vk_private.profiles pr using(user_id)
    where q.match_id=candidate.id and q.state='joined' and (pr.suspended_at is not null or vk_private.social_blocked(p.user_id,q.user_id)))
  -- Rejoining the same match after explicitly leaving would reuse a seat.
  and not exists(select 1 from vk_private.fireworks_v6_match_players q where q.match_id=candidate.id and q.user_id=p.user_id)
 order by (candidate.starts_at is null),candidate.created_at,candidate.id limit 1 for update;
 got_candidate:=found;
 -- A candidate can become ineligible while this transaction waits for its
 -- row lock; do not admit a late client on a stale timestamp.
 t:=clock_timestamp();
 if not got_candidate or (m.starts_at is null and t>=m.join_deadline) or (m.starts_at is not null and t>=m.starts_at) then
  insert into vk_private.fireworks_v6_matches(seed,created_at,join_deadline,protocol_version)
   values(1+floor(random()*2147483646)::integer,t,t+interval '20 seconds',6) returning * into m;
 end if;
 insert into vk_private.fireworks_v6_match_players(match_id,user_id,request_id,joined_at)
  values(m.id,p.user_id,p_request_id,t) returning * into member;
 insert into vk_private.fireworks_v6_match_requests(user_id,request_id,match_id) values(p.user_id,p_request_id,m.id);
 select count(*) into member_count from vk_private.fireworks_v6_match_players where match_id=m.id and state='joined';
 if m.starts_at is null and member_count>=2 then
  update vk_private.fireworks_v6_matches set starts_at=t+interval '5 seconds' where id=m.id returning * into m;
 end if;
 return vk_private.fireworks_v6_match_payload(p.user_id,m.id,t);
end $$;

create or replace function public.vk_fireworks_v6_match_status(p_match_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v6_match_identity();t timestamptz:=clock_timestamp();
begin
 if vk_private.fireworks_match_version(p_match_id) is distinct from 6::smallint then return jsonb_build_object('status','invalid');end if;
 if not exists(select 1 from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_v6_match_refresh(p.user_id,t);
 return vk_private.fireworks_v6_match_payload(p.user_id,p_match_id,clock_timestamp());
end $$;

create or replace function public.vk_fireworks_v6_match_checkpoint(p_match_id uuid,p_token uuid,p_round integer,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v6_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_v6_match_players;m vk_private.fireworks_v6_matches;
 wall_cuts integer[]:=array[40000,82000,130000,172000,220000,262000,310000,352000,400000]; lower_ms integer;upper_ms integer;break_at timestamptz;v integer;result text;
begin
 if vk_private.fireworks_match_version(p_match_id) is distinct from 6::smallint then return jsonb_build_object('status','invalid');end if;
 if p_round is null or p_round not between 0 and 8 or p_token is null then return jsonb_build_object('status','invalid');end if;
 if not exists(select 1 from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id and member_token=p_token) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_v6_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id for update;
 select * into m from vk_private.fireworks_v6_matches where id=p_match_id;
 t:=clock_timestamp();upper_ms:=(p_round+1)*40000;lower_ms:=p_round*40000;
 if member.submitted_round>=p_round and p_events=(select coalesce(jsonb_agg(e.value order by e.ordinality),'[]'::jsonb)
   from jsonb_array_elements(member.events) with ordinality e(value,ordinality) where (e.value->>'t')::numeric<upper_ms)
 then result:='already_submitted';
 elsif member.state<>'joined' or member.submitted_round>=p_round or m.starts_at is null then result:='closed';
 else
  break_at:=m.starts_at+wall_cuts[p_round+1]*interval '1 millisecond';
  if t<break_at then result:='too_early';
  elsif t>break_at+(case when p_round%2=1 then 11 else 5 end)*interval '1 second' then result:='closed';
  else
   v:=vk_private.fireworks_v6_match_replay(m.seed,member.events,p_events,lower_ms,upper_ms);
   if v is null then result:='invalid';
   else
    update vk_private.fireworks_v6_match_players set submitted_round=p_round,events=p_events,score=v
     where match_id=p_match_id and user_id=p.user_id;
    result:='accepted';
   end if;
  end if;
 end if;
 return vk_private.fireworks_v6_match_payload(p.user_id,p_match_id,t)||jsonb_build_object('checkpointStatus',result);
end $$;

create or replace function public.vk_fireworks_v6_match_finish(p_match_id uuid,p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v6_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_v6_match_players;m vk_private.fireworks_v6_matches;
 v integer;result jsonb;payload jsonb;
begin
 if vk_private.fireworks_match_version(p_match_id) is distinct from 6::smallint then return jsonb_build_object('status','invalid');end if;
 if p_token is null or not exists(select 1 from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id and member_token=p_token) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_v6_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id for update;
 select * into m from vk_private.fireworks_v6_matches where id=p_match_id;
 t:=clock_timestamp();
 if member.state='finished' then
  -- Existing ledger is the canonical idempotent receipt. Ignore any
  -- replacement client replay on a duplicate finish.
  if member.run_token is null then result:=jsonb_build_object('status','expired');
  else result:=vk_private.fireworks_v6_complete_internal(member.run_token,member.events);end if;
 elsif member.state='expired' then result:=jsonb_build_object('status','expired');
 elsif member.state='left' then result:=jsonb_build_object('status','aborted');
 elsif member.state<>'joined' or m.starts_at is null then result:=jsonb_build_object('status','invalid');
 elsif t<m.starts_at+interval '442 seconds' then
  result:=jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from m.starts_at+interval '442 seconds'-t))::integer);
 else
  v:=vk_private.fireworks_v6_match_replay(m.seed,member.events,p_events,360000,400000);
  if v is null or member.run_token is null then result:=jsonb_build_object('status','invalid');
  else
   result:=vk_private.fireworks_v6_complete_internal(member.run_token,p_events);
   if result->>'status' in ('completed','already_completed') then
    if (result->>'score')::integer<>v then raise exception 'Replay receipt mismatch' using errcode='55000';end if;
    update vk_private.fireworks_v6_match_players set state='finished',terminal_at=t,submitted_round=9,events=p_events,score=v
     where match_id=p_match_id and user_id=p.user_id;
   end if;
  end if;
 end if;
 payload:=vk_private.fireworks_v6_match_payload(p.user_id,p_match_id,t);
 -- Keep every original reward field and add verified private-match standings.
 return result||jsonb_build_object('match',payload,'standings',coalesce(payload->'players','[]'::jsonb));
end $$;

create or replace function public.vk_fireworks_v6_match_leave(p_match_id uuid,p_token uuid default null) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v6_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_v6_match_players;m vk_private.fireworks_v6_matches;
begin
 if vk_private.fireworks_match_version(p_match_id) is distinct from 6::smallint then return jsonb_build_object('status','invalid');end if;
 if not exists(select 1 from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id
  and (p_token is null or member_token=p_token)) then return jsonb_build_object('status','invalid');end if;
 perform vk_private.fireworks_v6_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id for update;
 if member.state='joined' then
  if member.run_token is not null then perform vk_private.fireworks_legacy_abort(member.run_token);end if;
  update vk_private.fireworks_v6_match_players set state='left',terminal_at=clock_timestamp()
   where match_id=p_match_id and user_id=p.user_id;
  select * into m from vk_private.fireworks_v6_matches where id=p_match_id for update;
  -- If the second player explicitly leaves BEFORE the shared start, put the
  -- sole remaining guest back in the original waiting window. Do not start
  -- a one-player multiplayer show or reset their streak.
  if m.starts_at is not null and clock_timestamp()<m.starts_at and
    (select count(*) from vk_private.fireworks_v6_match_players where match_id=p_match_id and state='joined')<2 then
    update vk_private.fireworks_v6_matches set starts_at=null where id=p_match_id;
  end if;
 end if;
 return vk_private.fireworks_v6_match_payload(p.user_id,p_match_id,clock_timestamp());
end $$;

create or replace function vk_private.fireworks_v6_solo_start_internal() returns jsonb
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v6_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;
 last_end timestamptz;result text;
begin
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 select * into r from vk_private.fireworks_runs where user_id=p.user_id and status='active';
 if found then
  if r.protocol_version<>6 then return jsonb_build_object('status','active_legacy');end if;
  result:='active';
 else
  if exists(select 1 from vk_private.online_settings where id and fireworks_v7_enabled) then return jsonb_build_object('status','active_other_version');end if;
  select max(ended_at) into last_end from vk_private.fireworks_runs where user_id=p.user_id;
  if last_end>t-interval '15 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',
   ceil(extract(epoch from last_end+interval '15 seconds'-t))::integer,'durationMs',400000,'wallDurationMs',442000,'protocolVersion',6);end if;
  insert into vk_private.fireworks_runs(user_id,seed,started_at,expires_at,protocol_version)
   values(p.user_id,1+floor(random()*2147483646)::integer,t,t+interval '12 minutes',6) returning * into r;
  result:='started';
  delete from vk_private.fireworks_runs where user_id=p.user_id and status<>'active' and
   (ended_at<t-interval '30 days' or token in (select token from vk_private.fireworks_runs where user_id=p.user_id and status<>'active'
      order by started_at desc,token offset 199));
 end if;
 return jsonb_build_object('status',result,'token',r.token,'seed',r.seed,'startedAt',r.started_at,'expiresAt',r.expires_at,'durationMs',400000,'wallDurationMs',442000,'protocolVersion',6,'serverNow',t);
end; $$;

create or replace function public.vk_fireworks_v6_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v6_identity();member vk_private.fireworks_v6_match_players;
begin
 member:=vk_private.fireworks_v6_match_refresh(p.user_id,clock_timestamp());
 if member.match_id is not null and member.state='joined' and vk_private.fireworks_match_version(member.match_id)<>6 then return jsonb_build_object('status','active_other_version');end if;
 if member.match_id is not null and member.state='joined' then
  return jsonb_build_object('status','active_multiplayer','match',vk_private.fireworks_v6_match_payload(p.user_id,member.match_id,clock_timestamp()));
 end if;
 return vk_private.fireworks_v6_solo_start_internal();
end $$;

create function public.vk_fireworks_v7_match_join(p_request_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_match_identity();t timestamptz;member vk_private.fireworks_v6_match_players;m vk_private.fireworks_v6_matches;mid uuid;last_end timestamptz;member_count integer;got_candidate boolean;
begin
 if p_request_id is null then return jsonb_build_object('status','invalid');end if;
 -- A matchmaking-only transaction lock prevents >8 seats or two starts.
 -- It never serializes checkpoint/finish traffic from unrelated matches.
 perform pg_advisory_xact_lock(125881719,1);
 t:=clock_timestamp();
 member:=vk_private.fireworks_v6_match_refresh(p.user_id,t);
 select match_id into mid from vk_private.fireworks_v6_match_requests where user_id=p.user_id and request_id=p_request_id;
 if not found then select match_id into mid from vk_private.fireworks_v6_match_players where user_id=p.user_id and request_id=p_request_id;end if;
 if mid is not null and vk_private.fireworks_match_version(mid)<>7 then return jsonb_build_object('status','active_other_version');end if;
 if mid is not null then return vk_private.fireworks_v6_match_payload(p.user_id,mid,t);end if;
 if member.match_id is not null and member.state='joined' and vk_private.fireworks_match_version(member.match_id)<>7 then return jsonb_build_object('status','active_other_version');end if;
 if member.match_id is not null and member.state='joined' then
  -- Persist a bounded set of retries/reconnect request IDs.
  if (select count(*) from vk_private.fireworks_v6_match_requests where match_id=member.match_id and user_id=p.user_id)>=16 then
   return jsonb_build_object('status','invalid'); -- reject, do not acknowledge an unrecorded request
  end if;
  insert into vk_private.fireworks_v6_match_requests(user_id,request_id,match_id) values(p.user_id,p_request_id,member.match_id) on conflict do nothing;
  return vk_private.fireworks_v6_match_payload(p.user_id,member.match_id,t);
 end if;
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 if exists(select 1 from vk_private.fireworks_runs where user_id=p.user_id and status='active') then
  return jsonb_build_object('status','active_solo');
 end if;
 select max(ended_at) into last_end from vk_private.fireworks_runs where user_id=p.user_id;
 if last_end>t-interval '15 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',
  ceil(extract(epoch from last_end+interval '15 seconds'-t))::integer);end if;
 -- Bound rapid waiting-queue recycling independently of reward cooldown.
 if (select count(*) from vk_private.fireworks_v6_match_players where user_id=p.user_id and joined_at>t-interval '1 minute')>=8 then
  return jsonb_build_object('status','cooldown','remainingSeconds',15);
 end if;
 -- Old, fully terminal rows can be pruned; an absent user's still-joined
 -- membership remains until they return so their streak is reset correctly.
 delete from vk_private.fireworks_v6_matches old
  where old.id in(select gone.id from vk_private.fireworks_v6_matches gone
    where gone.created_at<t-interval '30 days' and not exists(select 1 from vk_private.fireworks_v6_match_players q where q.match_id=gone.id and q.state='joined')
    order by gone.created_at limit 100);
 select candidate.* into m from vk_private.fireworks_v6_matches candidate
 where candidate.protocol_version=7 and (candidate.starts_at>t or candidate.starts_at is null and candidate.join_deadline>t)
  and (select count(*) from vk_private.fireworks_v6_match_players q where q.match_id=candidate.id and q.state='joined') between 1 and 7
  and not exists(select 1 from vk_private.fireworks_v6_match_players q join vk_private.profiles pr using(user_id)
    where q.match_id=candidate.id and q.state='joined' and (pr.suspended_at is not null or vk_private.social_blocked(p.user_id,q.user_id)))
  -- Rejoining the same match after explicitly leaving would reuse a seat.
  and not exists(select 1 from vk_private.fireworks_v6_match_players q where q.match_id=candidate.id and q.user_id=p.user_id)
 order by (candidate.starts_at is null),candidate.created_at,candidate.id limit 1 for update;
 got_candidate:=found;
 -- A candidate can become ineligible while this transaction waits for its
 -- row lock; do not admit a late client on a stale timestamp.
 t:=clock_timestamp();
 if not got_candidate or (m.starts_at is null and t>=m.join_deadline) or (m.starts_at is not null and t>=m.starts_at) then
  insert into vk_private.fireworks_v6_matches(seed,created_at,join_deadline,protocol_version)
   values(1+floor(random()*2147483646)::integer,t,t+interval '20 seconds',7) returning * into m;
 end if;
 insert into vk_private.fireworks_v6_match_players(match_id,user_id,request_id,joined_at)
  values(m.id,p.user_id,p_request_id,t) returning * into member;
 insert into vk_private.fireworks_v6_match_requests(user_id,request_id,match_id) values(p.user_id,p_request_id,m.id);
 select count(*) into member_count from vk_private.fireworks_v6_match_players where match_id=m.id and state='joined';
 if m.starts_at is null and member_count>=2 then
  update vk_private.fireworks_v6_matches set starts_at=t+interval '5 seconds' where id=m.id returning * into m;
 end if;
 return vk_private.fireworks_v6_match_payload(p.user_id,m.id,t);
end $$;

create function public.vk_fireworks_v7_match_status(p_match_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_match_identity();t timestamptz:=clock_timestamp();
begin
 if vk_private.fireworks_match_version(p_match_id) is distinct from 7::smallint then return jsonb_build_object('status','invalid');end if;
 if not exists(select 1 from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_v6_match_refresh(p.user_id,t);
 return vk_private.fireworks_v6_match_payload(p.user_id,p_match_id,clock_timestamp());
end $$;

create function public.vk_fireworks_v7_match_checkpoint(p_match_id uuid,p_token uuid,p_round integer,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_v6_match_players;m vk_private.fireworks_v6_matches;
 wall_cuts integer[]:=array[40000,82000,130000,172000,220000,262000,310000,352000,400000]; lower_ms integer;upper_ms integer;break_at timestamptz;v integer;result text;
begin
 if vk_private.fireworks_match_version(p_match_id) is distinct from 7::smallint then return jsonb_build_object('status','invalid');end if;
 if p_round is null or p_round not between 0 and 8 or p_token is null then return jsonb_build_object('status','invalid');end if;
 if not exists(select 1 from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id and member_token=p_token) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_v6_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id for update;
 select * into m from vk_private.fireworks_v6_matches where id=p_match_id;
 t:=clock_timestamp();upper_ms:=(p_round+1)*40000;lower_ms:=p_round*40000;
 if member.submitted_round>=p_round and p_events=(select coalesce(jsonb_agg(e.value order by e.ordinality),'[]'::jsonb)
   from jsonb_array_elements(member.events) with ordinality e(value,ordinality) where (e.value->>'t')::numeric<upper_ms)
 then result:='already_submitted';
 elsif member.state<>'joined' or member.submitted_round>=p_round or m.starts_at is null then result:='closed';
 else
  break_at:=m.starts_at+wall_cuts[p_round+1]*interval '1 millisecond';
  if t<break_at then result:='too_early';
  elsif t>break_at+(case when p_round%2=1 then 11 else 5 end)*interval '1 second' then result:='closed';
  else
   v:=vk_private.fireworks_v7_match_replay(m.seed,member.events,p_events,lower_ms,upper_ms);
   if v is null then result:='invalid';
   else
    update vk_private.fireworks_v6_match_players set submitted_round=p_round,events=p_events,score=v
     where match_id=p_match_id and user_id=p.user_id;
    result:='accepted';
   end if;
  end if;
 end if;
 return vk_private.fireworks_v6_match_payload(p.user_id,p_match_id,t)||jsonb_build_object('checkpointStatus',result);
end $$;

create function public.vk_fireworks_v7_match_finish(p_match_id uuid,p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_v6_match_players;m vk_private.fireworks_v6_matches;
 v integer;result jsonb;payload jsonb;
begin
 if vk_private.fireworks_match_version(p_match_id) is distinct from 7::smallint then return jsonb_build_object('status','invalid');end if;
 if p_token is null or not exists(select 1 from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id and member_token=p_token) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_v6_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id for update;
 select * into m from vk_private.fireworks_v6_matches where id=p_match_id;
 t:=clock_timestamp();
 if member.state='finished' then
  -- Existing ledger is the canonical idempotent receipt. Ignore any
  -- replacement client replay on a duplicate finish.
  if member.run_token is null then result:=jsonb_build_object('status','expired');
  else result:=vk_private.fireworks_v7_complete_internal(member.run_token,member.events);end if;
 elsif member.state='expired' then result:=jsonb_build_object('status','expired');
 elsif member.state='left' then result:=jsonb_build_object('status','aborted');
 elsif member.state<>'joined' or m.starts_at is null then result:=jsonb_build_object('status','invalid');
 elsif t<m.starts_at+interval '442 seconds' then
  result:=jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from m.starts_at+interval '442 seconds'-t))::integer);
 else
  v:=vk_private.fireworks_v7_match_replay(m.seed,member.events,p_events,360000,400000);
  if v is null or member.run_token is null then result:=jsonb_build_object('status','invalid');
  else
   result:=vk_private.fireworks_v7_complete_internal(member.run_token,p_events);
   if result->>'status' in ('completed','already_completed') then
    if (result->>'score')::integer<>v then raise exception 'Replay receipt mismatch' using errcode='55000';end if;
    update vk_private.fireworks_v6_match_players set state='finished',terminal_at=t,submitted_round=9,events=p_events,score=v
     where match_id=p_match_id and user_id=p.user_id;
   end if;
  end if;
 end if;
 payload:=vk_private.fireworks_v6_match_payload(p.user_id,p_match_id,t);
 -- Keep every original reward field and add verified private-match standings.
 return result||jsonb_build_object('match',payload,'standings',coalesce(payload->'players','[]'::jsonb));
end $$;

create function public.vk_fireworks_v7_match_leave(p_match_id uuid,p_token uuid default null) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_v6_match_players;m vk_private.fireworks_v6_matches;
begin
 if vk_private.fireworks_match_version(p_match_id) is distinct from 7::smallint then return jsonb_build_object('status','invalid');end if;
 if not exists(select 1 from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id
  and (p_token is null or member_token=p_token)) then return jsonb_build_object('status','invalid');end if;
 perform vk_private.fireworks_v6_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_v6_match_players where match_id=p_match_id and user_id=p.user_id for update;
 if member.state='joined' then
  if member.run_token is not null then perform vk_private.fireworks_legacy_abort(member.run_token);end if;
  update vk_private.fireworks_v6_match_players set state='left',terminal_at=clock_timestamp()
   where match_id=p_match_id and user_id=p.user_id;
  select * into m from vk_private.fireworks_v6_matches where id=p_match_id for update;
  -- If the second player explicitly leaves BEFORE the shared start, put the
  -- sole remaining guest back in the original waiting window. Do not start
  -- a one-player multiplayer show or reset their streak.
  if m.starts_at is not null and clock_timestamp()<m.starts_at and
    (select count(*) from vk_private.fireworks_v6_match_players where match_id=p_match_id and state='joined')<2 then
    update vk_private.fireworks_v6_matches set starts_at=null where id=p_match_id;
  end if;
 end if;
 return vk_private.fireworks_v6_match_payload(p.user_id,p_match_id,clock_timestamp());
end $$;

create function vk_private.fireworks_v7_solo_start_internal() returns jsonb
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;
 last_end timestamptz;result text;
begin
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 select * into r from vk_private.fireworks_runs where user_id=p.user_id and status='active';
 if found then
  if r.protocol_version<>7 then return jsonb_build_object('status','active_legacy');end if;
  result:='active';
 else
  select max(ended_at) into last_end from vk_private.fireworks_runs where user_id=p.user_id;
  if last_end>t-interval '15 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',
   ceil(extract(epoch from last_end+interval '15 seconds'-t))::integer,'durationMs',400000,'wallDurationMs',442000,'protocolVersion',7);end if;
  insert into vk_private.fireworks_runs(user_id,seed,started_at,expires_at,protocol_version)
   values(p.user_id,1+floor(random()*2147483646)::integer,t,t+interval '12 minutes',7) returning * into r;
  result:='started';
  delete from vk_private.fireworks_runs where user_id=p.user_id and status<>'active' and
   (ended_at<t-interval '30 days' or token in (select token from vk_private.fireworks_runs where user_id=p.user_id and status<>'active'
      order by started_at desc,token offset 199));
 end if;
 return jsonb_build_object('status',result,'token',r.token,'seed',r.seed,'startedAt',r.started_at,'expiresAt',r.expires_at,'durationMs',400000,'wallDurationMs',442000,'protocolVersion',7,'serverNow',t);
end; $$;

create function public.vk_fireworks_v7_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_identity();member vk_private.fireworks_v6_match_players;
begin
 member:=vk_private.fireworks_v6_match_refresh(p.user_id,clock_timestamp());
 if member.match_id is not null and member.state='joined' and vk_private.fireworks_match_version(member.match_id)<>7 then return jsonb_build_object('status','active_other_version');end if;
 if member.match_id is not null and member.state='joined' then
  return jsonb_build_object('status','active_multiplayer','match',vk_private.fireworks_v6_match_payload(p.user_id,member.match_id,clock_timestamp()));
 end if;
 return vk_private.fireworks_v7_solo_start_internal();
end $$;

create function public.vk_fireworks_v7_complete(p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_identity();
begin
 if exists(select 1 from vk_private.fireworks_v6_match_players where user_id=p.user_id and run_token=p_token) then return jsonb_build_object('status','invalid','profile',vk_private.payload(p));end if;
 return vk_private.fireworks_v7_complete_internal(p_token,p_events);
end $$;

create function public.vk_fireworks_v7_abort(p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_identity();
begin
 if not exists(select 1 from vk_private.fireworks_runs where user_id=p.user_id and token=p_token and protocol_version=7)
  or exists(select 1 from vk_private.fireworks_v6_match_players where user_id=p.user_id and run_token=p_token) then return jsonb_build_object('status','invalid');end if;
 return vk_private.fireworks_legacy_abort(p_token);
end $$;

create function public.vk_fireworks_v7_progress() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_identity();
begin
 perform vk_private.fireworks_v6_match_refresh(p.user_id,clock_timestamp());
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=clock_timestamp();
 return vk_private.fireworks_v7_progress_payload(p);
end $$;

create function public.vk_fireworks_v7_leaderboard() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_identity();begin return vk_private.fireworks_v7_leaderboard(p.user_id);end $$;

create function public.vk_fireworks_v7_games_played_leaderboard() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v7_identity();result jsonb;
begin
 select coalesce(jsonb_agg(to_jsonb(q) order by q.rank),'[]'::jsonb) into result from (
  select row_number() over(order by g.games_played desc,g.public_id) as rank,g.public_id as id,
   vk_private.social_nickname(a.avatar) as nickname,g.games_played as "gamesPlayed"
  from vk_private.fireworks_games_played g join vk_private.profiles a using(user_id)
  where a.suspended_at is null and a.avatar is not null and not vk_private.social_blocked(p.user_id,g.user_id)
  order by g.games_played desc,g.public_id limit 20
 ) q;
 return result;
end $$;

revoke all on function vk_private.fireworks_v7_identity(),
 vk_private.fireworks_v7_tier(integer),
 vk_private.fireworks_v7_leaderboard(uuid),
 vk_private.fireworks_v7_progress_payload(vk_private.profiles),
 vk_private.fireworks_v7_replay(integer,jsonb),
 vk_private.fireworks_v7_complete_internal(uuid,jsonb),
 vk_private.fireworks_v7_match_identity(),
 vk_private.fireworks_v7_match_replay(integer,jsonb,jsonb,integer,integer),
 vk_private.fireworks_v7_solo_start_internal(),
 vk_private.fireworks_match_version(uuid) from public,anon,authenticated;

revoke all on function public.vk_fireworks_v7_match_join(uuid),
 public.vk_fireworks_v7_match_status(uuid),
 public.vk_fireworks_v7_match_checkpoint(uuid,uuid,integer,jsonb),
 public.vk_fireworks_v7_match_finish(uuid,uuid,jsonb),
 public.vk_fireworks_v7_match_leave(uuid,uuid),
 public.vk_fireworks_v7_start(),
 public.vk_fireworks_v7_complete(uuid,jsonb),
 public.vk_fireworks_v7_abort(uuid),
 public.vk_fireworks_v7_progress(),
 public.vk_fireworks_v7_leaderboard(),
 public.vk_fireworks_v7_games_played_leaderboard() from public,anon,authenticated;

grant execute on function public.vk_fireworks_v7_match_join(uuid),
 public.vk_fireworks_v7_match_status(uuid),
 public.vk_fireworks_v7_match_checkpoint(uuid,uuid,integer,jsonb),
 public.vk_fireworks_v7_match_finish(uuid,uuid,jsonb),
 public.vk_fireworks_v7_match_leave(uuid,uuid),
 public.vk_fireworks_v7_start(),
 public.vk_fireworks_v7_complete(uuid,jsonb),
 public.vk_fireworks_v7_abort(uuid),
 public.vk_fireworks_v7_progress(),
 public.vk_fireworks_v7_leaderboard(),
 public.vk_fireworks_v7_games_played_leaderboard() to authenticated;

notify pgrst,'reload schema';
commit;
