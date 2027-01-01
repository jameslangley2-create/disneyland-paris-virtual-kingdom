-- Permit a maximum of two DISTINCT chest openings per London calendar day.
-- Historic opening receipts remain slot 1. No economic balances, rewards,
-- keys or historical results are rewritten; legacy RPC clients retain the
-- original one-opening UI and cannot accidentally spend a second key.
begin;
alter table vk_private.pirates_treasure_openings
 add column opening_number smallint not null default 1 check(opening_number between 1 and 2);
alter table vk_private.pirates_treasure_openings
 drop constraint pirates_treasure_openings_pkey,
 add primary key(user_id,opening_day,opening_number),
 add constraint pirates_treasure_unique_chest_per_day unique(user_id,opening_day,chest_number);

-- Preserve the old V1/V2 shape, including the first receipt and availability
-- semantics, for already-open tabs and ride/Safari reward projections.
create or replace function vk_private.pirates_progress_payload(p vk_private.profiles,t timestamptz) returns jsonb
language sql stable set search_path=pg_catalog as $$
 with totals as (
  select coalesce(g.keys_earned-g.chests_opened,0) as fire_keys,coalesce(b.keys_earned-b.chests_opened,0) as bonus_keys,
   coalesce(g.last_qualifying_key_day=vk_private.london_day(t),false) as fire_today,
   exists(select 1 from vk_private.treasure_bonus_awards a where a.user_id=p.user_id and a.source='safari' and a.earned_day=vk_private.london_day(t)) as safari_today,
   exists(select 1 from vk_private.treasure_bonus_awards a where a.user_id=p.user_id and a.source='snow-white' and a.earned_day=vk_private.london_day(t)) as snow_today,
   exists(select 1 from vk_private.treasure_bonus_awards a where a.user_id=p.user_id and a.source='small-world' and a.earned_day=vk_private.london_day(t)) as small_today
  from (select p.user_id as user_id) u
  left join vk_private.fireworks_progress g using(user_id)
  left join vk_private.treasure_bonus_progress b using(user_id)
 )
 select jsonb_build_object(
  'keys',a.fire_keys+a.bonus_keys,'fireworksKeys',a.fire_keys,'bonusKeys',a.bonus_keys,
  'openedToday',o.user_id is not null,'available',o.user_id is null and (a.fire_keys+a.bonus_keys)>0,
  'day',vk_private.london_day(t),'nextAt',vk_private.london_next_midnight(t),'opening',vk_private.pirates_opening_payload(o),
  'earnedToday',jsonb_build_object('fireworks',a.fire_today,'safari',a.safari_today,'snow-white',a.snow_today,'small-world',a.small_today),
  'dailyEarnedCount',a.fire_today::integer+a.safari_today::integer+a.snow_today::integer+a.small_today::integer,'dailyEarnLimit',4)
 from totals a left join lateral (
  select * from vk_private.pirates_treasure_openings o0
  where o0.user_id=p.user_id and o0.opening_day=vk_private.london_day(t)
  order by opening_number limit 1
 ) o on true
$$;
revoke all on function vk_private.pirates_progress_payload(vk_private.profiles,timestamptz) from public,anon,authenticated;

-- Current UI receives all today's canonical receipts and exact remaining slots.
create function vk_private.pirates_progress_payload_v3(p vk_private.profiles,t timestamptz) returns jsonb
language sql stable set search_path=pg_catalog as $$
 with a as (
  select vk_private.pirates_progress_payload(p,t) as legacy,
   coalesce((select jsonb_agg(vk_private.pirates_opening_payload(o) order by o.opening_number)
    from vk_private.pirates_treasure_openings o
    where o.user_id=p.user_id and o.opening_day=vk_private.london_day(t)),'[]'::jsonb) openings
 ), b as (
  select legacy,openings,jsonb_array_length(openings) n,(legacy->>'keys')::integer keys from a
 )
 select legacy||jsonb_build_object(
  'openedToday',n>0,'available',n<2 and keys>0,
  'opening',case when n>0 then openings->(n-1) else null end,
  'openings',openings,'dailyOpenLimit',2,'dailyOpeningsUsed',n,
  'dailyOpeningsRemaining',2-n,'availableOpenings',least(keys,2-n)) from b
$$;
revoke all on function vk_private.pirates_progress_payload_v3(vk_private.profiles,timestamptz) from public,anon,authenticated;

-- All versions take the same profile row lock FIRST. This serializes chest
-- attempts with key awards, wallet mutations and one another. The second
-- slot can only be spent via V3. A (day,chest) receipt retry is idempotent,
-- including across the UK midnight boundary; a stale day with no receipt
-- may never spend a new day's key.
create function vk_private.pirates_treasure_open_internal(p_chest integer,p_day date,v3 boolean,include_hm boolean) returns jsonb
language plpgsql set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();
 day_key date:=vk_private.london_day(t);r vk_private.pirates_treasure_openings;g vk_private.fireworks_progress;bonus vk_private.treasure_bonus_progress;
 outcome text;draw integer;kind text;coins_award integer;pin_id text;wear_id text;pool text[];used integer;
