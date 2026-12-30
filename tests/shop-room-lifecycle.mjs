import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {loadShopRoom,unloadShopRoom,isolateShopMeshes,shopRenderScale} from '../models/shops/room-runtime.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const makeContext=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:10}),getImageData:()=>({data:new Uint8ClampedArray(16)})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class {constructor(w,h){this.width=w;this.height=h;this.ctx=makeContext()}getContext(){return this.ctx}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const scene=new B.Scene(engine),park=B.MeshBuilder.CreateBox('outdoor',{},scene),p=new B.TransformNode('player',scene),body=B.MeshBuilder.CreateBox('body',{},scene);
body.parent=p;
const mat=new B.StandardMaterial('shared-base',scene);park.material=mat;body.material=mat;
const light=new B.HemisphericLight('outdoor-light',B.Vector3.Up(),scene);
const counts=()=>Object.fromEntries(['meshes','transformNodes','lights','materials','multiMaterials','textures','geometries','skeletons','animationGroups','particleSystems'].map(k=>[k,scene[k].length]));
const base=counts();
const rooms=[
 ['caseys','buildCaseysRoom'],['storybook','buildStorybookRoom'],['emporium','buildEmporiumRoom'],['castle-boutique','buildCastleBoutique'],['disney-co','buildDisneyCoRoom'],['candy-palace','buildCandyPalace']
];
for(let round=0;round<2;round++)for(const [name,builder] of rooms){
 const m=await import('../models/'+name+'/room.js'),room={root:null,build:()=>m[builder](scene)};
 const before=counts(),r=loadShopRoom(scene,room);assert(r);r.setEnabled(true);
 const saved=park.layerMask,restore=isolateShopMeshes(scene,room,p);
 assert.equal(park.layerMask,0);assert.notEqual(body.layerMask,0);assert(r.getChildMeshes().every(m=>m.layerMask!==0));
 restore();assert.equal(park.layerMask,saved);
 unloadShopRoom(scene,room);assert.equal(room.root,null);assert.equal(room.shopResources,null);
 assert.deepEqual(counts(),before,name+' resource leak');assert.equal(park.isDisposed(),false);assert.equal(body.isDisposed(),false);assert.equal(scene.getLightByName('outdoor-light'),light);
}
const partial={build(){const node=new B.TransformNode('partial',scene),m=B.MeshBuilder.CreateBox('bad',{},scene);m.parent=node;m.material=new B.StandardMaterial('badmat',scene);throw Error('mock failed build');}};
assert.throws(()=>loadShopRoom(scene,partial),/mock failed/);assert.deepEqual(counts(),base);
assert.equal(shopRenderScale(3,true,'auto',true),1);assert.equal(shopRenderScale(3,false,'auto',true),1.5);assert.equal(shopRenderScale(1.8,false,'auto',false),1.8);
console.log('PASS repeated construction and disposal of six actual shops; exact resource counts return to baseline, outdoor/player isolation & restore, partial-build cleanup and graphics budget.');
scene.dispose();engine.dispose();
