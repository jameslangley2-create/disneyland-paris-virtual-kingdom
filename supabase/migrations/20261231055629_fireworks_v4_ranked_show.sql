-- Castle Fireworks Remixed v4 (15 waves, streak and combo timing).
-- New opt-in feature gate, neutral to every historic v1 run and best score.
-- All account/wallet rewards are authorized via the existing locked-profile
-- transaction. Nothing in this migration enables the feature.
begin;
alter table vk_private.online_settings add column fireworks_v4_enabled boolean not null default false;
alter table vk_private.fireworks_runs add column protocol_version smallint not null default 1 check(protocol_version in (1,4)),
 add column v4_result jsonb,
 add constraint fireworks_v4_receipt_check check(
  (protocol_version=1 and v4_result is null) or
  (protocol_version=4 and ((status<>'completed' and v4_result is null) or
   (status='completed' and score between 0 and 8690 and v4_result is not null and jsonb_typeof(v4_result)='object'))));
create table vk_private.fireworks_v4_best(
 user_id uuid primary key references vk_private.profiles(user_id) on delete cascade,
 public_id uuid unique not null default gen_random_uuid(),
 score integer not null check(score between 0 and 8690),
 tier text not null check(tier in ('complete','bronze','silver','gold')),
 completed_at timestamptz not null
);
create index fireworks_v4_best_rank_idx on vk_private.fireworks_v4_best(score desc,completed_at,public_id);
alter table vk_private.fireworks_v4_best enable row level security;
revoke all on vk_private.fireworks_v4_best from public,anon,authenticated;
-- The legacy lifetime perfect counter remains durable. The trigger existing
-- on v1 records (36,000) and this trigger (all 360 flawless) cannot both fire.
create trigger count_perfect_fireworks_v4_after_verify after update of status,score on vk_private.fireworks_runs
 for each row when(old.status='active' and new.status='completed' and new.protocol_version=4 and new.score=8690 and new.ended_at is not null)
 execute function vk_private.count_perfect_fireworks();

create function vk_private.fireworks_v4_identity() returns vk_private.profiles
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin
 if not exists(select 1 from vk_private.online_settings where id and fireworks_v4_enabled) then
  raise exception 'Fireworks v4 unavailable' using errcode='42501';
 end if;
 return p;
end $$;
create function vk_private.fireworks_v4_tier(score integer) returns text
language sql immutable set search_path=pg_catalog as $$
 select case when score>=6520 then 'gold' when score>=4590 then 'silver' when score>=2650 then 'bronze' else 'complete' end
$$;
create function vk_private.fireworks_v4_leaderboard(u uuid) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select coalesce(jsonb_agg(to_jsonb(q) order by q.rank),'[]'::jsonb) from (
  select row_number() over(order by b.score desc,b.completed_at,b.public_id) as rank,b.public_id as id,
   vk_private.social_nickname(p.avatar) as nickname,b.score,b.tier,b.completed_at as "completedAt",4 as "protocolVersion"
  from vk_private.fireworks_v4_best b join vk_private.profiles p using(user_id)
  where p.suspended_at is null and p.avatar is not null and not vk_private.social_blocked(u,b.user_id)
  order by b.score desc,b.completed_at,b.public_id limit 20
 ) q
$$;
-- shared economy counters and legacy leaderboard rows are not reinterpreted
-- in v4 score units. Explicitly return both versions' historical bests.
create function vk_private.fireworks_v4_progress_payload(p vk_private.profiles) returns jsonb
language sql volatile set search_path=pg_catalog as $$
 select vk_private.fireworks_progress_payload(p)||jsonb_build_object('protocolVersion',4,
   'legacyBest',coalesce((select score from vk_private.fireworks_best where user_id=p.user_id),0),
   'best',coalesce((select score from vk_private.fireworks_v4_best where user_id=p.user_id),0),
   'hasPlayed',exists(select 1 from vk_private.fireworks_v4_best where user_id=p.user_id))
$$;
-- Exact v4 deterministic replay, integer arithmetic throughout timing+score.
-- State changes only from valid explicit input; an ignored visible shell is
-- not an attempt and therefore never breaks the multiplier or combo chain.
create function vk_private.fireworks_v4_replay(p_seed integer,p_events jsonb) returns jsonb
language plpgsql immutable set search_path=pg_catalog as $$
declare counts integer[]:=array[14,16,18,18,20,22,22,24,26,26,28,30,30,32,34];
 unlocks integer[]:=array[2,3,4,5,7]; clusters integer[]:=array[1,2,2,3,4]; leads integer[]:=array[2000,1850,1700,1550,1400];
 targets integer[]:='{}'; types integer[]:='{}'; waves integer[]:='{}'; shell_leads integer[]:='{}';
 combo_as integer[]:='{}';combo_bs integer[]:='{}';
 seen boolean[]:=array_fill(false,array[360]); attempted integer[]:='{}';round_scores integer[]:=array_fill(0,array[15]);
 rng bigint:=p_seed;draw1 bigint;draw2 bigint;n integer;level integer;unlocked integer;cluster integer;groups integer;g integer;k integer;
 r integer;j integer;i integer;shell_id integer;target integer;type_id integer;combo_a integer;combo_b integer;
 e jsonb;kind text;id_num numeric;t_num numeric;type_num numeric;chosen integer;active_t integer;wave integer;previous_t integer:=-1;ids integer[];err integer;pts integer;
 mult2 integer:=2;score integer:=0;hits integer:=0;flawless integer:=0;streak integer:=0;max_streak integer:=0;
 combo_count integer:=0;combo_round integer:=0;combo_progress integer:=0;combo_completed boolean:=false;next_all_at integer:=0;tier text;coins integer;
