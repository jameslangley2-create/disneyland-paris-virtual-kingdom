// Grand Finale protocol v7. V6 scores and active receipts remain on their original immutable rules.
// Deterministic integer Park–Miller challenge: two waves per five themed stages.
// Requires a matching production verifier before ranked deployment.
export const FIREWORKS_PROTOCOL=7;
export const ROUND_DURATION=40000;
export const ROUNDS_PER_STAGE=2;
export const ROUND_COUNTS=Object.freeze([14,16,18,20,22,24,26,28,30,34]);
export const FIREWORKS_DURATION=ROUND_DURATION*ROUND_COUNTS.length;
export const FIREWORKS_COUNT=ROUND_COUNTS.reduce((a,b)=>a+b,0);
export const FIREWORKS_MODULUS=2147483647;
export const FIREWORKS_MAX_SCORE=FIREWORKS_COUNT*24-40;
export const FINALE_TARGET=36500;
export const FINALE_LEAD=2650;
export const FINALE_LATE=1000;
export const FLAWLESS_WINDOWS=Object.freeze([340,310,280,250,220]);
export const FINALE_COUNTS=Object.freeze([4,5,6,7,8]);
export const FINALE_FLAWLESS=500;
export const ALL_COOLDOWN=0; // No general purpose ability in V7.
export const CLEAR_TAIL=2850;
export const BRONZE_SCORE=1300,SILVER_SCORE=2250,GOLD_SCORE=3200,KEY_SCORE=4660;
export const HAT_SCORE=4800,HAT_SHOWS=5;
export const FIREWORK_TYPES=Object.freeze([
  {id:0,name:"Star",color:"#8ad7ff",glyph:"✦"},
  {id:1,name:"Sun",color:"#ffda75",glyph:"☀"},
  {id:2,name:"Mouse",color:"#ff9aca",glyph:"●"},
  {id:3,name:"Planet",color:"#ff9c88",glyph:"◉"},
  {id:4,name:"Spiral",color:"#a6edbf",glyph:"◎"},
  {id:5,name:"Burst",color:"#d8adff",glyph:"✳"},
  {id:6,name:"Comet",color:"#f5f5d2",glyph:"☄"}
].map(Object.freeze));
const LEADS=Object.freeze([2600,2400,2200,2000,1800]);
const CLUSTERS=Object.freeze([1,1,1,2,2]);
const UNLOCKS=Object.freeze([2,3,4,5,7]);
const LEVEL_NAMES=Object.freeze(["Fantasyland","Adventureland","Discoveryland","Frontierland","Grand Finale"]);
let first=0;
export const FIREWORK_STAGES=Object.freeze(LEVEL_NAMES.map((name,level)=>{
  const count=ROUND_COUNTS.slice(level*ROUNDS_PER_STAGE,(level+1)*ROUNDS_PER_STAGE).reduce((a,b)=>a+b,0);
  const stage=Object.freeze({name,start:first,end:first+count-1,lead:LEADS[level],unlocked:UNLOCKS[level]});
  first+=count; return stage;
}));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const isRound=r=>Number.isInteger(r)&&r>=0&&r<ROUND_COUNTS.length;
export function validSeed(value){return Number.isInteger(value)&&value>0&&value<FIREWORKS_MODULUS;}
export function roundAt(time){return clamp(Math.floor((Number(time)||0)/ROUND_DURATION),0,ROUND_COUNTS.length-1);}
export function stageAt(time){return Math.floor(roundAt(time)/ROUNDS_PER_STAGE);}
export function paletteCount(round){if(!isRound(round))throw new Error("Invalid fireworks round");return UNLOCKS[Math.floor(round/ROUNDS_PER_STAGE)];}
export function makeChallenge(seed){
  if(!validSeed(seed))throw new Error("Invalid fireworks seed");
  let s=seed,id=0;const next=()=>s=s*48271%FIREWORKS_MODULUS;
  const shells=[];
  for(let round=0;round<ROUND_COUNTS.length;round++){
    const count=ROUND_COUNTS[round],level=Math.floor(round/ROUNDS_PER_STAGE),cluster=CLUSTERS[level],finaleCount=round%2?FINALE_COUNTS[level]:0,normalCount=count-finaleCount,groups=Math.ceil(normalCount/cluster);
    const unlock=UNLOCKS[level],lead=LEADS[level];
    for(let j=0;j<count;j++){
      const jitter=next(),typed=next(),xDraw=next(),yDraw=next(),g=Math.floor(j/cluster),k=j%cluster;
      const finale=j>=normalCount,slot=j-normalCount;
      const target=round*ROUND_DURATION+(finale?FINALE_TARGET:3000+Math.floor(g*((round%2?28800:33000)-(cluster-1)*550)/Math.max(1,groups-1))+k*550+jitter%101-50);
      const type=typed%unlock;
      const x=finale?.10+.80*slot/(finaleCount-1):.14+(xDraw%721)/1000,y=finale?.20+(slot%2)*.14:.13+(yDraw%361)/1000;
      const originX=finale?x:clamp(.5+(x-.5)*.25+(yDraw%81-40)/1000,.25,.75);
      const shellLead=finale?FINALE_LEAD:lead,flawlessWindow=finale?FINALE_FLAWLESS:FLAWLESS_WINDOWS[level];
      shells.push(Object.freeze({id:id++,target,type,stage:level,level,round,wave:round,lead:shellLead,launch:target-shellLead,expires:target+FINALE_LATE,x,y,originX,finale,flawlessWindow}));
    }
  }
  return Object.freeze(shells);
}
export function gradeHit(shell,t,type,multiplier=1){
  if(!shell.finale&&type!==shell.type)return {points:0,label:"Oops!",quality:"wrong"};
  const error=Math.abs(t-shell.target);
  if(error<=(shell.flawlessWindow??FLAWLESS_WINDOWS[shell.level||0]))return {points:8*multiplier,label:"Flawless!",quality:"flawless"};
  if(error<=Math.max(600,(shell.flawlessWindow??FLAWLESS_WINDOWS[shell.level||0])+160))return {points:6,label:"Awesome!",quality:"awesome"};
  if(error<=800)return {points:4,label:"Good!",quality:"good"};
  if(error<=1000)return {points:2,label:"OK",quality:"ok"};
  return {points:0,label:"Oops!",quality:"early"};
}
export function rewardTier(score){
  if(score>=GOLD_SCORE)return {tier:"gold",coins:100};
  if(score>=SILVER_SCORE)return {tier:"silver",coins:75};
  if(score>=BRONZE_SCORE)return {tier:"bronze",coins:50};
  return {tier:"complete",coins:0};
}
// Persisted receipts from previous builds retain their original award. A
// verified RPC response may belong to a show started before the rebalance;
// accept only the exact new or historical award for that same score.
export function validRewardCoins(score,coins,version){
  const current=rewardTier(score),legacy=current.tier==="gold"?200:current.tier==="silver"?150:current.tier==="bronze"?100:score>0?50:0;
  return version===1?coins===legacy:version===2?coins===current.coins:version===undefined&&(coins===current.coins||coins===legacy);
}
const actionKeys=action=>Object.keys(action).sort().join(",");
const inWindow=(shell,t,round)=>shell.round===round&&t>=shell.launch&&t<=shell.expires;
// Use half-unit multipliers (2..6) internally so every score is exact. All
// action validation happens before state mutation; invalid calls are atomic.
export function createScorer(seed){
  const challenge=makeChallenge(seed),used=new Set();
  let score=0,hits=0,flawless=0,factor2=2,streak=0,maxStreak=0,last=-1,
      nextAllAt=0,lastAction=null;
  let actions=0;
  const roundScores=Array(ROUND_COUNTS.length).fill(0);
  function apply(action){
    if(actions>=FIREWORKS_COUNT||!action||typeof action!=="object"||Array.isArray(action)||
      !["hit","finale"].includes(action.kind)||
      actionKeys(action)!==(action.kind==="hit"?"id,kind,t,type":"kind,t,type")||
      !Number.isInteger(action.t)||action.t<0||action.t>=FIREWORKS_DURATION||action.t<last||
      !Number.isInteger(action.type)||action.type<0||action.type>=paletteCount(roundAt(action.t)))
      throw new Error("Invalid fireworks action");
    const {kind,t,type}=action,round=roundAt(t);
    let targets;
    if(kind==="hit"){
      if(!Number.isInteger(action.id)||action.id<0||action.id>=challenge.length||used.has(action.id))
        throw new Error("Invalid or already attempted fireworks shell");
      const target=challenge[action.id];
      if(target.finale||!inWindow(target,t,round))throw new Error("Attempt outside normal visible launch");
      targets=[target];
    }else{
      if(type!==0||round%2!==1)throw new Error("Grand Finale is only available at the end of each stage");
      const volley=challenge.filter(shell=>shell.finale&&shell.round===round);
      if(!volley.length||volley.some(shell=>used.has(shell.id)||!inWindow(shell,t,round)))throw new Error("Grand Finale requires a fresh visible volley");
      targets=volley;
    }
    // Only now mutate replay state.
    const resolved=[];let actionPoints=0;
    for(const shell of targets){
      const grade=gradeHit(shell,t,type,factor2/2);
      const before=factor2/2;
      used.add(shell.id);
      hits+=Number(grade.points>0);
      if(grade.quality==="flawless"){
        flawless++;streak++;maxStreak=Math.max(streak,maxStreak);
        factor2=Math.min(6,factor2+1);
      }else{
        factor2=2;streak=0;
      }
      const points=grade.points;
      score+=points;actionPoints+=points;roundScores[round]+=points;
      resolved.push({id:shell.id,points,basePoints:grade.points,quality:grade.quality,label:grade.label,type,t,multiplier:before});
    }
    // Each reserved volley is consumed once; no cooldown/repeat ability.
    last=t;actions++;
    lastAction={action:{...action},hits:resolved,points:actionPoints};
    return lastAction;
  }
  function snapshot(){
    return {score,hits,flawless,multiplier:factor2/2,streak,maxStreak,
      attemptedIds:[...used],nextAllAt,perfect:flawless===FIREWORKS_COUNT,lastAction:lastAction&&{action:{...lastAction.action},hits:lastAction.hits.map(h=>({...h})),points:lastAction.points},roundScores:[...roundScores],
      ...rewardTier(score)};
  }
  return {challenge,apply,snapshot};
}
export function replayScore(seed,actions){
  if(!Array.isArray(actions)||actions.length>FIREWORKS_COUNT)throw new Error("Invalid replay length");
  const scorer=createScorer(seed);for(const action of actions)scorer.apply(action);
  return scorer.snapshot();
}
export function shellPosition(shell,time,width,height){
  const span=shell.target-shell.launch||1,u=clamp((time-shell.launch)/span,0,1),ease=1-(1-u)**2;
  const x=(shell.originX+(shell.x-shell.originX)*ease)*width;
  const y=(.80+(shell.y-.80)*ease+Math.max(0,time-shell.target)/1000*.028)*height;
  return {x,y,u,apex:Math.abs(time-shell.target)<=shell.flawlessWindow,visible:time>=shell.launch&&time<=shell.expires};
}
