import {loadShopRoom,unloadShopRoom} from '../shops/room-runtime.js?v=staged2';
import {buildConductor,buildStationRollingStock} from './station-architecture.js?v=station-immersion1';
// On compact devices keep the station itself and recognizable parked train
// silhouette at a distance. The detailed train/actual cast member are
// constructed only before a player reaches the platform. Each swap owns
// and truly disposes its allocations, even if the surrounding zone unloads.
export function createStationDetailController(scene,root,spec,{compact=false,deferDetails=compact,makeAvatar=null,onTalk=()=>{}}={}){
 const B=BABYLON,room={root:null,build:null};
 let mode=null,disposed=false,retryAt=-Infinity;
 const distance=(x,z)=>Math.hypot(Math.max(spec.platform.minX-x,x-spec.platform.maxX,0),Math.max(spec.platform.minZ-z,z-spec.platform.maxZ,0));
 function build(wanted){
  const R=new B.TransformNode(spec.id+'-station-detail-'+wanted,scene);
  const train=buildStationRollingStock(scene,R,spec,{compact,far:wanted==='far'});
  if(wanted==='near')buildConductor(scene,R,spec,{compact,makeAvatar,onTalk});
  R.parent=root;
  R.metadata={stationDetail:wanted,trainVertices:train.root.metadata.vertices,vertices:R.getChildMeshes().reduce((n,m)=>n+m.getTotalVertices(),0)};
  return R;
 }
 // Transactionally build a new scope before retiring the previous one.
 // An allocation failure never removes the existing visible train.
 function swap(wanted){
  if(disposed)return false;if(mode===wanted&&room.root)return true;
  const next={root:null,build:()=>build(wanted)};
  try{loadShopRoom(scene,next);}catch(error){retryAt=performance.now()+2500;console.warn('Railroad station detail deferred',spec.id,error);return false;}
  unloadShopRoom(scene,room);room.root=next.root;room.shopResources=next.shopResources;mode=wanted;
  return true;
 }
 function ensureNear(){return swap('near');}
 function update(position){
  if(disposed||!deferDetails||!position)return;
  const d=distance(position.x,position.z);
  // Hysteresis prevents rapid reallocation while walking or orbiting
  // the outer promenade. Near model loads before reaching staircase.
  if(mode==='far'&&d<22&&performance.now()>=retryAt)ensureNear();
  else if(mode==='near'&&d>32&&performance.now()>=retryAt)swap('far');
 }
 function dispose(){if(disposed)return;disposed=true;unloadShopRoom(scene,room);mode=null;}
 if(!swap(deferDetails?'far':'near'))throw Error('Railroad parked train unavailable');
 root.onDisposeObservable.addOnce(dispose);
 return {update,ensureNear,dispose,get ready(){return mode==='near'},get mode(){return mode},get root(){return room.root},get vertices(){return room.root?.metadata.vertices??0}};
}
