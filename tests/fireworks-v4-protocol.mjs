import assert from 'node:assert/strict';
import fs from 'node:fs';
import {FIREWORKS_COUNT,FIREWORKS_DURATION,FIREWORKS_MAX_SCORE,ROUND_COUNTS,CLEAR_TAIL,ALL_COOLDOWN,
 makeChallenge,gradeHit,replayScore,createScorer,paletteCount,comboForRound,rewardTier,validSeed,shellPosition} from '../models/fireworks/rules-v4.js';
import {SHOW_WALL_DURATION,ROUND_WINDOWS,ROUND_CUTS,LEVEL_CUTS,showTimeline,eventsForCheckpoint,
 matchClock,matchWallTime} from '../models/fireworks/timeline-v4.js';
const fixture=JSON.parse(fs.readFileSync(new URL('./fixtures/fireworks-v4-protocol.json',import.meta.url),'utf8'));
const sample=s=>({id:s.id,target:s.target,type:s.type,round:s.round,level:s.level,launch:s.launch,expires:s.expires});
const hit=(s,t=s.target,type=s.type)=>({kind:"hit",id:s.id,t,type});
assert.equal(FIREWORKS_COUNT,360);assert.equal(FIREWORKS_DURATION,600000);
assert.equal(FIREWORKS_MAX_SCORE,8690);assert.equal(SHOW_WALL_DURATION,652000);
assert.equal(ROUND_COUNTS.length,15);assert.equal(ROUND_CUTS.length,14);assert.equal(LEVEL_CUTS.length,4);
assert.deepEqual(ROUND_WINDOWS,fixture.roundWindows);
assert.equal(ALL_COOLDOWN,10000);assert.equal(CLEAR_TAIL,2850);
for(const seed of [0,-1,1.5,NaN,Infinity,"1",2147483647])assert.equal(validSeed(seed),false);
for(const seed of [1,7,2147483646])assert.equal(validSeed(seed),true);
for(const row of fixture.challengeSamples){
 const ch=makeChallenge(row.seed);
 assert.deepEqual(row.shells.map(s=>sample(ch[s.id])),row.shells);
}
for(const row of fixture.valid){
 const out=replayScore(row.seed,row.actions);
 assert.deepEqual(Object.fromEntries(Object.keys(row.expected).map(k=>[k,out[k]])),row.expected,row.name);
}
for(const row of fixture.invalid)assert.throws(()=>replayScore(row.seed,row.actions),Error,row.name);
// Grade boundaries, including wrong symbols at exact apex.
const s=makeChallenge(12345)[0];
for(const [dt,expected] of [[0,24],[100,24],[101,6],[250,6],[251,4],[450,4],[451,2],[700,2],[701,0]])
 assert.equal(gradeHit(s,s.target+dt,s.type,3).points,expected);
