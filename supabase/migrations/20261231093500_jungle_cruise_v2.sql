-- Jungle Cruise V2: a separate immutable deterministic scoring protocol.
-- Legacy scores, run receipts, credits and pins are left intact. Gate defaults off.
begin;
alter table vk_private.online_settings add column jungle_v2_enabled boolean not null default false;

create table vk_private.jungle_v2_runs(
 token uuid primary key default gen_random_uuid(),
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 seed integer not null check(seed between 1 and 2147483646),
 started_at timestamptz not null, expires_at timestamptz not null,
 ended_at timestamptz, status text not null default 'active' check(status in ('active','completed','aborted','expired')),
 score integer check(score between 0 and 83500),
 coins_awarded integer check(coins_awarded in (0,25,50,75,100)),first_pin_awarded boolean,
 elapsed_ms integer check(elapsed_ms between 0 and 720000 and elapsed_ms%50=0),
 captured integer check(captured between 0 and 75),photos integer check(photos between 0 and 1801),
 check(expires_at>started_at),check((status='active')=(ended_at is null)),
 check((status='completed')=(score is not null and coins_awarded is not null and first_pin_awarded is not null and elapsed_ms is not null and captured is not null and photos is not null))
);
create unique index jungle_v2_one_active on vk_private.jungle_v2_runs(user_id) where status='active';
create index jungle_v2_user_recent on vk_private.jungle_v2_runs(user_id,ended_at desc);
create table vk_private.jungle_v2_best(
 user_id uuid primary key references vk_private.profiles(user_id) on delete cascade,
 score integer not null check(score between 1 and 83500),completed_at timestamptz not null
);
create index jungle_v2_rank on vk_private.jungle_v2_best(score desc,completed_at,user_id);
alter table vk_private.jungle_v2_runs enable row level security;
alter table vk_private.jungle_v2_best enable row level security;
revoke all on vk_private.jungle_v2_runs,vk_private.jungle_v2_best from public,anon,authenticated;

-- Keep numbers in millimetres/logical pixels, and match JS roundDiv exactly.
create function vk_private.jungle_v2_round_div(n bigint,d bigint) returns bigint
language sql immutable strict set search_path=pg_catalog as $$
 select (case when n<0 then -1 else 1 end)*((abs(n)+d/2)/d);
$$;
create function vk_private.jungle_v2_center(c integer[],len integer,x integer) returns integer
language plpgsql immutable strict set search_path=pg_catalog as $$
declare q integer:=greatest(0,least(x,len));seg integer:=len/4;i integer;begin
 i:=least(3,q/seg);return c[i+1]+vk_private.jungle_v2_round_div((c[i+2]-c[i+1])::bigint*(q-i*seg),seg)::integer;
end $$;
create function vk_private.jungle_v2_collides(dx integer,dz integer,r integer) returns boolean
language plpgsql immutable strict set search_path=pg_catalog as $$
declare rx bigint:=1150+r;rz bigint:=575+r;begin
 return abs(dx)<=rx and abs(dz)<=rz and dx::bigint*dx*rz*rz+dz::bigint*dz*rx*rx<=rx*rx*rz*rz;
end $$;
create function vk_private.jungle_v2_emerge(age integer,duration integer,rise integer,fall integer) returns integer
language sql immutable strict set search_path=pg_catalog as $$
 select case when age<=0 or age>=duration then 0 else greatest(0,least(1000,age*1000/rise,(duration-age)*1000/fall)) end;
$$;
revoke all on function vk_private.jungle_v2_round_div(bigint,bigint),vk_private.jungle_v2_center(integer[],integer,integer),
 vk_private.jungle_v2_collides(integer,integer,integer),vk_private.jungle_v2_emerge(integer,integer,integer,integer) from public,anon,authenticated;

