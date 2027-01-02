import {facingRoomExit} from "../models/shops/exit-prompt.js";
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {galleryStairReturn,dragonWestReturn,castleRearReturn} from '../models/castle/ground-layout.js';
import {nearCastleGalleryRearExit} from '../models/castle/interior-layout.js';
import {castleTourAction,nearCastleEntrance,castleExteriorReturn} from '../models/castle/tour-navigation.js';
import {castleGalleryRoom,castleGallerySpawn,castleGalleryReturnFromCavern,dragonCavernRoom,dragonCavernSpawn,
 castleGalleryBlocks,dragonCavernBlocks,castleGalleryCameraRadius,dragonCavernCameraRadius} from '../models/castle/interior-layout.js';
import {castleGalleryStories,nearbyCastleStory} from '../models/castle/gallery-stories.js';
import {mapZoneName} from '../models/park-map.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';

const action=(position,active=null,extra={})=>castleTourAction({active,available:true,gateOpened:true,position,...extra});
assert(nearCastleEntrance(0,-67.8));assert(!nearCastleEntrance(4,-67.8));assert(!nearCastleEntrance(0,-60));
assert.equal(action({x:0,z:-67.8}),null);assert.equal(action({x:4.4,z:-77.15}),'gallery');assert.equal(action({x:14,z:-69.4}),'cavern');assert.equal(action({x:0,z:-67.8},null,{gateOpened:false}),null);
assert.equal(action({x:0,z:-67.8},null,{otherIndoor:true}),null);
assert.equal(action({x:310,z:15.3},'gallery'),'outdoor');
assert.equal(action({x:325,z:-10.5},'gallery'),'outdoor');
assert.equal(action({x:365,z:13.1},'cavern'),'outdoor');
assert.equal(action(castleGallerySpawn,'gallery'),null);
assert.equal(action(dragonCavernSpawn,'cavern'),null);
assert(!castleGalleryBlocks(castleGallerySpawn.x,castleGallerySpawn.z));
assert(!castleGalleryBlocks(castleGalleryReturnFromCavern.x,castleGalleryReturnFromCavern.z));
assert(!dragonCavernBlocks(dragonCavernSpawn.x,dragonCavernSpawn.z));
assert(!castleApproachBlocks(castleExteriorReturn.x,castleExteriorReturn.z));
assert(castleApproachBlocks(0,-69.4),'outdoor physical gate boundary preserved');
assert.equal(mapZoneName({castleTour:{active:'gallery'},player:{position:castleGallerySpawn}}),'CASTLE GALLERY');
assert.equal(mapZoneName({castleTour:{active:'cavern'},player:{position:dragonCavernSpawn}}),'DRAGON’S LAIR');

// A connected half-unit grid proves the portal, viewing lane and return
// paths are navigable, not simply valid coordinates in disconnected rooms.
function reachable(room,spawn,blocks){
 const step=.5,key=(x,z)=>Math.round((x-room.x)/step)+","+Math.round((z-room.z)/step);
 const queue=[[spawn.x,spawn.z]],seen=new Set([key(spawn.x,spawn.z)]);
 for(let i=0;i<queue.length;i++){const [x,z]=queue[i];for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){const a=x+dx,b=z+dz,k=key(a,b);if(seen.has(k)||blocks(a,b))continue;seen.add(k);queue.push([a,b]);}}
 return queue;
}
const galleryPoints=reachable(castleGalleryRoom,castleGallerySpawn,castleGalleryBlocks);
assert(galleryPoints.some(([x,z])=>nearCastleGalleryRearExit(x,z)&&action({x,z},'gallery')==='outdoor'));
assert(galleryPoints.some(([x,z])=>action({x,z},'gallery')==='outdoor'));
assert(galleryPoints.some(([x,z])=>Math.hypot(x-castleGalleryReturnFromCavern.x,z-castleGalleryReturnFromCavern.z)<.75));
assert.equal(castleGalleryStories.length,4);
for(const story of castleGalleryStories){assert(galleryPoints.some(([x,z])=>nearbyCastleStory(x,z)?.number===story.number));assert(story.text.length>50);}
const cavernPoints=reachable(dragonCavernRoom,dragonCavernSpawn,dragonCavernBlocks);
assert(cavernPoints.some(([x,z])=>action({x,z},'cavern')==='outdoor'));
assert(cavernPoints.some(([x,z])=>Math.abs(x-dragonCavernRoom.x)<.65&&z<1));
assert(dragonCavernBlocks(dragonCavernRoom.x,-7.6),'dragon enclosure solid');
for(const [points,camera] of [[galleryPoints,castleGalleryCameraRadius],[cavernPoints,dragonCavernCameraRadius]])for(const [x,z] of points.filter((_,i)=>i%20===0))for(const alpha of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
 const r=camera(x,z,alpha,8);assert(Number.isFinite(r)&&r>=.65&&r<=8);
}
console.log('PASS connected rooms',galleryPoints.length,'gallery points;',cavernPoints.length,'cavern points');

