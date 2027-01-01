// Local mobile + desktop pages use the real UI and room client, backed by
// independent PostgreSQL sessions. Only WebGL rigs and authentication are stubbed.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createTradeFixture} from './trade-fixture.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const {db,guest,close}=await createTradeFixture();
const errors=[];
let browser;
const shell=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/online/social.css">
<link rel="stylesheet" href="/online/pin-trading.css"><main id="game-shell"><nav class="toolbar"></nav></main>`;
async function client(user,mobile){
 const page=await browser.newPage(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:840}});
 page.setDefaultTimeout(12000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(url.hostname!=='localhost')return route.abort();
  if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:shell});
  if(!/^\/[a-zA-Z0-9_/-]+\.(css|js|svg|woff2)$/.test(url.pathname))return route.abort();
  const file=new URL('..'+url.pathname,import.meta.url);
  return route.fulfill({path:file.pathname,contentType:({js:'text/javascript',css:'text/css',woff2:'font/woff2',svg:'image/svg+xml'})[url.pathname.split('.').pop()]});
 });
 await page.exposeFunction('testRPC',async(name,args)=>{
  if(name==='vk_social_room_sync')return {data:await user.rpc(name,args.p_stream,args.p_sequence,args.p_zone,args.p_position,args.p_yaw,args.p_wave)};
  if(name==='vk_pin_trade')return {data:await user.rpc(name,args.p_action,args.p_trade_id,args.p_player_id,args.p_revision,args.p_pins)};
  if(name==='vk_social_chat')return {data:await user.rpc(name,args.p_text)};
  if(name==='vk_social_friend')return {data:await user.rpc(name,args.p_player_id,args.p_action)};
  if(name==='vk_get_profile')return {data:await user.profile()};
  if(name==='vk_social_peer_profile')return {data:await user.rpc(name,args.p_player_id)};
  throw Error('Unexpected RPC '+name);
 });
 await page.goto('http://localhost/');
 await page.evaluate(async id=>{
  const [{createSocialUI},{createSocialPresence}]=await Promise.all([import('/online/social-ui.js'),import('/online/social-presence.js')]);
  const host=document.querySelector('main'),client={rpc:window.testRPC},world={scene:{}},roof={};
  let profile=(await client.rpc('vk_get_profile')).data;
  const ui=createSocialUI({host,tradeAction:(op,request)=>m.tradeAction(op,request),getPins:()=>profile.tradeOfferPins,
   sendChat:text=>m.sendChat(text),friendAction:(id,op)=>m.friendAction(id,op),
   getPeerProfile:async code=>(await client.rpc('vk_social_peer_profile',{p_player_id:code})).data,viewCharacter:()=>{}});
  const m=createSocialPresence({client,user:{id},roomSync:true,world,onStatus:ui.setConnection,
   onData(data){
    ui.setData(data);
    if(data.profileVersion>profile.version)client.rpc('vk_get_profile').then(r=>{profile=r.data;ui.refreshInventory();});
   },rigFactory:()=>({root:{position:{set(){}},rotation:{}},dispose(){},step(){}})});
  ui.setEnabled(true);
  const lobby=document.createElement('div');lobby.className='vk-fireworks';host.append(lobby);
  let frame;
  window.switchRoom=room=>{
   const rooftop=room==='fireworks-rooftop';
   ui.setRooftopHost(rooftop?lobby:null);
   frame={room,gateOpened:true,position:rooftop?{x:0,y:.425,z:-5.6}:{x:440,y:0,z:5.8},scene:rooftop?roof:world.scene};
   m.update(frame);
  };
  window.snapshot=()=>({state:m.getState(),profile});
  window.switchRoom('emporium');setInterval(()=>m.update(frame),55);
 },user.uid);
 return page;
}
const button=(p,name)=>p.getByRole('button',{name,exact:true});
const click=async(p,name)=>button(p,name).click();
const waitForOffer=(p,n)=>p.waitForFunction(n=>window.snapshot().state.data?.trade?.theirs.length===n,n);
const layout=async p=>assert(await p.locator('.vk-social-panel').evaluate(panel=>{
 const box=panel.getBoundingClientRect();
 return box.left>=-1&&box.top>=-1&&box.right<=innerWidth+1&&box.bottom<=innerHeight+1&&
  [...panel.querySelectorAll('.vk-trade-body,.vk-trade-footer,.vk-trade-tabs,.vk-trade-chat,.vk-trade-scroll,.vk-trade-pair,.vk-trade-grid')].every(n=>n.scrollWidth<=n.clientWidth+1);
}),'trade panel overflows the viewport');
async function invite(a,b){
 await a.getByRole('button',{name:/^Friends list/}).click();
 await click(a,'View player Alex');await click(a,'Trade pins');
 await b.locator('.vk-trade-notice').click();await click(b,'Accept invitation');
 await Promise.all([a,b].map(p=>button(p,'Lock offer').waitFor()));
}
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 await db.query('update vk_private.online_settings set trading_enabled=true');
 const [alice,alex]=await Promise.all([guest('Alice'),guest('Alex')]);
 await db.query('update vk_private.profiles set coins=1500');
 for(const pin of ['castle-pin','arcade-pin','bakery-pin','fireworks-pin','cafe-pin','candy-palace-pin'])await alice.buy(pin);
 for(const pin of ['gifts-pin','disney-co-toy-pin'])await alex.buy(pin);
 assert.equal((await alice.rpc('vk_set_trade_offer_pins',['castle-pin','arcade-pin','bakery-pin','fireworks-pin','cafe-pin','candy-palace-pin'])).status,'saved');
 assert.equal((await alex.rpc('vk_set_trade_offer_pins',['gifts-pin','disney-co-toy-pin'])).status,'saved');
 const [a,b]=await Promise.all([client(alice,true),client(alex,false)]);
 await invite(a,b);
 assert(await button(a,'Lock offer').isDisabled());
 for(const viewport of [{width:320,height:568},{width:780,height:360},{width:390,height:844}]){
  await a.setViewportSize(viewport);await layout(a);
 }
 const picks=a.locator('.vk-trade-pick'),draft=a.getByRole('textbox',{name:'Zone chat message'});
 assert.equal(await a.locator('.vk-trade-grid > *').count(),14);
 await click(a,'Limited');assert.equal(await picks.count(),2);
 await click(a,'Special');assert.equal(await picks.count(),0);
 await click(a,'Open');assert.equal(await picks.count(),4);
 await click(a,'How to trade');await a.locator('.vk-trade-help').waitFor();
 await click(a,'All pins');assert.equal(await picks.count(),6);
 await draft.fill('Trade for my castle pin?');
 await click(a,'Close social panel');
 assert.equal(await a.locator('.vk-social > .vk-social-preview input').inputValue(),'Trade for my castle pin?');
 await a.locator('.vk-trade-notice').click();
 assert.equal(await draft.inputValue(),'Trade for my castle pin?');
 await click(a,'Send zone chat message');
 await b.locator('.vk-trade-log').getByText(/Trade for my castle pin/).waitFor();
 await click(a,'Add friend');await click(b,'Accept friend');
 await a.locator('.vk-trade-footer button:disabled',{hasText:'Friends'}).waitFor();
 await click(a,'Open room chat to report or block');
 await a.locator('.vk-social-log').getByText('Trade for my castle pin?',{exact:true}).waitFor();
 await a.locator('.vk-trade-notice').click();
 console.log('PASS inventory tabs, help, small screens, preserved draft, room chat and friend request in exchange');
 await click(a,'Offer Sleeping Beauty Castle');await waitForOffer(b,1);
 await click(a,'Offer Market Street Bakery');await waitForOffer(b,2);
 await click(b,'Inspect Market Street Bakery');
 await b.getByText('Market Street Bakery · Open Edition',{exact:true}).waitFor();
 await click(b,'Offer Castle Gifts');await waitForOffer(a,1);
 await click(b,'Offer Disney & Co. Toy Shop');await waitForOffer(a,2);
 await click(b,'Lock offer');await a.waitForFunction(()=>snapshot().state.data.trade?.peerLocked);
 await layout(a);await layout(b);
 await click(a,'Lock offer');await b.getByRole('checkbox').waitFor();
 assert(await button(a,'Confirm trade').isDisabled());
 await a.getByRole('checkbox').check();await click(a,'Confirm trade');
 await b.waitForFunction(()=>snapshot().state.data.trade?.peerConfirmed);
 await click(b,'Edit offer');await button(a,'Lock offer').waitFor();
 assert.equal(await a.getByRole('checkbox').count(),0);
 assert((await alice.profile()).pins.includes('castle-pin'));
 await click(a,'Lock offer');await click(b,'Lock offer');
 await Promise.all([a,b].map(p=>p.getByRole('checkbox').check()));
 await a.setViewportSize({width:340,height:640});await layout(a);
 await a.setViewportSize({width:780,height:360});await layout(a);
 await a.setViewportSize({width:390,height:844});
 await Promise.all([a,b].map(p=>click(p,'Confirm trade')));
 await Promise.all([a,b].map(p=>p.getByText('Trade complete',{exact:true}).waitFor()));
 await a.waitForFunction(()=>snapshot().profile.pins.includes('gifts-pin')&&!snapshot().profile.pins.includes('castle-pin'));
 await b.waitForFunction(()=>snapshot().profile.pins.includes('castle-pin')&&!snapshot().profile.pins.includes('gifts-pin'));
 console.log('PASS mobile and desktop UI, live offers, edit resets both locks, explicit review, two confirmations, both Pinbooks refresh');
 for(const p of [a,b])await click(p,'Done');
 await db.query('update vk_private.social_players set last_trade_invite=null');
 await invite(a,b);
 await b.evaluate(()=>window.switchRoom('fireworks-rooftop'));
 await a.getByText(/This trade has closed/).waitFor();
 assert.equal(await a.evaluate(()=>snapshot().state.peers),0);
 await click(a,'Done');await a.evaluate(()=>window.switchRoom('fireworks-rooftop'));
 for(const p of [a,b])await p.waitForFunction(()=>snapshot().state.zone==='fireworks-rooftop'&&snapshot().state.peers===1);
 await db.query('update vk_private.social_players set last_trade_invite=null');
 await invite(a,b);await layout(a);await click(b,'Cancel trade');
 await a.getByText(/This trade has closed/).waitFor();
 assert.deepEqual(errors,[]);
 console.log('PASS leaving shop cancels invitation/offer, rooftop reunion, explicit cancellation, no browser exceptions');
}finally{await browser?.close();await close();}
