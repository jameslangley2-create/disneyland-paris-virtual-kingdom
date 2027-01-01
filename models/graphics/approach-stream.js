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

// The hotel and the station screen these independent arrival decorations from
// the park. Never release shared materials, movement data, lights or players.
export function createArrivalStream(scene,profile){
 const entries=[];
 function add(id,factory){
  if(!profile.staged)return factory();
  const entry={id,root:null,build:factory,retry:0};
  const root=allocate(scene,entry);entries.push(entry);return root;
 }
 function update(world,z,now){
  if(!profile.staged)return;
  if(z<=10){
   for(const entry of entries)if(entry.root){
    detach(scene,entry);unloadShopRoom(scene,entry);
    if(entry.id==='advertising')world.advertising=true;
   }
  }else if(z>=27){
   for(const e of entries)if(!e.root&&now>=e.retry){
    try{
     const root=allocate(scene,e);
     if(e.id==='advertising')world.advertising=root;
    }catch(error){
     e.retry=now+3000;console.warn('Retrying arrival scenery',e.id,error);
    }
    if(z<40)break;
   }
  }
 }
 return {add,update,get loaded(){return entries.every(e=>e.root);}};
}
