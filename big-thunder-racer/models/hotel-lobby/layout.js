// The lobby is a separate physical room in the same Babylon scene. It is
// deliberately outside all park coordinates and is only enabled on entry.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const lobbyEntry={x:-33.2,z:55.15,halfW:2.15,halfD:.65};
export const lobbyReturn={x:-33.2,z:56.75};
export const room={x:160,z:0,halfW:12.8,halfD:11,height:10.8};
export const roomSpawn={x:room.x,z:room.z+8.25};
const box=(x,z,halfW,halfD)=>({x,z,halfW,halfD});
// Local coordinates used by both render builder and collision.
export const lobbyBoxes=[
 {id:'reception',...box(-8.55,-1.1,2.15,.87)},
 {id:'library-north',...box(0,-10.15,10.6,.55)},
 {id:'library-west',...box(-12.05,1.8,.58,4.35)},
 {id:'library-east',...box(12.05,1.8,.58,4.35)},
 {id:'left-stair',...box(-7.65,-7.7,2.04,2.48)},
 {id:'right-stair',...box(7.65,-7.7,2.04,2.48)},
 {id:'sofa-left',...box(-7.0,4.35,2.0,.71)},
 {id:'sofa-right',...box(7.0,4.35,2.0,.71)},
 {id:'seat-left',...box(-5.65,2.0,.67,.69)},
 {id:'seat-right',...box(5.65,2.0,.67,.69)},
];
export const lobbyCircles=[
 {id:'coffee-left',x:-7.65,z:2.45,r:.68},
 {id:'coffee-right',x:7.65,z:2.45,r:.68},
 {id:'cabinet-left',x:-10.1,z:-5.0,r:.65},
 {id:'cabinet-right',x:10.1,z:-5.0,r:.65},
];
export function nearLobbyEntry(x,z){return Math.abs(x-lobbyEntry.x)<2.3 && z>=55.95&&z<59.4;}
export function lobbyEntryBlocks(x,z,pad=.34){return boxBlocks(lobbyEntry,x,z,pad);}
export function lobbyBlocks(x,z,pad=.34){
 const u=x-room.x,v=z-room.z;
 // Extra margin keeps camera and player visibly inside the enclosing walls.
 if(Math.abs(u)>room.halfW-pad-1.55||Math.abs(v)>room.halfD-pad-1.55)return true;
 return lobbyBoxes.some(b=>boxBlocks(b,u,v,pad))||lobbyCircles.some(b=>circleBlocks(b,u,v,pad));
}
export function nearLobbyExit(x,z){return Math.abs(x-room.x)<2.85&&z-room.z>7.6;}
export function indoorCameraRadius(x,z,alpha,desired){
 const u=x-room.x,v=z-room.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.65;
 let limit=desired;
 if(Math.abs(dx)>.001)limit=Math.min(limit,(dx>0?room.halfW-m-u:-room.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)limit=Math.min(limit,(dz>0?room.halfD-m-v:-room.halfD+m-v)/dz);
 return Math.max(1.2,limit);
}
export function drawLobbyMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;
 const w=canvas.width,h=canvas.height,scale=Math.min(w/(2*room.halfW+3),h/(2*room.halfD+3))*(mini?1:Math.max(.93,Math.min(1.4,zoom)));
 const sx=x=>w/2+x*scale,sy=z=>h/2-z*scale;
 c.clearRect(0,0,w,h);c.fillStyle='#22384a';c.fillRect(0,0,w,h);
 const rect=(x,z,ww,dd,col,edge='#d9b878')=>{c.fillStyle=col;c.strokeStyle=edge;c.lineWidth=1.2;c.beginPath();c.roundRect(sx(x-ww/2),sy(z+dd/2),ww*scale,dd*scale,2);c.fill();c.stroke();};
 const circle=(x,z,r,col)=>{c.beginPath();c.arc(sx(x),sy(z),Math.max(2,r*scale),0,Math.PI*2);c.fillStyle=col;c.fill();};
 const text=(s,x,z,size=12)=>{c.fillStyle='#fff0cc';c.strokeStyle='#22384a';c.lineWidth=3;c.font='bold '+(mini?12:size)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.strokeText(s,sx(x),sy(z));c.fillText(s,sx(x),sy(z));};
 rect(0,0,room.halfW*2,room.halfD*2,'#b2a28a');rect(0,.4,5.8,17.55,'#476382');
 for(const b of lobbyBoxes)rect(b.x,b.z,b.halfW*2,b.halfD*2,b.id.startsWith('library')?'#72513e':b.id.includes('stair')?'#8b7a66':'#365476');
 for(const b of lobbyCircles)circle(b.x,b.z,b.r,'#d2b687');
 circle(0,.1,2.3,'#d0aa60');circle(0,.1,2.06,'#b8d4dd');
 text('HOTEL LOBBY',0,-2.7,14);if(!mini){text('Royal library',0,-9.0);text('Reception',-8.55,-1.1);text('Crystal chandelier',0,.1,11);text('Seating',7,5.7);}
 text('EXIT',0,10.05);
 circle(p.x-room.x,p.z-room.z,Math.max(.36,4/scale),'#ffe296');circle(p.x-room.x,p.z-room.z,Math.max(.16,1.8/scale),'#ffffff');
}
