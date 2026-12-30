import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {SHOP_FOLLOW,enterShopFollow,updateShopFollow,leaveShopFollow,shopFollowRadius,SHOP_TARGET_Y} from '../models/shop-camera/follow.js';
import {caseysSpawn} from '../models/caseys/layout.js';
import {storySpawn} from '../models/storybook/layout.js';
import {emporiumSpawn} from '../models/emporium/layout.js';
import {boutiqueSpawn} from '../models/castle-boutique/layout.js';
import {disneyCoSpawn} from '../models/disney-co/layout.js';
import {candySpawn} from '../models/candy-palace/layout.js';
const require=createRequire(import.meta.url),B=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const scene=new B.Scene(new B.NullEngine()),c=new B.ArcRotateCamera('follow',1,1,9,new B.Vector3(),scene);
const spawns={caseys:caseysSpawn,storybook:storySpawn,emporium:emporiumSpawn,boutique:boutiqueSpawn,disneyCo:disneyCoSpawn,candy:candySpawn};
for(const [id,spec] of Object.entries(SHOP_FOLLOW)){
 const room={},p=new B.Vector3(spawns[id].x,0,spawns[id].z),l=spec.layout;
 c.fov=.8;c.mode=B.Camera.ORTHOGRAPHIC_CAMERA;enterShopFollow(c,room,spec,p,B.Camera.PERSPECTIVE_CAMERA);
 assert.equal(c.mode,B.Camera.PERSPECTIVE_CAMERA);assert.equal(c.target.x,p.x);assert.equal(c.target.z,p.z);assert.equal(c.target.y,SHOP_TARGET_Y);assert(c.radius<=spec.desired);assert(c.fov>=.8&&c.fov<=1.17);
 const initial=c.radius;p.z-=2;updateShopFollow(c,room,spec,p);assert.equal(c.target.z,p.z);assert(c.radius>=initial);
 p.set(l.x,0,l.z);updateShopFollow(c,room,spec,p);assert.equal(c.radius,spec.desired);c.radius=2.1;c.alpha=.85;c.beta=1.33;updateShopFollow(c,room,spec,p);assert.equal(c.radius,2.1);assert.equal(c.alpha,.85);assert.equal(c.beta,1.33);
 p.z=l.z+l.halfD-1.2;c.alpha=Math.PI/2;updateShopFollow(c,room,spec,p);assert(c.radius<=2.1);p.z=l.z;updateShopFollow(c,room,spec,p);assert(Math.abs(c.radius-2.1)<.001);
 for(const x of [l.x-l.halfW+1.2,l.x,l.x+l.halfW-1.2])for(const z of [l.z-l.halfD+1.2,l.z,l.z+l.halfD-1.2])for(let i=0;i<16;i++){
  p.set(x,0,z);const a=i*Math.PI/8,beta=1.08,r=shopFollowRadius(spec,p,a,beta);const cx=x+Math.cos(a)*Math.sin(beta)*r,cz=z+Math.sin(a)*Math.sin(beta)*r,cy=SHOP_TARGET_Y+Math.cos(beta)*r;
  assert(Math.abs(cx-l.x)<l.halfW&&Math.abs(cz-l.z)<l.halfD&&cy<l.height,id+' camera outside wall/ceiling');
 }
 leaveShopFollow(c,room);assert.equal(c.fov,.8);
 console.log('PASS '+id+' perspective follow, orbit, zoom preference and wall/ceiling limits');
}
scene.dispose();
