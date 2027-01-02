-- New ranked Skipper Photo Safari protocol. Disabled until exact client/replay
-- parity and visual fairness are confirmed. Never install the unsafe PR-only
-- client-summed points migration. Existing V2 tables and RPCs remain intact.
begin;
alter table vk_private.online_settings add column jungle_safari_ranked_v3_enabled boolean not null default false;
create table vk_private.jungle_safari_ranked_v3_runs(
 token uuid primary key default gen_random_uuid(),
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 started_at timestamptz not null, expires_at timestamptz not null, ended_at timestamptz,
 aspect double precision not null check(aspect between .35 and 2.5),
 status text not null default 'active' check(status in ('active','completed','expired','aborted')),
 score integer check(score between 0 and 16360),
 coins_awarded integer check(coins_awarded in (0,50,75,100)),
 elapsed_ticks integer check(elapsed_ticks between 1 and 14400),
 captured integer check(captured between 0 and 20),
 photos integer check(photos between 0 and 70),
 key_awarded boolean not null default false,
 first_pin_awarded boolean not null default false,
 check((status='active')=(ended_at is null))
);
create unique index jungle_safari_v3_one_active on vk_private.jungle_safari_ranked_v3_runs(user_id) where status='active';
create index jungle_safari_v3_history on vk_private.jungle_safari_ranked_v3_runs(user_id,ended_at desc);
alter table vk_private.jungle_safari_ranked_v3_runs enable row level security;
revoke all on vk_private.jungle_safari_ranked_v3_runs from public,anon,authenticated;

create function vk_private.jungle_safari_v3_manifest() returns jsonb
language sql immutable set search_path=pg_catalog as $$select '{"path":[[0,0],[10,22],[20,46],[8,70],[-12,94],[-24,118],[-10,142],[12,166],[26,190],[14,214],[-8,238],[-20,262],[-6,286],[8,308],[2,330]],"animals":{"toucan":{"value":420,"radius":1.15,"life":4.6},"monkey":{"value":780,"radius":0.72,"life":3.5},"hippo":{"value":1280,"radius":1.7,"life":5.2},"elephant":{"value":1460,"radius":1.9,"life":5.4},"hyena":{"value":560,"radius":1.05,"life":2.15},"flamingo":{"value":380,"radius":1.2,"life":6.8},"crocodile":{"value":640,"radius":1.25,"life":4.1},"lion":{"value":980,"radius":1.35,"life":3.9},"rhino":{"value":1180,"radius":1.55,"life":4.5},"snake":{"value":500,"radius":0.9,"life":3.3}},"spawns":[[{"id":"r1-toucan","species":"toucan","u":0.068,"lat":-6.62},{"id":"r1-monkey","species":"monkey","u":0.084,"lat":6.68},{"id":"r1-snake","species":"snake","u":0.175,"lat":-6.58},{"id":"r1-croc","species":"crocodile","u":0.24,"lat":4.25},{"id":"r1-flamingo","species":"flamingo","u":0.31,"lat":-6.7},{"id":"r1-hippo","species":"hippo","u":0.43,"lat":4.35},{"id":"r1-elephant","species":"elephant","u":0.449,"lat":-6.85},{"id":"r1-hyena","species":"hyena","u":0.63,"lat":6.72},{"id":"r1-lion","species":"lion","u":0.82,"lat":-6.78},{"id":"r1-rhino","species":"rhino","u":0.842,"lat":6.88}],[{"id":"r2-monkey","species":"monkey","u":0.055,"lat":6.7},{"id":"r2-snake","species":"snake","u":0.128,"lat":-6.6},{"id":"r2-toucan","species":"toucan","u":0.14,"lat":6.74},{"id":"r2-flamingo","species":"flamingo","u":0.23,"lat":-6.68},{"id":"r2-croc","species":"crocodile","u":0.247,"lat":-4.25},{"id":"r2-elephant","species":"elephant","u":0.41,"lat":6.86},{"id":"r2-hippo","species":"hippo","u":0.431,"lat":-4.35},{"id":"r2-lion","species":"lion","u":0.62,"lat":6.76},{"id":"r2-hyena","species":"hyena","u":0.78,"lat":-6.7},{"id":"r2-rhino","species":"rhino","u":0.8,"lat":-6.84}]],"rocks":[[{"u":0.07,"lat":-1.6,"r":1.05},{"u":0.11,"lat":2.1,"r":0.9},{"u":0.16,"lat":-0.4,"r":1.15},{"u":0.27,"lat":1.8,"r":1},{"u":0.33,"lat":-2.2,"r":1.1},{"u":0.46,"lat":0.6,"r":0.95},{"u":0.52,"lat":-1.9,"r":1.05},{"u":0.67,"lat":2,"r":1},{"u":0.73,"lat":-1.2,"r":1.2},{"u":0.86,"lat":1.4,"r":0.9},{"u":0.92,"lat":-2,"r":1.1}],[{"u":0.08,"lat":0.2,"r":1.2},{"u":0.13,"lat":-2.3,"r":0.9},{"u":0.19,"lat":2.2,"r":1},{"u":0.28,"lat":-0.8,"r":1.05},{"u":0.35,"lat":1.5,"r":1.15},{"u":0.47,"lat":-2,"r":0.95},{"u":0.54,"lat":1.1,"r":1.1},{"u":0.66,"lat":-1.7,"r":1},{"u":0.74,"lat":2.1,"r":0.9},{"u":0.85,"lat":-0.3,"r":1.2},{"u":0.93,"lat":1.6,"r":1}]],"pickups":[{"id":"fuel-tiki","kind":"fuel","u":0.09,"lat":2.4},{"id":"film-tiki","kind":"film","u":0.14,"lat":-2.5},{"id":"fuel-temple","kind":"fuel","u":0.28,"lat":-2.3},{"id":"film-temple","kind":"film","u":0.34,"lat":2.6},{"id":"fuel-hippo","kind":"fuel","u":0.48,"lat":2.2},{"id":"film-hippo","kind":"film","u":0.54,"lat":-2.4},{"id":"fuel-falls","kind":"fuel","u":0.68,"lat":-2.1},{"id":"film-falls","kind":"film","u":0.74,"lat":2.5},{"id":"fuel-savanna","kind":"fuel","u":0.87,"lat":2.3},{"id":"film-savanna","kind":"film","u":0.93,"lat":-2.2}]}'::jsonb$$;
-- Canonical Catmull-Rom path and pathFrame, matching route.js.
create function vk_private.jungle_safari_v3_path(u double precision)
returns double precision[] language plpgsql immutable set search_path=pg_catalog as $$
declare xs double precision[]:=array[0,10,20,8,-12,-24,-10,12,26,14,-8,-20,-6,8,2];
 zs double precision[]:=array[0,22,46,70,94,118,142,166,190,214,238,262,286,308,330];
 i integer;f double precision;aa double precision;bb double precision;cc double precision;dd double precision;
 coords double precision[]:='{}';arr double precision[];
