import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {hasBakedPortrait,makeBakedPortrait,prepareBakedPortraits} from '../models/guest/portrait-baked.js?v=art2';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const styles=['classic','curly','long','layered waves','long curls','bob','curly bob','taper fade','textured crop','slick back'];
const engine=new B.NullEngine(),scene=new B.Scene(engine),P=B.VertexBuffer.PositionKind,N=B.VertexBuffer.NormalKind;
assert.equal(await prepareBakedPortraits({compact:true,timeoutMs:10000}),10);
let desktop=0,compact=0;
for(const style of styles){assert(hasBakedPortrait(style,true));assert(!hasBakedPortrait(style));const m=makeBakedPortrait(B,scene,style,true);assert(m);assert(m.metadata.bakedByBlender);assert(m.getTotalIndices()/3<=11200);compact+=m.getTotalIndices()/3;assert(m.getVerticesData(P).every(Number.isFinite));assert(m.getVerticesData(N).every(Number.isFinite));assert(m.getIndices().every(i=>i>=0&&i<m.getTotalVertices()));m.dispose();}
assert.equal(await prepareBakedPortraits({timeoutMs:10000}),20);
for(const style of styles){const m=makeBakedPortrait(B,scene,style,false);assert(m);assert.equal(m.metadata.lod,'desktop');assert(m.getTotalIndices()/3<=18800);desktop+=m.getTotalIndices()/3;assert(m.getIndices().every(i=>i>=0&&i<m.getTotalVertices()));m.dispose();}
const old=globalThis.DecompressionStream;
globalThis.DecompressionStream=undefined;
try{const fallback=await import('../models/guest/portrait-baked.js?v=art2-fallback-qa');assert.equal(await fallback.prepareBakedPortraits({compact:true}),0);assert.equal(fallback.makeBakedPortrait(B,scene,'classic',true),null);}finally{globalThis.DecompressionStream=old;}
scene.dispose();engine.dispose();
console.log('PASS all twenty original Blender sculpt assets, compact-only loading, finite packed geometry, bounded polygon budgets, and old-browser null fallback:',{desktop,compact});
