// Actual Paris boutique is just off the ground-floor passage on the visitor's
// right. Interior is a compact off-map room, entered explicitly at the door.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const boutiqueRoom=Object.freeze({x:500,z:0,halfW:10,halfD:9,height:8.2});
export const boutiqueSpawn=Object.freeze({x:500,z:5.5});
export const boutiqueEntry=Object.freeze({x:-1.55,z:-83.6});
export const boutiqueReturn=Object.freeze({x:-1.1,z:-83.6});
export const nearBoutiqueEntry=(x,z)=>x<-0.65&&x>-2.3&&Math.abs(z-boutiqueEntry.z)<1.45;
export const boutiqueExit=Object.freeze({x:500,z:7.55});
export const nearBoutiqueExit=(x,z)=>Math.abs(x-boutiqueRoom.x)<2.25&&z>6.7&&z<8.2;
export const boutiqueKeeper={id:'castle-boutique-keeper',name:'Noëlle',role:'La Boutique du Château · Shopkeeper',x:500,z:-5.05,yaw:0,r:.42,range:4.7,inside:true,boutique:true,shopkeeper:true,
 look:{gender:'female',skin:'#f1c7a5',hair:'#604033',hairStyle:'bun',eyes:'hazel',outfit:'#305849',outfitStyle:'classic',trousers:'#633b48',bottoms:'skirt',shoes:'boots'},
 greeting:'Bonjour! Welcome to La Boutique du Château. Here in the castle, our festive season lasts all year.',directions:'Look around the Christmas tree, discover our ornaments and seasonal souvenirs, or browse my counter for our exclusive castle holiday pin.',moreLabel:'Browse seasonal souvenirs',more:'Take a little castle magic home.'};
export const boutiqueBoxes=[
 {x:-7.85,z:0,halfW:.70,halfD:5.15},
 {x:7.80,z:0,halfW:.86,halfD:5.2},
 {x:-5.7,z:-7.45,halfW:2.75,halfD:.78},
 {x:5.65,z:-7.45,halfW:1.90,halfD:.75},
 {x:0,z:-3.55,halfW:2.70,halfD:.71},
 {x:5.85,z:5.25,halfW:1.35,halfD:.88},
 {x:-5.85,z:5.25,halfW:1.35,halfD:.88}
];
export const boutiqueTables=[{x:3.7,z:.50,r:1.48},{x:-3.8,z:.65,r:1.36}];
export function boutiqueBlocks(x,z,pad=.34){
 const u=x-boutiqueRoom.x,v=z-boutiqueRoom.z;
 if(!Number.isFinite(u)||!Number.isFinite(v)||Math.abs(u)>boutiqueRoom.halfW-.80-pad||Math.abs(v)>boutiqueRoom.halfD-.80-pad)return true;
 return boutiqueBoxes.some(b=>boxBlocks(b,u,v,pad))||boutiqueTables.some(b=>circleBlocks(b,u,v,pad));
}
export function boutiqueCameraRadius(x,z,alpha,desired){
 const u=x-boutiqueRoom.x,v=z-boutiqueRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.55;
 let l=Math.min(desired,6.5);
 if(Math.abs(dx)>.001)l=Math.min(l,(dx>0?boutiqueRoom.halfW-m-u:-boutiqueRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)l=Math.min(l,(dz>0?boutiqueRoom.halfD-m-v:-boutiqueRoom.halfD+m-v)/dz);
 return Math.max(.85,l);
}
export const fireworksGalleryReturn=Object.freeze({x:310,z:-2.75});
export function nearFireworksStair(x,z){
 // The upper door is visually at the staircase landing. Existing flat-floor
 // controller activates it from the reachable rope at the foot of the stairs.
 return Math.abs(x-310)<2.25&&z>=-3.5&&z<=-1.8;
}
export function drawBoutiqueMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w/23,h/21)*(mini?1:Math.max(.9,Math.min(1.3,zoom)));
 const sx=x=>w/2-x*s,sy=z=>h/2+z*s;
 const rect=(x,z,a,b,col)=>{c.fillStyle=col;c.fillRect(sx(x+a/2),sy(z-b/2),a*s,b*s)};
 const dot=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(sx(x),sy(z),Math.max(2,r*s),0,Math.PI*2);c.fill()};
 const label=(str,x,z)=>{c.font='bold '+(mini?10:12)+'px sans-serif';c.textAlign='center';c.fillStyle='#fff1cf';c.strokeStyle='#3c3328';c.lineWidth=2;c.strokeText(str,sx(x),sy(z));c.fillText(str,sx(x),sy(z))};
 c.fillStyle='#263e38';c.fillRect(0,0,w,h);rect(0,0,20,18,'#a7a184');
 for(const b of boutiqueBoxes)rect(b.x,b.z,b.halfW*2,b.halfD*2,'#694c35');
 for(const t of boutiqueTables)dot(t.x,t.z,t.r,'#41664c');
 label('COUNTER',0,-3.55);label('TREE',3.7,.5);label('EXIT',0,7.55);dot(p.x-boutiqueRoom.x,p.z-boutiqueRoom.z,.42,'#ffe296');
}
// Separate ground-floor access door to the existing upstairs gallery.
export const castleUpstairsEntry=Object.freeze({x:1.55,z:-75.65});
export const castleUpstairsReturn=Object.freeze({x:1.1,z:-75.65});
export const nearCastleUpstairs=(x,z)=>x>.65&&x<2.3&&Math.abs(z-castleUpstairsEntry.z)<1.35;