begin
 if p_seed is null or p_seed not between 1 and 2147483646 or p_events is null or jsonb_typeof(p_events)<>'array' or octet_length(p_events::text)>49152 then return null;end if;
 if jsonb_array_length(p_events)>360 then return null;end if;
 for r in 0..14 loop
  n:=counts[r+1];level:=r/3;unlocked:=unlocks[level+1];cluster:=clusters[level+1];groups:=(n+cluster-1)/cluster;
  combo_a:=((p_seed::bigint+3*r)%unlocked)::integer;
  combo_b:=(combo_a+1+((p_seed/7+r)%(unlocked-1)))%unlocked;
  combo_as:=array_append(combo_as,combo_a);combo_bs:=array_append(combo_bs,combo_b);
  for j in 0..n-1 loop
   rng:=(rng*48271)%2147483647;draw1:=rng;rng:=(rng*48271)%2147483647;draw2:=rng;
   rng:=(rng*48271)%2147483647;rng:=(rng*48271)%2147483647;
   g:=j/cluster;k:=j%cluster;
   target:=r*40000+2600+g*(33800-(cluster-1)*320)/greatest(1,groups-1)+k*320+(draw1%101)::integer-50;
   type_id:=case when j in (0,2) then combo_a when j=1 then combo_b else (draw2%unlocked)::integer end;
   targets:=array_append(targets,target);types:=array_append(types,type_id);waves:=array_append(waves,r);shell_leads:=array_append(shell_leads,leads[level+1]);
  end loop;
 end loop;
 for e in select value from jsonb_array_elements(p_events) loop
  if jsonb_typeof(e)<>'object' or coalesce(jsonb_typeof(e->'kind'),'')<>'string' or coalesce(jsonb_typeof(e->'t'),'')<>'number' or coalesce(jsonb_typeof(e->'type'),'')<>'number' then return null;end if;
  kind:=e->>'kind';
  if kind='hit' then
   if coalesce(jsonb_typeof(e->'id'),'')<>'number' or e-'kind'-'id'-'t'-'type'<>'{}'::jsonb then return null;end if;
   id_num:=(e->>'id')::numeric;
   if id_num not between 0 and 359 or id_num<>trunc(id_num) then return null;end if;
   shell_id:=id_num::integer;
  elsif kind='all' then
   if e-'kind'-'t'-'type'<>'{}'::jsonb then return null;end if;
  else return null;end if;
  t_num:=(e->>'t')::numeric;type_num:=(e->>'type')::numeric;
  if t_num<0 or t_num>=600000 or t_num<>trunc(t_num) or type_num<0 or type_num>6 or type_num<>trunc(type_num) then return null;end if;
  active_t:=t_num::integer;chosen:=type_num::integer;wave:=active_t/40000;
  if active_t<previous_t or chosen>=unlocks[wave/3+1] then return null;end if;
  previous_t:=active_t;
  if combo_round<>wave then combo_round:=wave;combo_progress:=0;combo_completed:=false;end if;
  combo_a:=combo_as[wave+1];combo_b:=combo_bs[wave+1];
  if kind='hit' then
   i:=shell_id+1;
   if seen[i] or waves[i]<>wave or active_t<targets[i]-shell_leads[i] or active_t>targets[i]+700 then return null;end if;
   ids:=array[shell_id];
  else
   if active_t<next_all_at then return null;end if;
   ids:='{}';
   for i in 1..360 loop
    if not seen[i] and waves[i]=wave and types[i]=chosen and active_t between targets[i]-shell_leads[i] and targets[i]+700 then ids:=array_append(ids,i-1);end if;
   end loop;
   if cardinality(ids)=0 then return null;end if;
   next_all_at:=active_t+10000;
  end if;
  foreach shell_id in array ids loop
   i:=shell_id+1;seen[i]:=true;attempted:=array_append(attempted,shell_id);
   err:=abs(active_t-targets[i]);
   if chosen=types[i] and err<=100 then
    pts:=4*mult2;mult2:=least(6,mult2+1);flawless:=flawless+1;streak:=streak+1;max_streak:=greatest(max_streak,streak);
    if not combo_completed then
     if combo_progress=0 then combo_progress:=case when chosen=combo_a then 1 else 0 end;
     elsif combo_progress=1 then combo_progress:=case when chosen=combo_b then 2 when chosen=combo_a then 1 else 0 end;
     elsif combo_progress=2 then
      if chosen=combo_a then combo_progress:=3;combo_completed:=true;combo_count:=combo_count+1;pts:=pts+6;
      else combo_progress:=0;end if;
     end if;
    end if;
   else
    pts:=case when chosen<>types[i] then 0 when err<=250 then 6 when err<=450 then 4 when err<=700 then 2 else 0 end;
    mult2:=2;streak:=0;if not combo_completed then combo_progress:=0;end if;
   end if;
   if pts>0 then hits:=hits+1;end if;
   score:=score+pts;round_scores[wave+1]:=round_scores[wave+1]+pts;
  end loop;
 end loop;
 tier:=vk_private.fireworks_v4_tier(score);coins:=case when score=0 then 0 when tier='gold' then 100 when tier='silver' then 75 when tier='bronze' then 50 else 25 end;
 return jsonb_build_object('score',score,'hits',hits,'flawless',flawless,'multiplier',mult2/2.0,'streak',streak,'maxStreak',max_streak,
 'comboCount',combo_count,'comboRound',combo_round,'comboProgress',combo_progress,'comboCompleted',combo_completed,
 'attemptedIds',to_jsonb(attempted),'nextAllAt',next_all_at,'perfect',flawless=360,'tier',tier,'coins',coins,'roundScores',to_jsonb(round_scores));
end $$;
revoke all on function vk_private.fireworks_v4_identity(),vk_private.fireworks_v4_tier(integer),vk_private.fireworks_v4_leaderboard(uuid),vk_private.fireworks_v4_progress_payload(vk_private.profiles),vk_private.fireworks_v4_replay(integer,jsonb) from public,anon,authenticated;


create function vk_private.fireworks_v4_complete_internal(p_token uuid,p_events jsonb) returns jsonb
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;
 result text;v_score integer;v_tier text;award integer;first_pin boolean; g vk_private.fireworks_progress; old_best integer; v_new_best boolean; medal_ids text[]:='{}'; earned_pins text[]:='{}'; v_key_awarded boolean; v_hat_awarded boolean:=false; pin_id text; day_key date; verified jsonb; legacy_best integer;
