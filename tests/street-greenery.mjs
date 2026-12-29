import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {streetTrees,buildStreetGreenery} from '../models/main-street/street-greenery.js';
import {streetLamps,streetGroundBlocks,buildMainStreetGround} from '../models/main-street/street-ground.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
for(const t of streetTrees){assert(streetGroundBlocks(t.x,t.z));assert(!streetGroundBlocks(Math.sign(t.x)*11.7,t.z));assert(streetLamps.every(l=>Math.hypot(l.x-t.x,l.z-t.z)>1.2));}
for(let z=-49;z<=12;z+=.125)for(const side of [-1,1])assert(!streetGroundBlocks(side*11.7,z),'walkway '+z);
for(let z=-49;z<=12;z+=.125)assert(!streetGroundBlocks(0,z),'parade route '+z);
for(const compact of [true,false]){
 const engine=new B.NullEngine(),scene=new B.Scene(engine),root=new B.TransformNode('greenery-test',scene);
 const stats=buildStreetGreenery(scene,root,streetLamps,compact);
 assert.equal(stats.trees,6);assert.equal(stats.baskets,12);assert.equal(stats.batches,3);
 assert(stats.vertices<(compact?28000:42000),JSON.stringify(stats));
 assert(root.getChildMeshes().every(m=>!m.isPickable&&m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite)&&m.getVerticesData(B.VertexBuffer.NormalKind).every(Number.isFinite)));
 assert.equal(scene.lights.length,0);assert.equal(scene.textures.length,0);
 console.log('PASS',compact?'mobile':'desktop',JSON.stringify(stats));scene.dispose();engine.dispose();
}
