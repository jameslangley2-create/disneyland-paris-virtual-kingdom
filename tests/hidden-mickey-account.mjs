import assert from 'node:assert/strict';
import {createAccountController} from '../online/account.js';
import {HIDDEN_MICKEY_IDS,HIDDEN_MICKEY_REWARDS} from '../models/hidden-mickey/targets.js';
const session={user:{id:'synthetic-account'},access_token:'synthetic'},calls=[];
const profile={avatar:null,coins:250,pins:[],displayedPins:[],favoritePins:[],activePin:null,ownedItems:[],discoveries:[],meetGreetings:[],version:1};
let reply={status:'progress',foundIds:[],count:0,total:20,newPins:[],profile};
const c=createAccountController({mount:null,config:{url:'https://example.supabase.co',publicKey:'sb_publishable_mock'},clientFactory:async()=>({
 auth:{getSession:async()=>({data:{session}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},
 rpc:async(name,args)=>{calls.push({name,args});return {data:name==='vk_get_profile'?profile:reply};}
})});
await c.bootstrap();await assert.rejects(c.hiddenMickeyProgress(),/profile_required/);await c.loadProfile();
assert.equal((await c.hiddenMickeyProgress()).count,0);assert.deepEqual(calls.at(-1),{name:'vk_hidden_mickey_progress',args:{}});
await assert.rejects(c.hiddenMickeyRecord('hm21'),/invalid_hidden_mickey_target/);
const pin=HIDDEN_MICKEY_REWARDS[0].pinId;
reply={status:'found',foundIds:HIDDEN_MICKEY_IDS.slice(0,10),count:10,total:20,newPins:[pin],profile:{...profile,pins:[pin],version:2}};
const found=await c.hiddenMickeyRecord('hm10');assert.deepEqual(calls.at(-1),{name:'vk_hidden_mickey_record',args:{p_target_id:'hm10'}});assert.deepEqual(found.newPins,[pin]);assert(c.profile.pins.includes(pin));
reply={...reply,status:'already_found',newPins:[]};assert.equal((await c.hiddenMickeyRecord('hm10')).status,'already_found');
reply={...reply,status:'disabled'};assert.equal((await c.hiddenMickeyProgress()).status,'disabled');
reply={...reply,status:'found',newPins:[pin],profile:{...profile,pins:[],version:3}};await assert.rejects(c.hiddenMickeyRecord('hm10'),/online_request_failed/);assert(c.profile.pins.includes(pin));
c.dispose();
console.log('PASS authenticated Hidden Mickey RPC sends target ID only, validates canonical progress and reward profile; no premature local award or unknown target request.');