begin
 select * into r from vk_private.fireworks_runs where token=p_token and user_id=p.user_id and protocol_version=4;
 if not found then result:='invalid';
 elsif r.status='completed' then result:='already_completed';
 elsif r.status='aborted' then result:='aborted';
 elsif r.status='expired' then result:='expired';
 elsif t>=r.expires_at then
  update vk_private.fireworks_runs set status='expired',ended_at=expires_at where token=r.token;
  result:='expired';
 elsif t<r.started_at+interval '652 seconds' then
  return jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from r.started_at+interval '652 seconds'-t))::integer,'profile',vk_private.payload(p));
 else
  verified:=vk_private.fireworks_v4_replay(r.seed,p_events);
  v_score:=(verified->>'score')::integer;
  if v_score is null then return jsonb_build_object('status','invalid','profile',vk_private.payload(p));end if;
  v_tier:=vk_private.fireworks_v4_tier(v_score);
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
  select score into old_best from vk_private.fireworks_v4_best where user_id=p.user_id;
  select score into legacy_best from vk_private.fireworks_best where user_id=p.user_id;
  v_new_best:=old_best is null or v_score>old_best;
  day_key:=vk_private.london_day(t);
  -- Durable daily marker prevents a second key even if older ledger rows
  -- have been pruned. The same locked profile serializes all reward RPCs.
  v_key_awarded:=v_score>=7240 and not exists(select 1 from vk_private.fireworks_progress
    where user_id=p.user_id and last_qualifying_key_day=day_key);
  insert into vk_private.fireworks_progress(user_id,shows,gold_shows,keys_earned,perfect_streak,last_qualifying_key_day)
   values(p.user_id,1,case when v_score>=6520 then 1 else 0 end,case when v_key_awarded then 1 else 0 end,case when (verified->>'perfect')::boolean then 1 else 0 end,case when v_score>=7240 then day_key else null end)
   on conflict(user_id) do update set shows=fireworks_progress.shows+1,
    gold_shows=fireworks_progress.gold_shows+excluded.gold_shows,keys_earned=fireworks_progress.keys_earned+excluded.keys_earned,
    perfect_streak=case when (verified->>'perfect')::boolean then least(5,fireworks_progress.perfect_streak+1) else 0 end,
    last_qualifying_key_day=case when v_score>=7240 then day_key else fireworks_progress.last_qualifying_key_day end
   returning * into g;
  -- Only a newly completed verified perfect v4 run advances the consecutive streak.
  -- The canonical wardrobe item is granted once and survives later resets.
  if g.perfect_streak=5 and not ('wear:fireworks-champion-hat'=any(p.owned_items)) then
   p.owned_items:=array_append(p.owned_items,'wear:fireworks-champion-hat');
   v_hat_awarded:=true;
  end if;
  -- Previous personal best counts for the medal collection; keys and gold-show
  -- count are earned on new runs after this release.
  if greatest(v_score,coalesce(old_best,0))>=2650 or coalesce(legacy_best,0)>=11000 then medal_ids:=array_append(medal_ids,'fireworks-bronze-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=4590 or coalesce(legacy_best,0)>=19000 then medal_ids:=array_append(medal_ids,'fireworks-silver-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=6520 or coalesce(legacy_best,0)>=27000 then medal_ids:=array_append(medal_ids,'fireworks-gold-medal');end if;
  if g.gold_shows>=10 then medal_ids:=array_append(medal_ids,'fireworks-champion-pin');end if;
  foreach pin_id in array medal_ids loop
   if not (pin_id=any(p.pins)) then
    p.pins:=array_append(p.pins,pin_id);earned_pins:=array_append(earned_pins,pin_id);
    if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,pin_id);p.active_pin:=coalesce(p.active_pin,pin_id);end if;
   end if;
   if not (pin_id=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,pin_id);end if;
  end loop;
  update vk_private.fireworks_runs set status='completed',ended_at=t,score=v_score,tier=v_tier,coins_awarded=award,first_pin_awarded=first_pin,new_best=v_new_best,key_awarded=v_key_awarded,progress_pins=earned_pins,champion_hat_awarded=v_hat_awarded,v4_result=verified
   where token=r.token returning * into r;
  update vk_private.profiles set coins=coins+award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,
   owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
  insert into vk_private.fireworks_v4_best(user_id,score,tier,completed_at) values(p.user_id,v_score,v_tier,t)
   on conflict(user_id) do update set score=excluded.score,tier=excluded.tier,completed_at=excluded.completed_at
   where fireworks_v4_best.score<excluded.score;
  result:='completed';
 end if;
 if result in ('completed','already_completed') then
  return r.v4_result||jsonb_build_object('status',result,'protocolVersion',4,'profile',vk_private.payload(p),'score',r.score,'tier',r.tier,
   'coinsAwarded',r.coins_awarded,'firstPinAwarded',r.first_pin_awarded,'leaderboard',vk_private.fireworks_v4_leaderboard(p.user_id),
   'newBest',r.new_best,'keyAwarded',r.key_awarded,'newPins',to_jsonb(r.progress_pins),'championHatAwarded',r.champion_hat_awarded,'progress',vk_private.fireworks_v4_progress_payload(p));
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end; $$;

create table vk_private.fireworks_v4_matches(
 id uuid primary key default gen_random_uuid(),
 seed integer not null check(seed between 1 and 2147483646),
 created_at timestamptz not null,
 join_deadline timestamptz not null,
 starts_at timestamptz,
 check(join_deadline=created_at+interval '20 seconds'),
 check(starts_at is null or starts_at>=created_at+interval '5 seconds' and starts_at<=join_deadline+interval '5 seconds')
);
create table vk_private.fireworks_v4_match_players(
 match_id uuid not null references vk_private.fireworks_v4_matches(id) on delete cascade,
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 public_id uuid not null unique default gen_random_uuid(),
 member_token uuid not null unique default gen_random_uuid(),
 request_id uuid not null,
 run_token uuid unique references vk_private.fireworks_runs(token) on delete set null,
 joined_at timestamptz not null,
 state text not null default 'joined' check(state in ('joined','finished','left','expired','solo_fallback')),
 terminal_at timestamptz,
 submitted_round smallint not null default -1 check(submitted_round between -1 and 14),
 events jsonb not null default '[]'::jsonb check(jsonb_typeof(events)='array' and octet_length(events::text)<=49152 and jsonb_array_length(events)<=360),
 score integer not null default 0 check(score between 0 and 8690),
 primary key(match_id,user_id),
 unique(user_id,request_id),
 check((state='joined')=(terminal_at is null)),
 check(state<>'finished' or submitted_round=14)
);
-- Reconnected/retried join requests remain idempotent for any small number of
-- aliases without revealing account IDs. The original request lives in the
-- membership row; aliases are bounded to avoid unbounded client storage.
create table vk_private.fireworks_v4_match_requests(
 user_id uuid not null,
 request_id uuid not null,
 match_id uuid not null,
 primary key(user_id,request_id),
 foreign key(match_id,user_id) references vk_private.fireworks_v4_match_players(match_id,user_id) on delete cascade
);
create unique index fireworks_v4_match_one_joined on vk_private.fireworks_v4_match_players(user_id) where state='joined';
create index fireworks_v4_match_open_idx on vk_private.fireworks_v4_matches(join_deadline,created_at) where starts_at is null;
create index fireworks_v4_match_countdown_idx on vk_private.fireworks_v4_matches(starts_at,created_at) where starts_at is not null;
create index fireworks_v4_match_membership_idx on vk_private.fireworks_v4_match_players(match_id,state);
create index fireworks_v4_match_user_recent_idx on vk_private.fireworks_v4_match_players(user_id,joined_at desc);
create index fireworks_v4_match_created_idx on vk_private.fireworks_v4_matches(created_at);
create index fireworks_v4_match_requests_parent_idx on vk_private.fireworks_v4_match_requests(match_id,user_id);
alter table vk_private.fireworks_v4_matches enable row level security;
alter table vk_private.fireworks_v4_match_players enable row level security;
alter table vk_private.fireworks_v4_match_requests enable row level security;
revoke all on vk_private.fireworks_v4_matches,vk_private.fireworks_v4_match_players,vk_private.fireworks_v4_match_requests from public,anon,authenticated;



