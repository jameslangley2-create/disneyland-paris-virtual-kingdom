-- Pirates Treasure Room: one key earned and one chest opening per London
-- calendar day; all account wallet/ownership updates remain server-authoritative.
begin;
create function vk_private.london_day(t timestamptz) returns date
language sql stable set search_path=pg_catalog as $$
 select (t at time zone 'Europe/London')::date
$$;
create function vk_private.london_next_midnight(t timestamptz) returns timestamptz
language sql stable set search_path=pg_catalog as $$
 select ((vk_private.london_day(t)+1)::timestamp without time zone at time zone 'Europe/London')
$$;
revoke all on function vk_private.london_day(timestamptz),vk_private.london_next_midnight(timestamptz) from public,anon,authenticated;

alter table vk_private.fireworks_progress add column last_qualifying_key_day date;
-- Existing earned/unspent keys remain exactly as recorded. Previously
-- completed qualifying shows, including earlier today, set the initial daily
-- marker; no credits, keys or new collectibles are backfilled.
-- Marker-only rows cover early players whose qualifying run predates the
-- progression table. Include the verified personal-best ledger if its run
-- was pruned. Existing counters and banked keys are never changed.
insert into vk_private.fireworks_progress(user_id,shows,gold_shows,keys_earned,last_qualifying_key_day)
select user_id,0,0,0,max(vk_private.london_day(qualified_at)) from (
 select user_id,ended_at as qualified_at from vk_private.fireworks_runs where status='completed' and score>=30000
 union all
 select user_id,completed_at from vk_private.fireworks_best where score>=30000
) qualifying group by user_id
on conflict(user_id) do update set last_qualifying_key_day=excluded.last_qualifying_key_day;
insert into vk_private.clothing_catalog(id,slot,style,price,color,kit)
 values('pirate-treasure-hat','hat','pirate tricorn',0,null,null);

create or replace function vk_private.fireworks_progress_payload(p vk_private.profiles) returns jsonb
language sql volatile set search_path=pg_catalog as $$
select jsonb_build_object('best',coalesce(b.score,0),'hasPlayed',b.user_id is not null,
 'shows',coalesce(g.shows,0),'goldShows',coalesce(g.gold_shows,0),
 'keys',coalesce(g.keys_earned-g.chests_opened,0),'chestsOpened',coalesce(g.chests_opened,0),
 'perfectStreak',case when exists(select 1 from vk_private.fireworks_runs r where r.user_id=p.user_id and r.status='active' and r.expires_at<=u.current_time) then 0 else coalesce(g.perfect_streak,0) end,
 'championHatOwned','wear:fireworks-champion-hat'=any(p.owned_items),
 'keyEarnedToday',coalesce(g.last_qualifying_key_day=vk_private.london_day(u.current_time),false),
 'nextKeyAt',vk_private.london_next_midnight(u.current_time),
 'pins',to_jsonb(array(select id from unnest(p.pins) as id where id in
 ('fireworks-bronze-medal','fireworks-silver-medal','fireworks-gold-medal','fireworks-champion-pin','fireworks-treasure-pin'))))
from (select p.user_id as user_id,clock_timestamp() as current_time) u
left join vk_private.fireworks_progress g using(user_id)
left join vk_private.fireworks_best b using(user_id);
$$;
revoke execute on function vk_private.fireworks_progress_payload(vk_private.profiles) from public,anon,authenticated;

