// Initial visitor-facing courtyard beyond Sleeping Beauty Castle.
// +x is the guest's LEFT when walking toward Fantasyland (-z).
import {groundHallBlocks,hallHalfWidth,onDragonWestPath,galleryStairSolid,merlinDisplays} from '../castle/ground-layout.js?v=hall1';
import {smallWorldContains,smallWorldObstacleBlocks} from '../small-world/layout.js?v=wide2';
import {sirMickeysExterior} from '../sir-mickeys/layout.js?v=1';
import {importsExteriorBoxes} from '../small-world-imports/layout.js?v=1';
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const fantasylandBounds=Object.freeze({minX:-31,maxX:40,minZ:-132,maxZ:-91});
export const castlePassage=Object.freeze({halfW:2.55,startZ:-69.45,endZ:-91.0,spring:3.45,crown:6.15});
export const snowWhiteBuilding=Object.freeze({x:25.75,z:-108,halfW:9.75,halfD:9,frontX:16});
export const snowWhiteEntrance=Object.freeze({x:14.1,z:-107.3});
export const snowWhiteReturn=Object.freeze({x:11.1,z:-105.4});
export const nearSnowWhiteEntrance=(x,z)=>Math.abs(x-snowWhiteEntrance.x)<1.6&&Math.abs(z-snowWhiteEntrance.z)<1.85;
export const fantasylandBuildings=[
 snowWhiteBuilding,
 {id:'seven-dwarfs-cottage',x:27.7,z:-96.7,halfW:5.4,halfD:2.0},
 sirMickeysExterior
];
// Low, open queue sides leave a wide central approach and no timed barrier.
export const snowWhiteQueueRails=Object.freeze([{x:13.85,z:-109.85,halfW:1.85,halfD:.10},{x:13.85,z:-104.85,halfW:1.85,halfD:.10}]);
export const fantasylandBeds=[
 {x:3.8,z:-94.8,r:1.19},{x:-4.0,z:-95.0,r:1.20},
 {id:"sword",x:0,z:-100.5,r:1.36},{x:-11.7,z:-121.3,r:1.72},
 {x:29.5,z:-118.6,r:1.4},{x:34.5,z:-99.4,r:1.32}
];
// Storybook flowerbeds frame the walkways, not the entrance triggers.
// Conservative axis-aligned collision matches each low rounded stone curb.
// No gardens on the castle throat, Snow White queue, pirate/jungle portals,
// Small World seam, or the reserved Sir Mickey shop footprint/arrival aisle.
export const fantasylandGardenBeds=Object.freeze([
 {id:'white-approach-north',x:9.1,z:-102.0,halfW:2.70,halfD:.88,design:'hedge'},
 {id:'white-approach-south',x:9.1,z:-112.3,halfW:2.70,halfD:1.24,design:'blossom'},
 {id:'carousel-cherry-island',x:-5.8,z:-108.75,halfW:1.28,halfD:1.28,design:'blossom',single:true},
 {id:'court-cherry-west',x:-12.1,z:-96.2,halfW:3.25,halfD:1.24,design:'blossom'},
 {id:'court-cherry-west-end',x:-21.3,z:-96.7,halfW:3.70,halfD:1.32,design:'blossom'},
 {id:'court-cherry-east',x:19.1,z:-123.1,halfW:3.15,halfD:1.35,design:'blossom'},
 {id:'rear-story-garden-east',x:31.1,z:-128.6,halfW:5.1,halfD:1.60,design:'conifer'},
 {id:'rear-lancelot-west',x:-5.6,z:-129.25,halfW:3.18,halfD:.96,design:'hedge'},
 {id:'rear-lancelot-east',x:6.1,z:-129.25,halfW:3.18,halfD:.96,design:'hedge'},
].map(Object.freeze));
export const fantasylandCarousel=Object.freeze({x:0,z:-116.5,r:4.65});
export const fantasylandBenches=Object.freeze([{id:"fantasy-court-east",x:8.2,z:-124.2,yaw:0,halfW:1.35,halfD:.48,height:.80,slots:[-.62,.62]},{id:"fantasy-court-west",x:-8.1,z:-112.0,yaw:Math.PI,halfW:1.35,halfD:.48,height:.80,slots:[-.62,.62]}]);
export const fantasylandFixtures=[
 {x:8.75,z:-98.6,r:.29},{x:8.75,z:-109.9,r:.29},{id:'small-world-wayfinder',x:-7.5,z:-102.8,r:.34},
 {x:14.5,z:-125.25,r:.36},{x:-12.5,z:-126.2,r:.27},{x:33.6,z:-104.7,r:.27},
 {id:'small-world-seam-sign',x:-28.8,z:-115.5,r:.34}
];
export function fantasylandEnvelopeContains(x,z,pad=.34){
 const court=x>=fantasylandBounds.minX+pad&&x<=fantasylandBounds.maxX-pad&&z>=fantasylandBounds.minZ+pad&&z<=fantasylandBounds.maxZ+pad;
 return court||smallWorldContains(x,z,pad);
}
export function fantasylandBlocks(x,z,pad=.34){
 if(onDragonWestPath(x,z,pad))return false;
 if(z>castlePassage.startZ)return false;
 if(z>=castlePassage.endZ)return groundHallBlocks(x,z,pad);
 if(!fantasylandEnvelopeContains(x,z,pad))return true;
 if(smallWorldContains(x,z,pad)&&(smallWorldObstacleBlocks(x,z,pad)||importsExteriorBoxes.some(b=>boxBlocks(b,x,z,pad))))return true;
 return [...fantasylandBuildings,...snowWhiteQueueRails,...fantasylandGardenBeds].some(b=>boxBlocks(b,x,z,pad))||fantasylandBeds.some(b=>circleBlocks(b,x,z,pad))||fantasylandFixtures.some(b=>circleBlocks(b,x,z,pad))||circleBlocks(fantasylandCarousel,x,z,pad)||fantasylandBenches.some(b=>boxBlocks(b,x,z,pad));
}
// Seam-aware camera: the outdoor camera can be wide, but the tunnel is narrow.
export function castlePassageCameraRadius(x,z,alpha,beta,desired){
 if(z>castlePassage.startZ+1||z<castlePassage.endZ-1)return desired;
 const dx=Math.cos(alpha)*Math.sin(beta),dy=Math.cos(beta),dz=Math.sin(alpha)*Math.sin(beta),margin=.30;
 for(let r=.85;r<=desired;r+=.15){const X=x+dx*r,Z=z+dz*r,Y=2.2+dy*r;
  if(Math.abs(X)>hallHalfWidth(Z)-margin||Y>castlePassage.crown-margin||[galleryStairSolid,...merlinDisplays].some(b=>boxBlocks(b,X,Z,.12)))return Math.max(.72,r-.24);
 }
 return desired;
}