-- Generated constants from the approved JS rules-v2.js, NOT a client plan.
-- RNG invocation order, including discarded draws, is part of protocol V2.
create function vk_private.jungle_v2_plan(p_seed integer) returns jsonb
language plpgsql immutable set search_path=pg_catalog as $$
declare
 cfg constant jsonb:='{"layouts":{"dock":{"length":12000,"halfWidth":4800,"cameraWidth":24000,"centerline":[0,0,0,0,0]},"elephant":{"length":32000,"halfWidth":5400,"cameraWidth":40000,"centerline":[0,-1500,-1300,500,0]},"tiki":{"length":32000,"halfWidth":4700,"cameraWidth":40000,"centerline":[0,1500,2200,-700,0]},"temple":{"length":32000,"halfWidth":4300,"cameraWidth":40000,"centerline":[0,-2100,-1000,1200,0]},"tent":{"length":32000,"halfWidth":5000,"cameraWidth":40000,"centerline":[0,1700,800,-1500,0]},"safari":{"length":32000,"halfWidth":5200,"cameraWidth":40000,"centerline":[0,-1200,800,2000,0]}},"habitats":{"dock":[],"elephant":[{"x":4000,"offset":7000,"species":"elephant","water":false,"perchY":null},{"x":9000,"offset":4000,"species":"hippo","water":true,"perchY":null},{"x":13000,"offset":-4000,"species":"crocodile","water":true,"perchY":null},{"x":17000,"offset":6200,"species":"elephant","water":false,"perchY":null},{"x":22000,"offset":-6600,"species":"flamingo","water":false,"perchY":null},{"x":26000,"offset":7800,"species":"giraffe","water":false,"perchY":null},{"x":29000,"offset":4000,"species":"elephant","water":true,"perchY":null},{"x":30500,"offset":-4000,"species":"crocodile","water":true,"perchY":null}],"tiki":[{"x":4000,"offset":6200,"species":"toucan","water":false,"perchY":1300},{"x":8000,"offset":-5900,"species":"flamingo","water":false,"perchY":null},{"x":12000,"offset":-3300,"species":"crocodile","water":true,"perchY":null},{"x":18000,"offset":6500,"species":"zebra","water":false,"perchY":null},{"x":22000,"offset":5600,"species":"elephant","water":false,"perchY":null},{"x":26000,"offset":6700,"species":"toucan","water":false,"perchY":1400},{"x":28000,"offset":-3300,"species":"crocodile","water":true,"perchY":null},{"x":30000,"offset":-5900,"species":"flamingo","water":false,"perchY":null}],"temple":[{"x":4000,"offset":5900,"species":"gorilla","water":false,"perchY":null},{"x":8000,"offset":-5800,"species":"tiger","water":false,"perchY":null},{"x":12000,"offset":-2900,"species":"crocodile","water":true,"perchY":null},{"x":16000,"offset":6300,"species":"toucan","water":false,"perchY":1200},{"x":20000,"offset":2900,"species":"hippo","water":true,"perchY":null},{"x":23000,"offset":5700,"species":"gorilla","water":false,"perchY":null},{"x":27000,"offset":-5800,"species":"tiger","water":false,"perchY":null},{"x":30000,"offset":2900,"species":"crocodile","water":true,"perchY":null}],"tent":[{"x":4000,"offset":7300,"species":"giraffe","water":false,"perchY":null},{"x":7000,"offset":-6500,"species":"zebra","water":false,"perchY":null},{"x":11000,"offset":7000,"species":"toucan","water":false,"perchY":1200},{"x":16000,"offset":-6400,"species":"hyena","water":false,"perchY":null},{"x":20000,"offset":6600,"species":"gorilla","water":false,"perchY":null},{"x":23000,"offset":6700,"species":"zebra","water":false,"perchY":null},{"x":27000,"offset":-7100,"species":"giraffe","water":false,"perchY":null},{"x":30000,"offset":7000,"species":"toucan","water":false,"perchY":1400}],"safari":[{"x":4000,"offset":6900,"species":"lion","water":false,"perchY":null},{"x":8000,"offset":-6600,"species":"hyena","water":false,"perchY":null},{"x":12000,"offset":6800,"species":"zebra","water":false,"perchY":null},{"x":16000,"offset":7300,"species":"giraffe","water":false,"perchY":null},{"x":20000,"offset":-3800,"species":"hippo","water":true,"perchY":null},{"x":24000,"offset":-6600,"species":"tiger","water":false,"perchY":null},{"x":27000,"offset":6800,"species":"lion","water":false,"perchY":null},{"x":30000,"offset":-6600,"species":"hyena","water":false,"perchY":null}]},"species":{"elephant":{"aimY":1250,"photoW":2800,"photoH":2250,"focusPx":25,"waterRadius":850},"hippo":{"aimY":620,"photoW":1800,"photoH":1000,"focusPx":22,"waterRadius":720},"crocodile":{"aimY":300,"photoW":2200,"photoH":650,"focusPx":20,"waterRadius":520},"flamingo":{"aimY":720,"photoW":850,"photoH":1250,"focusPx":18,"waterRadius":0},"toucan":{"aimY":420,"photoW":670,"photoH":650,"focusPx":16,"waterRadius":0},"zebra":{"aimY":940,"photoW":2000,"photoH":1700,"focusPx":23,"waterRadius":0},"giraffe":{"aimY":1550,"photoW":2000,"photoH":3000,"focusPx":24,"waterRadius":0},"gorilla":{"aimY":860,"photoW":1400,"photoH":1600,"focusPx":21,"waterRadius":0},"tiger":{"aimY":600,"photoW":2000,"photoH":1150,"focusPx":22,"waterRadius":0},"lion":{"aimY":630,"photoW":2000,"photoH":1150,"focusPx":22,"waterRadius":0},"hyena":{"aimY":520,"photoW":1350,"photoH":950,"focusPx":19,"waterRadius":0}}}'::jsonb;
 ids text[]:=array['dock','elephant','tiki','temple','tent','safari'];n bigint:=p_seed;
 plans jsonb:='[]';animals jsonb;props jsonb;layout jsonb;habitats jsonb;h jsonb;species jsonb;
 lap integer;scene_index integer;scene_name text;room_index integer;len integer;w integer;cam integer;c integer[];
 ranks bigint[];chosen integer[];j integer;idx integer;an_count integer;an_id integer;an_x integer;an_y integer;an_z integer;off integer;an_open integer;an_phase integer;rise integer;fall integer;duration integer;start_times integer[];
 fdraw bigint;mdraw bigint;jitter bigint;r bigint;px integer;pz integer;po integer;pr integer;k integer;side integer;pct integer;rockbases integer[]:=array[11000,19000,15100,29200];kind text;
