import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildSmallWorldDistrict} from '../models/small-world/builder.js';
import {buildFantasylandForecourt} from '../models/fantasyland/forecourt.js';
import {buildImportsExterior} from '../models/small-world-imports/exterior.js';
import {buildImportsRoom} from '../models/small-world-imports/room.js';
import {buildLandscapeBelts} from '../models/park-landscape/landscape.js';
import {createFantasylandStreaming} from '../models/fantasyland/zone-runtime.js';
import {loadShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 globalThis.window={innerWidth:compact?390:1200,matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const eng=new B.NullEngine(),scene=new B.Scene(eng),existing=B.MeshBuilder.CreateBox('castle',{},scene);const keys=['meshes','transformNodes','textures','materials','geometries','lights'];const counts=()=>Object.fromEntries(keys.map(k=>[k,scene[k].length]));
 let clock=0,loaded=0,unloaded=0,delayEvents=[],east=null;
 const base=counts(),room={root:null,build(){const r=buildFantasylandForecourt(scene,null,()=>true);east=buildSmallWorldDistrict(scene,null,{reducedMotion:()=>true});east.parent=r;const m=buildImportsExterior(scene);m.parent=east;buildLandscapeBelts(scene,'court',{parent:r,compact});return r;}};
 const zone=createFantasylandStreaming(scene,room,{resume(){},suspend(){},hiddenCount:0},{minimumMs:rear=>rear?2500:850,now:()=>clock,delay:async ms=>{assert(zone.busy);delayEvents.push(ms);clock+=ms},onLoaded:()=>loaded++,onUnloaded:()=>{unloaded++;east=null}});
 const shop={root:null,build:()=>buildImportsRoom(scene)};
 for(let i=0;i<2;i++){
  const before=clock;await zone.update(-89);assert(zone.loaded&&room.root.metadata.authored&&east.metadata.authored);assert.equal(clock-before,2500);const rear=counts();const sameEast=east;
  // Moving across the wide promenade does not trigger a second load/release.
  for(const z of [-105,-114,-130,-105,-92]){assert.equal(zone.update(z),null);assert.equal(east,sameEast);assert.equal(loaded,i+1);}
  loadShopRoom(scene,shop);assert(shop.root);assert(scene.meshes.length>rear.meshes);await zone.update(0,true);assert(zone.loaded);unloadShopRoom(scene,shop);assert.deepEqual(counts(),rear);
  const leave=clock;await zone.update(-84);assert(!zone.loaded);assert.equal(east,null);assert.equal(clock-leave,850);assert.deepEqual(counts(),base);assert(!existing.isDisposed());assert.equal(unloaded,i+1);
  console.log('PASS',compact?'mobile':'desktop','whole-land load, seamless east travel, held screen, shop, exact release',i+1,JSON.stringify(Object.fromEntries(keys.map(k=>[k,rear[k]-base[k]]))));
 }
 scene.dispose();eng.dispose();
}
