import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {arcadeLimits as A,arcadeMap,arcadeWalls,arcadePiers,arcadeCases,arcadePortals,arcadeCourtPanels,arcadeAt,arcadeBlocks,arcadeCameraRadius} from './arcade-layout.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const makeContext=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;this.ctx=makeContext();}getContext(){return this.ctx;}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const scene=new B.Scene(engine),{buildMainStreetArcades}=await import('./arcades.js');
const root=buildMainStreetArcades(scene);
assert(root.metadata.authored&&root.metadata.walkable&&root.metadata.bothArcades&&root.metadata.detailPass===2);
let total=0,vertices=0;
for(const a of arcadeMap){
 const node=scene.getTransformNodeByName(a.id);assert(node?.metadata?.authored&&node.metadata.walkable&&node.metadata.periodExhibits);
 assert.equal(node.name,a.id);assert.equal(node.metadata.detailPass,2);assert(node.metadata.courtMural&&node.metadata.courtMosaic);assert.equal(node.metadata.glazedExhibits,6);
 const meshes=node.getChildMeshes();
 if(a.id==='discovery-arcade'){
  assert.deepEqual(node.metadata.discoveryMarquees.map(m=>m.face),['town-square','central-plaza']);
  assert(node.metadata.discoveryMarquees[0].bulbs>80);assert.equal(node.metadata.discoveryMarquees[1].bulbs,0);
  for(const marquee of node.metadata.discoveryMarquees){const m=meshes.find(m=>m.material.name===marquee.key);assert(m&&m.material.diffuseTexture&&m.isPickable===false);m.computeWorldMatrix(true);assert(m.getBoundingInfo().boundingBox.minimumWorld.y>5.1);}
 }else assert.equal(node.metadata.discoveryMarquees.length,0);
 assert(meshes.length>=10&&meshes.length<=32,'reasonable batched draw-call count');
 for(const m of meshes){const p=m.getVerticesData(B.VertexBuffer.PositionKind);assert(p?.length&&Array.from(p).every(Number.isFinite),m.name);assert(Array.from(m.getIndices()).every(i=>i>=0&&i<m.getTotalVertices()),m.name);total+=m.getTotalIndices()/3;vertices+=m.getTotalVertices();}
 console.log(a.id,{meshes:meshes.length,triangles:node.metadata.triangles,verts:node.metadata.verts});
}
assert(total<190000,'both arcade triangle budget');
for(const b of [...arcadeWalls,...arcadePiers,...arcadeCases,...arcadePortals,...arcadeCourtPanels])assert(arcadeBlocks(b.x,b.z),b.id||'portal');
for(const a of arcadeMap){
 const s=Math.sign(a.x);
 assert.equal(arcadeAt(a.x,0).id,a.id);
 assert.equal(arcadeAt(a.x,A.zStart+.5),null);
 // The entire central strip (26.1..28.9 in absolute coordinates) and end
 // approaches must be walkable with no teleportation or doorway button.
 for(let z=A.zEnd-5;z<=A.zStart+10;z+=.125)for(let x=A.x-1.4;x<=A.x+1.4;x+=.25)assert(!arcadeBlocks(s*x,z),'clear central arcade path '+s+' '+x+' '+z);
 // Through the alley, from street-side to covered promenade, no hidden wall.
 for(let x=10.5;x<=A.x;x+=.125)for(let z=A.crossMin+.8;z<=A.crossMax-.8;z+=.25)assert(!arcadeBlocks(s*x,z),'crossing open '+s+' '+x+' '+z);
 assert(arcadeBlocks(s*A.inner,-9));assert(arcadeBlocks(s*A.inner,-29));
 for(const x of [s*24.6,a.x,s*30.4])for(const z of [-45,-36,-17,7])for(let alpha=0;alpha<2*Math.PI;alpha+=Math.PI/16){
  const r=arcadeCameraRadius(x,z,alpha,4.25);assert(r>=.45&&r<=4.25);
  const ex=x+r*Math.cos(alpha),ez=z+r*Math.sin(alpha),u=Math.abs(ex);
  if(ez<A.zEnd||ez>A.zStart||ez>A.crossMin&&ez<A.crossMax&&u<A.inner)continue;
  assert(u>=A.inner+.18-.01&&u<=A.outer-.18+.01,'camera contained '+u+' '+ez);
 }
}
console.log('PASS both real arcade modules + collision, two end portals and cross-street, camera', {triangles:total,vertices});
engine.dispose();