begin
 if p_seed is null or p_seed not between 1 and 2147483646 then return null;end if;
 for lap in 0..2 loop
  an_count:=4+lap;rise:=(array[450,400,350])[lap+1];fall:=(array[600,500,450])[lap+1];duration:=(array[3700,3300,2900])[lap+1];
  start_times:=case lap when 0 then array[2400,7500,13000,18500] when 1 then array[2200,7100,12200,18000,24500] else array[2150,6250,10600,15100,19600,25750] end;
  for scene_index in 0..5 loop
   scene_name:=ids[scene_index+1];layout:=cfg->'layouts'->scene_name;
   len:=(layout->>'length')::int;w:=(layout->>'halfWidth')::int;cam:=(layout->>'cameraWidth')::int;
   select array_agg(value::integer order by ordinality) into c from jsonb_array_elements_text(layout->'centerline') with ordinality;
   room_index:=lap*6+scene_index;animals:='[]';props:='[]';
   if scene_index<>0 then
    habitats:=cfg->'habitats'->scene_name;ranks:='{}';
    for j in 0..7 loop n:=(n*48271)%2147483647;ranks:=array_append(ranks,n);end loop;
    select array_prepend(0,array_agg(i order by i)) into chosen
    from (select i from generate_series(1,7) as i order by ranks[i+1],i limit an_count-1) picked;
    j:=0;
    foreach idx in array chosen loop
     h:=habitats->idx;species:=cfg->'species'->(h->>'species');an_id:=room_index*16+idx;
     an_x:=(h->>'x')::int;off:=(h->>'offset')::int;an_z:=vk_private.jungle_v2_center(c,len,an_x)+off;
     an_y:=case when h->>'perchY' is not null then (h->>'perchY')::int when (h->>'water')::bool then 0 else least(550,vk_private.jungle_v2_round_div(greatest(0,abs(off)-w)::bigint*3,10)::int) end;
     n:=(n*48271)%2147483647;an_open:=start_times[j+1]+((n%7)::int-3)*50;
     n:=(n*48271)%2147483647;an_phase:=case when n%2=1 then 1 else -1 end;
     animals:=animals||jsonb_build_array(jsonb_build_object('id',an_id,'x',an_x,'y',an_y,'z',an_z,
      'species',h->>'species','water',(h->>'water')::bool,'open',an_open,'close',an_open+duration,'rise',rise,'fall',fall,'phase',an_phase,
      'waterRadius',case when (h->>'water')::bool then (species->>'waterRadius')::int else 0 end,
      'aimY',(species->>'aimY')::int,'photoW',(species->>'photoW')::int,'photoH',(species->>'photoH')::int,'focusPx',(species->>'focusPx')::int));
     j:=j+1;
    end loop;
   end if;
   -- Add supplies and rocks, preserving order/IDs and exact PRNG draws.
   if scene_index=0 then
    if lap>0 then
     for k in 0..(1+lap) loop
      case k when 0 then kind:='fuel';px:=6500;po:=0;pr:=400;
       when 1 then kind:='film';px:=9200;po:=800;pr:=320;
       else kind:='rock';px:=(array[3500,10200])[k-1];po:=(case when k%2=1 then 1 else -1 end)*vk_private.jungle_v2_round_div(w::bigint*55,100)::int;pr:=400+(k-2)*50;
      end case;
      pz:=vk_private.jungle_v2_center(c,len,px)+po;
      props:=props||jsonb_build_array(jsonb_build_object('id',1000+room_index*16+jsonb_array_length(props),'kind',kind,'x',px,'z',pz,'radius',pr));
     end loop;
    end if;
   else
    n:=(n*48271)%2147483647;fdraw:=n;n:=(n*48271)%2147483647;mdraw:=n;n:=(n*48271)%2147483647;jitter:=n;
    po:=case when scene_index in (1,3,5) and lap<2 then (fdraw%401)::int-200 else vk_private.jungle_v2_round_div(w::bigint*(case when fdraw%2=1 then 1 else -1 end)*(44+(fdraw%20)::int),100)::int end;
    px:=6500+(jitter%401)::int-200;pz:=vk_private.jungle_v2_center(c,len,px)+po;
    props:=props||jsonb_build_array(jsonb_build_object('id',1000+room_index*16,'kind','fuel','x',px,'z',pz,'radius',400));
    po:=case when lap=0 and scene_index%2=0 then (mdraw%501)::int-250 else vk_private.jungle_v2_round_div(w::bigint*(case when mdraw%2=1 then 1 else -1 end)*(38+(mdraw%18)::int),100)::int end;
    n:=(n*48271)%2147483647;px:=24900+(n%401)::int-200;pz:=vk_private.jungle_v2_center(c,len,px)+po;
    props:=props||jsonb_build_array(jsonb_build_object('id',1000+room_index*16+1,'kind','film','x',px,'z',pz,'radius',320));
    for j in 0..(lap+1) loop
     n:=(n*48271)%2147483647;r:=n;px:=rockbases[j+1]+(r%601)::int-300;
     side:=case when r%2=1 then 1 else -1 end;pct:=case when lap=2 and j=2 then (r%15)::int else 45+(r%18)::int end;
     po:=vk_private.jungle_v2_round_div(w::bigint*side*pct,100)::int;pz:=vk_private.jungle_v2_center(c,len,px)+po;
     n:=(n*48271)%2147483647;pr:=380+lap*70+(n%121)::int;
     props:=props||jsonb_build_array(jsonb_build_object('id',1000+room_index*16+jsonb_array_length(props),'kind','rock','x',px,'z',pz,'radius',pr));
    end loop;
   end if;
   plans:=plans||jsonb_build_array(jsonb_build_object('roomIndex',room_index,'lap',lap,'scene',scene_name,'len',len,'halfWidth',w,'cameraWidth',cam,'centerline',c,'animals',animals,'props',props));
  end loop;
 end loop;
 return plans;