// Avoid placing the follow camera inside tall façades or the rear castle wall.
// The elevated signs are walk-under fixtures: keep their actual pole-only
// movement collision, but prevent the follow camera from entering the board.
const fantasylandCameraSignBoards=fantasylandFixtures.filter(f=>f.id==='small-world-wayfinder'||f.id==='small-world-seam-sign').map(f=>({...f,halfW:f.id==='small-world-wayfinder'?1.81:.12,halfD:f.id==='small-world-wayfinder'?.12:1.81}));
export function fantasylandCameraRadius(x,z,alpha,beta,desired){
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 for(let r=.5;r<=desired;r+=.20){
  const px=x+dx*r,pz=z+dz*r,Y=2.2+Math.cos(beta)*r;
  if((pz<castlePassage.endZ&&!fantasylandEnvelopeContains(px,pz,.25))||
    (pz>=castlePassage.endZ+.15&&Math.abs(px)>castlePassage.halfW-.25)||
    fantasylandBuildings.some(b=>boxBlocks(b,px,pz,.27))||(Y>=1.76&&Y<=3.70&&fantasylandCameraSignBoards.some(b=>boxBlocks(b,px,pz,.27)))||(Y<4.6&&fantasylandGardenBeds.some(b=>b.design==='blossom'&&boxBlocks(b,px,pz,.22)))||circleBlocks(fantasylandCarousel,px,pz,.12)||smallWorldObstacleBlocks(px,pz,.12)||importsExteriorBoxes.some(b=>boxBlocks(b,px,pz,.22)))return Math.max(.9,r-.35);
 }
 return desired;
}
