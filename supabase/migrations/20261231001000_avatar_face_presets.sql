-- Add three authored cosmetic face preset IDs. All existing IDs, account rows,
-- clothing ownership checks and public cosmetic allowlists are retained.
-- Apply before the client release so new face selections round-trip.
create or replace function vk_private.sanitize_avatar(input jsonb,p vk_private.profiles) returns jsonb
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
    ('face',array['oval','round','angular','heart','adventurer','charming']),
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

create or replace function vk_private.social_look(a jsonb) returns jsonb
language sql immutable set search_path=pg_catalog as $$
 select coalesce(jsonb_object_agg(k,a->>k),'{}'::jsonb) from (values
    ('gender',array['male','female']),
    ('face',array['oval','round','angular','heart','adventurer','charming']),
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
    ('hat',array['none','round ears','rose ears','stitch ears','safari','backwards cap','navy cap','red cap','green cap','fireworks champion hat','pirate tricorn','gent boater','victorian boater','dapper boater','railroad engineer cap','caseys baseball cap']),
    ('glasses',array['none','round','square','sunglasses']),
    ('outfitStyle',array['varsity','field','letter','hoodie','breton','sweater','adventurer','royal','classic','main street gent','victorian promenade','dapper day','railroad crew','caseys all-star','sorcerer fleece']),
    ('bottoms',array['jeans','cargo trousers','shorts','skirt','chinos','main street navy trousers','victorian teal skirt','dapper ivory trousers','railroad denim trousers','caseys pinstripe trousers']),
    ('shoes',array['trainers','boots','high tops']),
    ('outfit',array['#21395c','#63633d','#b02132','#207577','#943843','#c39740','#465f44','#654076','#375570','#385b78','#28616a','#344d70','#b62d3b','#deca9e','#e6dfd1','#eadcc4']),
    ('trousers',array['#486987','#ac956a','#527295','#543854','#9c8c74','#303b4a','#253653','#28616a','#344d70','#e8ddc3','#eadcc4'])
 ) as cosmetics(k,allowed)
 where a->>k=any(allowed)
$$;
revoke all on function vk_private.social_look(jsonb) from public,anon,authenticated;

revoke all on function vk_private.sanitize_avatar(jsonb,vk_private.profiles) from public,anon,authenticated;
