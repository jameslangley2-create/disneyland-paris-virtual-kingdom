import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {arcadeLimits as A,arcadeWalls,arcadeClosure,arcadeBlocks,arcadeBackstage,arcadeSafeReturn,arcadeEdgeCameraRadius,arcadePublicHalfWidth} from '../models/main-street/arcade-layout.js';
import {parkBoundaryBlocks,buildParkBoundaryFences} from '../models/main-street/park-boundary.js';
import {townSquareBlocks,cityHall} from '../models/town-square/layout.js';
import {townSquareStreetscapeBlocks,storybookStore,transportationCompany} from '../models/town-square/streetscape.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {streetGroundBlocks} from '../models/main-street/street-ground.js';
import {terraceBlocks} from '../models/caseys/terrace-layout.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {boxBlocks} from '../park-collision.js';
const blocked=(x,z)=>parkBoundaryBlocks(x,z)||arcadeBlocks(x,z)||townSquareBlocks(x,z)||townSquareStreetscapeBlocks(x,z)||
 mainStreetFacadeBlocks(x,z)||streetGroundBlocks(x,z)||terraceBlocks(x,z)||castleApproachBlocks(x,z);
assert(Math.abs(arcadeClosure.northRailEnd['1']-(storybookStore.z-storybookStore.halfD))<1e-6);
assert(Math.abs(arcadeClosure.northRailEnd['-1']-(transportationCompany.z-transportationCompany.halfD))<1e-6);
assert.equal(arcadePublicHalfWidth(A.zStart-.001),arcadePublicHalfWidth(A.zStart+.001));
assert.equal(arcadePublicHalfWidth(A.zEnd),A.outer);
assert.equal(arcadePublicHalfWidth(arcadeClosure.southApronZ),32);
for(const side of [-1,1]){
 // The previously reachable 33.5m service strip in both screenshots.
 for(let z=12.1;z<15.9;z+=.2)for(let u=31.5;u<33.85;u+=.1){
  assert(parkBoundaryBlocks(side*u,z),'north escape '+[side*u,z]);
 }
 for(let z=-51.7;z<12;z+=.2)assert(parkBoundaryBlocks(side*32,z),'outer arcade escape '+[side*32,z]);
 for(const bad of [[side*33.3,13.5],[side*35,0],[side*33.2,-50],[side*800,20]]){
  assert(arcadeBackstage(...bad));
  const p=arcadeSafeReturn(...bad,blocked);assert(p&&!blocked(p.x,p.z)&&!arcadeBackstage(p.x,p.z),'safe return '+bad);
 }
 assert(!arcadeSafeReturn(side*27.5,13.5,blocked),'legal guest never teleported');
 // Reproduce the actual axis-separated motion used by joystick/keyboard
 // at its maximum run step (10 units/s * .05s). Jump uses the same X/Z.
 for(const initialZ of [13.2,12.1,11.4,-48.6,-49.2,-50.1]){
  let x=side*30.2,z=initialZ;
  if(blocked(x,z))continue;
  for(let i=0;i<80;i++){
   const dx=side*.5/Math.SQRT2,dz=(i<40?-1:1)*.5/Math.SQRT2;
   if(!blocked(x+dx,z))x+=dx;
   if(!blocked(x,z+dz))z+=dz;
   assert(!arcadeBackstage(x,z),'diagonal run/jump entered service strip');
  }
 }
 // Real portal center and cross passages remain open.
 for(let z=A.zStart+1.35;z>=A.zEnd-.9;z-=.25)assert(!blocked(side*A.x,z),'arcade passage '+[side,z]);
 for(let x=6;x<=27.5;x+=.25)assert(!blocked(side*x,-17),'inner cross passage '+[side,x]);
 // Traverse both arcade mouths, town entrances and plaza using connected
 // 0.5m grid; include diagonal movement only with both axis checks.
 const q=[[0,27]],seen=new Set(['0,27']);
 for(let i=0;i<q.length;i++){
  const [x,z]=q[i];
  for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5],[.5,.5],[-.5,.5],[.5,-.5],[-.5,-.5]]){
   const xx=x+dx,zz=z+dz,key=xx+','+zz;
   if(Math.abs(xx)>35||zz>32||zz<-65||seen.has(key)||blocked(xx,z)||blocked(xx,zz))continue;
   assert(!arcadeBackstage(xx,zz),'connected outdoor grid escaped');
   seen.add(key);q.push([xx,zz]);
  }
 }
 for(const key of [side*27.5+',13.5',side*27.5+',11',side*27.5+',-17',side*27.5+',-48',side*27.5+',-50',side*23.5+',20',side*9+',-57'])assert(seen.has(key),'public route disconnected: '+key);
 console.log('PASS',side>0?'Liberty':'Discovery','north gap, south apron, safe recovery, diagonal/run/jump and',seen.size,'connected public grid positions');
 // Camera eye is inside the public edge for actual and next inertial angles.
 for(const z of [-51.7,-50,-49.3,-48.7,-17,11.6,12.1,13.5,15.3,23,30])for(const u of [25,27.5,29.8,31.2]){
  if(blocked(side*u,z))continue;
  for(let a=-Math.PI;a<Math.PI;a+=Math.PI/16)for(const beta of [.85,1.2,1.48,1.72]){
   const da=.16,db=.07,r=arcadeEdgeCameraRadius(side*u,z,a,beta,20,da,db);
   assert(r>0&&r<=20);
   for(const sign of [-1,0,1]){
    const x=side*u+Math.cos(a+sign*da)*Math.sin(beta+sign*db)*r,zz=z+Math.sin(a+sign*da)*Math.sin(beta+sign*db)*r;
    const w=arcadePublicHalfWidth(zz);
    if(w!==null)assert(Math.abs(x)<=w+.001,'camera eye outside edge '+[side,u,z,a,beta,r,x,zz,w]);
    if(u>=A.inner-.8&&z>=A.zStart-2.7&&z<=arcadeClosure.northZ)assert(![storybookStore,transportationCompany,cityHall,...arcadeWalls].some(b=>boxBlocks(b,x,zz,.045)),'camera eye inside north arcade facade '+[side,u,z,a,beta,r,x,zz]);
   }
  }
 }
}
assert.equal(arcadeEdgeCameraRadius(0,110,0,1.3,13),13,'unrelated Esplanade camera preserved');
assert.equal(arcadeEdgeCameraRadius(0,-17,Math.PI/2,1.35,13),13,'Main Street camera center preserved');
const req=createRequire(import.meta.url);globalThis.BABYLON=req('babylonjs');const B=BABYLON,e=new B.NullEngine(),s=new B.Scene(e);
const root=buildParkBoundaryFences(s,null,true);
assert.equal(root.metadata.arcadeApproachClosure,true);
assert.equal(root.metadata.temporaryParkEdges,14);
const hedges=root.getChildMeshes().filter(m=>m.name.includes('hedge'));assert(hedges.length>=2);
let verts=0;for(const m of root.getChildMeshes()){assert(m.getVerticesData('position').every(Number.isFinite));verts+=m.getTotalVertices();}
for(const m of hedges){const ps=m.getVerticesData('position');for(let i=0;i<ps.length;i+=3){assert(Math.abs(ps[i])>=A.outer+.05,'hedge clipped into public arcade');assert(ps[i+2]>=A.zStart-.12&&ps[i+2]<=24.5);}}
console.log('PASS themed rail/hedge geometry',verts,'vertices,',root.getChildMeshes().length,'batched meshes, no hedge in public arcade');s.dispose();e.dispose();
