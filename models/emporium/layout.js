import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const emporiumRoom={x:440,z:0,halfW:10,halfD:9,height:7.4};
export const emporiumEntry={x:11.7,z:7.8};
export const emporiumSpawn={x:440,z:5.8};
export const nearEmporiumEntry=(x,z)=>Math.abs(x-emporiumEntry.x)<1.4&&Math.abs(z-emporiumEntry.z)<2.1;
export const esmeralda={id:'esmeralda-fortune',name:'Esmeralda',role:'Emporium · Fortune Teller',x:444.7,z:-5.1,yaw:0,r:.48,range:4.7,inside:true,emporium:true,fortune:true,
 look:{gender:'female',skin:'#ba7959',hair:'#241b18',hairStyle:'long curls',eyes:'green',outfit:'#654076',outfitStyle:'royal',trousers:'#543854',bottoms:'skirt',shoes:'boots',earrings:'hoops'},
 greeting:'Welcome, traveller! Step closer, and let my crystal reveal a little park magic.',directions:'Come back every twelve hours for another reward. Your first visit grants my exclusive pin and 40 Park Coins.',moreLabel:'Read my fortune',more:'Your fortune awaits.'};
export const emporiumKeeper={id:'emporium-keeper',name:'Margot',role:'Emporium · Shopkeeper',x:435.1,z:-5.1,yaw:0,r:.42,range:4.7,inside:true,emporium:true,shopkeeper:true,
 look:{gender:'female',skin:'#f1c7a5',hair:'#503a32',hairStyle:'bun',eyes:'hazel',outfit:'#375570',outfitStyle:'classic',trousers:'#543854',bottoms:'skirt',shoes:'boots'},
 greeting:'Bonjour! Welcome to the Emporium. Our clothing and enamel souvenirs are all bought with Park Coins.',directions:'Visit Esmeralda at the fortune booth, browse the clothing displays, and return to Main Street at any time.',moreLabel:'Browse clothing & pins',more:'Browse our collection.'};
export const emporiumBoxes=[
 {x:-8.65,z:0,halfW:.85,halfD:7.3},{x:8.65,z:0,halfW:.85,halfD:7.3},
 {x:0,z:-7.9,halfW:8.2,halfD:.65},{x:-4.9,z:-3.55,halfW:3.05,halfD:.58},{x:4.7,z:-3.7,halfW:2.75,halfD:.65},
 {x:-4.5,z:3.3,halfW:1.4,halfD:1.04},{x:4.5,z:3.3,halfW:1.4,halfD:1.04},
 {x:-3.4,z:.35,halfW:1.5,halfD:.48},{x:3.4,z:.35,halfW:1.5,halfD:.48}
];
export const emporiumTables=[{x:0,z:2.9,r:1.0}];
export function emporiumBlocks(x,z,pad=.34){
 const u=x-emporiumRoom.x,v=z-emporiumRoom.z;
 if(Math.abs(u)>emporiumRoom.halfW-1.05-pad||Math.abs(v)>emporiumRoom.halfD-1.05-pad||v<-4.4)return true;
 return emporiumBoxes.some(b=>boxBlocks(b,u,v,pad))||emporiumTables.some(b=>circleBlocks(b,u,v,pad));
}
export function emporiumCameraRadius(x,z,alpha,desired){
 const u=x-emporiumRoom.x,v=z-emporiumRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.55;
 let lim=desired;
 if(Math.abs(dx)>.001)lim=Math.min(lim,(dx>0?emporiumRoom.halfW-m-u:-emporiumRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)lim=Math.min(lim,(dz>0?emporiumRoom.halfD-m-v:-emporiumRoom.halfD+m-v)/dz);
 return Math.max(1.0,Math.min(4.6,lim));
}
export function drawEmporiumMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w/22,h/21)*(mini?1:Math.max(.93,Math.min(1.3,zoom)));
 const rect=(x,z,a,b,col)=>{c.fillStyle=col;c.fillRect(w/2+(x-a/2)*s,h/2-(z+b/2)*s,a*s,b*s)};
 const dot=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(w/2+x*s,h/2-z*s,Math.max(2,r*s),0,Math.PI*2);c.fill()};
 const label=(t,x,z)=>{c.font='bold 12px sans-serif';c.textAlign='center';c.fillStyle='#fff1cf';c.strokeStyle='#402b28';c.lineWidth=2;c.strokeText(t,w/2+x*s,h/2-z*s);c.fillText(t,w/2+x*s,h/2-z*s)};
 c.fillStyle='#36463f';c.fillRect(0,0,w,h);rect(0,0,20,18,'#e0c29a');
 for(const b of emporiumBoxes)rect(b.x,b.z,b.halfW*2,b.halfD*2,'#73503b');
 for(const t of emporiumTables)dot(t.x,t.z,t.r,'#8e6640');
 label('EMPORIUM',0,6.4);label('SHOP',-4.9,-4.8);label('ESMERALDA',4.7,-4.8);label('EXIT',0,8.5);dot(p.x-emporiumRoom.x,p.z-emporiumRoom.z,.4,'#ffe296');
}