end $$;
revoke all on function vk_private.jungle_v2_plan(integer) from public,anon,authenticated;

-- Authoritative fixed-step simulation. Scores, target IDs, fuel, film and
-- outcome are derived exclusively by replaying validated drive/photo input.
create function vk_private.jungle_v2_replay(p_seed integer,p_events jsonb,p_elapsed integer) returns jsonb
language plpgsql immutable set search_path=pg_catalog as $$
declare
 plan jsonb; r jsonb; a jsonb; e jsonb; ev integer; n_events integer; final_tick boolean; et integer;k text;num numeric;
 tick integer:=0;entered integer:=0;room_idx integer:=0;loaded integer:=-1;status text:='running';
 x integer:=500;lat integer:=0;vx integer:=64;vz integer:=0;steer integer:=0;throttle integer:=0;
 film integer:=21;fuel integer:=320000;score integer:=0;photo_count integer:=0;collision_count integer:=0;supply_count integer:=0;captured integer[]:='{}';
 props_seen integer[]:='{}';animal_seen integer[]:='{}';shore_at integer:=-10000;last_drive integer:=-10000;last_photo integer:=-10000;prev integer:=-1;
 len integer;half_width integer;limit_z integer;center integer[];lap integer;cam integer;forward_v integer;side_v integer;next_x integer;next_lat integer;debit integer;world_z integer;
 prop_n integer;prop_ids integer[];prop_kinds text[];prop_x integer[];prop_z integer[];prop_radius integer[];
 animal_n integer;animal_ids integer[];animal_x integer[];animal_z integer[];animal_open integer[];animal_duration integer[];
 animal_rise integer[];animal_fall integer[];animal_phase integer[];animal_radius integer[];
 j integer;id integer;age integer;em integer;ax integer;ay integer;az integer;aim_y integer;u integer;v integer;
 target_u integer;target_v integer;dx integer;dy integer;d2 integer;box_w integer;box_h integer;ow integer;oh integer;coverage integer;radius integer;base integer;pts integer;best integer;best_id integer;best_dist integer;
