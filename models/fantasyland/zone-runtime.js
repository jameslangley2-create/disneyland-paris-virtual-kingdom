// Zone-specific scenery lifecycle. The castle remains a shared seam; rear
// scenery owns its geometry/textures and is genuinely released on return.
// Front scenery is temporarily disabled (not destroyed) so shops, guides
// and saved interactions retain their exact state.
import {loadShopRoom,unloadShopRoom} from '../shops/room-runtime.js?v=1';
export const zoneSeam=Object.freeze({enterZ:-88.2,leaveZ:-85.4});
const alive=o=>!!o&&!(typeof o.isDisposed==='function'&&o.isDisposed())&&o.isDisposed!==true;
export function desiredFantasylandZone(z,loaded,indoors=false){
 if(indoors||!Number.isFinite(z))return loaded;
 return loaded?z<zoneSeam.leaveZ:z<=zoneSeam.enterZ;
}
export function captureFrontScenery(scene,player,sharedRoots=[]){
 const playerMeshes=new Set(player?.getChildMeshes?.()||[]);const roots=new Set();
 for(const m of scene.meshes){if(!playerMeshes.has(m)){let p=m;while(p.parent)p=p.parent;roots.add(p);}}
 const shared=new Set(sharedRoots.filter(Boolean));
 let hidden=new Set();
 function eligible(m){
  if(!alive(m)||playerMeshes.has(m)||m.infiniteDistance||m.name==='player'||m.name.includes('sky')||m.name.includes('Sky'))return false;
  let p=m;while(p.parent)p=p.parent;if(!roots.has(p)||p===player||shared.has(p))return false;
  if(!m.isEnabled?.())return false;
  m.computeWorldMatrix?.(true);const bb=m.getBoundingInfo?.().boundingBox;
  // The plaza/castle immediately in front of the seam remains renderable.
  return !!bb&&bb.minimumWorld.z>=-49.6&&bb.maximumWorld.z<=160&&bb.minimumWorld.x>=-225&&bb.maximumWorld.x<=225;
 }
 return {
  suspend(){for(const m of scene.meshes)if(eligible(m)){m.setEnabled(false);hidden.add(m);}return hidden.size;},
  resume(){for(const m of hidden)if(alive(m))m.setEnabled(true);hidden.clear();},
  get hiddenCount(){return hidden.size;}
 };
}
export function createFantasylandStreaming(scene,room,front,{before=()=>{},after=()=>{},failed=()=>{},paint=()=>Promise.resolve(),onLoaded=()=>{},onUnloaded=()=>{},decide=desiredFantasylandZone,minimumMs=0,now=()=>performance.now(),delay=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 let busy=false,transition=null;
 function update(z,indoors=false){
  const wanted=decide(z,!!room.root,indoors);
  if(busy||wanted===!!room.root)return transition;
  busy=true;const started=now();before(wanted);
  transition=(async()=>{
   try{
    // The loading overlay must be painted before CPU-heavy mesh generation.
    await paint();
    if(wanted){front.suspend();await paint();loadShopRoom(scene,room);onLoaded(room.root);}
    else{unloadShopRoom(scene,room);front.resume();onUnloaded();}
    await paint();
   }catch(error){
    if(wanted){unloadShopRoom(scene,room);front.resume();onUnloaded();}
    failed(error,wanted);
   }finally{
    const elapsed=now()-started,min=typeof minimumMs==='function'?minimumMs(wanted):minimumMs;
    if(min>elapsed)await delay(min-elapsed);
    busy=false;transition=null;after(wanted,!!room.root);
   }
  })();
  return transition;
 }
 return {update,get busy(){return busy;},get loaded(){return !!room.root;},get hiddenCount(){return front.hiddenCount;},dispose(){unloadShopRoom(scene,room);front.resume();onUnloaded();}};
}
