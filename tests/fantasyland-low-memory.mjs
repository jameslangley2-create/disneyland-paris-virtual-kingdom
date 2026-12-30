import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildSmallWorldDistrict} from '../models/small-world/builder.js';
import {buildFantasylandForecourt} from '../models/fantasyland/forecourt.js';
import {buildPiratesPortal} from '../models/pirates-treasure/room.js';
import {buildJunglePortal} from '../models/jungle-cruise/dock.js';
import {buildImportsExterior} from '../models/small-world-imports/exterior.js';
import {buildLandscapeBelts} from '../models/park-landscape/landscape.js';
import {buildImportsRoom} from '../models/small-world-imports/room.js';
import {createFantasylandStreaming,captureFrontScenery} from '../models/fantasyland/zone-runtime.js';
import {loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
import {fantasylandBlocks,snowWhiteEntrance,snowWhiteReturn,fantasylandCarousel} from '../models/fantasyland/layout.js';
import {importsEntry,importsReturn} from '../models/small-world-imports/layout.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
globalThis.window={innerWidth:390,matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const keys=['meshes','materials','textures','geometries','transformNodes','lights'];const counts=s=>Object.fromEntries(keys.map(k=>[k,s[k].length]));
const measure=(s,before)=>{const meshes=s.meshes.filter(m=>!before.meshes.has(m)),textures=s.textures.filter(t=>!before.textures.has(t));return {vertices:meshes.reduce((sum,m)=>sum+m.getTotalVertices(),0),triangles:meshes.reduce((sum,m)=>sum+m.getTotalIndices()/3,0),textureMiB:textures.reduce((sum,t)=>{const v=t.getSize();return sum+v.width*v.height*(t._texture?.generateMipMaps?4/3:1)*4},0)/1048576,materials:s.materials.length-before.materialsCount};};
const makeScene=(lowMemory)=>{const e=new B.NullEngine(),s=new B.Scene(e),frontMesh=B.MeshBuilder.CreateBox('front-park',{size:2},s),castle=B.MeshBuilder.CreateBox('castle',{size:2},s);frontMesh.position.z=-10;castle.position.z=-81;const player=new B.TransformNode('guest',s);const part=B.MeshBuilder.CreateBox('guest-body',{size:1},s);part.parent=player;const front=captureFrontScenery(s,player,[castle]);let failure=false,district;
 const room={root:null,build(){assert(!frontMesh.isEnabled(),'front suspended before allocation');const r=buildFantasylandForecourt(s,null,()=>true,{compact:true,lowMemory});district=buildSmallWorldDistrict(s,null,{reducedMotion:()=>true,compact:true,lowMemory});district.parent=r;for(const p of [buildPiratesPortal(s,()=>{},{lowMemory}),buildJunglePortal(s,()=>{},{lowMemory}),buildImportsExterior(s,{lowMemory})])p.parent=r;buildLandscapeBelts(s,'court',{compact:true,lowMemory,parent:r});if(failure)throw Error('test rollback');return r;}};
 const stream=createFantasylandStreaming(s,room,front,{onUnloaded:()=>{district=null;},failed:()=>{}});
 return {e,s,frontMesh,castle,player,part,room,stream,fail:v=>failure=v,district:()=>district};};
let baseline,low;
for(const lowMemory of [false,true]){const o=makeScene(lowMemory),{s,e,frontMesh,castle,part,room,stream}=o,base=counts(s),before={meshes:new Set(s.meshes),textures:new Set(s.textures),materialsCount:s.materials.length};
 for(let i=0;i<3;i++){
  await stream.update(-89);assert(stream.loaded);assert(!frontMesh.isEnabled());assert(castle.isEnabled()&&part.isEnabled());
  const metrics=measure(s,before);if(!lowMemory)baseline=metrics;else low=metrics;
  assert.equal(room.root.getChildren().find(x=>x.name==='fantasyland-lancelot-carousel').metadata.horses,lowMemory?8:12);
  const district=o.district();assert(district);const after=counts(s);
  for(const z of [-96,-106,-125,-91]){await stream.update(z);assert.equal(o.district(),district);assert.deepEqual(counts(s),after);}
  const shop={root:null,build:()=>buildImportsRoom(s)};loadShopRoom(s,shop);await stream.update(0,true);assert(stream.loaded);unloadShopRoom(s,shop);assert.deepEqual(counts(s),after);
  await stream.update(-84);assert(!stream.loaded);assert(frontMesh.isEnabled());assert.deepEqual(counts(s),base);
 }
 o.fail(true);await stream.update(-89);assert(!stream.loaded&&frontMesh.isEnabled());assert.deepEqual(counts(s),base);
 e.dispose();
}
assert(low.vertices<baseline.vertices*.6);assert(low.triangles<baseline.triangles*.6);assert(low.textureMiB<10&&low.textureMiB<baseline.textureMiB*.4);assert(low.materials<baseline.materials*.7);
assert(!fantasylandBlocks(snowWhiteEntrance.x,snowWhiteEntrance.z));assert(!fantasylandBlocks(snowWhiteReturn.x,snowWhiteReturn.z));assert(fantasylandBlocks(fantasylandCarousel.x,fantasylandCarousel.z));assert(!fantasylandBlocks(importsEntry.x,importsEntry.z));assert(!fantasylandBlocks(importsReturn.x,importsReturn.z));
console.log('PASS exact repeated rear release/rollback, unchanged seamless Small World and Imports access, front disabled before allocate, low-memory budget',JSON.stringify({baseline,low}));
