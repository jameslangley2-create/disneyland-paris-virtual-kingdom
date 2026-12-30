// Ranked replay protocol (v1). Keep the Park–Miller draws, target times,
// event fields, scoring and tiers identical to the server verifier.
export const FIREWORKS_DURATION=75000;
export const FIREWORKS_COUNT=36;
export const FIREWORKS_MODULUS=2147483647;
export const FIREWORKS_MAX_SCORE=36000;
export const FIREWORK_TYPES=Object.freeze([
  {id:0,name:"Star",color:"#6fc8ff",glyph:"✦"},
  {id:1,name:"Sun",color:"#ffd364",glyph:"☀"},
  {id:2,name:"Mouse",color:"#f59acf",glyph:"●"},
  {id:3,name:"Planet",color:"#ff8e82",glyph:"◉"},
  {id:4,name:"Spiral",color:"#a5e4ac",glyph:"◎"}
]);
export const FIREWORK_STAGES=Object.freeze([
  {name:"Fantasyland",start:0,end:6,lead:1550},
  {name:"Adventureland",start:7,end:13,lead:1850},
  {name:"Tomorrowland",start:14,end:20,lead:2250},
  {name:"Frontierland",start:21,end:27,lead:2550},
  {name:"Park View",start:28,end:35,lead:2950}
]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function validSeed(value){return Number.isInteger(value)&&value>0&&value<FIREWORKS_MODULUS;}
export function makeChallenge(seed){
  if(!validSeed(seed))throw new Error("Invalid fireworks seed");
  let s=seed;const next=()=>s=s*48271%FIREWORKS_MODULUS;
  const shells=[];
  for(let id=0;id<FIREWORKS_COUNT;id++){
    const target=2000+id*2000+(next()%601)-300,type=next()%5,xDraw=next(),yDraw=next();
    const stage=Math.min(4,Math.floor(id/7)),lead=FIREWORK_STAGES[stage].lead;
    // Positions are original normalized canvas decorations. All four draws
    // are fixed so the server can reconstruct target and type independently.
    const x=.16+(xDraw%701)/1000*.96,y=.14+(yDraw%358)/1000;
    const originX=clamp(.5+(x-.5)*.25+(yDraw%81-40)/1000,.25,.75);
    shells.push(Object.freeze({id,target,type,stage,lead,launch:Math.max(0,target-lead),expires:target+700,x,y,originX}));
  }
  return Object.freeze(shells);
}
export function gradeHit(shell,t,type){
  if(type!==shell.type)return {points:0,label:"Oops!",quality:"wrong"};
  const error=Math.abs(t-shell.target);
  if(error<=100)return {points:1000,label:"Flawless!",quality:"flawless"};
  if(error<=250)return {points:800,label:"Awesome!",quality:"awesome"};
  if(error<=450)return {points:500,label:"Good!",quality:"good"};
  if(error<=700)return {points:200,label:"OK",quality:"ok"};
  return {points:0,label:"Too early",quality:"early"};
}
export function rewardTier(score){
  if(score>=27000)return {tier:"gold",coins:100};
  if(score>=19000)return {tier:"silver",coins:75};
  if(score>=11000)return {tier:"bronze",coins:50};
  return {tier:"complete",coins:score>0?25:0};
}
export function replayScore(seed,events){
  const shells=makeChallenge(seed);
  if(!Array.isArray(events)||events.length>FIREWORKS_COUNT)throw new Error("Invalid replay length");
  const used=new Set();let score=0,last=-1,flawless=0,hits=0;
  for(const event of events){
    if(!event||typeof event!=="object"||Object.keys(event).sort().join(",")!=="id,t,type"||!Number.isInteger(event.id)||event.id<0||event.id>=shells.length||used.has(event.id)||!Number.isInteger(event.t)||event.t<0||event.t>FIREWORKS_DURATION||event.t<last||!Number.isInteger(event.type)||event.type<0||event.type>=FIREWORK_TYPES.length)throw new Error("Invalid replay event");
    const shell=shells[event.id];if(event.t<shell.launch||event.t>shell.expires)throw new Error("Attempt outside visible launch");used.add(event.id);last=event.t;
    const grade=gradeHit(shell,event.t,event.type);score+=grade.points;hits+=Number(grade.points>0);flawless+=Number(grade.quality==="flawless");
  }
  return {score,hits,flawless,...rewardTier(score)};
}
export function stageAt(time){
  // Visual transitions are halfway between fixed ID intervals. All shells
  // retain their own flight lead regardless of the current backdrop.
  if(time<15000)return 0;if(time<29000)return 1;if(time<43000)return 2;if(time<57000)return 3;return 4;
}
export function shellPosition(shell,time,width,height){
  const span=shell.target-shell.launch||1,u=clamp((time-shell.launch)/span,0,1),ease=1-(1-u)**2;
  const x=(shell.originX+(shell.x-shell.originX)*ease)*width;
  const y=(.80+(shell.y-.80)*ease+Math.max(0,time-shell.target)/700*.028)*height;
  return {x,y,u,apex:Math.abs(time-shell.target)<=100,visible:time>=shell.launch&&time<=shell.expires};
}
