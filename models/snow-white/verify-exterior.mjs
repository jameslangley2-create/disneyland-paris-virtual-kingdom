import assert from 'node:assert/strict';
import {createRequire} from 'node:module';import {resolve} from 'node:path';
import {snowWhiteBuilding,snowWhiteEntrance,snowWhiteReturn,nearSnowWhiteEntrance,fantasylandBlocks,snowWhiteQueueRails} from '../fantasyland/layout.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(resolve(process.env.BABYLON_LOCAL_JS));
const makeContext=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:s=>({width:String(s).length*16})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;this.ctx=makeContext()}getContext(){return this.ctx}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const {buildSnowWhiteExterior,queenPeekSample,snowWhiteExteriorProfile}=await import('./exterior.js');
assert.deepEqual(snowWhiteExteriorProfile({compact:true}),{compact:true,lowMemory:true});
assert.deepEqual(snowWhiteExteriorProfile({compact:false,lowMemory:true}),{compact:true,lowMemory:true});
assert.deepEqual(snowWhiteExteriorProfile({compact:false,lowMemory:false}),{compact:false,lowMemory:false});
const savedNav=Object.getOwnPropertyDescriptor(globalThis,'navigator');
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{userAgent:'iPhone',platform:'iPhone',maxTouchPoints:5}});
assert.deepEqual(snowWhiteExteriorProfile(),{compact:true,lowMemory:true});
Object.defineProperty(globalThis,'navigator',savedNav);
for(const compact of [false,true]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const scene=new B.Scene(engine);let near=true,reduce=false;const parent=new B.TransformNode('Fantasyland',scene);
 const before=scene.onBeforeRenderObservable.observers.length,matBefore=scene.materials.length,texBefore=scene.textures.length;
 let casts=0;
 const root=buildSnowWhiteExterior(scene,parent,{addShadowCaster(){casts++;}},{nearby:()=>near,reduced:()=>reduce}),m=root.metadata;
 const texSizes=scene.textures.map(t=>t.getSize());
 assert(m.compact===compact&&m.lowMemory===compact);
 if(compact){assert(casts===0);assert(texSizes.every(t=>t.width<=256&&t.height<=256));assert(m.queenMetrics.triangles<1000);}
 else assert(casts>0);
 assert(root.parent===parent&&m.parisSnowWhite&&m.queenWindow&&!m.queenNode.isEnabled());
 assert(scene.onBeforeRenderObservable.observers.length===before+1);
 let triangles=0,lo=Infinity,hi=-Infinity,mx=-Infinity,front=Infinity,frontLow=Infinity,zlo=Infinity,zhi=-Infinity;
 for(const mesh of root.getChildMeshes()){
  mesh.computeWorldMatrix(true);const p=mesh.getVerticesData(B.VertexBuffer.PositionKind),n=mesh.getVerticesData(B.VertexBuffer.NormalKind),idx=mesh.getIndices();assert(p?.every(Number.isFinite)&&n?.every(Number.isFinite));assert(idx.every(i=>i>=0&&i<mesh.getTotalVertices()));assert(!mesh.isPickable);
  triangles+=idx.length/3;const M=mesh.getWorldMatrix();
  for(let i=0;i<p.length;i+=3){const v=B.Vector3.TransformCoordinates(new B.Vector3(p[i],p[i+1],p[i+2]),M);front=Math.min(front,v.x);if(v.y<2.15)frontLow=Math.min(frontLow,v.x);mx=Math.max(mx,v.x);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);zlo=Math.min(zlo,v.z);zhi=Math.max(zhi,v.z);}
 }
 assert(frontLow>=snowWhiteBuilding.frontX-.35, 'ground-level geometry within original body-margin collision '+frontLow);
 assert(mx<=snowWhiteBuilding.x+snowWhiteBuilding.halfW+.13&&zlo>=snowWhiteBuilding.z-snowWhiteBuilding.halfD-.16&&zhi<=snowWhiteBuilding.z+snowWhiteBuilding.halfD+.16,'building footprint '+[mx,zlo,zhi]);
 assert(hi>15&&hi<17);assert(triangles<(compact?48000:73000),'budget '+triangles);
 assert(!queenPeekSample(0).visible&&!queenPeekSample(7.99).visible&&queenPeekSample(8.1).visible&&queenPeekSample(11.5).visible&&!queenPeekSample(15.31).visible&&queenPeekSample(43).visible&&!queenPeekSample(70).visible);
 assert(m.queenPeek(11.5,true,false).visible&&m.queenNode.isEnabled());m.queenPeek(15.5,true,false);assert(!m.queenNode.isEnabled());m.queenPeek(43,true,true);assert(m.queenNode.isEnabled()&&m.queenNode.rotation.y===0);m.queenPeek(43,false,false);assert(!m.queenNode.isEnabled());
 // Drive real scene observer with deterministic 100ms frames; prove the
 // actual timed cameo appears/recedes and never runs while visitors are away.
 engine.getDeltaTime=()=>100;near=true;reduce=false;m.queenPeek(0,true,false);
 for(let i=0;i<82;i++)scene.onBeforeRenderObservable.notifyObservers(scene);
 assert(m.queenNode.isEnabled(),'automatic first cameo after eight nearby seconds');
 for(let i=0;i<75;i++)scene.onBeforeRenderObservable.notifyObservers(scene);
 assert(!m.queenNode.isEnabled(),'automatic retreat after cameo duration');
 near=false;for(let i=0;i<180;i++)scene.onBeforeRenderObservable.notifyObservers(scene);
 assert(!m.queenNode.isEnabled(),'no cameo away from facade');
 near=true;reduce=true;for(let i=0;i<82;i++)scene.onBeforeRenderObservable.notifyObservers(scene);
 assert(m.queenNode.isEnabled()&&m.queenNode.rotation.y===0,'near arrival restarts static reduced-motion cameo');
 for(const p of [snowWhiteEntrance,snowWhiteReturn])assert(!fantasylandBlocks(p.x,p.z));assert(nearSnowWhiteEntrance(snowWhiteEntrance.x,snowWhiteEntrance.z));
 for(let x=11.5;x<=15.2;x+=.1)assert(!fantasylandBlocks(x,snowWhiteEntrance.z),'queue central aisle');
 for(const r of snowWhiteQueueRails)assert(fantasylandBlocks(r.x,r.z),'existing queue collision');
 console.log('PASS',compact?'mobile':'desktop',{triangles,archTriangles:m.triangles,queen:m.queenMetrics.triangles,meshCount:root.getChildMeshes().length,textures:scene.textures.length,texSizes,casts,frontLow,front,mx,zlo,zhi,hi});
 root.dispose();await new Promise(r=>setTimeout(r,1));assert(scene.onBeforeRenderObservable.observers.length===before,'observer released on land unload');assert(scene.materials.length===matBefore&&scene.textures.length===texBefore,'all owned materials and textures released on unload');scene.dispose();
}
delete globalThis.window;engine.dispose();
