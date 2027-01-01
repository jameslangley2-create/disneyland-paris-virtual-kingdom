import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const emporiumRoom={x:440,z:0,halfW:10,halfD:9,height:7.4};
export const emporiumEntry={x:11.7,z:7.8};
export const emporiumSpawn={x:440,z:5.8};
export const nearEmporiumEntry=(x,z)=>Math.abs(x-emporiumEntry.x)<1.4&&Math.abs(z-emporiumEntry.z)<2.1;
export const esmeralda={id:'esmeralda-fortune',name:'Esmeralda',role:'Emporium · Fortune Teller',x:440,z:-.75,yaw:0,r:.48,range:4.7,inside:true,emporium:true,fortune:true,
 look:{gender:'female',skin:'#ba7959',hair:'#241b18',hairStyle:'long curls',eyes:'green',outfit:'#654076',outfitStyle:'royal',trousers:'#543854',bottoms:'skirt',shoes:'boots',earrings:'hoops'},
 greeting:'Welcome, traveller! Step closer, and let my crystal reveal a little park magic.',directions:'Come back every twelve hours for another reward. Your first visit grants my exclusive pin and 50 Park Coins.',moreLabel:'Read my fortune',more:'Your fortune awaits.'};
export const emporiumKeeper={id:'emporium-keeper',name:'Margot',role:'Emporium · Shopkeeper',x:435.1,z:-5.1,yaw:0,r:.42,range:4.7,inside:true,emporium:true,shopkeeper:true,
 look:{gender:'female',skin:'#f1c7a5',hair:'#503a32',hairStyle:'bun',eyes:'hazel',outfit:'#375570',outfitStyle:'classic',trousers:'#543854',bottoms:'skirt',shoes:'boots'},
 greeting:'Bonjour! Welcome to the Emporium. Our clothing and enamel souvenirs are all bought with Park Coins.',directions:'Visit Esmeralda at the fortune booth, browse the fortune shop’s curiosities, and return to Main Street at any time.',moreLabel:'Browse clothing & pins',more:'Browse our collection.'};
// All furnishings have matching solid footprints; rug and high suspended cards are scenic.
export const emporiumBoxes=[
 {x:0,z:-.75,halfW:1.00,halfD:.83}, // full brass-and-glass fortune cabinet
 {x:-4.9,z:-3.55,halfW:2.2,halfD:.65}, // Margot's counter
 {x:-5.3,z:-7.2,halfW:2.3,halfD:.72}, // rear credenza
 {x:3.9,z:-6.7,halfW:1.5,halfD:1.05}, // blue cup
 {x:7.8,z:-3.7,halfW:.92,halfD:1.15}, // rocket
 {x:7.1,z:2.9,halfW:1.42,halfD:1.4}, // mine train
 {x:-6.9,z:3.1,halfW:1.8,halfD:1.48}, // boat display
 {x:6.25,z:-.1,halfW:.85,halfD:1.0}, // antique pin cabinet
 {x:-8.0,z:-.1,halfW:.67,halfD:1.66}, // clothing rail
];
export const emporiumTables=[{x:3.75,z:5.6,r:.61}];
export function emporiumBlocks(x,z,pad=.34){
 const u=x-emporiumRoom.x,v=z-emporiumRoom.z;
 if(Math.abs(u)>emporiumRoom.halfW-.8-pad||Math.abs(v)>emporiumRoom.halfD-.8-pad)return true;
 return emporiumBoxes.some(b=>boxBlocks(b,u,v,pad))||emporiumTables.some(b=>circleBlocks(b,u,v,pad));
}
export function emporiumCameraRadius(x,z,alpha,desired){
 const u=x-emporiumRoom.x,v=z-emporiumRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.52;
 let lim=desired;
 if(Math.abs(dx)>.001)lim=Math.min(lim,(dx>0?emporiumRoom.halfW-m-u:-emporiumRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)lim=Math.min(lim,(dz>0?emporiumRoom.halfD-m-v:-emporiumRoom.halfD+m-v)/dz);
 return Math.max(1.0,Math.min(7.2,lim));
}
export function drawEmporiumMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w/22,h/21)*(mini?1:Math.max(.93,Math.min(1.3,zoom)));
 const sx=x=>w/2-x*s,sy=z=>h/2+z*s;
 const rect=(x,z,a,b,col)=>{c.fillStyle=col;c.fillRect(sx(x+a/2),sy(z-b/2),a*s,b*s)};
 const dot=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(sx(x),sy(z),Math.max(2,r*s),0,Math.PI*2);c.fill()};
 const label=(t,x,z)=>{c.font='bold '+(mini?10:12)+'px sans-serif';c.textAlign='center';c.fillStyle='#fff1cf';c.strokeStyle='#402b28';c.lineWidth=2;c.strokeText(t,sx(x),sy(z));c.fillText(t,sx(x),sy(z))};
 c.fillStyle='#251e34';c.fillRect(0,0,w,h);rect(0,0,20,18,'#af8967');dot(0,-.75,3.5,'#254d7e');
 for(const b of emporiumBoxes)rect(b.x,b.z,b.halfW*2,b.halfD*2,'#523023');
 for(const t of emporiumTables)dot(t.x,t.z,t.r,'#8e6640');
 label('SHOP',-4.9,-3.55);label('ESMERALDA',0,-.75);label('EXIT',0,8);dot(p.x-emporiumRoom.x,p.z-emporiumRoom.z,.4,'#ffe296');
}
