import assert from 'node:assert/strict';
import {normalizePiratesTreasureProgress,normalizePiratesTreasureOpening,PIRATE_TREASURE_SHORT_FILM_IDS,TREASURE_DAILY_SOURCES} from '../models/pirates-treasure/protocol.js';
import {settleRideReceipt} from '../online/ride-reward-client.js';
const base={day:'2026-12-31',nextAt:'2027-01-01T00:00:00Z',keys:4,openedToday:false,available:true,opening:null};
const daily={...base,fireworksKeys:1,bonusKeys:3,earnedToday:Object.fromEntries(TREASURE_DAILY_SOURCES.map(k=>[k,true])),dailyEarnedCount:4,dailyEarnLimit:4};
assert.deepEqual(normalizePiratesTreasureProgress(base),base);
assert.deepEqual(normalizePiratesTreasureProgress(daily),daily);
assert.throws(()=>normalizePiratesTreasureProgress({...daily,dailyEarnedCount:3}));
assert.throws(()=>normalizePiratesTreasureProgress({...daily,bonusKeys:4}));
assert.throws(()=>normalizePiratesTreasureProgress({...daily,earnedToday:{...daily.earnedToday,extra:true}}));
assert.throws(()=>normalizePiratesTreasureProgress({...daily,openedToday:true}));
for(const pinId of PIRATE_TREASURE_SHORT_FILM_IDS){
 const receipt={chestNumber:5,kind:'rare',coins:250,pinId,wearId:null};
 assert.deepEqual(normalizePiratesTreasureOpening(receipt),receipt);
}
assert.equal(PIRATE_TREASURE_SHORT_FILM_IDS.length,5);
for(const pinId of ['hm-2019-barnyard-concert-pin','hm-2019-steamboat-willie-pin','fake-pin'])assert.throws(()=>normalizePiratesTreasureOpening({chestNumber:1,kind:'rare',coins:250,pinId,wearId:null}));
let n=0,applied=0,delays=[];
const r=await settleRideReceipt({complete:async()=>++n===1?{status:'too_early',remainingSeconds:1}:{status:'completed',profile:{version:2},keyAwarded:true,treasure:daily},applyProfile:()=>applied++,sleep:async ms=>delays.push(ms)});
assert.equal(r.status,'completed');assert.equal(r.keyAwarded,true);assert.equal(applied,1);assert.equal(n,2);assert.equal(delays[0],1250);
let isCurrent=true;
assert.deepEqual(await settleRideReceipt({complete:async()=>{isCurrent=false;return {status:'completed',profile:{version:3},keyAwarded:true};},isCurrent:()=>isCurrent,applyProfile:()=>{throw Error('applied stale account');}}),{status:'abandoned'});
assert.deepEqual(await settleRideReceipt({complete:async()=>({status:'too_early',remainingSeconds:50}),sleep:()=>{throw Error('unexpected sleep');}}),{status:'unconfirmed'});
assert.equal((await settleRideReceipt({complete:async()=>({status:'already_completed',keyAwarded:false})})).keyAwarded,false);
console.log('PASS four daily key sources; combined bank balance; exact five chest pins; two quest pins excluded; server receipt retry, account-switch and abort safety');
