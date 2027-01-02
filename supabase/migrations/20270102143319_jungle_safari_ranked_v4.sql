-- Continuous Jungle Cruise V4, fresh private ranked protocol. V3 and older
-- receipts remain exact. Gate defaults OFF and can be toggled separately.
begin;
alter table vk_private.online_settings add column jungle_safari_ranked_v4_enabled boolean not null default false;
create table vk_private.jungle_safari_ranked_v4_runs(
 token uuid primary key default gen_random_uuid(),
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 started_at timestamptz not null, expires_at timestamptz not null, ended_at timestamptz,
 aspect double precision not null check(aspect between .35 and 2.5),
 status text not null default 'active' check(status in ('active','completed','expired','aborted')),
 score integer check(score between 0 and 40900),
 coins_awarded integer check(coins_awarded in (0,50,75,100)),
 elapsed_ticks integer check(elapsed_ticks between 1 and 16000),
 captured integer check(captured between 0 and 50),
 photos integer check(photos between 0 and 135),
 key_awarded boolean not null default false,
 first_pin_awarded boolean not null default false,
 check((status='active')=(ended_at is null))
);
create unique index jungle_safari_v4_one_active on vk_private.jungle_safari_ranked_v4_runs(user_id) where status='active';
create index jungle_safari_v4_history on vk_private.jungle_safari_ranked_v4_runs(user_id,ended_at desc);
alter table vk_private.jungle_safari_ranked_v4_runs enable row level security;
revoke all on vk_private.jungle_safari_ranked_v4_runs from public,anon,authenticated;

-- Reuse immutable V3 route and canonical camera projection (unchanged).
-- V4 allows additional circuits with alternating layouts; visible lifetimes
-- are full, 80%, then 62%. The client q may reduce only the server's cap.
create function vk_private.jungle_safari_v4_photo(aspect double precision,u double precision,lat double precision,s jsonb,a jsonb,round_no integer,
 age_ticks integer,x double precision,y double precision)
returns integer language plpgsql immutable set search_path=pg_catalog as $$
declare projection double precision[];phase double precision:=age_ticks*.05/((a->>'life')::float8*case when round_no=0 then 1 when round_no=1 then .80 else .62 end);
 dist double precision;timing double precision;quality double precision;rx double precision;coverage double precision;
begin
 if phase<.17 or phase>.91 or abs(x)>1 or abs(y)>1 then return null;end if;
 projection:=vk_private.jungle_safari_v3_projection(aspect,u,lat,s,a);
 if projection is null then return null;end if;
 dist:=sqrt(((x-projection[1])*aspect)^2+(y-projection[2])^2)/projection[3];if dist>.76 then return null;end if;
 timing:=case when phase<.28 then .65+(phase-.17)/.11*.35 when phase<=.58 then 1
    else greatest(.35,1-(phase-.58)/.33*.65) end;
 -- A small centered dead zone accommodates animated pose offset but does
 -- not widen the accepted aim envelope.
 rx:=projection[3]/aspect;
 coverage:=greatest(0,least(1,projection[1]+rx)-greatest(-1,projection[1]-rx))/(2*rx)
   *greatest(0,least(1,projection[2]+projection[3])-greatest(-1,projection[2]-projection[3]))/(2*projection[3]);
 if coverage<.30 then return null;end if;
 quality:=least(.78*(1-greatest(0,(dist-.14)/.86))+.22*timing,
   case when coverage<.76 then .73 when coverage<.90 then .86 else 1 end);
 return greatest(1,floor((a->>'value')::int*quality+.5)::int);
end $$;

