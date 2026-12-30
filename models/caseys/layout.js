// Main Street approach and isolated interior. Coordinates are shared by room, map and game.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const caseysEntry={x:11.7,z:-45.3,halfW:2.3,halfD:2.1};
export const caseysReturn={x:11.7,z:-45.3};
export const caseysRoom={x:210,z:0,halfW:10.8,halfD:10,height:8.4};
// Keep the signed multiplayer walking scope unchanged; the taller dining
// room opens into a real, wide entrance vestibule behind the exit threshold,
// giving the normal third-person camera sufficient space to frame the room.
export const caseysVisual={backZ:-10.8,frontZ:20.1,exitZ:9.18};
export const caseysSpawn={x:210,z:4.55};
export const caseysExitGoals=[0,-1.35,1.35].map(dx=>({x:210+dx,z:8.45}));
export const caseysWalkBounds={minX:200.64,maxX:219.36,minZ:-2.7,maxZ:8.95};
export const caseysCashier={x:210,z:-4};
export const nearCaseysEntry=(x,z)=>Math.abs(x-caseysEntry.x)<caseysEntry.halfW&&Math.abs(z-caseysEntry.z)<caseysEntry.halfD;
export const nearCaseysExit=(x,z)=>Math.abs(x-caseysRoom.x)<2.85&&z>=7.45&&z<=9.1;
// The avatar's actual heading (camera-relative keyboard or mobile joystick)
// must point toward the exit lane. Camera orbit alone cannot activate it.
export function facingCaseysExit(x,z,yaw){
 if(!nearCaseysExit(x,z)||!Number.isFinite(yaw))return false;
 const dx=caseysRoom.x-x,dz=caseysVisual.exitZ-z,d=Math.hypot(dx,dz);
 return d>.001&&(Math.sin(yaw)*dx+Math.cos(yaw)*dz)/d>=.64;
}
// Rounded central service island, sampled into conservative physical boxes
// shared with the model. Front bows toward the dining room, both side wings
// meet the island, and the cashier remains reachable from the clear centre.
export const caseysCounterHalfW=6.4;
export const caseysCounterFront=x=>-1.30-.034*x*x;
export const caseysCounterSections=Array.from({length:24},(_,i)=>{
 const a=-caseysCounterHalfW+i*2*caseysCounterHalfW/24,b=-caseysCounterHalfW+(i+1)*2*caseysCounterHalfW/24;
 const fa=caseysCounterFront(a),fb=caseysCounterFront(b);
 return {x:(a+b)/2,z:(fa+fb)/2-.65,halfW:(b-a)/2,halfD:.65+Math.abs(fa-fb)/2,front:(fa+fb)/2,yaw:Math.atan2(fa-fb,b-a),length:Math.hypot(b-a,fb-fa)};
});
export const caseysQueueRails=[-1,1].map(s=>({id:'queue-'+s,x:s*3.85,z:2.05,halfW:.13,halfD:1.74}));
export const caseysBoxes=[
 {id:'left-counter',x:-8.14,z:-2.78,halfW:1.77,halfD:.76},
 {id:'right-counter',x:8.14,z:-2.78,halfW:1.77,halfD:.76},
 {id:'banquette-left',x:-9.25,z:4.1,halfW:.66,halfD:4.3},
 {id:'banquette-right',x:9.25,z:4.1,halfW:.66,halfD:4.3},
 ...caseysQueueRails
];
export const caseysTables=[-1,1].flatMap(s=>[1.5,4.7,7.5].map(z=>({x:s*7.1,z,r:1.30})));
export function caseysBlocks(x,z,pad=.34){
 const u=x-caseysRoom.x,v=z-caseysRoom.z;
 if(Math.abs(u)>caseysRoom.halfW-pad-1.1||v>caseysRoom.halfD-pad-.71||v<-2.7)return true;
 return caseysCounterSections.some(b=>boxBlocks(b,u,v,pad))||caseysBoxes.some(b=>boxBlocks(b,u,v,pad))||caseysTables.some(b=>circleBlocks(b,u,v,pad));
}
export function caseysCameraRadius(x,z,alpha,desired){
 const u=x-caseysRoom.x,v=z-caseysRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.65;
 let limit=desired;
 if(Math.abs(dx)>.001)limit=Math.min(limit,(dx>0?caseysRoom.halfW-m-u:-caseysRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)limit=Math.min(limit,(dz>0?caseysVisual.frontZ-m-v:caseysVisual.backZ+m-v)/dz);
 return Math.max(1.0,Math.min(17,limit));
}
export function drawCaseysMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;
 const w=canvas.width,h=canvas.height,scale=Math.min(w/(2*caseysRoom.halfW+2.4),h/(2*caseysRoom.halfD+2.4))*(mini?1:Math.max(.93,Math.min(1.4,zoom)));
 const sx=x=>w/2+x*scale,sy=z=>h/2-z*scale;
 const rect=(x,z,ww,dd,col)=>{c.fillStyle=col;c.strokeStyle='#7b3c31';c.lineWidth=1;c.fillRect(sx(x-ww/2),sy(z+dd/2),ww*scale,dd*scale);c.strokeRect(sx(x-ww/2),sy(z+dd/2),ww*scale,dd*scale);};
 const circ=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(sx(x),sy(z),Math.max(2,r*scale),0,Math.PI*2);c.fill();};
 const label=(s,x,z,size=12)=>{c.font='bold '+(mini?12:size)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#401f1c';c.fillStyle='#fff4d3';c.lineWidth=2.5;c.strokeText(s,sx(x),sy(z));c.fillText(s,sx(x),sy(z));};
 c.clearRect(0,0,w,h);c.fillStyle='#3d552e';c.fillRect(0,0,w,h);
 rect(0,0,2*caseysRoom.halfW,2*caseysRoom.halfD,'#e9d6a7');
 rect(0,-6.3,20.8,6.7,'#b48d6d');
 for(const b of [...caseysCounterSections,...caseysBoxes])rect(b.x,b.z,b.halfW*2,b.halfD*2,b.id?.startsWith('queue')?'#a07e43':'#bdab8a');
 for(const t of caseysTables)circ(t.x,t.z,t.r,'#8a583e');
 label('CASEY’S CORNER',0,3.9,14);label('COUNTER',0,-2,12);label('EXIT',0,8.9);circ(0,-4,.38,'#bf7b45');
 circ(p.x-caseysRoom.x,p.z-caseysRoom.z,.38,'#ffe296');circ(p.x-caseysRoom.x,p.z-caseysRoom.z,.17,'#fff');
}
