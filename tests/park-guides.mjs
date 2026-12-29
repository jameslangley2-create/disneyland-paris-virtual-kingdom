import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {guideLayout,guideBlocks,nearestGuide,guideDirections,guideInRange} from '../models/park-guides/layout.js';
import {buildParkGuides,updateParkGuides} from '../models/park-guides/guides.js';
import {createExplorer} from '../avatar.js';
import {fantasiaBlocks,atAdmission} from '../models/fantasia-gardens/layout.js';
import {townSquareBlocks} from '../models/town-square/layout.js';
import {atBoundary} from '../perimeter.js';
import {gardenFootprints,gardenFixtures,promenadeBenches,promenadeBoxes,promenadeCircles,boxBlocks,circleBlocks} from '../park-collision.js';
const blocked=(x,z)=>atBoundary(x,z)||fantasiaBlocks(x,z)||townSquareBlocks(x,z)||
  [...gardenFootprints,...promenadeBenches,...promenadeBoxes].some(b=>boxBlocks(b,x,z))||
  [...gardenFixtures,...promenadeCircles].some(b=>!(b.x>0&&b.z===30)&&circleBlocks(b,x,z));
for(const g of guideLayout){
  assert(guideBlocks(guideLayout,g.x,g.z));
  for(let k=0;k<16;k++){const a=k*Math.PI/8;assert(!blocked(g.x+Math.cos(a)*g.r,g.z+Math.sin(a)*g.r),g.id+" footprint overlaps scenery");}
  const visitor={x:g.x,z:g.z+1.2,y:0};assert(nearestGuide(guideLayout,visitor,true)?.id===g.id);
  assert(!guideInRange(g,{...visitor,z:g.z+10},true));
}
assert.equal(nearestGuide(guideLayout,{x:-6.1,z:30.2,y:0},false),null);
assert(!guideBlocks(guideLayout,0,53));
for(let z=28.0;z<=84;z+=.25)assert(!guideBlocks(guideLayout,0,z),"guide must not block central circulation");
for(const side of [-1,1]){
 const q=[[0,83]],seen=new Set(["0,83"]);let reached=false;
 while(q.length){const [x,z]=q.shift();if(Math.abs(x)<2&&z===49){reached=true;break;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,k=a+","+b;
   if(a*side<0||Math.abs(a)>34||b<48||b>84||seen.has(k)||blocked(a,b)||guideBlocks(guideLayout,a,b))continue;
   seen.add(k);q.push([a,b]);}}
 assert(reached,"garden route remains open with guides "+side);
 for(let z=11;z<29;z+=.25)assert(!guideBlocks(guideLayout,side*5.3,z),"Town Square path remains open");
}
const admission=guideLayout[1];
assert(atAdmission(4.4,54)&&!atAdmission(8,54),"assisted entry still restricted to the original gate footprint");
assert.notEqual(guideDirections(admission,true),guideDirections(admission,false));
assert.match(guideDirections(admission,false),/free/i);
console.log("PASS guide positioning, prompts, reachability and free-admission copy");
const require=createRequire(import.meta.url);
const B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):"babylonjs");
const engine=new B.NullEngine(),scene=new B.Scene(engine);
const originalScene={nodes:scene.transformNodes.length,meshes:scene.meshes.length,materials:scene.materials.length,lights:scene.lights.length,textures:scene.textures.length};
const guides=buildParkGuides(scene,(sc,node,look)=>createExplorer(sc,node,look,true),()=>{}, {withHotelLobby:true});
assert.equal(guides.length,5);
for(const g of guides){
  assert(g.meshes.length>=3&&g.meshes.length<34,"material batches "+g.id+":"+g.meshes.length);
  assert.equal(g.root.position.x,g.x);assert.equal(g.root.position.z,g.z);
  for(const m of g.meshes){assert(m.isPickable);assert(m.getTotalVertices()>0);assert(m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));}
}
assert.equal(scene.lights.length,originalScene.lights);
assert.equal(scene.skeletons.length,0);
assert(!scene.transformNodes.some(n=>n.name==="park-guide-source"));
assert(scene.meshes.length<155);
updateParkGuides(guides,{x:0,z:123},.016,{gateOpened:false});
assert(guides[0].root.isEnabled());
assert(!guides[1].root.isEnabled()&&!guides[2].root.isEnabled());
updateParkGuides(guides,{x:4.4,z:55.9},.016,{gateOpened:false});
assert(guides[1].root.isEnabled()&&!guides[2].root.isEnabled());
updateParkGuides(guides,{x:-6.1,z:30.2},.016,{gateOpened:true});
assert(guides[2].root.isEnabled());
console.log("PASS compact avatar rig batches",guides.map(g=>[g.id,g.meshes.length,g.meshes.reduce((n,m)=>n+m.getTotalVertices(),0)]));
scene.dispose();engine.dispose();
