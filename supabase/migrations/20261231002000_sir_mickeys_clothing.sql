-- Sir Mickey’s separately sold premium wardrobe. Existing catalogue rows and
-- balances remain untouched. All styles require normal server-owned wear:* grants.
insert into vk_private.clothing_catalog(id,slot,style,price,color,kit) values
 ('sir-mickeys-royal-coat','outfitStyle','fantasy royal coat',220,'#294d72',null),
 ('sir-mickeys-royal-trousers','bottoms','fantasy ivory trousers',120,'#e8dbc0',null),
 ('sir-mickeys-royal-circlet','hat','fantasy royal circlet',145,null,null),
 ('sir-mickeys-sorcerer-tunic','outfitStyle','fantasy sorcerer tunic',210,'#33315f',null),
 ('sir-mickeys-sorcerer-trousers','bottoms','fantasy indigo trousers',120,'#303b68',null),
 ('sir-mickeys-sorcerer-hat','hat','fantasy pointed hat',145,null,null),
 ('sir-mickeys-knight-tabard','outfitStyle','fantasy knight tabard',195,'#8e293e',null),
 ('sir-mickeys-knight-trousers','bottoms','fantasy charcoal trousers',125,'#454551',null),
 ('sir-mickeys-knight-helm','hat','fantasy knight helm',135,null,null),
 ('sir-mickeys-tailor-doublet','outfitStyle','fantasy tailor doublet',175,'#426747',null),
 ('sir-mickeys-tailor-trousers','bottoms','fantasy russet trousers',110,'#885945',null),
 ('sir-mickeys-tailor-cap','hat','fantasy feather cap',100,null,null),
 ('sir-mickeys-rose-jacket','outfitStyle','fantasy rose jacket',220,'#b48ba9',null),
 ('sir-mickeys-rose-skirt','bottoms','fantasy lavender skirt',150,'#b49ac5',null),
 ('sir-mickeys-rose-tiara','hat','fantasy rose tiara',145,null,null);

-- Preserve six ID face presets, every previous style and the current ACL.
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
    ('outfitStyle',array['varsity','field','letter','hoodie','breton','sweater','adventurer','royal','classic','main street gent','victorian promenade','dapper day','railroad crew','caseys all-star','sorcerer fleece','fantasy royal coat','fantasy sorcerer tunic','fantasy knight tabard','fantasy tailor doublet','fantasy rose jacket']),
    ('bottoms',array['jeans','cargo trousers','shorts','skirt','chinos','main street navy trousers','victorian teal skirt','dapper ivory trousers','railroad denim trousers','caseys pinstripe trousers','fantasy ivory trousers','fantasy indigo trousers','fantasy charcoal trousers','fantasy russet trousers','fantasy lavender skirt']),
    ('shoes',array['trainers','boots','high tops']),
    ('outfit',array['#21395c','#63633d','#b02132','#207577','#943843','#c39740','#465f44','#654076','#375570','#385b78','#28616a','#344d70','#b62d3b','#deca9e','#e6dfd1','#eadcc4','#294d72','#33315f','#8e293e','#426747','#b48ba9']),
    ('trousers',array['#486987','#ac956a','#527295','#543854','#9c8c74','#303b4a','#253653','#28616a','#344d70','#e8ddc3','#eadcc4','#e8dbc0','#303b68','#454551','#885945','#b49ac5'])
 ) as cosmetics(k,allowed)
 where a->>k=any(allowed)
$$;
revoke all on function vk_private.social_look(jsonb) from public,anon,authenticated;
