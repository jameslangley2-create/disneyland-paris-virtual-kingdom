import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildParisCastle} from '../models/castle/castle.js';
const require=createRequire(import.meta.url);globalThis.BABYLON=require('babylonjs');const B=BABYLON;
const ctx=new Proxy({}, {get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
globalThis.window={matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const e=new B.NullEngine(),s=new B.Scene(e),casters=[];const r=buildParisCastle(s,{addShadowCaster(m){casters.push(m)}},{walkThrough:true,tourReady:true,boutiqueReady:true});
assert(r.metadata.detailPass>=3);const meshes=r.getChildMeshes();assert(casters.length>=5&&meshes.every(m=>!m.receiveShadows),'castle casts external shadows without low-res self-acne');
function hit(x,y,z,direction,limit=1.0){
 const ray=new B.Ray(new B.Vector3(x,y,z),new B.Vector3(0,0,direction),limit);
 return meshes.some(m=>m.intersects(ray,false).hit);
}
for(const x of [-2,-1,0,1,2])assert(!hit(x,1.5,-69.0,-1,2.0),'front opening walk lane '+x);
for(const x of [-2,-1,0,1,2])assert(hit(x,6.83,-69.0,-1,1.5),'front spandrel sealed '+x);
for(const x of [-2,-1,0,1,2])assert(hit(x,6.85,-91.4,1,1.5),'rear spandrel sealed '+x);
for(const x of [-2,-1,0,1,2])assert(!hit(x,1.5,-91.5,1,2.0),'rear opening walk lane '+x);
console.log('PASS matched Gothic portal, sealed spandrels and open axial passage; isolated static shadow reception');s.dispose();e.dispose();
