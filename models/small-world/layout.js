// Fantasyland east extension. Right of the castle is NEGATIVE X.
// The existing court and this district meet at x=-31 through a broad
// twenty-metre opening centered at z=-106. No existing world coordinates are translated.
export const smallWorldBounds=Object.freeze({minX:-78,maxX:-31,minZ:-150,maxZ:-93});
export const smallWorldConnection=Object.freeze({x:-31,z:-106,minZ:-116,maxZ:-96});
export const smallWorldImportsReserve=Object.freeze({minX:-76,maxX:-66,minZ:-118,maxZ:-105});
export const smallWorldFacade=Object.freeze({id:'small-world-facade',x:-54,z:-141.7,halfW:18.7,halfD:7.3,frontZ:-134.4,height:13.8});
export const smallWorldBoarding=Object.freeze({x:-42.7,z:-132.65,halfW:2.2,halfD:1.15});
export const smallWorldExit=Object.freeze({x:-65.8,z:-132.65,halfW:2.2,halfD:1.15});
export const smallWorldGlobe=Object.freeze({x:-54,z:-116.85,r:3.15});
export const smallWorldWater=Object.freeze({x:-54.25,z:-130.18,rx:5.05,rz:2.48});
export const smallWorldCanopies=Object.freeze([
 {id:'boarding',x:-43.2,z:-127.7,halfW:5.55,halfD:3.45},
 {id:'exit',x:-65.0,z:-127.7,halfW:4.5,halfD:3.45}
]);
export const smallWorldBeds=Object.freeze([
 {x:-39.2,z:-96.2,rx:2.85,rz:2.3},
 {x:-46.3,z:-97.2,rx:3.55,rz:2.5},
 {x:-53.0,z:-98.0,rx:1.55,rz:2.45},
 {x:-74.45,z:-103.0,rx:1.50,rz:.82},
 {x:-34.0,z:-123.1,rx:1.9,rz:3.4},
 {x:-74.35,z:-124.5,rx:2.4,rz:3.0},
 {x:-36.0,z:-130.1,rx:1.35,rz:2.3},
 {x:-73.35,z:-131.3,rx:1.3,rz:1.95}
]);
export const smallWorldPosts=Object.freeze(smallWorldCanopies.flatMap(b=>[-1,1].flatMap(s=>[-1,1].map(t=>({x:b.x+s*(b.halfW-.36),z:b.z+t*(b.halfD-.36),r:.22})))));
export const smallWorldLamps=Object.freeze([
 {x:-36.3,z:-108.2,r:.24},{x:-46.0,z:-112.0,r:.24},{x:-61.55,z:-111.1,r:.24},
 {x:-44.0,z:-120.1,r:.24},{x:-64.0,z:-119.8,r:.24},{x:-40.5,z:-132.2,r:.24},{x:-68.25,z:-132.0,r:.24}
]);
// The low queue dividers are not enclosing barriers: each lane has an
// unobstructed aisle wider than two player diameters.
export const smallWorldQueueRails=Object.freeze([
 {x:-43.15,z:-124.63,halfW:3.2,halfD:.065},
 {x:-43.15,z:-127.13,halfW:3.2,halfD:.065},
 {x:-65.0,z:-127.12,halfW:2.25,halfD:.065}
]);
export const smallWorldPaths=Object.freeze({
 arrival:[[-31,-106],[-36.6,-106],[-42.7,-107.7],[-47.6,-112.7],[-50.0,-116.9]],
 boarding:[[-49.9,-116.9],[-46.9,-120.5],[-39.4,-123.4],[-39.4,-129.55],[-42.7,-132.65]],
 exit:[[-65.8,-132.65],[-68.25,-128.9],[-68.25,-123.2],[-63.2,-120.8],[-59.6,-116.7],[-60.6,-109.5]],
 crossPlaza:[[-62,-120.8],[-58.0,-121.8],[-54,-122.5],[-49.5,-121.0],[-46.8,-120.2]]
});
const circle=(b,x,z,pad)=>Math.hypot(x-b.x,z-b.z)<b.r+pad;
const oval=(b,x,z,pad)=>((x-b.x)/(b.rx+pad))**2+((z-b.z)/(b.rz+pad))**2<1;
const box=(b,x,z,pad)=>Math.hypot(Math.max(Math.abs(x-b.x)-b.halfW,0),Math.max(Math.abs(z-b.z)-b.halfD,0))<pad;
export function nearSmallWorldBoarding(x,z){return Math.abs(x-smallWorldBoarding.x)<smallWorldBoarding.halfW&&Math.abs(z-smallWorldBoarding.z)<smallWorldBoarding.halfD;}
export function nearSmallWorldExit(x,z){return Math.abs(x-smallWorldExit.x)<smallWorldExit.halfW&&Math.abs(z-smallWorldExit.z)<smallWorldExit.halfD;}
export function smallWorldContains(x,z,pad=.34){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 return x>=smallWorldBounds.minX+pad&&z>=smallWorldBounds.minZ+pad&&z<=smallWorldBounds.maxZ-pad&&
 (x<=smallWorldBounds.maxX-pad||(x<=smallWorldBounds.maxX+pad&&z>=smallWorldConnection.minZ+pad&&z<=smallWorldConnection.maxZ-pad));
}
// The combined park boundary must decide the union of developed lands first;
// use this exported obstacle predicate AFTER the envelope check. The Imports
// reserve remains empty, owned by its separately authored shop module.
export function smallWorldObstacleBlocks(x,z,pad=.34){
 return box(smallWorldFacade,x,z,pad)||circle(smallWorldGlobe,x,z,pad)||oval(smallWorldWater,x,z,pad)||
 smallWorldBeds.some(b=>oval(b,x,z,pad))||[...smallWorldPosts,...smallWorldLamps].some(b=>circle(b,x,z,pad))||
 smallWorldQueueRails.some(b=>box(b,x,z,pad));
}
export const smallWorldWalks=(x,z,pad=.34)=>smallWorldContains(x,z,pad)&&!smallWorldObstacleBlocks(x,z,pad);
export function smallWorldCameraRadius(x,z,alpha,beta,desired=14,extraBlocked=()=>false){
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 for(let r=.8;r<=desired;r+=.2){
  const X=x+dx*r,Z=z+dz*r,Y=2.2+Math.cos(beta)*r;
  if(box(smallWorldFacade,X,Z,.22)||(Y<4.8&&circle(smallWorldGlobe,X,Z,.18))||(Y>3.35&&Y<4.5&&smallWorldCanopies.some(b=>box(b,X,Z,.12)))||extraBlocked(X,Z))return Math.max(.85,r-.28);
 }
 return desired;
}
