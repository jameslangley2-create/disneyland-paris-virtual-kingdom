// Joint local-only QA of independent staged Lanyard + Fireworks Magic.
// Real local website/authentication, Babylon world + preview, actual account
// setters backed by disposable PGlite, and a synthetic same-room peer.
// No production service, accounts, external resources or economy mutation.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-lanyard'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');fs.mkdirSync(out,{recursive:true});
const A='be510000-0000-4000-8000-000000000001',PEER='be510000-0000-4000-8000-000000000002',STREAM='ce510000-0000-4000-8000-000000000002';
const LOCAL_PINS=['castle-pin','main-street-usa-pin','medieval-magic-mickey-knight-pin','hm-2019-barnyard-concert-pin','hm-2019-barn-dance-pin','cafe-pin','gifts-pin','fireworks-gold-medal','fireworks-magic-pin'];
const WORN=LOCAL_PINS.slice(0,5),OFFERS=['cafe-pin','gifts-pin'];
const PEER_PINS=['castle-pin','bakery-pin','arcade-pin','hm-2019-steamboat-willie-pin','fireworks-pin','medieval-magic-mickey-knight-pin','fireworks-magic-pin'];
const PEER_FAVORITES=PEER_PINS.slice(0,5),PEER_OFFERS=['arcade-pin','bakery-pin'];
const session={user:{id:A,email:'local-only@example.test'},access_token:'local-test-session'};
const sdk=`export function createClient(){return {auth:{getSession:async()=>({data:{session:${JSON.stringify(session)}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args={})=>{const r=await fetch('/qa-rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})});return r.json();}}}`;
const whitelist={vk_get_profile:[],vk_save_profile:['p_avatar','p_displayed_pins','p_active_pin'],vk_set_favorite_pins:['p_pin_ids'],vk_set_trade_offer_pins:['p_pin_ids'],vk_social_sync:['p_zone','p_position','p_yaw','p_wave'],vk_social_room_sync:['p_stream','p_sequence','p_zone','p_position','p_yaw','p_wave'],vk_social_leave:[],vk_social_peer_profile:['p_player_id'],vk_pin_trade:['p_action','p_trade_id','p_player_id','p_revision','p_pins'],vk_fireworks_progress:[],vk_hidden_mickey_progress:[],vk_pirates_treasure_progress:[],vk_fireworks_magic_progress:[],vk_fireworks_magic_equip:['p_equipped'],vk_fireworks_magic_activate:[],vk_fireworks_magic_nearby:[]};
const mime={'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav'};
let db,serial=Promise.resolve(),peerId,peerSequence=0,timer,closing=false;const calls=[];
const first=async(sql,args=[])=> (await db.query(sql,args)).rows[0],flatten=v=>v&&typeof v==='object'&&!Array.isArray(v)?JSON.stringify(v):v;
const rpc=async(fn,args=[])=> (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args.map(flatten))).value;
async function as(id){await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);}
function queue(fn){const run=serial.then(fn);serial=run.catch(()=>{});return run;}
const peerBeat=()=>queue(async()=>{await as(PEER);const r=await rpc('vk_social_room_sync',[STREAM,++peerSequence,'esplanade',{x:1.7,y:0,z:109.4},0,false]);peerId=r.self.id;return r;});
const readAccount=()=>queue(async()=>{await as(A);return rpc('vk_get_profile');});
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/qa-rpc'&&req.method==='POST'){
  let raw='';for await(const b of req)raw+=b;const {name,args}=JSON.parse(raw);
  const response=await queue(async()=>{try{if(!Object.hasOwn(whitelist,name))return {data:null,error:{message:'Local test RPC not implemented',code:'0A000'}};await as(A);const data=await rpc(name,whitelist[name].map(k=>args[k]));calls.push({name,status:data?.status});return {data,error:null};}catch(e){return {data:null,error:{message:e.message,code:e.code}};}});
  return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(response));
 }
 let p=path.resolve(root,'.'+u.pathname);if(u.pathname.endsWith('/'))p=path.join(p,'index.html');
 if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__lanyardQA={state,world,engine,worldControlsAvailable,releaseAllControls,get onlineMode(){return onlineMode},get worldEntered(){return worldEntered},get profile(){return onlineProfile},get previewScene(){return previewScene},get previewParts(){return previewParts},get multiplayer(){return multiplayer},get social(){return socialUI},get publicProfile(){return publicCharacterProfile},get lanyard(){return lanyardEditor},get magicStatus(){return magicStatus},get magicSafe(){return magicWorldSafe(true)},get magicCount(){return magicDirector?.activeCount??0},get cooldown(){return magicCooldownSeconds()}};')]);
 res.end(bytes);
});
(async()=>{
 const {PGlite}=await import(pathToFileURL(path.resolve(process.env.PGLITE_MODULE)).href);db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create schema realtime;create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);insert into auth.users(id,email) values ('${A}','local-only@example.test'),('${PEER}','peer-only@example.test');create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to authenticated,anon;`);
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 await db.exec('update vk_private.online_settings set social_enabled=true,trading_enabled=true,fireworks_enabled=true,fireworks_magic_enabled=true');
 for(const [id,name,pins,worn,offers] of [[A,'Lanyard Local QA',LOCAL_PINS,WORN,OFFERS],[PEER,'Peer Collector',PEER_PINS,PEER_FAVORITES,PEER_OFFERS]]){
  await as(id);await rpc('vk_save_profile',[{starter:'park',name,face:'oval',gender:'male',hairStyle:'classic'},[],null]);
  await db.exec('reset role');await db.query('update vk_private.profiles set pins=$2,owned_items=$2,displayed_pins=array(select k from unnest($2::text[]) k where k<>\'fireworks-magic-pin\'),favorite_pins=$3,trade_offer_pins=$4,coins=730 where user_id=$1',[id,pins,worn,offers]);
 }
 await as(PEER);assert((await rpc('vk_fireworks_magic_equip',[true])).equipped);await peerBeat();if(process.env.QA_DB_ONLY==='1'){const seeded=await readAccount();assert.deepEqual(seeded.pins,LOCAL_PINS);assert.deepEqual(seeded.favoritePins,WORN);assert.deepEqual(seeded.tradeOfferPins,OFFERS);assert(!seeded.displayedPins.includes('fireworks-magic-pin'));assert.equal(seeded.coins,730);console.log('PASS joint synthetic SQL fixture and separate equipped peer; no browser');await db.close();return;}timer=setInterval(()=>{if(!closing)peerBeat().catch(e=>console.error('Local peer heartbeat',e.message));},5000);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;let browser;
 try{
 const desktop=process.env.QA_DEVICE==='desktop';
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const ctx=await browser.newContext(desktop?{viewport:{width:1280,height:860},deviceScaleFactor:1,reducedMotion:'reduce'}:{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',userAgent:'Mozilla/5.0 (Linux; Android 15; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0 Mobile Safari/537.36'});
 await ctx.addInitScript(()=>{sessionStorage.setItem('vk-webgl-recovered','1');localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,distance:'9',musicVolume:'0'}));});
 await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(origin+'/'))return r.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return r.fulfill({body:fs.readFileSync(bundle),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return r.fulfill({body:sdk,contentType:'text/javascript'});if(u.includes('vk_active_player_count'))return r.fulfill({body:'2',contentType:'application/json'});if(u.includes('fonts.googleapis.com'))return r.fulfill({body:'',contentType:'text/css'});return r.abort();});
 const page=await ctx.newPage(),errors=[];page.setDefaultTimeout(90000);page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,180))});
 const name=desktop?'desktop':'mobile';
 const tap=async locator=>{ if(process.env.QA_FAST_INPUT==="1"){await locator.waitFor({state:"visible",timeout:120000}); await locator.evaluate(e=>{e.scrollIntoView({block:"nearest"});if(e.disabled)throw Error("disabled target");});const b=await locator.boundingBox();assert(b&&b.width>0&&b.height>0,"visible input target");await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);return;}return desktop?locator.click():locator.tap();};
 // Keep actual game loop/input and matrix updates running between
 // genuine rendered captures on the cloud software GPU.
 const sample=()=>page.evaluate(()=>{const q=__lanyardQA,s=q.previewScene||q.world.scene;if(s.__qaRender)return;s.__qaRender=s.render.bind(s);s.render=(...args)=>{s.activeCamera?.getViewMatrix(true);s.__qaTick=(s.__qaTick||0)+1;};});
 const capture=async label=>{const data=await page.evaluate(()=>{const s=__lanyardQA.previewScene||__lanyardQA.world.scene;if(s.__qaRender)s.__qaRender();else s.render();const canvas=s.getEngine().getRenderingCanvas();return canvas.toDataURL('image/png');});assert(data.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,name+'-'+label+'-actual-canvas.png'),Buffer.from(data.split(',')[1],'base64'));console.log('CAPTURE actual canvas',name,label);if(!process.env.QA_CANVAS_ONLY){try{await page.screenshot({path:path.join(out,name+'-'+label+'.png'),timeout:30000});console.log('CAPTURE game UI',name,label);}catch(e){console.log('Compositor snapshot timeout, retained actual rendered canvas',label);}}};
 const countPins=(which='preview')=>page.evaluate(w=>{const q=__lanyardQA,s=w==='preview'?q.previewScene:q.world.scene;return s?.meshes.filter(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled()).length||0;},which);
 const atlasProof=()=>page.evaluate(()=>{const q=__lanyardQA,s=q.previewScene,mesh=s.meshes.find(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled()),tex=mesh?.material?.diffuseTexture,c=tex?.getContext();if(!c)return [];return Array.from({length:5},(_,i)=>{const data=c.getImageData(i*96,32,96,96).data;let filled=0;const colors=new Set();for(let j=0;j<data.length;j+=4)if(data[j+3]>50){filled++;colors.add((data[j]>>4)*256+(data[j+1]>>4)*16+(data[j+2]>>4));}return {filled,colors:colors.size};});});
 await page.goto(origin+'/',{waitUntil:'commit',timeout:120000});
 await page.waitForFunction(()=>{const b=document.querySelector('#click-to-play');return b&&!b.hidden&&!b.disabled;},{},{timeout:240000});
 await tap(page.locator('#portal-play'));
 await page.waitForFunction(()=>window.__lanyardQA?.onlineMode&&__lanyardQA.worldEntered&&__lanyardQA.worldControlsAvailable(),{},{timeout:240000});
 console.log('PASS real authenticated lazy entry',name);await sample();
 const state=await page.evaluate(()=>({pins:__lanyardQA.state.pins,favoritePins:__lanyardQA.state.favoritePins,tradeOfferPins:__lanyardQA.state.tradeOfferPins,coins:__lanyardQA.state.coins}));
 assert.deepEqual(state.pins,LOCAL_PINS);assert.deepEqual(state.favoritePins,WORN);assert.deepEqual(state.tradeOfferPins,OFFERS);assert.equal(state.coins,730);
 if(process.env.QA_MAGIC_ONLY==="1"){await tap(page.locator('button[data-panel="lanyard"]'));await page.waitForSelector('[data-magic-section]',{state:"visible",timeout:120000});await sample();}else{
 await tap(page.locator('button[data-panel="lanyard"]'));
 await page.waitForSelector('.vkln-avatar',{state:'visible'});await page.waitForFunction(()=>__lanyardQA.previewScene?.meshes.filter(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled()).length===5,{},{timeout:120000});
 await sample();const art=await atlasProof();assert.equal(art.length,5);assert(art.every(a=>a.filled>200&&a.colors>8),JSON.stringify(art));console.log('PASS actual five-pin art atlas',art);
 assert.equal(await page.locator('.vkln-slot').count(),5);await capture('worn-favourites');
 // Swap and replace by actual touch controls. Selection must survive server
 // save and update the live preview, not merely highlight UI buttons.
 await tap(page.locator('.vkln-slot').nth(0));
 await tap(page.locator('.vkln-pin').filter({hasText:'Mickey Knight'}));
 await page.waitForFunction(()=>__lanyardQA.state.favoritePins[0]==='medieval-magic-mickey-knight-pin');
 let saved=await readAccount();assert.equal(saved.favoritePins[2],'castle-pin');assert.equal(saved.favoritePins[0],'medieval-magic-mickey-knight-pin');
 await tap(page.locator('.vkln-slot').nth(4));await tap(page.locator('.vkln-pin').filter({hasText:'Café Belle'}));
 await page.waitForFunction(()=>__lanyardQA.state.favoritePins[4]==='cafe-pin');
 await page.waitForFunction(()=>__lanyardQA.previewScene?.meshes.filter(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled()).length===5);
 saved=await readAccount();assert.equal(saved.favoritePins[4],'cafe-pin');assert.equal(saved.favoritePins.length,5);assert.deepEqual(saved.tradeOfferPins,OFFERS);
 await capture('favourites-updated');
 await tap(page.getByRole('button',{name:'Trade offers · 15',exact:true}));assert.equal(await page.locator('.vkln-slot').count(),15);
 assert.equal(await page.locator('.vkln-pin').filter({hasText:'Barnyard Concert'}).count(),0,'bound quest award never tradeable');assert.equal(await page.locator('.vkln-pin').filter({hasText:'Fireworks Magic'}).count(),0,'bound Magic never tradeable');
 await tap(page.locator('.vkln-slot').nth(2));await tap(page.locator('.vkln-pin').filter({hasText:'Mickey Knight'}));await page.waitForFunction(()=>__lanyardQA.state.tradeOfferPins.length===3);
 saved=await readAccount();assert.deepEqual(saved.tradeOfferPins,[...OFFERS,'medieval-magic-mickey-knight-pin']);assert.deepEqual(saved.pins,LOCAL_PINS);assert.equal(saved.coins,730);
 await capture('explicit-trade-offers');
 await tap(page.locator('.vkln-slot').nth(1));await tap(page.locator('.vkln-remove'));await page.waitForFunction(()=>__lanyardQA.state.tradeOfferPins.length===2);
 saved=await readAccount();assert.deepEqual(saved.tradeOfferPins,['cafe-pin','medieval-magic-mickey-knight-pin']);assert.deepEqual(saved.pins,LOCAL_PINS);assert.equal(saved.coins,730);assert.deepEqual(saved.displayedPins,LOCAL_PINS.filter(id=>id!=='fireworks-magic-pin'));
 }
 // Magic is a separate earned slot, even while the real Lanyard preview
 // is open. This must not mutate favourite/trade/legacy selections.
 const magic=page.locator('[data-magic-section]');await magic.waitFor({state:'visible'});
 await page.waitForFunction(()=>__lanyardQA.magicStatus?.enabled&&__lanyardQA.magicSafe,{},{timeout:60000});
 const beforeMagic=await readAccount();await magic.scrollIntoViewIfNeeded();assert(await magic.locator('[data-magic-equip]').isEnabled());await tap(magic.locator('[data-magic-equip]'));
 await page.waitForFunction(()=>__lanyardQA.magicStatus?.equipped===true&&!document.querySelector('[data-magic-activate]')?.disabled,{},{timeout:60000});assert.deepEqual(await readAccount(),beforeMagic);console.log('PASS Magic equipped via actual new Lanyard, all legacy/favourite/trade fields and wallet unchanged');
 await magic.scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('[data-magic-section] img')?.src.includes('fireworks-magic.webp')&&document.querySelector('[data-magic-section] img')?.complete&&document.querySelector('[data-magic-section] img')?.naturalWidth===512);console.log('PASS exact selected original 512px Magic art decoded in actual Lanyard');if(!process.env.QA_CANVAS_ONLY||process.env.QA_MAGIC_UI==='1')try{await magic.screenshot({path:path.join(out,name+'-magic-equipped-actual-ui.png'),timeout:30000});}catch(e){console.log('Magic UI screenshot timeout; actual UI state verified');}
 await tap(magic.locator('[data-magic-activate]'));
 await page.waitForFunction(()=>__lanyardQA.cooldown>0&&!__lanyardQA.previewScene&&__lanyardQA.worldControlsAvailable(),{},{timeout:60000});
 assert(calls.some(e=>e.name==='vk_fireworks_magic_activate'&&e.status==='cast'));assert.deepEqual(await readAccount(),beforeMagic);
 await page.waitForFunction(()=>__lanyardQA.magicCount>0,{},{timeout:10000});console.log('PASS actual local world Magic accepted and running; editor preview disposed');
 await page.waitForFunction(()=>__lanyardQA.world.scene.meshes.filter(m=>m.name.startsWith('fireworks-magic-mickey-face')&&m.isEnabled()).length>=3,{},{timeout:10000});
 const localMagic=await page.evaluate(()=>{const s=__lanyardQA.world.scene;(s.__qaRender||s.render.bind(s))();return s.getEngine().getRenderingCanvas().toDataURL('image/png');});fs.writeFileSync(path.join(out,name+'-magic-world-cast-actual-canvas.png'),Buffer.from(localMagic.split(',')[1],'base64'));
 await tap(page.locator('button[data-panel="lanyard"]'));await magic.waitFor({state:'visible'});await sample();assert(await magic.locator('[data-magic-activate]').isDisabled());assert.match(await magic.locator('[data-magic-activate]').innerText(),/^Ready in /);console.log('PASS actual Lanyard cooldown disabled during recharge');
 await magic.scrollIntoViewIfNeeded();if(!process.env.QA_CANVAS_ONLY||process.env.QA_MAGIC_UI==='1')try{await magic.screenshot({path:path.join(out,name+'-magic-cooldown-actual-ui.png'),timeout:30000});}catch(e){console.log('Magic cooldown screenshot timeout; actual UI state verified');}
 await tap(page.locator('#close-panel'));await page.waitForFunction(()=>__lanyardQA.worldControlsAvailable()&&!__lanyardQA.previewScene);
 await tap(page.locator('button[data-panel="backpack"]'));await tap(page.getByRole('button',{name:/Special Collectibles/}));await tap(page.locator('.pb-pin-card').filter({hasText:'Fireworks Magic'}));await page.waitForFunction(()=>document.querySelector('.pb-detail .pb-detail-name')?.textContent==='Fireworks Magic'&&document.querySelector('.pb-detail img')?.src.includes('fireworks-magic.webp')&&document.querySelector('.pb-detail img')?.complete&&document.querySelector('.pb-detail img')?.naturalWidth===512);await page.locator('.pb-detail').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,name+'-magic-pinbook-actual-ui.png'),timeout:30000});assert.deepEqual(await readAccount(),beforeMagic);console.log('PASS actual private Pinbook original art, reward and account unchanged');await tap(page.locator('#close-panel'));await page.waitForFunction(()=>__lanyardQA.worldControlsAvailable());
 if(process.env.QA_MAGIC_ONLY==="1"){assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,name+'-magic-only-report.json'),JSON.stringify({device:name,initial:state,accountAfter:await readAccount(),errors,rpcCalls:calls},null,2));console.log("PASS lean actual authenticated Magic Lanyard and Pinbook path",name);await ctx.close();return;}
 // The real world avatar still wears the same five real images.
 assert.equal(await page.evaluate(()=>__lanyardQA.world.player.getChildMeshes().filter(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled()).length),5);
 await page.evaluate(()=>{const q=__lanyardQA,c=q.world.camera;q.releaseAllControls();q.world.player.position.set(0,0,110);c.target.set(0,1.5,110);c.alpha=Math.PI/2;c.beta=1.4;c.radius=6;c.getViewMatrix(true);});
 await peerBeat();await page.waitForFunction(()=>__lanyardQA.world.scene.transformNodes.some(n=>n.metadata?.remoteAvatar&&n.getChildMeshes().filter(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled()).length===5),{},{timeout:120000});
 console.log('PASS actual same-room peer has five favourites on model');await capture('nearby-peer-favourites');
 // A different synthetic authenticated actor casts via the same isolated
 // SQL backend. The actual browser must consume it through normal presence.
 await page.waitForFunction(()=>__lanyardQA.magicCount===0,{},{timeout:15000});await peerBeat();
 const remoteMagic=await queue(async()=>{await as(PEER);return rpc('vk_fireworks_magic_activate');});assert.equal(remoteMagic.status,'cast');
 await page.waitForFunction(()=>__lanyardQA.magicCount>0,{},{timeout:15000});console.log('PASS actual nearby peer Magic received by real local game');
 await page.waitForFunction(()=>__lanyardQA.world.scene.meshes.filter(m=>m.name.startsWith('fireworks-magic-mickey-face')&&m.isEnabled()).length>=3,{},{timeout:10000});
 const remoteFrame=await page.evaluate(()=>{const s=__lanyardQA.world.scene;(s.__qaRender||s.render.bind(s))();return s.getEngine().getRenderingCanvas().toDataURL('image/png');});fs.writeFileSync(path.join(out,name+'-magic-nearby-peer-actual-canvas.png'),Buffer.from(remoteFrame.split(',')[1],'base64'));

 // A normal in-world pick opens a peer menu. The profile response can be
 // obtained only for an actual nearby peer and contains no private data.
 const point=await page.evaluate(()=>{const q=__lanyardQA,s=q.world.scene,node=s.transformNodes.find(n=>n.metadata?.remoteAvatar&&n.getChildMeshes().some(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled())),p=node.getAbsolutePosition().add(new BABYLON.Vector3(0,1.9,0)),c=s.activeCamera,v=BABYLON.Vector3.Project(p,BABYLON.Matrix.Identity(),s.getTransformMatrix(),c.viewport.toGlobal(q.engine.getRenderWidth(),q.engine.getRenderHeight())),box=document.querySelector('#renderCanvas').getBoundingClientRect();return {x:box.left+v.x/q.engine.getRenderWidth()*box.width,y:box.top+v.y/q.engine.getRenderHeight()*box.height};});
 if(desktop)await page.mouse.click(point.x,point.y);else await page.touchscreen.tap(point.x,point.y);
 try{await page.waitForSelector('.vkln-public-board',{state:'visible',timeout:18000});console.log('PASS actual in-world avatar pick');}
 catch{console.log('In-world pick not delivered at projected point; use existing visible Friends menu');await tap(page.getByRole('button',{name:/^Friends list/}));await tap(page.getByRole('button',{name:'View player Peer Collector'}));await page.waitForSelector('.vkln-public-board',{state:'visible',timeout:35000});}
 assert.equal(await page.locator('.vkln-public-pin').count(),2);assert.match(await page.locator('.vkln-public-board').innerText(),/Discovery Arcade|Bakery/);
 assert(!/Medieval Magic|Mickey Knight/.test(await page.locator('.vkln-public-board').innerText()),'unoffered peer collection pin remains private');
 await capture('peer-trade-board');
 const view=page.getByRole('button',{name:/View Character/});await tap(view);await page.waitForFunction(()=>__lanyardQA.publicProfile?.isOpen()&&__lanyardQA.previewScene?.meshes.filter(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled()).length===5,{},{timeout:120000});
 await sample();assert.equal(await countPins(),5);await capture('peer-public-profile');
 if(process.env.QA_RELOAD==='1'){
  await page.reload({waitUntil:'commit',timeout:120000});
  await page.waitForFunction(()=>{const b=document.querySelector('#click-to-play');return b&&!b.hidden&&!b.disabled;},{},{timeout:240000});
  await tap(page.locator('#portal-play'));await page.waitForFunction(()=>window.__lanyardQA?.onlineMode&&__lanyardQA.worldEntered&&__lanyardQA.worldControlsAvailable(),{},{timeout:240000});await sample();
  const restored=await page.evaluate(()=>({favoritePins:__lanyardQA.state.favoritePins,tradeOfferPins:__lanyardQA.state.tradeOfferPins,coins:__lanyardQA.state.coins}));
  assert.deepEqual(restored,{favoritePins:saved.favoritePins,tradeOfferPins:saved.tradeOfferPins,coins:730});
  console.log('PASS authenticated reload restores both independent selections and wallet');
 }
 assert(calls.some(c=>c.name==='vk_set_favorite_pins'&&c.status==='saved'));assert(calls.some(c=>c.name==='vk_set_trade_offer_pins'&&c.status==='saved'));assert(calls.some(c=>c.name==='vk_social_peer_profile'&&c.status==='ok'));assert.deepEqual(errors,[]);
 const report={device:name,art,initial:state,saved:{favoritePins:saved.favoritePins,tradeOfferPins:saved.tradeOfferPins,pins:saved.pins,coins:saved.coins},peerOfferCount:2,errors,rpcCalls:calls};
 fs.writeFileSync(path.join(out,name+'-report.json'),JSON.stringify(report,null,2));
 console.log('PASS authenticated Lanyard + Fireworks Magic, independent selections/cooldown, actual local and nearby effects, five-pin atlas and peer inspection',name);
 await ctx.close();
 }finally{closing=true;clearInterval(timer);await browser?.close();server.close();await serial;await db.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
