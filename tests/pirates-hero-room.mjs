// Deterministic real geometry, interaction and room-owned resource tests.
// All rewards remain account/server-owned and untouched by this fixture.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';
import {buildPiratesTreasureRoom} from '../models/pirates-treasure/room.js';
import {piratesRoom,piratesChests,piratesFloorRadius,piratesSpawn,piratesRoomBlocks,nearestPiratesChest} from '../models/pirates-treasure/layout.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const g={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>g:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const engine=new B.NullEngine();engine.getCaps().maxTextureSize=4096;const scene=new B.Scene(engine);scene.metadata={vkLowMemory:compact};
 const hemi=new B.HemisphericLight('sky-light',B.Vector3.Up(),scene),sun=new B.DirectionalLight('sun',new B.Vector3(-1,-1,-1),scene);hemi.intensity=.746;sun.intensity=1.06;
 const sky=B.MeshBuilder.CreateBox('park-sky',{size:1},scene),outside=new B.StandardMaterial('unrelated-park-material',scene),outsideTexture=B.RawTexture.CreateRGBATexture(new Uint8Array([255,255,255,255]),1,1,scene,false,false);outside.diffuseTexture=outsideTexture;sky.material=outside;const clear=scene.clearColor.clone();
 const count=()=>({meshes:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length,lights:scene.lights.length,geometries:scene.geometries.length,transforms:scene.transformNodes.length}),before=count();
 for(let cycle=0;cycle<2;cycle++){
  const hits=[];let exits=0;const room=buildPiratesTreasureRoom(scene,{onChest:id=>hits.push(id),onExit:()=>exits++});
  assert(!room.root.isEnabled());assert.equal(room.root.metadata.pirateHero,true);assert.equal(room.root.metadata.compact,compact);assert.equal(room.root.metadata.interactiveChests,5);assert(room.root.metadata.authoredCavern.continuousRings>=18);assert.equal(room.actors.length,5);
  assert.equal(hemi.intensity,.746);assert.equal(sun.intensity,1.06);assert(sun.isEnabled()&&sky.isEnabled());
  room.enable(true);assert(!sun.isEnabled()&&!sky.isEnabled());assert(hemi.intensity<.746);assert(room.lights.every(l=>l.isEnabled()));
  const owned=room.root.metadata,all=room.root.getChildMeshes(),selectable=all.filter(m=>m.isPickable),verts=all.reduce((n,m)=>n+m.getTotalVertices(),0),tris=all.reduce((n,m)=>n+m.getTotalIndices()/3,0);assert.equal(selectable.length,6);
  assert(verts<=(compact?114677:138000),'vertex budget '+verts);assert(tris<=(compact?135352:158000),'triangle budget '+tris);
  let minCave=Infinity,minShip=Infinity;
  for(const m of all){const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind),indices=m.getIndices();assert(p?.length>0&&p.every(Number.isFinite)&&n?.every(Number.isFinite),m.name);assert(indices.every(i=>i>=0&&i<m.getTotalVertices()),m.name);
   if(m.name.startsWith('pirates-hero-')||m.parent?.name==='pirate-galleon')for(let i=0;i<p.length;i+=3){const q=B.Vector3.TransformCoordinates(B.Vector3.FromArray(p,i),m.computeWorldMatrix(true));if(q.y<2.55){const r=Math.hypot(q.x-piratesRoom.x,q.z);if(m.name.startsWith('pirates-hero-'))minCave=Math.min(minCave,r);else minShip=Math.min(minShip,r);}}
  }
  assert(minCave>15.5,'cave scenery must remain outside floor '+minCave);assert(minShip>piratesFloorRadius-.1,'low ship geometry should remain outside floor '+minShip);
  for(const [i,a] of room.actors.entries()){
   const c=piratesChests[i];assert.equal(a.id,c.id);assert.equal(a.actor.position.x,c.x-piratesRoom.x);assert.equal(a.actor.position.z,c.z);assert.equal(a.actor.rotation.y,c.yaw);assert.equal(a.lid.position.y,1.04);assert.equal(a.lid.position.z,-.77);assert.equal(a.base.position.y,.56);assert.equal(a.hit.metadata.piratesChest,c.id);assert.equal(a.hit.visibility,0);
   assert(piratesRoomBlocks(c.x,c.z));assert.equal(nearestPiratesChest({x:c.x,y:0,z:c.z+2.6})?.id,c.id);
   a.hit.actionManager.processTrigger(B.ActionManager.OnPickTrigger,B.ActionEvent.CreateNew(a.hit));assert.equal(hits.at(-1),c.id);
   let calls=0;room.open(c.id,true,()=>calls++);assert.equal(calls,1);assert.equal(a.lid.rotation.x,-1.23);assert(a.lootRoot.isEnabled());assert(room.actors.filter(q=>q!==a).every(q=>!q.lootRoot.isEnabled()&&q.lid.rotation.x===0));
  }
  const exit=selectable.find(m=>m.name==='pirates-exit-trigger');exit.actionManager.processTrigger(B.ActionManager.OnPickTrigger,B.ActionEvent.CreateNew(exit));assert.equal(exits,1);
  const a=room.actors[2];
  for(const kind of ['normal','rare','ultra']){
   let completed=0,phases=[];room.open(a.id,false,()=>completed++,{kind,onPhase:p=>phases.push(p)});
   assert.equal(completed,0);assert(a.lid.rotation.x===0&&!a.lootRoot.isEnabled());assert(room.revealFX.active);
   for(let i=0;i<10;i++)room.update(.05);assert.equal(a.lid.rotation.x,0,'delay before opening');assert(room.revealFX.light.intensity>0,'gold seep before lid moves');assert.deepEqual(phases,['suspense']);
   for(let i=0;i<30;i++)room.update(.05);assert(a.lid.rotation.x<-.5&&a.lid.rotation.x>-1.23);assert(room.revealFX.sparks.some(p=>p.isVisible));assert(room.revealFX.coins.some(p=>p.isVisible));assert.deepEqual(phases,['suspense','opening']);assert.equal(completed,0);
   for(let i=0;i<10;i++)room.update(.05);assert.equal(a.lid.rotation.x,-1.23);assert.equal(phases.at(-1),'item');assert.equal(completed,0);assert(a.lootRoot.isEnabled());
   for(let i=0;i<50;i++)room.update(.05);assert.equal(completed,1);assert(a.lootRoot.isEnabled()&&a.lid.rotation.x<-1.22);assert(!room.revealFX.active&&!room.revealFX.light.isEnabled());assert(room.revealFX.sparks.every(p=>!p.isVisible)&&room.revealFX.coins.every(p=>!p.isVisible));assert.equal(room.completeReveal(),false);
  }
  let canceled=0;room.open(a.id,false,()=>canceled++,{kind:'rare'});room.update(.05);room.reset();assert.equal(canceled,1);assert(!room.revealFX.active&&!a.lootRoot.isEnabled());room.reset();assert.equal(canceled,1);
  let forced=0;room.open(a.id,false,()=>forced++,{kind:'ultra'});assert(room.completeReveal());assert.equal(forced,1);assert.equal(a.lid.rotation.x,-1.23);assert(!room.revealFX.active);
  room.enable(false);assert(!room.root.isEnabled()&&room.lights.every(l=>!l.isEnabled()));assert(room.actors.every(q=>q.lid.rotation.x===0&&!q.lootRoot.isEnabled()));assert.equal(hemi.intensity,.746);assert.equal(sun.intensity,1.06);assert(sun.isEnabled()&&sky.isEnabled());assert(scene.clearColor.equals(clear));
  room.enable(true);room.dispose();room.dispose();assert(room.root.isDisposed()&&all.every(m=>m.isDisposed()));assert(scene.clearColor.equals(clear)&&sun.isEnabled()&&sky.isEnabled());assert.equal(hemi.intensity,.746);assert.equal(sun.intensity,1.06);assert(scene.materials.includes(outside)&&!sky.isDisposed());assert.equal(outside.diffuseTexture,outsideTexture);assert.deepEqual(count(),before,'room resources retained after repeated release');
  console.log(compact?'compact':'desktop','cycle',cycle+1,JSON.stringify({verts,tris,meshes:all.length,minCave,minShip,owned}));
 }
 scene.dispose();engine.dispose();
}
console.log('PASS actual scene geometry budgets, five exact pick targets and pivots, reveal/reset, original lights and room disposal');
