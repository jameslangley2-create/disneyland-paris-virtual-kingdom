import assert from "node:assert/strict";
import {createAccountController} from "../online/account.js";
import {checkedJungleV4Replay,checkedJungleV4Result,checkedJungleV4Start,JUNGLE_V4_LIMITS,jungleV4RewardCoins} from "../online/jungle-safari-v4-transport.js";
import {chooseJungleSafariRoute} from "../models/jungle-cruise-skipper-v4/routing.js";
const uid="09b20000-0000-4000-8000-000000000001",token="09b20000-0000-4000-8000-000000000004",oldToken="09b20000-0000-4000-8000-000000000003";
const session={user:{id:uid,email:"synthetic@example.invalid"},access_token:"test-only"};
const profile={avatar:{name:"Synthetic Safari V4",starter:"park"},coins:250,pins:[],displayedPins:[],activePin:null,ownedItems:[],discoveries:[],meetGreetings:[],version:1};
const calls=[];let gate=false,v3=true,v2=true,v4Error=null,v4Throw=false,result=null,start={status:"started",token,aspect:.46,protocol:4},startError=null,v3Result=null;
const mock={auth:{async getSession(){return {data:{session}}},onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},async rpc(name,args){
 calls.push({name,args});
 if(name==="vk_get_profile")return {data:profile};
 if(name==="vk_jungle_safari_v4_available"){
  if(v4Throw)throw new Error("Network down");
  if(v4Error)return {data:null,error:v4Error};
  return {data:gate};
 }
 if(name==="vk_jungle_safari_v4_start")return startError?{data:null,error:startError}:{data:start};
 if(name==="vk_jungle_safari_v4_complete")return {data:result};
 if(name==="vk_jungle_safari_v4_abort")return {data:{status:"aborted"}};
 if(name==="vk_jungle_safari_v3_available")return {data:v3};
 if(name==="vk_jungle_safari_v3_complete")return {data:v3Result};
 if(name==="vk_jungle_safari_v3_abort")return {data:{status:"completed"}};
 if(name==="vk_jungle_v2_status")return {data:{enabled:v2,protocol:2,medalRateVersion:2}};
 throw Error("unexpected RPC "+name);
}};
const c=createAccountController({config:{url:"https://mock.supabase.co",publicKey:"sb_publishable_mock"},clientFactory:async()=>mock});
await c.bootstrap();await c.loadProfile();
const route=opts=>chooseJungleSafariRoute({onlineMode:true,v4Status:c.jungleV4Status,v3Status:c.jungleV3Status,v2Status:c.jungleV2Status,...opts});
let before=calls.length;
assert.deepEqual(await route(),{version:3,ranked:true,preview:false});
assert.deepEqual(calls.slice(before).map(c=>c.name),["vk_jungle_safari_v4_available","vk_jungle_safari_v3_available"]);
v3=false;assert.deepEqual(await route(),{version:2,ranked:true,medalRateVersion:2});
v2=false;assert.deepEqual(await route(),{version:1,ranked:true});v3=v2=true;
// Confirmed explicit endpoint absence permits fallback; unrelated and vague
// endpoint errors never masquerade as a disabled gate.
v4Error={code:"PGRST202",message:"Could not find the function public.vk_jungle_safari_v4_available without parameters in the schema cache"};
assert.deepEqual(await route(),{version:3,ranked:true,preview:false});
for(const e of [{code:"PGRST202",message:"Could not find function other_rpc"},{code:"PGRST202",message:"Not found"},{code:"42501",message:"permission denied"},{code:"42883",message:"vk_jungle_safari_v4_available failure"}]){
 v4Error=e;before=calls.length;await assert.rejects(route(),/online_request_failed/);assert.deepEqual(calls.slice(before).map(c=>c.name),["vk_jungle_safari_v4_available"]);
}
v4Error=null;v4Throw=true;before=calls.length;await assert.rejects(route(),/online_request_failed/);assert.equal(calls.length,before+1);
v4Throw=false;gate={enabled:true};await assert.rejects(route(),/online_request_failed/);
gate=true;before=calls.length;assert.deepEqual(await route(),{version:4,ranked:true,preview:false});assert.deepEqual(calls.slice(before).map(c=>c.name),["vk_jungle_safari_v4_available"]);
// Local previews and guest fallback cannot hit authenticated endpoints.
before=calls.length;assert.deepEqual(await route({previewV4:true}),{version:4,ranked:false,preview:true});
assert.deepEqual(await route({previewV3:true}),{version:3,ranked:false,preview:true});
assert.deepEqual(await route({onlineMode:false}),{version:2,ranked:false,medalRateVersion:1});assert.equal(calls.length,before);
assert.deepEqual(await c.jungleV4Start(.46),start);
assert.deepEqual(calls.at(-1),{name:"vk_jungle_safari_v4_start",args:{p_aspect:.46}});
await assert.rejects(c.jungleV4Start(9),/invalid_safari_v4_aspect/);
startError={code:"network_error",message:"Timeout"};
before=calls.length;await assert.rejects(c.jungleV4Start(.46),/online_request_failed/);assert.deepEqual(calls.slice(before).map(c=>c.name),["vk_jungle_safari_v4_start"]);startError=null;
start={status:"unavailable"};assert.deepEqual(await c.jungleV4Start(.46),{status:"unavailable"});
start={status:"busy"};assert.deepEqual(await c.jungleV4Start(.46),{status:"busy"});
start={status:"cooldown",remainingSeconds:10};assert.deepEqual(await c.jungleV4Start(.46),start);
start={status:"started",token,aspect:.46,protocol:3};await assert.rejects(c.jungleV4Start(.46),/online_request_failed/);
const events=[{kind:"control",tick:1,steer:1,pace:0},{kind:"photo",tick:30,id:"r1-monkey",x:.22,y:.12,q:900},{kind:"photo",tick:31,id:null,x:.1,y:0,q:0}];
const earned={...profile,version:2};
result={status:"completed",protocol:4,score:700,elapsedTicks:2083,captured:1,photosTaken:2,coinsAwarded:0,firstPinAwarded:false,keyAwarded:false,profile:earned};
assert.equal((await c.jungleV4Complete(token,events,2083)).profile.coins,250);
assert.deepEqual(calls.at(-1),{name:"vk_jungle_safari_v4_complete",args:{p_token:token,p_events:events,p_ticks:2083}});
for(const [score,coins] of [[0,0],[4499,0],[4500,50],[9499,50],[9500,75],[15999,75],[16000,100],[40900,100]]){
 result={...result,score,captured:score===0?0:50,photosTaken:135,coinsAwarded:coins};assert.equal((await c.jungleV4Complete(token,events,2083)).coinsAwarded,coins);assert.equal(jungleV4RewardCoins(score),coins);
}
for(const patch of [{score:40901},{captured:51},{photosTaken:136},{elapsedTicks:16001},{coinsAwarded:200},{protocol:3},{keyAwarded:"yes"}]){
 const valid={status:"completed",protocol:4,score:40900,captured:50,photosTaken:135,elapsedTicks:16000,coinsAwarded:100,firstPinAwarded:false,keyAwarded:false,profile:earned};result={...valid,...patch};await assert.rejects(c.jungleV4Complete(token,events,16000),/online_request_failed/);
}
result={status:"too_early",remainingSeconds:800};assert.deepEqual(await c.jungleV4Complete(token,events,2083),result);
assert.equal((await c.jungleV4Abort(token)).status,"aborted");
for(const e of [[{kind:"photo",tick:1,id:"a",q:1001,x:0,y:0}],[{kind:"control",tick:1,steer:0,pace:0,score:40900}],[{kind:"photo",tick:1,id:null,q:10,x:0,y:0}],[{kind:"control",tick:16001,steer:0,pace:0}],[{kind:"photo",tick:1,id:"a",q:900,x:Infinity,y:0}]]){
 before=calls.length;await assert.rejects(c.jungleV4Complete(token,e,16000),/invalid_safari_v4_replay/);assert.equal(calls.length,before);
}
assert.throws(()=>checkedJungleV4Replay(Array.from({length:JUNGLE_V4_LIMITS.events+1},()=>events[0]),16000),/invalid_safari_v4_replay/);
// V3 transport remains callable to complete/abort an already-existing run
// after the V4 gate is true. The new route never selects V3 in that case.
v3Result={status:"completed",protocol:3,score:5000,elapsedTicks:2000,captured:4,photosTaken:5,coinsAwarded:50,firstPinAwarded:false,keyAwarded:false,profile:earned};
assert.equal((await c.jungleV3Complete(oldToken,events,2000)).protocol,3);
assert.equal((await c.jungleV3Abort(oldToken)).status,"completed");
c.dispose();await assert.rejects(c.jungleV4Status(),/profile_required/);
console.log("PASS V4 explicit gate/verified absent fallback, fail-closed errors, single-protocol start, bounded chronological replay, canonical reward/profile validation, V3 drain and legacy isolation");
