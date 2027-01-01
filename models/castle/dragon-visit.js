export const DRAGON_INTERVAL=12*60*60*1000;
export const dragonPin=Object.freeze({id:'dragons-lair-pin',name:"Dragon's Lair",subtitle:'Sleeping Beauty Castle · La Tanière du Dragon',series:'Castle Discoveries',rarity:'Visit Reward',glyph:'🐉',shape:'shield',colors:['#d7b56a','#2f6b45','#1c3328'],tradeable:true,release:'Dragon Grotto'});
export const dragonArt='<path d="M18 62Q28 28 50 24Q74 30 82 58Q70 50 62 62Q54 46 46 64Q36 48 18 62Z" fill="#2f6b45" stroke="#e7c56a" stroke-width="3"/><circle cx="58" cy="40" r="4" fill="#f4e2a4"/><path d="M30 70H70L64 82H36Z" fill="#8d3b32" stroke="#e7c56a" stroke-width="2"/><text x="50" y="90" font-size="7" text-anchor="middle" font-family="Georgia" font-weight="bold" fill="#ffe7a8">LAIR</text>';
function grantPin(state,id){
 if(state.pins.includes(id))return false;
 state.pins.push(id);if(!state.ownedItems.includes(id))state.ownedItems.push(id);
 if(state.displayedPins.length<15){state.displayedPins.push(id);state.activePin??=id;}
 return true;
}
export function claimGuestDragonVisit(state,now=Date.now(),roll=Math.random){
 const last=Number.isFinite(state.dragonVisitAt)&&state.dragonVisitAt>0?state.dragonVisitAt:null;
 if(last!==null&&now<last+DRAGON_INTERVAL)return {status:'cooldown',nextAt:last+DRAGON_INTERVAL,coins:0,pinAwarded:false};
 const first=last===null;state.dragonVisitAt=now;
 const coins=first?100:50;state.coins+=coins;
 let pinAwarded=false;
 if(first)pinAwarded=grantPin(state,dragonPin.id);
 else if(!state.pins.includes(dragonPin.id)&&roll()<0.10)pinAwarded=grantPin(state,dragonPin.id);
 return {status:first?'first':'returned',nextAt:now+DRAGON_INTERVAL,coins,pinAwarded};
}
