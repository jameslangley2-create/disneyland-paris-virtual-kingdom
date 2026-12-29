import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {candyRoom,candyEntry,candyReturn,candySpawn,candyAttendant,candyBlocks,candyBoxes,nearCandyEntry,nearCandyExit,candyCameraRadius} from './layout.js';
import {mainStreetFacadeBlocks} from '../main-street/facade-layout.js';
import {shopOverviewFrame,frameShopOverview,setShopCutaway} from '../shop-camera/overview.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const makeContext=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;this.ctx=makeContext()}getContext(){return this.ctx}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const scene=new B.Scene(engine),camera=new B.ArcRotateCamera('test',1,1,9,new B.Vector3(0,0,0),scene);scene.activeCamera=camera;
const {buildCandyPalace}=await import('./room.js');
const root=buildCandyPalace(scene);assert(!root.isEnabled());assert(root.metadata.candyPalace&&root.metadata.atlanticCity&&root.metadata.candyDispensers===13);
for(const key of ['candyMix','candyRed','candyBlue','candyGreen','candyGold','candyViolet','balloon']){const m=scene.getMaterialByName('candy-'+key);assert(m.diffuseTexture&&Math.min(m.diffuseColor.r,m.diffuseColor.g,m.diffuseColor.b)>.95,'visible textured candy '+key);}
assert(nearCandyEntry(candyEntry.x,candyEntry.z)&&!mainStreetFacadeBlocks(candyReturn.x,candyReturn.z));
assert(!candyBlocks(candySpawn.x,candySpawn.z)&&nearCandyExit(candySpawn.x,candySpawn.z));
for(let z=-2.65;z<=6.35;z+=.1)assert(!candyBlocks(candyRoom.x,z),'front counter approach');
assert(Math.hypot(candyAttendant.x-candyRoom.x,candyAttendant.z+2.65)<candyAttendant.range);
assert(candyBlocks(candyAttendant.x,candyAttendant.z));for(const b of candyBoxes)assert(candyBlocks(candyRoom.x+b.x,b.z),'fixture collision');
for(const x of [-7,-3,0,3,7])for(const z of [-2,0,3,6])if(!candyBlocks(600+x,z)){
 for(let a=0;a<2*Math.PI;a+=.08){const r=candyCameraRadius(600+x,z,a,8);assert(Math.abs(x+r*Math.cos(a))<candyRoom.halfW&&Math.abs(z+r*Math.sin(a))<candyRoom.halfD);}
}
root.setEnabled(true);const meshes=root.getChildMeshes();
let triangles=0,verts=0;for(const m of meshes){const p=m.getVerticesData(B.VertexBuffer.PositionKind),idx=m.getIndices();assert(p?.length&&Array.from(p).every(Number.isFinite),m.name);assert(idx?.length&&Array.from(idx).every(i=>i>=0&&i<m.getTotalVertices()),m.name);triangles+=idx.length/3;verts+=m.getTotalVertices();}
assert(triangles<100000);const original=meshes.map(m=>({idx:Array.from(m.getIndices()),visible:m.isVisible}));const room={id:'candy',...candyRoom};
setShopCutaway(root,room,true);const reduced=meshes.reduce((n,m)=>n+(m.isVisible?m.getTotalIndices()/3:0),0);assert(reduced<triangles&&reduced>triangles*.5);
for(const aspect of [320/640,390/844,1366/768,844/390]){
 const f=shopOverviewFrame(room,aspect);assert(Number.isFinite(f.target.x));frameShopOverview(camera,room,{getRenderWidth:()=>aspect*1000,getRenderHeight:()=>1000});
 const mat=camera.getViewMatrix(true).multiply(camera.getProjectionMatrix(true));
 for(const x of [-room.halfW,room.halfW])for(const z of [-room.halfD,room.halfD])for(const y of (x===room.halfW||z===-room.halfD?[0,room.height]:[0])){
  const p=B.Vector3.TransformCoordinates(new B.Vector3(room.x+x,y,room.z+z),mat);assert(Math.abs(p.x)<1&&Math.abs(p.y)<1,'complete room framing');
 }
}
setShopCutaway(root,room,false);for(let i=0;i<meshes.length;i++){assert.deepEqual(Array.from(meshes[i].getIndices()),original[i].idx);assert.equal(meshes[i].isVisible,original[i].visible);}
root.setEnabled(false);console.log('PASS Candy Palace actual Babylon geometry, doorway, central route, keeper reach, collision, overview and full restoration', {meshes:meshes.length,triangles,verts,overviewTriangles:reduced});
engine.dispose();
