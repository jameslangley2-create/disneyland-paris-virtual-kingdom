const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!B||!fs.existsSync(B))throw new Error('Set BABYLON_JS to a local Babylon.js bundle');fs.mkdirSync(artifacts,{recursive:true});
const media={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const A='b8c20000-0000-4000-8000-000000000004';
let db,serial=Promise.resolve(),saves=0;
const session={user:{id:A,email:'synthetic-local-only@example.test'},access_token:'local-test-session'};
const sdk=`export function createClient(){return {auth:{getSession:async()=>({data:{session:${JSON.stringify(session)}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args={})=>{const r=await fetch('/qa-rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})});return r.json();}}}`;
const whitelist={vk_get_profile:[],vk_save_profile:['p_avatar','p_displayed_pins','p_active_pin'],vk_social_sync:['p_zone','p_position','p_yaw','p_wave'],vk_social_leave:[],vk_fireworks_progress:[],vk_economy_action:['p_kind','p_id'],vk_social_room_sync:['p_stream','p_sequence','p_zone','p_position','p_yaw','p_wave'],vk_hidden_mickey_progress:[]};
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
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__qaFace={state,facePicker,get previewScene(){return previewScene},get previewParts(){return previewParts},get worldEntered(){return worldEntered},get studio(){return studio},get onlineMode(){return onlineMode},get onlineProfile(){return onlineProfile},world,stream:fantasylandStreaming,releaseAllControls,worldControlsAvailable,get interaction(){return interaction}};')]);res.end(bytes);
});
(async()=>{
 const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(path.resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create schema auth;create schema realtime;create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);insert into auth.users(id,email) values ('${A}','synthetic-local-only@example.test');create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to authenticated,anon;create role service_role;`);
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 await db.exec('update vk_private.online_settings set social_enabled=true,fireworks_enabled=true');
 await db.exec('set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[A]);
 const old=await rpc('vk_save_profile',[{starter:'park',name:'Local Avatar QA',face:'angular',gender:'female',hairStyle:'taper fade',skin:'#f1c7a5',eyes:'green',earrings:'none'},[],null]);
 await db.exec('reset role');await db.query('update vk_private.profiles set coins=1500 where user_id=$1',[A]);await db.exec('set role authenticated');
 const knight='medieval-magic-mickey-knight-pin';
 const items=['sir-mickeys-sorcerer-hat','sir-mickeys-sorcerer-tunic','sir-mickeys-sorcerer-trousers'],wear={outfitStyle:'fantasy sorcerer tunic',bottoms:'fantasy indigo trousers',hat:'fantasy pointed hat'};
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const mobile=process.argv[2]==='mobile',device=mobile?'mobile':'desktop';
 const context=await browser.newContext(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1280,height:860},deviceScaleFactor:1,reducedMotion:'reduce'});
 if(!mobile)await context.addInitScript(()=>{sessionStorage.setItem('vk-webgl-recovered','1');localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,distance:'9'}));});
 await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith('http://127.0.0.1'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({body:fs.readFileSync(B),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:sdk});if(u.includes('vk_active_player_count'))return route.fulfill({contentType:'application/json',body:'0'});return route.abort();});
 const page=await context.newPage(),errors=[];page.setDefaultTimeout(90000);page.on('pageerror',e=>{console.error(e);errors.push(e.message)});page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,150))});
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.__qaFace?.onlineProfile?.avatar?.face==='angular',{},{timeout:180000});
 await page.locator('#portal-play').click();await page.waitForFunction(()=>window.__qaFace?.worldEntered&&window.__qaFace.onlineMode,{},{timeout:90000});console.log('Park authenticated and entered');
 const place=async(x,z,alpha=Math.PI/2)=>page.evaluate(({x,z,alpha})=>{const q=__qaFace;q.releaseAllControls();q.state.gateOpened=true;q.world.player.position.set(x,0,z);q.world.camera.target.set(x,1.5,z);q.world.camera.alpha=alpha;q.world.camera.beta=1.36;q.world.camera.radius=8;},{x,z,alpha});
 await place(0,-87.75);await page.locator('#renderCanvas').focus();await page.keyboard.down('w');await page.waitForFunction(()=>__qaFace.stream.busy||__qaFace.stream.loaded,{},{timeout:180000});await page.keyboard.up('w');await page.waitForFunction(()=>__qaFace.stream.loaded&&!__qaFace.stream.busy,{},{timeout:180000});console.log('Fantasyland streamed');
 await place(-14,-124.2);await page.locator('#main-street-shop-action').waitFor({state:'visible'});await page.locator('#main-street-shop-action').click();await page.waitForFunction(()=>__qaFace.world.sirMickeys?.inside,{},{timeout:120000});console.log('Sir Mickey’s entered');
 await place(920,-5.75);await page.waitForFunction(()=>__qaFace.worldControlsAvailable()&&__qaFace.world.parkGuides?.some(g=>g.id==='sir-mickeys-clerk'&&g.root.isEnabled())&&document.querySelector('#park-guide-action').textContent.includes('LÉON'),{},{timeout:45000});
 const guideButton=page.locator('#park-guide-action');await guideButton.waitFor({state:'visible'});console.log('Clerk shown',await guideButton.textContent());await guideButton.click();
 await page.waitForTimeout(1200);console.log('guide click result',await page.evaluate(()=>({name:__qaFace.interaction?.guide?.name,ready:__qaFace.interaction?.ready,t:__qaFace.interaction?.t,p:__qaFace.world.player.position.asArray(),speaker:document.querySelector('#speaker').textContent,reply:document.querySelector('#guest-quest-button').textContent,hidden:document.querySelector('#conversation').classList.contains('hidden'),controls:__qaFace.worldControlsAvailable()})));
 if(!await page.evaluate(()=>!!__qaFace.interaction)){await guideButton.click();await page.waitForTimeout(800);}
 try{await page.waitForFunction(()=>__qaFace.interaction?.ready&&__qaFace.interaction?.guide?.sirMickeys,{},{timeout:30000});await page.locator('#guest-quest-button').waitFor({state:'visible',timeout:15000});}catch(e){await page.screenshot({path:path.join(artifacts,'sorcerer-auth-'+device+'-clerk-failure.png'),timeout:25000});throw e;}
 await page.locator('#guest-quest-button').click();await page.locator('.vkshop').waitFor();console.log('Real Boutique catalogue shown');
 const profileBefore=await serial.then(()=>rpc('vk_get_profile'));let coins=profileBefore.coins;
 for(const [i,id] of items.entries()){
  await page.locator('[data-item="'+id+'"]').click();const price=[500,210,120][i];assert.equal(await page.locator('.vkshop-selected-price').textContent(),price+' Park Coins');
  const img=page.locator('.vkshop-preview img');await img.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const x=document.querySelector('.vkshop-preview img');return x?.complete&&x.naturalWidth>0;});
  if(i===0)await page.screenshot({path:path.join(artifacts,'sorcerer-auth-'+device+'-500-credit-shop.png'),timeout:120000});
  await page.locator('[data-buy="'+id+'"]').click();await page.waitForFunction(id=>document.querySelector('[data-buy="'+id+'"]')?.textContent==='OWNED',id);
  coins-=price;const result=await serial.then(()=>rpc('vk_get_profile'));assert.equal(result.coins,coins);assert(result.ownedItems.includes('wear:'+id));console.log('PASS real shop purchase',id,price,'wallet',result.coins);
 }
 await page.locator('[data-category=pins]').click();assert.equal(await page.locator('.vkshop-items [data-item]').count(),1);
 await page.locator('[data-item="'+knight+'"]').click();assert.equal(await page.locator('.vkshop-selected-price').textContent(),'200 Park Coins');
 const art=await page.locator('.vkshop-preview image').evaluate(async node=>{const i=new Image();i.src=node.getAttribute('href');await i.decode();return [i.naturalWidth,i.naturalHeight];});assert.deepEqual(art,[768,634]);
 await page.screenshot({path:path.join(artifacts,'combined-auth-'+device+'-knight.png'),timeout:120000});
 await page.locator('[data-buy="'+knight+'"]').click();await page.waitForFunction(id=>document.querySelector('[data-buy="'+id+'"]')?.textContent==='OWNED',knight);
 coins-=200;const purchasePin=await serial.then(()=>rpc('vk_get_profile'));assert.equal(purchasePin.coins,coins);assert(purchasePin.ownedItems.includes(knight));assert(await page.locator('[data-buy="'+knight+'"]').isDisabled());
 console.log('PASS real shop Mickey Knight pin purchase, art, repeat guard, wallet',purchasePin.coins);
 await page.locator('#close-panel').click();if(await page.locator('#goodbye').isVisible())await page.locator('#goodbye').click();await page.waitForFunction(()=>!__qaFace.interaction&&__qaFace.worldControlsAvailable());
 await page.locator('#avatar-button').click();await page.getByRole('button',{name:'Wardrobe',exact:true}).click();await page.locator('#character-creator:not(.hidden)').waitFor();
 await page.locator('#wear-outfitStyle').selectOption(wear.outfitStyle);await page.locator('#wear-bottoms').selectOption(wear.bottoms);await page.locator('#wear-hat').selectOption(wear.hat);
 await page.waitForFunction(()=>__qaFace.previewScene?.getFrameId()>3);await page.locator('#zoom-body').click();await page.waitForTimeout(800);
 await page.evaluate(()=>{const c=__qaFace.previewScene.activeCamera;c.alpha=Math.PI/2+.10;c.inertialAlphaOffset=0;c.inertialBetaOffset=0;});await page.waitForTimeout(800);
 const geometry=await page.evaluate(()=>__qaFace.previewScene.meshes.filter(m=>m.isEnabled()&&m.metadata?.fantasyStyle).map(m=>m.metadata.fantasyStyle));assert(geometry.includes('hat:fantasy pointed hat')&&geometry.includes('top:fantasy sorcerer tunic'));
 await page.screenshot({path:path.join(artifacts,'sorcerer-auth-'+device+'-wardrobe.png'),timeout:120000});await page.locator('#create-character').click();await page.getByRole('button',{name:/^Face preset: Heroic/}).waitFor();
 const saved=await serial.then(()=>rpc('vk_get_profile'));for(const [k,v] of Object.entries(wear))assert.equal(saved.avatar[k],v);assert.equal(saved.avatar.outfit,'#b02132');assert.equal(saved.avatar.trousers,'#303b4a');assert.equal(saved.coins,coins);assert(saved.ownedItems.includes(knight));assert(saves>0);console.log('PASS real wardrobe saved and server profile readback',saved.avatar.hat,saved.avatar.outfitStyle,saved.avatar.bottoms,'wallet',saved.coins);
 await page.reload({waitUntil:'domcontentloaded',timeout:120000});await page.waitForFunction(()=>window.__qaFace?.onlineProfile?.avatar?.hat==='fantasy pointed hat',{},{timeout:180000});await page.locator('#portal-play').click();await page.waitForFunction(()=>window.__qaFace?.worldEntered&&window.__qaFace.onlineMode);assert.equal(await page.evaluate(()=>__qaFace.state.avatar.outfitStyle),'fantasy sorcerer tunic');assert.equal(await page.evaluate(()=>__qaFace.state.coins),coins);assert(await page.evaluate(id=>__qaFace.state.pins.includes(id),knight));assert.deepEqual(errors,[]);
 console.log('PASS actual authenticated '+device+' shop entry, guide and 500/210/120 genuine UI purchases, exact wallet, equip, save/reload, new matching geometry');await context.close();
 }finally{await browser?.close();server.close();await db.close();}
})().catch(e=>{console.error(e);process.exit(1);});
