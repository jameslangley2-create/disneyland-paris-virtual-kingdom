import assert from 'node:assert/strict';
import {makeChallenge,gradeHit,replayScore,rewardTier,stageAt,FIREWORKS_DURATION,shellPosition} from '../models/fireworks/rules.js';
for(const seed of [1,12345,123456789,2147483646]){
 const events=makeChallenge(seed);assert.equal(events.length,36);assert.equal(events[0].id,0);assert.equal(events.at(-1).id,35);
 for(const e of events){assert.ok(e.target>=1700&&e.target<=72300);assert.ok(e.type>=0&&e.type<=4);assert.ok(e.launch>=0&&e.launch<e.target);assert.ok(e.expires<FIREWORKS_DURATION);assert.equal(shellPosition(e,e.target,390,510).apex,true);}
 const perfect=events.map(e=>({id:e.id,t:e.target,type:e.type}));
 assert.equal(replayScore(seed,perfect).score,36000);assert.equal(replayScore(seed,perfect).tier,'gold');
 assert.equal(replayScore(seed,perfect.map(e=>({...e,type:(e.type+1)%5}))).score,0);
 assert.equal(replayScore(seed,[]).coins,0);
 assert.equal(replayScore(seed,[{...perfect[0],type:(perfect[0].type+1)%5}]).coins,0);
 assert.equal(replayScore(seed,[perfect[0]]).coins,25);
 assert.throws(()=>replayScore(seed,[perfect[0],perfect[0]]));assert.throws(()=>replayScore(seed,[{id:0,t:-1,type:1}]));assert.throws(()=>replayScore(seed,[perfect[1],perfect[0]]));
}
for(const [err,value] of [[0,1000],[100,1000],[101,800],[250,800],[251,500],[450,500],[451,200],[700,200],[701,0]]){
 const s=makeChallenge(12)[0];assert.equal(gradeHit(s,s.target+err,s.type).points,value);assert.equal(gradeHit(s,s.target-err,s.type).points,value);
}
assert.equal(rewardTier(27000).coins,100);assert.equal(rewardTier(26999).coins,75);assert.equal(rewardTier(19000).coins,75);assert.equal(rewardTier(11000).coins,50);assert.equal(rewardTier(10999).coins,25);assert.equal(rewardTier(200).coins,25);assert.equal(rewardTier(0).coins,0);
assert.deepEqual([0,15000,29000,43000,57000,75000].map(stageAt),[0,1,2,3,4,4]);
console.log('Fireworks rules passed fixed-seed schedule, 36,000 max, timing edges, tiers, invalid/duplicate/unsorted replay, five stages.');
console.log('Seed 12345 first 5',[...makeChallenge(12345)].slice(0,5).map(s=>[s.id,s.target,s.type]));
