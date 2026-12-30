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
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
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
for(const filename of ['20261229160000_virtual_kingdom_online.sql','20261229164000_virtual_kingdom_admin.sql','20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql','20261229220426_private_social_pilot.sql','20261229224318_social_fantasyland_bounds.sql','20261229225737_social_avatar_appearance.sql',...(await readdir(new URL('../supabase/migrations/',import.meta.url))).filter(n=>n.endsWith('_indoor_social_rooms.sql'))]){
 await db.exec(await readFile(new URL('../supabase/migrations/'+filename,import.meta.url),'utf8'));
}
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
const impersonate=async(user,role='authenticated',anon=false)=>{await db.exec('reset role; set role '+role+';');await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claim.is_anonymous',$2,false)",[user,String(anon)]);};
const sync=(zone='esplanade',p={x:0,y:0,z:110},yaw=0,wave=false)=>rpc('vk_social_sync',[zone,p===null?null:JSON.stringify(p),yaw,wave]);
const leave=()=>rpc('vk_social_leave');
const chat=text=>rpc('vk_social_chat',[text]);
const friend=(id,action)=>rpc('vk_social_friend',[id,action]);
const report=id=>rpc('vk_social_report',[id]);
const save=name=>rpc('vk_save_profile',[JSON.stringify({starter:'park',name}),[],null]);
async function resetFriendCooldown(user){await db.exec('reset role');await db.query('update vk_private.social_players set last_friend_action=null where user_id=$1',[user]);await impersonate(user);}
try{
 await impersonate(A);await save("James");await assert.rejects(sync(),/unavailable/i);
 await db.exec('reset role');await db.exec('update vk_private.online_settings set social_enabled=true');
 assert.equal((await first('select multiplayer_enabled from vk_private.online_settings')).multiplayer_enabled,false);
 await impersonate('', 'anon');await assert.rejects(sync(),/permission denied/i);
 await impersonate('', 'authenticated');await assert.rejects(sync(),/registered account/i);
 await impersonate(A,'authenticated',true);await assert.rejects(sync(),/registered account/i);
 await impersonate(C);await assert.rejects(sync(),/unavailable/i);
 await impersonate(A);await assert.rejects(db.exec('select * from vk_private.social_players'),/permission denied/i);
 for(const [z,p] of [['park',{x:0,y:0,z:110}],['esplanade',{x:41,y:0,z:110}],['village',{x:125,y:0,z:120}],['park',{x:0,y:9,z:0}],['esplanade',{x:'0',y:0,z:110}],['bad',{x:0,y:0,z:110}]])await assert.rejects(sync(z,p),/invalid social position/i);
 await db.exec('reset role');
 const cosmetic=(await first("select vk_private.social_look($1::jsonb) as look",[JSON.stringify({name:'Private',email:'private@example.com',gender:'female',hairStyle:'layered waves',outfitStyle:'varsity',hat:'stitch ears',beard:'short boxed beard',skin:'https://bad.example/texture',meshUrl:'https://bad.example/mesh',coins:100})])).look;
 assert.deepEqual(cosmetic,{gender:'female',hairStyle:'layered waves',outfitStyle:'varsity',hat:'stitch ears',beard:'short boxed beard'});
 assert.equal((await first("select has_function_privilege('authenticated','vk_private.social_look(jsonb)','execute') as allowed")).allowed,false);
 await impersonate(A);
 const a=(await sync()).self;assert.notEqual(a.id,A);assert.equal(a.nickname,'James');
 assert.equal((await sync()).peers.length,0);
 await impersonate(B);await save('Bobby');const bsync=await sync('esplanade',{x:2,y:0,z:110});const b=bsync.self;
 assert.notEqual(b.id,B);assert.notEqual(b.id,a.id);assert.equal(bsync.peers[0].id,a.id);
 assert.deepEqual(Object.keys(bsync.peers[0]).sort(),['id','look','nickname','position','wave','yaw']);assert.equal(bsync.peers[0].look.outfitStyle,'varsity');assert.equal(bsync.peers[0].look.bottoms,'jeans');assert.equal(bsync.peers[0].look.shoes,'trainers');assert.equal(bsync.peers[0].look.hairStyle,'taper fade');
 assert(!JSON.stringify(bsync).includes(A));assert(!JSON.stringify(bsync).includes('example.com'));assert(!JSON.stringify(bsync).includes('coins'));
 assert.equal((await chat('hi!')).status,'sent');assert.equal((await chat('Hello!')).status,'rate_limited');assert.equal((await chat('contact me elsewhere')).status,'invalid');
 await impersonate(A);let view=await sync();assert.equal(view.messages[0].text,'Hi!');assert.equal(view.messages[0].senderId,b.id);
 const mid=view.messages[0].id;assert.equal((await report(mid)).status,'reported');assert.equal((await report(mid)).status,'already_reported');
 assert.equal((await report('bad')).status,'not_found');
 assert.equal((await friend(B,'request')).status,'not_found');await resetFriendCooldown(A);
 assert.equal((await friend(b.id,'request')).status,'requested');
 assert.equal((await friend(b.id,'accept')).status,'rate_limited');await resetFriendCooldown(A);
 assert.equal((await friend(b.id,'accept')).status,'invalid');assert.equal((await sync()).friends[0].status,'outgoing');
 await impersonate(B);assert.equal((await sync()).friends[0].status,'incoming');assert.equal((await friend(a.id,'accept')).status,'accepted');
 assert.equal((await sync()).friends[0].status,'accepted');
 await impersonate(A);assert.equal((await sync()).friends[0].online,true);await resetFriendCooldown(A);
 assert.equal((await friend(b.id,'block')).status,'blocked');view=await sync();assert.equal(view.peers.length,0);assert.equal(view.messages.length,0);assert.equal(view.friends[0].status,'blocked');
 assert.equal((await report(mid)).status,'not_found');await impersonate(B);view=await sync();assert.equal(view.peers.length,0);assert.equal(view.friends.length,0);await resetFriendCooldown(B);assert.equal((await friend(a.id,'request')).status,'not_found');
 await resetFriendCooldown(A);assert.equal((await friend(b.id,'unblock')).status,'unblocked');assert.equal((await sync()).friends.length,0);
 await resetFriendCooldown(B);await friend(a.id,'request');await resetFriendCooldown(A);assert.equal((await friend(b.id,'decline')).status,'declined');
 assert.equal((await sync()).friends.length,0);
 await impersonate(B);assert.equal((await sync('park',{x:0,y:0,z:0})).peers.length,0);
 await impersonate(A);assert.equal((await sync()).peers.length,0);assert.equal((await sync('village',{x:50,y:0,z:120})).peers.length,0);
 // Two identities in each shared room; overlapping rooftop/park coordinates
 // still remain distinct. No account-specific data or wallet is returned.
 const rooms=[
  ['hotel-lobby',{x:160,y:0,z:5}],['caseys',{x:210,y:0,z:4}],
  ['storybook',{x:260,y:0,z:4}],['castle-gallery',{x:310,y:4.245,z:-14.5}],
  ['castle-cavern',{x:365,y:0,z:5}],['emporium',{x:440,y:0,z:5}],
  ['boutique',{x:500,y:0,z:5}],['disney-co',{x:550,y:0,z:5}],
  ['candy-palace',{x:600,y:0,z:5}],['fireworks-rooftop',{x:0,y:.425,z:-5.6}]
 ];
 for(const [zone,p] of rooms){
  await impersonate(A);assert.equal((await sync(zone,p)).peers.length,0);
  await impersonate(B);let indoor=await sync(zone,{...p,x:p.x+1});
  assert.equal(indoor.peers[0].id,a.id,zone);assert(!JSON.stringify(indoor).includes('example.com'));
  await impersonate(A);assert.equal((await sync(zone,p)).peers[0].id,b.id,zone);
  await assert.rejects(sync(zone,{...p,x:p.x+1000}),/invalid social position/i);
  await assert.rejects(sync('unknown-room',p),/invalid social position/i);
 }
 await impersonate(A);assert.equal((await chat('Hi!')).status,'sent');
 await impersonate(B);let rooftop=await sync('fireworks-rooftop',{x:1,y:.425,z:-5.6});
 assert.equal(rooftop.messages.at(-1).text,'Hi!');assert.equal(rooftop.peers[0].id,a.id);
 const roofMessage=rooftop.messages.at(-1).id;
 const park=await sync('park',{x:1,y:.425,z:-5.6});assert.equal(park.messages.length,0);assert.equal(park.peers.length,0);
 assert.equal((await report(roofMessage)).status,'not_found');
 await impersonate(A);assert.equal((await sync('fireworks-rooftop',{x:0,y:.425,z:-5.6})).peers.length,0);
 // The solo game sends a null location; player no longer visible to others.
 await sync(null,null);await impersonate(B);assert.equal((await sync('fireworks-rooftop',{x:1,y:.425,z:-5.6})).peers.length,0);
 await impersonate(A);
 assert(await leave());assert.equal((await chat('Hello!')).status,'unavailable');
 await impersonate(B);await sync('esplanade',{x:0,y:0,z:110});await db.exec('reset role');await db.query('update vk_private.social_presence set updated_at=now()-interval \'19 seconds\' where user_id=$1',[B]);await impersonate(A);assert.equal((await sync()).peers.length,0);
 await db.exec('reset role');await db.query('update vk_private.profiles set suspended_at=now() where user_id=$1',[B]);
 await impersonate(B);await assert.rejects(sync(),/suspended/i);await assert.rejects(chat('Hello!'),/suspended/i);await assert.rejects(friend(a.id,'request'),/suspended/i);
 await impersonate(A);assert.equal((await sync()).peers.length,0);assert.equal((await rpc('vk_get_profile')).coins,250);
 await db.exec('reset role');await db.exec('update vk_private.online_settings set social_enabled=false');await impersonate(A);await assert.rejects(sync(),/unavailable/i);
 console.log('PASS private social RPC: feature gate, identity and suspension, zone validation/TTL, opaque IDs, phrase allowlist/rate, report dedup, mutual block, consent, decline and no economy/email exposure');
} finally {await db.close();}
