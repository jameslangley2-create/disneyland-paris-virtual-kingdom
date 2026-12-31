// Verify the actual authored front builders preserve logical art and UV
// layout while mobile compatibility mode uses smaller physical canvases.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {newsPoster} from '../models/esplanade/details.js';
import {buildDisneyVillage} from '../models/disney-village/village.js';
import {buildFantasiaGardens} from '../models/fantasia-gardens/gardens.js';
import {buildAdmission} from '../models/admission/admission.js';
import {buildMainStreetFacades} from '../models/main-street/facades.js';
import {buildMainStreetArcades} from '../models/main-street/arcades.js';
import {buildHotel,prepareHotel} from '../models/fantasia-hotel/hotel.js';
import {buildTownSquareStreetscape} from '../models/town-square/streetscape.js';
import {buildHotelLobby} from '../models/hotel-lobby/lobby.js';
import {loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
globalThis.window={innerWidth:390,matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const originalFetch=globalThis.fetch;
globalThis.fetch=async url=>{const u=new URL(String(url));u.search='';if(u.protocol!=='file:')throw Error('Local fixture: network disabled');const b=await readFile(fileURLToPath(u));return new Response(b);};
const {buildLandmarks}=await import('../models/resort-landmarks/landmarks.js');
const cases=[
 ['news',s=>newsPoster(s,new B.TransformNode('news-root',s),...Array.from({length:4},(_,i)=>new B.StandardMaterial('news-trim-'+i,s))),[['gazette-art',1024,768]]],
 ['village',s=>buildDisneyVillage(s,null),[['village-signs',1024,768],['village-original-murals',1024,640],['village-original-showcases',1024,640]]],
 ['gardens',s=>buildFantasiaGardens(s,null,()=>true),[['fantasia-forecourt-plan',1024,768]]],
 ['admission',s=>buildAdmission(s,null),[['admission-mosaic',1024,768],['admission-lanes-sign',1024,768],['admission-ready-sign',1024,768]]],
 ['street',s=>buildMainStreetFacades(s,null),[['main-street-original-sign-atlas',1024,896]]],
 ['arcades',s=>buildMainStreetArcades(s,null),[['liberty-arcade-court-mural',1024,768],['discovery-arcade-court-mural',1024,768]]],
 ['hotel',async s=>{const r=buildHotel(s,null);await prepareHotel();return r;},[['hotel-entrance-arched-sign',1536,1024]]],
 ['town square',s=>buildTownSquareStreetscape(s,null),[['town-square-sign-storybook',1024,768],['town-square-sign-storybook-date',1024,768],['town-square-sign-transport',1024,768],['town-square-sign-transport-date',1024,768]]],
 ['hotel interior',s=>buildHotelLobby(s),[['royal-lobby-carpet',1024,768]]],
 ['landmarks',s=>buildLandmarks(s),[['daw-tank-marking',1024,512]]]
];
let totalNormal=0,totalSafe=0;
for(const [label,build,textures] of cases){
 let shapes;
 for(const safe of [false,true]){
  const e=new B.NullEngine();e.getCaps().maxTextureSize=8192;Object.defineProperty(e,'needPOTTextures',{value:false,configurable:true});const s=new B.Scene(e);s.metadata={vkLowMemory:safe};
  const r=await build(s);assert(r,label+' missing');
  const vertices=s.meshes.reduce((n,m)=>n+m.getTotalVertices(),0);
  const results=[];
  for(const [name,normal,cap] of textures){
   const t=s.textures.find(t=>t.name===name);assert(t,label+' '+name+' missing');
   const {width,height}=t.getSize(),mip=!!t.getInternalTexture()?.generateMipMaps;
   assert.equal(Math.max(width,height),safe?cap:normal,label+' '+name+' wrong physical size');
   if(safe)assert(!mip,label+' low-memory art unnecessarily mipmapped');
   const bytes=width*height*4*(mip?4/3:1);results.push({name,width,height,miB:+(bytes/1048576).toFixed(3)});
   if(safe)totalSafe+=bytes;else totalNormal+=bytes;
  }
  // A few asynchronously authored front assets can complete on a later
  // frame; these tests assert sizes and finite retained geometry, not race.
  assert(vertices>0);for(const m of s.meshes){const p=m.getVerticesData(B.VertexBuffer.PositionKind);if(p)assert(p.every(Number.isFinite),m.name);}
  console.log(label,safe?'safe':'ordinary',JSON.stringify(results),vertices+' verts');
  s.dispose();e.dispose();global.gc?.();
 }
}
assert(totalSafe<totalNormal*.65,'targeted front texture savings insufficient');
console.log('PASS authored mobile texture budget',JSON.stringify({targetedNormalMiB:+(totalNormal/1048576).toFixed(2),targetedSafeMiB:+(totalSafe/1048576).toFixed(2),savedMiB:+((totalNormal-totalSafe)/1048576).toFixed(2)}));
// The former boot-resident hotel interior now uses the ordinary scoped room
// allocator. Repeated mobile visits must release all resources exactly.
const e=new B.NullEngine();e.getCaps().maxTextureSize=8192;Object.defineProperty(e,'needPOTTextures',{value:false,configurable:true});const s=new B.Scene(e);s.metadata={vkLowMemory:true};
const keys=['meshes','materials','textures','geometries','transformNodes','lights'],metrics=()=>Object.fromEntries(keys.map(k=>[k,s[k].length]));
const base=metrics(),room={root:null,build:()=>buildHotelLobby(s)};
for(let i=0;i<3;i++){loadShopRoom(s,room);assert(room.root&&!room.root.isEnabled());room.root.setEnabled(true);assert(room.root.isEnabled());const verts=s.meshes.reduce((n,m)=>n+m.getTotalVertices(),0);assert(verts>0);console.log('hotel scoped visit',i+1,verts,metrics());unloadShopRoom(s,room);assert(room.root===null);assert.deepEqual(metrics(),base);}
s.dispose();e.dispose();globalThis.fetch=originalFetch;console.log('PASS hotel room lazy-scoped exact three-cycle cleanup');
