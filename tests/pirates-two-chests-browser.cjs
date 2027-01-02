// Actual account adapter + production treasure UI + real local Postgres SQL
// (PGlite engine). Local fixture only; no live accounts or remote requests.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-two-chests'));
const uid='ff123456-0000-4000-8000-000000000001';
let db,dropNext=false,serial=Promise.resolve(),calls=[];
const q=async(sql,args=[]) => (await db.query(sql,args)).rows[0];
const rpc=async(n,args=[]) => (await q('select public.'+n+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') value',args)).value;
const as=async()=>{await db.exec('reset role;set role authenticated');await q("select set_config('request.jwt.claim.sub',$1,false)",[uid]);};
const whitelist={vk_get_profile:[],vk_pirates_treasure_progress_v3:[],vk_pirates_treasure_open_v3:['p_chest','p_day']};
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/ui/pirates-treasure.css"><style>html,body,#game-shell{margin:0;width:100%;height:100%;overflow:hidden;position:relative;background:#1d3245}#chests{position:absolute;bottom:8px;left:10px;display:flex;gap:5px}#chests button{padding:12px}</style><main id="game-shell"><canvas id="renderCanvas"></canvas><section id="chests"><button data-id="1">Chest I</button><button data-id="2">Chest II</button><button data-id="3">Chest III</button><button data-id="4">Chest IV</button><button data-id="5">Chest V</button></section></main><script type="module">
import {createAccountController} from '/online/account.js?v=two-chests1';import {createPiratesTreasureUI} from '/ui/pirates-treasure.js?v=two-chests1';
const session={user:{id:'${uid}',email:'qa@example.invalid'},access_token:'local-only'};
const client={auth:{getSession:async()=>({data:{session}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args)=>await (await fetch('/rpc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,args})})).json()};
const account=createAccountController({config:{url:'https://example.supabase.co',publicKey:'sb_publishable_mock'},clientFactory:async()=>client});
await account.bootstrap();await account.loadProfile();
const qa=window.qa={account,animations:[]};
qa.ui=createPiratesTreasureUI({host:document.getElementById('game-shell'),onRead:()=>account.piratesTreasureProgress(),onOpen:(chest,day)=>account.piratesTreasureOpen(chest,day),
 onAnimate:async(r,phase)=>{qa.animations.push(r.chestNumber);phase('suspense');phase('opening');phase('item');},
 sounds:{unlock(){},play(){},stop(){}}});
document.querySelector('#chests').addEventListener('click',e=>{if(e.target.dataset.id)qa.ui.select(+e.target.dataset.id);});
qa.ui.enter();
</script>`;
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/')return res.writeHead(200,{'content-type':'text/html'}).end(fixture);
 if(url.pathname==='/rpc'&&req.method==='POST'){
  let raw='';for await(const b of req)raw+=b;
  const {name,args}=JSON.parse(raw),work=serial.then(async()=>{
   try{assert(Object.hasOwn(whitelist,name));calls.push({name,args});const data=await rpc(name,whitelist[name].map(k=>args[k]));
    if(name==='vk_pirates_treasure_open_v3'&&dropNext){dropNext=false;return {data:null,error:{code:'network',message:'simulated receipt loss after committed transaction'}};}return {data,error:null};
   }catch(e){return {data:null,error:{code:e.code||'local',message:e.message}};}
  });serial=work.catch(()=>{});return res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify(await work));
 }
 const f=path.resolve(root,'.'+url.pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f))return res.writeHead(404).end();return res.writeHead(200,{'content-type':f.endsWith('.css')?'text/css':'text/javascript'}).end(fs.readFileSync(f));
});
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const {PGlite}=await import(pathToFileURL(process.env.PGLITE_MODULE).href);db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz);create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id));create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to authenticated,anon;insert into auth.users(id,email) values ('${uid}','local@example.invalid');`);
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 await as();await rpc('vk_save_profile',[JSON.stringify({starter:'park',name:'QA Guest'}),[],null]);const p=await rpc('vk_get_profile'),coins=p.coins;
 await db.exec('reset role');await db.query('insert into vk_private.fireworks_progress(user_id,shows,gold_shows,keys_earned) values($1,3,3,3)',[uid]);
 await db.exec("create or replace function vk_private.pirates_random_below(n integer) returns integer language sql volatile set search_path=pg_catalog as $$select 0$$");
 await as();await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(origin);
 await page.waitForFunction(()=>qa.ui.progress?.keys===3);const day=(await rpc('vk_pirates_treasure_progress_v3')).day;
 assert.match(await page.locator('.pirates-treasure-hud').innerText(),/3 treasure keys.*0\/2 opened today.*2 available/);
 await page.getByRole('button',{name:'Chest I',exact:true}).tap();assert.match(await page.locator('.pirates-treasure-copy').innerText(),/up to 2 different chests/);
 await page.screenshot({path:path.join(out,'two-chests-offer-mobile.png')});
 dropNext=true;await page.locator('.pirates-primary').tap();await page.waitForFunction(()=>document.querySelector('.pirates-primary').textContent==='Retry safely');
 assert.equal((await rpc('vk_get_profile')).coins,coins+100);
 await page.locator('.pirates-primary').tap();await page.waitForFunction(()=>qa.ui.progress?.dailyOpeningsUsed===1&&!qa.ui.isBusy);
 assert.deepEqual(calls.filter(c=>c.name==='vk_pirates_treasure_open_v3').map(c=>c.args),[{p_chest:1,p_day:day},{p_chest:1,p_day:day}]);
 assert.match(await page.locator('.pirates-treasure-copy').innerText(),/choose a different chest/);
 assert.match(await page.locator('.pirates-treasure-balance').innerText(),/2 treasure keys.*1\/2 opened today.*1 available/);
 assert.equal((await rpc('vk_get_profile')).coins,coins+100);
 await page.screenshot({path:path.join(out,'two-chests-first-receipt-mobile.png')});
 await page.locator('.pirates-secondary').tap();await page.getByRole('button',{name:'Chest I',exact:true}).tap();
 assert(await page.locator('.pirates-primary').isHidden());assert.match(await page.locator('h2').innerText(),/Today.s treasure.*Chest I/);
 await page.locator('.pirates-secondary').tap();await page.getByRole('button',{name:'Chest II',exact:true}).tap();
 assert(await page.locator('.pirates-primary').isVisible());await page.locator('.pirates-primary').tap();await page.waitForFunction(()=>qa.ui.progress?.dailyOpeningsUsed===2&&!qa.ui.isBusy);
 assert.equal((await rpc('vk_get_profile')).coins,coins+200);assert.equal((await rpc('vk_pirates_treasure_progress_v3')).keys,1);
 assert.match(await page.locator('.pirates-treasure-balance').innerText(),/1 treasure key.*2\/2 opened today.*0 available/);
 await page.screenshot({path:path.join(out,'two-chests-second-receipt-mobile.png')});
 await page.locator('.pirates-secondary').tap();await page.getByRole('button',{name:'Chest III',exact:true}).tap();assert(await page.locator('.pirates-primary').isHidden());
 assert.match(await page.locator('.pirates-treasure-copy').innerText(),/used all 2 chest openings today/);
 await page.screenshot({path:path.join(out,'two-chests-daily-limit-mobile.png')});
 assert.equal(calls.filter(c=>c.name==='vk_pirates_treasure_open_v3').length,3);
 assert.deepEqual(await page.evaluate(()=>qa.animations),[1,2]);assert.deepEqual(errors,[]);
 console.log('PASS mobile production account adapter + real SQL + actual chest DOM: initial balance, lost response retried once without duplicate, two distinct chest rewards, first receipt remains reviewable, third blocked while spare banked');
 await ctx.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{server.close();await db?.close();});
