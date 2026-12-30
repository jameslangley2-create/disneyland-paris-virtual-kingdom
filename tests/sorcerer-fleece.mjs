import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
const req=createRequire(import.meta.url),B=globalThis.BABYLON=req(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const realFetch=globalThis.fetch;globalThis.fetch=async url=>{assert.equal(url.protocol,'file:');return new Response(await readFile(url));};
const {createExplorer}=await import('../avatar.js');const studio=await import('../models/guest/stylised.js');globalThis.fetch=realFetch;
const ctx=new Proxy({measureText:()=>({width:20}),createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);const scene=new B.Scene(engine);
const look={...studio.defaults,gender:'male',build:'athletic',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'brown',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',hat:'none',glasses:'none',beard:'none',shoes:'trainers'};
const style={outfitStyle:'sorcerer fleece',outfit:'#e6dfd1'};
for(const simple of [false,true]){
 const owner=new B.TransformNode('fitting',scene),p=createExplorer(scene,owner,look,simple,studio,{lanyard:false});
 const enabledGarments=()=>p.meshes.filter(m=>m.name.startsWith('avatar-sorcerer-')&&m.isEnabled());
 assert.equal(enabledGarments().length,0,'lazy garment must not allocate meshes on ordinary outfit');
 for(const gender of ['male','female','male'])for(const build of ['slim','average','athletic','muscular']){
   p.apply({...look,...style,gender,build});for(let i=0;i<30;i++)p.updatePose(.016,5,false,false);
   const parts=enabledGarments(),shells=parts.filter(m=>m.name.startsWith('avatar-sorcerer-shell'));
   assert.equal(shells.length,3);assert.equal(shells.filter(m=>m.skeleton).length,2);
   assert(parts.some(m=>m.metadata?.sourceArtwork&&m.metadata.side==='front'));
   assert(parts.some(m=>m.metadata?.sourceArtwork&&m.metadata.side==='back'));
   let tris=0;for(const m of parts){
     assert(m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite),m.name);
     assert(m.getVerticesData(B.VertexBuffer.UVKind).every(Number.isFinite),m.name);
     assert(m.getIndices().every(i=>i>=0&&i<m.getTotalVertices()),m.name);
     tris+=m.getTotalIndices()/3;
     if(m.skeleton){const weights=m.getVerticesData(B.VertexBuffer.MatricesWeightsKind);assert.equal(weights.length,m.getTotalVertices()*4);for(let i=0;i<weights.length;i+=4){assert(Math.abs(weights[i]+weights[i+1]+weights[i+2]+weights[i+3]-1)<1e-4);}}
   }assert(tris<19000);
   assert(!p.meshes.some(m=>['avatar-tailored-jacket','avatar-upper-arm','avatar-cuff','avatar-jacket-hem'].includes(m.name)&&m.isEnabled()),'no overlapping original garment');
   p.apply({...look,gender,build});assert.equal(enabledGarments().length,0);assert(p.torso.isEnabled());
 }
 p.apply({...look,...style,bottoms:"victorian teal skirt",trousers:"#28616a",hat:"dapper boater"});
 assert(enabledGarments().length>0);
 const motors=p.meshes.filter(m=>m.metadata?.motorsStyle&&m.isEnabled()).map(m=>m.metadata.motorsStyle);
 assert(motors.includes("bottom:victorian teal skirt")&&motors.includes("hat:dapper boater"));
 assert(!p.meshes.some(m=>["avatar-tailored-jacket","avatar-upper-arm"].includes(m.name)&&m.isEnabled()));
 p.apply({...look,outfitStyle:"railroad crew",outfit:"#344d70",bottoms:"railroad denim trousers",trousers:"#344d70"});
 assert.equal(enabledGarments().length,0);
 assert(p.meshes.some(m=>m.metadata?.motorsStyle==="top:railroad crew"&&m.isEnabled()));
 p.apply(look);assert.equal(enabledGarments().length,0);assert(p.torso.isEnabled());
 owner.dispose(false); 
}
scene.dispose();engine.dispose();
console.log('PASS original cartoon rig, lazy allocation, 24 body-fit/detail combinations, normalized sleeve skin weights, original applique meshes, finite geometry and outfit restoration');
