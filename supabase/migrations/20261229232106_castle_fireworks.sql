-- Castle Fireworks timed challenge. Rewards and ranks use server-recomputed
-- deterministic targets and validated input logs, never a client score/price.
begin;
alter table vk_private.online_settings add column fireworks_enabled boolean not null default false;
-- The nearby boutique sells its own seasonal pin, never the game reward.
insert into vk_private.pin_catalog(id,price) values ('castle-holiday-pin',125);
create table vk_private.fireworks_runs(
 token uuid primary key default gen_random_uuid(),
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 seed integer not null check(seed between 1 and 2147483646),
 started_at timestamptz not null,
 expires_at timestamptz not null,
 ended_at timestamptz,
 status text not null default 'active' check(status in ('active','completed','aborted','expired')),
 score integer check(score between 0 and 36000),
 tier text check(tier in ('complete','bronze','silver','gold')),
 coins_awarded integer check(coins_awarded in (25,50,75,100)),
 first_pin_awarded boolean,
 check(expires_at=started_at+interval '12 minutes'),
 check((status='active' and ended_at is null) or (status<>'active' and ended_at is not null and ended_at>=started_at)),
 check((status='completed' and score is not null and tier is not null and coins_awarded is not null and first_pin_awarded is not null)
 or (status<>'completed' and score is null and tier is null and coins_awarded is null and first_pin_awarded is null))
);
create unique index vk_fireworks_one_active on vk_private.fireworks_runs(user_id) where status='active';
create index vk_fireworks_user_recent on vk_private.fireworks_runs(user_id,started_at desc);
create table vk_private.fireworks_best(
 user_id uuid primary key references vk_private.profiles(user_id) on delete cascade,
 public_id uuid unique not null default gen_random_uuid(),
 score integer not null check(score between 0 and 36000),
 tier text not null check(tier in ('complete','bronze','silver','gold')),
 completed_at timestamptz not null
);
create index vk_fireworks_rank on vk_private.fireworks_best(score desc,completed_at,public_id);
alter table vk_private.fireworks_runs enable row level security;
alter table vk_private.fireworks_best enable row level security;
revoke all on vk_private.fireworks_runs,vk_private.fireworks_best from public,anon,authenticated;

-- Lock order matches other profile economy RPCs. A feature-disable operation
-- or suspension cannot race past an outstanding account reward transaction.
create function vk_private.fireworks_identity() returns vk_private.profiles
language plpgsql set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();p vk_private.profiles;
begin
 perform 1 from vk_private.online_settings where id and fireworks_enabled for share;
 if not found then raise exception 'Fireworks unavailable' using errcode='42501';end if;
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null or not coalesce(p.avatar->>'starter' in ('park','explorer','classic'),false)
 then raise exception 'Create your park character first' using errcode='42501';end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501';end if;
 return p;
end; $$;
-- Integer-only Park-Miller draws: JS uses safe exact products below 2^53,
-- SQL uses bigint. Every shell consumes exactly four draws, including the
-- two client visual-position draws. Ids start at zero; five stage windows.
create function vk_private.fireworks_score(p_seed integer,p_events jsonb) returns integer
language plpgsql immutable set search_path=pg_catalog as $$
declare s bigint:=p_seed; targets integer[]:='{}';types integer[]:='{}';seen integer[]:='{}';
 i integer; e jsonb; id integer; t integer; chosen integer; previous integer:=-1;
 id_num numeric;t_num numeric;type_num numeric; err integer; lead_ms integer; score integer:=0;
begin
 if p_seed is null or p_seed not between 1 and 2147483646 or p_events is null or jsonb_typeof(p_events)<>'array'
  or octet_length(p_events::text)>8192 then return null;end if;
 if jsonb_array_length(p_events)>36 then return null;end if;
 for i in 0..35 loop
  s:=(s*48271)%2147483647;targets:=array_append(targets,2000+i*2000+(s%601)::integer-300);
  s:=(s*48271)%2147483647;types:=array_append(types,(s%5)::integer);
  s:=(s*48271)%2147483647;s:=(s*48271)%2147483647;
 end loop;
 for e in select value from jsonb_array_elements(p_events) loop
  if jsonb_typeof(e)<>'object' or coalesce(jsonb_typeof(e->'id'),'')<>'number'
    or coalesce(jsonb_typeof(e->'t'),'')<>'number' or coalesce(jsonb_typeof(e->'type'),'')<>'number'
    or e- 'id'-'t'-'type' <> '{}'::jsonb then return null;end if;
  id_num:=(e->>'id')::numeric;t_num:=(e->>'t')::numeric;type_num:=(e->>'type')::numeric;
  if id_num not between 0 and 35 or t_num not between 0 and 75000 or type_num not between 0 and 4
    or id_num<>trunc(id_num) or t_num<>trunc(t_num) or type_num<>trunc(type_num) then return null;end if;
  id:=id_num::integer;t:=t_num::integer;chosen:=type_num::integer;
  if t<previous or id=any(seen) then return null;end if;
  previous:=t;seen:=array_append(seen,id);
  lead_ms:=(array[1550,1850,2250,2550,2950])[least(id/7,4)+1];
  if t<greatest(0,targets[id+1]-lead_ms) or t>targets[id+1]+700 then return null;end if;
  err:=abs(t-targets[id+1]);
  if chosen=types[id+1] then
   score:=score+case when err<=100 then 1000 when err<=250 then 800 when err<=450 then 500 when err<=700 then 200 else 0 end;
  end if;
 end loop;
 return score;
