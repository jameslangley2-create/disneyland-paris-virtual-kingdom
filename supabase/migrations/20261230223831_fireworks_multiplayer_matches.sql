-- Castle Fireworks synchronized ranked matches, gated independently of solo.
-- Reuse the established 75-second replay verifier and reward transaction.
-- Four 4-second wall-clock intermissions freeze the simulation at 15/29/43/57s.
-- The feature remains OFF until the staged client and end-to-end test are approved.
begin;
alter table vk_private.online_settings add column fireworks_match_enabled boolean not null default false;

create table vk_private.fireworks_matches(
 id uuid primary key default gen_random_uuid(),
 seed integer not null check(seed between 1 and 2147483646),
 created_at timestamptz not null,
 join_deadline timestamptz not null,
 starts_at timestamptz,
 check(join_deadline=created_at+interval '20 seconds'),
 check(starts_at is null or starts_at>=created_at+interval '5 seconds' and starts_at<=join_deadline+interval '5 seconds')
);
create table vk_private.fireworks_match_players(
 match_id uuid not null references vk_private.fireworks_matches(id) on delete cascade,
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 public_id uuid not null unique default gen_random_uuid(),
 member_token uuid not null unique default gen_random_uuid(),
 request_id uuid not null,
 run_token uuid unique references vk_private.fireworks_runs(token) on delete set null,
 joined_at timestamptz not null,
 state text not null default 'joined' check(state in ('joined','finished','left','expired','solo_fallback')),
 terminal_at timestamptz,
 submitted_round smallint not null default -1 check(submitted_round between -1 and 4),
 events jsonb not null default '[]'::jsonb check(jsonb_typeof(events)='array' and octet_length(events::text)<=8192 and jsonb_array_length(events)<=36),
 score integer not null default 0 check(score between 0 and 36000),
 primary key(match_id,user_id),
 unique(user_id,request_id),
 check((state='joined')=(terminal_at is null)),
 check(state<>'finished' or submitted_round=4)
);
-- Reconnected/retried join requests remain idempotent for any small number of
-- aliases without revealing account IDs. The original request lives in the
-- membership row; aliases are bounded to avoid unbounded client storage.
create table vk_private.fireworks_match_requests(
 user_id uuid not null,
 request_id uuid not null,
 match_id uuid not null,
 primary key(user_id,request_id),
 foreign key(match_id,user_id) references vk_private.fireworks_match_players(match_id,user_id) on delete cascade
);
create unique index fireworks_match_one_joined on vk_private.fireworks_match_players(user_id) where state='joined';
create index fireworks_match_open_idx on vk_private.fireworks_matches(join_deadline,created_at) where starts_at is null;
create index fireworks_match_countdown_idx on vk_private.fireworks_matches(starts_at,created_at) where starts_at is not null;
create index fireworks_match_membership_idx on vk_private.fireworks_match_players(match_id,state);
create index fireworks_match_user_recent_idx on vk_private.fireworks_match_players(user_id,joined_at desc);
create index fireworks_match_created_idx on vk_private.fireworks_matches(created_at);
create index fireworks_match_requests_parent_idx on vk_private.fireworks_match_requests(match_id,user_id);
alter table vk_private.fireworks_matches enable row level security;
alter table vk_private.fireworks_match_players enable row level security;
alter table vk_private.fireworks_match_requests enable row level security;
revoke all on vk_private.fireworks_matches,vk_private.fireworks_match_players,vk_private.fireworks_match_requests from public,anon,authenticated;

-- Move the exact existing solo implementations, preserving all existing daily
-- key, perfect streak/hat, lifetime perfect-total trigger, medal, wallet and
-- leaderboard logic. Exposed wrappers below prevent a multiplayer run from
-- being completed or aborted via the old 75-second solo endpoint.
alter function public.vk_fireworks_start() set schema vk_private;
alter function vk_private.vk_fireworks_start() rename to fireworks_solo_start_internal;
alter function public.vk_fireworks_complete(uuid,jsonb) set schema vk_private;
alter function vk_private.vk_fireworks_complete(uuid,jsonb) rename to fireworks_complete_internal;
alter function public.vk_fireworks_abort(uuid) set schema vk_private;
alter function vk_private.vk_fireworks_abort(uuid) rename to fireworks_abort_internal;
alter function public.vk_fireworks_progress() set schema vk_private;
alter function vk_private.vk_fireworks_progress() rename to fireworks_progress_internal;
revoke all on function vk_private.fireworks_solo_start_internal(),vk_private.fireworks_complete_internal(uuid,jsonb),
 vk_private.fireworks_abort_internal(uuid),vk_private.fireworks_progress_internal() from public,anon,authenticated;

