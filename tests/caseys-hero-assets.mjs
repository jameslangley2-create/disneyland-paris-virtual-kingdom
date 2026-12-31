// Exact Blender GLBs and real Babylon NullEngine installation, then original
// facade/terrace behavior. No GPU/browser dependency or live accounts.
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
import {decodeBespokeGLB} from '../models/bespoke/assets.js';
import {buildMainStreetFacades} from '../models/main-street/facades.js';
import {buildCaseysTerrace} from '../models/caseys/terrace.js';import {terracePosts,terraceSeats,terraceTables,terraceBounds,caseysStatuePlacement} from '../models/caseys/terrace-layout.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const grad={addColorStop(){}};const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};globalThis.window={matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
globalThis.fetch=async(url)=>{const p=fileURLToPath(url);assert(p.startsWith(root));const b=fs.readFileSync(p);return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};};
const files=['caseys-hero-facade','caseys-hero-canopy'];const assetSummary=[];
for(const [i,name] of files.entries()){
 const b=fs.readFileSync(path.join(root,'models/bespoke/caseys/'+name+'.glb')),parts=decodeBespokeGLB(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));let triangles=0,vertices=0;const bounds={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
 for(const p of parts){
  // Most roof material normals belong to exterior tiles; only the thin
  // solid deck undersides and cap boxes should face down. This caught the
  // exporter choosing arbitrary normals on disconnected roof sheets.
  if(/^casey-(slate|shingle)[0-2]$/.test(p.key)){let up=0,down=0;for(let k=1;k<p.normals.length;k+=3){if(p.normals[k]>.01)up++;if(p.normals[k]<-.01)down++;}assert(up>0&&up/(up+down)>.91,'inverted daylight roof tile normals '+p.key);}
  triangles+=p.indices.length/3;vertices+=p.positions.length/3;for(let j=0;j<p.positions.length;j+=3){const [x,y,z]=p.positions.slice(j,j+3);for(let k=0;k<3;k++){bounds.min[k]=Math.min(bounds.min[k],p.positions[j+k]);bounds.max[k]=Math.max(bounds.max[k],p.positions[j+k]);}if(i===0){assert(x>=13-1e-5&&x<=23+1e-5&&z>=-49-1e-5&&z<=-41.6+1e-5,'outside original facade '+[x,y,z]);}
 else if(y<2.2){assert(terracePosts.some(p=>Math.hypot(x-p.x,z-p.z)<=p.r+.002),'new low geometry not covered by existing post '+[x,y,z]);}}}
 assert(triangles<56000&&vertices<95000);assert(b.length<3000000);assetSummary.push({name,triangles,vertices,parts:parts.length,bytes:b.length,bounds});}
console.log('GLB budgets and footprint',JSON.stringify(assetSummary));
const engine=new B.NullEngine(),scene=new B.Scene(engine),street=buildMainStreetFacades(scene,null,{enhancedArchitecture:true,richMaterials:true,architecturalLighting:true}),terrace=buildCaseysTerrace(scene,null);
assert(street.caseysHeroReady&&terrace.caseysHeroReady);
const originalStreet=street.getChildMeshes().filter(m=>m.name.startsWith('main-street-caseys-hero-fallback-')),originalCanopy=terrace.getChildMeshes().filter(m=>m.name.startsWith('caseys-canopy-fallback-')||m.name==='caseys-terrace-pitched-roof');const fallbackTri=[originalStreet,originalCanopy].map(ms=>ms.reduce((n,m)=>n+m.getTotalIndices()/3,0));assert(originalStreet.length>0&&originalCanopy.length>0);
const doorway=scene.getTransformNodeByName('open-shopfront-caseys');assert(doorway&&doorway.getChildMeshes().length>0);const statue=terrace.getChildTransformNodes().find(n=>n.metadata?.authored&&n.metadata?.batchCount);assert(statue);
assert(await street.caseysHeroReady);assert(await terrace.caseysHeroReady);assert(street.metadata.caseysHero&&terrace.metadata.caseysHero);assert(originalStreet.every(m=>m.isDisposed())&&originalCanopy.every(m=>m.isDisposed()));assert(!doorway.isDisposed()&&!statue.isDisposed());assert.equal(terrace.metadata.tables,4);assert.equal(terrace.metadata.seats,8);
const liveStreet=street.getChildMeshes().filter(m=>m.metadata?.asset==='caseysFacade'),liveCanopy=terrace.getChildMeshes().filter(m=>m.metadata?.asset==='caseysCanopy');
for(const [i,ms] of [liveStreet,liveCanopy].entries()){assert(ms.length===assetSummary[i].parts);assert(ms.every(m=>m.isEnabled()&&!m.isPickable&&m.metadata.blenderAuthored));assert(ms.every(m=>m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite)));}
console.log('PASS atomic fallback swap, original door/showcase/furniture/statue kept; fallback triangles',fallbackTri,'new triangles',assetSummary.map(a=>a.triangles));scene.dispose();engine.dispose();
