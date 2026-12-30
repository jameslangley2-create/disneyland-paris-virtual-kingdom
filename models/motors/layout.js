// Shared exterior arrival, a roomy isolated retail floor and precise furniture
// envelopes. Main Street Motors occupies the existing Market Street corner.
import {boxBlocks} from '../../park-collision.js?v=caseysterrace1';
export const motorsEntry=Object.freeze({x:-11.7,z:-10.4,halfW:1.8,halfD:2.0});
export const motorsReturn=Object.freeze({x:motorsEntry.x,z:motorsEntry.z});
export const motorsRoom=Object.freeze({x:800,z:0,halfW:13.8,halfD:12.5,height:7.8});
export const motorsSpawn=Object.freeze({x:800,z:3.8});
export const motorsAttendant=Object.freeze({id:'motors-clerk',name:'Arthur',role:'Main Street Motors · Clothing',x:800,z:-8.65,yaw:0,r:.42,range:4.8,inside:true,motors:true,shopkeeper:true,
 look:{gender:'male',skin:'#f1c7a5',hair:'#5d402e',hairStyle:'side part',eyes:'brown',outfit:'#244b44',trousers:'#38332e',shoes:'boots'},
 greeting:'Welcome to Main Street Motors! Once the town’s automobile showroom, we now carry the finest park clothing and accessories.',
 directions:'Browse the clothing rails and our vintage motoring display. I can help you try a new outfit.',
 moreLabel:'Browse Shop',more:'Find a little Main Street motoring style to take home.'});
export const motorsFixtures=Object.freeze([
 {id:'counter',x:0,z:-7.4,halfW:4.2,halfD:.72},
 {id:'car-display',x:-9.05,z:3.5,halfW:2.75,halfD:3.55},
 {id:'rack-west',x:-4.25,z:-2.0,halfW:.98,halfD:2.05},
 {id:'rack-east',x:4.25,z:-2.0,halfW:.98,halfD:2.05},
 {id:'rack-front',x:7.3,z:5.05,halfW:1.9,halfD:.85},
 {id:'display-east',x:11.5,z:0,halfW:.78,halfD:4.65},
 {id:'display-west',x:-11.5,z:-5.55,halfW:.78,halfD:3.25},
 {id:'folded-table',x:5.8,z:-6.0,halfW:1.35,halfD:.86},
 {id:'feature-table',x:3.4,z:2.7,halfW:1.12,halfD:.90},
 {id:'accessory-table',x:-3.35,z:6.05,halfW:1.0,halfD:.70},
 {id:'mannequins',x:10.55,z:8.2,halfW:1.35,halfD:.88}
]);
export const nearMotorsEntry=(x,z)=>Math.abs(x-motorsEntry.x)<motorsEntry.halfW&&Math.abs(z-motorsEntry.z)<motorsEntry.halfD;
export const nearMotorsExit=(x,z)=>Math.abs(x-motorsRoom.x)<3.1&&z>9.5&&z<11.2;
export function motorsBlocks(x,z,pad=.34){
 const u=x-motorsRoom.x,v=z-motorsRoom.z;
 if(Math.abs(u)>motorsRoom.halfW-.48-pad||Math.abs(v)>motorsRoom.halfD-.48-pad||v<-8.30)return true;
 return motorsFixtures.some(b=>boxBlocks(b,u,v,pad));
}
export function motorsCameraRadius(x,z,alpha,desired){
 const u=x-motorsRoom.x,v=z-motorsRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.55;
 let limit=desired;
 if(Math.abs(dx)>.001)limit=Math.min(limit,(dx>0?motorsRoom.halfW-m-u:-motorsRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)limit=Math.min(limit,(dz>0?motorsRoom.halfD-m-v:-motorsRoom.halfD+m-v)/dz);
 return Math.max(1,Math.min(15,limit));
}
export function drawMotorsMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w/30,h/27)*(mini?1:Math.max(.9,Math.min(1.5,zoom)));
 const sx=x=>w/2+x*s,sy=z=>h/2-z*s;
 const rect=(x,z,a,b,col)=>{c.fillStyle=col;c.strokeStyle='#c7ab73';c.lineWidth=1.2;c.fillRect(sx(x-a/2),sy(z+b/2),a*s,b*s);c.strokeRect(sx(x-a/2),sy(z+b/2),a*s,b*s);};
 const dot=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(sx(x),sy(z),r*s,0,Math.PI*2);c.fill()};
 const label=(t,x,z)=>{c.font='bold '+(mini?9:12)+'px Georgia';c.textAlign='center';c.fillStyle='#fff5cf';c.strokeStyle='#244239';c.lineWidth=3;c.strokeText(t,sx(x),sy(z));c.fillText(t,sx(x),sy(z));};
 c.clearRect(0,0,w,h);c.fillStyle='#2f4c40';c.fillRect(0,0,w,h);rect(0,0,26.5,24,'#cbbda1');
 for(const f of motorsFixtures)rect(f.x,f.z,f.halfW*2,f.halfD*2,f.id==='car-display'?'#4a5346':'#875e41');
 label('MAIN STREET MOTORS',0,7.1);label('MOTORCAR',-9.05,3.5);label('COUNTER',0,-7.4);label('EXIT',0,11);dot(p.x-motorsRoom.x,p.z,.36,'#ffdc64');
}
