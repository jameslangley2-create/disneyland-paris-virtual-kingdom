import assert from "node:assert/strict";
import {makeCastField,displayCast,verifiedCastRound} from "../models/fireworks/cast-opponents-v7.js";
import {makeChallenge,replayScore,FIREWORKS_MAX_SCORE,FINALE_COUNTS,ROUND_DURATION} from "../models/fireworks/rules-v7.js";
// Calibration fixture: no game accounts or production data. Fixed seed and
// varied synthetic timing are used to catch runaway changes in difficulty.
let bots=[],noviceWins=0,playerSums=[0,0,0],maxCast=0;
for(let seed=1;seed<=100;seed++){
 const ch=makeChallenge(seed),full=makeCastField(seed,1);
 for(let n=1;n<=8;n++){
  const seats=makeCastField(seed,n);
  assert.deepEqual(seats,full.slice(0,8-n));
  assert.equal(seats.length+n,8);
  assert(seats.every(c=>c.checkpointScores.length===10&&c.checkpointScores.every((s,i,a)=>s>=0&&s<=FIREWORKS_MAX_SCORE&&(!i||s>=a[i-1]))));
  assert(displayCast(seats,-1).every(p=>p.score===0&&p.isNPC&&!p.isSelf));
  const real=Array.from({length:n},(_,i)=>({id:"guest-"+i,status:"joined",submittedRound:i%2?1:2}));
  assert.equal(verifiedCastRound(real,2),n===1?2:1);
 }
 for(let round=0;round<10;round++){
  const wave=ch.filter(s=>s.round===round),group=wave.filter(s=>s.finale);
  assert.equal(group.length,round%2?FINALE_COUNTS[Math.floor(round/2)]:0);
  if(group.length){assert(group.every(s=>s.target===group[0].target));assert(Math.max(...wave.filter(s=>!s.finale).map(s=>s.expires))<group[0].launch);}
  assert(wave.every(s=>s.expires+2350<(round+1)*ROUND_DURATION));
 }
 let seen=new Set();const perfect=ch.filter(s=>!s.finale||(!seen.has(s.round)&&seen.add(s.round))).map(s=>s.finale?{kind:"finale",type:0,t:s.target}:{kind:"hit",id:s.id,t:s.target,type:s.type});
 assert.equal(replayScore(seed,perfect).score,FIREWORKS_MAX_SCORE);
 const scores=full.map(c=>c.checkpointScores[9]);bots.push(...scores);maxCast=Math.max(maxCast,...scores);
 for(const [i,skill] of [.38,.62,.85].entries()){
  let state=seed;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};let events=[];
  for(const s of ch){
   if(s.finale){if(s!==ch.find(x=>x.round===s.round&&x.finale)||random()>.85)continue;events.push({kind:"finale",t:s.target+Math.round((random()-.5)*1200),type:0});}
   else {if(random()>.70+skill*.23)continue;const offset=random()<skill?Math.round((random()-.5)*s.flawlessWindow*2):Math.round(400+random()*500);events.push({kind:"hit",id:s.id,t:s.target+offset,type:s.type});}
  }
  events.sort((a,b)=>a.t-b.t);const score=replayScore(seed,events).score;playerSums[i]+=score;if(i===0&&score>Math.max(...scores))noviceWins++;
 }
}
const mean=bots.reduce((a,b)=>a+b,0)/bots.length;
assert(mean<1300);assert(maxCast<2100);assert(noviceWins>=50);
assert(playerSums[0]<playerSums[1]&&playerSums[1]<playerSums[2]);
console.log("PASS 800 seat/seed combinations; 100 perfect shows; no overlapping normal/finale waves; all particles clear; cast range",Math.min(...bots),Math.max(...bots),"mean",Math.round(mean),"novice winners",noviceWins+"/100","simulated player averages",playerSums.map(v=>Math.round(v/100)));
