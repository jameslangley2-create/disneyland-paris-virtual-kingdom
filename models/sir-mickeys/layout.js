// Sir Mickey's occupies a reserved Fantasyland plot and an independently
// streamed retail room. Coordinates match authored fixtures and door.
import {boxBlocks} from '../../park-collision.js?v=caseysterrace1';
export const sirMickeysExterior=Object.freeze({id:'sir-mickeys',x:-21.7,z:-123.35,halfW:6.3,halfD:5.65});
export const sirMickeysEntry=Object.freeze({x:-14.0,z:-124.2,halfW:1.4,halfD:1.8});
export const sirMickeysReturn=Object.freeze({x:-12.7,z:-124.2});
export const sirMickeysRoom=Object.freeze({x:920,z:0,halfW:13,halfD:12.5,height:11.2});
export const sirMickeysSpawn=Object.freeze({x:920,z:6.8});
export const sirMickeysAttendant=Object.freeze({id:'sir-mickeys-clerk',name:'Léon',role:"Sir Mickey’s Boutique · Royal Tailor",x:920,z:-8.65,yaw:0,r:.42,range:5.0,inside:true,sirMickeys:true,shopkeeper:true,
 look:{gender:'male',skin:'#bc8662',hair:'#493026',hairStyle:'side part',eyes:'brown',outfitStyle:'fantasy tailor doublet',outfit:'#426747',bottoms:'fantasy russet trousers',trousers:'#885945',shoes:'boots',hat:'fantasy feather cap'},
 greeting:'Welcome to Sir Mickey’s Boutique! Here you’ll find clothing worthy of the most wonderful storybooks in Fantasyland, and our Medieval Magic Mickey Knight pin.',
 directions:'Explore our royal, knightly, magical and fairy-tale collections. Each garment can be bought and worn separately. Browse our Pins tab for Mickey Knight, 150 Park Coins.',
 moreLabel:'Browse Shop',more:'Discover our finest embroidered costumes, accessories and collectible enamel pin.'});
export const sirMickeysFixtures=Object.freeze([
 {id:'carousel-display',x:0,z:1.0,halfW:1.76,halfD:1.76},
 {id:'counter',x:0,z:-7.1,halfW:4.25,halfD:.78},
 {id:'royal-display',x:-8.0,z:-5.4,halfW:2.0,halfD:1.1},
 {id:'sorcerer-display',x:8.0,z:-5.4,halfW:2.0,halfD:1.1},
 {id:'knight-rack',x:-8.8,z:1.5,halfW:1.35,halfD:2.0},
 {id:'rose-display',x:8.8,z:1.5,halfW:1.35,halfD:2.0},
 {id:'tailor-table',x:-5.2,z:6.5,halfW:1.6,halfD:1.1},
 {id:'accessory-table',x:5.25,z:6.5,halfW:1.4,halfD:1.0},
 {id:'wall-shelves-west',x:-11.8,z:-.8,halfW:.68,halfD:7.8},
 {id:'wall-shelves-east',x:11.8,z:-.8,halfW:.68,halfD:7.8},
 {id:'rear-case-west',x:-8.7,z:-10.0,halfW:3.0,halfD:.72},
 {id:'rear-case-east',x:8.7,z:-10.0,halfW:3.0,halfD:.72}
]);
export const nearSirMickeysEntry=(x,z)=>Math.abs(x-sirMickeysEntry.x)<sirMickeysEntry.halfW&&Math.abs(z-sirMickeysEntry.z)<sirMickeysEntry.halfD;
export const nearSirMickeysExit=(x,z)=>Math.abs(x-sirMickeysRoom.x)<2.5&&z>9.5&&z<11.5;
export function sirMickeysBlocks(x,z,pad=.34){
 const u=x-sirMickeysRoom.x,v=z-sirMickeysRoom.z;
 if(Math.abs(u)>sirMickeysRoom.halfW-.48-pad||Math.abs(v)>sirMickeysRoom.halfD-.48-pad||v<-8.15)return true;
 return sirMickeysFixtures.some(b=>boxBlocks(b,u,v,pad));
}
export function sirMickeysCameraRadius(x,z,alpha,desired){
 const u=x-sirMickeysRoom.x,v=z,dx=Math.cos(alpha),dz=Math.sin(alpha),m=.55;let limit=desired;
 if(Math.abs(dx)>.001)limit=Math.min(limit,(dx>0?sirMickeysRoom.halfW-m-u:-sirMickeysRoom.halfW+m-u)/dx);
 if(Math.abs(dz)>.001)limit=Math.min(limit,(dz>0?sirMickeysRoom.halfD-m-v:-sirMickeysRoom.halfD+m-v)/dz);
 // The new central carousel rises above the normal follow camera.
 // Shorten only an orbit arm that would cross that specific display.
 // Existing wall limits, maximum zoom and all other fixtures are unchanged.
 const b=sirMickeysFixtures[0],guard=.24;
 let lo=0,hi=Infinity,hit=true;
 for(const [p,d,c,h] of [[u,dx,b.x,b.halfW+guard],[v,dz,b.z,b.halfD+guard]]){
  if(Math.abs(d)<.001){if(p<c-h||p>c+h)hit=false;continue;}
  const a=(c-h-p)/d,q=(c+h-p)/d;lo=Math.max(lo,Math.min(a,q));hi=Math.min(hi,Math.max(a,q));
 }
 if(hit&&hi>=lo&&lo>.05)limit=Math.min(limit,lo);

 return Math.max(1,Math.min(15,limit));
}
export function drawSirMickeysMap(canvas,p,zoom=1,mini=false){
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height,s=Math.min(w/29,h/27)*(mini?1:Math.max(.9,Math.min(1.5,zoom)));
 const sx=x=>w/2+x*s,sy=z=>h/2-z*s;
 const rect=(x,z,a,b,col)=>{c.fillStyle=col;c.strokeStyle='#c7ab73';c.lineWidth=1.2;c.fillRect(sx(x-a/2),sy(z+b/2),a*s,b*s);c.strokeRect(sx(x-a/2),sy(z+b/2),a*s,b*s);};
 const label=(t,x,z)=>{c.font='bold '+(mini?9:12)+'px Georgia';c.textAlign='center';c.fillStyle='#fff5cf';c.strokeStyle='#342540';c.lineWidth=3;c.strokeText(t,sx(x),sy(z));c.fillText(t,sx(x),sy(z));};
 c.clearRect(0,0,w,h);c.fillStyle='#433751';c.fillRect(0,0,w,h);rect(0,0,25,24,'#dbcaac');
 for(const f of sirMickeysFixtures)rect(f.x,f.z,f.halfW*2,f.halfD*2,f.id==='counter'?'#455e64':'#875e41');
 label('SIR MICKEY’S BOUTIQUE',0,7.2);label('ROYAL',-8,-5.4);label('MAGIC',8,-5.4);label('COUNTER',0,-7.1);label('EXIT',0,11);c.fillStyle='#ffdc64';c.beginPath();c.arc(sx(p.x-sirMickeysRoom.x),sy(p.z),.36*s,0,Math.PI*2);c.fill();
}
