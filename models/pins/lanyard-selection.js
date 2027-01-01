// Separate visual favourites and explicit trade offers. The full owned
// collection stays in the private Pinbook; old displayedPins are not offers.
import {pinById} from './catalogue.js?v=outfit-knight-0049';
import {isRetiredPin} from './buyable-collection.js?v=pin-retirement1';
export const LANYARD_LIMITS=Object.freeze({favorites:5,offers:15});
export const wearablePin=id=>typeof id==='string'&&!!pinById(id)&&!isRetiredPin(id);
export const tradeOfferPin=id=>wearablePin(id)&&pinById(id).tradeable===true;
const valid=(kind,id)=>kind==='offers'?tradeOfferPin(id):kind==='favorites'&&wearablePin(id);
export function normalizeLanyard(ids,kind,owned=null){
 const cap=LANYARD_LIMITS[kind];if(!cap)return [];
 const inventory=owned===null?null:new Set(Array.isArray(owned)?owned:[]);
 return [...new Set((Array.isArray(ids)?ids:[]).filter(id=>valid(kind,id)&&(inventory===null||inventory.has(id))))].slice(0,cap);
}
export function eligibleLanyardPins(owned,kind){
 return [...new Set(Array.isArray(owned)?owned:[])].filter(id=>valid(kind,id));
}
// Slots are contiguous. Tapping an occupied pin in another slot swaps it;
// tapping a new pin replaces the chosen entry or appends at the first empty.
export function selectLanyardSlot(current,kind,index,id,owned){
 const before=normalizeLanyard(current,kind,owned),next=before.slice(),cap=LANYARD_LIMITS[kind];
 if(!Number.isInteger(index)||index<0||index>=cap||index>next.length)return null;
 if(id===null){if(index>=next.length)return next;next.splice(index,1);return next;}
 if(!eligibleLanyardPins(owned,kind).includes(id))return null;
 const found=next.indexOf(id);
 if(found===index)return next;
 if(found>=0){
  if(index===next.length){next.splice(found,1);next.push(id);}
  else [next[index],next[found]]=[next[found],next[index]];
 }else if(index===next.length)next.push(id);
 else next[index]=id;
 return next;
}
