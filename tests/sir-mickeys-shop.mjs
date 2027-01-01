import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {stat,readFile} from 'node:fs/promises';
import {sirMickeysExterior,sirMickeysEntry,sirMickeysReturn,sirMickeysRoom,sirMickeysSpawn,sirMickeysAttendant,sirMickeysFixtures,sirMickeysBlocks,nearSirMickeysEntry,nearSirMickeysExit,sirMickeysCameraRadius,drawSirMickeysMap} from '../models/sir-mickeys/layout.js';
import {buildSirMickeysExterior} from '../models/sir-mickeys/exterior.js';
import {buildSirMickeysRoom} from '../models/sir-mickeys/room.js';
import {fantasylandBlocks,fantasylandBuildings} from '../models/fantasyland/layout.js';
import {SHOP_FOLLOW,shopFollowRadius,SHOP_TARGET_Y} from '../models/shop-camera/follow.js';
import {SIR_MICKEYS_ITEMS,sirMickeysCatalogue} from '../models/sir-mickeys/catalogue.js';
import {pinById} from "../models/pins/catalogue.js";
import {roomForWorld,inSocialRoom} from '../online/social-rooms.js';
import {shopForGuide,catalogueFor,stores,defaultShopTab} from '../ui/shop-catalogue.js';
import {loadShopRoom,unloadShopRoom,isolateShopMeshes} from '../models/shops/room-runtime.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const makeContext=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),measureText:()=>({width:10}),getImageData:()=>({data:new Uint8ClampedArray(16)})},{get(o,k){return o[k]??(()=>{})},set(o,k,v){o[k]=v;return true;}});
globalThis.OffscreenCanvas=class {constructor(w,h){this.width=w;this.height=h;this.ctx=makeContext()}getContext(){return this.ctx}};
assert(fantasylandBuildings.some(b=>b.id===sirMickeysExterior.id&&b.x===sirMickeysExterior.x&&b.z===sirMickeysExterior.z));
assert(fantasylandBlocks(sirMickeysExterior.x,sirMickeysExterior.z));
assert(nearSirMickeysEntry(sirMickeysReturn.x,sirMickeysReturn.z));
assert(!fantasylandBlocks(sirMickeysReturn.x,sirMickeysReturn.z));
assert(!fantasylandBlocks(sirMickeysEntry.x,sirMickeysEntry.z));
assert(!nearSirMickeysEntry(0,-124.2));
assert(!sirMickeysBlocks(sirMickeysSpawn.x,sirMickeysSpawn.z));assert(!nearSirMickeysExit(sirMickeysSpawn.x,sirMickeysSpawn.z));
assert(nearSirMickeysExit(920,10.5)&&!sirMickeysBlocks(920,10.5));
assert(roomForWorld({sirMickeys:{inside:true}})==='sir-mickeys');
assert(inSocialRoom({x:920,y:0,z:10.5},'sir-mickeys'));
assert(!inSocialRoom({x:934,y:0,z:0},'sir-mickeys'));
assert.deepEqual(SHOP_FOLLOW.sirMickeys.layout,sirMickeysRoom);
assert.equal(SHOP_FOLLOW.sirMickeys.bound(920,0,Math.PI,12),sirMickeysCameraRadius(920,0,Math.PI,12));
for(const beta of [1.08,1.25,1.40,1.7])for(const z of [-5,0,6.8]){const r=shopFollowRadius(SHOP_FOLLOW.sirMickeys,{x:920,y:0,z},Math.PI/2,beta);assert(SHOP_TARGET_Y+r*Math.cos(beta)<5.4,"camera below canopy");}
for(const f of sirMickeysFixtures)assert(sirMickeysBlocks(920+f.x,f.z),f.id+' collision');
// Carousel obstacle is local to the center: walking and camera orbit retain
// unobstructed passage either side; the camera cannot clip across the horse.
assert(sirMickeysBlocks(920,1));assert(!sirMickeysBlocks(923.1,1));
assert(sirMickeysCameraRadius(923.1,1,Math.PI,12)<1.5);
assert(sirMickeysCameraRadius(923.1,1,0,12)>8);