-- Every public operation first obtains the established settings/share lock,
-- authenticated identity and that caller's profile FOR UPDATE. Match locks
-- are always taken afterward; no operation locks a different user's profile.
create function vk_private.fireworks_match_identity() returns vk_private.profiles
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin
 if not exists(select 1 from vk_private.online_settings where id and fireworks_match_enabled) then
  raise exception 'Multiplayer fireworks unavailable' using errcode='42501';
 end if;
 return p;
end $$;

-- Move one member's lifecycle forward under its account lock. Do not reset
-- other users' streaks, allocate other users' runs, or hold multiple account
-- row locks. Disconnects do not remove a member from a scheduled show.
create function vk_private.fireworks_match_refresh(u uuid,t timestamptz) returns vk_private.fireworks_match_players
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.fireworks_match_players;m vk_private.fireworks_matches;r vk_private.fireworks_runs;enabled boolean;
begin
 select * into p from vk_private.fireworks_match_players where user_id=u and state='joined' for update;
 if not found then return null;end if;
 select * into m from vk_private.fireworks_matches where id=p.match_id for update;
 t:=clock_timestamp(); -- actual instant after any lock wait
 select fireworks_match_enabled into enabled from vk_private.online_settings where id;

 if not enabled then
  if p.run_token is not null then
   update vk_private.fireworks_runs set status=case when expires_at<=t then 'expired' else 'aborted' end,
    ended_at=case when expires_at<=t then expires_at else t end where token=p.run_token and status='active';
  elsif m.starts_at is not null and t>=m.starts_at then
   update vk_private.fireworks_progress set perfect_streak=0 where user_id=u and perfect_streak<>0;
  end if;
  update vk_private.fireworks_match_players set state='left',terminal_at=t where match_id=p.match_id and user_id=u returning * into p;
  return p;
 end if;
 if m.starts_at is null and t>=m.join_deadline then
  update vk_private.fireworks_match_players set state='solo_fallback',terminal_at=t where match_id=p.match_id and user_id=u returning * into p;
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
  update vk_private.fireworks_match_players set state='expired',terminal_at=t where match_id=p.match_id and user_id=u returning * into p;
  return p;
 end if;
 if m.starts_at is not null and t>=m.starts_at and p.run_token is null then
  -- Shared seed/clock, but a private reward ledger token per member.
  -- No reward token is ever returned by a match RPC.
  update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=u and status='active' and expires_at<=t;
  if exists(select 1 from vk_private.fireworks_runs where user_id=u and status='active') then
   raise exception 'Another ranked fireworks run is active' using errcode='55000';
  end if;
  insert into vk_private.fireworks_runs(user_id,seed,started_at,expires_at)
   values(u,m.seed,m.starts_at,m.starts_at+interval '12 minutes') returning * into r;
  update vk_private.fireworks_match_players set run_token=r.token where match_id=p.match_id and user_id=u returning * into p;
  -- Same bounded ledger policy as the existing solo start path.
  delete from vk_private.fireworks_runs where user_id=u and status<>'active' and
    (ended_at<t-interval '30 days' or token in (select token from vk_private.fireworks_runs where user_id=u and status<>'active'
       order by started_at desc,token offset 199));
 end if;
 return p;
end $$;

-- Translate one wall-clock instant into a phase. Breaks are after all
-- possible valid hits of their preceding stage: 15/29/43/57 seconds.
-- No server timezone arithmetic is involved; time is UTC timestamptz.
create function vk_private.fireworks_match_clock(m vk_private.fireworks_matches,t timestamptz) returns jsonb
language plpgsql immutable set search_path=pg_catalog as $$
declare cuts integer[]:=array[15000,29000,43000,57000]; wall bigint; i integer; start_break integer; active integer;phase text;
begin
 if m.starts_at is null then return jsonb_build_object('phase',case when t>=m.join_deadline then 'solo_fallback' else 'waiting' end,'round',0,'activeElapsedMs',0);end if;
 wall:=floor(extract(epoch from (t-m.starts_at))*1000)::bigint;
 if wall<0 then return jsonb_build_object('phase','scheduled','round',0,'activeElapsedMs',0);end if;
 if wall>=91000 then return jsonb_build_object('phase','finished','round',4,'activeElapsedMs',75000);end if;
 for i in 1..4 loop
  start_break:=cuts[i]+(i-1)*4000;
  if wall<start_break then return jsonb_build_object('phase','playing','round',i-1,'activeElapsedMs',wall-(i-1)*4000);end if;
  if wall<start_break+4000 then return jsonb_build_object('phase','break','round',i-1,'activeElapsedMs',cuts[i],
   'breakEndsAt',m.starts_at+(start_break+4000)*interval '1 millisecond');end if;
 end loop;
 return jsonb_build_object('phase','playing','round',4,'activeElapsedMs',wall-16000);
