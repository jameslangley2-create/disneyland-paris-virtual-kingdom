import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {setShopCutaway,shopOverviewFrame,frameShopOverview} from '../models/shop-camera/overview.js';
import {caseysRoom} from '../models/caseys/layout.js';
import {storyRoom} from '../models/storybook/layout.js';
import {emporiumRoom} from '../models/emporium/layout.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const makeContext=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:10})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;this.ctx=makeContext()}getContext(){return this.ctx}};
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
const scene=new B.Scene(engine),camera=new B.ArcRotateCamera('camera',1,1,9,new B.Vector3(),scene);scene.activeCamera=camera;
const {buildCaseysRoom}=await import('../models/caseys/room.js'),{buildStorybookRoom}=await import('../models/storybook/room.js'),{buildEmporiumRoom}=await import('../models/emporium/room.js');
for(const [id,layout,build] of [['caseys',caseysRoom,buildCaseysRoom],['storybook',storyRoom,buildStorybookRoom],['emporium',emporiumRoom,buildEmporiumRoom]]){
 const room={id,...layout},root=build(scene);root.setEnabled(true);const meshes=root.getChildMeshes();
 const original=meshes.map(m=>({i:Array.from(m.getIndices()||[]),visible:m.isVisible}));
 const tri=()=>meshes.reduce((n,m)=>n+(m.isVisible?m.getTotalIndices()/3:0),0);
 const count=tri();setShopCutaway(root,room,true);const reduced=tri();assert(reduced<count&&reduced>count*.35,id+' preserves useful interior');
 for(const a of [320/640,390/844,1366/768,844/390]){
  const f=shopOverviewFrame(room,a);assert(Number.isFinite(f.target.x)&&f.radius===42);assert(f.halfWidth/f.halfHeight>0);
  frameShopOverview(camera,room,{getRenderWidth:()=>a*1000,getRenderHeight:()=>1000});assert(camera.mode===B.Camera.ORTHOGRAPHIC_CAMERA);
  // Projection check all floor vertices and rear/high edges are inside viewport.
  const mat=camera.getViewMatrix(true).multiply(camera.getProjectionMatrix(true));
  for(const x of [-room.halfW,room.halfW])for(const z of [-room.halfD,room.halfD]){
   for(const y of (x===room.halfW||z===-room.halfD?[0,room.height]:[0])){
    const p=B.Vector3.TransformCoordinates(new B.Vector3(room.x+x,y,room.z+z),mat);
    assert(Math.abs(p.x)<1&&Math.abs(p.y)<1,id+' room projected outside viewport '+JSON.stringify(p));
   }
  }
 }
 setShopCutaway(root,room,false);assert.equal(tri(),count);for(let i=0;i<meshes.length;i++){assert.deepEqual(Array.from(meshes[i].getIndices()||[]),original[i].i);assert.equal(meshes[i].isVisible,original[i].visible);}
 setShopCutaway(root,room,true);assert.equal(tri(),reduced);setShopCutaway(root,room,false);root.setEnabled(false);
 console.log('PASS '+id+' cutaway restoration, complete room framing mobile/desktop, original: '+count+' triangles, overview: '+reduced);
}
engine.dispose();
