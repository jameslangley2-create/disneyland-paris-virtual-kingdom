import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildGardens} from '../gardens.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
for(const mobile of [true,false]){
 globalThis.window={matchMedia:()=>({matches:mobile}),addEventListener(){},removeEventListener(){}};const engine=new B.NullEngine(),scene=new B.Scene(engine);
 const materials=['iron','brass','wood','stone'].map(n=>new B.StandardMaterial(n,scene));
 const shadows={addShadowCaster(){}};
 buildGardens(scene,shadows,...materials);
 const crowns=scene.meshes.filter(m=>m.name.startsWith('garden-crown-'));
 assert(crowns.length>=4);
 for(const m of crowns){
  const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind),colors=m.getVerticesData(B.VertexBuffer.ColorKind),i=m.getIndices();
  assert(p.every(Number.isFinite)&&n.every(Number.isFinite)&&colors.every(Number.isFinite));
  assert(i.every(v=>v>=0&&v<p.length/3));assert(m.getTotalVertices()<(mobile?4000:5500));assert(!m.isPickable);
 }
 console.log('PASS garden canopy',mobile?'mobile':'desktop',crowns.length,crowns.reduce((count,m)=>count+m.getTotalVertices(),0));
 scene.dispose();engine.dispose();
}
