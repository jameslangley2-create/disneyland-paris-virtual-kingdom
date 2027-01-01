// Guest-only reward helper. Online profiles get these same rewards from the
// private server transaction; never apply this helper to an account wallet.
export const characters=Object.freeze([["mickey","Mickey Mouse"],["minnie","Minnie Mouse"],["donald","Donald Duck"]]);
export const characterMasterPinId="character-master-pin";
export const characterMasterWearId="wear:stitch-ears";
export function characterMasterComplete(state){
 const ids=state.meetGreetings instanceof Set?state.meetGreetings:new Set(Array.isArray(state.meetGreetings)?state.meetGreetings:[]);
 return characters.every(([id])=>ids.has(id));
}
export function grantCharacterMaster(state){
 if(!characterMasterComplete(state))return false;
 let changed=false;
 if(!state.ownedItems.includes(characterMasterWearId)){state.ownedItems.push(characterMasterWearId);changed=true;}
 if(!state.pins.includes(characterMasterPinId)){
  state.pins.push(characterMasterPinId);
  if(state.displayedPins.length<15){
   state.displayedPins.push(characterMasterPinId);
   if(!state.activePin)state.activePin=characterMasterPinId;
  }
  changed=true;
 }
 if(!state.ownedItems.includes(characterMasterPinId)){state.ownedItems.push(characterMasterPinId);changed=true;}
 return changed;
}
export function characterMasterJournal(state){
 const complete=characterMasterComplete(state);
 const earned=state.pins.includes(characterMasterPinId)&&state.ownedItems.includes(characterMasterWearId);
 const count=characters.filter(([id])=>state.meetGreetings.has(id)).length;
 return '<div class="quest-journal-card"><span class="quest-journal-kicker">CHARACTER QUEST · DISNEYLAND PARK</span><h3>Character Master</h3><p>Greet Mickey, Minnie and Donald once each at their meet-and-greets.</p><div class="quest-journal-progress"><span style="width:'+count/3*100+'%"></span></div><strong>'+count+' / 3 greetings</strong><ul>'+characters.map(([id,name])=>'<li class="'+(state.meetGreetings.has(id)?'complete':'')+'">Meet '+name+'</li>').join('')+'</ul><p class="empty-note">Reward · Stitch ears + Character Master pin · '+(earned?'Unlocked! Find your ears in Character and the pin in your collection.':complete?'Completing rewards…':'Locked until all three greetings.')+'</p></div>';
}
