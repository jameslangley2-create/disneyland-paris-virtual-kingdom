-- Main Street Motors: approved Vintage Mickey Tee, 150 earned Park Coins.
-- All existing purchases and equip guards remain in the canonical RPC.
insert into vk_private.clothing_catalog(id,slot,style,price,color,kit)
values ('motors-vintage-mickey-tee','outfitStyle','vintage mickey tee',150,'#f5f2e9',null);

-- Existing wardrobe styles, face presets and private allowlist are preserved.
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
    ('hat',array['none','round ears','rose ears','stitch ears','safari','backwards cap','navy cap','red cap','green cap','fireworks champion hat','pirate tricorn','gent boater','victorian boater','dapper boater','railroad engineer cap','caseys baseball cap','fantasy royal circlet','fantasy pointed hat','fantasy knight helm','fantasy feather cap','fantasy rose tiara']),
    ('glasses',array['none','round','square','sunglasses']),
    ('outfitStyle',array['varsity','field','letter','hoodie','breton','sweater','adventurer','royal','classic','main street gent','victorian promenade','dapper day','railroad crew','caseys all-star','sorcerer fleece','vintage mickey tee','fantasy royal coat','fantasy sorcerer tunic','fantasy knight tabard','fantasy tailor doublet','fantasy rose jacket']),
    ('bottoms',array['jeans','cargo trousers','shorts','skirt','chinos','main street navy trousers','victorian teal skirt','dapper ivory trousers','railroad denim trousers','caseys pinstripe trousers','fantasy ivory trousers','fantasy indigo trousers','fantasy charcoal trousers','fantasy russet trousers','fantasy lavender skirt']),
    ('shoes',array['trainers','boots','high tops']),
    ('outfit',array['#21395c','#63633d','#b02132','#207577','#943843','#c39740','#465f44','#654076','#375570','#385b78','#28616a','#344d70','#b62d3b','#deca9e','#e6dfd1','#f5f2e9','#eadcc4','#294d72','#33315f','#8e293e','#426747','#b48ba9']),
    ('trousers',array['#486987','#ac956a','#527295','#543854','#9c8c74','#303b4a','#253653','#28616a','#344d70','#e8ddc3','#eadcc4','#e8dbc0','#303b68','#454551','#885945','#b49ac5'])
 ) as cosmetics(k,allowed)
 where a->>k=any(allowed)
$$;
revoke all on function vk_private.social_look(jsonb) from public,anon,authenticated;
