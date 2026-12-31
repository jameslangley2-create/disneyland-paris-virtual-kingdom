// Local staged browser playtest ONLY. In-memory PGlite, synthetic identities,
// exact staged SQL RPCs, same-origin static preview. Never connects to a
// hosted database, auth service, live account, inventory or wallet.
import http from 'node:http';
import {readFile,readdir,realpath} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');
const root=await realpath(resolve(process.env.VK_PREVIEW_ROOT||process.argv[2]||dirname(fileURLToPath(import.meta.url))+'/..'));
const port=Number(process.env.PORT||8789);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid fixture port');
const db=new PGlite(),sessions=new Map();let ordinal=0,tail=Promise.resolve();
await db.exec(`
 create role anon;create role authenticated;create role service_role;
 create schema auth;create schema realtime;
 create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;
 grant usage on schema auth to anon,authenticated;
 create table realtime.messages(id serial primary key,extension text,payload jsonb);
 create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
 grant usage on schema realtime to authenticated,anon;
`);
const migrationDir=new URL('../supabase/migrations/',import.meta.url);
for(const name of (await readdir(migrationDir)).filter(n=>n.endsWith('.sql')&&n<='20261231055629_fireworks_v4_ranked_show.sql').sort())await db.exec(await readFile(new URL(name,migrationDir),'utf8'));
await db.exec('update vk_private.online_settings set fireworks_enabled=true,social_enabled=true,fireworks_v4_enabled=true');
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0];
const rpc=async(name,args=[])=> (await first('select public.'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args)).value;
async function as(user){await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[user]);}
const serialized=fn=>{const op=tail.then(fn);tail=op.catch(()=>{});return op;};
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const reply=(res,data,code=200)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}).end(JSON.stringify(data));};
const invalid=()=>({status:'invalid'});
async function handle(route,token,body){
 if(route==='session'){
  if(sessions.size>=32)return invalid();
  const id=randomUUID(),session=randomUUID(),name='Test Guest '+(++ordinal);
  const looks=[{gender:'male',hairStyle:'classic',hair:'#503a32',face:'oval',skin:'#f1c7a5',eyes:'brown'}, {gender:'female',hairStyle:'long curls',hair:'#a8753e',face:'round',skin:'#ba7959',eyes:'hazel'}, {gender:'male',hairStyle:'curly',hair:'#241b18',face:'angular',skin:'#70452f',eyes:'green'}];
  await db.exec('reset role');await db.query("insert into auth.users(id,email,created_at,email_confirmed_at) values($1,$2,now(),now())",[id,`fixture${ordinal}@example.invalid`]);
  await as(id);await rpc('vk_save_profile',[JSON.stringify({starter:'park',name,...looks[(ordinal-1)%looks.length]}),[],null]);
  sessions.set(session,{id,name});return {token:session,name,preview:true};
 }
 const actor=sessions.get(token);if(!actor)return null;
 await as(actor.id);
 if(route==='join')return uuid(body.requestId)?rpc('vk_fireworks_v4_match_join',[body.requestId]):invalid();
 if(!uuid(body.matchId))return invalid();
 if(route==='status')return rpc('vk_fireworks_v4_match_status',[body.matchId]);
 if(route==='leave')return body.token===null||body.token===undefined||uuid(body.token)?rpc('vk_fireworks_v4_match_leave',[body.matchId,body.token??null]):invalid();
 if(!uuid(body.token)||!Array.isArray(body.events)||body.events.length>360)return invalid();
 if(route==='checkpoint')return Number.isInteger(body.round)?rpc('vk_fireworks_v4_match_checkpoint',[body.matchId,body.token,body.round,JSON.stringify(body.events)]):invalid();
 if(route==='finish'){
  const result=await rpc('vk_fireworks_v4_match_finish',[body.matchId,body.token,JSON.stringify(body.events)]);
  // SQL really validates and records a receipt in the disposable DB. The
  // preview intentionally displays no coins/pins/keys and exposes no wallet.
  if(['completed','already_completed'].includes(result.status)){
   console.log('Synthetic local verified finish',actor.name,result.score,result.coinsAwarded,result.status);
   return {status:result.status,score:result.score,tier:result.tier,hits:result.hits,flawless:result.flawless,perfect:result.perfect,multiplier:result.multiplier,comboCount:result.comboCount,maxStreak:result.maxStreak,roundScores:result.roundScores,coinsAwarded:0,reward:0,firstPinAwarded:false,newPins:[],keyAwarded:false,championHatAwarded:false,preview:true,match:result.match,standings:result.standings};
  }
  return {status:result.status,remainingSeconds:result.remainingSeconds,match:result.match,standings:result.standings,preview:true};
 }
 return invalid();
}
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.glb':'model/gltf-binary','.bin':'application/octet-stream','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1');
  if(url.pathname==='/preview-api-v4/health'&&req.method==='GET')return reply(res,{ready:true,preview:true});
  if(url.pathname.startsWith('/preview-api-v4/')&&req.method==='POST'){
   const route=url.pathname.slice('/preview-api-v4/'.length);
   if(!['session','join','status','checkpoint','finish','leave'].includes(route))return reply(res,invalid(),404);
   let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>65536)return reply(res,invalid(),413);}
   let body;try{body=JSON.parse(raw||'{}');}catch{return reply(res,invalid(),400);}
   if(!body||typeof body!=='object'||Array.isArray(body))return reply(res,invalid(),400);
   const data=await serialized(()=>handle(route,req.headers['x-preview-session'],body));
   if(!data)return reply(res,invalid(),401);return reply(res,data);
  }
  if(req.method!=='GET')return res.writeHead(405).end();
  const relative=url.pathname==='/'?'fireworks-v4-preview.html':decodeURIComponent(url.pathname.slice(1));
  if(relative.split('/').some(x=>x.startsWith('.'))||/^(supabase|online|qa|audio|tests|node_modules)\//.test(relative))return res.writeHead(404).end();
  const file=await realpath(resolve(root,relative));
  if(!file.startsWith(root+sep)||!types[extname(file)])return res.writeHead(404).end();
  const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)],'Cache-Control':'no-store'}).end(bytes);
 }catch(e){console.error('Fixture request failed:',e?.code||e?.message||'error');if(!res.headersSent)reply(res,invalid(),500);else res.end();}
});
server.listen(port,'127.0.0.1',()=>console.log(`Castle Fireworks V4 staged SQL fixture: http://127.0.0.1:${port}/`));
const stop=()=>server.close(async()=>{await tail;await db.close();process.exit(0);});
process.on('SIGTERM',stop);process.on('SIGINT',stop);
