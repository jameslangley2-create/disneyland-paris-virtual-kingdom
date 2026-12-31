import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildSnowWhiteExterior,queenPeekSample} from '../models/snow-white/exterior.js';
import {snowWhiteBuilding,snowWhiteEntrance,snowWhiteQueueRails,nearSnowWhiteEntrance,fantasylandBlocks} from '../models/fantasyland/layout.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};
const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:980}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const eng=new B.NullEngine({textureSize:2048}),scene=new B.Scene(eng),baseline={nodes:scene.transformNodes.length,meshes:scene.meshes.length,lights:scene.lights.length,materials:scene.materials.length,textures:scene.textures.length};
for(const compact of [true,false]){
 const root=buildSnowWhiteExterior(scene,null,null,{compact,lowMemory:compact});
 const m=root.metadata;assert.equal(m.practicalLighting,'baked-amber-arc-title');
 assert.equal(root.position.x,snowWhiteBuilding.frontX);assert.equal(root.position.z,snowWhiteBuilding.z);
 assert.equal(scene.lights.length,baseline.lights,'no extra dynamic lights');
 const title=scene.getMaterialByName('snow-paris-carved-title-mat');
 const mask=scene.getMaterialByName('snow-paris-carved-title-letter-mask-mat');
 assert(title.diffuseTexture&&mask.diffuseTexture);assert.equal(title.emissiveTexture,mask.diffuseTexture);
 assert(title.emissiveColor.r>.4);if(compact)assert.equal(mask.diffuseTexture.getSize().width,256);else assert(mask.diffuseTexture.getSize().width>=512&&mask.diffuseTexture.getSize().width<=1024,'NullEngine may cap desktop atlas to 512');
 assert.equal(mask.diffuseTexture.getSize().height,128);
 if(compact)for(const t of scene.textures){const s=t.getSize();assert(s.width<=256&&s.height<=256,t.name);}
 const titleMesh=scene.getMeshByName('snow-paris-carved-title-batch'),uv=titleMesh.getVerticesData(B.VertexBuffer.UVKind);
 assert(Math.min(...uv)<.01&&Math.max(...uv)>.99,'title uses the full unwrapped atlas');
 const vertices=m.vertices+m.queenMetrics.vertices;assert(vertices<(compact?140000:240000),vertices);
 for(const mesh of root.getChildMeshes()){const p=mesh.getVerticesData(B.VertexBuffer.PositionKind),i=mesh.getIndices();assert(p?.every(Number.isFinite));assert(i?.every(x=>x>=0&&x<mesh.getTotalVertices()));}
 for(const reduce of [false,true])for(const seconds of [0,7.99,8,9.4,15.19,15.2,41.99,42,49.20,87,126,133.2,166]){
  const expected=queenPeekSample(seconds,reduce),actual=m.queenPeek(seconds,true,reduce);assert.deepEqual(actual,expected);assert.equal(m.queenNode.isEnabled(),actual.visible);
  if(reduce)assert.equal(actual.turn,0);
 }
 assert.equal(m.queenPeek(10,false,false).visible,false);assert.equal(m.queenNode.isEnabled(),false);
 root.dispose();assert.equal(scene.meshes.length,baseline.meshes);assert.equal(scene.transformNodes.length,baseline.nodes);assert.equal(scene.materials.length,baseline.materials);assert.equal(scene.textures.length,baseline.textures);
 console.log('PASS '+(compact?'compact':'desktop')+' arc atlas, warm recess, timed Queen, zero lights, '+vertices+' vertices, exact disposal');
}
assert(nearSnowWhiteEntrance(snowWhiteEntrance.x,snowWhiteEntrance.z));assert(!fantasylandBlocks(snowWhiteEntrance.x,snowWhiteEntrance.z));
assert.equal(snowWhiteQueueRails.length,2);assert(fantasylandBlocks(snowWhiteBuilding.x,snowWhiteBuilding.z));
scene.dispose();eng.dispose();
