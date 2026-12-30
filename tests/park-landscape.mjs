import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildLandscapeGround,buildLandscapeBelts,landscapeCameraRadius,frontLandscape,courtLandscape,eastLandscape} from '../models/park-landscape/landscape.js';
import {atBoundary} from '../perimeter.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {fantasylandBlocks} from '../models/fantasyland/layout.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),s=new B.Scene(e),ground=buildLandscapeGround(s);
 const base=s.meshes.length;let tri=0;
 for(const k of ['front','horizon','court']){
  const root=buildLandscapeBelts(s,k,{compact,village:true});assert(root.metadata.trees>10||k==='court');
  for(const m of root.getChildMeshes()){const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind);assert(p.every(Number.isFinite)&&n.every(Number.isFinite));assert(!m.isPickable);if(m.name.endsWith('-earth'))assert(n.filter((_,i)=>i%3===1).every(y=>y>=0),'outward-facing berm normals');assert(m.getIndices().every(i=>i>=0&&i<m.getTotalVertices()));}
  tri+=root.metadata.triangles;console.log(compact?'mobile':'desktop',root.metadata);root.dispose(false,true);assert.equal(s.meshes.length,base);
 }
 assert(tri<(compact?115000:165000),'mobile/desktop geometry budget '+tri);console.log('total triangles',tri);s.dispose();e.dispose();
}
for(const s of frontLandscape){for(let t=0;t<=1;t+=.125){const x=s.a[0]+(s.b[0]-s.a[0])*t,z=s.a[1]+(s.b[1]-s.a[1])*t;assert(atBoundary(x,z,true)||parkBoundaryBlocks(x,z,.34,true),JSON.stringify([x,z]));}}
for(const s of [...courtLandscape.filter(q=>!q.courtOnly),...eastLandscape])for(let t=0;t<=1;t+=.125){const x=s.a[0]+(s.b[0]-s.a[0])*t,z=s.a[1]+(s.b[1]-s.a[1])*t;assert(fantasylandBlocks(x,z),JSON.stringify([x,z]));}
assert(landscapeCameraRadius(-39,112,Math.PI,1.48,20)<10);
assert(landscapeCameraRadius(0,0,0,1.48,12)===12);
console.log('PASS terrain geometry, bounded rendering, collision envelopes and camera clearance');
