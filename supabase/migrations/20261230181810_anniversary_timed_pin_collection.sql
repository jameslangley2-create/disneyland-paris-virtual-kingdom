-- Time-limited, independently purchased anniversary pins. The existing
-- private catalogue remains RLS-protected. Ownership is not time-limited.
alter table vk_private.pin_catalog add column if not exists sale_ends_at timestamptz;
insert into vk_private.pin_catalog(id,price,sale_ends_at) values
 ('anniversary-25-mickey-mouse-pin',500,'2027-01-14T00:00:00Z'::timestamptz),
 ('anniversary-25-minnie-mouse-pin',500,'2027-01-14T00:00:00Z'::timestamptz),
 ('anniversary-25-chip-and-dale-pin',500,'2027-01-14T00:00:00Z'::timestamptz),
 ('anniversary-25-stitch-pin',500,'2027-01-14T00:00:00Z'::timestamptz),
 ('anniversary-25-goofy-pin',500,'2027-01-14T00:00:00Z'::timestamptz),
 ('anniversary-25-donald-duck-pin',500,'2027-01-14T00:00:00Z'::timestamptz)
on conflict (id) do nothing;

-- Keep the existing identity guard, account row lock and per-profile ownership.
-- A retired timed item cannot debit a player's wallet, even on an old client.
create or replace function public.vk_economy_action(p_kind text,p_id text) returns jsonb
language plpgsql security definer set search_path = pg_catalog
as $$
declare u uuid := vk_private.identity(); p vk_private.profiles;
 cost integer; expiry timestamptz; item vk_private.clothing_catalog%rowtype; result text:='invalid';
begin
 insert into vk_private.profiles(user_id) values(u) on conflict(user_id) do nothing;
 select * into strict p from vk_private.profiles where user_id=u for update;
 if p_kind='buy_pin' then
   select price,sale_ends_at into cost,expiry from vk_private.pin_catalog where id=p_id;
   if found then
     if p_id=any(p.pins) then result:='owned';
     elsif expiry is not null and clock_timestamp()>=expiry then result:='expired';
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
revoke execute on function public.vk_economy_action(text,text) from public,anon,authenticated;
grant execute on function public.vk_economy_action(text,text) to authenticated;