create function vk_private.fireworks_v4_match_refresh(u uuid,t timestamptz) returns vk_private.fireworks_v4_match_players
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.fireworks_v4_match_players;m vk_private.fireworks_v4_matches;r vk_private.fireworks_runs;enabled boolean;
begin
 select * into p from vk_private.fireworks_v4_match_players where user_id=u and state='joined' for update;
 if not found then return null;end if;
 select * into m from vk_private.fireworks_v4_matches where id=p.match_id for update;
 t:=clock_timestamp(); -- actual instant after any lock wait
 select fireworks_v4_enabled into enabled from vk_private.online_settings where id;

 if not enabled then
  if p.run_token is not null then
   update vk_private.fireworks_runs set status=case when expires_at<=t then 'expired' else 'aborted' end,
    ended_at=case when expires_at<=t then expires_at else t end where token=p.run_token and status='active';
  elsif m.starts_at is not null and t>=m.starts_at then
   update vk_private.fireworks_progress set perfect_streak=0 where user_id=u and perfect_streak<>0;
  end if;
  update vk_private.fireworks_v4_match_players set state='left',terminal_at=t where match_id=p.match_id and user_id=u returning * into p;
  return p;
 end if;
 if m.starts_at is null and t>=m.join_deadline then
  update vk_private.fireworks_v4_match_players set state='solo_fallback',terminal_at=t where match_id=p.match_id and user_id=u returning * into p;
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
  update vk_private.fireworks_v4_match_players set state='expired',terminal_at=t where match_id=p.match_id and user_id=u returning * into p;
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
   values(u,m.seed,m.starts_at,m.starts_at+interval '12 minutes',4) returning * into r;
  update vk_private.fireworks_v4_match_players set run_token=r.token where match_id=p.match_id and user_id=u returning * into p;
  -- Same bounded ledger policy as the existing solo start path.
  delete from vk_private.fireworks_runs where user_id=u and status<>'active' and
    (ended_at<t-interval '30 days' or token in (select token from vk_private.fireworks_runs where user_id=u and status<>'active'
       order by started_at desc,token offset 199));
 end if;
 return p;
end $$;

create function vk_private.fireworks_v4_match_identity() returns vk_private.profiles
language plpgsql set search_path=pg_catalog as $$begin return vk_private.fireworks_v4_identity();end $$;
create function vk_private.fireworks_v4_match_clock(m vk_private.fireworks_v4_matches,t timestamptz) returns jsonb
language plpgsql immutable set search_path=pg_catalog as $$
declare wall bigint; i integer; pause_ms integer; active_ms integer; offset_ms integer:=0; at_cut integer;phase text;
begin
 if m.starts_at is null then return jsonb_build_object('phase',case when t>=m.join_deadline then 'solo_fallback' else 'waiting' end,'round',0,'activeElapsedMs',0);end if;
 wall:=floor(extract(epoch from (t-m.starts_at))*1000)::bigint;
 if wall<0 then return jsonb_build_object('phase','scheduled','round',0,'activeElapsedMs',0);end if;
 if wall>=652000 then return jsonb_build_object('phase','finished','round',14,'activeElapsedMs',600000);end if;
 for i in 0..14 loop
  at_cut:=(i+1)*40000+offset_ms;
  if wall<at_cut then return jsonb_build_object('phase','playing','round',i,'activeElapsedMs',wall-offset_ms);end if;
  pause_ms:=case when i=14 then 0 when i%3=2 then 8000 else 2000 end;
  if wall<at_cut+pause_ms then return jsonb_build_object('phase','break','round',i,'activeElapsedMs',(i+1)*40000,
   'breakEndsAt',m.starts_at+(at_cut+pause_ms)*interval '1 millisecond','breakKind',case when i%3=2 then 'level' else 'round' end);end if;
  offset_ms:=offset_ms+pause_ms;
 end loop;
 return jsonb_build_object('phase','finished','round',14,'activeElapsedMs',600000);
end $$;