begin
 if p_seed is null or p_seed not between 1 and 2147483646 or p_elapsed is null or p_elapsed<0 or p_elapsed>720000 or p_elapsed%50<>0
  or p_events is null or jsonb_typeof(p_events)<>'array' or octet_length(p_events::text)>1048576 then return null;end if;
 n_events:=jsonb_array_length(p_events);if n_events>8000 then return null;end if;
 plan:=vk_private.jungle_v2_plan(p_seed);
 for ev in 0..n_events loop
  final_tick:=ev=n_events;
  if final_tick then et:=p_elapsed;
  else
   e:=p_events->ev;
   if jsonb_typeof(e)<>'object' or coalesce(jsonb_typeof(e->'t'),'')<>'number' or coalesce(jsonb_typeof(e->'kind'),'')<>'string' then return null;end if;
   num:=(e->>'t')::numeric;if num<>trunc(num) or num not between 0 and p_elapsed then return null;end if;
   et:=num::integer;if et%50<>0 or et<prev or et<tick then return null;end if;prev:=et;
  end if;
  while tick<et and status='running' loop
   if loaded<>room_idx then
    r:=plan->room_idx;len:=(r->>'len')::int;half_width:=(r->>'halfWidth')::int;limit_z:=half_width-675;
    select array_agg(value::integer order by ordinality) into center from jsonb_array_elements_text(r->'centerline') with ordinality;
    select count(*),array_agg((value->>'id')::int order by ordinality),array_agg(value->>'kind' order by ordinality),array_agg((value->>'x')::int order by ordinality),array_agg((value->>'z')::int order by ordinality),array_agg((value->>'radius')::int order by ordinality)
      into prop_n,prop_ids,prop_kinds,prop_x,prop_z,prop_radius from jsonb_array_elements(r->'props') with ordinality;
    select count(*),array_agg((value->>'id')::int order by ordinality),array_agg((value->>'x')::int order by ordinality),array_agg((value->>'z')::int order by ordinality),array_agg((value->>'open')::int order by ordinality),
      array_agg((value->>'close')::int-(value->>'open')::int order by ordinality),array_agg((value->>'rise')::int order by ordinality),array_agg((value->>'fall')::int order by ordinality),
      array_agg((value->>'phase')::int order by ordinality),array_agg((value->>'waterRadius')::int order by ordinality)
      into animal_n,animal_ids,animal_x,animal_z,animal_open,animal_duration,animal_rise,animal_fall,animal_phase,animal_radius
      from jsonb_array_elements(r->'animals') with ordinality;
    loaded:=room_idx;
   end if;
   tick:=tick+50;
   forward_v:=64+vk_private.jungle_v2_round_div((case when throttle>=0 then 54 else 96 end)::bigint*throttle,100)::int;
   side_v:=vk_private.jungle_v2_round_div(65::bigint*steer,100)::int;
   vx:=vx+greatest(-4,least(4,forward_v-vx));vz:=vz+greatest(-7,least(7,side_v-vz));
   next_x:=x+vx;next_lat:=lat+vz;x:=greatest(250,least(next_x,len));if next_x<250 then vx:=0;end if;
   lat:=greatest(-limit_z,least(limit_z,next_lat));
   debit:=50+vk_private.jungle_v2_round_div(greatest(0,throttle)::bigint*60,100)::int+
     vk_private.jungle_v2_round_div(greatest(0,-throttle)::bigint*25,100)::int+vk_private.jungle_v2_round_div(abs(steer)::bigint*5,100)::int;
   fuel:=greatest(0,fuel-debit);
   if next_lat<>lat then
    vz:=0;if tick-shore_at>=1200 then shore_at:=tick;fuel:=greatest(0,fuel-6000);vx:=vk_private.jungle_v2_round_div(vx::bigint*45,100)::int;collision_count:=collision_count+1;end if;
   end if;
   world_z:=vk_private.jungle_v2_center(center,len,x)+lat;
   for j in 1..prop_n loop
    id:=prop_ids[j];
    if id=any(props_seen) or not vk_private.jungle_v2_collides(x-prop_x[j],world_z-prop_z[j],prop_radius[j]) then continue;end if;
    props_seen:=array_append(props_seen,id);
    case prop_kinds[j]
     when 'rock' then fuel:=greatest(0,fuel-16000);vx:=vk_private.jungle_v2_round_div(vx::bigint*45,100)::int;collision_count:=collision_count+1;
     when 'fuel' then fuel:=least(320000,fuel+42000);supply_count:=supply_count+1;
     else film:=least(21,film+5);supply_count:=supply_count+1;
    end case;
   end loop;
   for j in 1..animal_n loop
    id:=animal_ids[j];if animal_radius[j]<=0 or id=any(animal_seen) then continue;end if;
    age:=tick-entered-animal_open[j];em:=vk_private.jungle_v2_emerge(age,animal_duration[j],animal_rise[j],animal_fall[j]);if em<450 then continue;end if;
    ax:=animal_x[j]+vk_private.jungle_v2_round_div(animal_phase[j]::bigint*em*300,1000)::int;
    if vk_private.jungle_v2_collides(x-ax,world_z-animal_z[j],animal_radius[j]) then
     animal_seen:=array_append(animal_seen,id);fuel:=greatest(0,fuel-11000);vx:=vk_private.jungle_v2_round_div(vx::bigint*45,100)::int;collision_count:=collision_count+1;
    end if;
   end loop;
   if fuel<=0 then status:='stalled';exit;end if;
   if next_x>=len then
    if room_idx=17 then status:='completed';exit;end if;
    room_idx:=room_idx+1;entered:=tick;x:=500;
    limit_z:=(plan->room_idx->>'halfWidth')::int-675;lat:=greatest(-limit_z,least(limit_z,lat));shore_at:=-10000;
   end if;
   if tick>=720000 then status:='timeout';exit;end if;
  end loop;
  if final_tick then exit;end if;
  if status<>'running' then return null;end if;
  k:=e->>'kind';
  if k='drive' then
   if e-'kind'-'t'-'steer'-'throttle'<>'{}'::jsonb or coalesce(jsonb_typeof(e->'steer'),'')<>'number' or coalesce(jsonb_typeof(e->'throttle'),'')<>'number' or tick-last_drive<100 then return null;end if;
   num:=(e->>'steer')::numeric;if num<>trunc(num) or num not between -100 and 100 then return null;end if;steer:=num::int;
   num:=(e->>'throttle')::numeric;if num<>trunc(num) or num not between -100 and 100 then return null;end if;throttle:=num::int;last_drive:=tick;
  elsif k='photo' then
   if e-'kind'-'t'-'u'-'v'<>'{}'::jsonb or coalesce(jsonb_typeof(e->'u'),'')<>'number' or coalesce(jsonb_typeof(e->'v'),'')<>'number' or tick-last_photo<400 or film<=0 then return null;end if;
   num:=(e->>'u')::numeric;if num<>trunc(num) or num not between 0 and 1600 then return null;end if;u:=num::int;
   num:=(e->>'v')::numeric;if num<>trunc(num) or num not between 0 and 900 then return null;end if;v:=num::int;
   film:=film-1;photo_count:=photo_count+1;last_photo:=tick;best:=0;best_id:=-1;best_dist:=2147483647;
   r:=plan->room_idx;lap:=(r->>'lap')::int;cam:=(r->>'cameraWidth')::int;len:=(r->>'len')::int;base:=1000+lap*100;
   for a in select value from jsonb_array_elements(r->'animals') loop
    id:=(a->>'id')::int;if id=any(captured) then continue;end if;
    age:=tick-entered-(a->>'open')::int;em:=vk_private.jungle_v2_emerge(age,(a->>'close')::int-(a->>'open')::int,(a->>'rise')::int,(a->>'fall')::int);
    if em<300 then continue;end if;
    ax:=(a->>'x')::int+case when (a->>'water')::bool then vk_private.jungle_v2_round_div((a->>'phase')::bigint*em*300,1000)::int else 0 end;
    ay:=(a->>'y')::int;az:=(a->>'z')::int;
    aim_y:=ay+vk_private.jungle_v2_round_div((a->>'aimY')::bigint*(500+em/2),1000)::int;
    dx:=ax-len/2;
    target_u:=800+vk_private.jungle_v2_round_div((35::bigint*dx-12::bigint*az)*1600,37::bigint*cam)::int;
    target_v:=450-vk_private.jungle_v2_round_div((36::bigint*dx+148::bigint*(aim_y-1100)+105::bigint*az)*1600,185::bigint*cam)::int;
    d2:=(u-target_u)*(u-target_u)+(v-target_v)*(v-target_v);
    box_w:=greatest(12,vk_private.jungle_v2_round_div((a->>'photoW')::bigint*1600,cam)::int);
    box_h:=greatest(12,vk_private.jungle_v2_round_div((a->>'photoH')::bigint*1600,cam)::int);
    ow:=greatest(0,least(2*u+216,2*target_u+box_w)-greatest(2*u-216,2*target_u-box_w));
    oh:=greatest(0,least(2*v+144,2*target_v+box_h)-greatest(2*v-144,2*target_v-box_h));
    coverage:=greatest(0,least(1000,(ow*oh*1000)/(4*box_w*box_h)));radius:=(a->>'focusPx')::int-2*lap;
    pts:=case when coverage>=950 and d2<=radius*radius and em>=800 and age<=(a->>'rise')::int+(array[1250,1050,850])[lap+1] then base
      when coverage>=850 and d2<=(radius+15)*(radius+15) and em>=600 then vk_private.jungle_v2_round_div(base::bigint*8,10)::int
      when coverage>=650 and d2<=(radius+34)*(radius+34) and em>=450 then vk_private.jungle_v2_round_div(base::bigint*6,10)::int
      when coverage>=420 and d2<=(radius+58)*(radius+58) then vk_private.jungle_v2_round_div(base::bigint*35,100)::int
      else 0 end;
    if pts>0 and (pts>best or pts=best and (d2<best_dist or d2=best_dist and id<best_id)) then best:=pts;best_dist:=d2;best_id:=id;end if;
   end loop;
   if best>0 then score:=score+best;captured:=array_append(captured,best_id);end if;
  else return null;end if;
 end loop;
 return jsonb_build_object('status',status,'t',tick,'roomIndex',room_idx,'x',x,'lateral',lat,'vx',vx,'vz',vz,
  'film',film,'fuel',fuel,'score',score,'captured',cardinality(captured),'photosTaken',photo_count,'collisions',collision_count,'supplies',supply_count);
