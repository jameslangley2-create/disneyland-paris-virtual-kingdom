import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),B=globalThis.BABYLON=req(process.env.VKBABYLON||'babylonjs');
const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:20})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const {buildFantasylandCarousel}=await import('../models/fantasyland/carrousel.js');
const {fantasylandBounds,fantasylandCarousel,fantasylandBlocks,fantasylandBeds,fantasylandBenches,snowWhiteEntrance,snowWhiteReturn}=await import('../models/fantasyland/layout.js');
for(const compact of [false,true]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){},devicePixelRatio:1};
 const engine=new B.NullEngine();engine.getCaps().maxTextureSize=4096;engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);const scene=new B.Scene(engine);const camera=new B.FreeCamera('test',new B.Vector3(0,2,-104),scene);scene.activeCamera=camera;
 const parent=new B.TransformNode('court',scene);let reduced=false;const before=scene.onBeforeRenderObservable.observers.length,root=buildFantasylandCarousel(scene,parent,()=>reduced);const rotor=root.getChildTransformNodes().find(n=>n.name==='lancelot-turntable');
 assert.equal(root.parent,parent);assert.equal(root.position.x,0);assert.equal(root.position.z,fantasylandCarousel.z);assert.equal(root.metadata.solidRadius,4.65);assert.equal(root.metadata.horses,compact?8:16);
 let verts=0,tris=0,R=0;for(const m of root.getChildMeshes()){const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind),idx=m.getIndices();assert(p.every(Number.isFinite)&&n.every(Number.isFinite));assert(idx.every(i=>i>=0&&i<m.getTotalVertices()));for(let i=0;i<p.length;i+=3)R=Math.max(R,Math.hypot(p[i],p[i+2]));verts+=m.getTotalVertices();tris+=m.getTotalIndices()/3;}
 console.log('GEOMETRY',compact?'compact':'desktop',{meshes:root.getChildMeshes().length,verts,tris,maxRadius:R});assert(R<=4.72);assert(tris<(compact?120000:230000));assert(root.getChildMeshes().length<65);console.log(root.getChildMeshes().map(m=>[m.name,m.getTotalIndices()/3]).sort((a,b)=>b[1]-a[1]).slice(0,18));
 const old=rotor.rotation.y;engine.getDeltaTime=()=>16;scene.onBeforeRenderObservable.notifyObservers(scene);assert(rotor.rotation.y<old);reduced=true;const still=rotor.rotation.y;scene.onBeforeRenderObservable.notifyObservers(scene);assert.equal(rotor.rotation.y,still);
 root.dispose();await new Promise(r=>setTimeout(r,1));assert.equal(scene.onBeforeRenderObservable.observers.length,before);scene.dispose();engine.dispose();
}
assert.equal(fantasylandCarousel.r,4.65);
for(const [x,z] of [[0,-93.2],[0,-96.7],[0,-103.0],[snowWhiteEntrance.x,snowWhiteEntrance.z],[snowWhiteReturn.x,snowWhiteReturn.z],[-6,-116.5],[6,-116.5],[0,-122.0]])assert(!fantasylandBlocks(x,z),'walkable '+x+','+z);
assert(fantasylandBlocks(0,fantasylandCarousel.z));assert(fantasylandBlocks(0,-100.5));
console.log('PASS lifecycle, reduced motion, solid enlarged carousel and portal/return/sword routes');

const {piratesReturn,piratesPortalBlocks,nearPiratesPortal}=await import('../models/pirates-treasure/layout.js');
const {dockReturn,dockBlocks,nearDock}=await import('../models/jungle-cruise/dock-layout.js');
const {standPosition}=await import('../park-collision.js');
const {nearSnowWhiteEntrance,fantasylandCameraRadius}=await import('../models/fantasyland/layout.js');
const blocked=(x,z)=>fantasylandBlocks(x,z)||piratesPortalBlocks(x,z)||dockBlocks(x,z);
const queue=[[0,-92]],seen=new Set(['0,-92']);for(let i=0;i<queue.length;i++){const [x,z]=queue[i];for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const a=x+dx,b=z+dz,key=a+','+b;if(a< fantasylandBounds.minX||a>fantasylandBounds.maxX||b> fantasylandBounds.maxZ||b< fantasylandBounds.minZ||seen.has(key)||blocked(a,b))continue;seen.add(key);queue.push([a,b]);}}
for(const p of [piratesReturn,dockReturn]){assert(!blocked(p.x,p.z));assert(seen.has(Math.round(p.x*4)/4+','+Math.round(p.z*4)/4));}
assert(queue.some(([x,z])=>nearPiratesPortal(x,z)));assert(queue.some(([x,z])=>nearDock(x,z)));assert(queue.some(([x,z])=>nearSnowWhiteEntrance(x,z)));
for(const b of fantasylandBenches)for(const slot of b.slots){const p=standPosition(b,slot);assert(!blocked(p.x,p.z));assert(seen.has(Math.round(p.x*4)/4+','+Math.round(p.z*4)/4));}
assert(seen.has('0,-103'));assert(seen.has('6,-116.5'));assert(seen.has('-6,-116.5'));assert(fantasylandCameraRadius(0,-109.5,Math.PI*1.5,1.32,8)<3);
console.log('PASS actual portal predicates, return coordinates, both benches, sword and both sides of pavilion, camera avoids enlarged radius; flood fill nodes:',seen.size);
