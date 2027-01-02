import assert from 'node:assert/strict';
import {checkedSafariLeaderboard,createSafariLeaderboardTransport} from '../online/jungle-safari-v4-leaderboard.js';
import {checkedJungleV4CurrentStart,createJungleSafariV4Transport} from '../online/jungle-safari-v4-transport.js';
const stamp='2027-01-02T12:00:00+00:00';
const row=(rank,score,isSelf=false)=>({rank,nickname:"Explorer "+rank,score,achievedAt:stamp,medal:score>=16000?'gold':score>=9500?'silver':score>=4500?'bronze':'complete',isSelf});
const board={status:'ok',protocol:4,period:'daily',windowStart:'2027-01-02T00:00:00+00:00',windowEnd:'2027-01-03T00:00:00+00:00',entries:[row(1,22000),row(2,14000,true)],personalBest:row(2,14000,true)};
assert.deepEqual(checkedSafariLeaderboard(board,'daily'),board);
const outside={...board,entries:Array.from({length:50},(_,i)=>row(i+1,10000-i)),personalBest:row(51,9000,true)};
assert.equal(checkedSafariLeaderboard(outside,'daily').personalBest.rank,51);
const sanitized=checkedSafariLeaderboard({...board,entries:[{...board.entries[0],user_id:'SHOULD NEVER LEAK'},board.entries[1]]},'daily');
assert.equal(Object.hasOwn(sanitized.entries[0],'user_id'),false);
for(const bad of [
 {...board,period:'weekly'}, {...board,protocol:3}, {...board,windowEnd:'2027-01-01T00:00:00Z'},
 {...board,entries:[row(2,22000),row(1,14000,true)]},{...board,entries:[{...row(1,22000),medal:'complete'},row(2,14000,true)]},
 {...board,entries:[row(1,22000),row(2,14000,true)],personalBest:null},
 {...outside,personalBest:row(51,9000,false)}, {...outside,entries:Array.from({length:51},(_,i)=>row(i+1,10000-i))}
])assert.throws(()=>checkedSafariLeaderboard(bad,'daily'));
assert.deepEqual(checkedSafariLeaderboard({status:'unavailable',period:'daily',protocol:4},'daily'),{status:'unavailable',period:'daily',protocol:4});
const calls=[];const t=createSafariLeaderboardTransport({enabled:true,rpc:async(name,args,validate)=>{calls.push({name,args});return validate(board);}});
assert.equal((await t.load('daily')).personalBest.score,14000);assert.deepEqual(calls,[{name:'vk_jungle_safari_v4_leaderboard',args:{p_period:'daily'}}]);await assert.rejects(t.load('irregular'));
const token='11111111-1111-4111-8111-111111111111',start={status:'started',protocol:4,token,aspect:.5};
assert.throws(()=>checkedJungleV4CurrentStart(start));assert.throws(()=>checkedJungleV4CurrentStart({...start,fuelRateVersion:3}));
for(const v of [1,2])assert.equal(checkedJungleV4CurrentStart({...start,fuelRateVersion:v}).fuelRateVersion,v);
const rpcs=[];const transport=createJungleSafariV4Transport({enabled:true,validateProfile:x=>x,validateKeyReceipt:x=>x,rpc:async(name,args,validate)=>{rpcs.push(name);return validate({...start,fuelRateVersion:2});}});
assert.equal((await transport.currentStart(.5)).fuelRateVersion,2);assert.equal(rpcs[0],'vk_jungle_safari_v4_current_start');
console.log('PASS period/window/rows/private-field projection, personal rank beyond top50, fail-closed valid rate stamp, read-only RPC');
