// Shared guest-mode rules; signed-in rewards are always computed by the RPC.
export const KEY_SCORE=30000,CHEST_COINS=25,CHAMPION_GOLDS=10,CHAMPION_HAT_STREAK=5;
export const FIREWORK_REWARDS=Object.freeze([
 {id:"fireworks-bronze-medal",label:"Bronze Fireworks Medal",score:11000,color:"#cd8968",glyph:"III"},
 {id:"fireworks-silver-medal",label:"Silver Fireworks Medal",score:19000,color:"#bbd4e7",glyph:"II"},
 {id:"fireworks-gold-medal",label:"Gold Fireworks Medal",score:27000,color:"#f0ce6c",glyph:"I"},
 {id:"fireworks-champion-pin",label:"Fireworks Champion",golds:10,color:"#f0ce6c",glyph:"★"},
 {id:"fireworks-treasure-pin",label:"Castle Treasure",chest:true,retired:true,color:"#d8a4f2",glyph:"✦"}
]);
export const REWARD_IDS=new Set(FIREWORK_REWARDS.map(x=>x.id));
const num=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function normalizeProgress(p={}){
 const shows=num(p?.shows),goldShows=Math.min(shows,num(p?.goldShows)),chestsOpened=Math.min(goldShows,num(p?.chestsOpened));
 return {best:Math.min(36000,num(p?.best)),hasPlayed:p?.hasPlayed===true||shows>0,shows,goldShows,chestsOpened,perfectStreak:Math.min(CHAMPION_HAT_STREAK,num(p?.perfectStreak)),championHatOwned:p?.championHatOwned===true,keyEarnedToday:p?.keyEarnedToday===true,nextKeyAt:typeof p?.nextKeyAt==="string"&&Number.isFinite(Date.parse(p.nextKeyAt))?p.nextKeyAt:null,keys:Math.min(goldShows-chestsOpened,num(p?.keys)),pins:[...new Set((Array.isArray(p?.pins)?p.pins:[]).filter(x=>REWARD_IDS.has(x)))]};
}
export function completeProgress(raw,score){
 const p=normalizeProgress(raw);
 if(!Number.isInteger(score)||score<0||score>36000)throw Error("Invalid score");
 const newBest=!p.hasPlayed||score>p.best,keyAwarded=false; // local practice cannot mint ranked Castle Keys
 p.best=Math.max(p.best,score);p.hasPlayed=true;p.shows++;if(score>=27000)p.goldShows++;
 const newPins=FIREWORK_REWARDS.filter(r=>!p.pins.includes(r.id)&&(r.score&&p.best>=r.score||r.golds&&p.goldShows>=r.golds)).map(r=>r.id);
 p.pins.push(...newPins);return {progress:p,newBest,keyAwarded,newPins};
}
// Legacy rooftop redemption retired. Preserve all saved local inventory; no
// practice or guest run can obtain a new Pirates Treasure Room reward.
export function openTreasure(raw,_claim){
 const p=normalizeProgress(raw);
 return {status:"invalid",progress:p,coinsAwarded:0,pinAwarded:false};
}