end $$;
revoke all on function vk_private.jungle_v2_replay(integer,jsonb,integer) from public,anon,authenticated;

-- Same locked profile serializes legacy/V2 starts, completion or retry.
-- A player already mid-legacy expedition remains eligible to finish that token.
alter function public.vk_jungle_start() rename to vk_jungle_start_legacy_impl;
revoke all on function public.vk_jungle_start_legacy_impl() from public,anon,authenticated;
create function public.vk_jungle_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();begin
 if exists(select 1 from vk_private.online_settings where id and jungle_v2_enabled) then
  return jsonb_build_object('status','upgrade_required');
 end if;
 if exists(select 1 from vk_private.jungle_v2_runs where user_id=p.user_id and status='active' and expires_at>clock_timestamp()) then
  return jsonb_build_object('status','v2_active');
 end if;
 return public.vk_jungle_start_legacy_impl();
end $$;
create function public.vk_jungle_v2_status() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();begin
 return jsonb_build_object('enabled',coalesce((select jungle_v2_enabled from vk_private.online_settings where id),false),'protocol',2);
end $$;
create function public.vk_jungle_v2_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_v2_runs;last_end timestamptz;st text;
begin
 if not coalesce((select jungle_v2_enabled from vk_private.online_settings where id),false) then return jsonb_build_object('status','disabled');end if;
 update vk_private.jungle_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 if exists(select 1 from vk_private.jungle_runs where user_id=p.user_id and status='active') then return jsonb_build_object('status','legacy_active');end if;
 update vk_private.jungle_v2_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 select * into r from vk_private.jungle_v2_runs where user_id=p.user_id and status='active';
 if found then st:='active';else
  select greatest((select max(ended_at) from vk_private.jungle_runs where user_id=p.user_id),(select max(ended_at) from vk_private.jungle_v2_runs where user_id=p.user_id)) into last_end;
  if last_end>t-interval '10 seconds' then return jsonb_build_object('status','cooldown','remainingSeconds',ceil(extract(epoch from last_end+interval '10 seconds'-t))::int);end if;
  insert into vk_private.jungle_v2_runs(user_id,seed,started_at,expires_at) values(p.user_id,1+floor(random()*2147483646)::int,t,t+interval '30 minutes') returning * into r;st:='started';
 end if;
 return jsonb_build_object('status',st,'token',r.token,'seed',r.seed,'durationMs',720000,'protocol',2);