create or replace function public.vk_fireworks_complete(p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;
 result text;v_score integer;v_tier text;award integer;first_pin boolean; g vk_private.fireworks_progress; old_best integer; v_new_best boolean; medal_ids text[]:='{}'; earned_pins text[]:='{}'; v_key_awarded boolean; v_hat_awarded boolean:=false; pin_id text; day_key date;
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
  select score into old_best from vk_private.fireworks_best where user_id=p.user_id;
  v_new_best:=old_best is null or v_score>old_best;
  day_key:=vk_private.london_day(t);
  -- Durable daily marker prevents a second key even if older ledger rows
  -- have been pruned. The same locked profile serializes all reward RPCs.
  v_key_awarded:=v_score>=30000 and not exists(select 1 from vk_private.fireworks_progress
    where user_id=p.user_id and last_qualifying_key_day=day_key);
  insert into vk_private.fireworks_progress(user_id,shows,gold_shows,keys_earned,perfect_streak,last_qualifying_key_day)
   values(p.user_id,1,case when v_score>=27000 then 1 else 0 end,case when v_key_awarded then 1 else 0 end,case when v_score=36000 then 1 else 0 end,case when v_score>=30000 then day_key else null end)
   on conflict(user_id) do update set shows=fireworks_progress.shows+1,
    gold_shows=fireworks_progress.gold_shows+excluded.gold_shows,keys_earned=fireworks_progress.keys_earned+excluded.keys_earned,
    perfect_streak=case when v_score=36000 then least(5,fireworks_progress.perfect_streak+1) else 0 end,
    last_qualifying_key_day=case when v_score>=30000 then day_key else fireworks_progress.last_qualifying_key_day end
   returning * into g;
  -- Only a newly completed verified 36,000 run advances the consecutive streak.
  -- The canonical wardrobe item is granted once and survives later resets.
  if g.perfect_streak=5 and not ('wear:fireworks-champion-hat'=any(p.owned_items)) then
   p.owned_items:=array_append(p.owned_items,'wear:fireworks-champion-hat');
   v_hat_awarded:=true;
  end if;
  -- Previous personal best counts for the medal collection; keys and gold-show
  -- count are earned on new runs after this release.
  if greatest(v_score,coalesce(old_best,0))>=11000 then medal_ids:=array_append(medal_ids,'fireworks-bronze-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=19000 then medal_ids:=array_append(medal_ids,'fireworks-silver-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=27000 then medal_ids:=array_append(medal_ids,'fireworks-gold-medal');end if;
  if g.gold_shows>=10 then medal_ids:=array_append(medal_ids,'fireworks-champion-pin');end if;
  foreach pin_id in array medal_ids loop
   if not (pin_id=any(p.pins)) then
    p.pins:=array_append(p.pins,pin_id);earned_pins:=array_append(earned_pins,pin_id);
    if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,pin_id);p.active_pin:=coalesce(p.active_pin,pin_id);end if;
   end if;
   if not (pin_id=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,pin_id);end if;
  end loop;
  update vk_private.fireworks_runs set status='completed',ended_at=t,score=v_score,tier=v_tier,coins_awarded=award,first_pin_awarded=first_pin,new_best=v_new_best,key_awarded=v_key_awarded,progress_pins=earned_pins,champion_hat_awarded=v_hat_awarded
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
   'coinsAwarded',r.coins_awarded,'firstPinAwarded',r.first_pin_awarded,'leaderboard',vk_private.fireworks_leaderboard(p.user_id),
   'newBest',r.new_best,'keyAwarded',r.key_awarded,'newPins',to_jsonb(r.progress_pins),'championHatAwarded',r.champion_hat_awarded,'progress',vk_private.fireworks_progress_payload(p));
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end; $$;
-- Only the existing authoritative profile may initiate a treasure opening.
-- This path is independent of the fireworks feature switch so banked keys
-- remain usable if the fireworks attraction is temporarily unavailable.
create function vk_private.pirates_identity() returns vk_private.profiles
language plpgsql set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();p vk_private.profiles;
begin
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null or not coalesce(p.avatar->>'starter' in ('park','explorer','classic'),false)
 then raise exception 'Create your park character first' using errcode='42501';end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501';end if;
 return p;
end; $$;

-- Store each account's original daily result. No client seed, reward, date,
-- pin, wallet amount or wearable ID is accepted as an argument.
create table vk_private.pirates_treasure_openings(
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 opening_day date not null,
 chest_number smallint not null check(chest_number between 1 and 5),
 opened_at timestamptz not null,
 kind text not null check(kind in ('normal','rare','ultra')),
 coins integer not null,
 pin_id text,
 wear_id text,
 primary key(user_id,opening_day),
 check ((kind='normal' and coins=100 and pin_id is null and wear_id is null)
 or (kind='rare' and coins=250 and wear_id is null)
 or (kind='ultra' and coins=0 and pin_id is null and wear_id is not null and wear_id='pirate-treasure-hat'))
);
alter table vk_private.pirates_treasure_openings enable row level security;
revoke all on vk_private.pirates_treasure_openings from public,anon,authenticated;

