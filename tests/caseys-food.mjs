import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {CASEYS_HOT_DOG,purchaseGuestHotDog,renderCaseysMenu,createCaseysEating,eatPose} from '../models/caseys/food.js';
import {readFile} from 'node:fs/promises';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const oldFetch=globalThis.fetch;globalThis.fetch=async(input,init)=>String(input).startsWith('file:')?new Response(await readFile(new URL(input))):oldFetch(input,init);
const {createExplorer}=await import('../avatar.js');const studio=await import('../models/guest/stylised.js');
const state={coins:200,pins:['example']};assert.equal(CASEYS_HOT_DOG.price,100);assert.equal(purchaseGuestHotDog(state).status,'purchased');assert.equal(state.coins,100);assert.deepEqual(state.pins,['example']);assert.equal(purchaseGuestHotDog(state).status,'purchased');assert.equal(purchaseGuestHotDog(state).status,'insufficient');assert.equal(state.coins,0);
assert.match(renderCaseysMenu({coins:100}),/Classic Hot Dog.*100 Park Coins/s);assert.match(renderCaseysMenu({coins:100,pending:true}),/disabled/);assert.equal(eatPose(3).remaining,0);
const engine=new B.NullEngine(),scene=new B.Scene(engine),actor=new B.TransformNode('guest',scene);
const look={...studio.defaults,gender:'male',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'brown',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'round ears',glasses:'none',beard:'none'};
for(const gender of ['male','female'])for(const seat of [null,.82]){
 const parts=createExplorer(scene,actor,{...look,gender},false,studio);const eating=createCaseysEating(scene,parts,{B});assert(eating?.active);
 let peak=null;for(let i=0;i<42;i++){parts.updatePose(.1,0,false,false,0,seat);eating.update(.1);const prop=scene.getTransformNodeByName('caseys-held-hotdog');if(i===10){assert(prop.isEnabled());prop.computeWorldMatrix(true);parts.head.computeWorldMatrix(true);peak=prop.getAbsolutePosition();assert(peak.y>0);assert(Number.isFinite(peak.x));console.log(gender,seat,peak.asArray(),parts.head.getAbsolutePosition().asArray());}if(prop)assert(prop.getChildMeshes().every(m=>m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite)));}
 assert(!eating.active);assert.equal(scene.getTransformNodeByName('caseys-held-hotdog'),null);parts.root.dispose(false,true);
}
engine.dispose();console.log('PASS Casey food price/guest economy, menu, actual cartoon held prop and pose for standing/seated, dispose after consumption');
