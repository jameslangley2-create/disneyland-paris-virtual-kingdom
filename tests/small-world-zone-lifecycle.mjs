import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildSmallWorldDistrict} from '../models/small-world/builder.js';
import {buildImportsExterior} from '../models/small-world-imports/exterior.js';
import {buildImportsRoom} from '../models/small-world-imports/room.js';
import {createFantasylandStreaming} from '../models/fantasyland/zone-runtime.js';
import {loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class {constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 globalThis.window={innerWidth:compact?390:1200,matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const eng=new B.NullEngine(),scene=new B.Scene(eng);const existing=B.MeshBuilder.CreateBox('castle',{},scene);const keys=['meshes','transformNodes','textures','materials','geometries','lights'];const counts=()=>Object.fromEntries(keys.map(k=>[k,scene[k].length]));
 const base=counts(),room={root:null,build(){const r=buildSmallWorldDistrict(scene,null,{reducedMotion:()=>true});const m=buildImportsExterior(scene);m.parent=r;return r;}};
 const zone=createFantasylandStreaming(scene,room,{resume(){},suspend(){},hiddenCount:0},{decide:(p,loaded,indoors)=>indoors?loaded:loaded?p.x<-24.5:p.x<-28});
 const shop={root:null,build:()=>buildImportsRoom(scene)};
 for(let i=0;i<2;i++){
  await zone.update({x:-29});assert(zone.loaded&&room.root.metadata.authored);const rear=counts();loadShopRoom(scene,shop);assert(shop.root);assert(scene.meshes.length>rear.meshes);unloadShopRoom(scene,shop);assert.deepEqual(counts(),rear);
  await zone.update({x:0},true);assert(zone.loaded);await zone.update({x:-23});assert(!zone.loaded);assert.deepEqual(counts(),base);assert(!existing.isDisposed());
  console.log('PASS',compact?'mobile':'desktop','district + shop load/release',i+1,'allocated',JSON.stringify(Object.fromEntries(keys.map(k=>[k,rear[k]-base[k]]))));
 }
 scene.dispose();eng.dispose();
}
