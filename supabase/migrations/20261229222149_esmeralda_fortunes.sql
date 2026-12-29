-- The fortune teller awards only server-owned rewards and uses the server clock.
begin;
alter table vk_private.profiles add column esmeralda_visited_at timestamptz;
create function public.vk_esmeralda_visit() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity(); p vk_private.profiles; t timestamptz;
 first_visit boolean; result text; award integer:=0;
begin
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null then raise exception 'Create your park character first' using errcode='42501'; end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501'; end if;
 t:=clock_timestamp();
 first_visit:=p.esmeralda_visited_at is null;
 if not first_visit and p.esmeralda_visited_at+interval '12 hours'>t then
  return jsonb_build_object('status','cooldown','nextAt',p.esmeralda_visited_at+interval '12 hours','profile',vk_private.payload(p));
 end if;
 award:=case when first_visit then 40 else 20 end;
 if first_visit and not ('esmeralda-pin'=any(p.pins)) then
  p.pins:=array_append(p.pins,'esmeralda-pin');
  if cardinality(p.displayed_pins)<15 then
   p.displayed_pins:=array_append(p.displayed_pins,'esmeralda-pin');
   p.active_pin:=coalesce(p.active_pin,'esmeralda-pin');
  end if;
 end if;
 if first_visit and not ('esmeralda-pin'=any(p.owned_items)) then
  p.owned_items:=array_append(p.owned_items,'esmeralda-pin');
 end if;
 update vk_private.profiles set esmeralda_visited_at=t,coins=coins+award,pins=p.pins,
  displayed_pins=p.displayed_pins,active_pin=p.active_pin,owned_items=p.owned_items,version=version+1
 where user_id=u returning * into p;
 result:=case when first_visit then 'first' else 'returned' end;
 return jsonb_build_object('status',result,'nextAt',t+interval '12 hours','profile',vk_private.payload(p));
end $$;
revoke all on function public.vk_esmeralda_visit() from public,anon,authenticated;
grant execute on function public.vk_esmeralda_visit() to authenticated;
commit;