create function vk_private.fireworks_v4_match_payload(u uuid,mid uuid,t timestamptz) returns jsonb
language plpgsql stable set search_path=pg_catalog as $$
declare own vk_private.fireworks_v4_match_players;m vk_private.fireworks_v4_matches;clock_state jsonb;phase text;rows jsonb;
begin
 select * into own from vk_private.fireworks_v4_match_players where match_id=mid and user_id=u;
 if not found then return jsonb_build_object('status','invalid');end if;
 select * into m from vk_private.fireworks_v4_matches where id=mid;
 if not found then return jsonb_build_object('status','invalid');end if;
 clock_state:=vk_private.fireworks_v4_match_clock(m,t);phase:=clock_state->>'phase';
 if own.state<>'joined' then phase:=own.state;end if;
 -- Never expose auth IDs, emails, member/reward tokens, event logs or
 -- private profile data of another participant. Mutual block and suspension
 -- filters match existing public leaderboard policy.
 select coalesce(jsonb_agg(to_jsonb(q) order by q.score desc,q.id),'[]'::jsonb) into rows from (
  select row_number() over(order by mp.score desc,mp.public_id) as rank,mp.public_id as id,vk_private.social_nickname(p.avatar) as nickname,vk_private.social_look(p.avatar) as look,mp.score,mp.state as status,
   mp.submitted_round as "submittedRound",mp.user_id=u as "isSelf",mp.state='finished' as finished
  from vk_private.fireworks_v4_match_players mp join vk_private.profiles p using(user_id)
  where mp.match_id=mid and p.suspended_at is null and p.avatar is not null
   and (mp.user_id=u or not vk_private.social_blocked(u,mp.user_id))
   and (mp.state in ('joined','finished','expired') or mp.state='left' and m.starts_at is not null and mp.terminal_at>=m.starts_at or mp.user_id=u)
   and (mp.user_id=u or not (own.state='solo_fallback' or own.state='left' and (m.starts_at is null or own.terminal_at<m.starts_at)))
 )q;
 return clock_state||jsonb_build_object('status',phase,'phase',phase,'matchId',m.id,'token',own.member_token,
  'seed',case when m.starts_at is not null then m.seed else null end,'startsAt',m.starts_at,'startedAt',m.starts_at,
  'joinDeadline',m.join_deadline,'serverNow',t,'protocolVersion',4,'durationMs',600000,'wallDurationMs',652000,'intermissions',jsonb_build_array(2000,2000,8000,2000,2000,8000,2000,2000,8000,2000,2000,8000,2000,2000),
  'cuts',jsonb_build_array(40000,80000,120000,160000,200000,240000,280000,320000,360000,400000,440000,480000,520000,560000),'players',rows,'ownEvents',own.events,
  'submittedRound',own.submitted_round,'score',own.score,'ownStatus',own.state);
end $$;

create function vk_private.fireworks_v4_match_replay(seed integer,prior jsonb,events jsonb,lower_ms integer,upper_ms integer) returns integer
language plpgsql immutable set search_path=pg_catalog as $$
declare n integer;v integer;i integer;event jsonb;
begin
 v:=(vk_private.fireworks_v4_replay(seed,events)->>'score')::integer;
 if v is null or prior is null or jsonb_typeof(prior)<>'array' then return null;end if;
 n:=jsonb_array_length(prior);
 if jsonb_array_length(events)<n then return null;end if;
 for i in 0..n-1 loop if events->i<>prior->i then return null;end if;end loop;
 for i in n..jsonb_array_length(events)-1 loop
  event:=events->i;
  if (event->>'t')::numeric<lower_ms or (event->>'t')::numeric>upper_ms then return null;end if;
 end loop;
 return v;
end $$;

create function public.vk_fireworks_v4_match_join(p_request_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_match_identity();t timestamptz;member vk_private.fireworks_v4_match_players;m vk_private.fireworks_v4_matches;mid uuid;last_end timestamptz;member_count integer;got_candidate boolean;
begin
 if p_request_id is null then return jsonb_build_object('status','invalid');end if;
 -- A matchmaking-only transaction lock prevents >8 seats or two starts.
 -- It never serializes checkpoint/finish traffic from unrelated matches.
 perform pg_advisory_xact_lock(125881719,1);
 t:=clock_timestamp();
 if (vk_private.fireworks_match_refresh(p.user_id,t)).state='joined' then return jsonb_build_object('status','active_solo');end if;
 member:=vk_private.fireworks_v4_match_refresh(p.user_id,t);
 select match_id into mid from vk_private.fireworks_v4_match_requests where user_id=p.user_id and request_id=p_request_id;
 if not found then select match_id into mid from vk_private.fireworks_v4_match_players where user_id=p.user_id and request_id=p_request_id;end if;
 if mid is not null then return vk_private.fireworks_v4_match_payload(p.user_id,mid,t);end if;
 if member.match_id is not null and member.state='joined' then
  -- Persist a bounded set of retries/reconnect request IDs.
  if (select count(*) from vk_private.fireworks_v4_match_requests where match_id=member.match_id and user_id=p.user_id)>=16 then
   return jsonb_build_object('status','invalid'); -- reject, do not acknowledge an unrecorded request
  end if;
  insert into vk_private.fireworks_v4_match_requests(user_id,request_id,match_id) values(p.user_id,p_request_id,member.match_id) on conflict do nothing;
  return vk_private.fireworks_v4_match_payload(p.user_id,member.match_id,t);
 end if;
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 if exists(select 1 from vk_private.fireworks_runs where user_id=p.user_id and status='active') then
  return jsonb_build_object('status','active_solo');
 end if;
 select max(ended_at) into last_end from vk_private.fireworks_runs where user_id=p.user_id;
 if last_end>t-interval '15 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',
  ceil(extract(epoch from last_end+interval '15 seconds'-t))::integer);end if;
 -- Bound rapid waiting-queue recycling independently of reward cooldown.
 if (select count(*) from vk_private.fireworks_v4_match_players where user_id=p.user_id and joined_at>t-interval '1 minute')>=8 then
  return jsonb_build_object('status','cooldown','remainingSeconds',15);
 end if;
 -- Old, fully terminal rows can be pruned; an absent user's still-joined
 -- membership remains until they return so their streak is reset correctly.
 delete from vk_private.fireworks_v4_matches old
  where old.id in(select gone.id from vk_private.fireworks_v4_matches gone
    where gone.created_at<t-interval '30 days' and not exists(select 1 from vk_private.fireworks_v4_match_players q where q.match_id=gone.id and q.state='joined')
    order by gone.created_at limit 100);
 select candidate.* into m from vk_private.fireworks_v4_matches candidate
 where (candidate.starts_at>t or candidate.starts_at is null and candidate.join_deadline>t)
  and (select count(*) from vk_private.fireworks_v4_match_players q where q.match_id=candidate.id and q.state='joined') between 1 and 7
  and not exists(select 1 from vk_private.fireworks_v4_match_players q join vk_private.profiles pr using(user_id)
    where q.match_id=candidate.id and q.state='joined' and (pr.suspended_at is not null or vk_private.social_blocked(p.user_id,q.user_id)))
  -- Rejoining the same match after explicitly leaving would reuse a seat.
  and not exists(select 1 from vk_private.fireworks_v4_match_players q where q.match_id=candidate.id and q.user_id=p.user_id)
 order by (candidate.starts_at is null),candidate.created_at,candidate.id limit 1 for update;
 got_candidate:=found;
 -- A candidate can become ineligible while this transaction waits for its
 -- row lock; do not admit a late client on a stale timestamp.
 t:=clock_timestamp();
 if not got_candidate or (m.starts_at is null and t>=m.join_deadline) or (m.starts_at is not null and t>=m.starts_at) then
  insert into vk_private.fireworks_v4_matches(seed,created_at,join_deadline)
   values(1+floor(random()*2147483646)::integer,t,t+interval '20 seconds') returning * into m;
 end if;
 insert into vk_private.fireworks_v4_match_players(match_id,user_id,request_id,joined_at)
  values(m.id,p.user_id,p_request_id,t) returning * into member;
 insert into vk_private.fireworks_v4_match_requests(user_id,request_id,match_id) values(p.user_id,p_request_id,m.id);
 select count(*) into member_count from vk_private.fireworks_v4_match_players where match_id=m.id and state='joined';
 if m.starts_at is null and member_count>=2 then
  update vk_private.fireworks_v4_matches set starts_at=t+interval '5 seconds' where id=m.id returning * into m;
 end if;
 return vk_private.fireworks_v4_match_payload(p.user_id,m.id,t);