const src=readFileSync(new URL('../game.js',import.meta.url),'utf8');
const start=src.indexOf('function currentCastlePortal()'),end=src.indexOf('castlePortalButton?.addEventListener',start);
assert(start>0&&end>start);
const run=new Function('assert','castleTourAction','castleExteriorReturn','castleGallerySpawn','castleUpstairsReturn','dragonWestReturn','castleRearReturn','nearCastleGalleryRearExit','dragonCavernSpawn','castleGalleryCameraRadius','dragonCavernCameraRadius','facingRoomExit',`
 const node=(x=0,z=0)=>({x,y:0,z,set(x,y,z){this.x=x;this.y=y;this.z=z;}});
 const button=()=>({classList:{add(){}}});
 const root=()=>({enabled:false,setEnabled(v){this.enabled=v}});
 const lights=[{name:"sky-light",intensity:.746},{name:"sun",intensity:1.06}],sky=root();sky.setEnabled(true);sky.isEnabled=()=>sky.enabled;
 class Color4{constructor(r,g,b,a){Object.assign(this,{r,g,b,a});}clone(){return new Color4(this.r,this.g,this.b,this.a);}}
 const made={gallery:0,cavern:0},world={player:{position:node(4.4,-77.15),rotation:{y:Math.PI}},camera:{target:node(),radius:13,alpha:Math.PI/2,beta:1.3,lowerRadiusLimit:7,upperRadiusLimit:20,lowerBetaLimit:.55,upperBetaLimit:1.72,getViewMatrix(){}},scene:{fogMode:2,clearColor:new Color4(.67,.79,.87,1),getMeshByName:()=>sky,getLightByName:name=>lights.find(l=>l.name===name)},castleGroundFloor:{},fantasyland:{},castleTour:{active:null,buildGallery(){made.gallery++;return {root:root()};},buildCavern(){made.cavern++;return {root:root()};}}};
 const state={gateOpened:true,coins:777},BABYLON={Scene:{FOGMODE_NONE:0},Color4};
 let seated=null,coveredCamera=null,jumpQueued=false,heading=null,verticalVelocity=0,castleVistaLift=0,castleVistaActive=false;
 const castlePortalButton=button(),castleExitButton=button(),canvas={focus(){}};
 const showToast=()=>{},releaseAllControls=()=>{},worldControlsAvailable=()=>true,standUp=()=>true,claimDragonVisit=async()=>{};
 const atRoomExit=id=>facingRoomExit(id,world.player.position,world.player.rotation.y);
 ${src.slice(start,end)}
 const tour=world.castleTour,p=world.player.position,c=world.camera;
 assert.equal(visitCastleRoom('cavern'),false,'dragon not accessible from the stairs');state.gateOpened=false;assert.equal(visitCastleRoom('gallery'),false);state.gateOpened=true;
 assert.equal(visitCastleRoom('gallery'),true);assert.equal(tour.active,'gallery');assert(tour.gallery.root.enabled);assert.equal(p.x,castleGallerySpawn.x);assert.equal(world.scene.fogMode,0);assert(lights[0].intensity<.746&&!sky.enabled);
 assert.equal(visitCastleRoom('cavern'),false,'no gallery-to-cavern route');
 p.set(310,0,15.3);world.player.rotation.y=Math.PI;assert.equal(currentCastlePortal(),null);world.player.rotation.y=0;assert.equal(currentCastlePortal(),"outdoor");assert(visitCastleRoom('outdoor'));assert.equal(p.x,castleUpstairsReturn.x);assert.equal(p.z,castleUpstairsReturn.z);
 p.set(4.4,0,-77.15);assert(visitCastleRoom('gallery'));p.set(325,0,-10.5);world.player.rotation.y=-Math.PI/2;assert.equal(currentCastlePortal(),null);world.player.rotation.y=Math.PI/2;assert.equal(currentCastlePortal(),"outdoor");assert(visitCastleRoom('outdoor'));assert.equal(p.z,castleRearReturn.z);
 p.set(14,0,-69.4);const old=tour.buildCavern;tour.buildCavern=()=>{throw Error('fixture asset failure')};assert.equal(visitCastleRoom('cavern'),false);assert.equal(tour.active,null);tour.buildCavern=old;
 assert(visitCastleRoom('cavern'));assert(tour.cavern.root.enabled);assert.equal(p.x,dragonCavernSpawn.x);assert(lights[0].intensity<.3&&lights[1].intensity<.15);
 p.set(365,0,13.1);assert(visitCastleRoom('outdoor'));assert.equal(p.x,dragonWestReturn.x);assert.equal(p.z,dragonWestReturn.z);assert(!tour.gallery.root.enabled&&!tour.cavern.root.enabled);assert.equal(tour.active,null);assert.equal(world.scene.fogMode,2);assert.equal(lights[0].intensity,.746);assert.equal(lights[1].intensity,1.06);assert(sky.enabled);assert.equal(world.scene.clearColor.r,.67);assert.equal(c.radius,13);assert.equal(c.lowerRadiusLimit,7);assert.equal(state.coins,777);
 assert.deepEqual(made,{gallery:1,cavern:1});

 `);
run(assert,castleTourAction,castleExteriorReturn,castleGallerySpawn,galleryStairReturn,dragonWestReturn,castleRearReturn,nearCastleGalleryRearExit,dragonCavernSpawn,castleGalleryCameraRadius,dragonCavernCameraRadius,facingRoomExit);
console.log('PASS castle tour gate guards, portals, safe room spawns, lazy reuse, failure recovery, camera restoration, map captions and unchanged wallet');
