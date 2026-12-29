// Main Street approach and isolated interior. Coordinates are shared by room, map and game.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const caseysEntry={x:11.7,z:-45.3,halfW:2.3,halfD:2.1};
export const caseysReturn={x:11.7,z:-45.3};
export const caseysRoom={x:210,z:0,halfW:10.8,halfD:10,height:5.8};
export const caseysSpawn={x:210,z:8};
export const caseysCashier={x:210,z:-4};
export const nearCaseysEntry=(x,z)=>Math.abs(x-caseysEntry.x)<caseysEntry.halfW&&Math.abs(z-caseysEntry.z)<caseysEntry.halfD;
export const nearCaseysExit=(x,z)=>Math.abs(x-caseysRoom.x)<2.85&&z-caseysRoom.z>7.4;
export const caseysBoxes=[
 {id:'counter',x:0,z:-2,halfW:4.4,halfD:.65},
 {id:'left-counter',x:-7.25,z:-2,halfW:2.85,halfD:.65},
 {id:'right-counter',x:7.25,z:-2,halfW:2.85,halfD:.65},
 {id:'banquette-left',x:-9.25,z:4.1,halfW:.66,halfD:4.3},
 {id:'banquette-right',x:9.25,z:4.1,halfW:.66,halfD:4.3},
];
export const caseysTables=[-1,1].flatMap(s=>[1.5,4.7,7.5].map(z=>({x:s*7.1,z,r:1.30})));
export function caseysBlocks(x,z,pad=.34){
 const u=x-caseysRoom.x,v=z-caseysRoom.z;
 if(Math.abs(u)>caseysRoom.halfW-pad-1.1||Math.abs(v)>caseysRoom.halfD-pad-1.1||v<-2.7)return true;
 return caseysBoxes.some(b=>boxBlocks(b,u,v,pad))||caseysTables.some(b=>circleBlocks(b,u,v,pad));
}
export function caseysCameraRadius(x,z,alpha,desired){
 const u=x-caseysRoom.x,v=z-caseysRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.65;
 let limit=desired;
 if(Math.abs(dx)>.001)limit=Math.min(limit,(dx>0?caseysRoom.halfW-m-u:-caseysRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)limit=Math.min(limit,(dz>0?caseysRoom.halfD-m-v:-caseysRoom.halfD+m-v)/dz);
 return Math.max(1.0,Math.min(5.4,limit));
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
 for(const b of caseysBoxes)rect(b.x,b.z,b.halfW*2,b.halfD*2,'#8b302d');
 for(const t of caseysTables)circ(t.x,t.z,t.r,'#8a583e');
 label('CASEY’S CORNER',0,3.9,14);label('COUNTER',0,-2,12);label('EXIT',0,9.2);circ(0,-4,.38,'#bf7b45');
 circ(p.x-caseysRoom.x,p.z-caseysRoom.z,.38,'#ffe296');circ(p.x-caseysRoom.x,p.z-caseysRoom.z,.17,'#fff');
}
