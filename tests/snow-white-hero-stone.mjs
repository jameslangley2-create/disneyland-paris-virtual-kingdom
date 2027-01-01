import assert from "node:assert/strict";
import fs from "node:fs";
const src=fs.readFileSync(new URL("../models/snow-white/details.js",import.meta.url),"utf8");
// Exercise the exact bridge stone builder without requiring WebGL.
// Babylon's left-handed triangle normal is (c-a) cross (b-a).
const body=src.slice(src.indexOf(" function bridgeAshlar("),src.indexOf(" function finaleSet("));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let captured;
const raw=(g,m,P,I,U,co)=>{captured={P,I,U,co};return {position:{set(){}},rotation:{},metadata:null};};
const run=new Function("raw","rand","clamp",body+"\nreturn bridgeAshlar;")(raw,()=>.5,clamp);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
for(const [w,h,d,r] of [[.262,.294,.048,.015],[.30,.17,.13,.022],[.21,.25,.13,.018]]){
 const mesh=run(null,null,2.8,.98,.743,w,h,d,r);assert(mesh.metadata.flatDressedFaces);
 const {P,I,U,co}=captured;assert.equal(P.length/3,50);assert.equal(I.length,192);assert.equal(U.length,P.length/3*2);assert.equal(co.length,P.length/3*4);assert(P.every(Number.isFinite));
 const v=i=>P.slice(i*3,i*3+3);
 for(let i=0;i<I.length;i+=3){const ids=I.slice(i,i+3),[a,b,c]=ids.map(v),n=cross(sub(c,a),sub(b,a)),mid=a.map((p,k)=>(p+b[k]+c[k])/3);
  if(i>=144){assert(ids.every(j=>j>=32));assert(Math.abs(n[0])<1e-8&&Math.abs(n[1])<1e-8);assert(n[2]*mid[2]>0,"dressed face normal points outward");}
  else{assert(ids.every(j=>j<32),"side faces share no cap vertices");assert(n[0]*mid[0]+n[1]*mid[1]+n[2]*mid[2]>0,"bevel normal points outward");}
 }
}
console.log("PASS 3 bridge stone profiles, separate planar dressed faces and outward bevel winding");
// The compact distant-wall profile has fewer vertices but retains flat
// separate cap faces and outward side winding. Hero bridge keeps full bevel.
for(const [w,h,d,r] of [[.85,.47,.28,.021],[.52,.45,.41,.025]]){
 const m=run(null,null,2.8,.98,.743,w,h,d,r,0,true);assert(m.metadata.flatDressedFaces);
 const {P,I,U,co}=captured;assert.equal(P.length/3,34);assert.equal(I.length,96);assert.equal(U.length,68);assert.equal(co.length,136);assert(P.every(Number.isFinite));
 for(let i=0;i<I.length;i+=3){const ids=I.slice(i,i+3),[a,b,c]=ids.map(j=>P.slice(j*3,j*3+3)),n=cross(sub(c,a),sub(b,a)),mid=a.map((p,k)=>(p+b[k]+c[k])/3);
  if(i>=48){assert(ids.every(j=>j>=16));assert(Math.abs(n[0])<1e-8&&Math.abs(n[1])<1e-8&&n[2]*mid[2]>0);}
  else{assert(ids.every(j=>j<16));assert(n[0]*mid[0]+n[1]*mid[1]+n[2]*mid[2]>0);}
 }
}
console.log("PASS compact far-wall stone profile, lighter outward-wound geometry and flat caps");
