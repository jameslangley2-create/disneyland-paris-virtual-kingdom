// Canonical client-side description of the ordinary treasure reward pool.
// The backend enforces the same explicit list, current pin-catalogue stock,
// server-owned inventory and daily ledger. This module never rolls rewards.
export const PIRATE_TREASURE_PIN_IDS=Object.freeze([
 "vmk-aladdin-pin","vmk-alice-wonderland-pin","vmk-autopia-pin","vmk-cinderella-pin","vmk-disney-mgm-studio-pin","vmk-animal-kingdom-pin","vmk-california-adventure-pin","vmk-dumbo-pin","vmk-epcot-pin","vmk-fantasyland-castle-pin","vmk-hong-kong-fantasyland-pin","vmk-hong-kong-main-street-pin","main-street-usa-pin","disney-co-toy-pin","candy-palace-pin","caseys-hotdog-pin","storybook-store-pin","castle-pin","cafe-pin","gifts-pin","bakery-pin"
]);
// Reward-only short film collection; not sold in shops or granted by the hunt.
export const PIRATE_TREASURE_SHORT_FILM_IDS=Object.freeze([
 "hm-2019-barn-dance-pin","hm-2019-plane-crazy-pin","hm-2019-skeleton-dance-pin","hm-2019-steamboat-willie-chaser-pin","hm-2019-two-gun-mickey-pin"
]);
export const TREASURE_DAILY_SOURCES=Object.freeze(["fireworks","safari","snow-white","small-world"]);
export const PIRATE_TREASURE_HAT_ID="pirate-treasure-hat";
export const PIRATE_TREASURE_HAT_STYLE="pirate tricorn";
export const PIRATE_TREASURE_ODDS=Object.freeze({normal:80,rare:18,ultra:2});
export const PIRATE_TREASURE_CHESTS=5;
export const PIRATE_TREASURE_DAILY_OPEN_LIMIT=2;
// Old completed Blank Pin rewards remain readable but can never enter new loot.
const historicalRewardIds=new Set([...PIRATE_TREASURE_PIN_IDS,...PIRATE_TREASURE_SHORT_FILM_IDS,"vmk-blank-pin"]);
export function validPiratesChest(n){return Number.isInteger(n)&&n>=1&&n<=PIRATE_TREASURE_CHESTS;}
export function normalizePiratesTreasureOpening(value){
 if(value===null)return null;
 if(!value||!validPiratesChest(value.chestNumber)||!["normal","rare","ultra"].includes(value.kind)||!Number.isInteger(value.coins))throw Error("invalid_pirate_opening");
 const {kind,coins,pinId,wearId,chestNumber}=value;
 if(kind==="normal"&&(coins!==100||pinId!==null||wearId!==null)||kind==="rare"&&(coins!==250||pinId!==null&&!historicalRewardIds.has(pinId)||wearId!==null)||kind==="ultra"&&(coins!==0||pinId!==null||wearId!==PIRATE_TREASURE_HAT_ID))throw Error("invalid_pirate_reward");
 return {kind,coins,pinId,wearId,chestNumber};
}
export function normalizePiratesTreasureProgress(value){
 if(!value||!Number.isSafeInteger(value.keys)||value.keys<0||typeof value.openedToday!=="boolean"||typeof value.available!=="boolean"||typeof value.day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value.day)||typeof value.nextAt!=="string"||!Number.isFinite(Date.parse(value.nextAt)))throw Error("invalid_pirate_progress");
 const opening=normalizePiratesTreasureOpening(value.opening);
 const result={keys:value.keys,openedToday:value.openedToday,available:value.available,day:value.day,nextAt:value.nextAt,opening};
 if(["openings","dailyOpenLimit","dailyOpeningsUsed","dailyOpeningsRemaining","availableOpenings"].some(k=>value[k]!==undefined)){
  if(value.dailyOpenLimit!==PIRATE_TREASURE_DAILY_OPEN_LIMIT||!Array.isArray(value.openings)||value.openings.length>PIRATE_TREASURE_DAILY_OPEN_LIMIT)throw Error("invalid_pirate_state");
  const openings=value.openings.map(normalizePiratesTreasureOpening),used=openings.length,left=PIRATE_TREASURE_DAILY_OPEN_LIMIT-used,available=Math.min(value.keys,left);
  if(openings.some(r=>!r)||new Set(openings.map(r=>r.chestNumber)).size!==used||value.dailyOpeningsUsed!==used||
   value.dailyOpeningsRemaining!==left||value.availableOpenings!==available||value.openedToday!==(used>0)||value.available!==(available>0)||
   JSON.stringify(opening)!==JSON.stringify(openings.at(-1)??null))throw Error("invalid_pirate_state");
  Object.assign(result,{openings,dailyOpenLimit:PIRATE_TREASURE_DAILY_OPEN_LIMIT,dailyOpeningsUsed:used,dailyOpeningsRemaining:left,availableOpenings:available});
 }else if(value.openedToday!==!!opening||value.available!==(!value.openedToday&&value.keys>0))throw Error("invalid_pirate_state");
 if(value.bonusKeys!==undefined||value.fireworksKeys!==undefined){
  if(![value.bonusKeys,value.fireworksKeys].every(n=>Number.isSafeInteger(n)&&n>=0)||value.bonusKeys+value.fireworksKeys!==value.keys)throw Error("invalid_key_balance");
  Object.assign(result,{bonusKeys:value.bonusKeys,fireworksKeys:value.fireworksKeys});
 }
 if(value.earnedToday!==undefined){
   const earnedToday=value.earnedToday;
   if(!earnedToday||typeof earnedToday!=="object"||Array.isArray(earnedToday)||!TREASURE_DAILY_SOURCES.every(k=>typeof earnedToday[k]==="boolean")||Object.keys(earnedToday).length!==4||
     value.dailyEarnLimit!==4||value.dailyEarnedCount!==TREASURE_DAILY_SOURCES.filter(k=>earnedToday[k]).length)throw Error("invalid_daily_key_sources");
   Object.assign(result,{earnedToday:Object.fromEntries(TREASURE_DAILY_SOURCES.map(k=>[k,earnedToday[k]])),dailyEarnedCount:value.dailyEarnedCount,dailyEarnLimit:4});
 }
 return result;
}
