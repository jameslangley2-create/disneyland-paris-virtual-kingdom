import assert from 'node:assert/strict';
import {rewardTier,validRewardCoins,BRONZE_SCORE,SILVER_SCORE,GOLD_SCORE,makeChallenge,replayScore} from '../models/fireworks/rules-v7.js';
import {jungleV2RewardTier,validJungleV2RewardCoins} from '../models/jungle-cruise/rewards-v2.js';
import {createFireworksV7Transport} from '../online/fireworks-v7-transport.js';
for(const [tier,valid,br,si,go] of [[rewardTier,validRewardCoins,BRONZE_SCORE,SILVER_SCORE,GOLD_SCORE],[jungleV2RewardTier,validJungleV2RewardCoins,11200,18600,26000]]){
 for(const [score,newCoins,oldCoins] of [[0,0,0],[1,0,50],[br-1,0,50],[br,50,100],[si-1,50,100],[si,75,150],[go-1,75,150],[go,100,200]]){
  assert.equal(tier(score).coins,newCoins);
  assert(valid(score,newCoins));assert(valid(score,oldCoins));assert(valid(score,newCoins,2));assert(valid(score,oldCoins,1));
  assert(!valid(score,77));assert(!valid(score,newCoins,3));assert(!valid(score,newCoins,'2'));
  if(newCoins!==oldCoins){assert(!valid(score,newCoins,1));assert(!valid(score,oldCoins,2));}
 }
}
const token='abcdef01-0000-4000-8000-000000000001',request='abcdef02-0000-4000-8000-000000000002',profile={avatar:{name:'Fixture'},coins:200,version:1,activePin:null,pins:[],displayedPins:[],ownedItems:[],discoveries:[],meetGreetings:[],favoritePins:[]};
const progress={protocolVersion:7,best:0,legacyBest:0,hasPlayed:true,shows:1,goldShows:0,keys:0,chestsOpened:0,pins:[],perfectStreak:0,hatQualifyingShows:0,gamesPlayed:1,championHatOwned:false,keyEarnedToday:false,nextKeyAt:'2027-01-03T00:00:00Z'};
const hit=makeChallenge(1).find(h=>!h.finale),events=[{kind:'hit',id:hit.id,t:hit.target,type:hit.type}],scored=replayScore(1,events);
const base={status:'completed',protocolVersion:7,score:scored.score,tier:'complete',coinsAwarded:0,firstPinAwarded:false,newBest:false,keyAwarded:false,championHatAwarded:false,hits:scored.hits,flawless:scored.flawless,perfect:false,maxStreak:scored.maxStreak,roundScores:scored.roundScores,profile,leaderboard:[],progress,newPins:[]};
let response=base;const calls=[];
const transport=createFireworksV7Transport({enabled:true,rpc:async(name,args)=>{calls.push([name,args]);return name.endsWith('medal_start')||name.endsWith('medal_match_join')?{status:'active_other_version'}:response;}});
assert.equal((await transport.start()).status,'active_other_version');assert.equal((await transport.join(request)).status,'active_other_version');assert.deepEqual(calls.slice(0,2),[['vk_fireworks_v7_medal_start',{}],['vk_fireworks_v7_medal_match_join',{p_request_id:request}]]);
for(const r of [{...base,medalRateVersion:2},{...base,status:'already_completed',coinsAwarded:50,medalRateVersion:1},{...base,status:'already_completed',coinsAwarded:50}]){
 response=r;const parsed=await transport.complete(token,events);assert.equal(parsed.coinsAwarded,r.coinsAwarded);assert.equal(parsed.medalRateVersion,r.medalRateVersion);assert.equal(parsed.status,r.status);
}
for(const r of [{...base,coinsAwarded:50,medalRateVersion:2},{...base,medalRateVersion:1},{...base,medalRateVersion:3},{...base,coinsAwarded:77}]){
 response=r;await assert.rejects(transport.complete(token,events),/invalid_v7_reward/);
}
console.log('PASS both exact new/old reward schedules, score boundaries, explicit versions, versionless history, rejected invalid receipts, V7 start/join aliases and retry.');
