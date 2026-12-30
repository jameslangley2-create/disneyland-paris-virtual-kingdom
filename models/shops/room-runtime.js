// Shop assets are constructed synchronously in an existing park scene. Own
// only resources created by that construction so leaving a shop can release
// its GPU allocations without disposing shared park materials or avatars.
const keys=['meshes','transformNodes','lights','materials','multiMaterials','textures','geometries','skeletons','animationGroups','particleSystems'];
const alive=o=>!!o&&!(typeof o.isDisposed==='function'&&o.isDisposed())&&o.isDisposed!==true;
const snapshot=scene=>Object.fromEntries(keys.map(k=>[k,new Set(scene[k]||[])]));
function created(scene,before){return Object.fromEntries(keys.map(k=>[k,(scene[k]||[]).filter(o=>!before[k].has(o))]));}
function remove(scene,owned,root){
 // Remove casters and references before deleting mesh buffers. Only meshes
 // owned by this room are touched; avatars and outdoor models are preserved.
 const gone=new Set(owned.meshes);
 for(const l of scene.lights||[]){
  const generator=l.getShadowGenerator?.();
  for(const m of gone)generator?.removeShadowCaster?.(m,false);
  if(Array.isArray(l.includedOnlyMeshes))l.includedOnlyMeshes=l.includedOnlyMeshes.filter(m=>!gone.has(m));
  if(Array.isArray(l.excludedMeshes))l.excludedMeshes=l.excludedMeshes.filter(m=>!gone.has(m));
 }
 const dispose=(o,...args)=>{if(alive(o))try{o.dispose?.(...args);}catch(e){console.warn('Room resource cleanup',e);}};
 for(const l of owned.lights)dispose(l);
 dispose(root,false,false);
 for(const m of owned.meshes)dispose(m,false,false);
 for(const n of owned.transformNodes)dispose(n,false,false);
 for(const k of ['particleSystems','animationGroups','skeletons'])for(const o of owned[k])dispose(o);
 for(const m of [...owned.multiMaterials,...owned.materials])dispose(m,false,false);
 for(const t of owned.textures)dispose(t);
 // Mesh disposal releases attached geometry; explicitly dispose unreferenced
 // new-only geometry left by interrupted builders.
 for(const g of owned.geometries)if((g.meshes?.length??0)===0)dispose(g);
}
export function loadShopRoom(scene,room,afterBuild){
 if(room.root)return room.root;
 const before=snapshot(scene);let root;
 try{root=room.build();if(!root)throw Error('Shop room missing');afterBuild?.(root);
  room.shopResources=created(scene,before);room.root=root;return root;
 }catch(error){remove(scene,created(scene,before),root);room.root=null;room.shopResources=null;throw error;}
}
export function unloadShopRoom(scene,room){
 if(!room?.shopResources)return;
 const resources=room.shopResources,root=room.root;
 room.root=null;room.shopResources=null;remove(scene,resources,root);
}
// The normal camera and conversation cameras see the player, current room
// and matching cast members. Offscreen outdoor geometry skips render passes.
export function isolateShopMeshes(scene,room,player,guideMeshes=[]){
 const keep=new Set([...(room.root?.getChildMeshes?.()||[]),...(player.getChildMeshes?.()||[]),...guideMeshes,player]);
 const hidden=new Map();for(const mesh of scene.meshes||[])if(!keep.has(mesh)&&typeof mesh.layerMask==='number'&&mesh.layerMask!==0){hidden.set(mesh,mesh.layerMask);mesh.layerMask=0;}
 return ()=>{for(const [mesh,mask] of hidden)if(alive(mesh))mesh.layerMask=mask;hidden.clear();};
}
export function shopRenderScale(ratio,compact,requested='auto',inside=false){
 const dpr=Math.max(.5,Number(ratio)||1),wanted=requested==='auto'?Math.min(dpr,compact?1.5:2):dpr*Number(requested);
 const scale=Number.isFinite(wanted)?wanted:1;
 return inside?Math.min(scale,compact?1:1.5):scale;
}