-- gen_random_uuid() uses PostgreSQL's secure random source; the first
-- four UUID bytes are random (version and variant bits occur later).
-- Rejection sampling avoids modulo bias for both the 100-way tier draw
-- and random eligible pin selection.
create function vk_private.pirates_random_below(n integer) returns integer
language plpgsql volatile set search_path=pg_catalog as $$
declare bytes bytea;v bigint;ceiling bigint;
begin
 if n is null or n<1 or n>1000000 then raise exception 'Invalid random bound';end if;
 ceiling:=(4294967296::bigint/n)*n;
 loop
  bytes:=decode(replace(gen_random_uuid()::text,'-',''),'hex');
  v:=get_byte(bytes,0)::bigint*16777216+get_byte(bytes,1)::bigint*65536+get_byte(bytes,2)::bigint*256+get_byte(bytes,3)::bigint;
  if v<ceiling then return (v%n)::integer;end if;
 end loop;
end; $$;

-- Explicit standard open-edition pool, matching the guide's shared data.
-- Ignore a withdrawn or repriced SKU, and any already owned in either
-- canonical pins/owned_items. No limited, seasonal, quest, legacy or
-- achievement pin can enter a rare drop.
create function vk_private.pirates_pin_pool(p vk_private.profiles) returns text[]
language sql stable set search_path=pg_catalog as $$
 select coalesce(array_agg(c.id order by c.id),'{}'::text[]) from vk_private.pin_catalog c
 where c.price=50 and c.id in (
  'vmk-aladdin-pin','vmk-alice-wonderland-pin','vmk-autopia-pin','vmk-blank-pin','vmk-cinderella-pin','vmk-disney-mgm-studio-pin','vmk-animal-kingdom-pin','vmk-california-adventure-pin','vmk-dumbo-pin','vmk-epcot-pin','vmk-fantasyland-castle-pin','vmk-hong-kong-fantasyland-pin','vmk-hong-kong-main-street-pin','main-street-usa-pin','disney-co-toy-pin','candy-palace-pin','caseys-hotdog-pin','storybook-store-pin','castle-pin','cafe-pin','gifts-pin','bakery-pin')
 and not(c.id=any(p.pins)) and not(c.id=any(p.owned_items))
$$;
create function vk_private.pirates_opening_payload(r vk_private.pirates_treasure_openings) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select case when r.user_id is null then null else jsonb_build_object(
  'chestNumber',r.chest_number,'kind',r.kind,'coins',r.coins,'pinId',r.pin_id,'wearId',r.wear_id) end
$$;
create function vk_private.pirates_progress_payload(p vk_private.profiles,t timestamptz) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select jsonb_build_object(
  'keys',coalesce(g.keys_earned-g.chests_opened,0),
  'openedToday',o.user_id is not null,
  'available',o.user_id is null and coalesce(g.keys_earned-g.chests_opened,0)>0,
  'day',vk_private.london_day(t),'nextAt',vk_private.london_next_midnight(t),
  'opening',vk_private.pirates_opening_payload(o))
 from (select p.user_id as user_id) u
 left join vk_private.fireworks_progress g using(user_id)
 left join vk_private.pirates_treasure_openings o on o.user_id=u.user_id and o.opening_day=vk_private.london_day(t)
$$;
revoke all on function vk_private.pirates_identity(),vk_private.pirates_random_below(integer),
 vk_private.pirates_pin_pool(vk_private.profiles),vk_private.pirates_opening_payload(vk_private.pirates_treasure_openings),
 vk_private.pirates_progress_payload(vk_private.profiles,timestamptz) from public,anon,authenticated;

create function public.vk_pirates_treasure_progress() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();
begin return vk_private.pirates_progress_payload(p,clock_timestamp());end; $$;

create function public.vk_pirates_treasure_open(p_chest integer) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();
 day_key date:=vk_private.london_day(t);r vk_private.pirates_treasure_openings;g vk_private.fireworks_progress;
 outcome text;draw integer;kind text;coins_award integer;pin_id text;wear_id text;pool text[];