end $$;

create function vk_private.fireworks_match_payload(u uuid,mid uuid,t timestamptz) returns jsonb
language plpgsql stable set search_path=pg_catalog as $$
declare own vk_private.fireworks_match_players;m vk_private.fireworks_matches;clock_state jsonb;phase text;rows jsonb;
begin
 select * into own from vk_private.fireworks_match_players where match_id=mid and user_id=u;
 if not found then return jsonb_build_object('status','invalid');end if;
 select * into m from vk_private.fireworks_matches where id=mid;
 if not found then return jsonb_build_object('status','invalid');end if;
 clock_state:=vk_private.fireworks_match_clock(m,t);phase:=clock_state->>'phase';
 if own.state<>'joined' then phase:=own.state;end if;
 -- Never expose auth IDs, emails, member/reward tokens, event logs or
 -- private profile data of another participant. Mutual block and suspension
 -- filters match existing public leaderboard policy.
 select coalesce(jsonb_agg(to_jsonb(q) order by q.score desc,q.id),'[]'::jsonb) into rows from (
  select mp.public_id as id,vk_private.social_nickname(p.avatar) as nickname,mp.score,mp.state as status,
   mp.submitted_round as "submittedRound",mp.user_id=u as "isSelf",mp.state='finished' as finished
  from vk_private.fireworks_match_players mp join vk_private.profiles p using(user_id)
  where mp.match_id=mid and p.suspended_at is null and p.avatar is not null
   and (mp.user_id=u or not vk_private.social_blocked(u,mp.user_id))
   and (mp.state in ('joined','finished','expired') or mp.state='left' and m.starts_at is not null and mp.terminal_at>=m.starts_at or mp.user_id=u)
   and (mp.user_id=u or not (own.state='solo_fallback' or own.state='left' and (m.starts_at is null or own.terminal_at<m.starts_at)))
 )q;
 return clock_state||jsonb_build_object('status',phase,'phase',phase,'matchId',m.id,'token',own.member_token,
  'seed',case when m.starts_at is not null then m.seed else null end,'startsAt',m.starts_at,'startedAt',m.starts_at,
  'joinDeadline',m.join_deadline,'serverNow',t,'durationMs',75000,'wallDurationMs',91000,'intermissionMs',4000,
  'cuts',jsonb_build_array(15000,29000,43000,57000),'players',rows,'ownEvents',own.events,
  'submittedRound',own.submitted_round,'score',own.score,'ownStatus',own.state);
end $$;

-- Immutable prefix, exact deterministic replay, and current-round-only new
-- input. A missed checkpoint can never be back-filled after its window.
create function vk_private.fireworks_match_replay(seed integer,prior jsonb,events jsonb,lower_ms integer,upper_ms integer) returns integer
language plpgsql immutable set search_path=pg_catalog as $$
declare n integer;v integer;i integer;event jsonb;
begin
 v:=vk_private.fireworks_score(seed,events);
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
revoke all on function vk_private.fireworks_match_identity(),vk_private.fireworks_match_refresh(uuid,timestamptz),
 vk_private.fireworks_match_clock(vk_private.fireworks_matches,timestamptz),vk_private.fireworks_match_payload(uuid,uuid,timestamptz),
 vk_private.fireworks_match_replay(integer,jsonb,jsonb,integer,integer) from public,anon,authenticated;

