-- Add the public Main Street Motors room to the existing social envelopes.
-- No economy, account, or RLS changes. Preserve the current production predicates before applying.
alter table vk_private.social_presence
 drop constraint social_presence_zone_check,
 add constraint social_presence_zone_check check(zone in (
 'esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop','pirates-treasure-room','jungle-cruise-dock','motors'));
alter table vk_private.social_messages
 drop constraint social_messages_zone_check,
 add constraint social_messages_zone_check check(zone in (
 'esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop','pirates-treasure-room','jungle-cruise-dock','motors'));

create or replace function vk_private.social_valid_position(zone text,p jsonb,yaw double precision) returns boolean
language plpgsql immutable set search_path=pg_catalog as $$
declare x numeric;y numeric;z numeric;
begin
 if zone is null or zone not in ('esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop','pirates-treasure-room','jungle-cruise-dock','motors') 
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
 when 'motors' then x between 786.2 and 813.8 and z between -12.5 and 12.5
 when 'fireworks-rooftop' then x between -9.5 and 9.5 and z between -8.33 and 4.83
 when 'pirates-treasure-room' then x between 646.65 and 673.35 and z between -13.35 and 13.35 and ((x-660)*(x-660)+z*z)<=13.55*13.55
 when 'jungle-cruise-dock' then (
  (x between 720.5 and 739.5 and z between 7.7 and 16.7)
  or (x between 727.95 and 732.05 and z between 2.15 and 9.25)
  or (x between 718.9 and 741.1 and z between -6.85 and 2.65)
  or (x between 721.3 and 738.7 and z between -13.25 and -6.75)
  or (x between 740.8 and 742.5 and z between -2.40 and -.30)
 )
 else false end;
end; $$;
-- Preserve private helper ACL; all callers go through the existing
-- identity-checked authenticated public RPC.



-- Main Street Motors authored wearable pieces. Existing prices and ownership are unchanged.
insert into vk_private.clothing_catalog(id,slot,style,price,color,kit) values
 ('motors-gent-top','outfitStyle','main street gent',105,'#deca9e',null),
 ('motors-gent-trousers','bottoms','main street navy trousers',65,'#253653',null),
 ('motors-gent-boater','hat','gent boater',65,null,null),
 ('motors-victorian-top','outfitStyle','victorian promenade',125,'#28616a',null),
 ('motors-victorian-skirt','bottoms','victorian teal skirt',80,'#28616a',null),
 ('motors-victorian-boater','hat','victorian boater',65,null,null),
 ('motors-dapper-top','outfitStyle','dapper day',125,'#b62d3b',null),
 ('motors-dapper-trousers','bottoms','dapper ivory trousers',70,'#e8ddc3',null),
 ('motors-dapper-boater','hat','dapper boater',65,null,null),
 ('motors-railroad-top','outfitStyle','railroad crew',110,'#344d70',null),
 ('motors-railroad-trousers','bottoms','railroad denim trousers',75,'#344d70',null),
 ('motors-railroad-cap','hat','railroad engineer cap',55,null,null),
 ('motors-caseys-top','outfitStyle','caseys all-star',95,'#eadcc4',null),
 ('motors-caseys-trousers','bottoms','caseys pinstripe trousers',65,'#eadcc4',null),
 ('motors-caseys-cap','hat','caseys baseball cap',55,null,null),
 ('sorcerer-fleece','outfitStyle','sorcerer fleece',150,'#e6dfd1',null);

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
