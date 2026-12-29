-- Virtual Kingdom: authenticated durable profile and server-owned economy.
-- Run in the project's Supabase database, not the browser.
begin;
create schema vk_private;
revoke all on schema vk_private from public, anon, authenticated;
create table vk_private.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 avatar jsonb,
 coins integer not null default 250 check (coins >= 0),
 pins text[] not null default '{}',
 displayed_pins text[] not null default '{}' check (cardinality(displayed_pins) <= 15),
 active_pin text,
 owned_items text[] not null default '{}',
 discoveries text[] not null default '{}',
 meet_greetings text[] not null default '{}',
 version bigint not null default 0,
 check (displayed_pins <@ pins),
 check (active_pin is null or active_pin = any(displayed_pins)),
 check (avatar is null or jsonb_typeof(avatar) = 'object')
);
alter table vk_private.profiles enable row level security;
-- No direct table permissions/policies, including SELECT. Only the narrowly
-- scoped SECURITY DEFINER RPCs below can reach this private schema.
create table vk_private.pin_catalog (id text primary key, price integer not null check (price > 0));
insert into vk_private.pin_catalog values
 ('castle-pin',100),('mouse-icon-pin',125),('fireworks-pin',110),
 ('cafe-pin',75),('arcade-pin',90),('gifts-pin',85),('bakery-pin',80),
 ('disneyland-hotel-pin',200),('caseys-hotdog-pin',100);
-- Seasonal collectibles are not sold in the existing game; intentionally
-- excluded. Cafe Belle remains a legacy/fallback store item, not Casey's pin.
create table vk_private.clothing_catalog (
 id text primary key, slot text not null, style text not null,
 price integer not null check (price >= 0), color text, kit text,
 unique(slot,style)
);
insert into vk_private.clothing_catalog values
 ('ears','hat','round ears',70,null,'park'),
 ('varsity','outfitStyle','varsity',105,'#21395c','park'),
 ('denim','bottoms','jeans',55,'#486987','park'),
 ('white','shoes','trainers',45,null,'park'),
 ('safari','hat','safari',70,null,'explorer'),
 ('field','outfitStyle','field',105,'#63633d','explorer'),
 ('cargo','bottoms','cargo trousers',60,'#ac956a','explorer'),
 ('boots','shoes','boots',50,null,'explorer'),
 ('reverse','hat','backwards cap',60,null,'classic'),
 ('letter','outfitStyle','letter',90,'#b02132','classic'),
 ('shorts','bottoms','shorts',50,'#527295','classic'),
 ('red','shoes','high tops',50,null,'classic'),
 ('hoodie','outfitStyle','hoodie',0,'#207577',null),
 ('roses','hat','rose ears',85,null,null),
 ('navy','hat','navy cap',35,null,null),
 ('crimson','hat','red cap',35,null,null),
 ('green','hat','green cap',35,null,null),
 ('specs','glasses','round',30,null,null),
 ('square','glasses','square',30,null,null),
 ('sun','glasses','sunglasses',40,null,null),
 ('stripes','outfitStyle','breton',55,'#943843',null),
 ('knit','outfitStyle','sweater',50,'#c39740',null),
 ('adventure','outfitStyle','adventurer',95,'#465f44',null),
 ('royal','outfitStyle','royal',125,'#654076',null),
 ('coat','outfitStyle','classic',80,'#375570',null),
 ('skirt','bottoms','skirt',55,'#543854',null),
 ('chinos','bottoms','chinos',45,'#9c8c74',null);
alter table vk_private.pin_catalog enable row level security;
alter table vk_private.clothing_catalog enable row level security;
revoke all on all tables in schema vk_private from public, anon, authenticated;

create function vk_private.identity() returns uuid
language plpgsql stable set search_path = pg_catalog
as $$
declare u uuid := auth.uid();
begin
 if u is null or coalesce(auth.jwt()->>'is_anonymous','false') = 'true' then
   raise exception 'A registered account is required' using errcode='42501';
 end if;
 return u;
end;
$$;
create function vk_private.payload(p vk_private.profiles) returns jsonb
language sql stable set search_path = pg_catalog
as $$
 select jsonb_build_object(
 'avatar',p.avatar,'coins',p.coins,'pins',p.pins,'displayedPins',p.displayed_pins,
 'activePin',p.active_pin,'ownedItems',p.owned_items,'discoveries',p.discoveries,
 'meetGreetings',p.meet_greetings,'version',p.version)
$$;

-- Appearance is a closed, small, string-only shape. No arbitrarily supplied
-- fields, HTML, item IDs, wallet data or coordinates survive this function.
create function vk_private.sanitize_avatar(input jsonb,p vk_private.profiles) returns jsonb
language plpgsql stable set search_path=pg_catalog
as $$
declare a jsonb; selected_kit text; k text; val text; choices text[]; equip_slot text;
 item vk_private.clothing_catalog%rowtype;