-- Full server replay. Raw controls and bounded frame quality only; no score,
-- fuel, position, current circuit, collision, or client clock trusted.
-- Each step is exactly 50ms. Motion/impact, pickup, actor birth/age, photo,
-- fuel terminal or circuit seam follow the same order as V4 client.
create function vk_private.jungle_safari_v4_replay(aspect double precision,p_events jsonb,p_ticks integer)
returns jsonb language plpgsql immutable set search_path=pg_catalog as $$
declare m jsonb:=vk_private.jungle_safari_v3_manifest();events jsonb[];ev jsonb;cursor integer:=1;last_tick integer:=0;last_kind text;
 count_events integer;tick integer;et integer;k text;
 rd integer:=0;u double precision:=0;lat double precision:=0;fuel double precision:=90;film integer:=10;
 pace integer:=0;steer integer:=0;motion_pace integer;v double precision;drain double precision;
 candidate_u double precision;raw_lat double precision;candidate_lat double precision;
 stun integer:=0;recovery integer:=0;recover_dir integer:=0;bank_latch integer:=0;crossed integer;impact_rock integer;impact boolean;
 r jsonb;s jsonb;a jsonb;item jsonb;spawns jsonb;rocks jsonb;pickups jsonb:=m->'pickups';
 pos double precision[];rp double precision[];
 rock_hit boolean[];taken boolean[];born integer[];shot boolean[];
 target text;idx integer;j integer;points integer;quality_cap integer;score integer:=0;captured integer:=0;photos integer:=0;
 x double precision;y double precision;
 -- Diagnostic counters returned only by internal replay; not client evidence.
 rock_impacts integer:=0;bank_impacts integer:=0;stun_ticks integer:=0;recovery_ticks integer:=0;fuel_pickups integer:=0;film_pickups integer:=0;
