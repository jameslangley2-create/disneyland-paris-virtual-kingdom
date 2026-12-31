import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createRequire} from 'node:module';import {resolve} from 'node:path';
const req=createRequire(import.meta.url),B=globalThis.BABYLON=req(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');const realFetch=globalThis.fetch;globalThis.fetch=async u=>new Response(await readFile(u));
const {createExplorer}=await import('../avatar.js');const studio=await import('../models/guest/stylised.js');globalThis.fetch=realFetch;
const ctx=new Proxy({measureText:()=>({width:20}),createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);const scene=new B.Scene(engine);
const look={...studio.defaults,gender:'male',build:'athletic',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'brown',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',hat:'none',glasses:'none',beard:'none',shoes:'trainers'};
const style={outfitStyle:'vintage mickey tee',outfit:'#f5f2e9'};
const picks=(p,n)=>p.meshes.filter(m=>m.name===n&&m.isEnabled());
for(const simple of [false,true]){
 const owner=new B.TransformNode('fitting',scene),p=createExplorer(scene,owner,look,simple,studio,{lanyard:false});
 assert(!p.meshes.some(m=>m.metadata?.garment==='vintage mickey tee'),'print lazy');
 for(const gender of ['male','female','male'])for(const build of ['slim','average','athletic','muscular']){
  p.apply({...look,...style,gender,build});const patches=p.meshes.filter(m=>m.metadata?.garment==='vintage mickey tee'&&m.metadata?.sourceArtwork&&m.isEnabled());assert.equal(patches.length,1);
  for(let i=0;i<30;i++)p.updatePose(.016,5,false,false);p.updatePose(.016,0,false,false,0,1.08);
  assert(patches[0].getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));assert(patches[0].getVerticesData(B.VertexBuffer.UVKind).every(Number.isFinite));assert(patches[0].material.diffuseTexture);assert.equal(patches[0].parent,p.torsoRig);
  assert.equal(picks(p,'avatar-tee-sleeve').length,2);assert.equal(picks(p,'avatar-bare-arm').length,2);assert.equal(picks(p,'avatar-upper-arm').length,0);assert.equal(picks(p,'avatar-monogram').length,0);assert(!p.torso.isEnabled());assert.equal(picks(p,'avatar-vintage-tee-body').length,1);assert.equal(picks(p,'avatar-vintage-tee-body')[0].material.name,'explorer-vintage-cotton');
  p.apply({...look,outfitStyle:'letter',outfit:'#b02132',gender,build});assert.equal(picks(p,'avatar-tee-sleeve').length,2);assert(picks(p,'avatar-monogram').length>0);assert(!p.meshes.some(m=>m.metadata?.garment==='vintage mickey tee'&&m.isEnabled()));assert.equal(p.torso.material.name,'explorer-coat');
  p.apply({...look,gender,build});assert.equal(picks(p,'avatar-upper-arm').length,2);assert.equal(picks(p,'avatar-tee-sleeve').length,0);
 }
 p.apply({...look,...style,bottoms:'victorian teal skirt',trousers:'#28616a',hat:'dapper boater'});assert(p.meshes.some(m=>m.metadata?.garment==='vintage mickey tee'&&m.isEnabled()));assert(p.meshes.some(m=>m.metadata?.motorsStyle==='bottom:victorian teal skirt'&&m.isEnabled()));
 owner.dispose(false);
}
scene.dispose();engine.dispose();console.log('PASS actual cartoon rig, 24 gender/body/LOD fits, walking and sitting, clean short sleeves, letter and jacket restoration, own printed mesh and independent head/bottom slots');
