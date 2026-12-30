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
for(const filename of ['20261229160000_virtual_kingdom_online.sql','20261229164000_virtual_kingdom_admin.sql','20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql','20261229220426_private_social_pilot.sql','20261229224318_social_fantasyland_bounds.sql','20261229225737_social_avatar_appearance.sql',...(await readdir(new URL('../supabase/migrations/',import.meta.url))).filter(n=>n.endsWith('_indoor_social_rooms.sql')||n.endsWith('_filtered_free_text_chat.sql')).sort()]){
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
 await impersonate(A);await save('Alice');await db.exec('reset role');await db.exec('update vk_private.online_settings set social_enabled=true');
 await impersonate('','anon');await assert.rejects(chat('Meet at the castle.'),/permission denied/i);
 await impersonate(A,'authenticated',true);await assert.rejects(chat('Meet at the castle.'),/registered account/i);
 await impersonate(A);assert.equal((await chat('Meet at the castle.')).status,'unavailable');const me=(await sync()).self;
 const rejected=[
  ['', 'invalid'],[' '.repeat(64),'invalid'],['A'.repeat(65),'invalid'],['hi\tthere','unsupported_text'],['hi\nthere','unsupported_text'],['hello\u200bthere','unsupported_text'],['hi😀','unsupported_text'],['hi Привет','unsupported_text'],['<script>alert(1)</script>','unsupported_text'],
  ['email me at park@example.com','private_information'],['www.example.com','private_information'],['https://example.com','private_information'],['park dot com','private_information'],['example . com','private_information'],['zero seven one two three four','private_information'],['my name is Alice','private_information'],['My full name is Jane Doe','private_information'],['What is your real name?','private_information'],['I am 9 years old','private_information'],["I'm 9",'private_information'],['How old r u?','private_information'],['My school is Park School','private_information'],['Send me a pic of yourself','private_information'],['Show me your body','private_information'],['call 07 123 456 789','private_information'],['My address is 41 Smith Street','private_information'],['SW1A 1AA','private_information'],['d i s c 0 r d','private_information'],['where do you live','private_information'],['contact me elsewhere','private_information'],['share your email','private_information'],
  ['f u c k','blocked_text'],['sh1t','blocked_text'],['b.i.t.c.h','blocked_text'],['ＦＵＣＫ','blocked_text'],['kill yourself','blocked_text'],['you are an idiot','blocked_text']
 ];
 for(const [value,status] of rejected)assert.equal((await chat(value)).status,status,value);
 assert.equal((await chat('   Meet me at the castle.   ')).status,'sent');assert.equal((await chat('Nice weather today.')).status,'rate_limited');
 await impersonate(B);await save('Bobby');let view=await sync();assert.equal(view.messages[0].text,'Meet me at the castle.');assert.equal(view.messages[0].senderId,me.id);const msg=view.messages[0].id;assert.equal((await report(msg)).status,'reported');
 const park={x:0,y:0,z:0};view=await sync('park',park);assert.equal(view.messages.length,0);assert.equal((await chat('The arcade looks great!')).status,'sent');
 await impersonate(A);view=await sync();assert.equal(view.messages.length,1);assert.equal(view.messages[0].text,'Meet me at the castle.');
 await db.exec('reset role');await db.query("update vk_private.social_messages set created_at=clock_timestamp()-interval '3 seconds' where sender=$1",[A]);await impersonate(A);
 assert.equal((await chat('Let’s  explore — today!')).status,'sent');view=await sync();assert(view.messages.some(m=>m.text==="Let's explore - today!"));
 await db.exec('reset role');await db.query("update vk_private.social_messages set created_at=clock_timestamp()-interval '3 seconds' where sender=$1",[A]);await impersonate(A);assert.equal((await chat('Ｈｅｌｌｏ castle!')).status,'sent');assert((await sync()).messages.some(m=>m.text==='Hello castle!'));
 await db.exec('reset role');await db.query("update vk_private.social_messages set created_at=clock_timestamp()-interval '3 seconds' where sender=$1",[A]);await impersonate(A);assert.equal((await chat("I got 30000 points, grape flavour!" )).status,'sent');
 await db.exec('reset role');await db.query("update vk_private.social_messages set created_at=clock_timestamp()-interval '3 seconds' where sender=$1",[A]);await impersonate(A);assert.equal((await chat('Photo with Donald?')).status,'sent');
 // Rate cap is still 12 accepted messages/minute, even if >2s apart.
 await db.exec('reset role');await db.query("update vk_private.social_messages set created_at=clock_timestamp()-interval '3 seconds' where sender=$1",[A]);await db.query("insert into vk_private.social_messages(sender,zone,text,created_at) select $1,'esplanade','Rate limit QA',clock_timestamp()-interval '4 seconds' from generate_series(1,8)",[A]);await impersonate(A);assert.equal((await chat('One more friendly message')).status,'rate_limited');
 // Separate room identities remain authoritative even with free text.
 await db.exec('reset role');await db.query("delete from vk_private.social_messages where sender=$1",[A]);await impersonate(A);await sync('caseys',{x:210,y:0,z:0});assert.equal((await chat('Caseys has delicious hot dogs.')).status,'sent');
 await impersonate(B);let inside=await sync('caseys',{x:211,y:0,z:0});assert(inside.messages.some(m=>m.text==='Caseys has delicious hot dogs.'));assert.equal((await sync('fireworks-rooftop',{x:0,y:.425,z:-5.6})).messages.length,0);assert.equal((await sync('park',{x:0,y:.425,z:-5.6})).messages.filter(m=>m.text==='Caseys has delicious hot dogs.').length,0);
 await sync('esplanade',{x:2,y:0,z:110});const b=(await sync('esplanade',{x:2,y:0,z:110})).self;await impersonate(A);await sync();assert.equal((await friend(b.id,'block')).status,'blocked');view=await sync();assert(!view.messages.some(m=>m.senderId===b.id));await impersonate(B);view=await sync();assert(!view.messages.some(m=>m.senderId===me.id));
 await leave();assert.equal((await chat('Hello again')).status,'unavailable');
 await db.exec('reset role');const grants=await first("select has_function_privilege('anon','public.vk_social_chat(text)','execute') as anon,has_function_privilege('authenticated','public.vk_social_chat(text)','execute') as auth");assert.deepEqual(grants,{anon:false,auth:true});
 assert.equal((await first("select count(*)::int as count from vk_private.social_messages where text like '%<script>%' ")).count,0);
 console.log('PASS actual PostgreSQL free text, NFKC/smart punctuation, 39 rejected control/unsupported/private/profanity/obfuscated values, ACL, stale/no zone, same/cross-zone, rate limits, report & mutual block');
}finally{await db.close();}
