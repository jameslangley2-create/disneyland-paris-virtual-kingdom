-- Deterministic Jungle Cruise safari. No client score, coins or reward fields.
begin;
create table vk_private.jungle_runs(
 token uuid primary key default gen_random_uuid(),
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 seed integer not null check(seed between 1 and 2147483646),
 started_at timestamptz not null, expires_at timestamptz not null,
 ended_at timestamptz, status text not null default 'active' check(status in ('active','completed','aborted','expired')),
 score integer check(score between 0 and 45000), coins_awarded integer check(coins_awarded in (0,25,50,75,100)), first_pin_awarded boolean,
 check((status='active')=(ended_at is null)),
 check((status='completed')=(score is not null and coins_awarded is not null and first_pin_awarded is not null))
);
create unique index jungle_one_active on vk_private.jungle_runs(user_id) where status='active';
create index jungle_user_recent on vk_private.jungle_runs(user_id,ended_at desc);
create table vk_private.jungle_best(
 user_id uuid primary key references vk_private.profiles(user_id) on delete cascade,
 score integer not null check(score between 1 and 45000),
 completed_at timestamptz not null
);
create index jungle_rank on vk_private.jungle_best(score desc,completed_at,user_id);
alter table vk_private.jungle_runs enable row level security;
alter table vk_private.jungle_best enable row level security;
revoke all on vk_private.jungle_runs,vk_private.jungle_best from public,anon,authenticated;

create function vk_private.jungle_score(p_seed integer,p_events jsonb) returns integer
language plpgsql immutable set search_path=pg_catalog as $$
declare s bigint:=p_seed; ts int[]:='{}'; xs int[]:='{}'; ys int[]:='{}'; rt int[]:='{}'; rl int[]:='{}'; pt int[]:='{}'; pl int[]:='{}';
 seen int[]:='{}'; hits int[]:='{}'; picked int[]:='{}'; i int; j int; stage int; rnd int; base_time int; side int; e jsonb; et int; x int; y int; l int; lane int:=2; row_id int:=1; row_y int:=635;
 last_move int:=-1000;last_row int:=-1000;last_photo int:=-1000;prev int:=-1;film int:=21;fuel int:=1800;tick int:=0;
 score int:=0;pts int;best int;best_id int;delta int;dist int;n numeric;event_count int;ev int;final_tick bool;
begin
 if p_seed is null or p_seed not between 1 and 2147483646 or p_events is null or jsonb_typeof(p_events)<>'array' or octet_length(p_events::text)>65536 then return null;end if;
 event_count:=jsonb_array_length(p_events);if event_count>500 then return null;end if;
 for stage in 0..14 loop
  rnd:=stage/5;base_time:=stage*14000;
  for i in 0..2 loop
   s:=s*48271%2147483647;ts:=array_append(ts,base_time+2600+i*4200+(s%501)::int-250);
   s:=s*48271%2147483647;side:=(s%2)::int;
   s:=s*48271%2147483647;xs:=array_append(xs,case when side=1 then 536 else 117 end+(s%67)::int);
   s:=s*48271%2147483647;ys:=array_append(ys,225+(s%290)::int);
   s:=s*48271%2147483647;
  end loop;
  for i in 0..rnd loop
   s:=s*48271%2147483647;rt:=array_append(rt,base_time+(array[2100,7900,12800])[i+1]+(s%301)::int-150);
   s:=s*48271%2147483647;rl:=array_append(rl,(s%5)::int);
  end loop;
  for i in 0..1 loop
   s:=s*48271%2147483647;pt:=array_append(pt,base_time+(array[5000,10800])[i+1]+(s%301)::int-150);
   s:=s*48271%2147483647;pl:=array_append(pl,(s%5)::int);
  end loop;
 end loop;
 -- Append a final checkpoint, then replay exactly 100ms steps. Moves are
 -- applied after all steps at or before their timestamp, matching JS.
 for ev in 0..event_count loop
  final_tick:=ev=event_count;
  if final_tick then et:=210000;else
   e:=p_events->ev;
   if jsonb_typeof(e)<>'object' or coalesce(jsonb_typeof(e->'t'),'')<>'number' or coalesce(jsonb_typeof(e->'kind'),'')<>'string' then return null;end if;
   n:=(e->>'t')::numeric;if n<>trunc(n) or n not between 0 and 210000 then return null;end if;et:=n::int;
   if et<prev then return null;end if;prev:=et;
  end if;
  while tick+100<=et loop
   tick:=tick+100;fuel:=fuel-case when row_id=0 then 2 else 1 end;
   for j in 1..30 loop
    if not (j=any(hits)) and rl[j]=lane and abs((655-row_y)*1000-(rt[j]-tick)*105)<=29000 then hits:=array_append(hits,j);fuel:=fuel-324;end if;
   end loop;
   for j in 1..30 loop
    if not (j=any(picked)) and pl[j]=lane and abs((655-row_y)*1000-(pt[j]-tick)*105)<=35000 then
     picked:=array_append(picked,j);if j%2=0 then film:=least(21,film+4);else fuel:=least(1800,fuel+360);end if;
    end if;
   end loop;
   if fuel<=0 then return null;end if;
  end loop;
  if final_tick then exit;end if;
  if e->>'kind'='steer' then
   if e-'kind'-'t'-'lane'<>'{}'::jsonb or coalesce(jsonb_typeof(e->'lane'),'')<>'number' then return null;end if;
   n:=(e->>'lane')::numeric;if n<>trunc(n) or n not between 0 and 4 then return null;end if;l:=n::int;
   if abs(l-lane)<>1 or et-last_move<220 then return null;end if;lane:=l;last_move:=et;
  elsif e->>'kind'='row' then
   if e-'kind'-'t'-'row'<>'{}'::jsonb or coalesce(jsonb_typeof(e->'row'),'')<>'number' then return null;end if;
   n:=(e->>'row')::numeric;if n<>trunc(n) or n not between 0 and 2 then return null;end if;l:=n::int;
   if abs(l-row_id)<>1 or et-last_row<260 then return null;end if;row_id:=l;row_y:=(array[550,635,710])[row_id+1];last_row:=et;
  elsif e->>'kind'='photo' then
   if e-'kind'-'t'-'x'-'y'<>'{}'::jsonb or coalesce(jsonb_typeof(e->'x'),'')<>'number' or coalesce(jsonb_typeof(e->'y'),'')<>'number' then return null;end if;
   n:=(e->>'x')::numeric;if n<>trunc(n) or n not between 0 and 720 then return null;end if;x:=n::int;
   n:=(e->>'y')::numeric;if n<>trunc(n) or n not between 0 and 760 then return null;end if;y:=n::int;
   if film=0 or et-last_photo<400 then return null;end if;film:=film-1;last_photo:=et;best:=0;best_id:=0;
   for j in 1..45 loop
    if j=any(seen) then continue;end if;delta:=abs(et-ts[j]);dist:=(x-xs[j])*(x-xs[j])+(y-ys[j])*(y-ys[j]);
    rnd:=(j-1)/15;pts:=case when delta<=650-130*rnd and dist<=(28-4*rnd)*(28-4*rnd) then 1000 when delta<=1200-130*rnd and dist<=(54-5*rnd)*(54-5*rnd) then 750 when delta<=1550-150*rnd and dist<=(78-6*rnd)*(78-6*rnd) then 450 else 0 end;
    if pts>best then best:=pts;best_id:=j;end if;
   end loop;
   if best>0 then score:=score+best;seen:=array_append(seen,best_id);end if;
  else return null;end if;
 end loop;
 return score;
