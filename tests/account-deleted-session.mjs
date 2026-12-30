import assert from 'node:assert/strict';
import {createAccountController} from '../online/account.js';
const config={url:'https://example.supabase.co',publicKey:'sb_publishable_mock'};
const profile={avatar:null,coins:250,pins:[],displayedPins:[],activePin:null,ownedItems:[],discoveries:[],meetGreetings:[],version:1};
let session={user:{id:'deleted-account'}},nextError=null,callback,signouts=0;
const sessions=[],messages=[];
const client={auth:{
 onAuthStateChange(fn){callback=fn;return{data:{subscription:{unsubscribe(){}}}};},
 async getSession(){return {data:{session}};},
 async signOut({scope}){assert.equal(scope,'local');signouts++;session=null;callback('SIGNED_OUT',null);return{error:null};}
}, async rpc(){return nextError?{error:nextError}:{data:profile};}};
const c=createAccountController({config,clientFactory:async()=>client,onSession:s=>sessions.push(s?.user?.id||null),onError:m=>messages.push(m)});
await c.bootstrap();await c.loadProfile();
nextError={code:'42501',message:'some unrelated permission error'};await assert.rejects(c.loadProfile(),/online_request_failed/);assert.equal(signouts,0);assert(c.session);assert(c.profile);
nextError={code:'57014',message:'network unavailable'};await assert.rejects(c.loadProfile(),/online_request_failed/);assert.equal(signouts,0);assert(c.session);assert(c.profile);
nextError={code:'42501',message:'Park account deleted'};await assert.rejects(c.loadProfile(),/account_deleted/);await new Promise(r=>setTimeout(r,5));assert.equal(signouts,1);assert.equal(c.session,null);assert.equal(c.profile,null);assert.equal(sessions.at(-1),null);assert(messages.some(x=>x.includes('account was deleted')));
await assert.rejects(c.loadProfile(),/account_required/);c.dispose();
console.log('PASS explicit deleted-account RPC clears only its old local session; ordinary errors preserve account/profile; later RPC denied');