create function public.vk_fireworks_match_join(p_request_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_match_identity();t timestamptz;member vk_private.fireworks_match_players;m vk_private.fireworks_matches;mid uuid;last_end timestamptz;member_count integer;got_candidate boolean;
begin
 if p_request_id is null then return jsonb_build_object('status','invalid');end if;
 -- A matchmaking-only transaction lock prevents >8 seats or two starts.
 -- It never serializes checkpoint/finish traffic from unrelated matches.
 perform pg_advisory_xact_lock(125881719,1);
 t:=clock_timestamp();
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

create function public.vk_fireworks_match_status(p_match_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_match_identity();t timestamptz:=clock_timestamp();
begin
 if not exists(select 1 from vk_private.fireworks_match_players where match_id=p_match_id and user_id=p.user_id) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_match_refresh(p.user_id,t);
 return vk_private.fireworks_match_payload(p.user_id,p_match_id,clock_timestamp());
end $$;

create function public.vk_fireworks_match_checkpoint(p_match_id uuid,p_token uuid,p_round integer,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_match_players;m vk_private.fireworks_matches;
 cuts integer[]:=array[15000,29000,43000,57000]; lower_ms integer;upper_ms integer;break_at timestamptz;v integer;result text;
begin
 if p_round is null or p_round not between 0 and 3 or p_token is null then return jsonb_build_object('status','invalid');end if;
 if not exists(select 1 from vk_private.fireworks_match_players where match_id=p_match_id and user_id=p.user_id and member_token=p_token) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_match_players where match_id=p_match_id and user_id=p.user_id for update;
 select * into m from vk_private.fireworks_matches where id=p_match_id;
 t:=clock_timestamp();upper_ms:=cuts[p_round+1];lower_ms:=case when p_round=0 then 0 else cuts[p_round] end;
 if member.submitted_round>=p_round and p_events=(select coalesce(jsonb_agg(e.value order by e.ordinality),'[]'::jsonb)
   from jsonb_array_elements(member.events) with ordinality e(value,ordinality) where (e.value->>'t')::numeric<=upper_ms)
 then result:='already_submitted';
 elsif member.state<>'joined' or member.submitted_round>=p_round or m.starts_at is null then result:='closed';
 else
  break_at:=m.starts_at+(upper_ms+p_round*4000)*interval '1 millisecond';
  if t<break_at then result:='too_early';
  elsif t>break_at+interval '5 seconds' then result:='closed';
  else
   v:=vk_private.fireworks_match_replay(m.seed,member.events,p_events,lower_ms,upper_ms);
   if v is null then result:='invalid';
   else
    update vk_private.fireworks_match_players set submitted_round=p_round,events=p_events,score=v
     where match_id=p_match_id and user_id=p.user_id;
    result:='accepted';
   end if;
  end if;
 end if;
 return vk_private.fireworks_match_payload(p.user_id,p_match_id,t)||jsonb_build_object('checkpointStatus',result);
end $$;

create function public.vk_fireworks_match_finish(p_match_id uuid,p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_match_players;m vk_private.fireworks_matches;
 v integer;result jsonb;payload jsonb;
begin
 if p_token is null or not exists(select 1 from vk_private.fireworks_match_players where match_id=p_match_id and user_id=p.user_id and member_token=p_token) then
  return jsonb_build_object('status','invalid');
 end if;
 perform vk_private.fireworks_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_match_players where match_id=p_match_id and user_id=p.user_id for update;
 select * into m from vk_private.fireworks_matches where id=p_match_id;
 t:=clock_timestamp();
 if member.state='finished' then
  -- Existing ledger is the canonical idempotent receipt. Ignore any
  -- replacement client replay on a duplicate finish.
  if member.run_token is null then result:=jsonb_build_object('status','expired');
  else result:=vk_private.fireworks_complete_internal(member.run_token,member.events);end if;
 elsif member.state='expired' then result:=jsonb_build_object('status','expired');
 elsif member.state='left' then result:=jsonb_build_object('status','aborted');
 elsif member.state<>'joined' or m.starts_at is null then result:=jsonb_build_object('status','invalid');
 elsif t<m.starts_at+interval '91 seconds' then
  result:=jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from m.starts_at+interval '91 seconds'-t))::integer);
 else
  v:=vk_private.fireworks_match_replay(m.seed,member.events,p_events,57000,75000);
  if v is null or member.run_token is null then result:=jsonb_build_object('status','invalid');
  else
   result:=vk_private.fireworks_complete_internal(member.run_token,p_events);
   if result->>'status' in ('completed','already_completed') then
    if (result->>'score')::integer<>v then raise exception 'Replay receipt mismatch' using errcode='55000';end if;
    update vk_private.fireworks_match_players set state='finished',terminal_at=t,submitted_round=4,events=p_events,score=v
     where match_id=p_match_id and user_id=p.user_id;
   end if;
  end if;
 end if;
 payload:=vk_private.fireworks_match_payload(p.user_id,p_match_id,t);
 -- Keep every original reward field and add verified private-match standings.
 return result||jsonb_build_object('match',payload,'standings',coalesce(payload->'players','[]'::jsonb));
end $$;

create function public.vk_fireworks_match_leave(p_match_id uuid,p_token uuid default null) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_match_identity();t timestamptz:=clock_timestamp();member vk_private.fireworks_match_players;m vk_private.fireworks_matches;
begin
 if not exists(select 1 from vk_private.fireworks_match_players where match_id=p_match_id and user_id=p.user_id
  and (p_token is null or member_token=p_token)) then return jsonb_build_object('status','invalid');end if;
 perform vk_private.fireworks_match_refresh(p.user_id,t);
 select * into member from vk_private.fireworks_match_players where match_id=p_match_id and user_id=p.user_id for update;
 if member.state='joined' then
  if member.run_token is not null then perform vk_private.fireworks_abort_internal(member.run_token);end if;
  update vk_private.fireworks_match_players set state='left',terminal_at=clock_timestamp()
   where match_id=p_match_id and user_id=p.user_id;
  select * into m from vk_private.fireworks_matches where id=p_match_id for update;
  -- If the second player explicitly leaves BEFORE the shared start, put the
  -- sole remaining guest back in the original waiting window. Do not start
  -- a one-player multiplayer show or reset their streak.
  if m.starts_at is not null and clock_timestamp()<m.starts_at and
    (select count(*) from vk_private.fireworks_match_players where match_id=p_match_id and state='joined')<2 then
    update vk_private.fireworks_matches set starts_at=null where id=p_match_id;
  end if;
 end if;
 return vk_private.fireworks_match_payload(p.user_id,p_match_id,clock_timestamp());
end $$;

-- Solo wrappers: preserve original signature, result and reward semantics.
-- A player cannot open simultaneous solo/match runs or use a hidden match
-- reward token to skip the longer synchronized wall clock/checkpoint checks.
create function public.vk_fireworks_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();member vk_private.fireworks_match_players;
begin
 member:=vk_private.fireworks_match_refresh(p.user_id,clock_timestamp());
 if member.match_id is not null and member.state='joined' then
  return jsonb_build_object('status','active_multiplayer','match',vk_private.fireworks_match_payload(p.user_id,member.match_id,clock_timestamp()));
 end if;
 return vk_private.fireworks_solo_start_internal();
end $$;
create function public.vk_fireworks_complete(p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin
 if exists(select 1 from vk_private.fireworks_match_players where user_id=p.user_id and run_token=p_token) then
  return jsonb_build_object('status','invalid','profile',vk_private.payload(p));
 end if;
 return vk_private.fireworks_complete_internal(p_token,p_events);
end $$;
create function public.vk_fireworks_abort(p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin
 if exists(select 1 from vk_private.fireworks_match_players where user_id=p.user_id and run_token=p_token) then
  return jsonb_build_object('status','invalid');
 end if;
 return vk_private.fireworks_abort_internal(p_token);
end $$;
create function public.vk_fireworks_progress() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin
 perform vk_private.fireworks_match_refresh(p.user_id,clock_timestamp());
 return vk_private.fireworks_progress_internal();
end $$;
revoke all on function public.vk_fireworks_match_join(uuid),public.vk_fireworks_match_status(uuid),
 public.vk_fireworks_match_checkpoint(uuid,uuid,integer,jsonb),public.vk_fireworks_match_finish(uuid,uuid,jsonb),
 public.vk_fireworks_match_leave(uuid,uuid),public.vk_fireworks_start(),public.vk_fireworks_complete(uuid,jsonb),
 public.vk_fireworks_abort(uuid),public.vk_fireworks_progress() from public,anon,authenticated;
grant execute on function public.vk_fireworks_match_join(uuid),public.vk_fireworks_match_status(uuid),
 public.vk_fireworks_match_checkpoint(uuid,uuid,integer,jsonb),public.vk_fireworks_match_finish(uuid,uuid,jsonb),
 public.vk_fireworks_match_leave(uuid,uuid),public.vk_fireworks_start(),public.vk_fireworks_complete(uuid,jsonb),
 public.vk_fireworks_abort(uuid),public.vk_fireworks_progress() to authenticated;
notify pgrst, 'reload schema';
commit;
