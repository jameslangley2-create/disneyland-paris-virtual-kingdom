import {boxBlocks} from '../../park-collision.js?v=2';
export const importsExterior={x:-71,z:-111.5,halfW:5,halfD:6.5};
export const importsExteriorBoxes=[{id:'small-world-imports',...importsExterior}];
export const importsEntry={x:-64.5,z:-111.5,halfW:1.35,halfD:2.0};
export const importsReturn={x:-64.3,z:-111.5};
export const importsExit=importsReturn;
export const importsRoom={x:860,z:0,halfW:12.5,halfD:11,height:8.5};
export const importsSpawn={x:860,z:6.6};
export const nearImportsEntry=(x,z)=>Math.abs(x-importsEntry.x)<importsEntry.halfW&&Math.abs(z-importsEntry.z)<importsEntry.halfD;
export const nearImportsExit=(x,z)=>Math.abs(x-importsRoom.x)<2.5&&z-importsRoom.z>8.5;
export const importsAttendant={id:'small-world-imports-keeper',name:'Amélie',role:"It's a Small World Imports · World Bazaar Host",x:860,z:-6.2,yaw:0,r:.42,range:4.7,inside:true,imports:true,shopkeeper:true,look:{gender:'female',skin:'#bd855f',hair:'#563323',hairStyle:'bun',eyes:'brown',outfit:'#387e94',outfitStyle:'classic',trousers:'#f4dbc0',bottoms:'skirt',shoes:'boots'},greeting:"Bonjour, bienvenue! Our little world is full of colourful treasures from Fantasyland. Have a look around, or browse our selection of collectible pins.",directions:"You'll find the promenade and the Small World attraction just outside.",moreLabel:'Browse souvenirs',more:'Discover a little treasure from around the world.'};
export const importsBoxes=[
 {id:'counter',x:0,z:-5.15,halfW:5.4,halfD:.75},
 {id:'wall-display-west',x:-10.75,z:-.2,halfW:.72,halfD:6.7},
 {id:'wall-display-east',x:10.75,z:-.2,halfW:.72,halfD:6.7},
 {id:'island-west',x:-6.4,z:1.0,halfW:1.7,halfD:2.2},
 {id:'island-east',x:6.4,z:1.0,halfW:1.7,halfD:2.2},
];
export function importsBlocks(x,z,pad=.34){
 const u=x-importsRoom.x,v=z-importsRoom.z;
 if(Math.abs(u)>importsRoom.halfW-pad-.7||v>importsRoom.halfD-pad-.5||v<-6.15)return true;
 return importsBoxes.some(b=>boxBlocks(b,u,v,pad));
}
export function importsCameraRadius(x,z,alpha,desired){
 const u=x-importsRoom.x,v=z-importsRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.46;
 let limit=desired;
 if(Math.abs(dx)>.001)limit=Math.min(limit,(dx>0?importsRoom.halfW-m-u:-importsRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)limit=Math.min(limit,(dz>0?importsRoom.halfD+4-m-v:-importsRoom.halfD+m-v)/dz);
 return Math.max(1,Math.min(desired,limit));
}
export function importsEntryView(aspect=1.6){
 return {alpha:Math.PI/2,beta:1.14,radius:13.3,fov:aspect<.65?1.24:aspect<1?.99:.82};
}
export function drawImportsMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w/27,h/24)*(mini?1:Math.max(.9,Math.min(1.35,zoom)));
 const sx=x=>w/2-x*s,sy=z=>h/2+z*s;
 const rect=(x,z,a,b,col)=>{c.fillStyle=col;c.strokeStyle='#93714c';c.lineWidth=1.2;c.fillRect(sx(x+a/2),sy(z-b/2),a*s,b*s);c.strokeRect(sx(x+a/2),sy(z-b/2),a*s,b*s)};
 const label=(t,x,z)=>{c.font='bold '+(mini?9:12)+'px sans-serif';c.textAlign='center';c.fillStyle='#fff5cf';c.strokeStyle='#385b5b';c.lineWidth=3;c.strokeText(t,sx(x),sy(z));c.fillText(t,sx(x),sy(z))};
 const dot=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(sx(x),sy(z),Math.max(2,r*s),0,Math.PI*2);c.fill()};
 c.clearRect(0,0,w,h);c.fillStyle='#325f65';c.fillRect(0,0,w,h);rect(0,0,25,22,'#e8d8b3');rect(0,-8.45,24,4.3,'#c7c1de');
 for(const b of importsBoxes)rect(b.x,b.z,2*b.halfW,2*b.halfD,'#8bb2bd');
 label('SMALL WORLD IMPORTS',0,4.9);label('COUNTER',0,-5.15);label('EXIT',0,10);dot(0,-6.2,.35,'#d48c49');dot(p.x-importsRoom.x,p.z-importsRoom.z,.4,'#ffe55b');
}
