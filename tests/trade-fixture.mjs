// Run only against a disposable local cluster. Each run gets a new database.
import {randomUUID} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {Client} from 'pg';

export async function createTradeFixture(){
 const port=Number(process.env.VK_LOCAL_PG_PORT);
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Set VK_LOCAL_PG_PORT for a disposable loopback test cluster');
 const config={host:'127.0.0.1',user:'postgres',port,database:'postgres',connectionTimeoutMillis:5000};
 const server=new Client(config),name='vk_trade_'+randomUUID().replaceAll('-',''),connections=[];
 await server.connect();
 const close=async()=>{
  await Promise.all(connections.map(c=>c.end()));
  try{await server.query('drop database if exists '+name);}finally{await server.end();}
 };
 async function connect(){
  const c=new Client({...config,database:name});
  await c.connect();connections.push(c);
  await c.query("set statement_timeout='8s';set lock_timeout='5s'");
  return c;
 }
 try{
  await server.query('create database '+name);
  const db=await connect();
  for(const role of ['anon','authenticated','service_role']){
   if(!(await db.query('select 1 from pg_roles where rolname=$1',[role])).rowCount)await db.query('create role '+role);
  }
  await db.query(`
   create schema auth;create schema realtime;
   create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);
   create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
   create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',coalesce(current_setting('request.jwt.claim.is_anonymous',true),'false')='true')$$;
   grant usage on schema auth to anon,authenticated;
   create table realtime.messages(id serial primary key,extension text,payload jsonb);
   create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
   grant usage on schema realtime to authenticated,anon;`);
  const dir=new URL('../supabase/migrations/',import.meta.url);
  for(const f of (await readdir(dir)).filter(n=>n.endsWith('.sql')).sort())await db.query(await readFile(new URL(f,dir),'utf8'));
  await db.query('update vk_private.online_settings set social_enabled=true');
  async function guest(nickname){
   const c=await connect(),uid=randomUUID(),stream=randomUUID();
   await db.query('insert into auth.users(id) values ($1)',[uid]);
   await c.query('set role authenticated');
   await c.query("select set_config('request.jwt.claim.sub',$1,false)",[uid]);
   let sequence=0;
   const rpc=async(fn,...args)=>(await c.query('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as r',args)).rows[0].r;
   const sync=(zone='emporium',pos={x:440,y:0,z:4},seq=++sequence)=>rpc('vk_social_room_sync',stream,seq,zone,pos,0,false);
   const act=async(action,t=null,pins=null,id=null)=>(await rpc('vk_pin_trade',action,t?.id??null,id,t?.revision??null,pins)).status;
   await rpc('vk_save_profile',{name:nickname,starter:'park'},[],null);
   const id=(await sync()).self.id;
   return {c,uid,id,rpc,sync,act,invite:peer=>act('invite',null,null,peer.id),
    buy:pin=>rpc('vk_economy_action','buy_pin',pin),profile:()=>rpc('vk_get_profile')};
  }
  return {db,guest,close,connect};
 }catch(e){await close();throw e;}
}
