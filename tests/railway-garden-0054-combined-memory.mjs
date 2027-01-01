import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {buildSmallWorldDistrict} from '../models/small-world/builder.js';
import {buildFantasylandForecourt} from '../models/fantasyland/forecourt.js';
import {buildImportsExterior} from '../models/small-world-imports/exterior.js';
import {buildSirMickeysExterior} from '../models/sir-mickeys/exterior.js';
import {buildFantasylandRailroadStation} from '../models/railroad/stations.js';
import {buildHiddenMickeyMarkers} from '../models/hidden-mickey/markers.js';
import {loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
import {fantasylandRenderProfile} from '../models/fantasyland/render-profile.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
globalThis.window={innerWidth:390,matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const eng=new B.NullEngine(),scene=new B.Scene(eng);const p=fantasylandRenderProfile(scene,{compact:true,lowMemory:true});assert(p.lowMemory&&p.textureCap<=256);
function metrics(){
 const textureSet=new Set(),textureKeys=new Set();let bytes=0,staticBytes=0;
 for(const t of scene.textures){const I=t.getInternalTexture?.()||t;if(textureSet.has(I))continue;textureSet.add(I);let size=t.getSize?.()||{width:0,height:0};
  // NullEngine may not decode static WebP; use the known exact 256px compact
  // art dimensions rather than pretending these GPU bytes are zero.
  const url=t.url||t.name||'',isArt=/\/art\/(court-setts-compact|green-crown|pink-crown|green-leaves-compact|pink-blossoms-compact)\.webp/.test(url);
  if(isArt){const key=url.split('/').pop().split('?')[0];if(textureKeys.has(key))continue;textureKeys.add(key);staticBytes+=256*256*4;continue;}
  bytes+=(size.width||0)*(size.height||0)*(t._texture?.generateMipMaps?4/3:1)*4;
 }
 return {meshes:scene.meshes.length,nodes:scene.meshes.length+scene.transformNodes.length,materials:scene.materials.length,textures:scene.textures.length,textureBytes:Math.round(bytes+staticBytes),textureMiB:+((bytes+staticBytes)/1048576).toFixed(2),vertices:scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),triangles:scene.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),heapMiB:+(process.memoryUsage().heapUsed/1048576).toFixed(2)};
}
global.gc?.();const base=metrics(),timer=performance.now();
let station;const room={root:null,build:()=>{
 const a=buildFantasylandForecourt(scene,null,()=>true,{compact:true,lowMemory:true});console.log('court',metrics());
 const b=buildSmallWorldDistrict(scene,null,{reducedMotion:()=>true,compact:true,lowMemory:true});b.parent=a;console.log('district',metrics());
 const imports=buildImportsExterior(scene,{lowMemory:true});imports.parent=b;buildSirMickeysExterior(scene,a,{compact:true,lowMemory:true});station=buildFantasylandRailroadStation(scene,a,{compact:true});buildHiddenMickeyMarkers(scene,'rear',{parent:a,settle:false});
 return a;
}};
for(let cycle=0;cycle<2;cycle++){
 loadShopRoom(scene,room);const far=metrics();assert(station.stationDetailController.mode==='far');assert(station.stationDetailController.ensureNear());const complete=metrics();console.log('COMBINED FAR',far.vertices,far.textureBytes,'NEAR',complete.vertices,complete.textureBytes);
 assert(far.vertices<=280000&&far.textureBytes<=10000000);
 station.stationDetailController.update({x:1000,z:1000});const farAgain=metrics(),keys=['meshes','nodes','materials','textures','textureBytes','vertices','triangles'];for(const k of keys)assert.equal(farAgain[k],far[k],k);
 assert(station.stationDetailController.ensureNear());
 // Conservative *no hardware instancing* NullEngine fallback budget, in
 // addition to the actual iPhone-profile WebGL test.
 assert(complete.vertices<=280000,'compact fallback exceeds 280k vertices: '+complete.vertices);
 assert(complete.textureBytes<=10000000,'compact rear textures exceed 10 MB: '+complete.textureBytes);
 assert.equal(scene.lights.length,0,'compact scene creates no extra lights');
 for(const m of scene.meshes){const p=m.getVerticesData(B.VertexBuffer.PositionKind),idx=m.getIndices();if(p)assert(p.every(Number.isFinite),'nonfinite '+m.name);if(idx)assert(idx.every(i=>i>=0&&i<m.getTotalVertices()),'bad index '+m.name);}
 unloadShopRoom(scene,room);global.gc?.();const after=metrics();console.log('unloaded',after);assert.equal(after.meshes,base.meshes);assert.equal(after.materials,base.materials);assert.equal(after.textures,base.textures);assert.equal(after.nodes,base.nodes);
}
scene.dispose();eng.dispose();console.log('PASS exact combined Build0054 outdoor rear stages including actual Railroad and Hidden Mickey, excluding relocated gallery portals; compact budget and two load/unload cycles');
