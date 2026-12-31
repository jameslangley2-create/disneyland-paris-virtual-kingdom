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
for(const filename of ['20261229160000_virtual_kingdom_online.sql','20261229164000_virtual_kingdom_admin.sql','20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql','20261229220426_private_social_pilot.sql','20261229224318_social_fantasyland_bounds.sql','20261229225737_social_avatar_appearance.sql',...(await readdir(new URL('../supabase/migrations/',import.meta.url))).filter(n=>n.endsWith('_indoor_social_rooms.sql')||n.endsWith('_public_peer_profile.sql')||n.endsWith('_main_street_motors_social_and_clothing.sql')).sort()]){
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
const ids=['oval','round','angular','heart','adventurer','charming'];
const oldLook={starter:'park',name:'Face QA',gender:'female',face:'angular',skin:'#70452f',eyes:'green',hair:'#a8753e',hairStyle:'long curls',beard:'none',build:'slim',eyeShape:'lifted',eyeSize:'large',brows:'bold',nose:'broad',earrings:'hoops',freckles:'light',hat:'round ears',glasses:'none',outfitStyle:'varsity',bottoms:'jeans',shoes:'trainers'};
const saveLook=look=>rpc('vk_save_profile',[JSON.stringify(look),[],null]);
try{
 await impersonate(A);let a=await saveLook(oldLook);assert.equal(a.avatar.face,'angular');
 // Own a Motors outfit using real economy, then verify face changes never reset it.
 assert.equal((await rpc('vk_economy_action',['buy_clothing','motors-gent-top'])).status,'purchased');
 a=await saveLook({...a.avatar,outfitStyle:'main street gent'});assert.equal(a.avatar.outfitStyle,'main street gent');
 const oldProfile=await rpc('vk_get_profile');assert.equal(oldProfile.avatar.face,'angular');
 await db.exec('reset role');await db.exec('update vk_private.online_settings set social_enabled=true');
 const migration=(await readdir(new URL('../supabase/migrations/',import.meta.url))).find(n=>n.endsWith('_avatar_face_presets.sql'));assert(migration);
 const sql=await readFile(new URL('../supabase/migrations/'+migration,import.meta.url),'utf8');await db.exec(sql);await db.exec(sql);
 await impersonate(A);assert.deepEqual(await rpc('vk_get_profile'),oldProfile,'migration must not mutate any profile');
 for(const face of ids){const previous=await rpc('vk_get_profile');a=await saveLook({...previous.avatar,face});assert.equal(a.avatar.face,face,face);for(const key of Object.keys(previous.avatar).filter(k=>k!=='face'))assert.equal(a.avatar[key],previous.avatar[key],key);assert.deepEqual(a.pins,previous.pins);assert.deepEqual(a.ownedItems,previous.ownedItems);assert.equal(a.coins,previous.coins);assert.equal(a.avatar.outfitStyle,'main street gent');assert.equal(a.avatar.hairStyle,'long curls');}
 const aBefore=await rpc('vk_get_profile');a=await saveLook({...aBefore.avatar,face:'<script>alert(1)</script>',hat:'pirate tricorn',skin:'https://example.com',name:'Face QA',email:'private@example.test',coins:10000000});assert.equal(a.avatar.face,'charming');assert.equal(a.avatar.skin,aBefore.avatar.skin);assert.notEqual(a.avatar.hat,'pirate tricorn');assert.equal(a.avatar.email,undefined);assert.equal(a.coins,aBefore.coins);
 // New accounts can choose all six values, legacy fields stay canonical.
 await impersonate(B);let b=await saveLook({...oldLook,starter:'classic',name:'New Face',face:'heart',hairStyle:'layered waves',hat:'none',outfitStyle:'classic'});assert.equal(b.avatar.face,'heart');assert.equal(b.avatar.hairStyle,'layered waves');
 let bsync=await sync();const bp=bsync.self.id;await impersonate(A);const as=await sync();const ap=as.self.id;assert.equal(as.peers.find(p=>p.id===bp).look.face,'heart');
 let peer=await rpc('vk_social_peer_profile',[bp]);assert.equal(peer.status,'ok');assert.equal(peer.look?.face,'heart');
 await impersonate(B);bsync=await sync();assert.equal(bsync.peers.find(p=>p.id===ap).look.face,'charming');assert(!JSON.stringify(bsync).includes('private@example'));assert(!JSON.stringify(bsync).includes('coins'));
 await db.exec('reset role');const acl=await first("select has_function_privilege('authenticated','vk_private.sanitize_avatar(jsonb,vk_private.profiles)','execute') as sanitizer,has_function_privilege('authenticated','vk_private.social_look(jsonb)','execute') as look");assert.deepEqual(acl,{sanitizer:false,look:false});
 console.log('PASS six authenticated face presets: existing profile unchanged by migration; each ID saves, reloads, and retains skin, hair, beard, eyes, legacy detail and owned outfit; invalid values cannot mutate canonical cosmetics; public look/profile includes six presets without private data.');
}finally{await db.close();}