const todo=[[0,7]],seen=new Set(['0,7']);let counter=false,exit=false,left=false,right=false;
while(todo.length){const [x,z]=todo.shift();
 if(Math.abs(x)<1&&z<=-5&&Math.hypot(x,z-sirMickeysAttendant.z)<sirMickeysAttendant.range)counter=true;
 if(nearSirMickeysExit(920+x,z))exit=true;if(x<=-7&&z<0)left=true;if(x>=7&&z<0)right=true;
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Z=z+dz,k=X+','+Z;if(!seen.has(k)&&!sirMickeysBlocks(920+X,Z)){seen.add(k);todo.push([X,Z]);}}
}
assert(counter&&exit&&left&&right,'all four indoor destinations reachable');
const outside=[[0,-92]],visited=new Set(['0,-92']);let reach=false;
while(outside.length){const [x,z]=outside.shift();if(nearSirMickeysEntry(x,z)){reach=true;break;}
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Z=z+dz,k=X+','+Z;if(Z<=-92&&!visited.has(k)&&!fantasylandBlocks(X,Z)){visited.add(k);outside.push([X,Z]);}}
}
assert(reach,'castle/Fantasyland walk reaches Boutique');
assert.equal(defaultShopTab('sirMickeys'),'clothing');assert.equal(defaultShopTab('emporium'),'pins');assert.equal(shopForGuide(sirMickeysAttendant),'sirMickeys');assert.equal(stores.sirMickeys.name,'Sir Mickey’s Boutique');
const c=catalogueFor('sirMickeys',pinById,null);assert.equal(c.items.length,16);assert.equal(c.items.filter(i=>i.kind==='clothing').length,15);const knight=c.items.find(i=>i.id==='medieval-magic-mickey-knight-pin');assert(knight&&knight.kind==='pin'&&knight.price===150);
for(const [key,store] of Object.entries(stores))if(key!=='sirMickeys')assert(!catalogueFor(key,()=>null,null).items.some(i=>i.id.startsWith('sir-mickeys-')),key+' excludes exclusive premium stock');
for(const i of c.items.filter(i=>i.kind==='clothing')){assert.equal(i.price,SIR_MICKEYS_ITEMS[i.id][3]);assert.equal(i.kind,'clothing');const u=new URL(i.art);u.search='';const buf=await readFile(u);assert.equal(buf.subarray(8,12).toString(),'WEBP');assert((await stat(u)).size<50000);}
drawSirMickeysMap(new OffscreenCanvas(400,250),{x:920,z:7});
for(const mobile of [true,false]){
 globalThis.window={matchMedia:()=>({matches:mobile}),addEventListener(){},removeEventListener(){}};
 const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);
 const scene=new B.Scene(engine),outdoor=new B.TransformNode('fantasyland',scene),ext=buildSirMickeysExterior(scene,outdoor,{compact:mobile,lowMemory:mobile});
 assert.equal(ext.parent,outdoor);assert(ext.metadata.stats.triangles<50000);
 const sunlight=new B.HemisphericLight("outdoor-sun",B.Vector3.Up(),scene);
 const p=new B.TransformNode('player',scene),body=B.MeshBuilder.CreateBox('body',{},scene);body.parent=p;
 const room={root:null,build:()=>buildSirMickeysRoom(scene,{compact:mobile,lowMemory:mobile})};
 const counts=()=>Object.fromEntries(['meshes','transformNodes','lights','materials','multiMaterials','textures','geometries','skeletons','animationGroups','particleSystems'].map(k=>[k,scene[k].length]));
 const baseline=counts();
 for(let pass=0;pass<2;pass++){
  const r=loadShopRoom(scene,room);assert(r);r.setEnabled(true);
  if(mobile)assert(scene.textures.every(t=>{const q=t.getSize();return q.width<=256&&q.height<=256;}),"all boutique textures are <=256px");
  assert(sunlight.excludedMeshes.some(m=>r.getChildMeshes().includes(m)),"outdoor light excluded indoors");
  assert(r.metadata.stats.triangles<110000&&r.metadata.stats.vertices<150000&&r.metadata.stats.batches<40,JSON.stringify(r.metadata.stats));
  for(const m of [...r.getChildMeshes(),...ext.getChildMeshes()]){
   const v=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind);
   assert(v.every(Number.isFinite)&&n.every(Number.isFinite),m.name);
   assert(m.getIndices().every(i=>i>=0&&i<v.length/3),m.name);assert(!m.isPickable,m.name);
  }
  const restore=isolateShopMeshes(scene,room,p);assert(body.layerMask!==0);assert(ext.getChildMeshes().every(m=>m.layerMask===0));assert(r.getChildMeshes().every(m=>m.layerMask!==0));restore();
  const stats=r.metadata.stats;unloadShopRoom(scene,room);assert.deepEqual(counts(),baseline,'repeated room disposal');assert.equal(room.root,null);assert.equal(sunlight.excludedMeshes.length,0,'outdoor light exclusions cleaned');
  if(pass===0)console.log('PASS',mobile?'mobile':'desktop',ext.metadata.stats,stats);
 }
 scene.dispose();engine.dispose();
}
console.log('PASS actual shop geometry, collision-safe walk from castle to Boutique and all interior destinations, exclusive product art and prices, NPC/room scopes, camera, map and repeat load/unload');
