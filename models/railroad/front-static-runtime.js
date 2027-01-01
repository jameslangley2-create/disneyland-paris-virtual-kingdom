// The existing all-park scene mixes shared/stateful/asynchronous objects
// with several purely synchronous static factories. Track only those
// explicitly approved factories by exact creation ownership. This is not a
// heuristic disposal of arbitrary meshes or shared cached materials.
import {loadShopRoom,unloadShopRoom} from '../shops/room-runtime.js?v=castle-stream2';
export function createFrontStaticLifecycle(scene){
 const entries=new Map();let prepared=[];
 const resourceMetrics=room=>{const r=room.shopResources;if(!r)return null;let texBytes=0;const seen=new Set();for(const t of r.textures){const x=t.getInternalTexture?.()||t;if(seen.has(x))continue;seen.add(x);const s=t.getSize();texBytes+=s.width*s.height*4*(x.generateMipMaps?4/3:1);}
  return {meshes:r.meshes.length,vertices:r.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),geometries:r.geometries.length,materials:r.materials.length,textures:r.textures.length,textureMiB:texBytes/1048576};};
 function add(id,build,options={}){if(entries.has(id))throw Error('Duplicate owned front scope '+id);const room={root:null,build};const root=loadShopRoom(scene,room);entries.set(id,{id,room,options,metrics:resourceMetrics(room)});return root;}
 function remove(id){const e=entries.get(id);if(!e)return;unloadShopRoom(scene,e.room);entries.delete(id);}
 function needsRestore(){return [...entries.values()].some(e=>!e.room.root);}
 function suspend(){for(const e of entries.values())if(!e.options.onlyIfHidden)e.room.root?.setEnabled(false);}
 function releaseOwned(){
  // Called ONLY once the rear scene passed all build and graphics checks.
  // A failed rear transition never deletes the originating scenery.
  prepared=[];for(const {room,options} of entries.values()){
   if(options.onlyIfHidden){const meshes=room.root?.getChildMeshes?.()||[];
    // A changed authored facade may extend into the castle sightline.
    // Release only if the existing zone suspension already hid every mesh.
    if(!meshes.length||meshes.some(m=>m.isEnabled()))continue;
   }
   unloadShopRoom(scene,room);
  }
 }
 function rollbackPrepared(){for(const e of prepared)unloadShopRoom(scene,e.room);prepared=[];}
 async function prepareResume({paint=()=>Promise.resolve(),validate=()=>{},progress=()=>{}}={}){
  if(!needsRestore())return;
  const missing=[...entries.values()].filter(e=>!e.room.root);prepared=[];
  try{for(let i=0;i<missing.length;i++){const e=missing[i];validate();const root=loadShopRoom(scene,e.room);prepared.push(e);root.setEnabled(false);if(e.options.ready){await e.options.ready(root);validate();}progress({label:e.options.label||(e.id==='railway'?'Main Street Railroad':e.id==='arcades'?'Liberty and Discovery Arcades':'Town Square shops'),completed:i+1,total:missing.length});await paint();validate();}}
  catch(error){rollbackPrepared();throw error;}
 }
 function resume(onRestored=()=>{}){
  for(const e of entries.values())if(e.room.root){e.room.root.setEnabled(true);onRestored(e.id,e.room.root);}prepared=[];
 }
 return {add,remove,suspend,releaseOwned,needsRestore,prepareResume,rollbackPrepared,resume,get metrics(){return Object.fromEntries([...entries].map(([id,e])=>[id,{...e.metrics,loaded:!!e.room.root}]));}};
}