begin
 if input is null or input = 'null'::jsonb then return p.avatar; end if;
 if jsonb_typeof(input) <> 'object' or octet_length(input::text)>4096 then
   raise exception 'Invalid avatar' using errcode='22023';
 end if;
 selected_kit := coalesce(p.avatar->>'starter',input->>'starter');
 if selected_kit is null or selected_kit not in ('park','explorer','classic') then
   raise exception 'Select a valid starter kit' using errcode='22023';
 end if;
 a := jsonb_build_object('starter',selected_kit,'name',
   coalesce(nullif(left(trim(regexp_replace(coalesce(input->>'name',p.avatar->>'name','Park Guest'),'[[:cntrl:]<>]','','g')),18),''),'Park Guest'));
 for k,choices in select * from (values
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
    ('freckles',array['none','light'])
 ) as options(k,choices)
 loop
   val:=input->>k;
   if not coalesce(val = any(choices),false) then val:=p.avatar->>k; end if;
   if not coalesce(val = any(choices),false) then val:=choices[1]; end if;
   a:=a||jsonb_build_object(k,val);
 end loop;
 -- Equip only the canonical style and fabric of an owned item. Starter
 -- wardrobe ownership comes from its immutable starter, quest hoodie from
 -- the two claims, paid wardrobe from server-owned wear:* entries.
 foreach equip_slot in array array['hat','glasses','outfitStyle','bottoms','shoes']
 loop
   val:=coalesce(input->>equip_slot,p.avatar->>equip_slot);
   if equip_slot in ('hat','glasses') and (val is null or val='none') then
      a:=a||jsonb_build_object(equip_slot,'none'); continue;
   end if;
   select c.* into item from vk_private.clothing_catalog c
   where c.slot=equip_slot and (c.kit=selected_kit or ('wear:'||c.id)=any(p.owned_items)
       or (c.id='hoodie' and array['castle','emporium'] <@ p.discoveries))
     and (c.style=val or c.kit=selected_kit)
   order by (c.style=val) desc nulls last, c.id limit 1;
   if found then
     a:=a||jsonb_build_object(equip_slot,item.style);
     if equip_slot='outfitStyle' then a:=a||jsonb_build_object('outfit',item.color); end if;
     if equip_slot='bottoms' then a:=a||jsonb_build_object('trousers',item.color); end if;
   else
     a:=a||jsonb_build_object(equip_slot,'none');
   end if;
 end loop;
 return a;
end;
$$;

create function public.vk_get_profile() returns jsonb
language plpgsql security definer set search_path = pg_catalog
as $$
declare u uuid := vk_private.identity(); p vk_private.profiles;
begin
 insert into vk_private.profiles(user_id) values(u) on conflict(user_id) do nothing;
 select * into strict p from vk_private.profiles where user_id=u;
 return vk_private.payload(p);
end;
$$;
create function public.vk_save_profile(p_avatar jsonb,p_displayed_pins text[],p_active_pin text) returns jsonb
language plpgsql security definer set search_path = pg_catalog
as $$
declare u uuid := vk_private.identity(); p vk_private.profiles; a jsonb;
 display text[]; active text;
begin
 insert into vk_private.profiles(user_id) values(u) on conflict(user_id) do nothing;
 select * into strict p from vk_private.profiles where user_id=u for update;
 a:=vk_private.sanitize_avatar(p_avatar,p);
 if cardinality(p_displayed_pins)>256 then raise exception 'Invalid pin selection' using errcode='22023'; end if;
 -- Null means retain selection; empty array explicitly removes all pins.
 if p_displayed_pins is null then
   display:=p.displayed_pins;
   active:=p.active_pin;
 else
   select coalesce(array_agg(id order by first_position),array[]::text[]) into display
   from (select id,min(pos) first_position from unnest(p_displayed_pins) with ordinality t(id,pos)
         where id=any(p.pins) group by id order by min(pos) limit 15) selected;
   active:=case when p_active_pin=any(display) then p_active_pin else null end;
 end if;
 if a is distinct from p.avatar or display is distinct from p.displayed_pins or active is distinct from p.active_pin then
   update vk_private.profiles set avatar=a,displayed_pins=display,active_pin=active,version=version+1
   where user_id=u returning * into p;
 end if;
 return vk_private.payload(p);
end;
$$;

-- Row locking serializes every economy operation and avatar/lanyard save for
-- the account, even across two devices. Repeated purchases/claims are no-ops.
create function public.vk_economy_action(p_kind text,p_id text) returns jsonb
language plpgsql security definer set search_path = pg_catalog
as $$
declare u uuid := vk_private.identity(); p vk_private.profiles;
 cost integer; item vk_private.clothing_catalog%rowtype; result text:='invalid';