end $$;

create function public.vk_fireworks_v4_match_status(p_match_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_match_identity();t timestamptz:=clock_timestamp();
begin
 if not exists(select 1 from vk_private.fireworks_v4_match_players where match_id=p_match_id and user_id=p.user_id) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_v4_match_refresh(p.user_id,t);
 return vk_private.fireworks_v4_match_payload(p.user_id,p_match_id,clock_timestamp());
end $$;

create function public.vk_fireworks_v4_match_checkpoint(p_match_id uuid,p_token uuid,p_round integer,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_v4_match_players;m vk_private.fireworks_v4_matches;
 wall_cuts integer[]:=array[40000,82000,124000,172000,214000,256000,304000,346000,388000,436000,478000,520000,568000,610000]; lower_ms integer;upper_ms integer;break_at timestamptz;v integer;result text;
begin
 if p_round is null or p_round not between 0 and 13 or p_token is null then return jsonb_build_object('status','invalid');end if;
 if not exists(select 1 from vk_private.fireworks_v4_match_players where match_id=p_match_id and user_id=p.user_id and member_token=p_token) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_v4_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_v4_match_players where match_id=p_match_id and user_id=p.user_id for update;
 select * into m from vk_private.fireworks_v4_matches where id=p_match_id;
 t:=clock_timestamp();upper_ms:=(p_round+1)*40000;lower_ms:=p_round*40000;
 if member.submitted_round>=p_round and p_events=(select coalesce(jsonb_agg(e.value order by e.ordinality),'[]'::jsonb)
   from jsonb_array_elements(member.events) with ordinality e(value,ordinality) where (e.value->>'t')::numeric<=upper_ms)
 then result:='already_submitted';
 elsif member.state<>'joined' or member.submitted_round>=p_round or m.starts_at is null then result:='closed';
 else
  break_at:=m.starts_at+wall_cuts[p_round+1]*interval '1 millisecond';
  if t<break_at then result:='too_early';
  elsif t>break_at+(case when p_round%3=2 then 11 else 5 end)*interval '1 second' then result:='closed';
  else
   v:=vk_private.fireworks_v4_match_replay(m.seed,member.events,p_events,lower_ms,upper_ms);
   if v is null then result:='invalid';
   else
    update vk_private.fireworks_v4_match_players set submitted_round=p_round,events=p_events,score=v
     where match_id=p_match_id and user_id=p.user_id;
    result:='accepted';
   end if;
  end if;
 end if;
 return vk_private.fireworks_v4_match_payload(p.user_id,p_match_id,t)||jsonb_build_object('checkpointStatus',result);
end $$;

create function public.vk_fireworks_v4_match_finish(p_match_id uuid,p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_v4_match_players;m vk_private.fireworks_v4_matches;
 v integer;result jsonb;payload jsonb;
begin
 if p_token is null or not exists(select 1 from vk_private.fireworks_v4_match_players where match_id=p_match_id and user_id=p.user_id and member_token=p_token) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_v4_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_v4_match_players where match_id=p_match_id and user_id=p.user_id for update;
 select * into m from vk_private.fireworks_v4_matches where id=p_match_id;
 t:=clock_timestamp();
 if member.state='finished' then
  -- Existing ledger is the canonical idempotent receipt. Ignore any
  -- replacement client replay on a duplicate finish.
  if member.run_token is null then result:=jsonb_build_object('status','expired');
  else result:=vk_private.fireworks_v4_complete_internal(member.run_token,member.events);end if;
 elsif member.state='expired' then result:=jsonb_build_object('status','expired');
 elsif member.state='left' then result:=jsonb_build_object('status','aborted');
 elsif member.state<>'joined' or m.starts_at is null then result:=jsonb_build_object('status','invalid');
 elsif t<m.starts_at+interval '652 seconds' then
  result:=jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from m.starts_at+interval '652 seconds'-t))::integer);
 else
  v:=vk_private.fireworks_v4_match_replay(m.seed,member.events,p_events,560000,600000);
  if v is null or member.run_token is null then result:=jsonb_build_object('status','invalid');
  else
   result:=vk_private.fireworks_v4_complete_internal(member.run_token,p_events);
   if result->>'status' in ('completed','already_completed') then
    if (result->>'score')::integer<>v then raise exception 'Replay receipt mismatch' using errcode='55000';end if;
    update vk_private.fireworks_v4_match_players set state='finished',terminal_at=t,submitted_round=14,events=p_events,score=v
     where match_id=p_match_id and user_id=p.user_id;
   end if;
  end if;
 end if;
 payload:=vk_private.fireworks_v4_match_payload(p.user_id,p_match_id,t);
 -- Keep every original reward field and add verified private-match standings.
 return result||jsonb_build_object('match',payload,'standings',coalesce(payload->'players','[]'::jsonb));
end $$;