end $$;
create function public.vk_jungle_v2_complete(p_token uuid,p_events jsonb,p_elapsed integer) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_v2_runs;result jsonb;v_score int;award int;st text;first_pin boolean;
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
  award:=case when v_score>=26000 then 100 when v_score>=18600 then 75 when v_score>=11200 then 50 when v_score>0 then 25 else 0 end;
  first_pin:=v_score>0 and not ('jungle-cruise-safari-pin'=any(p.pins));
  if first_pin then
   p.pins:=array_append(p.pins,'jungle-cruise-safari-pin');
   if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,'jungle-cruise-safari-pin');p.active_pin:=coalesce(p.active_pin,'jungle-cruise-safari-pin');end if;
  end if;
  if v_score>0 and not ('jungle-cruise-safari-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'jungle-cruise-safari-pin');end if;
  update vk_private.jungle_v2_runs set status='completed',ended_at=t,score=v_score,coins_awarded=award,first_pin_awarded=first_pin,elapsed_ms=p_elapsed,captured=(result->>'captured')::int,photos=(result->>'photosTaken')::int where token=r.token returning * into r;
  update vk_private.profiles set coins=coins+award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
  if v_score>0 then insert into vk_private.jungle_v2_best(user_id,score,completed_at) values(p.user_id,v_score,t) on conflict(user_id) do update set score=excluded.score,completed_at=excluded.completed_at where jungle_v2_best.score<excluded.score;end if;
  st:='completed';
 end if;
 if st in ('completed','already_completed') then return jsonb_build_object('status',st,'protocol',2,'score',r.score,'elapsedMs',r.elapsed_ms,'captured',r.captured,'photosTaken',r.photos,'coinsAwarded',r.coins_awarded,'firstPinAwarded',r.first_pin_awarded,'profile',vk_private.payload(p));end if;
 return jsonb_build_object('status',st);
end $$;
create function public.vk_jungle_v2_abort(p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_v2_runs;st text;begin
 select * into r from vk_private.jungle_v2_runs where token=p_token and user_id=p.user_id;
 if not found then st:='invalid';elsif r.status='completed' then st:='already_completed';elsif r.status<>'active' then st:=r.status;
 elsif t>=r.expires_at then update vk_private.jungle_v2_runs set status='expired',ended_at=expires_at where token=r.token;st:='expired';
 else update vk_private.jungle_v2_runs set status='aborted',ended_at=t where token=r.token;st:='aborted';end if;
 return jsonb_build_object('status',st);
end $$;
create function public.vk_jungle_v2_leaderboard() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();begin
 return (select coalesce(jsonb_agg(to_jsonb(q) order by q.rank),'[]'::jsonb) from (
 select row_number() over(order by b.score desc,b.completed_at,b.user_id) rank,vk_private.social_nickname(g.avatar) nickname,b.score
 from vk_private.jungle_v2_best b join vk_private.profiles g using(user_id) where g.suspended_at is null and g.avatar is not null and not vk_private.social_blocked(p.user_id,b.user_id)
 order by b.score desc,b.completed_at,b.user_id limit 20) q);
end $$;
revoke all on function public.vk_jungle_start(),public.vk_jungle_v2_status(),public.vk_jungle_v2_start(),public.vk_jungle_v2_complete(uuid,jsonb,integer),public.vk_jungle_v2_abort(uuid),public.vk_jungle_v2_leaderboard() from public,anon,authenticated;
grant execute on function public.vk_jungle_start(),public.vk_jungle_v2_status(),public.vk_jungle_v2_start(),public.vk_jungle_v2_complete(uuid,jsonb,integer),public.vk_jungle_v2_abort(uuid),public.vk_jungle_v2_leaderboard() to authenticated;
commit;
