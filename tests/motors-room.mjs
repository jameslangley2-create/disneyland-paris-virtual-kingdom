import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {motorsRoom,motorsSpawn,motorsReturn,motorsAttendant,motorsFixtures,motorsBlocks,nearMotorsEntry,nearMotorsExit,drawMotorsMap} from '../models/motors/layout.js';
import {mainStreetFacadeBlocks,mainStreetBuildings} from '../models/main-street/facade-layout.js';
import {buildMotorsRoom} from '../models/motors/room.js';
import {buildMotorsExterior} from '../models/motors/exterior.js';
import {buildMainStreetFacades} from '../models/main-street/facades.js';
import {roomForWorld,inSocialRoom} from '../online/social-rooms.js';
import {shopForGuide,stores} from '../ui/shop-catalogue.js';
import {inMainStreetMusicArea} from '../audio/room-music.js';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');
const canvas=require('@napi-rs/canvas');globalThis.OffscreenCanvas=class{constructor(w,h){return canvas.createCanvas(w,h);}};
const b=mainStreetBuildings.find(b=>b.id==='motors');assert(b);assert(nearMotorsEntry(motorsReturn.x,motorsReturn.z));assert(!mainStreetFacadeBlocks(motorsReturn.x,motorsReturn.z));assert(!nearMotorsEntry(0,-10.4));
assert(!motorsBlocks(motorsSpawn.x,motorsSpawn.z));assert(shopForGuide(motorsAttendant)==='motors');assert(stores.motors.name==='Main Street Motors');
assert(roomForWorld({motors:{inside:true}})==='motors');assert(inSocialRoom({x:800,y:0,z:10},'motors'));assert(!inSocialRoom({x:814,y:0,z:0},'motors'));
assert(inMainStreetMusicArea({entered:true,indoors:true,room:'motors'}));assert(!inMainStreetMusicArea({entered:true,indoors:true,room:'motors',hidden:true}));
for(const f of motorsFixtures)assert(motorsBlocks(motorsRoom.x+f.x,f.z),f.id+' collision is solid');
assert(!nearMotorsExit(motorsSpawn.x,motorsSpawn.z));
assert(nearMotorsExit(800,10.5));assert(!motorsBlocks(800,10.5));
// Breadth first navigation from spawn to the merchandise counter, both aisle
// sides and exit, using the actual room collision predicate.
const todo=[[0,4]],seen=new Set(['0,4']);let counter=false,exit=false,left=false,right=false;
while(todo.length){const [x,z]=todo.shift();
 if(Math.abs(x)<1&&z<=-5)counter=true;if(nearMotorsExit(800+x,z))exit=true;if(x<=-8&&z<0)left=true;if(x>=8&&z<0)right=true;
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Z=z+dz,k=X+','+Z;if(!seen.has(k)&&!motorsBlocks(800+X,Z)){seen.add(k);todo.push([X,Z]);}}
}
assert(counter&&exit&&left&&right,'all four guest destinations reachable');
drawMotorsMap(canvas.createCanvas(400,250),{x:800,z:0});
for(const mobile of [true,false]){
 globalThis.window={matchMedia:()=>({matches:mobile}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),s=new B.Scene(e),r=buildMotorsRoom(s),f=buildMotorsExterior(s,null,{x:-14.05,z:b.z,yaw:Math.PI/2,width:b.halfD*2-.075});
 assert(r.metadata.authored&&r.metadata.walkable&&r.metadata.clothingRacks===3);assert(f.metadata.openDoor&&f.metadata.windowMotorcar);assert(r.metadata.vertices<180000&&f.metadata.vertices<50000);
 for(const m of [...r.getChildMeshes(),...f.getChildMeshes()]){
  const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind);
  assert(p?.every(Number.isFinite)&&n?.every(Number.isFinite),m.name);assert(m.getIndices()?.every(i=>i>=0&&i<p.length/3));assert(!m.isPickable);
 }
 console.log('PASS',mobile?'mobile':'desktop','motors mesh topology, authored motorcar, rack displays',r.metadata,f.metadata,'mesh count',r.getChildMeshes().length+f.getChildMeshes().length);s.dispose();e.dispose();
}
console.log('PASS Motors connected aisle/exit/counter/entry, collision footprints, map, staff shop, social bounds and Main Street music');
