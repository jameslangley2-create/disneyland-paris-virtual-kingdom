// All Photo Safari payout numbers live here. Coin awards are multiples of 50.
// This demo shows the payout and does not write the live Park Coin wallet.
export const REWARD_CONFIG=Object.freeze({
 currencyName:"Park Coins",
 startFuel:90,
 startFilm:10,
 fuelPickup:22,
 filmPickup:5,
 driftDrain:0.34,
 reverseDrain:0.48,
 accelDrain:1.22,
 rockHitFuel:8,
 medals:{
  finish:{id:"finish",name:"Finish",minScore:0,coins:50},
  bronze:{id:"bronze",name:"Bronze",minScore:4200,coins:100},
  silver:{id:"silver",name:"Silver",minScore:8200,coins:150},
  gold:{id:"gold",name:"Gold",minScore:12800,coins:200}
 }
});

export const STORAGE_KEY="vk-jungle-photo-safari-demo";

export function medalForScore(score,config=REWARD_CONFIG){
 const medals=config.medals;
 if(score>=medals.gold.minScore)return medals.gold;
 if(score>=medals.silver.minScore)return medals.silver;
 if(score>=medals.bronze.minScore)return medals.bronze;
 return medals.finish;
}

export function scoreShot({species,phase,center,value}){
 const timing=Math.max(0,Math.min(1,phase));
 const aim=Math.max(0,Math.min(1,center));
 const quality=timing*.64+aim*.36;
 const points=Math.round(value*(.22+.78*quality));
 return {quality,points,timing,center:aim};
}

export function readDemoSave(storage=globalThis.localStorage){
 try{
  const raw=storage?.getItem(STORAGE_KEY);
  const data=raw?JSON.parse(raw):{};
  return {
   best:Number.isFinite(data.best)?Math.max(0,data.best|0):0,
   cruises:Number.isFinite(data.cruises)?Math.max(0,data.cruises|0):0
  };
 }catch{
  return {best:0,cruises:0};
 }
}

export function writeDemoSave(save,storage=globalThis.localStorage){
 try{storage?.setItem(STORAGE_KEY,JSON.stringify(save));return true;}catch{return false;}
}