begin
 if aspect is null or aspect not between .35 and 2.5 or p_ticks is null or p_ticks not between 1 and 16000 or p_events is null
  or jsonb_typeof(p_events)<>'array' then return null;end if;
 if jsonb_array_length(p_events)>5000 or octet_length(p_events::text)>750000 then return null;end if;
 select coalesce(array_agg(value order by ordinality),'{}') into events from jsonb_array_elements(p_events) with ordinality;
 count_events:=cardinality(events);
 foreach ev in array events loop
  if jsonb_typeof(ev)<>'object' or coalesce(jsonb_typeof(ev->'tick'),'')<>'number' or (ev->>'tick') !~ '^[0-9]{1,5}$' then return null;end if;
  et:=(ev->>'tick')::int;k:=ev->>'kind';
  if et<1 or et>p_ticks or et<last_tick or (et=last_tick and (last_kind<>'control' or k<>'photo')) then return null;end if;
  if k='control' then
   if (select count(*) from jsonb_object_keys(ev))<>4 or coalesce(jsonb_typeof(ev->'steer'),'')<>'number' or coalesce(jsonb_typeof(ev->'pace'),'')<>'number'
     or coalesce(ev->>'steer','') not in ('-1','0','1') or coalesce(ev->>'pace','') not in ('-1','0','1') then return null;end if;
  elsif k='photo' then
   if (select count(*) from jsonb_object_keys(ev))<>6 or not(ev?'id') or jsonb_typeof(ev->'id') not in ('string','null')
    or coalesce(jsonb_typeof(ev->'x'),'')<>'number' or coalesce(jsonb_typeof(ev->'y'),'')<>'number'
    or (ev->>'x')::numeric not between -1 and 1 or (ev->>'y')::numeric not between -1 and 1
    or coalesce(jsonb_typeof(ev->'q'),'')<>'number' or coalesce(ev->>'q','') !~ '^[0-9]{1,4}$' then return null;end if;
   quality_cap:=(ev->>'q')::int;
   if (ev->>'id' is null and quality_cap<>0) or (ev->>'id' is not null and quality_cap not between 1 and 1000) then return null;end if;
  else return null;end if;
  last_tick:=et;last_kind:=k;
 end loop;
 spawns:=m->'spawns'->(rd%2);rocks:=m->'rocks'->(rd%2);
 rock_hit:=array_fill(false,array[11]);taken:=array_fill(false,array[10]);born:=array_fill(0,array[10]);shot:=array_fill(false,array[10]);
 for tick in 1..p_ticks loop
  ev:=events[cursor];
  if ev is not null and (ev->>'tick')::int=tick and ev->>'kind'='control' then
   steer:=(ev->>'steer')::int;pace:=(ev->>'pace')::int;cursor:=cursor+1;ev:=events[cursor];
  end if;
  -- Releasing or changing outward steer unlatches the bank, even mid-stun.
  if bank_latch<>0 and steer<>-bank_latch then bank_latch:=0;end if;
  if stun>0 then
   stun:=stun-1;stun_ticks:=stun_ticks+1;
  else
   motion_pace:=case when pace=-1 and u<=.00001 then 0 else pace end;
   v:=case when motion_pace=-1 then -.009 when motion_pace=1 then .018 else .0118 end;
   drain:=case when motion_pace=-1 then .65 when motion_pace=1 then .95 else .50 end;
   candidate_u:=greatest(0,least(1.001,u+v*.05));
   raw_lat:=lat-steer*.05*3.4+case when recovery>0 then recover_dir*.05*4.5 else 0 end;
   candidate_lat:=greatest(-4.7,least(4.7,raw_lat));fuel:=greatest(0,fuel-drain*.05);
   crossed:=case when raw_lat>4.7 then 1 when raw_lat< -4.7 then -1 else 0 end;
   if crossed=0 then bank_latch:=0;end if;
   impact:=false;impact_rock:=0;
   -- Bank contact takes precedence, except on finite rock recovery ticks.
   if crossed<>0 and recovery=0 and bank_latch<>crossed then
    impact:=true;bank_latch:=crossed;bank_impacts:=bank_impacts+1;
   else
    pos:=vk_private.jungle_safari_v3_point(candidate_u,candidate_lat);
    for j in 1..11 loop
     r:=rocks->(j-1);
     if not rock_hit[j] and abs(candidate_u-(r->>'u')::float8)<.035 then
      rp:=vk_private.jungle_safari_v3_point((r->>'u')::float8,(r->>'lat')::float8);
      if (pos[1]-rp[1])^2+(pos[2]-rp[2])^2<((r->>'r')::float8+.72)^2 then impact_rock:=j;exit;end if;
     end if;
    end loop;
    if impact_rock<>0 then
     impact:=true;rock_hit[impact_rock]:=true;rock_impacts:=rock_impacts+1;r:=rocks->(impact_rock-1);
     recover_dir:=case when candidate_lat>=(r->>'lat')::float8 then 1 else -1 end;
     if abs(candidate_lat+recover_dir*2.7)>4.7 then recover_dir:=-recover_dir;end if;
     recovery:=12;
    end if;
   end if;
   if impact then
    fuel:=greatest(0,fuel-10);stun:=14;
    if impact_rock=0 then recovery:=0;recover_dir:=0;end if;
    -- Candidate position is deliberately discarded on the impact tick.
   else
    u:=candidate_u;lat:=candidate_lat;
    if recovery>0 then recovery:=recovery-1;recovery_ticks:=recovery_ticks+1;if recovery=0 then recover_dir:=0;end if;end if;
    -- Pickups are tested at the accepted candidate world position only.
    for j in 1..10 loop
     item:=pickups->(j-1);
     if not taken[j] and not (rd>=2 and item->>'kind'='fuel') and abs(u-(item->>'u')::float8)<.035 then
      rp:=vk_private.jungle_safari_v3_point((item->>'u')::float8,(item->>'lat')::float8);
      if (pos[1]-rp[1])^2+(pos[2]-rp[2])^2<1.25^2 then
       taken[j]:=true;
       if item->>'kind'='fuel' then fuel:=least(100,fuel+case when rd=0 then 12 else 6 end);fuel_pickups:=fuel_pickups+1;
       else film:=film+5;film_pickups:=film_pickups+1;end if;
      end if;
     end if;
    end loop;
   end if;
  end if;
  -- Natural actor age advances during finite stun, so stopping does not
  -- buy extra exposure time. A failed candidate never triggers a new actor.
  for j in 1..10 loop
   s:=spawns->(j-1);
   if born[j]=0 and u>=(s->>'u')::float8-.028 and u<=(s->>'u')::float8+.05 then born[j]:=tick;end if;
  end loop;
  if ev is not null and (ev->>'tick')::int=tick then
   if ev->>'kind'<>'photo' or film<=0 or fuel<=0 or u>=1 then return null;end if;
   film:=film-1;photos:=photos+1;target:=ev->>'id';
   if target is not null then
    idx:=0;for j in 1..10 loop if spawns->(j-1)->>'id'=target then idx:=j;exit;end if;end loop;
    if idx=0 or born[idx]=0 or shot[idx] then return null;end if;
    s:=spawns->(idx-1);a:=m->'animals'->(s->>'species');x:=(ev->>'x')::float8;y:=(ev->>'y')::float8;
    points:=vk_private.jungle_safari_v4_photo(aspect,u,lat,s,a,rd,tick-born[idx]+1,x,y);
    if points is null then return null;end if;
    quality_cap:=(ev->>'q')::int;
    points:=least(points,greatest(1,floor((a->>'value')::numeric*quality_cap/1000+.5)::int));
    shot[idx]:=true;captured:=captured+1;score:=score+points;
   end if;
   cursor:=cursor+1;
  end if;
  -- Fuel exhaustion is the only successful terminal event; no client-
  -- requested timeout or premature exit. No photo on a seam or terminal.
  if fuel<=0 then
   if tick<>p_ticks or cursor<>count_events+1 or rd>=5 or score>40900 or captured>50 or photos>135 then return null;end if;
   return jsonb_build_object('status','completed','ticks',tick,'score',score,'captured',captured,'photos',photos,'reason','fuel','round',rd+1,
    'rockImpacts',rock_impacts,'bankImpacts',bank_impacts,'stunTicks',stun_ticks,'recoveryTicks',recovery_ticks,'fuelPickups',fuel_pickups,'filmPickups',film_pickups);
  elsif u>=1 then
   rd:=rd+1;if rd>=5 then return null;end if;u:=0;lat:=0;spawns:=m->'spawns'->(rd%2);rocks:=m->'rocks'->(rd%2);
   rock_hit:=array_fill(false,array[11]);taken:=array_fill(false,array[10]);born:=array_fill(0,array[10]);shot:=array_fill(false,array[10]);
   stun:=0;recovery:=0;recover_dir:=0;bank_latch:=0;
  end if;
 end loop;
 return null;
