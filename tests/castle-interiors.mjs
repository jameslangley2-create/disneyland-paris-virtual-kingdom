import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildCastleGallery,buildDragonCavern} from '../models/castle/interior.js';
import {castleGalleryRoom,dragonCavernRoom,castleGallerySpawn,castleGalleryReturnFromCavern,dragonCavernSpawn,nearCastleGalleryExit,nearCastleGalleryRearExit,nearDragonCavernExit,castleGalleryBlocks,dragonCavernBlocks,castleGalleryCameraRadius,dragonCavernCameraRadius,drawCastleGalleryMap,drawDragonCavernMap} from '../models/castle/interior-layout.js';
const require=createRequire(import.meta.url);globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');const B=BABYLON;
const gradient={addColorStop(){}},ctx=new Proxy({}, {get:(t,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:k==='measureText'?s=>({width:s.length*7}):t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const check=(room,spawn,blocks,goals)=>{
 const step=.40,queue=[[spawn.x,spawn.z]],seen=new Set(),found=goals.map(()=>false);assert(!blocks(spawn.x,spawn.z),'spawn blocked '+JSON.stringify(spawn));
 while(queue.length&&!found.every(Boolean)){const [x,z]=queue.shift(),s=[Math.round((x-spawn.x)/step),Math.round((z-spawn.z)/step)].join(',');if(seen.has(s)||blocks(x,z))continue;seen.add(s);goals.forEach((g,i)=>{if(g(x,z))found[i]=true;});for(const [a,b] of [[step,0],[-step,0],[0,step],[0,-step]])queue.push([x+a,z+b]);}
 assert(found.every(Boolean),'BFS did not reach all portals '+found+' '+JSON.stringify(spawn));return seen.size;
};
assert(!castleGalleryBlocks(castleGalleryReturnFromCavern.x,castleGalleryReturnFromCavern.z));
assert(check(castleGalleryRoom,castleGallerySpawn,castleGalleryBlocks,[nearCastleGalleryExit,nearCastleGalleryRearExit]));
assert(check(castleGalleryRoom,castleGalleryReturnFromCavern,castleGalleryBlocks,[nearCastleGalleryExit,nearCastleGalleryRearExit]));
assert(check(dragonCavernRoom,dragonCavernSpawn,dragonCavernBlocks,[nearDragonCavernExit,(x,z)=>x>378&&z<-9,(x,z)=>x<352&&z<-9]));
assert(!castleGalleryBlocks(310,-10));assert(castleGalleryBlocks(314.2,-10));assert(dragonCavernBlocks(365,-2));assert(!dragonCavernBlocks(365,2));
for(const [fn,fnBlock,room] of [[castleGalleryCameraRadius,castleGalleryBlocks,castleGalleryRoom],[dragonCavernCameraRadius,dragonCavernBlocks,dragonCavernRoom]])for(let x=room.x-room.halfW+1.7;x<room.x+room.halfW-1.7;x+=1.7)for(let z=-room.halfD+1.5;z<room.halfD-1.5;z+=1.7){if(fnBlock(x,z))continue;for(let a=0;a<6.3;a+=.21){const r=fn(x,z,a,8);assert(Number.isFinite(r)&&r>=.65&&r<=8.001);}}
drawCastleGalleryMap({width:180,height:180,getContext:()=>ctx},castleGallerySpawn,1,true);drawDragonCavernMap({width:760,height:650,getContext:()=>ctx},dragonCavernSpawn,1,false);
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const e=new B.NullEngine(),s=new B.Scene(e),gallery=buildCastleGallery(s,null),cave=buildDragonCavern(s,null);
 assert(!gallery.root.isEnabled()&&!cave.root.isEnabled(),'rooms default disabled');
 for(const [r,room] of [[gallery,castleGalleryRoom],[cave,dragonCavernRoom]]){
  assert(r.root.metadata.walkable);assert(r.root.metadata.vertices<150000,'vertex budget');
  for(const m of r.root.getChildMeshes()){
   const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind);
   assert(p&&p.every(Number.isFinite)&&n.every(Number.isFinite),m.name+' invalid geometry');
   assert(m.material,m.name+' missing material');assert(!m.isPickable);
   m.computeWorldMatrix(true);
   for(let i=0;i<p.length;i+=3){const v=B.Vector3.TransformCoordinates(B.Vector3.FromArray(p,i),m.getWorldMatrix());assert(Math.abs(v.x-room.x)<room.halfW+2.1&&Math.abs(v.z-room.z)<room.halfD+2.1&&v.y<14.7&&v.y>-3.4,m.name+' outside room '+v.asArray());}
  }
 }
 for(const l of s.lights){assert(l.includedOnlyMeshes?.length,'light must be scoped');assert(l.parent===gallery.root||l.parent===cave.root);}
 cave.root.setEnabled(true);cave.inside=true;cave.update(.10,false);const head=s.getTransformNodeByName('sleeping-dragon-head'),before=head.rotation.asArray();cave.update(.10,false);assert.notDeepEqual(before,head.rotation.asArray());cave.update(.1,true);assert.deepEqual(head.rotation.asArray(),[0,0,0]);
 console.log('PASS',compact?'mobile':'desktop',JSON.stringify(gallery.root.metadata),JSON.stringify(cave.root.metadata));s.dispose();e.dispose();
}
console.log('PASS BFS both gallery exits and cavern viewing sides; camera radius; rotated maps; scoped lights; idle motion preference');
