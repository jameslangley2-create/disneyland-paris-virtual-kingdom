import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildFantasylandForecourt} from '../models/fantasyland/forecourt.js';
import {buildPiratesPortal} from '../models/pirates-treasure/room.js';
import {buildJunglePortal} from '../models/jungle-cruise/dock.js';
import {captureFrontScenery,createFantasylandStreaming,desiredFantasylandZone} from '../models/fantasyland/zone-runtime.js';
import {fantasylandBounds,fantasylandCarousel,fantasylandBenches,fantasylandBlocks,snowWhiteEntrance} from '../models/fantasyland/layout.js';
import {piratesReturn,piratesPortalBlocks} from '../models/pirates-treasure/layout.js';
import {dockReturn,dockBlocks} from '../models/jungle-cruise/dock-layout.js';
import {standPosition} from '../park-collision.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class {constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const keys=['meshes','transformNodes','materials','textures','geometries','lights'];const counts=s=>Object.fromEntries(keys.map(k=>[k,s[k].length]));
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),s=new B.Scene(e),player=new B.TransformNode('player',s);
 const front=B.MeshBuilder.CreateBox('front',{size:2},s);front.position.z=-10;const castle=B.MeshBuilder.CreateBox('castle',{size:2},s);castle.position.z=-81;
 const shared=new B.TransformNode('shared-castle',s);const architecturalDetail=B.MeshBuilder.CreateBox('shared-castle-facade',{size:1},s);architecturalDetail.parent=shared;architecturalDetail.position.z=-10;
 const hidden=B.MeshBuilder.CreateBox('disabled',{size:2},s);hidden.position.z=-10;hidden.setEnabled(false);
 const part=B.MeshBuilder.CreateBox('avatar',{size:1},s);part.parent=player;const f=captureFrontScenery(s,player,[shared]);let portals=[],load=0,unload=0,fail=0,events=[],broken=false;
 const room={root:null,build(){const r=buildFantasylandForecourt(s,null,()=>true);if(broken)throw Error('simulated build error');portals=[buildPiratesPortal(s),buildJunglePortal(s)];for(const p of portals)p.parent=r;return r;}};
 const z=createFantasylandStreaming(s,room,f,{before:r=>events.push(r?'enter':'leave'),after:()=>events.push('ready'),onLoaded:()=>load++,onUnloaded:()=>{portals=[];unload++;},failed:(error)=>{console.log('transition failed',error.stack);fail++;}});
 const base=counts(s);
 assert.equal(z.update(0),null);assert.equal(z.loaded,false);assert.deepEqual(counts(s),base);
 for(let i=0;i<3;i++){
  const start=z.update(-88.5);assert(z.busy);assert.equal(z.update(-90),start);await start;assert(z.loaded);assert.equal(z.hiddenCount,1);assert(!front.isEnabled());assert(castle.isEnabled());assert(architecturalDetail.isEnabled());assert(part.isEnabled());assert(!hidden.isEnabled());
  assert.equal(portals.length,2);assert(room.root.metadata.lancelotScenery);assert.equal(room.root.getChildren().find(x=>x.name==='fantasyland-lancelot-carousel').metadata.horses,compact?12:16);
  for(const m of room.root.getChildMeshes()){const v=m.getVerticesData(B.VertexBuffer.PositionKind);assert(v&&v.every(Number.isFinite),m.name);}
  assert(z.update(-85.8)===null);assert(z.loaded);assert(z.update(20,true)===null);assert(z.loaded);
  const active=counts(s);await z.update(-85);assert(!z.loaded);assert(front.isEnabled());assert(!hidden.isEnabled());assert.deepEqual(counts(s),base,'resource leak after zone return '+JSON.stringify({active,base,actual:counts(s)}));
  console.log('PASS',compact?'mobile':'desktop','crossing',i+1,'rear assets',JSON.stringify(Object.fromEntries(keys.map(k=>[k,active[k]-base[k]]))));
 }
 broken=true;await z.update(-93);assert(!z.loaded);assert(front.isEnabled());assert.equal(fail,1);assert.deepEqual(counts(s),base);
 broken=false;await z.update(-93);assert(z.loaded);await z.update(-83);assert.deepEqual(counts(s),base);
 assert.equal(load,4);assert.equal(unload,5);s.dispose();e.dispose();
}
const blocked=(x,z)=>fantasylandBlocks(x,z)||piratesPortalBlocks(x,z)||dockBlocks(x,z);
assert(blocked(fantasylandCarousel.x,fantasylandCarousel.z));for(const p of [piratesReturn,dockReturn,snowWhiteEntrance])assert(!blocked(p.x,p.z));
for(const b of fantasylandBenches)for(const slot of b.slots){const p=standPosition(b,slot);assert(!blocked(p.x,p.z),b.id);}
const q=[[0,-92]],seen=new Set(['0,-92']);while(q.length){const [x,z]=q.shift();for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const a=x+dx,b=z+dz,key=a+','+b;if(a< fantasylandBounds.minX||a>fantasylandBounds.maxX||b> fantasylandBounds.maxZ||b< fantasylandBounds.minZ||seen.has(key)||blocked(a,b))continue;seen.add(key);q.push([a,b]);}}
for(const p of [piratesReturn,dockReturn,snowWhiteEntrance])assert(seen.has(Math.round(p.x*4)/4+','+Math.round(p.z*4)/4));for(const b of fantasylandBenches)assert(seen.has(Math.round(standPosition(b,0).x*4)/4+','+Math.round(standPosition(b,0).z*4)/4));
console.log('PASS reachable Snow White, pirates, safari dock, courtyard benches and preserved tunnel; load/rollback/release and hysteresis');
