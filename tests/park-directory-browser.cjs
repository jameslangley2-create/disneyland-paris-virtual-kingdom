const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'..'),B=process.env.BABYLON_JS,artifacts=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-output'));
if(!B||!fs.existsSync(B))throw new Error('Set BABYLON_JS to a local Babylon.js bundle');fs.mkdirSync(artifacts,{recursive:true});
const media={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const A='b8c20000-0000-4000-8000-000000000044',B1='b8c20000-0000-4000-8000-000000000045',C='b8c20000-0000-4000-8000-000000000046',D='b8c20000-0000-4000-8000-000000000047',E='b8c20000-0000-4000-8000-000000000048';
let db,serial=Promise.resolve(),saves=0;
const session={user:{id:A,email:'synthetic-local-only@example.test'},access_token:'local-test-session'};
const sdk=`export function createClient(){return {auth:{getSession:async()=>({data:{session:${JSON.stringify(session)}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name,args={})=>{const r=await fetch('/qa-rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,args})});return r.json();}}}`;
const whitelist={vk_community:['p_action','p_player_id','p_wanted','p_offering','p_accepts','p_sharing'],vk_set_trade_offer_pins:['p_pin_ids'],vk_set_favorite_pins:['p_pin_ids'],vk_pin_trade:['p_action','p_trade_id','p_player_id','p_revision','p_pins'],vk_park_chat:['p_text'],vk_fireworks_v7_progress:[],vk_get_profile:[],vk_save_profile:['p_avatar','p_displayed_pins','p_active_pin'],vk_social_room_sync:['p_stream','p_sequence','p_zone','p_position','p_yaw','p_wave'],vk_social_sync:['p_zone','p_position','p_yaw','p_wave'],vk_social_leave:[],vk_fireworks_progress:[],vk_social_friend:['p_player_id','p_action'],vk_social_peer_profile:['p_player_id'],vk_economy_action:['p_kind','p_id']};
function flatten(v){return v&&typeof v==='object'&&!Array.isArray(v)?JSON.stringify(v):v;}
const first=async (sql,args=[]) =>(await db.query(sql,args)).rows[0];
async function rpc(fn,args=[]){return (await first('select public.'+fn+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as value',args.map(flatten))).value;}

async function become(id){await db.exec('reset role;set role authenticated');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);}
let partnerRoom=['esplanade',{x:1.95,y:0,z:120.5}];
async function refreshOtherGuests(){for(const [id,z,p] of [[B1,...partnerRoom],[C,'motors',{x:801,y:0,z:4}],[D,null,null],[E,'park',{x:0,y:0,z:0}]]){await become(id);await rpc('vk_social_sync',[z,p,0,false]);}await become(A);}
const server=http.createServer(async(req,res)=>{
 let p=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(p.endsWith('/'))p+='index.html';
 if(req.url==='/qa-rpc'&&req.method==='POST'){
   let raw='';for await(const b of req)raw+=b;const {name,args}=JSON.parse(raw);let response;
   const work=serial.then(async()=>{try{if(name==='vk_social_sync'||name==='vk_social_room_sync')await refreshOtherGuests();if(!Object.hasOwn(whitelist,name))return {data:null,error:{message:'Local test RPC not implemented',code:'0A000'}};if(name==='vk_save_profile')saves++;return {data:await rpc(name,whitelist[name].map(k=>args[k]??null)),error:null};}catch(e){return{data:null,error:{message:e.message,code:e.code}}}});serial=work.catch(()=>{});response=await work;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(response));return;
 }
 if(!p.startsWith(root)||!fs.existsSync(p)){res.writeHead(404).end();return;}res.setHeader('Content-Type',media[path.extname(p)]||'application/octet-stream');let bytes=fs.readFileSync(p);
 if(p===path.join(root,'game.js'))bytes=Buffer.concat([bytes,Buffer.from('\nwindow.__qaFace={state,facePicker,toggleEmporium,openFireworks,get roof(){return fireworksUI?.getLobbySocialFrame()},get previewScene(){return previewScene},get previewParts(){return previewParts},get worldEntered(){return worldEntered},get studio(){return studio},get onlineMode(){return onlineMode},get onlineProfile(){return onlineProfile},get multiplayer(){return multiplayer},get world(){return world},get engine(){return engine},get interaction(){return interaction}};')]);res.end(bytes);
});
(async()=>{
 const {PGlite}=await import(process.env.PGLITE_MODULE?pathToFileURL(path.resolve(process.env.PGLITE_MODULE)).href:'@electric-sql/pglite');db=new PGlite();
 await db.exec(`create role anon;create role authenticated;create schema auth;create schema realtime;create table auth.users(id uuid primary key,email text,created_at timestamptz,email_confirmed_at timestamptz,last_sign_in_at timestamptz,aud text,role text,updated_at timestamptz);insert into auth.users(id,email) values ('${A}','synthetic-local-only@example.test'),('${B1}','local-b@example.test'),('${C}','local-c@example.test'),('${D}','local-d@example.test'),('${E}','local-e@example.test');create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;grant usage on schema auth to anon,authenticated;create table realtime.messages(id serial primary key,extension text,payload jsonb);create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;grant usage on schema realtime to authenticated,anon;create role service_role;`);
 for(const f of fs.readdirSync(path.join(root,'supabase/migrations')).filter(n=>n.endsWith('.sql')).sort())await db.exec(fs.readFileSync(path.join(root,'supabase/migrations',f),'utf8'));
 await db.exec('update vk_private.online_settings set social_enabled=true,fireworks_enabled=true');
 const people=[[A,'Local Tester'],[B1,'Garden Guest'],[C,'Motors Guest'],[D,'Ride Guest'],[E,'Blocked Guest']];
 for(const [id,name] of people){await become(id);await rpc('vk_save_profile',[{starter:'park',name,face:'angular',gender:'female',hairStyle:'taper fade',skin:'#f1c7a5',eyes:'green',earrings:'none'},[],null]);}
 if(process.env.TRADE_QA==='1'){
  await db.exec('reset role;update vk_private.online_settings set trading_enabled=true');
  await db.exec('update vk_private.profiles set coins=1500');
  await become(A);
  for(const id of ['castle-pin','arcade-pin','bakery-pin','fireworks-pin','cafe-pin','candy-palace-pin'])await rpc('vk_economy_action',['buy_pin',id]);
  assert.equal((await rpc('vk_set_trade_offer_pins',[['castle-pin','arcade-pin','bakery-pin','fireworks-pin','cafe-pin','candy-palace-pin']])).status,'saved');
  await become(B1);
  const stars=['winter-pin','caseys-hotdog-pin','castle-holiday-pin','disneyland-hotel-pin','halloween-pin'];
  const offers=['gifts-pin','disney-co-toy-pin','candy-palace-pin','storybook-store-pin','cafe-pin'];
  const wants=['castle-pin','arcade-pin','bakery-pin','fireworks-pin','main-street-usa-pin'];
  await db.exec('reset role');
  await db.query('update vk_private.profiles set pins=$1,owned_items=owned_items||$1 where user_id=$2',[[...stars,...offers],B1]);
  await become(B1);await rpc('vk_social_sync',[...partnerRoom,0,false]);
  assert.equal((await rpc('vk_set_favorite_pins',[stars])).status,'saved');
  assert.equal((await rpc('vk_community',['save',null,wants,offers,true,true])).status,'ok');
 }
 if(process.env.PIN_RETIREMENT==='1'){await db.exec('reset role');await db.query("update vk_private.profiles set pins=array['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin','vmk-aladdin-pin'],owned_items=owned_items||array['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin','vmk-aladdin-pin'],displayed_pins=array['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin','vmk-aladdin-pin'],favorite_pins=array['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin','vmk-aladdin-pin'],active_pin='vmk-blank-pin' where user_id=$1",[A]);await become(A);}
 await refreshOtherGuests();const blocked=(await become(E),await rpc('vk_social_sync',['park',{x:0,y:0,z:0},0,false])).self;
 await become(A);await rpc('vk_social_sync',['esplanade',{x:0,y:0,z:110},0,false]);await rpc('vk_social_friend',[blocked.id,'block']);await db.exec('reset role');await db.query('update vk_private.social_players set last_friend_action=null where user_id=$1',[A]);await become(A);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--disable-gpu-rasterization','--disable-gpu-compositing']});
 const mobile=process.argv[2]==='mobile',device=mobile?'mobile':'desktop';
 const context=await browser.newContext(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1'}:{viewport:{width:1160,height:800},deviceScaleFactor:1});
 if(!mobile)await context.addInitScript(()=>{sessionStorage.setItem('vk-webgl-recovered','1');localStorage.setItem('vk-settings-v1',JSON.stringify({resolution:'0.6',shadows:false,distance:'9'}));});
 await context.route('**/*',route=>{const u=route.request().url();if(u.startsWith('http://127.0.0.1'))return route.continue();if(u==='https://cdn.babylonjs.com/babylon.js')return route.fulfill({body:fs.readFileSync(B),contentType:'text/javascript'});if(u.includes('@supabase/supabase-js'))return route.fulfill({contentType:'text/javascript',body:sdk});if(u.includes('vk_active_player_count'))return route.fulfill({contentType:'application/json',body:'0'});return route.abort();});
 const page=await context.newPage(),errors=[];page.setDefaultTimeout(90000);page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,150));});page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>document.getElementById('click-to-play').textContent==='Enter Online Park'&&!document.getElementById('click-to-play').disabled,{},{timeout:180000});
 if(process.env.COMBINED_RELEASE==='1')assert.match(await page.locator('.portal-footer').textContent(),/Build 0042/);
 await page.locator('#portal-play').click();await page.waitForFunction(()=>window.__qaFace?.worldEntered&&window.__qaFace.onlineMode&&window.__qaFace.onlineProfile?.avatar?.face==='angular',{},{timeout:180000});
 if(!mobile)await page.evaluate(()=>{__qaFace.engine.setHardwareScalingLevel(2);});
 await page.waitForFunction(()=>{const s=__qaFace.multiplayer?.getState();return s?.data?.directory?.length===3&&s.peers===1;},{},{timeout:120000});
 if(process.env.PIN_RETIREMENT==='1'){
  const retired=['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin'];assert(await page.evaluate(ids=>ids.every(id=>__qaFace.state.pins.includes(id)),retired));
  await page.getByRole('button',{name:'Open Pinbook'}).click();await page.locator('.pb-book').waitFor();assert.equal(await page.locator('.pb-total').textContent(),'1 / 51 collected');assert.equal(await page.getByText('Special Collectibles',{exact:true}).count(),0);
  for(const id of retired)assert.equal(await page.locator('[data-pin-id="'+id+'"]').count(),0);assert(await page.getByRole('button',{name:/Favourite 1: Aladdin/}).isVisible());
  await page.screenshot({path:path.join(artifacts,'pinbook-retired-'+device+'.png'),timeout:120000});
  await page.locator('#close-panel').click();await page.locator('button[data-panel="lanyard"]').click();assert(await page.getByText('Aladdin',{exact:true}).first().isVisible());for(const name of ['Blank Pin','Unopened Ring Box (Blue)','Unopened Ring Box (Red)'])assert.equal(await page.getByText(name,{exact:true}).count(),0);
  const unchanged=await serial.then(()=>rpc('vk_get_profile'));assert(retired.every(id=>unchanged.pins.includes(id)&&unchanged.ownedItems.includes(id)&&unchanged.favoritePins.includes(id)&&unchanged.displayedPins.includes(id)));assert.equal(unchanged.activePin,'vmk-blank-pin');
  console.log('PASS actual authenticated mobile Pinbook and lanyard exclude retired pins, counts 1/51, legacy ownership/favourites/history untouched');
  const guide=await context.newPage();await guide.goto(url+'pins.html',{waitUntil:'domcontentloaded'});await guide.waitForFunction(()=>document.querySelector('#total-count').textContent==='51');assert.equal(await guide.locator('#results').textContent(),'Showing 51 of 51 pins');for(const name of ['Blank Pin','Unopened Ring Box (Blue)','Unopened Ring Box (Red)'])assert.equal(await guide.getByText(name,{exact:true}).count(),0);await guide.locator('#query').fill('Unopened Ring Box');assert.equal(await guide.locator('#results').textContent(),'Showing 0 of 51 pins');await guide.locator('#query').fill('Aladdin');assert.equal(await guide.locator('#results').textContent(),'Showing 1 of 51 pins');await guide.locator('#clear-filters').click();await guide.screenshot({path:path.join(artifacts,'guide-retired-'+device+'.png'),timeout:120000});await guide.close();assert.deepEqual(errors,[]);console.log('PASS actual public Pin Guide 51 active pins, retired absent, other classics searchable');return;
 }
 assert.equal(await page.locator('#game-shell .topbar .brand').count(),0);assert.equal(await page.locator('#online-status').count(),0);assert(await page.locator('#coin-count').isVisible());
 const coins=await page.locator('#coin-count').boundingBox();assert(coins.x>=(mobile?280:990));assert(await page.locator('#avatar-button').isVisible());
 await page.waitForFunction(()=>__qaFace.multiplayer.getState().peers===1);
 let state=await page.evaluate(()=>__qaFace.multiplayer.getState());assert.equal(state.data.peers.length,1);assert.equal(state.data.peers[0].nickname,'Garden Guest');assert.equal(state.zone,'esplanade');assert.deepEqual(state.data.directory.map(p=>p.nickname).sort(),['Garden Guest','Motors Guest','Ride Guest']);
 console.log('PASS '+device+' real game HUD and identity scope; capturing frame');await page.screenshot({path:path.join(artifacts,'hud-'+device+'.png'),timeout:120000});
 await page.locator('.vk-social-launch').click().then(()=>page.locator('.vk-social-mode-tab').nth(1).click());await page.getByRole('dialog',{name:'Park social'}).waitFor();
 assert.equal(await page.locator('.vk-social-tab[aria-pressed="true"]').textContent(),'Online');
 assert.equal(await page.locator('.vk-social-friend-summary .vk-social-directory-online').textContent(),'Online');assert.equal(await page.locator('.vk-social-player').count(),3);
 assert(await page.getByRole('button',{name:'Add friend Motors Guest'}).isVisible());assert(await page.getByRole('button',{name:'Add friend Ride Guest'}).isVisible());assert(await page.getByRole('button',{name:'View player Garden Guest'}).isVisible());assert.equal(await page.getByRole('button',{name:'View player Motors Guest'}).count(),0);assert.equal(await page.getByText('Blocked Guest',{exact:true}).count(),0);
 assert(await page.locator('.vk-social-panel').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1}));
 await page.screenshot({path:path.join(artifacts,'friends-'+device+'.png'),timeout:120000});console.log('PASS '+device+' actual authenticated entry, cleared HUD, across-zone online directory with only same-room avatar, blocked account excluded');
 await page.getByRole('button',{name:'Add friend Motors Guest'}).click();await page.getByText('Friend request sent.',{exact:true}).waitFor({timeout:120000});
 await page.getByRole('button',{name:/^Requests/}).click();await page.getByText('Motors Guest',{exact:true}).waitFor();assert(await page.getByText('Request pending',{exact:true}).isVisible());
 await page.getByRole('button',{name:'Blocked',exact:true}).click();assert(await page.getByText('Blocked Guest',{exact:true}).isVisible());
 await page.getByRole('button',{name:'Close social panel'}).click();await page.getByRole('button',{name:/^Social/}).click();assert(await page.locator('.vk-social-context').getByText('Park chat',{exact:true}).isVisible());assert(await page.locator('.vk-social-context small').textContent()==='1 nearby');
 assert.deepEqual(errors,[]);console.log('PASS '+device+' actual cross-zone friend request, requests/blocked tabs, park chat status preserved, zero page errors');
 if(process.env.TRADE_QA==='1'){
  const asPartner=async action=>{
   const work=serial.then(async()=>{
    try{
     await become(B1);
     const sync=()=>rpc('vk_social_sync',[...partnerRoom,0,false]);
     const me=(await sync()).self;
     const view=()=>rpc('vk_social_room_sync',[B1,++partnerSeq,...partnerRoom,0,false]);
     const act=async(op,pins=null)=>{
      const trade=(await view()).trade;
      assert(trade?.id);
      return (await rpc('vk_pin_trade',[op,trade.id,null,trade.revision,pins])).status;
     };
     return await action(act,me);
    }finally{await become(A);}
   });
   serial=work.catch(()=>{});return work;
  };
  let partnerSeq=0;
  await page.getByRole('button',{name:'Close social panel'}).click();
  const click=label=>page.getByRole('button',{name:label,exact:true}).click();
  const friends=()=>page.locator('.vk-social-launch').click().then(()=>page.locator('.vk-social-mode-tab').nth(1).click());
  const shot=async label=>{
   console.log('Capturing '+label);
   await page.mouse.move(1,1);await page.evaluate(()=>document.fonts.ready);
   await page.screenshot({path:path.join(artifacts,label+'-'+device+'.png'),timeout:120000});
  };
  await friends();await click('View player Garden Guest');
  await page.locator('.vk-card-row button').nth(14).waitFor({timeout:15000});
  assert.equal(await page.locator('.vk-card-row').count(),3);
  await shot('card');await click('Wishlist Sleeping Beauty Castle');
  await page.locator('.vk-pin-preview').waitFor();await shot('preview');await click('Close details');
  await click('Ask to be a friend');await page.getByText('Friend request sent.',{exact:true}).waitFor();
  const me=await page.evaluate(()=>__qaFace.multiplayer.getState().data.self.id);
  await asPartner(async()=>assert.equal((await rpc('vk_social_friend',[me,'accept'])).status,'accepted'));
  await click('Close social panel');
  await asPartner(async()=>assert.equal((await rpc('vk_park_chat',['Meet me in the Emporium!'])).status,'sent'));
  await page.locator('.vk-bubble').first().waitFor({timeout:20000});await shot('speech');
  await page.getByRole('button',{name:/^Social/}).click();await shot('chat');await click('Close social panel');
  partnerRoom=['emporium',{x:440,y:0,z:5.8}];
  await asPartner(async()=>{});
  await page.evaluate(()=>{__qaFace.state.gateOpened=true;});
  await friends();await page.locator('.vk-social-tab').filter({hasText:'Friends'}).click();
  await page.getByText('Emporium',{exact:true}).waitFor({timeout:20000});await shot('join');
  await click('Join Garden Guest');
  await page.waitForFunction(()=>{
   const q=__qaFace,s=q.multiplayer.getState(),p=q.world.player.position;
   return s.zone==='emporium'&&s.peers===1&&Math.hypot(p.x-440,p.z-5.8)>.7&&
    q.world.scene.transformNodes.some(n=>n.metadata?.remoteAvatar&&n.isEnabled()&&n.getChildMeshes().some(m=>m.isEnabled()&&m.isVisible));
  });
  console.log('PASS actual shop, shared entrance separated and remote Babylon avatar enabled');
  await page.locator('.vk-social-launch').click().then(()=>page.locator('.vk-social-mode-tab').nth(1).click());
  await page.getByRole('button',{name:'View player Garden Guest'}).click();
  await page.getByRole('button',{name:'Trade pins'}).click();
  await page.getByText('Invitation sent',{exact:true}).waitFor();
  await asPartner(async act=>{
   assert.equal(await act('accept'),'accepted');assert.equal(await act('offer',['gifts-pin','disney-co-toy-pin']),'updated');
   assert.equal((await rpc('vk_park_chat',['Could I trade for your castle pin?'])).status,'sent');
  });
  await page.getByRole('button',{name:'Offer Sleeping Beauty Castle'}).click();
  await page.getByRole('button',{name:'Offer Market Street Bakery'}).click();
  await page.getByRole('button',{name:'Remove Market Street Bakery'}).waitFor();
  await asPartner(async act=>assert.equal(await act('lock'),'locked'));
  await page.getByText('Offer locked',{exact:true}).waitFor();
  await page.locator('.vk-trade-log').getByText(/Could I trade for your castle pin/).waitFor();
  await page.getByRole('textbox',{name:'Park chat message'}).fill('Yes! I like your balloon pin too.');
  await page.getByRole('button',{name:'Send park chat message'}).click();
  await page.locator('.vk-trade-log').getByText(/I like your balloon pin too/).waitFor();
  await page.locator('.vk-social-inline-feedback').waitFor({state:'hidden'});
  assert.equal(await page.locator('.toolbar').isVisible(),false);
  await page.mouse.move(1,1);
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:path.join(artifacts,'trade-'+device+'.png'),timeout:120000});
  await page.getByRole('button',{name:'Lock offer'}).click();
  await page.getByRole('button',{name:'Edit offer'}).waitFor();
  await page.locator('.vk-trade-review input').check();
  await page.screenshot({path:path.join(artifacts,'trade-review-'+device+'.png'),timeout:120000});
  await page.getByRole('button',{name:'Confirm trade'}).click();
  await page.getByText(/Waiting for the other player to confirm/).waitFor();
  await asPartner(async act=>assert.equal(await act('confirm'),'completed'));
  await page.waitForFunction(()=>__qaFace.state.pins.includes('gifts-pin')&&!__qaFace.state.pins.includes('castle-pin')&&!__qaFace.state.displayedPins.includes('castle-pin')&&!__qaFace.state.tradeOfferPins.includes('castle-pin'));
  await page.getByRole('button',{name:'Done',exact:true}).click();
  await friends();await click('My card');await click('Trade history');await page.locator('.vk-receipt').waitFor();
  await shot('receipts');await click('Close social panel');
  console.log('PASS authenticated game trade, partner closes exchange, automatic account and lanyard refresh');
  partnerRoom=['fireworks-rooftop',{x:0,y:.425,z:-5.6}];
  await asPartner(async()=>{});
  await friends();await page.locator('.vk-social-tab').filter({hasText:'Friends'}).click();
  await page.getByText('Fireworks Rooftop',{exact:true}).waitFor({timeout:30000});
  await click('Join Garden Guest');
  await page.waitForFunction(()=>{
   const q=__qaFace,s=q.multiplayer.getState(),l=q.roof;
   return l&&s.zone==='fireworks-rooftop'&&s.peers===1&&Math.hypot(l.position.x,l.position.z+5.6)>.6&&
    l.scene.transformNodes.some(n=>n.metadata?.remoteAvatar&&n.isEnabled()&&Math.abs(n.scaling.x-.73)<.001)&&
    !q.world.scene.transformNodes.some(n=>n.metadata?.remoteAvatar);
  });
  await page.locator('.vk-social-launch').click().then(()=>page.locator('.vk-social-mode-tab').nth(1).click());
  await page.getByRole('button',{name:'View player Garden Guest'}).click();
  assert(await page.getByRole('button',{name:'Trade pins'}).isEnabled());
  assert.deepEqual(errors,[]);
  console.log('PASS actual Fireworks rooftop, shared entrance separated, correct scene and scale, trade entry available');
 }
 if(process.env.COMBINED_RELEASE==='1'){
  await page.getByRole('button',{name:'Close social panel'}).click();
  await page.evaluate(()=>{const {state,world}=__qaFace;state.gateOpened=true;world.player.position.set(-11.7,0,-10.4);});
  await page.locator('#main-street-shop-action:not(.hidden)').click({timeout:120000});await page.waitForFunction(()=>__qaFace.world.motors.inside,{},{timeout:120000});
  await page.waitForFunction(()=>__qaFace.world.scene.meshes.some(m=>m.metadata?.vintageDisplay&&m.metadata?.sourceArtwork&&m.isEnabled()&&m.material?.diffuseTexture?.isReady()),{},{timeout:120000});console.log('PASS combined Motors room mannequin and exact artwork loaded');
  await page.evaluate(()=>__qaFace.world.player.position.set(800,0,-4.1));await page.waitForFunction(()=>__qaFace.world.parkGuides?.some(g=>g.motors&&g.root.isEnabled()),{},{timeout:120000});await page.locator('#renderCanvas').focus();await page.keyboard.press('e');await page.locator('#guest-quest-button').waitFor({timeout:120000});await page.locator('#guest-quest-button').click();
  const buy=page.locator('[data-buy="motors-vintage-mickey-tee"]');await buy.waitFor({timeout:120000});await page.waitForFunction(()=>document.querySelector('[data-preview="motors-vintage-mickey-tee"] img')?.naturalWidth>0,{},{timeout:120000});assert.equal(await page.locator('.vkshop-selected-price').textContent(),'150 Park Coins');const before=await page.evaluate(()=>__qaFace.state.coins);
  await page.screenshot({path:path.join(artifacts,'combined-tee-shop-'+device+'.png'),timeout:120000});await buy.click();await page.waitForFunction(()=>__qaFace.state.ownedItems.includes('wear:motors-vintage-mickey-tee'),{},{timeout:120000});assert.equal(await page.evaluate(()=>__qaFace.state.coins),before-150);assert.equal(await buy.textContent(),'OWNED');assert(await buy.isDisabled());
  const afterBuy=await serial.then(()=>rpc('vk_get_profile'));assert.equal(afterBuy.coins,before-150);assert(afterBuy.ownedItems.includes('wear:motors-vintage-mickey-tee'));console.log('PASS combined actual authenticated Motors purchase and canonical SQL wallet');
  await page.locator('#close-panel').click();await page.locator('#goodbye').click();await page.waitForFunction(()=>!__qaFace.interaction,{},{timeout:120000});
  await page.locator('#avatar-button').click({timeout:120000});await page.getByRole('button',{name:'Wardrobe',exact:true}).click();await page.locator('#wear-outfitStyle').selectOption('vintage mickey tee');await page.waitForFunction(()=>__qaFace.previewScene?.meshes.some(m=>m.metadata?.sourceArtwork&&m.metadata?.garment==='vintage mickey tee'&&m.isEnabled()&&m.material?.diffuseTexture?.isReady()),{},{timeout:120000});
  await page.locator('#create-character').click();await page.waitForFunction(()=>__qaFace.onlineProfile?.avatar?.outfitStyle==='vintage mickey tee',{},{timeout:120000});const saved=await serial.then(()=>rpc('vk_get_profile'));assert.equal(saved.avatar.outfitStyle,'vintage mickey tee');assert.equal(saved.avatar.outfit,'#f5f2e9');assert.equal(saved.coins,before-150);assert.deepEqual(errors,[]);console.log('PASS combined authenticated wardrobe and permanent canonical database save');
  await page.screenshot({path:path.join(artifacts,'combined-tee-wear-'+device+'.png'),timeout:120000});
 }

 }finally{await browser?.close();server.close();await db.close();}
})().catch(e=>{console.error(e);process.exit(1);});
