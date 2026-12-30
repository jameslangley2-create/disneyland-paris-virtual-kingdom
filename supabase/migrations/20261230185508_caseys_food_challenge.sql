-- Casey's Corner: an immediate consumable, not an inventory/reward item.
create table vk_private.caseys_food_receipts (
 user_id uuid not null references auth.users(id) on delete cascade,
 request_id uuid not null,
 item_id text not null check(item_id='caseys-classic-hot-dog'),
 cost integer not null check(cost=100),
 purchased_at timestamptz not null default clock_timestamp(),
 primary key(user_id,request_id)
);
alter table vk_private.caseys_food_receipts enable row level security;
revoke all on vk_private.caseys_food_receipts from public,anon,authenticated;
create function public.vk_caseys_buy_food(p_request_id uuid,p_item_id text) returns jsonb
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
  elsif p.coins<100 then result:='insufficient';
  else
   insert into vk_private.caseys_food_receipts(user_id,request_id,item_id,cost) values(u,p_request_id,'caseys-classic-hot-dog',100);
   update vk_private.profiles set coins=coins-100,version=version+1 where user_id=u returning * into p;
   result:='purchased';
  end if;
 end if;
 return jsonb_build_object('status',result,'itemId','caseys-classic-hot-dog','cost',100,'profile',vk_private.payload(p));
end $$;
revoke all on function public.vk_caseys_buy_food(uuid,text) from public,anon,authenticated;
grant execute on function public.vk_caseys_buy_food(uuid,text) to authenticated;

-- Paid timed challenge: one debit per run; a replay must prove five timed hits.
create table vk_private.caseys_challenge_runs (
 token uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 seed integer not null check(seed between 1 and 2147483646), started_at timestamptz not null,
 expires_at timestamptz not null, status text not null default 'active' check(status in ('active','completed','failed','expired','aborted')),
 ended_at timestamptz, pin_awarded boolean not null default false
);
create unique index caseys_challenge_single_active on vk_private.caseys_challenge_runs(user_id) where status='active';
create index caseys_challenge_progress_idx on vk_private.caseys_challenge_runs(user_id,status);
create table vk_private.caseys_challenge_requests (
 user_id uuid not null references auth.users(id) on delete cascade, request_id uuid not null,
 token uuid not null references vk_private.caseys_challenge_runs(token) on delete cascade,
 primary key(user_id,request_id)
);
alter table vk_private.caseys_challenge_runs enable row level security;
alter table vk_private.caseys_challenge_requests enable row level security;
revoke all on vk_private.caseys_challenge_runs,vk_private.caseys_challenge_requests from public,anon,authenticated;
create function vk_private.caseys_challenge_identity() returns vk_private.profiles language plpgsql set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();p vk_private.profiles;
begin
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null or not coalesce(p.avatar->>'starter' in ('park','explorer','classic'),false) then raise exception 'Create your park character first' using errcode='42501';end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501';end if;
 return p;
end $$;
create function vk_private.caseys_challenge_progress_payload(p vk_private.profiles) returns jsonb language sql stable set search_path=pg_catalog as $$
 select jsonb_build_object('completed',least(15,(select count(*) from vk_private.caseys_challenge_runs where user_id=p.user_id and status='completed')),'pinOwned','caseys-challenge-pin'=any(p.pins))
$$;
create function vk_private.caseys_challenge_start_payload(p vk_private.profiles,r vk_private.caseys_challenge_runs,s text,t timestamptz) returns jsonb language sql stable set search_path=pg_catalog as $$
 select jsonb_build_object('status',s,'profile',vk_private.payload(p),'progress',vk_private.caseys_challenge_progress_payload(p),'token',r.token,'seed',r.seed,'startedAt',r.started_at,'expiresAt',r.expires_at,'serverNow',t)
$$;
create function public.vk_caseys_challenge_progress() returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.caseys_challenge_identity();begin return vk_private.caseys_challenge_progress_payload(p);end $$;
create function public.vk_caseys_challenge_start(p_request_id uuid) returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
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
 if p.coins<100 then return vk_private.caseys_challenge_start_payload(p,r,'insufficient',t);end if;
 insert into vk_private.caseys_challenge_runs(user_id,seed,started_at,expires_at) values(p.user_id,1+vk_private.pirates_random_below(1000000),t,t+interval '120 seconds') returning * into r;
 insert into vk_private.caseys_challenge_requests values(p.user_id,p_request_id,r.token);
 update vk_private.profiles set coins=coins-100,version=version+1 where user_id=p.user_id returning * into p;
 return vk_private.caseys_challenge_start_payload(p,r,'started',t);
end $$;
create function vk_private.caseys_challenge_finish_payload(p vk_private.profiles,r vk_private.caseys_challenge_runs,s text) returns jsonb language sql stable set search_path=pg_catalog as $$
 select jsonb_build_object('status',s,'successful',coalesce(r.status='completed',false),'progress',vk_private.caseys_challenge_progress_payload(p),'pinAwarded',coalesce(r.pin_awarded,false),'profile',vk_private.payload(p))