begin
 if u<0 then return array[10*u*14,22*u*14];elsif u>1 then return array[2-6*(u-1)*14,330+22*(u-1)*14];end if;
 i:=least(13,floor(u*14)::int)+1;f:=u*14-(i-1);
 foreach arr slice 1 in array array[xs,zs] loop
  aa:=arr[greatest(1,i-1)];bb:=arr[i];cc:=arr[i+1];dd:=arr[least(15,i+2)];
  coords:=array_append(coords,.5*(2*bb+(-aa+cc)*f+(2*aa-5*bb+4*cc-dd)*f*f+(-aa+3*bb-3*cc+dd)*f*f*f));
 end loop;
 return coords;
end $$;
create function vk_private.jungle_safari_v3_frame(u double precision)
returns double precision[] language plpgsql immutable set search_path=pg_catalog as $$
declare a double precision[]:=vk_private.jungle_safari_v3_path(u-.004);b double precision[]:=vk_private.jungle_safari_v3_path(u+.004);
 tx double precision:=b[1]-a[1];tz double precision:=b[2]-a[2];d double precision:=sqrt(tx*tx+tz*tz);
begin return array[(a[1]+b[1])/2,(a[2]+b[2])/2,tx/d,tz/d,-tz/d,tx/d];end $$;
create function vk_private.jungle_safari_v3_point(u double precision,lat double precision)
returns double precision[] language plpgsql immutable set search_path=pg_catalog as $$
declare f double precision[]:=vk_private.jungle_safari_v3_frame(u);
begin return array[f[1]+f[5]*lat,f[2]+f[6]*lat];end $$;

