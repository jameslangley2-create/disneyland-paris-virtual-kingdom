// Reusable ground-plane footprints and bench transforms. The visual builders
// and navigation use the same positions; no invisible coarse world boxes.
export const playerRadius=.34;
// One shared rear gazette footprint, reader reach and normal camera guard.
// The old side board is deliberately absent; this fits the former giant sign.
export const parkNewsBoard=Object.freeze({x:0,z:142.25,yaw:Math.PI,scale:1.12,halfW:6.75,halfD:.81,faceOffset:.47,interactionRadius:9.5,top:10.88});
export function parkNewsBoardBlocks(x,z,pad=.34){return boxBlocks(parkNewsBoard,x,z,pad);}
export function parkNewsBoardInRange(p){return !!p&&p.z<=parkNewsBoard.z+.1&&Math.hypot(p.x-parkNewsBoard.x,p.z-parkNewsBoard.z)<parkNewsBoard.interactionRadius;}
export function parkNewsBoardCameraRadius(x,z,alpha,beta,desired,targetY=1.5){if(z+desired<parkNewsBoard.z-1.5||Math.abs(x)>desired+parkNewsBoard.halfW)return desired;for(let r=.65;r<=desired;r+=.18){const wx=x+r*Math.cos(alpha)*Math.sin(beta),wz=z+r*Math.sin(alpha)*Math.sin(beta),wy=targetY+r*Math.cos(beta);if(wy<parkNewsBoard.top+.25&&parkNewsBoardBlocks(wx,wz,.20))return Math.max(.65,r-.40);}return desired;}
export const hubBenches=[];
export const promenadeBenches=[];
export const gardenBoxes=[];
for(const side of [-1,1]){
  for(const z of [91,132]){
    const x=side*15;
    hubBenches.push({id:'hub-'+side+'-'+z,x,z,yaw:Math.atan2(-x,112-z),halfW:2.5,halfD:.86,height:.975,slots:[-.85,.85]});
  }
  for(const [x,z] of [[12,60],[8,31]])promenadeBenches.push({id:'park-'+side+'-'+z,x:side*x,z,yaw:-side*Math.PI/2,halfW:1.6,halfD:.36,height:.84,slots:[-.6,.6]});
  for(const z of [57,68,78])gardenBoxes.push({x:side*27,z,w:5.4,d:4.3,tree:true});
  for(const z of [96,128])gardenBoxes.push({x:side*33.9,z,w:4.6,d:4.6,tree:true});
  for(const z of [64,83,111,136])gardenBoxes.push({x:side*37.6,z,w:3.1,d:7.1});
  for(const x of [9,20,30]){if(side===1&&x===30){gardenBoxes.push({x:32.7,z:140.2,w:2.0,d:1.9},{x:35.1,z:140.2,w:1.9,d:1.9});}else gardenBoxes.push({x:side*x,z:139,w:7.5,d:2.8});}
  gardenBoxes.push({x:side*21,z:132,w:5,d:2.5});
  if(side<0)gardenBoxes.push({x:-21,z:91,w:5,d:2.5});
}
export function worldPoint(b,u,v){
  const c=Math.cos(b.yaw||0),s=Math.sin(b.yaw||0);
  return {x:b.x+u*c+v*s,z:b.z-u*s+v*c};
}
export function localPoint(b,x,z){
  const dx=x-b.x,dz=z-b.z,c=Math.cos(b.yaw||0),s=Math.sin(b.yaw||0);
  return {u:dx*c-dz*s,v:dx*s+dz*c};
}
export function boxBlocks(b,x,z,pad=playerRadius){
  const {u,v}=localPoint(b,x,z);
  return Math.hypot(Math.max(Math.abs(u)-b.halfW,0),Math.max(Math.abs(v)-b.halfD,0))<pad;
}
export function circleBlocks(b,x,z,pad=playerRadius){return Math.hypot(x-b.x,z-b.z)<b.r+pad;}
export const gardenFootprints=gardenBoxes.map(b=>({...b,halfW:b.w/2+.07,halfD:b.d/2+.07}));
export const gardenFixtures=[];
for(const side of [-1,1]){
  for(const z of [92,108,132])gardenFixtures.push({x:side*34,z,r:.505});
  for(const z of [61,77])gardenFixtures.push({x:side*17,z,r:.505});
  gardenFixtures.push({x:side*18,z:126,r:.505});
  gardenFixtures.push({x:side*11.52,z:102.02,r:.235});
}
export const promenadeBoxes=[];
export const promenadeCircles=[];
export const promenadeLampLayout=[];
for(const side of [-1,1]){
  promenadeBoxes.push({x:side*36,z:67,halfW:.09,halfD:15.5});
  for(const z of [66,56.6])promenadeBoxes.push({x:side*18,z,halfW:2.25,halfD:1.5});
  promenadeBoxes.push({x:side*10,z:12,halfW:1.75,halfD:1.25});
  for(let z=-8;z<65;z+=12)if(z!==52){
    // Preserve the old globe fixture and row; the west z16 lamp moves
    // outside the Railroad's physical lower staircase only. Geometry and
    // navigation consume this one shared placement, not separate guesses.
    const lamp={x:side<0&&z===16?-13.55:side*12,z,r:.11};promenadeLampLayout.push(lamp);promenadeCircles.push(lamp);
  }
  for(let i=0;i<2;i++)promenadeBoxes.push({x:side*(18.5+i*.15),z:59-i*3.1,halfW:1.3125,halfD:.84});
}
for(let i=0;i<24;i++)promenadeCircles.push({x:(i%2===0?-1:1)*(19+Math.sin(i)*2),z:-45+Math.floor(i/2)*7.5,r:.275});

export function seatPosition(b,slot){return worldPoint(b,slot,0);}
export function standPosition(b,slot){return worldPoint(b,slot,(b.halfD+playerRadius+.9)*(b.accessSide||1));}
export function nearestSeat(benches,x,z,blocked){
  let best=null;
  for(const b of benches){
    const {u,v}=localPoint(b,x,z);
    const approach=v*(b.accessSide||1);
    if(approach<.12||approach>3.3||Math.abs(u)>b.halfW+.7)continue;
    for(const slot of b.slots){
      const stand=standPosition(b,slot),distance=Math.hypot(x-stand.x,z-stand.z);
      if(distance>2.15||blocked(stand.x,stand.z))continue;
      if(!best||distance<best.distance)best={bench:b,slot,distance};
    }
  }
  return best;
}
