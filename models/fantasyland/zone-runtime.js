// Zone-specific scenery lifecycle. The castle remains a shared seam; rear
// scenery owns its geometry/textures and is genuinely released on return.
// Shared/stateful front scenery is suspended. Explicit synchronously-owned
// front static scopes may be released once the rear is proven complete.
import {loadShopRoom,loadStagedShopRoom,unloadShopRoom} from '../shops/room-runtime.js?v=staged2';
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
  pruneDisposed(){for(const m of hidden)if(!alive(m))hidden.delete(m);for(const r of roots)if(!alive(r))roots.delete(r);},
  get hiddenCount(){return [...hidden].filter(alive).length;}
 };
}
export function createFantasylandStreaming(scene,room,front,{before=()=>{},after=()=>{},failed=()=>{},paint=()=>Promise.resolve(),onSuspended=()=>{},onProgress=()=>{},onLoaded=()=>{},onUnloaded=()=>{},validate=()=>{},decide=desiredFantasylandZone,minimumMs=0,now=()=>performance.now(),delay=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 let busy=false,transition=null,generation=0,disposed=false,target=null;
 function unload(context={}){
  // Remove rear allocations before restoring front scenery. If one hook
  // fails, still release the other resources and leave the front usable.
  try{unloadShopRoom(scene,room);}finally{front.resume();onUnloaded(context);}
 }
 function update(z,indoors=false){
  if(disposed)return null;
  const wanted=decide(z,!!room.root,indoors);
  if(busy||wanted===!!room.root)return transition;
  return run(wanted,{});
 }
 function transitionTo(wanted,context={}){
  if(disposed)return Promise.resolve(false);
  wanted=!!wanted;
  if(busy)return target===wanted?transition:Promise.resolve(false);
  if(wanted===!!room.root)return Promise.resolve(true);
  return run(wanted,context);
 }
 function run(wanted,context){
  busy=true;target=wanted;const transferPaint=context.paint||paint;const started=now(),id=++generation,rebuilding=!wanted&&!!front.needsRestore?.();
  const guard=()=>{if(disposed||id!==generation){const e=Error('Land transition cancelled');e.name='AbortError';throw e;}if(wanted||rebuilding)validate(context);};
  // Start in a microtask so even a synchronously failing hook cannot leave
  // a stale transition or busy flag. Movement waits for the painted overlay.
  transition=Promise.resolve().then(async()=>{
   try{
    before(wanted,context);await transferPaint();guard();
    if(wanted){
     front.suspend();onSuspended(context);await transferPaint();guard();
     if(typeof room.buildStages==='function')await loadStagedShopRoom(scene,room,{paint:transferPaint,validate:guard,progress:info=>onProgress(info,context)});
     else loadShopRoom(scene,room);
     guard();onLoaded(room.root,context);
    }else{
     // Rebuild the explicitly released front scopes transactionally before
     // discarding the still-usable rear land. Failure leaves that land intact.
     if(rebuilding)await front.prepareResume({paint:transferPaint,validate:guard,progress:info=>onProgress(info,context)});
     guard();unload(context);
    }
    await transferPaint();guard();
    const min=typeof minimumMs==='function'?minimumMs(wanted,context):minimumMs,remaining=min-(now()-started);
    if(remaining>0)await delay(remaining);
    // A lost WebGL context during the minimum loading-screen delay must not
    // expose half-rebuilt scenery. Roll back to the safe shared castle seam.
    guard();
    // Do not release the origin until the destination is fully validated.
    if(wanted)try{front.releaseOwned?.();}catch(error){console.warn('Front static release deferred',error);}
    return true;
   }catch(error){
    if(id===generation&&!disposed){
     if(wanted)try{unload(context);}catch(cleanup){console.warn('Castle land rollback cleanup',cleanup);}
     else if(room.root)front.rollbackPrepared?.();
     failed(error,wanted,context);
    }return false;
   }finally{
    if(id===generation&&!disposed){busy=false;transition=null;target=null;after(wanted,!!room.root,context);}
   }
  });
  return transition;
 }
 return {update,transitionTo,get busy(){return busy;},get loaded(){return !!room.root;},get hiddenCount(){return front.hiddenCount;},dispose(){
  if(disposed)return;disposed=true;generation++;busy=false;transition=null;unload();
 }};
}
