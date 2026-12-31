// Mobile-only ownership of lazy park guides. Staff are static placements,
// not accounts; rebuilding them later preserves their role, wardrobe,
// dialogue and the player's quest/inventory state. Release distant guide
// assets at the castle seam before building the other land.
import {loadShopRoom,unloadShopRoom} from '../shops/room-runtime.js?v=staged2';
export function buildZoneTrackedGuide(scene,placement,build){
 let guides=[];
 const owner={root:null,build(){guides=build();if(guides.length!==1||guides[0].id!==placement.id)throw Error('Park guide resource scope mismatch');return guides[0].root;}};
 try{
  loadShopRoom(scene,owner);
  guides[0].zoneGuideResources={owner,placement};return guides;
 }catch(error){
  if(owner.root)unloadShopRoom(scene,owner);
  console.warn('Compact park guide unavailable',placement.id,error);return [];
 }
}
export function releaseZoneTrackedGuides(scene,guides,pending,eligible=()=>true){
 let count=0;
 for(let i=guides.length-1;i>=0;i--){
  const guide=guides[i],scope=guide.zoneGuideResources;
  // The separate Sir Mickey's merchant tracker owns its own lifetime.
  // Never dispose pre-existing/untracked scenery, players or shared assets.
  if(!scope||!eligible(guide))continue;
  const actions=new Set();
  for(const m of guide.meshes||[]){if(m.actionManager){actions.add(m.actionManager);m.actionManager=null;}}
  for(const a of actions)a.dispose();
  delete guide.zoneGuideResources;
  unloadShopRoom(scene,scope.owner);guides.splice(i,1);
  if(!pending.some(p=>p.id===scope.placement.id))pending.push(scope.placement);
  count++;
 }
 return count;
}
