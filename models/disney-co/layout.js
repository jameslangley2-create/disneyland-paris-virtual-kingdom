import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
// The existing Paris façade between Lilly's Boutique and Casey's Corner
// is on guest-left (world +x), with the original store marker at this doorway.
export const disneyCoRoom=Object.freeze({x:550,z:0,halfW:10,halfD:9,height:7.7});
export const disneyCoSpawn=Object.freeze({x:550,z:5.6});
export const disneyCoEntry=Object.freeze({x:11.7,z:-37.25});
export const disneyCoReturn=Object.freeze({x:11.55,z:-37.25});
export const nearDisneyCoEntry=(x,z)=>Math.abs(x-disneyCoEntry.x)<1.35&&Math.abs(z-disneyCoEntry.z)<1.6;
export const disneyCoExit=Object.freeze({x:550,z:7.55});
export const nearDisneyCoExit=(x,z)=>Math.abs(x-disneyCoRoom.x)<2.2&&z>6.7&&z<8.2;
export const disneyCoKeeper={id:'disney-co-keeper',name:'Charlie',role:'Disney & Co. · Toy shopkeeper',x:550,z:-5.05,yaw:0,r:.42,range:4.7,inside:true,disneyco:true,shopkeeper:true,
 look:{gender:'male',skin:'#f1c7a5',hair:'#503a32',hairStyle:'classic',eyes:'hazel',outfit:'#9d433a',outfitStyle:'classic',trousers:'#303b4a',bottoms:'chinos',shoes:'boots',hat:'none',beard:'none'},
 greeting:'Step right up! Welcome to Disney & Co., our old-fashioned fairground toy shop.',directions:'Explore our toys, carnival displays and little balloon. Browse my ticket counter for souvenirs, hats and costumes.',moreLabel:'Browse toys & souvenirs',more:'A little fairground magic for your collection.'};
export const disneyCoCatalog=Object.freeze({pinIds:Object.freeze(['disney-co-toy-pin']),clothingIds:Object.freeze(['ears','roses','crimson','royal'])});
export const disneyCoBoxes=[
 {x:-7.85,z:0,halfW:.70,halfD:5.15}, // low west toy rail
 {x:7.8,z:.0,halfW:.88,halfD:5.2}, // stalls and shelves
 {x:-5.7,z:-7.35,halfW:2.72,halfD:.82}, // band organ
 {x:5.8,z:-7.35,halfW:2.65,halfD:.84}, // toy showcase
 {x:0,z:-3.55,halfW:2.65,halfD:.70}, // fair ticket counter
 {x:-5.85,z:5.4,halfW:1.35,halfD:.90}, // toy wagon
 {x:5.85,z:5.4,halfW:1.35,halfD:.90} // dress-up wagon
];
export const disneyCoTables=[{x:3.7,z:.45,r:1.52},{x:-3.8,z:.55,r:1.40}];
export function disneyCoBlocks(x,z,pad=.34){
 const u=x-disneyCoRoom.x,v=z-disneyCoRoom.z;
 if(!Number.isFinite(u)||!Number.isFinite(v)||Math.abs(u)>disneyCoRoom.halfW-.8-pad||Math.abs(v)>disneyCoRoom.halfD-.8-pad)return true;
 return disneyCoBoxes.some(b=>boxBlocks(b,u,v,pad))||disneyCoTables.some(t=>circleBlocks(t,u,v,pad));
}
export function disneyCoCameraRadius(x,z,alpha,desired){
 const u=x-disneyCoRoom.x,v=z-disneyCoRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.55;
 let lim=Math.min(6.5,desired);
 if(Math.abs(dx)>.001)lim=Math.min(lim,(dx>0?disneyCoRoom.halfW-m-u:-disneyCoRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)lim=Math.min(lim,(dz>0?disneyCoRoom.halfD-m-v:-disneyCoRoom.halfD+m-v)/dz);
 return Math.max(.85,lim);
}
export function drawDisneyCoMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w/23,h/21)*(mini?1:Math.max(.9,Math.min(1.3,zoom)));
 const sx=x=>w/2-x*s,sy=z=>h/2+z*s;
 const rect=(x,z,a,b,col)=>{c.fillStyle=col;c.fillRect(sx(x+a/2),sy(z-b/2),a*s,b*s)};
 const dot=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(sx(x),sy(z),Math.max(2,r*s),0,Math.PI*2);c.fill()};
 const label=(str,x,z)=>{c.font='bold '+(mini?10:12)+'px sans-serif';c.textAlign='center';c.fillStyle='#fff1cf';c.strokeStyle='#3c3328';c.lineWidth=2;c.strokeText(str,sx(x),sy(z));c.fillText(str,sx(x),sy(z));};
 c.fillStyle='#35465c';c.fillRect(0,0,w,h);rect(0,0,20,18,'#e2c398');
 for(const b of disneyCoBoxes)rect(b.x,b.z,b.halfW*2,b.halfD*2,'#845139');
 for(const t of disneyCoTables)dot(t.x,t.z,t.r,'#55798a');
 label('COUNTER',0,-3.55);label('BALLOON',3.7,.5);label('EXIT',0,7.55);dot(p.x-disneyCoRoom.x,p.z-disneyCoRoom.z,.42,'#ffe296');
}
