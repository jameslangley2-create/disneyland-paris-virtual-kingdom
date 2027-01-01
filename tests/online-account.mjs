import assert from 'node:assert/strict';
import {createAccountController} from '../online/account.js';
import {validateOnlineConfig,onlineConfig} from '../online/config.js';
const tick=()=>new Promise(resolve=>setTimeout(resolve,5));
const config={url:'https://example.supabase.co',publicKey:'sb_publishable_mock'};
const blankConfig={url:"",publicKey:"",multiplayerEnabled:false};
assert(!validateOnlineConfig(blankConfig));
assert(validateOnlineConfig(onlineConfig));
assert.equal(onlineConfig.multiplayerEnabled,true);
assert.equal(onlineConfig.socialTransport,"authenticated-rpc");
assert(validateOnlineConfig(config));
assert(!validateOnlineConfig({...config,url:'https://malicious.example.com'}));
assert(!validateOnlineConfig({...config,url:'https://example.supabase.co/?key=untrusted'}));
assert(!validateOnlineConfig({...config,publicKey:'sb_secret_mock'}));
const jwt=role=>'header.'+Buffer.from(JSON.stringify({role})).toString('base64url')+'.sig';
assert(validateOnlineConfig({...config,publicKey:jwt('anon')}));
assert(!validateOnlineConfig({...config,publicKey:jwt('service_role')}));
let imports=0;
const disabled=createAccountController({config:blankConfig,clientFactory:()=>{imports++;throw Error('never');}});
assert.equal(await disabled.bootstrap(),null);
assert.equal(imports,0);
assert.equal(disabled.configured,false);
assert.rejects(disabled.loadProfile(),/account_required/);
assert.equal(await disabled.login('nobody@example.invalid','12345678'),null);
assert.equal(await disabled.signOut(),false);
const makeSession=id=>({user:{id},access_token:'mock session'});
const empty=()=>({avatar:null,coins:250,pins:[],displayedPins:[],activePin:null,ownedItems:[],discoveries:[],meetGreetings:[],version:1});
let session=null,callback=null,actions=[],rpcCalls=[],profile=empty(),defer=null,signInFailure=false,fireProgress={best:36000,hasPlayed:true,shows:8,goldShows:6,keys:1,chestsOpened:1,pins:[],perfectStreak:4,championHatOwned:false,keyEarnedToday:false,nextKeyAt:'2026-12-31T00:00:00Z'},fireResult=null,pirateProgress={day:'2026-12-30',nextAt:'2026-12-31T00:00:00Z',keys:2,openedToday:false,available:true,opening:null,openings:[],dailyOpenLimit:2,dailyOpeningsUsed:0,dailyOpeningsRemaining:2,availableOpenings:2},pirateResult=null;
let rideStartResult=null,rideCompleteResult=null,rideAbortResult=null;
const client={
 auth:{
  onAuthStateChange(fn){callback=fn;queueMicrotask(()=>fn('INITIAL_SESSION',session));return {data:{subscription:{unsubscribe(){callback=null;}}}};},
  async getSession(){return {data:{session}};},
  async signInWithPassword(args){actions.push(['login',args.email]);if(signInFailure)return {error:{code:'invalid_credentials',message:'DO NOT SHOW SECRET'}};session=makeSession('A');callback?.('SIGNED_IN',session);return {data:{session}};},
  async signUp(args){actions.push(['register',args.email,args.options]);return {data:{session:null}};},
  async resetPasswordForEmail(email,opts){actions.push(['reset',email,opts]);return {data:{}};},
  async updateUser(args){actions.push(['update',Object.keys(args)]);return {data:{user:{id:'A'}}};},
  async signOut(opts){actions.push(['signout',opts]);session=null;callback?.('SIGNED_OUT',null);return {error:null};}
 },
 async rpc(name,args){
   rpcCalls.push({name,args});
   if(defer){const wait=defer;defer=null;await wait;}
   if(name==='vk_ride_start')return {data:rideStartResult};
   if(name==='vk_ride_complete')return {data:rideCompleteResult};
   if(name==='vk_ride_abort')return {data:rideAbortResult};
   if(name==='vk_pirates_treasure_progress_v3')return {data:pirateProgress};
   if(name==='vk_pirates_treasure_open_v3')return {data:pirateResult};
   if(name==='vk_fireworks_progress')return {data:fireProgress};
   if(name==='vk_fireworks_complete')return {data:fireResult};
   if(name==='vk_get_profile')return {data:{...profile,unexpected_secret:'never forward'}};
   if(name==='vk_set_trade_offer_pins'){const ids=args.p_pin_ids;if(ids[0]==='bad-response')return {data:{status:'saved',profile:{...profile,tradeOfferPins:['not-owned']}}};if(!ids.every(id=>profile.pins.includes(id)&&profile.ownedItems.includes(id)))return {data:{status:'unowned',profile}};profile={...profile,tradeOfferPins:ids,version:profile.version+1};return {data:{status:'saved',profile,unexpected_private:'never forward'}};}
   if(name==='vk_set_favorite_pins'){const ids=args.p_pin_ids;if(!ids.every(id=>profile.pins.includes(id)))return {data:{status:'unowned',profile}};profile={...profile,favoritePins:ids,version:profile.version+1};return {data:{status:'saved',profile,unexpected_private:'never forward'}};}
   if(name==='vk_save_profile'){profile={...profile,avatar:args.p_avatar,displayedPins:args.p_displayed_pins,activePin:args.p_active_pin,version:profile.version+1};return {data:profile};}
   if(name==='vk_esmeralda_visit'){profile={...profile,coins:profile.coins+40,pins:[...profile.pins,'esmeralda-pin'],version:profile.version+1};return {data:{status:'first',nextAt:'2026-12-30T10:15:00.000Z',profile,private_field:'ignore'}};}
   if(name==='vk_economy_action'){profile={...profile,coins:profile.coins-30,pins:['pin1'],version:profile.version+1};return {data:{status:'ok',profile}};}
 }
};
let seen=[],sessions=[],statuses=[],errors=[];
const controller=createAccountController({config,redirectTo:'https://game.example/park/?bad=abc#secret',clientFactory:async(url,key,opts)=>{imports++;assert.equal(url,config.url);assert.equal(key,config.publicKey);assert.equal(opts.auth.storageKey,'vk-online-auth-v1-example');assert.equal(opts.auth.flowType,'pkce');return client;},onProfile:(p,c)=>seen.push([p,c]),onSession:(s,e)=>sessions.push([s?.user?.id,e]),onStatus:s=>statuses.push(s),onError:e=>errors.push(e)});
await controller.bootstrap();assert.equal(imports,1);assert.equal(controller.status.clientReady,true);assert.equal(controller.session,null);
await controller.register('sample@example.invalid','password123');
assert.equal(controller.status.signedIn,false);assert.equal(actions.at(-1)[2].emailRedirectTo,'https://game.example/park/');
await controller.requestReset('sample@example.invalid');assert.equal(actions.at(-1)[2].redirectTo,'https://game.example/park/');
signInFailure=true;await controller.login('sample@example.invalid','wrongpass');assert(errors.at(-1).includes('Sign-in was unsuccessful'));assert(!errors.at(-1).includes('SECRET'));signInFailure=false;
await controller.login('sample@example.invalid','password123');await tick();
assert.equal(controller.session.user.id,'A');assert.equal(controller.status.profileReady,false);assert.equal(seen.length,0);
assert.equal((await controller.loadProfile()).coins,250);assert(controller.status.profileReady);assert(!('unexpected_secret' in controller.profile));
const p=await controller.saveProfile({name:'Guest name'},[],null);assert.equal(p.avatar.name,'Guest name');assert.deepEqual(Object.keys(rpcCalls.at(-1).args).sort(),['p_active_pin','p_avatar','p_displayed_pins']);
const result=await controller.economy('buy_pin','pin1');assert.equal(result.profile.coins,220);assert.equal(result.status,'ok');
await assert.rejects(controller.economy('grant_coins','pin1'),/invalid_economy_action/);
const fortune=await controller.visitFortune();assert.equal(fortune.status,'first');assert.equal(fortune.profile.coins,260);assert.equal(fortune.nextAt,'2026-12-30T10:15:00.000Z');assert.deepEqual(rpcCalls.at(-1),{name:'vk_esmeralda_visit',args:{}});assert(!('private_field' in fortune));
const token='b8c20000-0000-4000-8000-000000000001';
assert.equal((await controller.fireworksProgress()).perfectStreak,4);
fireResult={status:'completed',profile,score:0,tier:'complete',coinsAwarded:0,firstPinAwarded:false,leaderboard:[],newBest:false,keyAwarded:false,newPins:[],championHatAwarded:false,progress:{...fireProgress,perfectStreak:0}};
assert.equal((await controller.fireworksComplete(token,[])).coinsAwarded,0);
profile={...profile,ownedItems:['wear:fireworks-champion-hat'],version:profile.version+1};
fireResult={...fireResult,profile,score:36000,tier:'gold',coinsAwarded:100,keyAwarded:true,championHatAwarded:true,progress:{...fireProgress,perfectStreak:5,championHatOwned:true}};
const champion=await controller.fireworksComplete(token,[]);assert(champion.championHatAwarded);assert.equal(champion.progress.perfectStreak,5);assert(champion.progress.championHatOwned);assert(champion.profile.ownedItems.includes('wear:fireworks-champion-hat'));
fireProgress={...fireProgress,perfectStreak:6};await assert.rejects(controller.fireworksProgress(),/online_request_failed/);
assert.equal((await controller.piratesTreasureProgress()).availableOpenings,2);
const treasureDay=pirateProgress.day;
await assert.rejects(controller.piratesTreasureOpen(6,treasureDay),/invalid_pirate_chest/);
await assert.rejects(controller.piratesTreasureOpen(3,'wrong'),/invalid_pirate_chest/);
const treasureReward={chestNumber:3,kind:'rare',coins:250,pinId:'castle-pin',wearId:null};
pirateProgress={...pirateProgress,keys:1,openedToday:true,available:true,opening:treasureReward,openings:[treasureReward],dailyOpeningsUsed:1,dailyOpeningsRemaining:1,availableOpenings:1};
profile={...profile,coins:profile.coins+250,pins:['castle-pin'],version:profile.version+1};
pirateResult={status:'opened',profile,progress:pirateProgress,reward:treasureReward,receiptDay:treasureDay};
assert.equal((await controller.piratesTreasureOpen(3,treasureDay)).reward.pinId,'castle-pin');
assert.deepEqual(rpcCalls.at(-1),{name:'vk_pirates_treasure_open_v3',args:{p_chest:3,p_day:treasureDay}});
const secondReward={chestNumber:4,kind:'normal',coins:100,pinId:null,wearId:null};
pirateProgress={...pirateProgress,keys:0,available:false,opening:secondReward,openings:[treasureReward,secondReward],dailyOpeningsUsed:2,dailyOpeningsRemaining:0,availableOpenings:0};
pirateResult={...pirateResult,status:'already_opened',progress:pirateProgress};
assert.equal((await controller.piratesTreasureOpen(3,treasureDay)).reward.chestNumber,3);
await assert.rejects(controller.piratesTreasureOpen(4,treasureDay),/online_request_failed/);
pirateResult={...pirateResult,status:'daily_limit',receiptDay:null,reward:null};assert.equal((await controller.piratesTreasureOpen(5,treasureDay)).status,'daily_limit');
pirateProgress={...pirateProgress,day:'2026-12-31',nextAt:'2027-01-01T00:00:00Z',keys:2,openedToday:false,opening:null,available:true,openings:[],dailyOpeningsUsed:0,dailyOpeningsRemaining:2,availableOpenings:2};
pirateResult={...pirateResult,progress:pirateProgress,status:'already_opened',reward:treasureReward,receiptDay:treasureDay};
assert.equal((await controller.piratesTreasureOpen(3,treasureDay)).receiptDay,treasureDay);
pirateResult={...pirateResult,reward:{...treasureReward,pinId:'alpha-tester-pin'}};
await assert.rejects(controller.piratesTreasureOpen(3,treasureDay),/online_request_failed/);
const fav=await controller.saveFavoritePins(['castle-pin']);assert.equal(fav.status,'saved');assert.deepEqual(fav.profile.favoritePins,['castle-pin']);assert.deepEqual(rpcCalls.at(-1),{name:'vk_set_favorite_pins',args:{p_pin_ids:['castle-pin']}});assert(!('unexpected_private'in fav));assert.equal((await controller.saveFavoritePins(['unowned'])).status,'unowned');await assert.rejects(controller.saveFavoritePins(['castle-pin','castle-pin']),/invalid_favorite_pins/);await assert.rejects(controller.saveFavoritePins(['a','b','c','d','e','f']),/invalid_favorite_pins/);assert.deepEqual((await controller.saveFavoritePins([])).profile.favoritePins,[]);assert.deepEqual((await controller.loadProfile()).favoritePins,[]);
// Distinct explicit offer list: no old display fallback, strict server
// result validation and the same serialized account RPC path.
profile={...profile,ownedItems:[...new Set([...profile.ownedItems,'castle-pin'])]};
const offerBefore=await controller.loadProfile();assert.deepEqual(offerBefore.tradeOfferPins,[]);
const tradeOffer=await controller.saveTradeOfferPins(['castle-pin']);assert.equal(tradeOffer.status,'saved');
assert.deepEqual(tradeOffer.profile.tradeOfferPins,['castle-pin']);assert.deepEqual(tradeOffer.profile.favoritePins,offerBefore.favoritePins);assert.equal(tradeOffer.profile.coins,offerBefore.coins);
assert.deepEqual(rpcCalls.at(-1),{name:'vk_set_trade_offer_pins',args:{p_pin_ids:['castle-pin']}});
assert(!('unexpected_private' in tradeOffer));assert.equal((await controller.saveTradeOfferPins(['unowned'])).status,'unowned');
await assert.rejects(controller.saveTradeOfferPins(['castle-pin','castle-pin']),/invalid_trade_offer_pins/);
await assert.rejects(controller.saveTradeOfferPins(Array.from({length:16},(_,i)=>'pin-'+i)),/invalid_trade_offer_pins/);
await assert.rejects(controller.saveTradeOfferPins(['bad-response']),/online_request_failed/);
assert.deepEqual((await controller.saveTradeOfferPins([])).profile.tradeOfferPins,[]);
const timestamps={startedAt:'2026-12-31T12:00:00Z',serverNow:'2026-12-31T12:00:00Z',expiresAt:'2026-12-31T12:05:00Z'};
rideStartResult={status:'started',token,minDurationSeconds:227,...timestamps};
assert.equal((await controller.rideStart('small-world')).minDurationSeconds,227);
assert.deepEqual(rpcCalls.at(-1),{name:'vk_ride_start',args:{p_ride_id:'small-world'}});
await assert.rejects(controller.rideStart('not-a-ride'),/invalid_ride/);
await assert.rejects(controller.rideStart(),/online_request_failed/);
rideStartResult={status:'other_ride_active',activeRideId:'snow-white',activeToken:token};
assert.equal((await controller.rideStart('small-world')).activeRideId,'snow-white');
rideAbortResult={status:'aborted'};assert.equal((await controller.rideAbort(token,'small-world')).status,'aborted');
const daily={...pirateProgress,keys:2,fireworksKeys:1,bonusKeys:1,earnedToday:{fireworks:true,safari:false,'snow-white':false,'small-world':true},dailyEarnedCount:2,dailyEarnLimit:4};
rideCompleteResult={status:'completed',profile,keyAwarded:true,treasure:daily};
const rideReceipt=await controller.rideComplete(token,'small-world');
assert(rideReceipt.keyAwarded);assert.equal(rideReceipt.treasure.keys,2);assert.equal(rideReceipt.profile.coins,profile.coins);assert.deepEqual(rpcCalls.at(-1),{name:'vk_ride_complete',args:{p_ride_id:'small-world',p_token:token}});
rideCompleteResult={...rideCompleteResult,keyAwarded:'true'};await assert.rejects(controller.rideComplete(token,'small-world'),/online_request_failed/);
console.log('PASS Small World authenticated receipt, free coin balance, correct ride token options and reward validation');
controller.setLocked(true);assert(!controller.open());assert(!await controller.signOut());assert.equal(await controller.login('sample@example.invalid','password123'),null);controller.setLocked(false);
let resolve;
defer=new Promise(r=>resolve=r);const stale=controller.loadProfile();await tick();const count=seen.length;
await controller.signOut();await tick();resolve();await assert.rejects(stale,/account_changed/);assert.equal(seen.length,count);assert.equal(controller.profile,null);assert.equal(controller.session,null);
session=makeSession('B');profile=empty();callback('SIGNED_IN',session);await tick();assert.equal(controller.session.user.id,'B');assert(!controller.profile);
await controller.loadProfile();assert.equal(controller.profile.coins,250);
callback('PASSWORD_RECOVERY',session);await tick();assert(controller.status.recovery);assert.equal(controller.session,null);assert.equal(controller.profile,null);await assert.rejects(controller.loadProfile(),/account_required/);
await controller.updatePassword('newPassword123');await tick();assert(!controller.status.recovery);assert.equal(controller.session,null);
controller.dispose();assert.equal(callback,null);
console.log('PASS disabled guest mode, public-only config, auth/register/reset/recovery/sign-out, profile whitelist, no guest upload, server economy, locked identity, stale response guard');
