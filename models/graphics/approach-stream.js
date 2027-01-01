// Only scenery shielded by the hotel and station may be staged here.
// The castle skyline, admission, player and collision layouts stay resident.
import {loadShopRoom,unloadShopRoom} from '../shops/room-runtime.js?v=staged2';

export function approachProfile(compact) {
 return Object.freeze({staged:!!compact,preloadZ:96,readyZ:64});
}

// A synchronous builder can register scene callbacks before it fails.
// Discard those registrations along with the stage's partial geometry.
function allocate(scene,entry){
 const observable=scene.onBeforeRenderObservable;
 const before=new Set(observable.observers);
 try{return loadShopRoom(scene,entry);}
 finally{
  entry.animators=observable.observers.filter(o=>!before.has(o));
  if(!entry.root)detach(scene,entry);
 }
}
function detach(scene,entry){
 for(const o of entry.animators)scene.onBeforeRenderObservable.remove(o);
 entry.animators=[];
}

export function createApproachStream(scene,profile){
 const pending=[];
 let retryAt=0,started=false,failed=false;
 function add(id,build){
  if(!profile.staged)return build();
  // Preserve availability for map and interaction setup before the first walk.
  const slot={id,build,root:null};
  pending.push(slot);
  return slot;
 }
 function advance(world,z,now,notify){
  if(!pending.length)return true;
  if(!started&&z>profile.preloadZ)return true;
  started=true;
  const job=pending[0];
  if(now>=retryAt){
   try{
    // Same synchronous ownership boundary as shop loading. A failed
    // builder releases only the resources allocated during this stage.
    const root=allocate(scene,job);
    if(Object.hasOwn(world,job.id))world[job.id]=root;
    pending.shift();failed=false;retryAt=0;
   }catch(err){
    if(!failed){notify?.('Main Street is still loading. Retrying…');console.warn('Park scenery retry',job.id,err);}
    failed=true;retryAt=now+3000;
   }
  }
  return !pending.length||z>profile.readyZ;
 }
 return {add,advance,blocks:z=>pending.length>0&&z<=profile.readyZ,staged:profile.staged,get ready(){return !pending.length;},get remaining(){return pending.length;},get failed(){return failed;}};
}

// Most arrival detail is screened by the hotel and station. The axial garden
// portrait is visible through their open arches even from Main Street.
// Preserve the actual authored geometry, not new art or a flat billboard, in
// a separate, small static allocation. Its material and geometry must be
// independent from the full garden's owned resources.
const gardenVistaNames=new Set(['floral-mickey-mound','fantasia-mickey-flowers','fantasia-stone-batch','fantasia-coping-batch']);
export function createGardenSightline(scene,source){
 const B=globalThis.BABYLON;
 const meshes=source.getChildMeshes().filter(m=>gardenVistaNames.has(m.name));
 if(meshes.length!==gardenVistaNames.size||new Set(meshes.map(m=>m.name)).size!==gardenVistaNames.size||
    meshes.some(m=>!m.geometry||!m.material||m.material.getActiveTextures?.().length))throw Error('Garden sightline source unavailable');
 const root=new B.TransformNode('fantasia-distant-sightline',scene);
 const materials=new Map();
 for(const m of meshes){
  let mat=materials.get(m.material);
  if(!mat){mat=m.material.clone('fantasia-vista-'+m.material.name);materials.set(m.material,mat);}
  const clone=m.clone('fantasia-vista-'+m.name,root,true);
  if(!clone)throw Error('Garden sightline clone unavailable');
  clone.makeGeometryUnique();clone.material=mat;clone.isPickable=false;
  if(clone.geometry===m.geometry)throw Error('Garden sightline geometry is not independent');
 }
 root.metadata={arrivalSightline:true,sourceMeshNames:meshes.map(m=>m.name)};
 return root;
}
// Never release shared materials, movement data, lights or players.
export function createArrivalStream(scene,profile){
 const entries=[];
 function add(id,factory){
  if(!profile.staged)return factory();
  const entry={id,root:null,build:factory,retry:0,vista:null};
  const root=allocate(scene,entry);entries.push(entry);return root;
 }
 function update(world,z,now){
  if(!profile.staged)return;
  if(z<=10){
   for(const entry of entries)if(entry.root&&now>=entry.retry){
    if(entry.id==='gardens'&&!entry.vista){
     // If the authored mesh contract changes or allocation fails, retain
     // the full garden. Do not trade visual quality for memory savings.
     const source=entry.root;
     const vista={root:null,build:()=>createGardenSightline(scene,source)};
     try{allocate(scene,vista);entry.vista=vista;}
     catch(error){entry.retry=now+3000;console.warn('Keeping full garden for visible station sightline',error);continue;}
    }
    detach(scene,entry);unloadShopRoom(scene,entry);
    if(entry.id==='advertising')world.advertising=true;
   }
  }else if(z>=27){
   for(const e of entries)if(!e.root&&now>=e.retry){
    try{
     const root=allocate(scene,e);
     if(e.vista){detach(scene,e.vista);unloadShopRoom(scene,e.vista);e.vista=null;}
     if(e.id==='advertising')world.advertising=root;
    }catch(error){
     e.retry=now+3000;console.warn('Retrying arrival scenery',e.id,error);
    }
    if(z<40)break;
   }
  }
 }
 return {add,update,get loaded(){return entries.every(e=>e.root);},get vista(){return entries.find(e=>e.id==='gardens')?.vista?.root??null;}};
}
