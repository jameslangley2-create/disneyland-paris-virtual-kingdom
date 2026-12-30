import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {streetUrns,buildStreetAtmosphere} from '../models/main-street/street-atmosphere.js';
import {streetLamps,streetGroundBlocks,buildMainStreetGround} from '../models/main-street/street-ground.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
for(const compact of [true,false]){
 const e=new B.NullEngine(),s=new B.Scene(e);let reduced=false;
 const root=new B.TransformNode('main-street-test',s),cam=new B.FreeCamera('cam',new B.Vector3(0,3,-12),s);s.activeCamera=cam;
 const stats=buildStreetAtmosphere(s,root,streetLamps,compact,()=>reduced);
 assert.equal(stats.urns,8);assert.equal(stats.flowerBeds,2);assert.equal(stats.wallLanterns,12);assert.equal(stats.pennants,8);assert.equal(stats.balloonBouquets,2);assert.equal(stats.extraLights,0);assert.equal(s.lights.length,0);
 assert(stats.flowers>250);assert(stats.triangles<(compact?62000:91000),JSON.stringify(stats));
 for(const m of root.getChildMeshes()){assert(!m.isPickable);assert(m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));assert(m.getVerticesData(B.VertexBuffer.NormalKind).every(Number.isFinite));}
 const f=s.getMeshByName('ms-wind-pennant'),get=()=>Array.from(f.getVerticesData(B.VertexBuffer.PositionKind));const before=get();s.onBeforeRenderObservable.notifyObservers(s);const after=get();assert.notDeepEqual(after,before);reduced=true;s.onBeforeRenderObservable.notifyObservers(s);assert(get().every((v,i)=>Math.abs(v-before[i])<1e-5));const count=s.onBeforeRenderObservable.observers.length;root.dispose();assert(s.onBeforeRenderObservable.observers.length<=count);s.dispose();e.dispose();
 console.log('PASS',compact?'mobile':'desktop',JSON.stringify(stats));
}
for(const u of streetUrns){assert(streetGroundBlocks(u.x,u.z));assert(!streetGroundBlocks(Math.sign(u.x)*11.7,u.z));assert(!streetGroundBlocks(Math.sign(u.x)*8.5,u.z));}
for(let z=-49;z<=12;z+=.125)for(const side of [-1,1])assert(!streetGroundBlocks(side*11.7,z));
console.log('PASS planters solid; uninterrupted shop-side and parade access');