begin
 if p_chest is null or p_chest not between 1 and 5 then outcome:='invalid';
 else
  select * into r from vk_private.pirates_treasure_openings where user_id=p.user_id and opening_day=day_key;
  if found then outcome:='already_opened';
  else
   select * into g from vk_private.fireworks_progress where user_id=p.user_id for update;
   if not found or g.keys_earned<=g.chests_opened then outcome:='no_key';
   else
    draw:=vk_private.pirates_random_below(100);
    if draw<80 then kind:='normal';coins_award:=100;
    elsif draw>=98 and not('wear:pirate-treasure-hat'=any(p.owned_items)) then
     kind:='ultra';coins_award:=0;wear_id:='pirate-treasure-hat';
     p.owned_items:=array_append(p.owned_items,'wear:'||wear_id);
    else
     -- An already-owned ultra wearable converts to rare, not a duplicate.
     kind:='rare';coins_award:=250;pool:=vk_private.pirates_pin_pool(p);
     if cardinality(pool)>0 then
      pin_id:=pool[vk_private.pirates_random_below(cardinality(pool))+1];
      p.pins:=array_append(p.pins,pin_id);
      p.owned_items:=array_append(p.owned_items,pin_id);
      if cardinality(p.displayed_pins)<15 then
       p.displayed_pins:=array_append(p.displayed_pins,pin_id);p.active_pin:=coalesce(p.active_pin,pin_id);
      end if;
     end if;
    end if;
    -- Profile row lock serializes with purchases, fireworks rewards, and
    -- parallel chest calls. Ledger PK is an independent daily invariant.
    insert into vk_private.pirates_treasure_openings(user_id,opening_day,chest_number,opened_at,kind,coins,pin_id,wear_id)
     values(p.user_id,day_key,p_chest,t,kind,coins_award,pin_id,wear_id) returning * into r;
    update vk_private.fireworks_progress set chests_opened=chests_opened+1 where user_id=p.user_id;
    update vk_private.profiles set coins=coins+coins_award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,
      owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
    outcome:='opened';
   end if;
  end if;
 end if;
 return jsonb_build_object('status',outcome,'profile',vk_private.payload(p),'progress',vk_private.pirates_progress_payload(p,t),
  'reward',case when outcome in ('opened','already_opened') then vk_private.pirates_opening_payload(r) else null end);
end; $$;
revoke execute on function public.vk_pirates_treasure_progress(),public.vk_pirates_treasure_open(integer) from public,anon,authenticated;
grant execute on function public.vk_pirates_treasure_progress(),public.vk_pirates_treasure_open(integer) to authenticated;

-- Retire the old rooftop RPC without erasing the historical Castle Treasure
-- pin or spent-key ledger, including for older cached clients.
create or replace function public.vk_fireworks_open_chest(p_claim integer) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();
begin
 return jsonb_build_object('status','invalid','coinsAwarded',0,'pinAwarded',false,
  'profile',vk_private.payload(p),'progress',vk_private.fireworks_progress_payload(p));
