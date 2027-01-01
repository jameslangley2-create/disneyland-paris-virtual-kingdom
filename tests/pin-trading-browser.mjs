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
<link rel="stylesheet" href="/online/pin-trading.css"><link rel="stylesheet" href="/online/community.css"><main id="game-shell"><nav class="toolbar"></nav></main>`;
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
  if(name==='vk_community')return {data:await user.rpc(name,args.p_action,args.p_player_id??null,args.p_wanted??null,args.p_offering??null,args.p_accepts??null,args.p_sharing??null)};
  if(name==='vk_social_report')return {data:await user.rpc(name,args.p_message_id)};
  if(name==='vk_social_room_sync')return {data:await user.rpc(name,args.p_stream,args.p_sequence,args.p_zone,args.p_position,args.p_yaw,args.p_wave)};
  if(name==='vk_pin_trade')return {data:await user.rpc(name,args.p_action,args.p_trade_id,args.p_player_id,args.p_revision,args.p_pins)};
  if(name==='vk_park_chat')return {data:await user.rpc(name,args.p_text)};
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
  const ui=createSocialUI({host,tradeAction:(op,request)=>m.tradeAction(op,request),getPins:()=>profile.tradeOfferPins,getOwnedPins:()=>profile.pins,
   community:async(op,args)=>(await client.rpc('vk_community',{p_action:op,...args})).data,
   getSelfProfile:()=>profile,reportMessage:id=>m.reportMessage(id),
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
 await a.locator('.vk-social-launch').click().then(()=>a.locator('.vk-social-mode-tab').nth(1).click());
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
 assert.equal((await alice.rpc('vk_set_trade_offer_pins',['castle-pin','arcade-pin','bakery-pin','fireworks-pin','cafe-pin'])).status,'saved');
 assert.equal((await alex.rpc('vk_set_trade_offer_pins',['gifts-pin','disney-co-toy-pin'])).status,'saved');
 const [a,b]=await Promise.all([client(alice,true),client(alex,false)]);
 await a.waitForFunction(()=>snapshot().state.peers===1);
 await a.locator('.vk-social-launch').click().then(()=>a.locator('.vk-social-mode-tab').nth(1).click());await click(a,'My card');await click(a,'Edit my card');
 const sharing=a.getByRole('checkbox',{name:'Let friends see and join my room'});
 assert.equal(await sharing.isChecked(),false);
 await sharing.check();
 await a.getByRole('searchbox',{name:'Find a pin'}).fill('Castle Gifts');
 await click(a,'Select Castle Gifts');await click(a,'For trade');
 await a.getByRole('searchbox',{name:'Find a pin'}).fill('Candy Palace');
 await click(a,'Select Boardwalk Candy Palace');await click(a,'Save card');
 assert.equal((await alice.profile()).tradeOfferPins.length,6);
 await a.getByText('Card saved.').waitFor();await click(a,'Wishlist Castle Gifts');
 await a.locator('.vk-pin-preview').getByText('Castle Gifts · Open Edition').waitFor();
 await click(a,'Close details');
 for(const viewport of [{width:780,height:360},{width:320,height:568},{width:390,height:844}]){
  await a.setViewportSize(viewport);
  assert(await a.locator('.vk-card').evaluate(card=>{
   const box=card.getBoundingClientRect();
   return box.top>=0&&box.bottom<=innerHeight+1&&box.left>=0&&box.right<=innerWidth+1&&card.scrollWidth<=card.clientWidth+1;
  }),'pin card should fit in portrait and landscape');
 }
 await click(a,'Close social panel');
 await b.locator('.vk-social-launch').click().then(()=>b.locator('.vk-social-mode-tab').nth(1).click());await click(b,'View player Alice');
 await click(b,'For trade Sleeping Beauty Castle');await b.locator('.vk-pin-preview').waitFor();
 assert.equal(await b.locator('.vk-card-row > *').count(),15);
 assert.equal(await b.getByRole('button',{name:'Trade history'}).count(),0);
 await click(b,'Close social panel');
 console.log('PASS card edit, opt-in, search, save and nearby public preview on the other device');
 await invite(a,b);
 assert(await button(a,'Lock offer').isDisabled());
 for(const viewport of [{width:320,height:568},{width:780,height:360},{width:390,height:844}]){
  await a.setViewportSize(viewport);await layout(a);
 }
 const picks=a.locator('.vk-trade-pick'),draft=a.getByRole('textbox',{name:'Park chat message'});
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
 await click(a,'Send park chat message');
 await b.locator('.vk-trade-log').getByText(/Trade for my castle pin/).waitFor();
 await click(a,'Add friend');await click(b,'Accept friend');
 await a.locator('.vk-trade-footer button:disabled',{hasText:'Friends'}).waitFor();
 await click(a,'Open park chat to report or block');
 await a.locator('.vk-social-log').getByText('Trade for my castle pin?',{exact:true}).waitFor();
 await a.locator('.vk-trade-notice').click();
 console.log('PASS inventory tabs, help, small screens, preserved draft, park chat and friend request in exchange');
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
 await a.locator('.vk-social-launch').click().then(()=>a.locator('.vk-social-mode-tab').nth(1).click());await click(a,'My card');
 await button(a,'Trade history').waitFor();
 assert.equal(await a.getByRole('button',{name:'Wishlist Castle Gifts'}).count(),0,'received wishes are cleared');
 assert.equal(await a.getByRole('button',{name:'For trade Sleeping Beauty Castle'}).count(),0,'traded offers are cleared');
 assert.equal((await alice.profile()).tradeOfferPins.length,4,'other explicit offers are retained');
 await click(a,'Trade history');await click(a,'You received Castle Gifts');
 await a.locator('.vk-pin-preview').getByText('Castle Gifts · Open Edition').waitFor();
 assert.equal(await a.locator('.vk-receipt').count(),1);
 await click(a,'Close social panel');
 await b.locator('.vk-social-launch').click().then(()=>b.locator('.vk-social-mode-tab').nth(1).click());await click(b,'View player Alice');
 await click(b,'Report');await click(b,'Trade for my castle pin?');
 await b.getByText('Message reported.',{exact:true}).waitFor();
 await click(b,'Close social panel');
 console.log('PASS post-swap shelf cleanup, personal history, item details and real room message report');
 await db.query('update vk_private.social_players set last_trade_invite=null');
 await invite(a,b);
 await b.evaluate(()=>window.switchRoom('fireworks-rooftop'));
 await a.getByText(/This trade has closed/).waitFor();
 assert.equal(await a.evaluate(()=>snapshot().state.peers),0);
 await click(a,'Done');
 await draft.fill('Hello from the shop');
 await click(a,'Send park chat message');
 await b.waitForFunction(()=>snapshot().state.data.messages.some(m=>m.text==='Hello from the shop'));
 assert.equal(await b.locator('.vk-bubble').filter({hasText:'Hello from the shop'}).count(),0);
 await b.getByRole('button',{name:/^Social/}).click();
 await b.locator('.vk-social-log').getByText('Hello from the shop',{exact:true}).waitFor();
 await b.getByRole('textbox',{name:'Park chat message'}).fill('Hello from the roof');
 await click(b,'Send park chat message');
 await a.waitForFunction(()=>snapshot().state.data.messages.some(m=>m.text==='Hello from the roof'));
 await click(b,'Close social panel');
 await draft.fill('Keep this draft');
 await a.evaluate(()=>window.switchRoom('fireworks-rooftop'));
 assert.equal(await a.locator('#vk-social-inline-message').inputValue(),'Keep this draft');
 console.log('PASS cross-zone shop and rooftop chat in both directions, local bubbles and draft continuity');
 for(const p of [a,b])await p.waitForFunction(()=>snapshot().state.zone==='fireworks-rooftop'&&snapshot().state.peers===1);
 await db.query('update vk_private.social_players set last_trade_invite=null');
 await invite(a,b);await layout(a);await click(b,'Cancel trade');
 await a.getByText(/This trade has closed/).waitFor();
 // Isolate notifications and cancellation races from the timed exchange.
 const notices=await a.evaluate(async()=>{
  const {createSocialUI}=await import('/online/social-ui.js');
  const host=document.createElement('section'),alerts=[],joins=[];
  document.body.append(host);
  const guest={id:'a1234567-1234-4567-8877-123456789120',nickname:'June',status:'accepted'};
  let release;
  const ui=createSocialUI({host,toast:text=>alerts.push(text),
   joinFriend:p=>joins.push(p),getSelfProfile:()=>({avatar:{name:'Sam'}}),getPins:()=>[],
   community:async op=>op==='rooms'?{status:'ok',rooms:[{id:guest.id,room:'emporium',area:'emporium'}]}:
    op==='join'?new Promise(r=>{release=r;}):null});
  ui.setEnabled(true);ui.setConnection({state:'online',zone:'emporium'});
  const packet=(online,transient=false)=>ui.setData({friends:[{...guest,online}],peers:online?[guest]:[],transient,messages:[]});
  packet(true);packet(false,true);packet(true);
  if(alerts.length)throw Error('First status or room change produced a spurious notification');
  packet(false);packet(true);packet(false);packet(true);
  ui.openFriends();host.querySelectorAll('.vk-social-tab')[1].click();
  await new Promise(r=>setTimeout(r,0));
  host.querySelector('.vk-join').click();ui.close();
  release({status:'ok',rooms:[{id:guest.id,room:'emporium',area:'emporium'}]});
  await new Promise(r=>setTimeout(r,0));
  const m={id:'m',senderId:guest.id,nickname:'June',text:'Hi there!'};
  ui.setData({messages:[m]});
  if(host.querySelectorAll('.vk-bubble').length!==1)throw Error('Missing speech');
  ui.setData({friends:[{...guest,status:'blocked'}],peers:[],messages:[m]});
  if(host.querySelector('.vk-bubble'))throw Error('Speech persisted after blocking');
  packet(false,true);ui.setData({peers:[guest],friends:[],messages:[m]});
  if(host.querySelector('.vk-bubble'))throw Error('Replayed chat on room change');
  ui.destroy();host.remove();
  return {alerts,joins};
 });
 assert.deepEqual(notices,{alerts:['June is online.'],joins:[]});
 console.log('PASS friend alert deduplication, cancelled join, speech cleanup, no history replay');
 assert.deepEqual(errors,[]);
 console.log('PASS leaving shop cancels invitation/offer, rooftop reunion, explicit cancellation, no browser exceptions');
}finally{await browser?.close();await close();}