exception when invalid_text_representation or numeric_value_out_of_range or division_by_zero then return null;
end $$;

-- Canonical profile mutex shared by every Safari protocol.
create function public.vk_jungle_safari_v4_available() returns boolean
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();
begin return exists(select 1 from vk_private.online_settings where id and jungle_safari_ranked_v4_enabled)
 and exists(select 1 from vk_private.profiles where user_id=u and suspended_at is null and avatar is not null);end $$;

create function public.vk_jungle_safari_v4_start(p_aspect double precision) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles;r vk_private.jungle_safari_ranked_v4_runs;t timestamptz;last_end timestamptz;
begin
 perform 1 from vk_private.online_settings where id and jungle_safari_ranked_v4_enabled for share;
 if not found then return jsonb_build_object('status','unavailable');end if;
 p:=vk_private.pirates_identity();t:=clock_timestamp();
 if p_aspect is null or p_aspect not between .35 and 2.5 then return jsonb_build_object('status','invalid');end if;
 update vk_private.jungle_safari_ranked_v4_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 select * into r from vk_private.jungle_safari_ranked_v4_runs where user_id=p.user_id and status='active' for update;
 if found then return jsonb_build_object('status','active','token',r.token,'aspect',r.aspect,'protocol',4);end if;
 if exists(select 1 from vk_private.jungle_safari_ranked_v3_runs where user_id=p.user_id and status='active' and expires_at>t)
  or exists(select 1 from vk_private.jungle_v2_runs where user_id=p.user_id and status='active' and expires_at>t)
  or exists(select 1 from vk_private.jungle_runs where user_id=p.user_id and status='active' and expires_at>t) then return jsonb_build_object('status','busy');end if;
 select greatest(
  (select max(ended_at) from vk_private.jungle_safari_ranked_v4_runs where user_id=p.user_id),
  (select max(case when status='active' and expires_at<=t then expires_at else ended_at end) from vk_private.jungle_safari_ranked_v3_runs where user_id=p.user_id),
  (select max(case when status='active' and expires_at<=t then expires_at else ended_at end) from vk_private.jungle_v2_runs where user_id=p.user_id),
  (select max(case when status='active' and expires_at<=t then expires_at else ended_at end) from vk_private.jungle_runs where user_id=p.user_id)) into last_end;
 if last_end>t-interval '10 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',ceil(extract(epoch from last_end+interval '10 seconds'-t))::int);end if;
 insert into vk_private.jungle_safari_ranked_v4_runs(user_id,aspect,started_at,expires_at) values(p.user_id,p_aspect,t,t+interval '30 minutes') returning * into r;
 return jsonb_build_object('status','started','token',r.token,'aspect',r.aspect,'protocol',4);
