import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {setTimeout as wait} from 'node:timers/promises';
import {approachProfile,createApproachStream,createArrivalStream} from '../models/graphics/approach-stream.js';
import {buildFantasiaGardens} from '../models/fantasia-gardens/gardens.js';

const B=globalThis.BABYLON=createRequire(import.meta.url)('babylonjs');
const gradient={addColorStop(){}};
const ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{})});
globalThis.OffscreenCanvas=class {constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
globalThis.window={matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const engine=new B.NullEngine(),scene=new B.Scene(engine);
scene.metadata={vkLowMemory:true};
const world={scene};
const desktop=createApproachStream(scene,approachProfile(false));
const marker=new B.TransformNode('shared',scene);
assert.equal(desktop.add('town',()=>marker),marker);
assert(desktop.ready);
const stream=createApproachStream(scene,approachProfile(true));
let attempts=0;
world.town=stream.add('town',()=>{
 const root=new B.TransformNode('town',scene);
 if(++attempts===1){B.MeshBuilder.CreateBox('partial',{},scene).parent=root;throw Error('synthetic load failure');}
 return root;
});
world.arcades=stream.add('arcades',()=>new B.TransformNode('arcades',scene));
assert(stream.advance(world,123,0));
assert.equal(attempts,0);assert(stream.blocks(63));assert(!stream.blocks(90));
assert(!stream.advance(world,60,10));
assert(!scene.getMeshByName('partial'));assert(!marker.isDisposed());
assert(!stream.advance(world,60,1000));assert.equal(attempts,1);
assert(!stream.advance(world,60,3010));assert.equal(stream.remaining,1);
assert(stream.advance(world,60,3020));assert.equal(world.town.name,'town');
assert.equal(world.arcades.name,'arcades');assert(!stream.blocks(63));
const counts=()=>[scene.meshes.length,scene.geometries.length,scene.materials.length,scene.textures.length,
 scene.transformNodes.length,scene.onBeforeRenderObservable.observers.length];
const arrival=createArrivalStream(scene,approachProfile(true));
const shared=scene.onBeforeRenderObservable.add(()=>{});
const base=counts();
const garden=arrival.add('gardens',()=>buildFantasiaGardens(scene,{addShadowCaster(){}},()=>true));
const original=counts();
assert(garden.getChildMeshes().length>0);
for(let i=0;i<5;i++){
 arrival.update(world,10,0);await wait(5);
 assert.deepEqual(counts(),base);assert(scene.onBeforeRenderObservable.observers.includes(shared));
 arrival.update(world,18,100);assert(!arrival.loaded);
 arrival.update(world,28,200);assert(arrival.loaded);assert.deepEqual(counts(),original);
}
console.log('PASS desktop eager path, staged loading, failed build rollback/retry, five garden release and return cycles including animators');
scene.dispose();engine.dispose();
