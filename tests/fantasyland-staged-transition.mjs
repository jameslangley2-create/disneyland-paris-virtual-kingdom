import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {loadStagedShopRoom,unloadShopRoom} from '../models/shops/room-runtime.js';
import {createFantasylandStreaming,captureFrontScenery} from '../models/fantasyland/zone-runtime.js';
import {buildZoneTrackedGuide,releaseZoneTrackedGuides} from '../models/park-guides/zone-lifecycle.js';
import {buildFantasylandForecourt} from '../models/fantasyland/forecourt.js';
import {buildSmallWorldDistrict} from '../models/small-world/builder.js';
import {buildPiratesPortal} from '../models/pirates-treasure/room.js';
import {buildJunglePortal} from '../models/jungle-cruise/dock.js';
import {buildImportsExterior} from '../models/small-world-imports/exterior.js';
import {buildSirMickeysExterior} from '../models/sir-mickeys/exterior.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const gradient={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
globalThis.window={innerWidth:390,matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const keys=['meshes','materials','textures','geometries','transformNodes','lights'];
const counts=s=>Object.fromEntries(keys.map(k=>[k,s[k].length]));
const e=new B.NullEngine(),s=new B.Scene(e);s.metadata={vkLowMemory:true};
let root,peer,peerTexture;
const frontMesh=B.MeshBuilder.CreateBox('front',{size:2},s);frontMesh.position.z=-12;
const shared=B.MeshBuilder.CreateBox('castle-seam',{size:2},s);shared.position.z=-82;
const player=new B.TransformNode('player',s);B.MeshBuilder.CreateBox('player-body',{size:1},s).parent=player;
const baseline=counts(s);
const makeRoom=()=>({root:null,buildStages:()=>[
 {label:'court',build(){root=new B.TransformNode('root',s);B.MeshBuilder.CreateBox('court',{size:1},s).parent=root;return root;}},
 {label:'district',build(rear){assert.equal(rear,root);const m=B.MeshBuilder.CreateBox('district',{size:1},s);m.parent=rear;m.material=new B.StandardMaterial('district-mat',s);}}
]});
const room=makeRoom(),progress=[];
let pauses=0;
await loadStagedShopRoom(s,room,{paint:async()=>{assert.equal(room.root,null,'partial land exposed');if(++pauses===1){peer=B.MeshBuilder.CreateBox('late-independent-peer',{size:1},s);peer.material=new B.StandardMaterial('late-independent-mat',s);peerTexture=new B.DynamicTexture('late-independent-tex',32,s,false);peer.material.diffuseTexture=peerTexture;}},progress:p=>progress.push(p)});
assert.equal(room.root,root);assert.equal(pauses,2);assert.deepEqual(progress.map(x=>x.completed),[1,2]);
unloadShopRoom(s,room);assert(!peer.isDisposed());assert(s.textures.includes(peerTexture),'unrelated texture created between phases disposed');
peer.material.dispose(false,true);peer.dispose();assert.deepEqual(counts(s),baseline);
console.log('PASS ownership scopes and unrelated peer/texture survival across yields');
let first=makeRoom(),second=makeRoom(),phase=0;
await assert.rejects(loadStagedShopRoom(s,first,{paint:async()=>{phase++;},validate:()=>{if(phase===1)throw Error('simulated context loss')}}),/simulated context loss/);
assert.equal(first.root,null);assert.deepEqual(counts(s),baseline);
second.buildStages=()=>[...makeRoom().buildStages(),{label:'failing-builder',build(){B.MeshBuilder.CreateBox('partial-failure',{size:1},s);throw Error('simulated partial build failure')}}];
await assert.rejects(loadStagedShopRoom(s,second),/simulated partial build/);assert.deepEqual(counts(s),baseline);
console.log('PASS rollback of completed and partially constructed stage resources');
const front=captureFrontScenery(s,player,[shared]);let now=0,lost=false,fail=0,loads=0,unloads=0;
const land=makeRoom(),stream=createFantasylandStreaming(s,land,front,{minimumMs:5000,now:()=>now,delay:async ms=>{assert(stream.busy);now+=ms;if(fail===0)lost=true;},validate:()=>{if(lost)throw Error('context reset')},onLoaded:()=>loads++,onUnloaded:()=>unloads++,failed:()=>fail++});
await stream.update(-89);assert.equal(fail,1);assert.equal(loads,1);assert.equal(unloads,1);assert(!stream.loaded&&!stream.busy);assert(frontMesh.isEnabled()&&shared.isEnabled());assert.deepEqual(counts(s),baseline);
lost=false;const pending=stream.update(-89);assert(stream.busy);assert.equal(stream.update(-90),pending);await pending;assert(stream.loaded&&!stream.busy&&!frontMesh.isEnabled());assert.equal(stream.update(-110),null);assert.equal(now,10000);await stream.update(-84);assert(!stream.loaded&&frontMesh.isEnabled());assert.deepEqual(counts(s),baseline);
console.log('PASS context reset during covered delay, safe rollback, re-entry and one 5s seam');
let releasePaint;const delayed=makeRoom();const aborted=createFantasylandStreaming(s,delayed,front,{paint:()=>new Promise(r=>{releasePaint=r})});const work=aborted.update(-89);await Promise.resolve();aborted.dispose();releasePaint();await work;assert(!aborted.loaded&&!aborted.busy&&frontMesh.isEnabled());assert.deepEqual(counts(s),baseline);
console.log('PASS cancellation cannot leave a partial rear land resident');
const placement={id:'test-staff',name:'Test Cast Member',x:0,z:20,look:{hairStyle:'bun'}},guides=buildZoneTrackedGuide(s,placement,()=>{const node=new B.TransformNode('guide',s),mesh=B.MeshBuilder.CreateBox('guide-mesh',{size:1},s);mesh.parent=node;mesh.material=new B.StandardMaterial('guide-cloth',s);mesh.actionManager=new B.ActionManager(s);return [{...placement,root:node,meshes:[mesh]}];}),queued=[];
assert.equal(guides.length,1);assert.equal(releaseZoneTrackedGuides(s,guides,queued),1);assert.equal(guides.length,0);assert.deepEqual(queued,[placement]);assert.equal(releaseZoneTrackedGuides(s,guides,queued),0);assert.deepEqual(counts(s),baseline);
console.log('PASS exact lazy guide disposal and requeue without duplicate placement');
// Run the actual low-memory builders under the same staged contract used by
// the game. The browser separately verifies real WebGL and texture decode.
let district=null,marks=[];
const actual={root:null,buildStages:()=>[
 {label:'court',build:()=>buildFantasylandForecourt(s,null,()=>true,{compact:true,lowMemory:true})},
 {label:'pirates',build:r=>{buildPiratesPortal(s,()=>{},{lowMemory:true}).parent=r}},
 {label:'jungle',build:r=>{buildJunglePortal(s,()=>{},{lowMemory:true}).parent=r}},
 {label:'small world',build:r=>{district=buildSmallWorldDistrict(s,null,{reducedMotion:()=>true,compact:true,lowMemory:true});district.parent=r}},
 {label:'imports',build:()=>{buildImportsExterior(s,{lowMemory:true}).parent=district}},
 {label:'sir mickey',build:r=>{buildSirMickeysExterior(s,r,{compact:true,lowMemory:true})}}
]};
for(let i=0;i<2;i++){
 marks=[];await loadStagedShopRoom(s,actual,{progress:p=>marks.push(p.label),paint:()=>Promise.resolve()});
 assert.equal(marks.length,6);assert(district?.parent===actual.root);
 const meshes=actual.root.getChildMeshes();const vertices=meshes.reduce((n,m)=>n+m.getTotalVertices(),0);
 // NullEngine reports its 512px dummy size for undecoded static WebPs;
 // use known authored dimensions and count unique internal textures.
 const seen=new Set(),artSeen=new Set();let bytes=0;
 for(const t of s.textures){const I=t.getInternalTexture?.()||t;if(seen.has(I))continue;seen.add(I);const z=t.getSize(),url=t.url||t.name||'';
  if(/\/art\/(court-setts-compact|green-crown|pink-crown|pink-blossoms-compact)\.webp/.test(url)){const k=url.split('/').pop().split('?')[0];if(artSeen.has(k))continue;artSeen.add(k);bytes+=256*256*4;continue;}
  bytes+=z.width*z.height*4*(t._texture?.generateMipMaps?4/3:1);}
 const texMiB=bytes/1048576;
 assert(vertices<320000,'compact rear vertices exceed budget');assert(texMiB<12,'compact rear texture budget exceeded');
 console.log('actual staged rear',i+1,{vertices,textureMiB:+texMiB.toFixed(2),stages:marks,counts:counts(s)});
 unloadShopRoom(s,actual);assert.deepEqual(counts(s),baseline);
}
s.dispose();e.dispose();console.log('PASS staged real compact Fantasyland twice, all resources return to baseline');