create function public.vk_fireworks_v4_match_leave(p_match_id uuid,p_token uuid default null) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_v4_match_players;m vk_private.fireworks_v4_matches;
begin
 if not exists(select 1 from vk_private.fireworks_v4_match_players where match_id=p_match_id and user_id=p.user_id
  and (p_token is null or member_token=p_token)) then return jsonb_build_object('status','invalid');end if;
 perform vk_private.fireworks_v4_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_v4_match_players where match_id=p_match_id and user_id=p.user_id for update;
 if member.state='joined' then
  if member.run_token is not null then perform vk_private.fireworks_abort_internal(member.run_token);end if;
  update vk_private.fireworks_v4_match_players set state='left',terminal_at=clock_timestamp()
   where match_id=p_match_id and user_id=p.user_id;
  select * into m from vk_private.fireworks_v4_matches where id=p_match_id for update;
  -- If the second player explicitly leaves BEFORE the shared start, put the
  -- sole remaining guest back in the original waiting window. Do not start
  -- a one-player multiplayer show or reset their streak.
  if m.starts_at is not null and clock_timestamp()<m.starts_at and
    (select count(*) from vk_private.fireworks_v4_match_players where match_id=p_match_id and state='joined')<2 then
    update vk_private.fireworks_v4_matches set starts_at=null where id=p_match_id;
  end if;
 end if;
 return vk_private.fireworks_v4_match_payload(p.user_id,p_match_id,clock_timestamp());
end $$;

create function vk_private.fireworks_v4_solo_start_internal() returns jsonb
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;
 last_end timestamptz;result text;
begin
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 select * into r from vk_private.fireworks_runs where user_id=p.user_id and status='active';
 if found then
  if r.protocol_version<>4 then return jsonb_build_object('status','active_legacy');end if;
  result:='active';
 else
  select max(ended_at) into last_end from vk_private.fireworks_runs where user_id=p.user_id;
  if last_end>t-interval '15 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',
   ceil(extract(epoch from last_end+interval '15 seconds'-t))::integer,'durationMs',600000,'wallDurationMs',652000,'protocolVersion',4);end if;
  insert into vk_private.fireworks_runs(user_id,seed,started_at,expires_at,protocol_version)
   values(p.user_id,1+floor(random()*2147483646)::integer,t,t+interval '12 minutes',4) returning * into r;
  result:='started';
  delete from vk_private.fireworks_runs where user_id=p.user_id and status<>'active' and
   (ended_at<t-interval '30 days' or token in (select token from vk_private.fireworks_runs where user_id=p.user_id and status<>'active'
      order by started_at desc,token offset 199));
 end if;
 return jsonb_build_object('status',result,'token',r.token,'seed',r.seed,'startedAt',r.started_at,'expiresAt',r.expires_at,'durationMs',600000,'wallDurationMs',652000,'protocolVersion',4,'serverNow',t);
end; $$;

create function public.vk_fireworks_v4_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_identity();member vk_private.fireworks_v4_match_players;
begin
 if (vk_private.fireworks_match_refresh(p.user_id,clock_timestamp())).state='joined' then return jsonb_build_object('status','active_legacy');end if;
 member:=vk_private.fireworks_v4_match_refresh(p.user_id,clock_timestamp());
 if member.match_id is not null and member.state='joined' then
  return jsonb_build_object('status','active_multiplayer','match',vk_private.fireworks_v4_match_payload(p.user_id,member.match_id,clock_timestamp()));
 end if;
 return vk_private.fireworks_v4_solo_start_internal();