-- Canonical snap-camera center projection; NDC y is positive UP. This is a
-- conservative target envelope, not proof of mesh visibility/occlusion.
create function vk_private.jungle_safari_v3_projection(aspect double precision,u double precision,lat double precision,s jsonb,a jsonb)
returns double precision[] language plpgsql immutable set search_path=pg_catalog as $$
declare f double precision[]:=vk_private.jungle_safari_v3_frame(u);bridge double precision[]:=vk_private.jungle_safari_v3_frame(.075);
 x double precision:=f[1]+f[5]*lat;z double precision:=f[2]+f[6]*lat;portrait boolean:=aspect<1;
 back double precision:=case when portrait then 11.5 else 9.9 end;off double precision:=case when portrait then 2.1 else 4.8 end;
 h double precision:=case when portrait then 10.8 else 9.8 end;look double precision:=case when portrait then 6.5 else 6.4 end;
 cx double precision:=x-f[3]*back+f[4]*off;cz double precision:=z-f[4]*back-f[3]*off;
 fx double precision;fy double precision;fz double precision;rs double precision;rx double precision;rz double precision;ux double precision;uy double precision;uz double precision;
 norm double precision;dx double precision;dy double precision;dz double precision;dep double precision;den double precision;
 ndcx double precision;ndcy double precision;target double precision[]:=vk_private.jungle_safari_v3_point((s->>'u')::float8,(s->>'lat')::float8);
 d double precision:=abs((s->>'lat')::float8)-6.2;species text:=s->>'species';height double precision;
begin
 if aspect not between .35 and 2.5 then return null;end if;
 if (x-bridge[1])*bridge[3]+(z-bridge[2])*bridge[4]>-.6 and
    (cx-bridge[1])*bridge[3]+(cz-bridge[2])*bridge[4]<1.2 then h:=greatest(h,15.6);look:=2.4;end if;
 fx:=x+f[3]*look-f[4]*.3-cx;fy:=.74-h;fz:=z+f[4]*look+f[3]*.3-cz;
 norm:=sqrt(fx*fx+fy*fy+fz*fz);fx:=fx/norm;fy:=fy/norm;fz:=fz/norm;rs:=sqrt(fx*fx+fz*fz);rx:=fz/rs;rz:=-fx/rs;
 ux:=fy*rz;uy:=fz*rx-fx*rz;uz:=-fy*rx;
 height:=case when species in ('hippo','crocodile') then 0 when d<=0 then -.02 else .05+least(1,d/1.15)*.2+least(.7,greatest(0,d-1.15)*.028) end
   +case when species in ('elephant','rhino') then 1.2 else .7 end;
 dx:=target[1]-cx;dy:=height-h;dz:=target[2]-cz;dep:=dx*fx+dy*fy+dz*fz;
 if dep<=.15 or dep>=460 then return null;end if;
 den:=dep*tan(case when portrait then .67 else .43 end);
 ndcx:=(dx*rx+dz*rz)/den/aspect;ndcy:=(dx*ux+dy*uy+dz*uz)/den;
 if abs(ndcx)>1 or abs(ndcy)>1 then return null;end if;
 return array[ndcx,ndcy,greatest(.065,(a->>'radius')::float8*1.25/den)];
end $$;
create function vk_private.jungle_safari_v3_photo(aspect double precision,u double precision,lat double precision,s jsonb,a jsonb,round_no integer,
 age_ticks integer,x double precision,y double precision)
returns integer language plpgsql immutable set search_path=pg_catalog as $$
declare projection double precision[];phase double precision:=age_ticks*.05/((a->>'life')::float8*case when round_no=0 then 1 else .62 end);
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

