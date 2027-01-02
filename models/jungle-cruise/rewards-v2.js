// Live ranked Photo Safari V2 coin policy. Score and pin/key progression are unchanged.
export const JUNGLE_V2_REWARD_TIERS=Object.freeze([
 Object.freeze({tier:"gold",score:26000,coins:100,legacyCoins:200}),
 Object.freeze({tier:"silver",score:18600,coins:75,legacyCoins:150}),
 Object.freeze({tier:"bronze",score:11200,coins:50,legacyCoins:100}),
 Object.freeze({tier:"complete",score:0,coins:0,legacyCoins:50})
]);
export function jungleV2RewardTier(score){return JUNGLE_V2_REWARD_TIERS.find(t=>score>=t.score)||JUNGLE_V2_REWARD_TIERS[3];}
export function validJungleV2RewardCoins(score,coins,version){
 const t=jungleV2RewardTier(score);
 const legacy=score>0?t.legacyCoins:0;
 return version===1?coins===legacy:version===2?coins===t.coins:version===undefined&&(coins===t.coins||coins===legacy);
}
export const jungleV2RewardCopy=rate=>rate===2?"Gold (26,000+): 100 · Silver (18,600+): 75 · Bronze (11,200+): 50 · Complete: 0 Park Coins. Practice earns no rewards.":"Gold (26,000+): 200 · Silver (18,600+): 150 · Bronze (11,200+): 100 · Complete (positive score): 50 Park Coins. Practice earns no rewards.";