end $$;

create function public.vk_jungle_safari_v4_complete(p_token uuid,p_events jsonb,p_ticks integer) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles;r vk_private.jungle_safari_ranked_v4_runs;t timestamptz;verified jsonb;v_score integer;award integer;st text;first_pin boolean;awarded boolean:=false;
begin
 perform 1 from vk_private.online_settings where id for share;
 -- Existing genuine tokens drain even if V4 starts are later disabled.
 p:=vk_private.pirates_identity();t:=clock_timestamp();
 select * into r from vk_private.jungle_safari_ranked_v4_runs where token=p_token and user_id=p.user_id for update;
 if not found then st:='invalid';
 elsif r.status='completed' then st:='already_completed';
 elsif r.status<>'active' then st:=r.status;
 elsif t>=r.expires_at then update vk_private.jungle_safari_ranked_v4_runs set status='expired',ended_at=expires_at where token=r.token;st:='expired';
 elsif p_ticks is null or p_ticks not between 1 and 16000 then st:='invalid';
 elsif t<r.started_at+p_ticks*interval '50 milliseconds' then
  return jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from r.started_at+p_ticks*interval '50 milliseconds'-t))::int);
 elsif exists(select 1 from vk_private.jungle_safari_ranked_v3_runs where user_id=p.user_id and (started_at>=r.started_at or ended_at>=r.started_at))
    or exists(select 1 from vk_private.jungle_v2_runs where user_id=p.user_id and (started_at>=r.started_at or ended_at>=r.started_at))
    or exists(select 1 from vk_private.jungle_runs where user_id=p.user_id and (started_at>=r.started_at or ended_at>=r.started_at)) then
  update vk_private.jungle_safari_ranked_v4_runs set status='aborted',ended_at=t where token=r.token;st:='aborted';
 else
  verified:=vk_private.jungle_safari_v4_replay(r.aspect,p_events,p_ticks);
  if verified is null or verified->>'status'<>'completed' or (verified->>'ticks')::int<>p_ticks then return jsonb_build_object('status','invalid');end if;
  v_score:=(verified->>'score')::int;
  award:=case when v_score>=16000 then 100 when v_score>=9500 then 75 when v_score>=4500 then 50 else 0 end;
  first_pin:=v_score>0 and not ('jungle-cruise-safari-pin'=any(p.pins));
  if first_pin then
   p.pins:=array_append(p.pins,'jungle-cruise-safari-pin');
   if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,'jungle-cruise-safari-pin');p.active_pin:=coalesce(p.active_pin,'jungle-cruise-safari-pin');end if;
  end if;
  if v_score>0 and not ('jungle-cruise-safari-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'jungle-cruise-safari-pin');end if;
  -- Positive verified run required for V4 reward; shared daily source blocks
  -- duplicate Safari keys across V1/V2/V3/V4 and preserves existing banked keys.
  if v_score>0 then awarded:=vk_private.award_treasure_bonus_key(p.user_id,'safari',t,r.token);end if;
  update vk_private.jungle_safari_ranked_v4_runs set status='completed',ended_at=t,score=v_score,
   coins_awarded=award,elapsed_ticks=p_ticks,captured=(verified->>'captured')::int,photos=(verified->>'photos')::int,
   key_awarded=awarded,first_pin_awarded=first_pin where token=r.token returning * into r;
  if v_score>0 or first_pin or awarded then update vk_private.profiles set coins=coins+award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,
   owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;end if;
  st:='completed';
 end if;
 if st in ('completed','already_completed') then return jsonb_build_object('status',st,'protocol',4,'score',r.score,'coinsAwarded',r.coins_awarded,
  'elapsedTicks',r.elapsed_ticks,'captured',r.captured,'photosTaken',r.photos,'firstPinAwarded',r.first_pin_awarded,
  'keyAwarded',r.key_awarded,'profile',vk_private.payload(p),'treasure',vk_private.pirates_progress_payload(p,t));end if;
 return jsonb_build_object('status',st);
end $$;

create function public.vk_jungle_safari_v4_abort(p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles;r vk_private.jungle_safari_ranked_v4_runs;t timestamptz;
begin
 -- Allow exit even after gate is switched off; no payout and no other data.
 p:=vk_private.pirates_identity();t:=clock_timestamp();
 select * into r from vk_private.jungle_safari_ranked_v4_runs where token=p_token and user_id=p.user_id for update;
 if not found then return jsonb_build_object('status','invalid');end if;
 if r.status='active' then update vk_private.jungle_safari_ranked_v4_runs set status=case when t>=expires_at then 'expired' else 'aborted' end,
  ended_at=least(t,expires_at) where token=r.token returning * into r;end if;
 return jsonb_build_object('status',r.status);
end $$;

-- Old cached clients: fresh starts are drain-only after V4 activation.
create or replace function public.vk_jungle_safari_v3_start(p_aspect double precision) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles;r vk_private.jungle_safari_ranked_v3_runs;t timestamptz;last_end timestamptz;
begin
 perform 1 from vk_private.online_settings where id and jungle_safari_ranked_v3_enabled for share;
 if not found then return jsonb_build_object('status','unavailable');end if;
 p:=vk_private.pirates_identity();t:=clock_timestamp();
 if p_aspect is null or p_aspect not between .35 and 2.5 then return jsonb_build_object('status','invalid');end if;
 update vk_private.jungle_safari_ranked_v3_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 select * into r from vk_private.jungle_safari_ranked_v3_runs where user_id=p.user_id and status='active' for update;
 if found then return jsonb_build_object('status','active','token',r.token,'aspect',r.aspect,'protocol',3);end if;
 if exists(select 1 from vk_private.online_settings where id and jungle_safari_ranked_v4_enabled) then return jsonb_build_object('status','unavailable');end if;
 if exists(select 1 from vk_private.jungle_safari_ranked_v4_runs where user_id=p.user_id and status='active' and expires_at>t) then return jsonb_build_object('status','busy');end if;
 if exists(select 1 from vk_private.jungle_v2_runs where user_id=p.user_id and status='active' and expires_at>t)
  or exists(select 1 from vk_private.jungle_runs where user_id=p.user_id and status='active' and expires_at>t) then return jsonb_build_object('status','busy');end if;
 select greatest(
  (select max(ended_at) from vk_private.jungle_safari_ranked_v3_runs where user_id=p.user_id),
  (select max(case when status='active' and expires_at<=t then expires_at else ended_at end) from vk_private.jungle_safari_ranked_v4_runs where user_id=p.user_id),
  (select max(ended_at) from vk_private.jungle_v2_runs where user_id=p.user_id),
  (select max(ended_at) from vk_private.jungle_runs where user_id=p.user_id)) into last_end;
 if last_end>t-interval '10 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',ceil(extract(epoch from last_end+interval '10 seconds'-t))::int);end if;
 insert into vk_private.jungle_safari_ranked_v3_runs(user_id,aspect,started_at,expires_at) values(p.user_id,p_aspect,t,t+interval '30 minutes') returning * into r;
 return jsonb_build_object('status','started','token',r.token,'aspect',r.aspect,'protocol',3);
end $$;

create or replace function public.vk_jungle_v2_medal_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_v2_runs;last_end timestamptz;st text;rate smallint;v3_active boolean:=false;v3_last_end timestamptz;v4_last_end timestamptz;
begin
 select case when minigame_medal_economy_enabled then 2 else 1 end into rate from vk_private.online_settings where id for share;
 if not coalesce((select jungle_v2_enabled from vk_private.online_settings where id),false) then return jsonb_build_object('status','disabled');end if;
 update vk_private.jungle_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 if exists(select 1 from vk_private.jungle_runs where user_id=p.user_id and status='active') then return jsonb_build_object('status','legacy_active');end if;
 update vk_private.jungle_v2_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 select * into r from vk_private.jungle_v2_runs where user_id=p.user_id and status='active';
 if found then st:='active';else
  if exists(select 1 from vk_private.online_settings where id and jungle_safari_ranked_v4_enabled) then return jsonb_build_object('status','disabled');end if;
  if exists(select 1 from vk_private.jungle_safari_ranked_v4_runs where user_id=p.user_id and status='active' and expires_at>t) then return jsonb_build_object('status','legacy_active');end if;
  select max(case when status='active' and expires_at<=t then expires_at else ended_at end) into v4_last_end from vk_private.jungle_safari_ranked_v4_runs where user_id=p.user_id;
  -- Reciprocal optional V3 guard only at fresh initiation, never interrupt
  -- a legitimate existing V2 token. Share the ten-second cooldown. This
  -- query is existence-safe when applied independently before V3.
  if to_regclass('vk_private.jungle_safari_ranked_v3_runs') is not null then
   execute 'select exists(select 1 from vk_private.jungle_safari_ranked_v3_runs where user_id=$1 and status=''active'' and expires_at>$2),
    (select max(case when status=''active'' and expires_at<=$2 then expires_at else ended_at end) from vk_private.jungle_safari_ranked_v3_runs where user_id=$1)'
    into v3_active,v3_last_end using p.user_id,t;
   if v3_active then return jsonb_build_object('status','legacy_active');end if;
  end if;
  select greatest((select max(ended_at) from vk_private.jungle_runs where user_id=p.user_id),(select max(ended_at) from vk_private.jungle_v2_runs where user_id=p.user_id),v3_last_end,v4_last_end) into last_end;
  if last_end>t-interval '10 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',ceil(extract(epoch from last_end+interval '10 seconds'-t))::int);end if;
  insert into vk_private.jungle_v2_runs(user_id,seed,started_at,expires_at,medal_rate_version) values(p.user_id,1+floor(random()*2147483646)::int,t,t+interval '30 minutes',rate) returning * into r;st:='started';
 end if;
 return jsonb_build_object('status',st,'token',r.token,'seed',r.seed,'durationMs',720000,'protocol',2,'medalRateVersion',r.medal_rate_version);