begin
 insert into vk_private.profiles(user_id) values(u) on conflict(user_id) do nothing;
 select * into strict p from vk_private.profiles where user_id=u for update;
 if p_kind='buy_pin' then
   select price into cost from vk_private.pin_catalog where id=p_id;
   if found then
     if p_id=any(p.pins) then result:='owned';
     elsif p.coins<cost then result:='insufficient';
     else
       p.coins:=p.coins-cost;
       p.pins:=array_append(p.pins,p_id);
       p.owned_items:=array_append(p.owned_items,p_id);
       if cardinality(p.displayed_pins)<15 then
         p.displayed_pins:=array_append(p.displayed_pins,p_id);
         p.active_pin:=coalesce(p.active_pin,p_id);
       end if;
       result:='purchased';
     end if;
   end if;
 elsif p_kind='buy_clothing' then
   select * into item from vk_private.clothing_catalog where id=p_id;
   if found and p.avatar is not null then
     if ('wear:'||item.id)=any(p.owned_items) or item.kit=p.avatar->>'starter'
       or (item.id='hoodie' and array['castle','emporium'] <@ p.discoveries) then result:='owned';
     elsif item.price=0 then result:='invalid';
     elsif p.coins<item.price then result:='insufficient';
     else
       p.coins:=p.coins-item.price;
       p.owned_items:=array_append(p.owned_items,'wear:'||item.id);
       result:='purchased';
     end if;
   end if;
 elsif p_kind='claim' then
   if p_id in ('castle','emporium') then
     if p_id=any(p.discoveries) then result:='owned';
     else p.discoveries:=array_append(p.discoveries,p_id);p.coins:=p.coins+50;result:='claimed';end if;
   elsif p_id in ('mickey','minnie','donald') then
     if p_id=any(p.meet_greetings) then result:='owned';
     else p.meet_greetings:=array_append(p.meet_greetings,p_id);p.coins:=p.coins+100;result:='claimed';end if;
   end if;
 end if;
 if result in ('purchased','claimed') then
   update vk_private.profiles set coins=p.coins,pins=p.pins,displayed_pins=p.displayed_pins,
      active_pin=p.active_pin,owned_items=p.owned_items,discoveries=p.discoveries,meet_greetings=p.meet_greetings,
      version=version+1 where user_id=u returning * into p;
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end;
$$;

revoke all on all functions in schema vk_private from public, anon, authenticated;
revoke execute on function public.vk_get_profile() from public, anon, authenticated;
revoke execute on function public.vk_save_profile(jsonb,text[],text) from public, anon, authenticated;
revoke execute on function public.vk_economy_action(text,text) from public, anon, authenticated;
grant execute on function public.vk_get_profile() to authenticated;
grant execute on function public.vk_save_profile(jsonb,text[],text) to authenticated;
grant execute on function public.vk_economy_action(text,text) to authenticated;

-- Private Realtime rooms only. On the Supabase dashboard, also disable
-- "Allow public access" (public channels skip authorization policies).
-- Restrictive policy guards this app's two world topics even if another
-- permissive policy is added later. Do not expose private profile changes.
alter table realtime.messages enable row level security;
create policy vk_registered_world_select on realtime.messages for select to authenticated
using ((select auth.uid()) is not null and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
 and (select realtime.topic()) in ('vk:world:esplanade','vk:world:park')
 and extension in ('broadcast','presence'));
create policy vk_registered_world_insert on realtime.messages for insert to authenticated
with check ((select auth.uid()) is not null and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true'
 and (select realtime.topic()) in ('vk:world:esplanade','vk:world:park')
 and extension in ('broadcast','presence'));
create policy vk_no_anon_world_select on realtime.messages as restrictive for select to anon
using ((select realtime.topic()) not in ('vk:world:esplanade','vk:world:park'));
create policy vk_no_anon_world_insert on realtime.messages as restrictive for insert to anon
with check ((select realtime.topic()) not in ('vk:world:esplanade','vk:world:park'));
create policy vk_registered_world_guard_select on realtime.messages as restrictive for select to authenticated
using ((select realtime.topic()) not in ('vk:world:esplanade','vk:world:park')
 or ((select auth.uid()) is not null and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true' and extension in ('broadcast','presence')));
create policy vk_registered_world_guard_insert on realtime.messages as restrictive for insert to authenticated
with check ((select realtime.topic()) not in ('vk:world:esplanade','vk:world:park')
 or ((select auth.uid()) is not null and coalesce((select auth.jwt()->>'is_anonymous'),'false') <> 'true' and extension in ('broadcast','presence')));
commit;
