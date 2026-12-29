// Actual Main Street facade at x=-18,z=2. The doorway prompt is on the street
// side of the existing solid facade; shop is loaded off-map on first entry.
import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const candyEntry={x:-11.7,z:2,halfW:1.35,halfD:2.0};
export const candyReturn={x:candyEntry.x,z:candyEntry.z};
export const candyRoom={x:600,z:0,halfW:10,halfD:9,height:7.4};
export const candySpawn={x:600,z:6.35};
export const nearCandyEntry=(x,z)=>Math.abs(x-candyEntry.x)<candyEntry.halfW&&Math.abs(z-candyEntry.z)<candyEntry.halfD;
export const nearCandyExit=(x,z)=>Math.abs(x-candyRoom.x)<2.6&&z-candyRoom.z>6.0;
export const candyAttendant={id:'boardwalk-confectioner',name:'Madeleine',role:'Boardwalk Candy Palace · Confectioner',x:600,z:-5.9,yaw:0,r:.42,range:4.7,inside:true,candy:true,shopkeeper:true,
 look:{gender:'female',skin:'#e7b68e',hair:'#4c2b1f',hairStyle:'bun',eyes:'hazel',outfit:'#b26b75',outfitStyle:'classic',trousers:'#d9cab6',bottoms:'skirt',shoes:'boots'},
 greeting:'Bonjour! Welcome to our little seaside palace of sweets. Explore the candy jars, cakes and lollipops, and take home our exclusive Candy Palace souvenir pin!',
 directions:'Our sweets and souvenirs celebrate the old Atlantic City boardwalk. Browse our stand, or head back to Main Street whenever you like.',
 moreLabel:'Browse sweet souvenirs',more:'Find a special souvenir for your lanyard.'};
export const candyBoxes=[
 {id:'counter',x:0,z:-4.05,halfW:5.05,halfD:.78},
 {id:'counter-left',x:-7.2,z:-4.65,halfW:2.15,halfD:.39},
 {id:'counter-right',x:7.2,z:-4.65,halfW:2.15,halfD:.39},
 {id:'dispensers',x:8.45,z:-.3,halfW:.98,halfD:3.65},
 {id:'island-west',x:-5.6,z:1.3,halfW:1.55,halfD:1.7},
 {id:'island-east',x:5.1,z:3.25,halfW:1.35,halfD:1.55},
];
export const candyColumns=[-1,1].map(s=>({x:s*6.2,z:-6.55,r:.61}));
export function candyBlocks(x,z,pad=.34){
 const u=x-candyRoom.x,v=z-candyRoom.z;
 if(Math.abs(u)>candyRoom.halfW-pad-1.03||Math.abs(v)>candyRoom.halfD-pad-1.03||v<-4.95)return true;
 return candyBoxes.some(b=>boxBlocks(b,u,v,pad))||candyColumns.some(b=>circleBlocks(b,u,v,pad));
}
export function drawCandyMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w/22,h/20)*(mini?1:Math.max(.93,Math.min(1.3,zoom)));
 const sx=x=>w/2-x*s,sy=z=>h/2+z*s;
 const rect=(x,z,a,b,col)=>{c.fillStyle=col;c.strokeStyle='#905a43';c.lineWidth=1.2;c.fillRect(sx(x+a/2),sy(z-b/2),a*s,b*s);c.strokeRect(sx(x+a/2),sy(z-b/2),a*s,b*s)};
 const dot=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(sx(x),sy(z),Math.max(2,r*s),0,Math.PI*2);c.fill()};
 const label=(t,x,z)=>{c.font='bold '+(mini?9:12)+'px sans-serif';c.textAlign='center';c.fillStyle='#fff5cf';c.strokeStyle='#385b5b';c.lineWidth=3;c.strokeText(t,sx(x),sy(z));c.fillText(t,sx(x),sy(z))};
 c.clearRect(0,0,w,h);c.fillStyle='#325f65';c.fillRect(0,0,w,h);
 rect(0,0,20,18,'#dac6a1');rect(0,-6.9,19.1,3.8,'#c6907c');
 for(const b of candyBoxes)rect(b.x,b.z,2*b.halfW,2*b.halfD,b.id==='dispensers'?'#448f89':'#b86d65');
 for(const d of candyColumns)dot(d.x,d.z,d.r,'#e4b457');
 label('BOARDWALK CANDY PALACE',0,5.1);label('COUNTER',0,-4.05);label('EXIT',0,8);dot(0,-5.9,.35,'#d48c49');dot(p.x-candyRoom.x,p.z-candyRoom.z,.4,'#ffe55b');
}
export const candyExit=candyReturn;
export function candyCameraRadius(x,z,alpha,desired){
 const u=x-candyRoom.x,v=z-candyRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.58;
 let limit=desired;
 if(Math.abs(dx)>.001)limit=Math.min(limit,(dx>0?candyRoom.halfW-m-u:-candyRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)limit=Math.min(limit,(dz>0?candyRoom.halfD-m-v:-candyRoom.halfD+m-v)/dz);
 return Math.max(1,Math.min(5.2,limit));
}