end; $$;
create or replace function vk_private.social_look(a jsonb) returns jsonb
language sql immutable set search_path=pg_catalog as $$
 select coalesce(jsonb_object_agg(k,a->>k),'{}'::jsonb) from (values
    ('gender',array['male','female']),
    ('face',array['oval','angular','round']),
    ('skin',array['#f1c7a5','#ffdbbf','#d6a27e','#ba7959','#a96f4f','#865238','#70452f','#472b24']),
    ('eyes',array['brown','hazel','blue','green','grey']),
    ('hair',array['#503a32','#241b18','#a8753e','#d8c18a','#8b929c']),
    ('hairStyle',array['taper fade','classic','long','bun','spiky','curly','crop','bob','ponytail','side part','twin buns','curly bob','long curls','high curls','textured crop','slick back','layered waves','buzz cut','bald']),
    ('beard',array['none','stubble','moustache','goatee','full beard','heavy stubble','short boxed beard','circle beard','van dyke','handlebar moustache']),
    ('build',array['athletic','average','slim','muscular']),
    ('eyeShape',array['almond','soft','lifted']),
    ('eyeSize',array['medium','small','large']),
    ('brows',array['natural','bold','arched','fine']),
    ('nose',array['classic','button','broad']),
    ('earrings',array['none','studs','hoops']),
    ('freckles',array['none','light']),
    ('hat',array['none','round ears','rose ears','stitch ears','safari','backwards cap','navy cap','red cap','green cap','fireworks champion hat','pirate tricorn']),
    ('glasses',array['none','round','square','sunglasses']),
    ('outfitStyle',array['varsity','field','letter','hoodie','breton','sweater','adventurer','royal','classic']),
    ('bottoms',array['jeans','cargo trousers','shorts','skirt','chinos']),
    ('shoes',array['trainers','boots','high tops']),
    ('outfit',array['#21395c','#63633d','#b02132','#207577','#943843','#c39740','#465f44','#654076','#375570','#385b78']),
    ('trousers',array['#486987','#ac956a','#527295','#543854','#9c8c74','#303b4a'])
 ) as cosmetics(k,allowed)
 where a->>k=any(allowed)
$$;
revoke all on function vk_private.social_look(jsonb) from public,anon,authenticated;
-- Extend the existing authenticated room-scoped social pilot to the public
-- shop/lobby interiors and walkable fireworks terrace. No private profile,
-- chat history, RLS policy, RPC grants, account data, or economy is altered.
-- Existing sync/chat/friend/report RPCs already scope by current zone.
alter table vk_private.social_presence
 drop constraint social_presence_zone_check,
 add constraint social_presence_zone_check check(zone in (
 'esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop','pirates-treasure-room'));
alter table vk_private.social_messages
 drop constraint social_messages_zone_check,
 add constraint social_messages_zone_check check(zone in (
 'esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop','pirates-treasure-room'));

create or replace function vk_private.social_valid_position(zone text,p jsonb,yaw double precision) returns boolean
language plpgsql immutable set search_path=pg_catalog as $$
declare x numeric;y numeric;z numeric;
begin
 if zone is null or zone not in ('esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop','pirates-treasure-room') 
 or p is null or jsonb_typeof(p)<>'object'
 or octet_length(p::text)>256 or coalesce(jsonb_typeof(p->'x'),'')<>'number'
 or coalesce(jsonb_typeof(p->'y'),'')<>'number' or coalesce(jsonb_typeof(p->'z'),'')<>'number'
 or yaw is null or not(yaw between -10000 and 10000) then return false;end if;
 x:=(p->>'x')::numeric;y:=(p->>'y')::numeric;z:=(p->>'z')::numeric;
 return y between 0 and case when zone='castle-gallery' then 4.25 when zone='pirates-treasure-room' then 4 else 3.1 end and case zone
 when 'esplanade' then x between -40 and 40 and z>54 and z<=145
 when 'park' then x between -40 and 40 and z between -119.5 and 54
 when 'village' then x>40 and x<=124 and z between 113 and 129
 when 'hotel-lobby' then x between 147.2 and 172.8 and z between -11 and 11
 when 'caseys' then x between 199.2 and 220.8 and z between -10 and 10
 when 'storybook' then x between 251.5 and 268.5 and z between -8.6 and 8.6
 when 'castle-gallery' then x between 293 and 327 and z between -18 and 18
 when 'castle-cavern' then x between 347 and 383 and z between -15 and 15
 when 'emporium' then x between 430 and 450 and z between -9 and 9
 when 'boutique' then x between 490 and 510 and z between -9 and 9
 when 'disney-co' then x between 540 and 560 and z between -9 and 9
 when 'candy-palace' then x between 590 and 610 and z between -9 and 9
 when 'fireworks-rooftop' then x between -9.5 and 9.5 and z between -8.33 and 4.83
 when 'pirates-treasure-room' then x between 646.65 and 673.35 and z between -13.35 and 13.35 and ((x-660)*(x-660)+z*z)<=13.55*13.55
 else false end;
end; $$;
-- Preserve private helper ACL; all callers go through the existing
-- identity-checked authenticated public RPC.

commit;
