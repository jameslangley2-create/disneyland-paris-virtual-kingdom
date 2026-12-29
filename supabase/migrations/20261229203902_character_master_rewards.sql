-- Quest-only items, not listed in the sellable pin catalog.
begin;
insert into vk_private.clothing_catalog(id,slot,style,price,color,kit)
values ('stitch-ears','hat','stitch ears',0,null,null);
-- Existing award RPC holds the user's profile row lock and supplies NEW;
-- only its server-controlled meet_greetings can unlock the rewards. No
-- additional public RPC, wallet credit or privilege grant is introduced.
create function vk_private.character_master_rewards() returns trigger
language plpgsql set search_path=pg_catalog
as $$
declare changed boolean:=false;
begin
 if not (array['mickey','minnie','donald']::text[] <@ new.meet_greetings) then
   return new;
 end if;
 if not ('wear:stitch-ears'=any(new.owned_items)) then
   new.owned_items:=array_append(new.owned_items,'wear:stitch-ears');
   changed:=true;
 end if;
 if not ('character-master-pin'=any(new.pins)) then
   new.pins:=array_append(new.pins,'character-master-pin');
   if cardinality(new.displayed_pins)<15 then
     new.displayed_pins:=array_append(new.displayed_pins,'character-master-pin');
     new.active_pin:=coalesce(new.active_pin,'character-master-pin');
   end if;
   changed:=true;
 end if;
 if not ('character-master-pin'=any(new.owned_items)) then
   new.owned_items:=array_append(new.owned_items,'character-master-pin');
   changed:=true;
 end if;
 if changed and new.version=old.version then new.version:=new.version+1; end if;
 return new;
end;
$$;
revoke all on function vk_private.character_master_rewards() from public,anon,authenticated;
create trigger vk_character_master_rewards before update of meet_greetings
 on vk_private.profiles for each row execute function vk_private.character_master_rewards();
-- Backfill already-complete, existing online profiles exactly once. A profile
-- will subsequently load its canonical rewards, including a stored pin when
-- its lanyard was full. No user metadata, auth table or coin balance changes.
update vk_private.profiles set meet_greetings=meet_greetings
where array['mickey','minnie','donald']::text[] <@ meet_greetings
 and (not ('wear:stitch-ears'=any(owned_items))
   or not ('character-master-pin'=any(owned_items))
   or not ('character-master-pin'=any(pins)));
commit;
