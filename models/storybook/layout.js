import {boxBlocks,circleBlocks} from '../../park-collision.js?v=2';
export const storyRoom={x:260,z:0,halfW:8.5,halfD:8.6,height:6.3};
export const storySpawn={x:260,z:4.25};
export const storyBookseller={id:'storybook-bookseller',name:'Clara',role:'The Storybook Store · Bookseller',x:260,z:-4.6,yaw:0,r:.42,range:4.7,inside:true,storybook:true,
 look:{gender:'female',skin:'#f1c7a5',hair:'#5c3928',hairStyle:'bun',eyes:'brown',outfit:'#5f3948',outfitStyle:'classic',trousers:'#3c303b',bottoms:'skirt',shoes:'boots'},
 greeting:'Bonjour! Welcome to The Storybook Store. Come in and explore our little Victorian library. Our bookshop enamel pin is 100 Park Coins.',
 directions:'Browse the shelves, stationery and park-history displays, and collect our exclusive bookshop pin. Return to Town Square whenever you are ready.',
 moreLabel:'Buy Storybook Store pin · 100 coins',more:'An original open-book enamel souvenir, exclusive to our counter.'};
export const storyBoxes=[
 {x:-7,z:0,halfW:.85,halfD:6.9},{x:7,z:0,halfW:.85,halfD:6.9},
 {x:0,z:-7.1,halfW:6.2,halfD:.65},{x:0,z:-3.15,halfW:3.3,halfD:.55},
 {x:-4.4,z:3.6,halfW:1.15,halfD:.65},{x:4.4,z:3.6,halfW:1.15,halfD:.65}
];
export const storyTables=[{x:0,z:1.1,r:1.25}];
export function storyBlocks(x,z,pad=.34){
 const u=x-storyRoom.x,v=z-storyRoom.z;
 if(Math.abs(u)>storyRoom.halfW-pad-1.1||Math.abs(v)>storyRoom.halfD-pad-1.1||v<-3.75)return true;
 return storyBoxes.some(b=>boxBlocks(b,u,v,pad))||storyTables.some(b=>circleBlocks(b,u,v,pad));
}
export function storyCameraRadius(x,z,alpha,desired){
 const u=x-storyRoom.x,v=z-storyRoom.z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.55;
 let limit=desired;
 if(Math.abs(dx)>.001)limit=Math.min(limit,(dx>0?storyRoom.halfW-m-u:-storyRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)limit=Math.min(limit,(dz>0?storyRoom.halfD-m-v:-storyRoom.halfD+m-v)/dz);
 return Math.max(1.0,Math.min(4.6,limit));
}
export function drawStoryMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w/19,h/19)*(mini?1:Math.max(.93,Math.min(1.3,zoom)));
 const sx=x=>w/2+x*s,sy=z=>h/2-z*s;
 const rect=(x,z,ww,dd,col)=>{c.fillStyle=col;c.fillRect(sx(x-ww/2),sy(z+dd/2),ww*s,dd*s);};
 const dot=(x,z,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(sx(x),sy(z),Math.max(2,r*s),0,Math.PI*2);c.fill();};
 const label=(str,x,z)=>{c.font='bold '+(mini?12:12)+'px sans-serif';c.textAlign='center';c.fillStyle='#fff1cf';c.strokeStyle='#402b28';c.lineWidth=2;c.strokeText(str,sx(x),sy(z));c.fillText(str,sx(x),sy(z));};
 c.fillStyle='#445748';c.fillRect(0,0,w,h);rect(0,0,17,17.2,'#d3b78c');rect(0,-5.5,16,5.5,'#b59a78');
 for(const b of storyBoxes)rect(b.x,b.z,2*b.halfW,2*b.halfD,'#684235');
 for(const t of storyTables)dot(t.x,t.z,t.r,'#855e43');
 label('STORYBOOK STORE',0,4.7);label('BOOKSELLER',0,-3.0);label('EXIT',0,7.5);dot(0,-4.6,.4,'#b78b60');dot(p.x-storyRoom.x,p.z-storyRoom.z,.4,'#ffe296');
}