begin
 if p_chest is null or p_chest not between 1 and 5 or (v3 and p_day is null) then outcome:='invalid';
 else
  if v3 then
   select * into r from vk_private.pirates_treasure_openings
    where user_id=p.user_id and opening_day=p_day and chest_number=p_chest;
  else
   select * into r from vk_private.pirates_treasure_openings
    where user_id=p.user_id and opening_day=day_key order by opening_number limit 1;
  end if;
  if found then outcome:='already_opened';
  elsif v3 and p_day<>day_key then outcome:='day_changed';
  else
   select count(*)::integer into used from vk_private.pirates_treasure_openings
    where user_id=p.user_id and opening_day=day_key;
   if used>=2 or (not v3 and used>=1) then outcome:='daily_limit';
   else
    select * into g from vk_private.fireworks_progress where user_id=p.user_id for update;
    select * into bonus from vk_private.treasure_bonus_progress where user_id=p.user_id for update;
    if coalesce(g.keys_earned-g.chests_opened,0)+coalesce(bonus.keys_earned-bonus.chests_opened,0)<=0 then outcome:='no_key';
    else
    draw:=vk_private.pirates_random_below(100);
    if draw<80 then kind:='normal';coins_award:=100;
    elsif draw>=98 and not('wear:pirate-treasure-hat'=any(p.owned_items)) then
     kind:='ultra';coins_award:=0;wear_id:='pirate-treasure-hat';
     p.owned_items:=array_append(p.owned_items,'wear:'||wear_id);
    else
     -- An already-owned ultra wearable converts to rare, not a duplicate.
     kind:='rare';coins_award:=250;pool:=vk_private.pirates_pin_pool(p);
     if not include_hm then pool:=array(select item from unnest(pool) as item where item not like 'hm-2019-%');end if;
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
    -- parallel chest calls. Ledger slot PK and per-day physical chest uniqueness are independent invariants.
    insert into vk_private.pirates_treasure_openings(user_id,opening_day,opening_number,chest_number,opened_at,kind,coins,pin_id,wear_id)
     values(p.user_id,day_key,used+1,p_chest,t,kind,coins_award,pin_id,wear_id) returning * into r;
    if coalesce(g.keys_earned-g.chests_opened,0)>0 then
     update vk_private.fireworks_progress set chests_opened=chests_opened+1 where user_id=p.user_id;
    else
     update vk_private.treasure_bonus_progress set chests_opened=chests_opened+1 where user_id=p.user_id;
    end if;
    update vk_private.profiles set coins=coins+coins_award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,
      owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
    outcome:='opened';
    end if;
   end if;
  end if;
 end if;
 return jsonb_build_object('status',outcome,'profile',vk_private.payload(p),
  'progress',case when v3 then vk_private.pirates_progress_payload_v3(p,t) else vk_private.pirates_progress_payload(p,t) end,
  'reward',case when outcome in ('opened','already_opened') then vk_private.pirates_opening_payload(r) else null end)
 ||case when v3 then jsonb_build_object('receiptDay',case when outcome in ('opened','already_opened') then r.opening_day else null end) else '{}'::jsonb end;
end; $$;
revoke all on function vk_private.pirates_treasure_open_internal(integer,date,boolean,boolean) from public,anon,authenticated;

-- Existing legacy callers remain limited to the first receipt. Existing
-- v1 hidden-Mickey sanitization and v2 reward pool are unchanged.
create or replace function vk_private.pirates_treasure_open_versioned(p_chest integer,include_hm boolean) returns jsonb
language sql set search_path=pg_catalog as $$
 select vk_private.pirates_treasure_open_internal(p_chest,null,false,include_hm)
$$;
revoke all on function vk_private.pirates_treasure_open_versioned(integer,boolean) from public,anon,authenticated;

create function public.vk_pirates_treasure_progress_v3() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();
begin return vk_private.pirates_progress_payload_v3(p,clock_timestamp());end; $$;
create function public.vk_pirates_treasure_open_v3(p_chest integer,p_day date) returns jsonb
language sql security definer set search_path=pg_catalog as $$
 select vk_private.pirates_treasure_open_internal(p_chest,p_day,true,true)
$$;
revoke all on function public.vk_pirates_treasure_progress_v3(),public.vk_pirates_treasure_open_v3(integer,date) from public,anon,authenticated;
grant execute on function public.vk_pirates_treasure_progress_v3(),public.vk_pirates_treasure_open_v3(integer,date) to authenticated;
commit;
