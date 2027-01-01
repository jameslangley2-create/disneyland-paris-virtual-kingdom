import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {SHOP_FOLLOW,enterShopFollow,updateShopFollow,leaveShopFollow,shopFollowRadius,SHOP_TARGET_Y} from '../models/shop-camera/follow.js';
import {caseysSpawn,caseysVisual} from '../models/caseys/layout.js';
import {storySpawn} from '../models/storybook/layout.js';
import {emporiumSpawn} from '../models/emporium/layout.js';
import {boutiqueSpawn} from '../models/castle-boutique/layout.js';
import {disneyCoSpawn} from '../models/disney-co/layout.js';
import {sirMickeysSpawn} from "../models/sir-mickeys/layout.js";
import {importsSpawn} from "../models/small-world-imports/layout.js";
import {motorsSpawn} from "../models/motors/layout.js";
import {candySpawn} from '../models/candy-palace/layout.js';
const require=createRequire(import.meta.url),B=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const scene=new B.Scene(new B.NullEngine()),c=new B.ArcRotateCamera('follow',1,1,9,new B.Vector3(),scene);
const spawns={caseys:caseysSpawn,storybook:storySpawn,emporium:emporiumSpawn,boutique:boutiqueSpawn,disneyCo:disneyCoSpawn,candy:candySpawn,motors:motorsSpawn,sirMickeys:sirMickeysSpawn,imports:importsSpawn};
for(const [id,spec] of Object.entries(SHOP_FOLLOW)){
 const room={},p=new B.Vector3(spawns[id].x,0,spawns[id].z),l=spec.layout;
 c.fov=.8;c.mode=B.Camera.ORTHOGRAPHIC_CAMERA;enterShopFollow(c,room,spec,p,B.Camera.PERSPECTIVE_CAMERA);
 assert.equal(c.mode,B.Camera.PERSPECTIVE_CAMERA);assert.equal(c.target.x,p.x);assert.equal(c.target.z,p.z);assert.equal(c.target.y,SHOP_TARGET_Y);assert(c.radius<=spec.desired);assert(c.fov>=.8&&c.fov<=1.17);
 const initial=c.radius;p.z-=2;updateShopFollow(c,room,spec,p);assert.equal(c.target.z,p.z);assert(c.radius>=initial);
 p.set(l.x,0,l.z);updateShopFollow(c,room,spec,p);assert.equal(c.radius,Math.min(spec.desired,shopFollowRadius(spec,p,c.alpha,c.beta)));c.radius=2.1;c.alpha=.85;c.beta=1.33;updateShopFollow(c,room,spec,p);assert.equal(c.radius,2.1);assert.equal(c.alpha,.85);assert.equal(c.beta,1.33);
 p.z=l.z+l.halfD-1.2;c.alpha=Math.PI/2;updateShopFollow(c,room,spec,p);assert(c.radius<=2.1);p.z=l.z;updateShopFollow(c,room,spec,p);assert(Math.abs(c.radius-2.1)<.001);
 for(const x of [l.x-l.halfW+1.2,l.x,l.x+l.halfW-1.2])for(const z of [l.z-l.halfD+1.2,l.z,l.z+l.halfD-1.2])for(let i=0;i<16;i++){
  p.set(x,0,z);const a=i*Math.PI/8,beta=1.08,r=shopFollowRadius(spec,p,a,beta);const cx=x+Math.cos(a)*Math.sin(beta)*r,cz=z+Math.sin(a)*Math.sin(beta)*r,cy=SHOP_TARGET_Y+Math.cos(beta)*r;
  assert(Math.abs(cx-l.x)<l.halfW&&(id==='caseys'?cz>caseysVisual.backZ&&cz<caseysVisual.frontZ:id==='imports'?cz>l.z-l.halfD&&cz<l.z+l.halfD+4:Math.abs(cz-l.z)<l.halfD)&&cy<(spec.cameraCeiling??l.height),id+' camera outside wall/ceiling');
 }
 leaveShopFollow(c,room);assert.equal(c.fov,.8);
 console.log('PASS '+id+' perspective follow, orbit, zoom preference and wall/ceiling limits');
}
// Check the actual portrait entry lens (all four back-wall corners, sign
// and guest's visible head/feet). Camera stays perspective and within room.
for(const [width,height] of [[360,800],[390,844],[320,640],[1366,768]]){
 const p=new B.Vector3(caseysSpawn.x,0,caseysSpawn.z),room={};c.fov=1.04;
 const engine=scene.getEngine();engine.getRenderWidth=()=>width;engine.getRenderHeight=()=>height;
 enterShopFollow(c,room,SHOP_FOLLOW.caseys,p,B.Camera.PERSPECTIVE_CAMERA,width/height);
 c.getViewMatrix(true);const m=c.getViewMatrix(true).multiply(c.getProjectionMatrix(true));
 const project=(x,y,z)=>B.Vector3.TransformCoordinates(new B.Vector3(x,y,z),m);
 for(const x of [199.2,220.8])for(const y of [0,8.4]){const q=project(x,y,caseysVisual.backZ);assert(Math.abs(q.x)<1&&Math.abs(q.y)<1,'Casey back wall clipped '+width+' '+JSON.stringify(q));}
 const head=project(p.x,2.65,p.z),feet=project(p.x,0,p.z);
 assert(Math.abs(head.y-feet.y)<(width/height<1?.29:.42),'avatar consumes too much vertical screen');
 assert(c.position.z<caseysVisual.frontZ&&c.position.y<8.4&&c.radius>=13.5);
 leaveShopFollow(c,room);assert.equal(c.fov,1.04);
}
console.log('PASS portrait and desktop entry projection: full back wall and small, visible avatar');
// Current iPhone report: a wall-constrained third-person camera fills the
// screen with a clipped torso. Compute an lateral fallback only for these
// two actual rooms, preserving the user's preferred yaw, pitch and zoom.
for(const [id,wallX,wallZ,yaw] of [['emporium',440,7.2,Math.PI/2],['imports',871.3,8.5,0]]){
 const spec=SHOP_FOLLOW[id],room={},p=new B.Vector3(spec.layout.x,0,2.8);
 c.minZ=1;c.fov=1.04;scene.getEngine().getRenderWidth=()=>390;scene.getEngine().getRenderHeight=()=>844;
 enterShopFollow(c,room,spec,p,B.Camera.PERSPECTIVE_CAMERA,390/844);
 c.alpha=yaw;c.beta=1.36;c.radius=4.9;updateShopFollow(c,room,spec,p,390/844);const desired=room.desiredRadius,desiredAlpha=room.desiredAlpha;
 p.set(wallX,0,wallZ);updateShopFollow(c,room,spec,p,390/844);c.getViewMatrix(true);
 assert(c.radius>=4.49&&Math.abs(c.beta-1.36)<.001);assert(Math.abs(c.alpha-yaw)>.25);assert.equal(c.minZ,.08);assert(c.position.x>spec.layout.x-spec.layout.halfW&&c.position.x<spec.layout.x+spec.layout.halfW);assert(c.position.z<spec.layout.z+spec.layout.halfD+spec.nearWallAssist.frontExtra);assert(c.position.y<spec.layout.height);
 const matrix=c.getViewMatrix(true).multiply(c.getProjectionMatrix(true));
 for(const y of [0,3.1]){const q=B.Vector3.TransformCoordinates(new B.Vector3(p.x,y,p.z),matrix);assert(Math.abs(q.y)<=1,'avatar cropped '+id+' '+y+' '+q.y);}
 assert.equal(room.desiredRadius,desired);assert.equal(room.desiredAlpha,desiredAlpha);
 // Many camera ticks at the wall must not turn the temporary raised pose
 // into the user's preferred pitch or zoom. Then move into the open aisle.
 for(let i=0;i<20;i++)updateShopFollow(c,room,spec,p,390/844);
 assert.equal(room.desiredRadius,desired);assert.equal(room.desiredAlpha,desiredAlpha);
 p.set(spec.layout.x,0,2.8);updateShopFollow(c,room,spec,p,390/844);assert(Math.abs(c.alpha-desiredAlpha)<.001);assert(Math.abs(c.beta-1.36)<.001);assert(Math.abs(c.radius-desired)<.001);
 // Respect deliberately close zoom and a normal orbit in the open aisle.
 c.radius=2.1;c.alpha=.85;c.beta=1.33;updateShopFollow(c,room,spec,p,390/844);assert.equal(c.radius,2.1);assert.equal(c.alpha,.85);assert.equal(c.beta,1.33);
 leaveShopFollow(c,room);assert.equal(c.fov,1.04);assert.equal(c.minZ,1);assert.equal(room.lastCameraAlpha,undefined);
 console.log('PASS '+id+' tight-wall full-body framing, preserved yaw/zoom/pitch and restored indoor clip plane');
}
scene.dispose();
