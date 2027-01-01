import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const db=new PGlite();
const A='b8c20000-0000-4000-8000-000000000001',B='b8c20000-0000-4000-8000-000000000002',C='b8c20000-0000-4000-8000-000000000003';
await db.exec(`
 create role anon; create role authenticated;
 create schema auth; create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);
 insert into auth.users(id,email) values ('${A}','private1@example.com'),('${B}','private2@example.com'),('${C}','private3@example.com');
 create function auth.uid() returns uuid language sql stable as
 $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as
 $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;
 create role service_role;
`);
const folder=new URL('../supabase/migrations/',import.meta.url);
const files=(await readdir(folder)).filter(f=>f.endsWith('.sql')).sort();
const find=suffix=>{const f=files.find(n=>n.endsWith(suffix));assert(f,suffix);return f;};
const apply=async f=>db.exec(await readFile(new URL(f,folder),'utf8'));
for(const f of files.filter(n=>n<find('_sir_mickeys_clothing.sql')&&!/_avatar_face_presets\.sql$/.test(n)))await apply(f);
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',anonymous=false)=>{await db.exec('reset role;set role '+role);await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anonymous)]);};
const save=look=>rpc('vk_save_profile',[JSON.stringify(look),[],null]);
const sync=(zone,p={x:920,y:0,z:6.8})=>rpc('vk_social_sync',[zone,JSON.stringify(p),0,false]);
const buy=id=>rpc('vk_economy_action',['buy_clothing',id]);
const expected=[
 ['sir-mickeys-royal-coat','outfitStyle','fantasy royal coat',150,'#294d72'],
 ['sir-mickeys-royal-trousers','bottoms','fantasy ivory trousers',150,'#e8dbc0'],
 ['sir-mickeys-royal-circlet','hat','fantasy royal circlet',150,null],
 ['sir-mickeys-sorcerer-tunic','outfitStyle','fantasy sorcerer tunic',500,'#b02132'],
 ['sir-mickeys-sorcerer-trousers','bottoms','fantasy indigo trousers',400,'#303b4a'],
 ['sir-mickeys-sorcerer-hat','hat','fantasy pointed hat',700,null],
 ['sir-mickeys-knight-tabard','outfitStyle','fantasy knight tabard',150,'#8e293e'],
 ['sir-mickeys-knight-trousers','bottoms','fantasy charcoal trousers',150,'#454551'],
 ['sir-mickeys-knight-helm','hat','fantasy knight helm',150,null],
 ['sir-mickeys-tailor-doublet','outfitStyle','fantasy tailor doublet',150,'#426747'],
 ['sir-mickeys-tailor-trousers','bottoms','fantasy russet trousers',150,'#885945'],
 ['sir-mickeys-tailor-cap','hat','fantasy feather cap',150,null],
 ['sir-mickeys-rose-jacket','outfitStyle','fantasy rose jacket',150,'#b48ba9'],
 ['sir-mickeys-rose-skirt','bottoms','fantasy lavender skirt',150,'#b49ac5'],
 ['sir-mickeys-rose-tiara','hat','fantasy rose tiara',150,null]
];
try {
 await db.exec('update vk_private.online_settings set social_enabled=true');
 await impersonate(A);const original=await save({starter:'park',name:'Tailor QA',gender:'female',face:'angular',hairStyle:'long curls',skin:'#70452f',eyes:'green',earrings:'hoops'});
 await impersonate(B);await save({starter:'classic',name:'Second QA',face:'oval'});
 await impersonate(C);await save({starter:'explorer',name:'Other QA'});
 await db.exec('reset role');
 await db.query('update vk_private.profiles set coins=5000 where user_id=$1',[A]);
 const priorRows=(await db.query('select * from vk_private.clothing_catalog order by id')).rows;
 const priorProfile=await first('select * from vk_private.profiles where user_id=$1',[A]);
 await apply(find('_avatar_face_presets.sql'));await apply(find('_sir_mickeys_clothing.sql'));await apply(find('_sir_mickeys_social_room.sql'));
 assert.deepEqual(await first('select * from vk_private.profiles where user_id=$1',[A]),priorProfile);
 assert.deepEqual((await db.query("select * from vk_private.clothing_catalog where id not like 'sir-mickeys-%' order by id")).rows,priorRows);
 for(const f of files.filter(n=>n>find('_sir_mickeys_social_room.sql')&&n<find('_sorcerer_costume_refresh.sql')))await apply(f);

 // An owner who bought at the old price is grandfathered: no debit,
 // loss of ownership, or forced profile rewrite by the migration.
 await db.query('update vk_private.profiles set coins=145 where user_id=$1',[C]);
 await impersonate(C);let oldHat=await buy('sir-mickeys-sorcerer-hat');assert.equal(oldHat.status,'purchased');assert.equal(oldHat.profile.coins,0);
 await save({...oldHat.profile.avatar,hat:'fantasy pointed hat'});await db.exec('reset role');const previousHatOwner=await first('select * from vk_private.profiles where user_id=$1',[C]);
 await apply(find('_sorcerer_costume_refresh.sql'));assert.deepEqual(await first('select * from vk_private.profiles where user_id=$1',[C]),previousHatOwner);
 await apply(find('_economy_rebalance.sql'));
 await impersonate(C);const already=await buy('sir-mickeys-sorcerer-hat');assert.equal(already.status,'owned');assert.equal(already.profile.coins,0);assert.equal(already.profile.avatar.hat,'fantasy pointed hat');
 await db.exec('reset role');await db.query('update vk_private.profiles set coins=499 where user_id=$1',[B]);await impersonate(B);const insufficient=await buy('sir-mickeys-sorcerer-hat');assert.notEqual(insufficient.status,'purchased');assert.equal((await rpc('vk_get_profile')).coins,499);await db.exec('reset role');
 for(const [id,slot,style,price,color] of expected)assert.deepEqual(await first('select id,slot,style,price,color,kit from vk_private.clothing_catalog where id=$1',[id]),{id,slot,style,price,color,kit:null});
 // Unowned premium clothes cannot be equipped even by submitting the raw style/color.
 await impersonate(B);let b=await rpc('vk_get_profile');const denied=await save({...b.avatar,face:'heart',hat:'fantasy pointed hat',outfitStyle:'fantasy royal coat',outfit:'#294d72',bottoms:'fantasy ivory trousers',trousers:'#e8dbc0'});
 assert.equal(denied.avatar.face,'heart');assert.notEqual(denied.avatar.hat,'fantasy pointed hat');assert.notEqual(denied.avatar.outfitStyle,'fantasy royal coat');assert.notEqual(denied.avatar.bottoms,'fantasy ivory trousers');assert.equal(denied.coins,b.coins);
 await impersonate(A);let a=await rpc('vk_get_profile'),coins=a.coins;assert.equal(a.avatar.face,original.avatar.face);
 for(const [id,slot,style,price,color] of expected){
   const r=await buy(id);assert.equal(r.status,'purchased',id);coins-=price;assert.equal(r.profile.coins,coins);assert(r.profile.ownedItems.includes('wear:'+id));const repeat=await buy(id);assert.equal(repeat.status,'owned');assert.equal(repeat.profile.coins,coins);a=r.profile;
 }
 for(let i=0;i<expected.length;i+=3){
   const look={...a.avatar,face:'charming',hairStyle:'long curls'};for(const [id,slot,style]of expected.slice(i,i+3))look[slot]=style;
   a=await save(look);for(const [id,slot,style,price,color]of expected.slice(i,i+3)){assert.equal(a.avatar[slot],style,id);if(slot==='outfitStyle')assert.equal(a.avatar.outfit,color);if(slot==='bottoms')assert.equal(a.avatar.trousers,color);}
   assert.equal(a.avatar.face,'charming');assert.equal(a.avatar.hairStyle,'long curls');assert.equal(a.avatar.skin,original.avatar.skin);assert.equal(a.avatar.earrings,original.avatar.earrings);assert.equal(a.coins,coins);
 }
 const reload=await rpc('vk_get_profile');assert.deepEqual(reload,a);
 const as=await sync('sir-mickeys');assert.equal((await rpc('vk_social_chat',['Lovely costumes in Sir Mickey!'])).status,'sent');
 await impersonate(B);const bs=await sync('sir-mickeys',{x:921,y:0,z:6});const peer=bs.peers.find(p=>p.id===as.self.id);assert(peer);assert.equal(peer.look.face,'charming');assert.equal(peer.look.hat,'fantasy rose tiara');assert.equal(peer.look.outfitStyle,'fantasy rose jacket');assert.equal(peer.look.outfit,'#b48ba9');assert.equal(peer.look.bottoms,'fantasy lavender skirt');assert.equal(peer.look.trousers,'#b49ac5');assert.equal(peer.look.hairStyle,'long curls');assert(bs.messages.some(m=>m.text==='Lovely costumes in Sir Mickey!'));assert(!JSON.stringify(peer).includes('coins'));assert(!JSON.stringify(peer).includes('email'));
 const profile=await rpc('vk_social_peer_profile',[as.self.id]);assert.equal(profile.status,'ok');assert.equal(profile.look.face,'charming');assert.equal(profile.look.hat,'fantasy rose tiara');assert.equal(profile.look.outfitStyle,'fantasy rose jacket');
 await impersonate(C);const cs=await sync('park',{x:-20,y:0,z:-129});assert(!cs.peers.some(p=>p.id===as.self.id));assert(!cs.messages.some(m=>m.text==='Lovely costumes in Sir Mickey!'));const cross=await rpc('vk_social_peer_profile',[as.self.id]);assert.equal(cross.status,'not_found');
 for(const p of [{x:906,y:0,z:0},{x:934,y:0,z:0},{x:920,y:0,z:12.6},{x:920,y:3.2,z:0},{x:920,y:0,z:'0'}])await assert.rejects(()=>sync('sir-mickeys',p),e=>e.code==='22023');
 await db.exec('reset role');const acl=await first("select has_table_privilege('authenticated','vk_private.clothing_catalog','select') as catalog,has_function_privilege('authenticated','vk_private.social_look(jsonb)','execute') as social,has_function_privilege('authenticated','vk_private.social_valid_position(text,jsonb,double precision)','execute') as position");assert.deepEqual(acl,{catalog:false,social:false,position:false});
 console.log('PASS all 15 canonical premium purchases with exact prices, repeat-safe ownership, unowned equip guard, full five sets save/reload, six-face and long-hair preservation, exact room bounds, same-room peer/profile and free-text chat privacy, private ACL, existing rows unchanged');
} finally {await db.close();}