-- Replay only controls and photo aim, not claimed points/progress. Each tick
-- uses fixed .05s; controls apply before movement, then animal/collision
-- updates, then optional photo, then terminal/round transition.
create function vk_private.jungle_safari_v3_replay(aspect double precision,p_events jsonb,p_ticks integer)
returns jsonb language plpgsql immutable set search_path=pg_catalog as $$
declare m jsonb:=vk_private.jungle_safari_v3_manifest(); events jsonb[];ev jsonb;cursor integer:=1;last_tick integer:=0;last_kind text;
 count_events integer;tick integer;et integer;k text;
 rd integer:=0;u double precision:=0;lat double precision:=0;fuel double precision:=90;film integer:=10;
 pace integer:=0;steer integer:=0;v double precision;drain double precision;
 r jsonb;s jsonb;a jsonb;item jsonb;spawns jsonb;rocks jsonb;pickups jsonb:=m->'pickups';
 pos double precision[];rp double precision[];
 hit_until integer[];taken boolean[];born integer[];shot boolean[];
 target text;idx integer;j integer;points integer;quality_cap integer;score integer:=0;captured integer:=0;photos integer:=0;
 reason text;x double precision;y double precision;
begin
 if aspect is null or aspect not between .35 and 2.5 or p_ticks is null or p_ticks not between 1 and 14400 or p_events is null
  or jsonb_typeof(p_events)<>'array' then return null;end if;
 if jsonb_array_length(p_events)>2000 or octet_length(p_events::text)>180000 then return null;end if;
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
 -- Geometry precomputed for current round; exact source positions.
 spawns:=m->'spawns'->rd;rocks:=m->'rocks'->rd;
 hit_until:=array_fill(-1,array[11]);taken:=array_fill(false,array[10]);born:=array_fill(0,array[10]);shot:=array_fill(false,array[10]);
 for tick in 1..p_ticks loop
  ev:=events[cursor];
  if ev is not null and (ev->>'tick')::int=tick and ev->>'kind'='control' then
   steer:=(ev->>'steer')::int;pace:=(ev->>'pace')::int;cursor:=cursor+1;ev:=events[cursor];
  end if;
  lat:=greatest(-4.7,least(4.7,lat-steer*.05*3.4));
  v:=case when pace=-1 then -.012 when pace=1 then .034 when rd=0 then .0165 else .023 end;
  drain:=case when pace=-1 then .48 when pace=1 then 1.22 else .34 end;
  u:=greatest(0,least(1.001,u+v*.05));fuel:=greatest(0,fuel-drain*.05);
  pos:=vk_private.jungle_safari_v3_point(u,lat);
  for j in 1..10 loop
   s:=spawns->(j-1);
   if born[j]=0 and u >= (s->>'u')::float8-.028 and u <= (s->>'u')::float8+.05 then born[j]:=tick;end if;
  end loop;
  for j in 1..11 loop
   r:=rocks->(j-1);
   -- Avoid expensive geometry for rocks far behind/ahead along this route.
   if abs(u-(r->>'u')::float8)<.035 then
    rp:=vk_private.jungle_safari_v3_point((r->>'u')::float8,(r->>'lat')::float8);
    if (pos[1]-rp[1])^2+(pos[2]-rp[2])^2<((r->>'r')::float8+.72)^2 and tick>hit_until[j] then
     hit_until[j]:=tick+18;fuel:=greatest(0,fuel-8);
    end if;
   end if;
  end loop;
  for j in 1..10 loop
   item:=pickups->(j-1);
   if not taken[j] and abs(u-(item->>'u')::float8)<.035 then
    rp:=vk_private.jungle_safari_v3_point((item->>'u')::float8,(item->>'lat')::float8);
    if (pos[1]-rp[1])^2+(pos[2]-rp[2])^2<1.25^2 then
     taken[j]:=true;
     if item->>'kind'='fuel' then fuel:=least(100,fuel+22);else film:=film+5;end if;
    end if;
   end if;
  end loop;
  if ev is not null and (ev->>'tick')::int=tick then
   if ev->>'kind'<>'photo' or film<=0 or fuel<=0 or u>=1 or tick=14400 then return null;end if;
   film:=film-1;photos:=photos+1;target:=ev->>'id';
   if target is not null then
    idx:=0;for j in 1..10 loop if spawns->(j-1)->>'id'=target then idx:=j;exit;end if;end loop;
    if idx=0 or born[idx]=0 or shot[idx] then return null;end if;
    s:=spawns->(idx-1);a:=m->'animals'->(s->>'species');x:=(ev->>'x')::float8;y:=(ev->>'y')::float8;
    points:=vk_private.jungle_safari_v3_photo(aspect,u,lat,s,a,rd,tick-born[idx]+1,x,y);
    if points is null then return null;end if;
    -- Client quality can ONLY reduce independently replayed points. It is
    -- not evidence of mesh visibility, and cannot raise the server cap.
    quality_cap:=(ev->>'q')::int;
    points:=least(points,greatest(1,floor((a->>'value')::numeric*quality_cap/1000+.5)::int));
    shot[idx]:=true;captured:=captured+1;score:=score+points;
   end if;
   cursor:=cursor+1;
  end if;
  if fuel<=0 then reason:='fuel';
  elsif u>=1 then
   if rd=1 then reason:='finish';
   else rd:=1;u:=0;lat:=0;spawns:=m->'spawns'->rd;rocks:=m->'rocks'->rd;
    hit_until:=array_fill(-1,array[11]);taken:=array_fill(false,array[10]);born:=array_fill(0,array[10]);shot:=array_fill(false,array[10]);
   end if;
  end if;
  if reason is null and tick=14400 then reason:='timeout';end if;
  if reason is not null then
   if tick<>p_ticks or cursor<>count_events+1 then return null;end if;
   return jsonb_build_object('status','completed','ticks',tick,'score',score,'captured',captured,'photos',photos,'reason',reason,'round',rd+1);
  end if;
 end loop;
 return null;
