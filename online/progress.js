import {normalizeLanyard} from "../models/pins/lanyard-selection.js?v=magic-authentic1";
// Account profile state is separate from guest localStorage. Only the
// authenticated RPC result may set account coins and owned inventory.
export function normalizeProfile(value,{validPin=()=>true,validClothing=()=>true}={}){
 if(!value||typeof value!=='object'||!Number.isInteger(value.coins)||value.coins<0||value.coins>100000000||!Number.isInteger(value.version)||value.version<0)return null;
 const strings=(a,valid=()=>true,max=256)=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&x.length<=80&&valid(x)))].slice(0,max):[];
 const pins=strings(value.pins,validPin),displayedPins=strings(value.displayedPins,x=>pins.includes(x),15);
 const favoritePins=strings(Object.hasOwn(value,"favoritePins")?value.favoritePins:displayedPins,x=>pins.includes(x),5);
 const ownedItems=strings(value.ownedItems,x=>validPin(x)||x.startsWith('wear:')&&validClothing(x.slice(5)));
 const tradeOfferPins=normalizeLanyard(value.tradeOfferPins,"offers",pins.filter(id=>ownedItems.includes(id)));
 const discoveries=strings(value.discoveries,x=>['castle','emporium'].includes(x),2);
 const meetGreetings=strings(value.meetGreetings,x=>['mickey','minnie','donald'].includes(x),3);
 const avatar=value.avatar&&typeof value.avatar==='object'&&!Array.isArray(value.avatar)?{...value.avatar}:null;
 return {avatar,coins:value.coins,pins,displayedPins,favoritePins,tradeOfferPins,activePin:displayedPins.includes(value.activePin)?value.activePin:null,
  ownedItems,discoveries,meetGreetings,version:value.version};
}
export function applyAccountEconomy(state,profile){
 if(!profile)return false;
 state.coins=profile.coins;state.pins=[...profile.pins];state.displayedPins=[...profile.displayedPins];state.favoritePins=[...profile.favoritePins];state.tradeOfferPins=[...(profile.tradeOfferPins||[])];state.activePin=profile.activePin;
 state.ownedItems=[...profile.ownedItems];state.discoveries=new Set(profile.discoveries);state.meetGreetings=new Set(profile.meetGreetings);
 state.inventoryItems=[];return true;
}
// A single serialized lane prevents locally simultaneous buys/saves racing the
// same account. A rejected action never leaves the lane permanently locked.
export function createOperationQueue(){
 let tail=Promise.resolve(),pending=0;
 return {get pending(){return pending;},run(task){
   pending++;const job=tail.then(task);tail=job.catch(()=>{});return job.finally(()=>{pending--;});
 }};
}
