// Fireworks ranked replay protocol v4. Kept separate from legacy v1 rules.
// Deterministic integer Park–Miller challenge, 15 waves/5 themed levels,
// chronological actions scored once. PostgreSQL verifies the identical protocol.
export const FIREWORKS_PROTOCOL=4;
export const ROUND_DURATION=40000;
export const ROUND_COUNTS=Object.freeze([14,16,18,18,20,22,22,24,26,26,28,30,30,32,34]);
export const FIREWORKS_DURATION=ROUND_DURATION*ROUND_COUNTS.length;
export const FIREWORKS_COUNT=ROUND_COUNTS.reduce((a,b)=>a+b,0);
export const FIREWORKS_MODULUS=2147483647;
export const FIREWORKS_MAX_SCORE=8690;
export const ALL_COOLDOWN=10000;
export const CLEAR_TAIL=2850;
export const KEY_SCORE=7240;
export const COMBO_BONUS=6;
export const FIREWORK_TYPES=Object.freeze([
  {id:0,name:"Star",color:"#8ad7ff",glyph:"✦"},
  {id:1,name:"Sun",color:"#ffda75",glyph:"☀"},
  {id:2,name:"Mouse",color:"#ff9aca",glyph:"●"},
  {id:3,name:"Planet",color:"#ff9c88",glyph:"◉"},
  {id:4,name:"Spiral",color:"#a6edbf",glyph:"◎"},
  {id:5,name:"Burst",color:"#d8adff",glyph:"✳"},
  {id:6,name:"Comet",color:"#f5f5d2",glyph:"☄"}
].map(Object.freeze));
const LEADS=Object.freeze([2000,1850,1700,1550,1400]);
const CLUSTERS=Object.freeze([1,2,2,3,4]);
const UNLOCKS=Object.freeze([2,3,4,5,7]);
const LEVEL_NAMES=Object.freeze(["Fantasyland","Adventureland","Discoveryland","Frontierland","Grand Finale"]);
let first=0;
export const FIREWORK_STAGES=Object.freeze(LEVEL_NAMES.map((name,level)=>{
  const count=ROUND_COUNTS.slice(level*3,level*3+3).reduce((a,b)=>a+b,0);
  const stage=Object.freeze({name,start:first,end:first+count-1,lead:LEADS[level],unlocked:UNLOCKS[level]});
  first+=count; return stage;
}));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const isRound=r=>Number.isInteger(r)&&r>=0&&r<ROUND_COUNTS.length;
export function validSeed(value){return Number.isInteger(value)&&value>0&&value<FIREWORKS_MODULUS;}
export function roundAt(time){return clamp(Math.floor((Number(time)||0)/ROUND_DURATION),0,ROUND_COUNTS.length-1);}
export function stageAt(time){return Math.floor(roundAt(time)/3);}
export function paletteCount(round){if(!isRound(round))throw new Error("Invalid fireworks round");return UNLOCKS[Math.floor(round/3)];}
export function comboForRound(seed,round){
  if(!validSeed(seed)||!isRound(round))throw new Error("Invalid fireworks combo");
  const unlock=paletteCount(round),a=(seed+3*round)%unlock,b=(a+1+((Math.floor(seed/7)+round)%(unlock-1)))%unlock;
  return Object.freeze([a,b,a]);
}
export function makeChallenge(seed){
  if(!validSeed(seed))throw new Error("Invalid fireworks seed");
  let s=seed,id=0;const next=()=>s=s*48271%FIREWORKS_MODULUS;
  const shells=[];
  for(let round=0;round<ROUND_COUNTS.length;round++){
    const count=ROUND_COUNTS[round],level=Math.floor(round/3),cluster=CLUSTERS[level],groups=Math.ceil(count/cluster);
    const combo=comboForRound(seed,round),unlock=UNLOCKS[level],lead=LEADS[level];
    for(let j=0;j<count;j++){
      const jitter=next(),typed=next(),xDraw=next(),yDraw=next(),g=Math.floor(j/cluster),k=j%cluster;
      const target=round*ROUND_DURATION+2600+Math.floor(g*(33800-(cluster-1)*320)/Math.max(1,groups-1))+k*320+jitter%101-50;
      const type=j<3?combo[j]:typed%unlock;
      const x=.14+(xDraw%721)/1000,y=.13+(yDraw%361)/1000;
      const originX=clamp(.5+(x-.5)*.25+(yDraw%81-40)/1000,.25,.75);
      shells.push(Object.freeze({id:id++,target,type,stage:level,level,round,wave:round,lead,launch:target-lead,expires:target+700,x,y,originX}));
    }
  }
  return Object.freeze(shells);
}
export function gradeHit(shell,t,type,multiplier=1){
  if(type!==shell.type)return {points:0,label:"Oops!",quality:"wrong"};
  const error=Math.abs(t-shell.target);
  if(error<=100)return {points:8*multiplier,label:"Flawless!",quality:"flawless"};
  if(error<=250)return {points:6,label:"Awesome!",quality:"awesome"};
  if(error<=450)return {points:4,label:"Good!",quality:"good"};
  if(error<=700)return {points:2,label:"OK",quality:"ok"};
  return {points:0,label:"Oops!",quality:"early"};
}
export function rewardTier(score){
  if(score>=6520)return {tier:"gold",coins:100};
  if(score>=4590)return {tier:"silver",coins:75};
  if(score>=2650)return {tier:"bronze",coins:50};
  return {tier:"complete",coins:score>0?25:0};
}
const actionKeys=action=>Object.keys(action).sort().join(",");
const inWindow=(shell,t,round)=>shell.round===round&&t>=shell.launch&&t<=shell.expires;
// Use half-unit multipliers (2..6) internally so every score is exact. All
// action validation happens before state mutation; invalid calls are atomic.
export function createScorer(seed){
  const challenge=makeChallenge(seed),used=new Set();
  let score=0,hits=0,flawless=0,factor2=2,streak=0,maxStreak=0,last=-1,
      comboCount=0,comboRound=-1,comboProgress=0,comboCompleted=false,nextAllAt=0,lastAction=null;
  let actions=0;
  const roundScores=Array(ROUND_COUNTS.length).fill(0);
  const comboAt=t=>{
    const round=roundAt(t),same=round===comboRound;
    return {pattern:[...comboForRound(seed,round)],progress:same?comboProgress:0,completed:same&&comboCompleted,round};
  };
  function apply(action){
    if(actions>=FIREWORKS_COUNT||!action||typeof action!=="object"||Array.isArray(action)||
      !["hit","all"].includes(action.kind)||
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
      if(!inWindow(target,t,round))throw new Error("Attempt outside visible launch");
      targets=[target];
    }else{
      if(t<nextAllAt)throw new Error("Explode All is cooling down");
      targets=challenge.filter(shell=>!used.has(shell.id)&&shell.type===type&&inWindow(shell,t,round));
      if(!targets.length)throw new Error("Explode All requires a visible matching shell");
    }
    // Only now mutate replay state.
    if(comboRound!==round){comboRound=round;comboProgress=0;comboCompleted=false;}
    const pattern=comboForRound(seed,round);
    const resolved=[];let actionPoints=0;
    for(const shell of targets){
      const grade=gradeHit(shell,t,type,factor2/2);
      let bonus=0;const before=factor2/2;
      used.add(shell.id);
      hits+=Number(grade.points>0);
      if(grade.quality==="flawless"){
        flawless++;streak++;maxStreak=Math.max(streak,maxStreak);
        factor2=Math.min(6,factor2+1);
        if(!comboCompleted){
          // A-B-A can overlap with itself. Restart from A on mismatch.
          comboProgress=type===pattern[comboProgress]?comboProgress+1:type===pattern[0]?1:0;
          if(comboProgress===pattern.length){comboCompleted=true;comboCount++;bonus=COMBO_BONUS;}
        }
      }else{
        factor2=2;streak=0;
        if(!comboCompleted)comboProgress=0;
      }
      const points=grade.points+bonus;
      score+=points;actionPoints+=points;roundScores[round]+=points;
      resolved.push({id:shell.id,points,basePoints:grade.points,bonus,quality:grade.quality,label:grade.label,type,t,multiplier:before});
    }
    if(kind==="all")nextAllAt=t+ALL_COOLDOWN;
    last=t;actions++;
    lastAction={action:{...action},hits:resolved,points:actionPoints};
    return lastAction;
  }
  function snapshot(){
    const combo=comboAt(Math.max(0,last));
    return {score,hits,flawless,multiplier:factor2/2,streak,maxStreak,
      comboCount,comboRound:combo.round,comboProgress:combo.progress,comboCompleted:combo.completed,
      attemptedIds:[...used],nextAllAt,perfect:flawless===FIREWORKS_COUNT,lastAction:lastAction&&{action:{...lastAction.action},hits:lastAction.hits.map(h=>({...h})),points:lastAction.points},roundScores:[...roundScores],
      ...rewardTier(score)};
  }
  return {challenge,apply,snapshot,comboAt};
}
export function replayScore(seed,actions){
  if(!Array.isArray(actions)||actions.length>FIREWORKS_COUNT)throw new Error("Invalid replay length");
  const scorer=createScorer(seed);for(const action of actions)scorer.apply(action);
  return scorer.snapshot();
}
export function shellPosition(shell,time,width,height){
  const span=shell.target-shell.launch||1,u=clamp((time-shell.launch)/span,0,1),ease=1-(1-u)**2;
  const x=(shell.originX+(shell.x-shell.originX)*ease)*width;
  const y=(.80+(shell.y-.80)*ease+Math.max(0,time-shell.target)/700*.028)*height;
  return {x,y,u,apex:Math.abs(time-shell.target)<=100,visible:time>=shell.launch&&time<=shell.expires};
}
