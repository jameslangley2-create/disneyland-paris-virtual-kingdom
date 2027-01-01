// The Boutique's merchant has no per-visit quest state. Keep only this
// one cast member's synchronous allocations in a separate room-resource
// scope, so low-memory iOS exits can dispose them without touching shared
// scene materials, other NPCs, player avatar, or account state.
import {loadShopRoom,unloadShopRoom} from '../shops/room-runtime.js?v=1';
import {sirMickeysAttendant} from './layout.js?v=outfit-knight-0049';
export function buildTrackedSirMickeysGuide(scene,build){
 let built=[];
 const owner={root:null,build:()=>{built=build();return built[0]?.root||null;}};
 try{
  loadShopRoom(scene,owner);
  if(built.length!==1||!built[0].sirMickeys)throw Error('Sir Mickey’s guide scope mismatch');
  built[0].sirMickeysResourceOwner=owner;
  return built;
 }catch(error){
  if(owner.root)unloadShopRoom(scene,owner);
  console.warn('Sir Mickey’s merchant unavailable',error);
  return [];
 }
}
export function releaseTrackedSirMickeysGuide(scene,guides,pending){
 // Only the exact tracked merchant is eligible. A separately initialized
 // or shared NPC must never be disposed via broad scene scanning.
 const index=guides.findIndex(g=>g.sirMickeys&&g.sirMickeysResourceOwner);
 if(index<0)return false;
 const guide=guides[index],owner=guide.sirMickeysResourceOwner;
 const managers=new Set();
 for(const m of guide.meshes||[]){if(m.actionManager){managers.add(m.actionManager);m.actionManager=null;}}
 for(const manager of managers)manager.dispose();
 delete guide.sirMickeysResourceOwner;
 unloadShopRoom(scene,owner);
 guides.splice(index,1);
 // Requeue exactly the static placement; opening the store builds the
 // uniformed merchant again on demand and preserves the player's inventory.
 if(!pending.some(g=>g.id===sirMickeysAttendant.id))pending.push(sirMickeysAttendant);
 return true;
}
