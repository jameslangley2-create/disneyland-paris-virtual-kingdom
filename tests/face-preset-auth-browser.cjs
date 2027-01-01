const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!B||!fs.existsSync(B))throw new Error('Set BABYLON_JS to a local Babylon.js bundle');fs.mkdirSync(artifacts,{recursive:true});
const media={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const A='b8c20000-0000-4000-8000-000000000004';
let db,serial=Promise.resolve(),saves=0;
const session={user:{id:A,email:'synthetic-local-only@example.test'},access_token:'local-test-session'};
const sdk=`export function createClient(){return {auth:{getSession:async()=>({data:{session:${JSON.stringify(session)}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args={})=>{const r=await fetch('/qa-rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})});return r.json();}}}`;
const whitelist={vk_get_profile:[],vk_save_profile:['p_avatar','p_displayed_pins','p_active_pin'],vk_social_sync:['p_zone','p_position','p_yaw','p_wave'],vk_social_leave:[],vk_fireworks_progress:[]};
function flatten(v){return v&&typeof v==='object'&&!Array.isArray(v)?JSON.stringify(v):v;}
const first=async (sql,args=[]) =>(await db.query(sql,args)).rows[0];
async function rpc(fn,args=[]){return (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args.map(flatten))).value;}
const server=http.createServer(async(req,res)=>{
 let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';
 if(req.url==='/qa-rpc'&&req.method==='POST'){
   let raw='';for await(const b of req)raw+=b;const {name,args}=JSON.parse(raw);let response;
   const work=serial.then(async()=>{try{if(!Object.hasOwn(whitelist,name))return {data:null,error:{message:'Local test RPC not implemented',code:'0A000'}};if(name==='vk_save_profile')saves++;return {data:await rpc(name,whitelist[name].map(k=>args[k])),error:null};}catch(e){return{data:null,error:{message:e.message,code:e.code}}}});serial=work.catch(()=>{});response=await work;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(response));return;
 }
 if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',media[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__qaFace={state,facePicker,worldControlsAvailable,get previewScene(){return previewScene},get previewParts(){return previewParts},get worldEntered(){return worldEntered},get studio(){return studio},get onlineMode(){return onlineMode},get onlineProfile(){return onlineProfile}};')]);res.end(bytes);
});
(async()=>{
 const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(path.resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create schema auth;create schema realtime;create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);insert into auth.users(id,email) values ('${A}','synthetic-local-only@example.test');create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to authenticated,anon;create role service_role;`);
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 await db.exec('update vk_private.online_settings set social_enabled=true,fireworks_enabled=true');
 await db.exec('set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[A]);
 const legacy={nose:'broad',eyeShape:'lifted',eyeSize:'large',brows:'bold',freckles:'light',earrings:'hoops'};
 const old=await rpc('vk_save_profile',[{starter:'park',name:'Local Avatar QA',face:'angular',gender:'female',hairStyle:'taper fade',skin:'#f1c7a5',eyes:'green',...legacy},[],null]);for(const [k,v] of Object.entries(legacy))assert.equal(old.avatar[k],v,k+' old DB value');
 await db.exec('reset role');await db.query('update vk_private.profiles set coins=1500 where user_id=$1',[A]);await db.exec('set role authenticated');
 const items=process.env.MOTORS_ONLY==='1'?['motors-victorian-top','motors-victorian-skirt','motors-victorian-boater']:['sir-mickeys-sorcerer-tunic','sir-mickeys-sorcerer-trousers','sir-mickeys-sorcerer-hat','sir-mickeys-rose-tiara'];
 const wear=process.env.MOTORS_ONLY==='1'?{outfitStyle:'victorian promenade',bottoms:'victorian teal skirt',hat:'victorian boater'}:{outfitStyle:'fantasy sorcerer tunic',bottoms:'fantasy indigo trousers',hat:'fantasy pointed hat'};
 for(const i of items){const bought=await rpc('vk_economy_action',['buy_clothing',i]);assert.equal(bought.status,'purchased');}
 const profile=await rpc('vk_save_profile',[{...old.avatar,...wear},[],null]);assert.equal(profile.avatar.face,'angular');assert.equal(profile.avatar.hat,wear.hat);assert.equal(profile.avatar.hairStyle,'taper fade');
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 let browser,page;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const mobile=process.env.QA_MOBILE==='1';const context=await browser.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1280,height:860},deviceScaleFactor:1});await context.addInitScript(()=>localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.8',shadows:false,motion:true,musicVolume:'0'})));

 await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith('http://127.0.0.1'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({body:fs.readFileSync(B),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:sdk});if(u.includes('vk_active_player_count'))return route.fulfill({contentType:'application/json',body:'0'});return route.abort();});
 page=await context.newPage();const errors=[];page.setDefaultTimeout(90000);page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,150));});page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>document.querySelector('#click-to-play')?.textContent==='Enter Online Park'&&!document.querySelector('#click-to-play').disabled,{},{timeout:180000});await page.locator('#portal-play').click({noWaitAfter:true});await page.waitForFunction(()=>window.__qaFace?.onlineProfile?.avatar?.face==='angular',{},{timeout:180000});await page.waitForFunction(()=>window.__qaFace?.worldEntered&&window.__qaFace.onlineMode&&window.__qaFace.worldControlsAvailable()&&document.getElementById('loading').classList.contains('hidden'),{},{timeout:90000});
 console.log('Entered authenticated park; opening Character');await page.locator('#avatar-button').click({timeout:90000,noWaitAfter:true});await page.getByRole('button',{name:/^Face preset: Heroic/}).waitFor({timeout:90000});
 assert.equal(await page.evaluate(()=>window.__qaFace.state.avatar.hat),wear.hat);
 await page.getByRole('button',{name:/^Face preset: Heroic/}).click({noWaitAfter:true});await page.locator('#character-creator:not(.hidden)').waitFor({timeout:90000});
 assert.equal(await page.locator('[data-face-name]').textContent(),'Heroic');assert.equal(await page.locator('#creator-hair-style').inputValue(),'taper fade');await page.waitForFunction(()=>window.__qaFace.previewScene?.getFrameId()>3,{},{timeout:90000});console.log('Authenticated old profile and wardrobe loaded into creator');
 const fields=Object.keys(legacy);for(const k of fields){assert.equal(await page.locator('#creator-'+k).count(),0,k+' removed selector');assert.equal(await page.evaluate(k=>__qaFace.state.avatar[k],k),legacy[k],k+' legacy appearance');}
 // Merely viewing the new simplified editor and saving cannot wipe old
 // cosmetic choices, wallet, wardrobe or inventory. Only deliberate Face
 // selection may replace the hidden face modifiers.
 await page.screenshot({path:path.join(artifacts,'auth-legacy-retained.png'),timeout:120000});
 await page.locator('#create-character').click({noWaitAfter:true});await page.getByRole('button',{name:/^Face preset: Heroic/}).waitFor({timeout:90000});
 const unchanged=await serial.then(()=>rpc('vk_get_profile'));for(const [k,v] of Object.entries(legacy))assert.equal(unchanged.avatar[k],v,k+' retained after save');assert.equal(unchanged.coins,profile.coins);assert.deepEqual(unchanged.ownedItems,profile.ownedItems);
 await page.getByRole('button',{name:/^Face preset: Heroic/}).click({noWaitAfter:true});await page.locator('#character-creator:not(.hidden)').waitFor({timeout:90000});await page.waitForFunction(()=>__qaFace.previewScene?.getFrameId()>3,{},{timeout:120000});
 for(let i=0;i<3;i++)await page.getByRole('button',{name:'Next face preset'}).click({timeout:90000,noWaitAfter:true});
 assert.equal(await page.locator('[data-face-name]').textContent(),'Charming');const canonical={nose:'classic',eyeShape:'almond',eyeSize:'medium',brows:'natural',freckles:'none',earrings:'none'};for(const [k,v] of Object.entries(canonical))assert.equal(await page.evaluate(k=>__qaFace.state.avatar[k],k),v,k+' atomic new preset');await page.locator('#creator-hair-style').selectOption('long curls');
 await page.waitForFunction(()=>window.__qaFace.previewScene?.getFrameId()>3,{},{timeout:90000});
 await page.locator('#zoom-body').click({noWaitAfter:true});await page.waitForTimeout(1500);
 const screenshot=async(angle,name)=>{await page.evaluate(a=>{const c=window.__qaFace.previewScene.activeCamera;c.alpha=a;c.inertialAlphaOffset=0;c.inertialBetaOffset=0;},angle);await page.waitForTimeout(1500);await page.screenshot({path:path.join(artifacts,name),timeout:90000});};
 await screenshot(Math.PI/2,'auth-premium-front.png');await screenshot(0,'auth-premium-side.png');await screenshot(Math.PI*1.5,'auth-premium-back.png');
 await page.locator('#create-character').click({noWaitAfter:true});console.log('Saved new preset via real local RPC');await page.getByRole('button',{name:/^Face preset: Charming/}).waitFor({timeout:90000});assert(saves>0);
 await page.waitForFunction(()=>window.__qaFace.previewScene?.getFrameId()>3,{},{timeout:120000});
 if(process.env.MOTORS_ONLY!=='1'){for(const id of items.slice(0,3)){const img=page.locator('.vkcp img[src*="'+id+'.webp"]');assert(await img.count()>0,id+' profile thumbnail');await img.first().waitFor({state:'attached'});assert(await img.first().evaluate(x=>x.complete&&x.naturalWidth>0),id+' profile thumbnail loaded');}}
 await page.screenshot({path:path.join(artifacts,'auth-character-profile.png'),timeout:120000});
 const got=await serial.then(()=>rpc('vk_get_profile'));assert.equal(got.avatar.face,'charming');assert.equal(got.avatar.hairStyle,'long curls');for(const [k,v] of Object.entries(canonical))assert.equal(got.avatar[k],v,k+' canonical persisted');for(const [k,v] of Object.entries(wear))assert.equal(got.avatar[k],v);assert.equal(got.coins,profile.coins);assert.deepEqual(got.ownedItems,profile.ownedItems);assert.equal(await page.evaluate(()=>window.__qaFace.state.avatar.face),'charming');
 await page.reload({waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>document.querySelector('#click-to-play')?.textContent==='Enter Online Park'&&!document.querySelector('#click-to-play').disabled,{},{timeout:180000});await page.locator('#portal-play').click({noWaitAfter:true});await page.waitForFunction(()=>window.__qaFace?.onlineProfile?.avatar?.face==='charming',{},{timeout:180000});await page.waitForFunction(()=>window.__qaFace?.worldEntered&&window.__qaFace.onlineMode&&window.__qaFace.worldControlsAvailable()&&document.getElementById('loading').classList.contains('hidden'),{},{timeout:90000});console.log('Entered authenticated park; opening Character');await page.locator('#avatar-button').click({timeout:90000,noWaitAfter:true});
 await page.getByRole('button',{name:/^Face preset: Charming/}).waitFor({timeout:90000});assert.equal(await page.evaluate(()=>window.__qaFace.state.avatar.hat),wear.hat);for(const [k,v] of Object.entries(canonical))assert.equal(await page.evaluate(k=>__qaFace.state.avatar[k],k),v,k+' canonical reload');
 if(process.env.MOTORS_ONLY!=='1'){
   await page.getByRole('button',{name:'Wardrobe',exact:true}).click({noWaitAfter:true});await page.locator('#character-creator:not(.hidden)').waitFor();
   await page.locator('#wear-hat').selectOption('fantasy rose tiara');await page.waitForFunction(()=>window.__qaFace.previewScene?.getFrameId()>3,{},{timeout:120000});
   await page.locator('#zoom-body').click({noWaitAfter:true});await page.waitForTimeout(1200);
   const openHatBaked=await page.evaluate(()=>window.__qaFace.previewScene.meshes.filter(m=>m.isEnabled()&&m.metadata?.bakedByBlender).map(m=>m.name));assert(openHatBaked.some(n=>n.includes('long-curls')),'open tiara preserves baked long curls');
   await screenshot(Math.PI/2,'auth-open-hat-front.png');await screenshot(Math.PI*1.5,'auth-open-hat-back.png');
   await page.locator('#create-character').click({noWaitAfter:true});await page.getByRole('button',{name:/^Face preset: Charming/}).waitFor({timeout:90000});
   const after=await serial.then(()=>rpc('vk_get_profile'));assert.equal(after.avatar.hat,'fantasy rose tiara');assert.equal(after.avatar.hairStyle,'long curls');assert.equal(after.avatar.face,'charming');assert.equal(after.coins,profile.coins);assert.deepEqual(after.ownedItems,profile.ownedItems);
 }
 assert.deepEqual(errors,[]);console.log('PASS actual authenticated browser creator + premium outfit + long hair, real local SQL legacy override retention, atomic complete Face save/reload, wallet and ownership, front/back screenshots');
 }catch(error){console.error('auth diagnostic',await page?.evaluate(()=>({note:document.getElementById('splash-note')?.textContent,entry:document.getElementById('click-to-play')?.textContent,profile:window.__qaFace?.onlineProfile?.avatar?.face,entered:window.__qaFace?.worldEntered,creator:!document.getElementById('character-creator')?.classList.contains('hidden'),panel:!document.querySelector('#panel')?.classList.contains('hidden'),loading:!document.getElementById('loading')?.classList.contains('hidden')})).catch(()=>null));await page?.screenshot({path:path.join(artifacts,'auth-diagnostic.png'),timeout:30000}).catch(()=>{});throw error;}finally{await browser?.close();server.close();await db.close();}
})().catch(e=>{console.error(e);process.exit(1);});
