import {importsRoom,importsBoxes} from './layout.js';
import {builder} from './builder.js';
import {colors,clock,panel,star,tower,sign} from './motifs.js';
const PI=Math.PI;
export function buildImportsRoom(scene){
 const B=BABYLON,r=new B.TransformNode('small-world-imports-room',scene);r.position.set(importsRoom.x,0,importsRoom.z);
 const d=builder(scene,r,'imports-room-',colors),{box,rod,cylinder,sphere,arch,plane,floor,paint}=d;
 const {halfW:X,halfD:Z,height:H}=importsRoom;
 const compact=typeof window!=='undefined'&&(window.innerWidth<750||window.matchMedia?.('(pointer: coarse)').matches);
 // Mosaics are painted in original vectors (not captured ride art).
 const mosaic=paint('world-map-mosaic',1024,1024,(c,w,h)=>{
  c.fillStyle='#f2e0bb';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){
   c.fillStyle=(x/64+y/64)%2?'#e9d4b0':'#f7e7c9';c.fillRect(x+1,y+1,62,62);
   c.fillStyle='#9d9fbb';c.beginPath();c.moveTo(x,y+6);c.lineTo(x+6,y);c.lineTo(x+12,y+6);c.lineTo(x+6,y+12);c.closePath();c.fill();
  }
  for(const [off,col,thick] of [[18,'#748fae',28],[41,'#d0ad64',7],[62,'#bb849b',13],[78,'#6a9caa',4]]){c.strokeStyle=col;c.lineWidth=thick;c.strokeRect(off,off,w-off*2,h-off*2);}
  c.save();c.translate(w/2,h/2);c.fillStyle='#dfdcb8';c.strokeStyle='#b08e53';c.lineWidth=6;c.beginPath();c.arc(0,0,160,0,2*PI);c.fill();c.stroke();
  c.fillStyle='#719cae';c.beginPath();c.arc(0,0,143,0,2*PI);c.fill();c.strokeStyle='#e8ddb4';c.lineWidth=3;
  for(const ax of [-.7,-.35,0,.35,.7]){c.beginPath();c.ellipse(0,0,Math.max(5,143*Math.abs(ax)),143,0,0,2*PI);c.stroke();}
  for(const y of [-96,-48,0,48,96]){c.beginPath();c.moveTo(-Math.sqrt(143**2-y*y),y);c.lineTo(Math.sqrt(143**2-y*y),y);c.stroke();}
  for(let i=0;i<8;i++){c.rotate(PI/4);c.fillStyle=i%2?'#ecd5a1':'#fff2cb';c.beginPath();c.moveTo(0,-145);c.lineTo(-12,-117);c.lineTo(0,-104);c.lineTo(12,-117);c.closePath();c.fill();}c.restore();
 });
 floor('mosaic',0,1.7,2*X,25.4,mosaic,.02);
 // Extended camera vestibule: front-wall behind entry view; no playable expansion.
 box('ivory',0,H/2,-Z,2*X,H,.25);
 for(const s of [-1,1]){
   box('cream',s*X,H/2,1.65,.25,H,25.3);
   box('teal',s*(X-.15),.64,1.65,.16,1.24,25.3);
   box('gold',s*(X-.20),1.27,1.65,.26,.10,25.3);
   box('gold',s*(X-.20),7.67,1.65,.26,.16,25.3);
   for(let z=-9;z<12;z+=3.6){
    box('ivory',s*(X-.22),4.34,z,.21,6.01,.42);
    box('aqua',s*(X-.34),4.65,z+1.8,.1,4.77,3.10);
    box('lilac',s*(X-.41),5.08,z+1.8,.06,3.66,2.76);
    box('gold',s*(X-.39),7.40,z,.25,.2,.65);
   }
 }
 // Fairytale back wall: central clock with stepped miniature skyline and merch alcoves.
 box('navy',0,4.32,-10.72,24.55,8.56,.19);
 box('pink',0,.75,-10.58,24.3,1.49,.2);box('gold',0,1.49,-10.46,24.55,.12,.18);
 box('aqua',0,4.21,-10.5,10.1,6.6,.3);
 box('ivory',0,6.1,-10.28,7.9,3.75,.25);
 clock(d,0,6.15,-10.08,1.40);
 for(const s of [-1,1]){
   panel(d,s*3.15,6.15,-10.0,1.2,2.85,'lilac');
   for(let i=0;i<3;i++)tower(d,s*(5.7+i*2.5),-10.04,1.55,6.2-i*.55,['pink','mint','lilac'][i]);
   // Low display shelving below towers.
   for(let j=0;j<2;j++){
    const x=s*(6.2+j*3.5);box('gold',x,2.50,-10.0,3.0,3.85,.38);
    box('deep',x,2.50,-9.75,2.77,3.62,.16);
    for(let y=1.1;y<=3.9;y+=.94){box('wood',x,y,-9.47,2.77,.14,.72);}
   }
 }
 plane('back-caption',0,3.58,-10.045,6.15,.94,PI,sign(d,'back-sign','it’s a small world','T R E A S U R E S   F R O M   F A N T A S Y L A N D'));
 // Counter, with working position omitted from visual collision to allow NPC.
 const counter=importsBoxes[0];
 box('teal',counter.x,.72,counter.z,10.8,1.42,1.5);
 box('gold',0,.10,counter.z,10.86,.15,1.54);box('ivory',0,1.46,counter.z,10.8,.16,1.5);
 for(let x=-4.62;x<=4.62;x+=1.55){panel(d,x,.73,counter.z+.7,1.28,.93,'aqua');}
 box('wood',-3.83,1.63,counter.z,.65,.19,.45);
 box('navy',-3.83,1.94,counter.z-.06,.62,.46,.14);
 box('glass',-3.83,1.99,counter.z+.02,.46,.28,.025);
 // Small original decorative stock: miniature landmarks, toy sailboats, souvenir boxes and pin boards.
 function toy(x,y,z,i,scale=.7){
  const k=['pink','aqua','mint','lilac','red','gold'][i%6];
  if(i%4===0){tower(d,x,z,.53*scale,.75*scale,k,y);box('white',x,y+.28*scale,z+.30*scale,.20*scale,.28*scale,.07);}
  else if(i%4===1){box(k,x,y+.18*scale,z,.75*scale,.36*scale,.40*scale);rod('wood',[x,y+.36*scale,z],[x,y+1.04*scale,z],.031*scale,6);d.surface('ivory',1,1,(u,v)=>[x+u*.48*scale*(1-v),y+.42*scale+v*.58*scale,z+.025]);}
  else if(i%4===2){box(k,x,y+.32*scale,z,.65*scale,.63*scale,.47*scale);box('gold',x,y+.66*scale,z,.70*scale,.13*scale,.5*scale);box('ivory',x,y+.32*scale,z+.25*scale,.12*scale,.58*scale,.045);}
  else {sphere(k,x,y+.31*scale,z,.31*scale,1);sphere('gold',x,y+.67*scale,z,.13*scale,1);cylinder('ivory',x,y+.06*scale,z,.32*scale,.12*scale,10);}
 }
 function pinBoard(x,y,z,i){
  box('gold',x,y,z,1.37,.94,.10);box(i%2?'navy':'lilac',x,y,z+.06,1.27,.84,.03);
  for(let j=0;j<6;j++){const px=x+(j%3-1)*.39,py=y+(Math.floor(j/3)-.5)*.36;d.rod('gold',[px,py,z+.07],[px,py,z+.13],.12,10);d.rod(['red','aqua','mint','pink','purple','ivory'][j],[px,py,z+.12],[px,py,z+.14],.088,8);}
 }
 for(const b of importsBoxes.slice(1)){
  const isWall=b.id.includes('wall');box('teal',b.x,.55,b.z,2*b.halfW,1.10,2*b.halfD);
  box('gold',b.x,1.1,b.z,2*b.halfW,.14,2*b.halfD);
  if(isWall){
   for(let z=-5.9;z<=5.8;z+=2.3){
    for(let y=1.18;y<3.5;y+=1.06){box('ivory',b.x,y,z,1.42,.13,2.21);for(let j=0;j<(compact?2:3);j++)toy(b.x,y+.07,z-.73+j*.85,j+Math.round(y+z+8),.67);}
    box('gold',b.x,3.37,z,1.40,.10,2.18);
   }
  }else{
   box('ivory',b.x,1.8,b.z,2*b.halfW,.14,2*b.halfD);
   for(const x of [-1.1,0,1.1])for(const z of [-1.42,0,1.42])toy(b.x+x,1.87,b.z+z,Math.round(x*7+z*5+20),.84);
   pinBoard(b.x-.75,1.61,b.z+b.halfD-.1,1);pinBoard(b.x+.75,1.61,b.z+b.halfD-.1,2);
  }
 }
 for(const s of [-1,1])for(let j=0;j<2;j++){const x=s*(6.2+j*3.5);for(let k=0;k<4;k++)for(let l=0;l<(compact?2:3);l++)toy(x+(l-1)*.83,1.18+k*.94,-9.48,l+k+j,.80);}
 for(const x of [-4.4,-2.85,2.85,4.4])pinBoard(x,1.92,-5.05,Math.round(x+5));
 // Floating paper star mobiles/lanterns high above walks, below decorated ceiling.
 for(const x of [-7.8,0,7.8])for(const z of [-3.5,4.7]){
  rod('gold',[x,H-.2,z],[x,6.9,z],.027,5);cylinder('gold',x,6.83,z,.28,.22,10);
  sphere('glow',x,6.48,z,.42,1.26);cylinder('gold',x,6.01,z,.20,.15,10);
  star(d,'gold',x,6.47,z+.5,.59,8,.025);
 }
 // Decorative end of camera vestibule, outside navigable area.
 box('cream',0,H/2,14.45,2*X,H,.22);box('navy',0,2.1,14.3,4.8,4.2,.14);arch('gold',0,3.2,14.1,2.4,1.0,.1,PI);
 plane('exit-label',0,4.83,14.1,4.4,.75,0,sign(d,'exit-label','SORTIE','F A N T A S Y L A N D'));
 // Visible exit threshold corresponds to physical playable boundary, camera can extend through decorative opening.
 for(const s of [-1,1])box('gold',s*2.56,1.52,10.0,.18,3.04,.18);
 box('gold',0,3.17,10.0,5.3,.16,.18);
 plane('threshold-label',0,3.54,10.0,3.3,.58,0,sign(d,'door-label','SORTIE','FANTASYLAND'));
 box('ivory',0,8.5,1.66,25,.15,25.3);
 for(let z=-8;z<13;z+=4.3)box('aqua',0,8.35,z,24.75,.22,.22);
 d.finish();r.setEnabled(false);return r;
}