exception when invalid_text_representation or numeric_value_out_of_range or division_by_zero then return null;
end $$;

-- Lock gate, then canonical profile (same order for all v3 paths). Existing
-- V1/V2 RPCs lock profile; disallow overlapping ranked payouts from them.
create function public.vk_jungle_safari_v3_available() returns boolean
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();
begin return exists(select 1 from vk_private.online_settings where id and jungle_safari_ranked_v3_enabled)
 and exists(select 1 from vk_private.profiles where user_id=u and suspended_at is null and avatar is not null);end $$;

create function public.vk_jungle_safari_v3_start(p_aspect double precision) returns jsonb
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
 if exists(select 1 from vk_private.jungle_v2_runs where user_id=p.user_id and status='active' and expires_at>t)
  or exists(select 1 from vk_private.jungle_runs where user_id=p.user_id and status='active' and expires_at>t) then return jsonb_build_object('status','busy');end if;
 select greatest(
  (select max(ended_at) from vk_private.jungle_safari_ranked_v3_runs where user_id=p.user_id),
  (select max(ended_at) from vk_private.jungle_v2_runs where user_id=p.user_id),
  (select max(ended_at) from vk_private.jungle_runs where user_id=p.user_id)) into last_end;
 if last_end>t-interval '10 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',ceil(extract(epoch from last_end+interval '10 seconds'-t))::int);end if;
 insert into vk_private.jungle_safari_ranked_v3_runs(user_id,aspect,started_at,expires_at) values(p.user_id,p_aspect,t,t+interval '30 minutes') returning * into r;
 return jsonb_build_object('status','started','token',r.token,'aspect',r.aspect,'protocol',3);
end $$;

