import assert from 'node:assert/strict';
import {createRequire} from 'node:module';import {resolve} from 'node:path';
import {fantasylandBounds,fantasylandBeds,fantasylandCarousel} from './layout.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(resolve(process.env.BABYLON_LOCAL_JS));
const ctx=new Proxy({measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;this.ctx=ctx;}getContext(){return this.ctx;}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const scene=new B.Scene(engine);const {buildFantasylandPortalPreview,buildMainStreetPortalPreview}=await import('./portal-preview.js');
const before=scene.onBeforeRenderObservable.observers.length,r=buildFantasylandPortalPreview(scene),m=r.metadata;
assert(m.portalPreview&&m.visualOnly&&m.nonInteractive&&m.nonColliding);
assert.deepEqual(m.realSword,{x:fantasylandBeds.find(x=>x.id==='sword').x,z:fantasylandBeds.find(x=>x.id==='sword').z});
assert.deepEqual(m.realCarousel,{x:fantasylandCarousel.x,z:fantasylandCarousel.z});
assert(scene.onBeforeRenderObservable.observers.length===before);
let t=0;for(const mesh of r.getChildMeshes()){
 const p=mesh.getVerticesData(B.VertexBuffer.PositionKind),n=mesh.getVerticesData(B.VertexBuffer.NormalKind),ix=mesh.getIndices();
 assert(p.every(Number.isFinite)&&n.every(Number.isFinite));assert(ix.every(i=>i>=0&&i<mesh.getTotalVertices()));assert(mesh.isPickable===false&&mesh.checkCollisions===false&&!mesh.actionManager);t+=ix.length/3;
 mesh.computeWorldMatrix(true);const b=mesh.getBoundingInfo().boundingBox;
 assert(b.minimumWorld.z<=fantasylandBounds.maxZ&&b.maximumWorld.z<=fantasylandBounds.maxZ+.15&&b.minimumWorld.z>=fantasylandBounds.minZ-1,mesh.name+' preview stays behind arch');
}
assert(t===m.triangles&&t<8000,'preview triangle budget '+t);
assert(scene.textures.length===1,'single lightweight paving texture only');
r.setEnabled(false);assert(r.getChildMeshes().every(m=>!m.isEnabled()),'loaded real zone hides proxy completely');
r.setEnabled(true);assert(r.getChildMeshes().every(m=>m.isEnabled()),'return restores proxy without rebuild');
const paving=r.getChildMeshes().find(m=>m.name==='portal-vista-paving-batch');
const ray=new B.Ray(new B.Vector3(0,2.3,-90.93),new B.Vector3(0,-1,0),5);assert(ray.intersectsMesh(paving,false).hit,'paved portal continuation');
console.log('PASS actual lightweight static proxy, exact attractions, paved seam, visibility lifecycle, non-interactive and one tiny texture',m);
const reverse=buildMainStreetPortalPreview(scene),R=reverse.metadata;
assert(R.mainStreet&&R.visualOnly&&R.nonInteractive&&R.nonColliding&&R.firstZ===-49);
assert(!reverse.isEnabled()&&reverse.getChildMeshes().every(m=>!m.isEnabled()),'no initial overlap with live Main Street');
let reverseTriangles=0;
for(const mesh of reverse.getChildMeshes()){
 const p=mesh.getVerticesData(B.VertexBuffer.PositionKind),n=mesh.getVerticesData(B.VertexBuffer.NormalKind),ix=mesh.getIndices();
 assert(p.every(Number.isFinite)&&n.every(Number.isFinite));assert(ix.every(i=>i>=0&&i<mesh.getTotalVertices()));assert(mesh.isPickable===false&&mesh.checkCollisions===false&&!mesh.actionManager);
 mesh.computeWorldMatrix(true);assert(mesh.getBoundingInfo().boundingBox.minimumWorld.z>=-49.59,'no overlap with retained castle plaza '+mesh.name);reverseTriangles+=ix.length/3;
}
assert(reverseTriangles===R.triangles&&reverseTriangles<8000,'reverse preview budget '+reverseTriangles);
assert(scene.textures.length===2&&scene.onBeforeRenderObservable.observers.length===before,'one tiny procedural texture per vista; no animation');
r.setEnabled(false);reverse.setEnabled(true);
assert(reverse.getChildMeshes().every(m=>m.isEnabled())&&r.getChildMeshes().every(m=>!m.isEnabled()));
reverse.setEnabled(false);r.setEnabled(true);
assert(reverse.getChildMeshes().every(m=>!m.isEnabled())&&r.getChildMeshes().every(m=>m.isEnabled()));
console.log('PASS reverse portal preview, real Main Street footprint, no retained plaza overlap, mutually exclusive visibility and reusable nodes',R);
scene.dispose();engine.dispose();