end $$;
revoke all on function vk_private.jungle_score(integer,jsonb) from public,anon,authenticated;

create function public.vk_jungle_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_runs;last_end timestamptz;st text;
begin
 update vk_private.jungle_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 select * into r from vk_private.jungle_runs where user_id=p.user_id and status='active';
 if found then st:='active';else
  select max(ended_at) into last_end from vk_private.jungle_runs where user_id=p.user_id;
  if last_end>t-interval '10 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',ceil(extract(epoch from last_end+interval '10 seconds'-t))::integer);end if;
  insert into vk_private.jungle_runs(user_id,seed,started_at,expires_at) values(p.user_id,1+floor(random()*2147483646)::int,t,t+interval '12 minutes') returning * into r;
  st:='started';
  delete from vk_private.jungle_runs where user_id=p.user_id and status<>'active' and (ended_at<t-interval '30 days' or token in (select token from vk_private.jungle_runs where user_id=p.user_id and status<>'active' order by started_at desc,token offset 199));
 end if;
 return jsonb_build_object('status',st,'token',r.token,'seed',r.seed,'durationMs',210000);
end $$;
create function public.vk_jungle_complete(p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_runs;v_score int;award int;st text;first_pin boolean;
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
  update vk_private.jungle_runs set status='completed',ended_at=t,score=v_score,coins_awarded=award,first_pin_awarded=first_pin where token=r.token returning * into r;
  update vk_private.profiles set coins=coins+award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
  if v_score>0 then insert into vk_private.jungle_best(user_id,score,completed_at) values(p.user_id,v_score,t) on conflict(user_id) do update set score=excluded.score,completed_at=excluded.completed_at where jungle_best.score<excluded.score;end if;
  st:='completed';
 end if;
 if st in ('completed','already_completed') then return jsonb_build_object('status',st,'score',r.score,'coinsAwarded',r.coins_awarded,'firstPinAwarded',r.first_pin_awarded,'profile',vk_private.payload(p));end if;
 return jsonb_build_object('status',st);
end $$;
create function public.vk_jungle_abort(p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_runs;st text;
begin
 select * into r from vk_private.jungle_runs where token=p_token and user_id=p.user_id;
 if not found then st:='invalid';elsif r.status='completed' then st:='already_completed';elsif r.status<>'active' then st:=r.status;
 elsif t>=r.expires_at then update vk_private.jungle_runs set status='expired',ended_at=expires_at where token=r.token;st:='expired';
 else update vk_private.jungle_runs set status='aborted',ended_at=t where token=r.token;st:='aborted';end if;
 return jsonb_build_object('status',st);
end $$;
create function public.vk_jungle_leaderboard() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();
begin return (select coalesce(jsonb_agg(to_jsonb(q) order by q.rank),'[]'::jsonb) from (
 select row_number() over(order by b.score desc,b.completed_at,b.user_id) rank,vk_private.social_nickname(g.avatar) nickname,b.score
 from vk_private.jungle_best b join vk_private.profiles g using(user_id) where g.suspended_at is null and g.avatar is not null and not vk_private.social_blocked(p.user_id,b.user_id)
 order by b.score desc,b.completed_at,b.user_id limit 20) q);end $$;
revoke execute on function public.vk_jungle_start(),public.vk_jungle_complete(uuid,jsonb),public.vk_jungle_abort(uuid),public.vk_jungle_leaderboard() from public,anon,authenticated;
grant execute on function public.vk_jungle_start(),public.vk_jungle_complete(uuid,jsonb),public.vk_jungle_abort(uuid),public.vk_jungle_leaderboard() to authenticated;
commit;