end $$;
create function public.vk_fireworks_v4_complete(p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_identity();
begin
 if exists(select 1 from vk_private.fireworks_v4_match_players where user_id=p.user_id and run_token=p_token) then return jsonb_build_object('status','invalid','profile',vk_private.payload(p));end if;
 return vk_private.fireworks_v4_complete_internal(p_token,p_events);
end $$;
create function public.vk_fireworks_v4_abort(p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_identity();
begin
 if not exists(select 1 from vk_private.fireworks_runs where user_id=p.user_id and token=p_token and protocol_version=4)
  or exists(select 1 from vk_private.fireworks_v4_match_players where user_id=p.user_id and run_token=p_token) then return jsonb_build_object('status','invalid');end if;
 return vk_private.fireworks_abort_internal(p_token);
end $$;
create function public.vk_fireworks_v4_progress() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_identity();
begin
 perform vk_private.fireworks_v4_match_refresh(p.user_id,clock_timestamp());
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=clock_timestamp();
 return vk_private.fireworks_v4_progress_payload(p);
end $$;
create function public.vk_fireworks_v4_leaderboard() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_v4_identity();begin return vk_private.fireworks_v4_leaderboard(p.user_id);end $$;


create or replace function public.vk_fireworks_match_join(p_request_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_match_identity();t timestamptz;member vk_private.fireworks_match_players;m vk_private.fireworks_matches;mid uuid;last_end timestamptz;member_count integer;got_candidate boolean;
begin
 if p_request_id is null then return jsonb_build_object('status','invalid');end if;
 -- A matchmaking-only transaction lock prevents >8 seats or two starts.
 -- It never serializes checkpoint/finish traffic from unrelated matches.
 perform pg_advisory_xact_lock(125881719,1);
 t:=clock_timestamp();
 if (vk_private.fireworks_v4_match_refresh(p.user_id,t)).state='joined' then return jsonb_build_object('status','active_solo');end if;
 member:=vk_private.fireworks_match_refresh(p.user_id,t);
 select match_id into mid from vk_private.fireworks_match_requests where user_id=p.user_id and request_id=p_request_id;
 if not found then select match_id into mid from vk_private.fireworks_match_players where user_id=p.user_id and request_id=p_request_id;end if;
 if mid is not null then return vk_private.fireworks_match_payload(p.user_id,mid,t);end if;
 if member.match_id is not null and member.state='joined' then
  -- Persist a bounded set of retries/reconnect request IDs.
  if (select count(*) from vk_private.fireworks_match_requests where match_id=member.match_id and user_id=p.user_id)>=16 then
   return jsonb_build_object('status','invalid'); -- reject, do not acknowledge an unrecorded request
  end if;
  insert into vk_private.fireworks_match_requests(user_id,request_id,match_id) values(p.user_id,p_request_id,member.match_id) on conflict do nothing;
  return vk_private.fireworks_match_payload(p.user_id,member.match_id,t);
 end if;
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 if exists(select 1 from vk_private.fireworks_runs where user_id=p.user_id and status='active') then
  return jsonb_build_object('status','active_solo');
 end if;
 select max(ended_at) into last_end from vk_private.fireworks_runs where user_id=p.user_id;
 if last_end>t-interval '15 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',
  ceil(extract(epoch from last_end+interval '15 seconds'-t))::integer);end if;
 -- Bound rapid waiting-queue recycling independently of reward cooldown.
 if (select count(*) from vk_private.fireworks_match_players where user_id=p.user_id and joined_at>t-interval '1 minute')>=8 then
  return jsonb_build_object('status','cooldown','remainingSeconds',15);
 end if;
 -- Old, fully terminal rows can be pruned; an absent user's still-joined
 -- membership remains until they return so their streak is reset correctly.
 delete from vk_private.fireworks_matches old
  where old.id in(select gone.id from vk_private.fireworks_matches gone
    where gone.created_at<t-interval '30 days' and not exists(select 1 from vk_private.fireworks_match_players q where q.match_id=gone.id and q.state='joined')
    order by gone.created_at limit 100);
 select candidate.* into m from vk_private.fireworks_matches candidate
 where (candidate.starts_at>t or candidate.starts_at is null and candidate.join_deadline>t)
  and (select count(*) from vk_private.fireworks_match_players q where q.match_id=candidate.id and q.state='joined') between 1 and 7
  and not exists(select 1 from vk_private.fireworks_match_players q join vk_private.profiles pr using(user_id)
    where q.match_id=candidate.id and q.state='joined' and (pr.suspended_at is not null or vk_private.social_blocked(p.user_id,q.user_id)))
  -- Rejoining the same match after explicitly leaving would reuse a seat.
  and not exists(select 1 from vk_private.fireworks_match_players q where q.match_id=candidate.id and q.user_id=p.user_id)
 order by (candidate.starts_at is null),candidate.created_at,candidate.id limit 1 for update;
 got_candidate:=found;
 -- A candidate can become ineligible while this transaction waits for its
 -- row lock; do not admit a late client on a stale timestamp.
 t:=clock_timestamp();
 if not got_candidate or (m.starts_at is null and t>=m.join_deadline) or (m.starts_at is not null and t>=m.starts_at) then
  insert into vk_private.fireworks_matches(seed,created_at,join_deadline)
   values(1+floor(random()*2147483646)::integer,t,t+interval '20 seconds') returning * into m;
 end if;
 insert into vk_private.fireworks_match_players(match_id,user_id,request_id,joined_at)
  values(m.id,p.user_id,p_request_id,t) returning * into member;
 insert into vk_private.fireworks_match_requests(user_id,request_id,match_id) values(p.user_id,p_request_id,m.id);
 select count(*) into member_count from vk_private.fireworks_match_players where match_id=m.id and state='joined';
 if m.starts_at is null and member_count>=2 then
  update vk_private.fireworks_matches set starts_at=t+interval '5 seconds' where id=m.id returning * into m;
 end if;
 return vk_private.fireworks_match_payload(p.user_id,m.id,t);
end $$;

create or replace function public.vk_fireworks_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();member vk_private.fireworks_match_players;
begin
 if (vk_private.fireworks_v4_match_refresh(p.user_id,clock_timestamp())).state='joined' or exists(select 1 from vk_private.fireworks_runs where user_id=p.user_id and protocol_version=4 and status='active' and expires_at>clock_timestamp()) then return jsonb_build_object('status','active_other_version');end if;
 member:=vk_private.fireworks_match_refresh(p.user_id,clock_timestamp());
 if member.match_id is not null and member.state='joined' then
  return jsonb_build_object('status','active_multiplayer','match',vk_private.fireworks_match_payload(p.user_id,member.match_id,clock_timestamp()));
 end if;
 return vk_private.fireworks_solo_start_internal();
end $$;

create or replace function public.vk_fireworks_complete(p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin
 if exists(select 1 from vk_private.fireworks_runs where user_id=p.user_id and token=p_token and protocol_version=4) or exists(select 1 from vk_private.fireworks_match_players where user_id=p.user_id and run_token=p_token) then
  return jsonb_build_object('status','invalid','profile',vk_private.payload(p));
 end if;
 return vk_private.fireworks_complete_internal(p_token,p_events);
end $$;

create or replace function public.vk_fireworks_abort(p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin
 if exists(select 1 from vk_private.fireworks_runs where user_id=p.user_id and token=p_token and protocol_version=4) or exists(select 1 from vk_private.fireworks_match_players where user_id=p.user_id and run_token=p_token) then
  return jsonb_build_object('status','invalid');
 end if;
 return vk_private.fireworks_abort_internal(p_token);
end $$;

create or replace function public.vk_fireworks_progress() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin
 perform vk_private.fireworks_v4_match_refresh(p.user_id,clock_timestamp());
 perform vk_private.fireworks_match_refresh(p.user_id,clock_timestamp());
 return vk_private.fireworks_progress_internal();
end $$;

revoke all on function vk_private.fireworks_v4_complete_internal(uuid,jsonb),vk_private.fireworks_v4_solo_start_internal(),
 vk_private.fireworks_v4_match_identity(),vk_private.fireworks_v4_match_refresh(uuid,timestamptz),
 vk_private.fireworks_v4_match_clock(vk_private.fireworks_v4_matches,timestamptz),vk_private.fireworks_v4_match_payload(uuid,uuid,timestamptz),
 vk_private.fireworks_v4_match_replay(integer,jsonb,jsonb,integer,integer) from public,anon,authenticated;
revoke all on function public.vk_fireworks_v4_match_join(uuid),public.vk_fireworks_v4_match_status(uuid),
 public.vk_fireworks_v4_match_checkpoint(uuid,uuid,integer,jsonb),public.vk_fireworks_v4_match_finish(uuid,uuid,jsonb),
 public.vk_fireworks_v4_match_leave(uuid,uuid),public.vk_fireworks_v4_start(),public.vk_fireworks_v4_complete(uuid,jsonb),
 public.vk_fireworks_v4_abort(uuid),public.vk_fireworks_v4_progress(),public.vk_fireworks_v4_leaderboard() from public,anon,authenticated;
grant execute on function public.vk_fireworks_v4_match_join(uuid),public.vk_fireworks_v4_match_status(uuid),
 public.vk_fireworks_v4_match_checkpoint(uuid,uuid,integer,jsonb),public.vk_fireworks_v4_match_finish(uuid,uuid,jsonb),
 public.vk_fireworks_v4_match_leave(uuid,uuid),public.vk_fireworks_v4_start(),public.vk_fireworks_v4_complete(uuid,jsonb),
 public.vk_fireworks_v4_abort(uuid),public.vk_fireworks_v4_progress(),public.vk_fireworks_v4_leaderboard() to authenticated;
notify pgrst, 'reload schema';
commit;
