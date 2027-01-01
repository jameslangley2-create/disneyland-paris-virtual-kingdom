// Guard the bespoke new scenic geometry against the original route and
// vehicle envelope, in addition to the existing full controller tests.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLONJS_PATH||'babylonjs');
const compact=process.env.VK_COMPACT==='1';
if(compact)globalThis.window={matchMedia:()=>({matches:true}),addEventListener:()=>{},removeEventListener:()=>{},devicePixelRatio:1};
const {createSnowWhiteRide,SNOW_WHITE_ORIGIN}=await import('../models/snow-white/ride.js');
const {railSamples}=await import('../models/snow-white/layout.js');
const engine=new B.NullEngine(),scene=new B.Scene(engine),ride=createSnowWhiteRide(scene);
const sample=railSamples(.13),bins=new Map(),cell=.75,key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
for(const p of sample){const k=key(p.x,p.z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(p);}
function clearance(x,z){const X=Math.floor(x/cell),Z=Math.floor(z/cell);let nearest=Infinity,side=Infinity;
 for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)for(const p of bins.get((X+a)+','+(Z+b))||[]){const dx=x-p.x,dz=z-p.z,lat=dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw),fwd=dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw);nearest=Math.min(nearest,Math.hypot(dx,dz));if(Math.abs(fwd)<1.43)side=Math.min(side,Math.abs(lat)-.88);}return {nearest,side};}
let min=Infinity,bodyMin=Infinity,seen=0,closest=null,bodyClosest=null;const tmp=new B.Vector3(0,0,0);
for(const m of scene.meshes){
 if(!m.material?.name?.startsWith('snow-atelier-'))continue;
 const p=m.getVerticesData(B.VertexBuffer.PositionKind);if(!p)continue;m.computeWorldMatrix(true);const world=m.getWorldMatrix();
 for(let j=0;j<p.length;j+=3){
  B.Vector3.TransformCoordinatesFromFloatsToRef(p[j],p[j+1],p[j+2],world,tmp);
  if(tmp.y<=.165||tmp.y>1.88)continue;
  seen++;const x=tmp.x-SNOW_WHITE_ORIGIN.x,z=tmp.z-SNOW_WHITE_ORIGIN.z,d=clearance(x,z);
  if(d.nearest<min){min=d.nearest;closest={material:m.material.name,p:[x,tmp.y,z]};}
  if(tmp.y<=1.14&&d.side<bodyMin){bodyMin=d.side;bodyClosest={material:m.material.name,p:[x,tmp.y,z]};}
 }
}
assert(seen>4000,'expected new stage scenic meshes');
assert(min>.58,JSON.stringify({min,closest}));
assert(bodyMin>.10,JSON.stringify({bodyMin,bodyClosest}));
// The live desktop probe identified neighboring mine mineral geometry
// leaking through the Queen facade. Check every mineral vertex is now
// on the correct side of its own exact 11..26m stage bounds.
const mine=scene.getTransformNodeByName('snow-mine');let oreMin=Infinity,oreMax=-Infinity,oreCount=0;
for(const m of mine.getChildMeshes().filter(m=>m.material?.name?.startsWith('snow-mineral-host-'))){
 const p=m.getVerticesData(B.VertexBuffer.PositionKind);m.computeWorldMatrix(true);
 for(let j=0;j<p.length;j+=3){B.Vector3.TransformCoordinatesFromFloatsToRef(p[j],p[j+1],p[j+2],m.getWorldMatrix(),tmp);oreMin=Math.min(oreMin,tmp.z);oreMax=Math.max(oreMax,tmp.z);oreCount++;}
}
assert(oreCount>2000);assert(oreMin>=11-.002&&oreMax<=26+.002,JSON.stringify({oreMin,oreMax,oreCount}));
const vultures=scene.getTransformNodeByName('snow-vultures').getDescendants().filter(n=>n.name==='snow-sculpted-vulture');
assert.equal(vultures.length,2);assert(vultures.every(v=>v.position.y>3.10&&v.position.z>.90&&v.position.x>0));
console.log('PASS mine boundary isolation',oreCount,'vertices',oreMin.toFixed(3),oreMax.toFixed(3),'m; both existing vultures staged above clear route');
const car=scene.getTransformNodeByName('snow-ride-mine-car');assert(car?.metadata?.snowVehicleAtelier);assert.equal(car.metadata.seatRows,3);
car.computeWorldMatrix(true);const inv=car.getWorldMatrix().clone().invert();let bounds=[0,0,0],local=new B.Vector3();
for(const m of car.getChildMeshes()){m.computeWorldMatrix(true);const tr=m.getWorldMatrix().multiply(inv),p=m.getVerticesData(B.VertexBuffer.PositionKind);if(!p)continue;for(let i=0;i<p.length;i+=3){B.Vector3.TransformCoordinatesFromFloatsToRef(p[i],p[i+1],p[i+2],tr,local);bounds=bounds.map((n,j)=>Math.max(n,Math.abs([local.x,local.y,local.z][j])));}}
assert(bounds[0]<.91&&bounds[1]<1.14&&bounds[2]<1.44,JSON.stringify(bounds));
console.log('PASS',compact?'compact':'desktop','new scenic vertices',seen,'closest centerline',min.toFixed(3),'m, nearest oriented body side clearance',bodyMin.toFixed(3),'m, cart local bounds',bounds.map(n=>n.toFixed(3)));
ride.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.textures.length,0);scene.dispose();engine.dispose();