end $$;

create or replace function public.vk_jungle_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();begin
 if exists(select 1 from vk_private.online_settings where id and (jungle_v2_enabled or minigame_medal_economy_enabled or jungle_safari_ranked_v4_enabled)) then
  return jsonb_build_object('status','upgrade_required');
 end if;
 if exists(select 1 from vk_private.jungle_safari_ranked_v4_runs where user_id=p.user_id and status='active' and expires_at>clock_timestamp()) then return jsonb_build_object('status','v2_active');end if;
 if exists(select 1 from vk_private.jungle_v2_runs where user_id=p.user_id and status='active' and expires_at>clock_timestamp()) then
  return jsonb_build_object('status','v2_active');
 end if;
 return public.vk_jungle_start_legacy_impl();
end $$;

-- Preserve old function ACLs through CREATE OR REPLACE, and lock the new
-- replay helpers and RPCs to the intended roles.
revoke all on function vk_private.jungle_safari_v4_photo(double precision,double precision,double precision,jsonb,jsonb,integer,integer,double precision,double precision),
 vk_private.jungle_safari_v4_replay(double precision,jsonb,integer) from public,anon,authenticated;
revoke all on function public.vk_jungle_safari_v4_available(),public.vk_jungle_safari_v4_start(double precision),
 public.vk_jungle_safari_v4_complete(uuid,jsonb,integer),public.vk_jungle_safari_v4_abort(uuid) from public,anon,authenticated;
grant execute on function public.vk_jungle_safari_v4_available(),public.vk_jungle_safari_v4_start(double precision),
 public.vk_jungle_safari_v4_complete(uuid,jsonb,integer),public.vk_jungle_safari_v4_abort(uuid) to authenticated;
notify pgrst,'reload schema';
commit;