assert.equal(gradeHit(s,s.target,(s.type+1)%2,3).points,0);
// Every deterministic seed can earn exactly the same full-perfect maximum;
// all generated windows are sorted, playable and clear before wave end.
for(const seed of [1,2,3,7,100,12345,99999,2147483646,...Array.from({length:100},(_,i)=>i*45789+13)]){
 const ch=makeChallenge(seed);
 assert.deepEqual(ch,makeChallenge(seed));
 for(let i=0;i<ch.length;i++){
  const sh=ch[i],waveStart=sh.round*40000,waveEnd=waveStart+40000;
  assert.equal(sh.id,i);assert(sh.type<paletteCount(sh.round));
  assert(sh.launch>=waveStart);assert(sh.expires+2750<waveEnd);
  assert(!i||sh.target>ch[i-1].target);
  assert(shellPosition(sh,sh.target,860,1030).apex);
  assert(!shellPosition(sh,sh.expires+1,860,1030).visible);
 }
 for(let r=0;r<15;r++)assert.deepEqual(ch.filter(sh=>sh.round===r).slice(0,3).map(sh=>sh.type),comboForRound(seed,r));
 const perfect=replayScore(seed,ch.map(sh=>hit(sh)));
 assert.equal(perfect.score,8690);assert.equal(perfect.perfect,true);
 assert.equal(perfect.flawless,360);assert.equal(perfect.comboCount,15);
 assert.equal(perfect.roundScores.reduce((a,b)=>a+b,0),8690);
}
assert.deepEqual(rewardTier(0),{tier:"complete",coins:0});
assert.deepEqual(rewardTier(1),{tier:"complete",coins:25});
assert.deepEqual(rewardTier(2649),{tier:"complete",coins:25});
assert.deepEqual(rewardTier(2650),{tier:"bronze",coins:50});
assert.deepEqual(rewardTier(4590),{tier:"silver",coins:75});
assert.deepEqual(rewardTier(6520),{tier:"gold",coins:100});
// Invalid action never consumes cooldown or mutates score. An empty all is
// rejected, as is a second all inside the exact active-time cooldown.
const scorer=createScorer(12345);let before=scorer.snapshot();
assert.throws(()=>scorer.apply({kind:"all",t:39999,type:0}));assert.deepEqual(scorer.snapshot(),before);
scorer.apply({kind:"all",t:s.target,type:s.type});before=scorer.snapshot();
assert.throws(()=>scorer.apply({kind:"all",t:scorer.challenge[2].target,type:0}));assert.deepEqual(scorer.snapshot(),before);
assert.equal(scorer.comboAt(40001).progress,0);assert.equal(scorer.comboAt(40001).completed,false);
const dense=fixture.valid.find(r=>r.name==="dense-explode-all-mixed-timing"),multi=createScorer(dense.seed),resolved=multi.apply(dense.actions[0]);
assert(resolved.hits.length>1);assert.deepEqual(resolved.hits.map(h=>h.id),resolved.hits.map(h=>h.id).sort((a,b)=>a-b));
// Exact active↔wall boundaries, including the clear period before every cut.
for(const x of ROUND_WINDOWS){
 const a=showTimeline(x.wallStart);assert.equal(a.round,x.round);assert.equal(a.elapsed,x.activeStart);assert.equal(a.inBreak,false);
 const z=showTimeline(x.wallEnd-1);assert.equal(z.round,x.round);assert.equal(z.elapsed,x.activeEnd-1);
 if(x.breakDuration){
  const b=showTimeline(x.wallEnd);assert.equal(b.round,x.round);assert.equal(b.inBreak,true);assert.equal(b.breakRemaining,x.breakDuration);
  assert.equal(b.breakKind,x.waveInLevel===2?"level":"wave");assert.equal(b.elapsed,x.activeEnd);
  assert.equal(showTimeline(x.breakEnd-1).breakRemaining,1);assert.equal(showTimeline(x.breakEnd).round,x.round+1);
 }
}
assert.equal(showTimeline(SHOW_WALL_DURATION).elapsed,FIREWORKS_DURATION);
assert.equal(showTimeline(SHOW_WALL_DURATION).finished,true);
assert.equal(showTimeline(-1).elapsed,0);
// Checkpoint merging must preserve exact player-specified action order even
// where all and hit have the same millisecond & IDs are not ascending.
const tie1={kind:"hit",id:55,t:123456,type:2},tie2={kind:"all",t:123456,type:0},tie3={kind:"hit",id:53,t:123456,type:1};
const prior={kind:"hit",id:2,t:1000,type:1};
assert.deepEqual(eventsForCheckpoint([prior],[prior,tie1,tie2,tie3,tie2],3),[prior,tie1,tie2,tie3]);
assert.deepEqual(eventsForCheckpoint([prior],[prior,tie1,tie2,tie3],2),[prior]);
const anchor=matchClock({startsAt:"2026-12-31T06:00:10.000Z",serverNow:"2026-12-31T06:00:00.000Z"},1000,800);
assert.equal(matchWallTime(anchor,10900),0);assert.equal(matchWallTime(anchor,11900),1000);
console.log("PASS V4 fixtures, 108 full-perfect deterministic seeds, exact clock cuts, ordered checkpoint replay, streaks, combo and cooldown/window exploit rejection");