$$;
create function public.vk_caseys_challenge_finish(p_token uuid,p_bites jsonb) returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.caseys_challenge_identity();r vk_private.caseys_challenge_runs;t timestamptz:=clock_timestamp();e jsonb;i integer:=0;perfect integer:=0;strikes integer:=0;round_start integer:=0;hit integer;last_hit integer:=0;half integer;phase integer;marker integer;center integer;award boolean:=false;outcome text;
begin
 select * into r from vk_private.caseys_challenge_runs where token=p_token and user_id=p.user_id;
 if not found then return vk_private.caseys_challenge_finish_payload(p,r,'invalid');end if;
 if r.status<>'active' then return vk_private.caseys_challenge_finish_payload(p,r,case when r.status in ('completed','failed') then 'already_completed' else r.status end);end if;
 if r.expires_at<=t then update vk_private.caseys_challenge_runs set status='expired',ended_at=t where token=r.token returning * into r;return vk_private.caseys_challenge_finish_payload(p,r,'expired');end if;
 if p_bites is null or jsonb_typeof(p_bites)<>'array' then return vk_private.caseys_challenge_finish_payload(p,r,'invalid');end if;
 if jsonb_array_length(p_bites)<3 or jsonb_array_length(p_bites)>7 then return vk_private.caseys_challenge_finish_payload(p,r,'invalid');end if;
 for e in select value from jsonb_array_elements(p_bites) loop
  if perfect=5 or strikes=3 or jsonb_typeof(e)<>'object' or jsonb_typeof(e->'t') is distinct from 'number' or coalesce(e->>'t','') !~ '^[0-9]{1,6}$' then return vk_private.caseys_challenge_finish_payload(p,r,'invalid');end if;
  hit:=(e->>'t')::integer;
  if hit<round_start or hit>120000 then return vk_private.caseys_challenge_finish_payload(p,r,'invalid');end if;
  half:=1100-65*perfect;
  phase:=(hit-round_start+((r.seed%401+137*i)%401))%(2*half);
  marker:=least(phase,2*half-phase)*1000/half;
  center:=430+((r.seed%141+53*i)%141);
  if abs(marker-center)<=105 then perfect:=perfect+1;else strikes:=strikes+1;end if;
  last_hit:=hit;round_start:=hit+650;i:=i+1;
 end loop;
 if perfect<>5 and strikes<>3 then return vk_private.caseys_challenge_finish_payload(p,r,'invalid');end if;
 if extract(epoch from (t-r.started_at))*1000<last_hit-250 or (perfect=5 and extract(epoch from (t-r.started_at))*1000<2600) then return vk_private.caseys_challenge_finish_payload(p,r,'too_early');end if;
 outcome:=case when perfect=5 then 'completed' else 'failed' end;
 if outcome='completed' and not ('caseys-challenge-pin'=any(p.pins)) and (select count(*) from vk_private.caseys_challenge_runs where user_id=p.user_id and status='completed')>=14 then
  p.pins:=array_append(p.pins,'caseys-challenge-pin');
  if not ('caseys-challenge-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'caseys-challenge-pin');end if;
  if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,'caseys-challenge-pin');p.active_pin:=coalesce(p.active_pin,'caseys-challenge-pin');end if;
  update vk_private.profiles set pins=p.pins,owned_items=p.owned_items,displayed_pins=p.displayed_pins,active_pin=p.active_pin,version=version+1 where user_id=p.user_id returning * into p;
  award:=true;
 end if;
 update vk_private.caseys_challenge_runs set status=outcome,ended_at=t,pin_awarded=award where token=r.token returning * into r;
 return vk_private.caseys_challenge_finish_payload(p,r,outcome);
end $$;
create function public.vk_caseys_challenge_abort(p_token uuid) returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.caseys_challenge_identity();r vk_private.caseys_challenge_runs;t timestamptz:=clock_timestamp();
begin
 select * into r from vk_private.caseys_challenge_runs where token=p_token and user_id=p.user_id;
 if not found then return vk_private.caseys_challenge_finish_payload(p,r,'invalid');end if;
 if r.status='active' then update vk_private.caseys_challenge_runs set status=case when expires_at<=t then 'expired' else 'aborted' end,ended_at=t where token=r.token returning * into r;end if;
 return vk_private.caseys_challenge_finish_payload(p,r,case when r.status in ('completed','failed') then 'already_completed' else r.status end);
end $$;
revoke all on function vk_private.caseys_challenge_identity(),vk_private.caseys_challenge_progress_payload(vk_private.profiles),vk_private.caseys_challenge_start_payload(vk_private.profiles,vk_private.caseys_challenge_runs,text,timestamptz),vk_private.caseys_challenge_finish_payload(vk_private.profiles,vk_private.caseys_challenge_runs,text) from public,anon,authenticated;
revoke all on function public.vk_caseys_challenge_progress(),public.vk_caseys_challenge_start(uuid),public.vk_caseys_challenge_finish(uuid,jsonb),public.vk_caseys_challenge_abort(uuid) from public,anon,authenticated;
grant execute on function public.vk_caseys_challenge_progress(),public.vk_caseys_challenge_start(uuid),public.vk_caseys_challenge_finish(uuid,jsonb),public.vk_caseys_challenge_abort(uuid) to authenticated;
