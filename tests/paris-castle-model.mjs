import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildParisCastle,castleExteriorLayout} from '../models/castle/castle.js';
const require=createRequire(import.meta.url);globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');const B=BABYLON;
const ctx=new Proxy({}, {get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const [compact,tourReady,walkThrough] of [[true,false,false],[false,false,false],[true,true,false],[false,true,false],[true,true,true],[false,true,true]]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),s=new B.Scene(e),root=buildParisCastle(s,null,{tourReady,walkThrough});
 assert.equal(root.name,'paris-sleeping-beauty-castle');assert.equal(root.metadata.closedInterior,!walkThrough);assert.equal(root.metadata.tourPortal,tourReady);assert.equal(root.metadata.asymmetric,true);assert.equal(root.metadata.roseWindow,true);
 const L=castleExteriorLayout;
 for(const m of root.getChildMeshes()){
  const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind);
  assert.equal(m.isPickable,false);assert(p.every(Number.isFinite)&&n.every(Number.isFinite),m.name+' invalid geometry');
  for(let i=0;i<p.length;i+=3){const [x,y,z]=p.slice(i,i+3);assert(Math.abs(x)<L.halfW+.002&&z>=L.zMin-.002&&z<=L.zMax+.002&&y>=-.10&&y<=44.01,m.name+' outside shared footprint '+[x,y,z]);}
 }
 assert(root.metadata.bounds.maxY>40&&root.metadata.bounds.maxY<44);
 assert(root.metadata.vertices<(compact?170000:230000),'complexity '+root.metadata.vertices);
 console.log('PASS',compact?'mobile':'desktop',tourReady?'open tour portal':'closed fallback',JSON.stringify(root.metadata));s.dispose();e.dispose();
}
