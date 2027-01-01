// Use the same disposable, authenticated sessions as the two-player trade tests.
import assert from 'node:assert/strict';
import {createTradeFixture} from './trade-fixture.mjs';
const {db,guest,close}=await createTradeFixture();
try{
 await db.query('update vk_private.online_settings set trading_enabled=true');
 const [a,b,c]=await Promise.all(['Mara','Tom','Eliza'].map(guest));
 const rpc=(who,op,id=null,...args)=>who.rpc('vk_community',op,id,...args);
 const card=(who,player)=>rpc(who,'card',player?.id);
 const save=(who,wanted=[],offering=[],accepts=true,sharing=false)=>rpc(who,'save',null,wanted,offering,accepts,sharing);
 const castle='castle-pin',cafe='cafe-pin';
 await a.buy(castle);await b.buy(cafe);
 assert.equal((await card(a)).sharing,false);
 assert.equal((await db.query("select has_function_privilege('anon','public.vk_community(text,uuid,text[],text[],boolean,boolean)','execute') ok")).rows[0].ok,false);
 assert.equal((await db.query("select has_schema_privilege('authenticated','vk_private','usage') ok")).rows[0].ok,false);
 for(const [wanted,give] of [[[castle],[]],[[cafe,cafe],[]],[['missing'],[]],[['caseys-challenge-pin'],[]],[[],[cafe]],[[null],[]],[['vmk-blank-pin'],[]],[['cafe-pin','bakery-pin','arcade-pin','gifts-pin','fireworks-pin','candy-palace-pin'],[]]]){
  assert.equal((await save(a,wanted,give)).status,'invalid');
 }
 // A display-only entry is insufficient for a trade. Require both ledgers.
 await db.query('update vk_private.profiles set owned_items=array_remove(owned_items,$1) where user_id=$2',[castle,a.uid]);
 assert.equal((await save(a,[],[castle])).status,'invalid');
 await db.query('update vk_private.profiles set owned_items=array_append(owned_items,$1) where user_id=$2',[castle,a.uid]);
 assert.equal((await save(a,[cafe],[castle],false,true)).status,'ok');
 assert.deepEqual(Object.keys(await card(b,a)).sort(),['accepts','id','offering','status','trader','trading','wanted']);
 assert.deepEqual((await card(b,a)).offering,[castle]);
 assert.deepEqual((await a.profile()).tradeOfferPins,[castle]);
 assert.equal((await a.rpc('vk_set_trade_offer_pins',[])).status,'saved');
 assert.deepEqual((await card(b,a)).offering,[]);
 assert.equal((await save(a,[cafe],[castle],false,true)).status,'ok');
 await assert.rejects(b.invite(a),error=>error.code==='PT409');
 await b.sync('esplanade',{x:4,y:0,z:105});
 assert.equal((await card(b,a)).status,'unavailable');
 assert.deepEqual((await rpc(b,'rooms')).rooms,[]);
 assert.equal((await rpc(b,'join',a.id)).status,'unavailable');
 await b.rpc('vk_social_friend',a.id,'request');
 assert.equal((await rpc(b,'join',a.id)).status,'unavailable');
 await a.rpc('vk_social_friend',b.id,'accept');
 const place=[{id:a.id,room:'emporium',area:'emporium'}];
 assert.deepEqual((await rpc(b,'rooms')).rooms,place);
 assert.deepEqual((await rpc(b,'join',a.id)).rooms,place);
 assert.deepEqual((await rpc(a,'rooms')).rooms,[]);
 assert.equal((await rpc(c,'join',a.id)).status,'unavailable');
 await db.query("update vk_private.social_presence set updated_at=now()-interval '19 seconds' where user_id=$1",[a.uid]);
 assert.equal((await rpc(b,'join',a.id)).status,'unavailable');
 await a.sync();
 await save(a,[cafe],[castle]);
 assert.equal((await rpc(b,'join',a.id)).status,'unavailable');
 console.log('PASS privacy, consent, inventory checks, paused requests, stale presence and room access');
 await b.sync();await save(b,[castle],[cafe],true,true);
 assert.equal(await a.invite(b),'invited');
 assert.equal((await rpc(a,'join',b.id)).status,'unavailable');
 const act=async(who,op,pins)=>who.act(op,(await who.sync()).trade,pins);
 await act(b,'accept');await act(a,'offer',[castle]);await act(b,'offer',[cafe]);
 await act(a,'lock');await act(b,'lock');await act(a,'confirm');
 assert.deepEqual((await rpc(a,'history')).history,[]);
 assert.equal(await act(b,'confirm'),'completed');
 const [x,y]=await Promise.all([card(a),card(b)]);
 for(const r of [x,y]){
  assert.deepEqual(r.wanted,[]);assert.deepEqual(r.offering,[]);assert(r.trader);
 }
 const history=async who=>(await rpc(who,'history')).history;
 assert.equal((await history(a))[0].nickname,'Tom');
 assert.deepEqual((await history(b))[0].gave,[cafe]);assert.deepEqual((await history(a))[0].received,[cafe]);
 assert.deepEqual(await history(c),[]);
 assert(!JSON.stringify(await history(a)).includes(b.uid));
 await db.query('update vk_private.social_players set last_friend_action=null,last_trade_invite=null');
 await b.invite(a);
 const invitation=(await a.sync()).trade;
 await a.rpc('vk_social_friend',b.id,'block');
 assert.notEqual(await a.act('accept',invitation),'accepted');
 assert.equal((await card(b,a)).status,'unavailable');
 assert.equal((await rpc(a,'join',b.id)).status,'unavailable');
 assert.equal((await history(a))[0].nickname,'Park Guest');
 console.log('PASS private receipts both ways, post-swap shelf cleanup, blocked card / invite / friend location');
}finally{await close();}
