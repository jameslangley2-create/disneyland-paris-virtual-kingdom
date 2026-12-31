// Shared visual/navigation layout. The Esplanade gateway remains at z=84.5.
// Guests split around the pond and Floral Mickey, then converge at admission.
// The real approach has a central reflection pool, a separate near-round
// floral portrait, then a generous paved forecourt before the hotel canopy.
// Leave Fantasia Gardens and the hotel footprint in place. The scanners
// are tucked into the hall and Station Plaza now separates the two landmarks.
export const pond={x:0,z:78.0,rx:9.78,rz:3.58};
export const floral={x:0,z:67.7,rx:5.72,rz:4.12};
export const hotelApron={x:0,z0:56.85,z1:floral.z-floral.rz-.38,halfW:14.4};
export const gardenApproachPaths=[-1,1].map(s=>[
  [s*2.9,84],[s*9.5,82.9],[s*13.05,79.2],[s*13.05,74.1],
  [s*11.4,70.0],[s*10.1,65.0],[s*8.0,61.5],[s*5.3,58.7],[s*3.4,55.4]
]);
// Two real side galleries branch from the arrival apron and offer a broad
// walking loop between the formal axis and the quiet outer garden niches.
export const sideGalleryPaths=[-1,1].map(s=>[
  [s*11.1,82.6],[s*16.0,82.6],[s*19.0,81.8],[s*16.0,79.8],
  [s*15.5,76.1],[s*13.5,72.5],[s*13.9,69.0],[s*14.4,65.0],
  [s*14.7,62.3],[s*10.5,62.3],[s*8.5,58.0]
]);
export const sideBeds=[];
for(const s of [-1,1]){
  sideBeds.push({x:s*21.8,z:77.0,rx:3.85,rz:3.12});
  sideBeds.push({x:s*23.1,z:61.0,rx:3.55,rz:2.95});
}
// Low hotel-front seasonal planters flank the canopy without crossing either guest route.
export const entryBeds=[-1,1].map(s=>({x:s*13.0,z:56.9,rx:1.9,rz:1.12}));
// Low, clipped parterres frame the avenue but remain outside the main circulation loop.
export const parterres=[-1,1].flatMap(s=>[
  {x:s*17.1,z:70.0,rx:2.0,rz:3.1},
  {x:s*31.8,z:70.0,rx:2.0,rz:3.1},
]);
// Two quiet, rock-lined ornamental cascades and small scenic shelters on
// the outer garden paths. This is compressed to the existing game site plan.
export const streamGardens=[-1,1].map(s=>({x:s*26.8,z:73.2,rx:2.05,rz:1.90}));
export const viewGazebos=[-1,1].map(s=>({x:s*32.4,z:79.2,rx:1.90,rz:1.90}));
export const hotel={x:0,z:49.8,yaw:Math.PI,halfW:40,openingHalf:7.2,frontZ:54.95,backZ:45.4,admissionZ:49.2,canopyFrontZ:56.5};
export const admissionPosts=[-6.55,-4.0,-1.50,1.50,4.0,6.55].map(x=>({x,z:hotel.admissionZ,r:.31}));
export const ticketBooths=[-1,1].map(s=>({x:s*5.9,z:52.35,halfW:1.02,halfD:1.15}));
export const admissionLanes=admissionPosts.slice(0,-1).map((p,i)=>({x:p.x+.31,z:p.z,length:admissionPosts[i+1].x-p.x-.62}));
export const station={z:29.5,halfW:10.8,halfD:2.75};
// The hotel's ticket lanes and gardens are untouched. Moving only the
// entire station + authored railway 3 game metres toward Town Square
// gives a longer 13.15m outdoor plaza; correctly wide paved shoulders
// reach 16.8m half-width, instead of the previous constant 10.8m.
export const stationPlaza=Object.freeze({z0:station.z+station.halfD,z1:hotel.backZ,halfW:16.8});
export const stationPlazaEdge=Object.freeze([
 {z:stationPlaza.z0,w:station.halfW},{z:stationPlaza.z0+2.85,w:stationPlaza.halfW},
 {z:stationPlaza.z1-3.0,w:stationPlaza.halfW},{z:stationPlaza.z1-.60,w:12.0},
 {z:stationPlaza.z1,w:10.8}
]);
export function stationPlazaHalfWidth(z){
 for(let i=1;i<stationPlazaEdge.length;i++){const a=stationPlazaEdge[i-1],b=stationPlazaEdge[i];if(z<=b.z)return a.w+(b.w-a.w)*Math.max(0,(z-a.z)/(b.z-a.z));}
 return stationPlazaEdge.at(-1).w;
}
export const stationPlazaPlanters=Object.freeze([-1,1].flatMap(s=>[
 {x:s*13.9,z:36.85,rx:1.18,rz:1.38},{x:s*13.9,z:40.85,rx:1.18,rz:1.38}
]));
export function stationPlazaBlocks(x,z,pad=.34){return stationPlazaPlanters.some(b=>ellipseBlocks(b,x,z,pad));}
// Legacy isolated-plaza helper retained for callers outside the game.
// In gameplay, arrival-camera.js permits the actual open portals.
export function stationPlazaCameraRadius(x,z,alpha,beta,desired=10){
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 for(let r=.22;r<=desired+.08;r+=.105){const R=Math.min(r,desired),X=x+dx*R,Z=z+dz*R;
  if(Z>=hotel.backZ-.20||Z<=stationPlaza.z0+.20||Math.abs(X)>stationPlazaHalfWidth(Z)-.20||stationPlazaBlocks(X,Z,.08))return Math.max(.12,R-.14);
  if(R===desired)break;
 }
 return desired;
}
export const stationPiers=[-10.2,-3.5,3.5,10.2].flatMap(x=>[station.z-2.34,station.z+2.34].map(z=>({x,z,r:.69})));
export function gateLeafBlocks(lane,x,z,angle,pad=.34){
  const a=x-lane.x,b=z-lane.z,c=Math.cos(angle),s=Math.sin(angle);
  const u=a*c-b*s,v=a*s+b*c;
  return Math.hypot(Math.max(-u,u-lane.length,0),Math.max(Math.abs(v)-.11,0))<pad;
}
export function boxFootprint(b,x,z,pad=.34){return Math.hypot(Math.max(Math.abs(x-b.x)-b.halfW,0),Math.max(Math.abs(z-b.z)-b.halfD,0))<pad;}
export function stationBlocks(x,z,pad=.34){return stationPiers.some(b=>Math.hypot(x-b.x,z-b.z)<b.r+pad);}