create function public.vk_jungle_safari_v3_complete(p_token uuid,p_events jsonb,p_ticks integer) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles;r vk_private.jungle_safari_ranked_v3_runs;t timestamptz;verified jsonb;v_score integer;award integer;st text;first_pin boolean;awarded boolean:=false;
begin
 perform 1 from vk_private.online_settings where id and jungle_safari_ranked_v3_enabled for share;
 if not found then return jsonb_build_object('status','unavailable');end if;
 p:=vk_private.pirates_identity();t:=clock_timestamp();
 select * into r from vk_private.jungle_safari_ranked_v3_runs where token=p_token and user_id=p.user_id for update;
 if not found then st:='invalid';
 elsif r.status='completed' then st:='already_completed';
 elsif r.status<>'active' then st:=r.status;
 elsif t>=r.expires_at then update vk_private.jungle_safari_ranked_v3_runs set status='expired',ended_at=expires_at where token=r.token;st:='expired';
 elsif p_ticks is null or p_ticks not between 1 and 14400 then st:='invalid';
 elsif t<r.started_at+p_ticks*interval '50 milliseconds' then
  return jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from r.started_at+p_ticks*interval '50 milliseconds'-t))::int);
 elsif exists(select 1 from vk_private.jungle_v2_runs where user_id=p.user_id and (started_at>=r.started_at or ended_at>=r.started_at))
    or exists(select 1 from vk_private.jungle_runs where user_id=p.user_id and (started_at>=r.started_at or ended_at>=r.started_at)) then
  update vk_private.jungle_safari_ranked_v3_runs set status='aborted',ended_at=t where token=r.token;st:='aborted';
 else
  verified:=vk_private.jungle_safari_v3_replay(r.aspect,p_events,p_ticks);
  if verified is null or verified->>'status'<>'completed' or (verified->>'ticks')::int<>p_ticks then return jsonb_build_object('status','invalid');end if;
  v_score:=(verified->>'score')::int;
  award:=case when v_score>=12800 then 100 when v_score>=8200 then 75 when v_score>=4200 then 50 else 0 end;
  first_pin:=v_score>0 and not ('jungle-cruise-safari-pin'=any(p.pins));
  if first_pin then
   p.pins:=array_append(p.pins,'jungle-cruise-safari-pin');
   if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,'jungle-cruise-safari-pin');p.active_pin:=coalesce(p.active_pin,'jungle-cruise-safari-pin');end if;
  end if;
  if v_score>0 and not ('jungle-cruise-safari-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'jungle-cruise-safari-pin');end if;
  -- Positive verified run required for V3 reward; shared daily source blocks
  -- duplicate Safari keys across V1/V2/V3 and preserves existing banked keys.
  if v_score>0 then awarded:=vk_private.award_treasure_bonus_key(p.user_id,'safari',t,r.token);end if;
  update vk_private.jungle_safari_ranked_v3_runs set status='completed',ended_at=t,score=v_score,
   coins_awarded=award,elapsed_ticks=p_ticks,captured=(verified->>'captured')::int,photos=(verified->>'photos')::int,
   key_awarded=awarded,first_pin_awarded=first_pin where token=r.token returning * into r;
  if v_score>0 or first_pin or awarded then update vk_private.profiles set coins=coins+award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,
   owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;end if;
  st:='completed';
 end if;
 if st in ('completed','already_completed') then return jsonb_build_object('status',st,'protocol',3,'score',r.score,'coinsAwarded',r.coins_awarded,
  'elapsedTicks',r.elapsed_ticks,'captured',r.captured,'photosTaken',r.photos,'firstPinAwarded',r.first_pin_awarded,
  'keyAwarded',r.key_awarded,'profile',vk_private.payload(p),'treasure',vk_private.pirates_progress_payload(p,t));end if;
 return jsonb_build_object('status',st);
end $$;
create function public.vk_jungle_safari_v3_abort(p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles;r vk_private.jungle_safari_ranked_v3_runs;t timestamptz;
begin
 -- Allow exit even after gate is switched off; no payout and no other data.
 p:=vk_private.pirates_identity();t:=clock_timestamp();
 select * into r from vk_private.jungle_safari_ranked_v3_runs where token=p_token and user_id=p.user_id for update;
 if not found then return jsonb_build_object('status','invalid');end if;
 if r.status='active' then update vk_private.jungle_safari_ranked_v3_runs set status=case when t>=expires_at then 'expired' else 'aborted' end,
  ended_at=least(t,expires_at) where token=r.token returning * into r;end if;
 return jsonb_build_object('status',r.status);
end $$;

revoke all on function vk_private.jungle_safari_v3_manifest(),vk_private.jungle_safari_v3_path(double precision),
 vk_private.jungle_safari_v3_frame(double precision),vk_private.jungle_safari_v3_point(double precision,double precision),
 vk_private.jungle_safari_v3_projection(double precision,double precision,double precision,jsonb,jsonb),
 vk_private.jungle_safari_v3_photo(double precision,double precision,double precision,jsonb,jsonb,integer,integer,double precision,double precision),
 vk_private.jungle_safari_v3_replay(double precision,jsonb,integer)
 from public,anon,authenticated;
revoke all on function public.vk_jungle_safari_v3_available(),public.vk_jungle_safari_v3_start(double precision),
 public.vk_jungle_safari_v3_complete(uuid,jsonb,integer),public.vk_jungle_safari_v3_abort(uuid) from public,anon,authenticated;
grant execute on function public.vk_jungle_safari_v3_available(),public.vk_jungle_safari_v3_start(double precision),
 public.vk_jungle_safari_v3_complete(uuid,jsonb,integer),public.vk_jungle_safari_v3_abort(uuid) to authenticated;
commit;