end; $$;
create function vk_private.fireworks_tier(score integer) returns text
language sql immutable set search_path=pg_catalog as $$
 select case when score>=27000 then 'gold' when score>=19000 then 'silver' when score>=11000 then 'bronze' else 'complete' end
$$;
create function vk_private.fireworks_leaderboard(u uuid) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select coalesce(jsonb_agg(to_jsonb(q) order by q.rank),'[]'::jsonb)
 from (
  select row_number() over(order by b.score desc,b.completed_at,b.public_id) as rank,b.public_id as id,
   vk_private.social_nickname(p.avatar) as nickname,b.score,b.tier,b.completed_at as "completedAt"
  from vk_private.fireworks_best b join vk_private.profiles p using(user_id)
  where p.suspended_at is null and p.avatar is not null and not vk_private.social_blocked(u,b.user_id)
  order by b.score desc,b.completed_at,b.public_id limit 20
 ) q
$$;
revoke all on function vk_private.fireworks_identity(),vk_private.fireworks_score(integer,jsonb),
 vk_private.fireworks_tier(integer),vk_private.fireworks_leaderboard(uuid) from public,anon,authenticated;

create function public.vk_fireworks_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;
 last_end timestamptz;result text;
begin
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 select * into r from vk_private.fireworks_runs where user_id=p.user_id and status='active';
 if found then result:='active';
 else
  select max(ended_at) into last_end from vk_private.fireworks_runs where user_id=p.user_id;
  if last_end>t-interval '15 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',
   ceil(extract(epoch from last_end+interval '15 seconds'-t))::integer,'durationMs',75000);end if;
  insert into vk_private.fireworks_runs(user_id,seed,started_at,expires_at)
   values(p.user_id,1+floor(random()*2147483646)::integer,t,t+interval '12 minutes') returning * into r;
  result:='started';
  delete from vk_private.fireworks_runs where user_id=p.user_id and status<>'active' and
   (ended_at<t-interval '30 days' or token in (select token from vk_private.fireworks_runs where user_id=p.user_id and status<>'active'
      order by started_at desc,token offset 199));
 end if;
 return jsonb_build_object('status',result,'token',r.token,'seed',r.seed,'startedAt',r.started_at,'expiresAt',r.expires_at,'durationMs',75000,'serverNow',t);
end; $$;

create function public.vk_fireworks_complete(p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;
 result text;v_score integer;v_tier text;award integer;first_pin boolean;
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
  update vk_private.fireworks_runs set status='completed',ended_at=t,score=v_score,tier=v_tier,coins_awarded=award,first_pin_awarded=first_pin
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
   'coinsAwarded',r.coins_awarded,'firstPinAwarded',r.first_pin_awarded,'leaderboard',vk_private.fireworks_leaderboard(p.user_id));
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end; $$;
create function public.vk_fireworks_abort(p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;result text;
begin
 select * into r from vk_private.fireworks_runs where token=p_token and user_id=p.user_id;
 if not found then result:='invalid';
 elsif r.status='completed' then result:='already_completed';
 elsif r.status='aborted' then result:='aborted';
 elsif r.status='expired' then result:='expired';
 elsif t>=r.expires_at then
  update vk_private.fireworks_runs set status='expired',ended_at=expires_at where token=r.token;result:='expired';
 else update vk_private.fireworks_runs set status='aborted',ended_at=t where token=r.token;result:='aborted';
 end if;
 return jsonb_build_object('status',result);
end; $$;
create function public.vk_fireworks_leaderboard() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin return vk_private.fireworks_leaderboard(p.user_id);end; $$;
revoke execute on function public.vk_fireworks_start(),public.vk_fireworks_complete(uuid,jsonb),
 public.vk_fireworks_abort(uuid),public.vk_fireworks_leaderboard() from public,anon,authenticated;
grant execute on function public.vk_fireworks_start(),public.vk_fireworks_complete(uuid,jsonb),
 public.vk_fireworks_abort(uuid),public.vk_fireworks_leaderboard() to authenticated;
commit;