export const canopyPosts=[-8.03,8.03].flatMap(x=>[{x,z:hotel.z+3.96,r:.29},{x,z:hotel.z+6.58,r:.29}]);
export function ellipseBlocks(b,x,z,pad=.34){return ((x-b.x)/(b.rx+pad))**2+((z-b.z)/(b.rz+pad))**2<1;}
export function gardenBlocks(x,z,pad=.34){return [pond,floral,...sideBeds,...entryBeds,...parterres,...streamGardens,...viewGazebos].some(b=>ellipseBlocks(b,x,z,pad));}
export function admissionBlocks(x,z,pad=.34){
  if(z>=hotel.backZ-pad&&z<=hotel.frontZ+pad&&Math.abs(x)>hotel.openingHalf)return true;
  return [...admissionPosts,...canopyPosts].some(b=>Math.hypot(x-b.x,z-b.z)<b.r+pad)||ticketBooths.some(b=>boxFootprint(b,x,z,pad));
}
export function fantasiaBlocks(x,z,pad=.34){return gardenBlocks(x,z,pad)||admissionBlocks(x,z,pad)||stationBlocks(x,z,pad)||stationPlazaBlocks(x,z,pad);}
export function atAdmission(x,z){return Math.abs(x)<hotel.openingHalf-.44&&z>hotel.admissionZ+.45&&z<hotel.canopyFrontZ+.35;}

// A camera boom may cross a pond, clipped bed or the entrance arch even
// when the player's feet remain on the paved route. Shorten the boom before
// the obstruction instead of placing the camera inside the sculpture.
export function gardenCameraRadius(x,z,alpha,beta,desired=8.5,extraBlocked=()=>false){
  const horizontal=Math.max(.4,Math.sin(beta)),dx=Math.cos(alpha)*horizontal,dz=Math.sin(alpha)*horizontal;
  desired=Math.min(8.5,Math.max(4.25,desired));
  for(let r=4.25;r<desired;r+=.18){const X=x+dx*r,Z=z+dz*r;if(gardenBlocks(X,Z,.10)||admissionBlocks(X,Z,.10)||extraBlocked(X,Z))return Math.max(4.25,r-.28);}
  return desired;
}
