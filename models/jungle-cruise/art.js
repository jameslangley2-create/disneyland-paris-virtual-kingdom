// Original vector-rendered safari: deliberately illustrated like a classic theme park map.
import {laneX,SPECIES,REGIONS} from './rules.js?v=1';
const TAU=2*Math.PI;
let riverArt=null,wildlifeArt=null,boatRockArt=null;
if(typeof Image!=='undefined'){riverArt=new Image();riverArt.src=new URL('./river.webp',import.meta.url).href;wildlifeArt=new Image();wildlifeArt.src=new URL('./wildlife.webp',import.meta.url).href;boatRockArt=new Image();boatRockArt.src=new URL('./boat-rock.webp',import.meta.url).href;}
const backdropReady=()=>riverArt?.complete&&riverArt.naturalWidth>0;
export const riverReady=()=>backdropReady()&&wildlifeArt?.complete&&wildlifeArt.naturalWidth===576&&boatRockArt?.complete&&boatRockArt.naturalWidth===512;
const ellipse=(c,x,y,rx,ry,fill,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}};
const poly=(c,points,fill,stroke)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}};
const line=(c,points,color,w=2)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke();};
function rnd(i){const v=Math.sin(i*917.113+18.6)*43758.54;return v-Math.floor(v);}
function palm(c,x,y,s,flip=1){
 c.save();c.translate(x,y);c.scale(s*flip,s);
 line(c,[[0,9],[-9,-35],[-14,-77],[-2,-111]],'#5d4930',12);
 line(c,[[0,9],[-9,-35],[-14,-77],[-2,-111]],'#a3884d',7);
 for(let k=0;k<7;k++){
  const a=(k/7)*TAU,dx=Math.cos(a),dy=Math.sin(a)*.5;
  c.beginPath();c.moveTo(-2,-111);c.quadraticCurveTo(dx*50,-145+dy*40,dx*79,-110+dy*70);c.quadraticCurveTo(dx*40,-117+dy*40,-2,-111);c.fillStyle=['#397851','#528d4b','#28573e','#729d4b'][k%4];c.fill();
  line(c,[[-2,-111],[dx*39,-132+dy*32],[dx*72,-110+dy*65]],'#a7bd72',1.2);
 }
 c.restore();
}
function fern(c,x,y,s,col){
 c.save();c.translate(x,y);c.scale(s,s);
 for(let i=0;i<7;i++){const a=-Math.PI+(i/6)*Math.PI;const dx=Math.cos(a)*58,dy=Math.sin(a)*50;
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(dx*.45-7,dy*.8-12,dx,dy);c.quadraticCurveTo(dx*.65+6,dy*.1+5,0,0);c.fillStyle=col;c.fill();}
 c.restore();
}
function temple(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 for(let k=4;k>=0;k--){const w=130-k*21,h=22;c.fillStyle=['#b4a27a','#aa9872','#8e825f'][k%3];c.fillRect(-w/2,-k*19,w,h);line(c,[[-w/2,-k*19],[w/2,-k*19]],'#dac7a1',3);}
 c.fillStyle='#484a38';c.fillRect(-13,-67,26,27);for(let k=0;k<4;k++)line(c,[[-45,-k*9],[45,-k*9]],'#777256',1);
 c.restore();
}
export function paintRiver(c,t,region){
 const w=720,h=760;
 if(backdropReady()){
  c.save();if(region===1){c.translate(w,0);c.scale(-1,1);}c.drawImage(riverArt,0,0,w,h);c.restore();
  if(region===1){c.fillStyle='#c3bb6415';c.fillRect(0,0,w,h);}
  if(region===2){c.fillStyle='#234c6625';c.fillRect(0,0,w,h);temple(c,66,158,.62);temple(c,652,460,.62);}
  // Subtle animated water glints travel backwards around the moving hull.
  for(let i=0;i<24;i++){const y=(i*57+t/26)%h,x=250+rnd(i+89)*210;line(c,[[x,y],[x+9,y-2],[x+23+rnd(i)*15,y]],'#e8f4d64a',1.2);}
  return;
 }
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,['#345d45','#527b59','#385945'][region]);g.addColorStop(1,'#152f25');c.fillStyle=g;c.fillRect(0,0,w,h);
 // Scrolling jungle banks behind the wide, curved, turquoise channel.
 for(let side=0;side<2;side++)for(let i=0;i<17;i++){
  const x=side?710-rnd(i+201)*170:rnd(i+51)*170,y=((i*91+t/34)%920)-80;
  ellipse(c,x,y,65+25*rnd(i+3),37+25*rnd(i+10),['#193a2b','#254b35','#3d6640','#456f44'][i%4]);
 }
 const bank=(z)=>{c.beginPath();c.moveTo(200,0);c.bezierCurveTo(236,175,144,312,194,480);c.bezierCurveTo(215,575,167,660,180,h);c.lineTo(540,h);c.bezierCurveTo(550,645,499,562,526,460);c.bezierCurveTo(575,275,478,155,520,0);c.closePath();c.fillStyle=z;c.fill();};
 bank('#b59a61');c.save();c.translate(10,0);c.scale(700/720,1);
 g=c.createLinearGradient(200,0,540,760);g.addColorStop(0,'#357f77');g.addColorStop(.54,'#397f78');g.addColorStop(1,'#184e56');bank(g);c.restore();
 for(let i=0;i<48;i++){const y=(i*46+t/21)%h,x=218+rnd(i+89)*270;
 line(c,[[x,y],[x+9,y-2],[x+24+rnd(i)*20,y]],i%4?'#7bbbb18a':'#d4e3b48c',1.3);}
 for(let side=0;side<2;side++)for(let i=0;i<11;i++){
  const y=((i*123+t/31)%1030)-90,x=side?637+rnd(i+2)*55:82-rnd(i+34)*55;
  const z=.65+rnd(i+2)*.65;
  if(i%3===0)palm(c,x,y,z,side?1:-1);else fern(c,x,y,z,['#6b9b53','#51864a','#3a7444'][i%3]);
  for(let k=0;k<3;k++)ellipse(c,x+(k-1)*12,y+7,3.5,3.5,i%2?'#e5a347':'#d9939b');
 }
 if(region===2){temple(c,90,180,.85);temple(c,620,480,.8);}
 if(region===1){ellipse(c,90,380,74,30,'#4a8780');ellipse(c,642,190,67,27,'#4e9184');}
 // A little edge texture frames but never covers the critters.
}
export function drawAnimal(c,a,t,highlight=false){
 const delta=Math.abs(t-a.t);if(delta>1550)return;
 const f=Math.min(1,(1550-delta)/270);c.save();c.translate(a.x,a.y);c.globalAlpha=f;
 // Warm safari staging ground and soft contact shadow.
 ellipse(c,0,26,44,14,'#193d3377');
 const b='#2b3127';
 if(wildlifeArt?.complete&&wildlifeArt.naturalWidth===576){
   const animalSize=[100,124,126,116,124,105,120,122,120][a.species];
   c.save();if(a.x>360)c.scale(-1,1);c.drawImage(wildlifeArt,(a.species%3)*192,Math.floor(a.species/3)*192,192,192,-animalSize/2,-animalSize*.55,animalSize,animalSize);c.restore();
 }else switch(a.species){
 case 0: // toucan
 ellipse(c,0,5,19,26,'#232d2a');ellipse(c,10,-4,12,19,'#f8e5b4');ellipse(c,-3,-24,16,15,'#222c29');poly(c,[[3,-31],[43,-24],[48,-14],[15,-12]],'#ebb641',b);poly(c,[[30,-26],[43,-24],[48,-14],[33,-14]],'#e77531');ellipse(c,1,-27,3,3,'#fff7d1');line(c,[[-12,29],[-12,36],[22,36]],'#83643c',3);break;
 case 1: // elephant
 ellipse(c,-10,4,34,25,'#8b9eaa',b);for(const x of [-29,-12,10,23]){ellipse(c,x,22,7,14,'#788d9b',b);}
 ellipse(c,19,-7,20,22,'#a7b4ba',b);ellipse(c,13,-7,14,17,'#798f9c');line(c,[[28,0],[35,19],[46,22],[47,13]],'#a8b5ba',10);line(c,[[29,7],[37,11]],'#f6e0ba',3);ellipse(c,25,-10,3,3,b);break;
 case 2:
 ellipse(c,-4,10,30,13,'#617934',b);poly(c,[[-20,6],[-48,-4],[-37,18],[-18,19]],'#5a7736',b);poly(c,[[11,5],[44,-1],[49,10],[21,18]],'#80994a',b);ellipse(c,17,2,7,6,'#baca69',b);ellipse(c,19,1,2,3,b);line(c,[[22,10],[46,9]],'#233b26',2);for(let i=-22;i<13;i+=9)poly(c,[[i,1],[i+4,-6],[i+8,1]],'#334e2d');break;
 case 3:
 ellipse(c,0,7,23,29,'#414342',b);ellipse(c,-20,12,10,24,'#343734',b);ellipse(c,20,12,10,24,'#343734',b);ellipse(c,0,-19,17,19,'#3d413c',b);ellipse(c,0,-16,11,12,'#8a8c7d');ellipse(c,-6,-20,2,2,b);ellipse(c,6,-20,2,2,b);ellipse(c,0,-10,6,3,'#4b4b41');break;
 case 4:
 ellipse(c,-8,12,26,17,'#dfb466',b);for(let i=-24;i<=9;i+=11)line(c,[[i,18],[i-2,39]],'#bc8b47',6);
 line(c,[[10,14],[14,-18],[25,-42]],'#e6b968',13);ellipse(c,30,-44,15,8,'#e6b968',b);line(c,[[24,-50],[21,-59]],'#866239',3);line(c,[[32,-50],[36,-59]],'#866239',3);
 for(let i=0;i<12;i++)ellipse(c,-24+(i%4)*12,5+Math.floor(i/4)*8,4,3,'#ad7539');ellipse(c,34,-45,2,2,b);break;
 case 5:
 ellipse(c,-8,5,24,13,'#e6a4a0',b);line(c,[[-8,14],[-3,34],[-3,40],[6,40]],'#c67c74',3);line(c,[[-16,14],[-19,40]],'#c67c74',3);line(c,[[11,3],[29,-8],[22,-23],[31,-31]],'#eda7a1',9);ellipse(c,33,-31,8,7,'#f1b6ac');poly(c,[[37,-34],[49,-29],[39,-24]],'#342b28');ellipse(c,35,-33,2,2,b);break;
 case 6:
 ellipse(c,-7,4,31,19,'#d98943',b);for(const x of [-24,-9,10,23])ellipse(c,x,22,6,10,'#d98943',b);line(c,[[-34,5],[-46,-4],[-48,-17]],'#d98943',6);ellipse(c,22,-4,20,19,'#e8a45b',b);ellipse(c,9,-19,7,7,'#b9733b',b);ellipse(c,33,-18,7,7,'#b9733b',b);ellipse(c,30,3,12,8,'#f4e0b5');ellipse(c,23,-7,3,2,b);ellipse(c,35,-7,3,2,b);for(let i=-25;i<20;i+=10)line(c,[[i,-10],[i+5,4],[i,11]],b,3);break;
 case 7:
 ellipse(c,-4,8,34,22,'#96908f',b);ellipse(c,20,-3,20,20,'#a6a2a1',b);ellipse(c,30,10,22,14,'#b6a3a1',b);ellipse(c,12,-20,6,7,'#8d8385',b);ellipse(c,30,-19,6,7,'#8d8385',b);ellipse(c,16,-6,2.5,2.5,b);ellipse(c,30,7,2,2,b);ellipse(c,43,7,2,2,b);break;
 case 8:
 ellipse(c,-8,9,29,20,'#f2e3c3',b);for(const x of [-24,-10,9,22])line(c,[[x,20],[x,37]],'#eadcbc',6);line(c,[[10,8],[18,-20]],'#eedfc2',14);ellipse(c,27,-22,18,10,'#efe4cc',b);ellipse(c,37,-22,7,8,'#4a4640');for(let i=-27;i<16;i+=10)line(c,[[i,-7],[i+5,4],[i,17]],'#3c3a35',4);line(c,[[13,-14],[23,-9]],'#3c3a35',3);ellipse(c,28,-25,2.5,2.5,b);break;
 }
 if(highlight){c.strokeStyle='#f5d790';c.lineWidth=2.5;for(const sx of [-1,1])for(const sy of [-1,1])line(c,[[sx*35,sy*56],[sx*56,sy*56],[sx*56,sy*35]],'#ffe6a0',2.5);}
 c.font='bold 18px Georgia';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#163328';c.strokeText(SPECIES[a.species],0,71);c.fillStyle='#fff0c0';c.fillText(SPECIES[a.species],0,71);c.restore();
}
export function drawBoat(c,x,y,t){
 c.save();c.translate(x,y);ellipse(c,0,14,43,65,'#102f3d99');for(let i=0;i<5;i++)line(c,[[-33-i*7,35+i*9],[0,48+i*10],[33+i*7,35+i*9]],'#b3d8cc99',2);
 if(boatRockArt?.complete&&boatRockArt.naturalWidth===512){c.drawImage(boatRockArt,0,0,256,256,-75,-77,150,150);c.restore();return;}
 poly(c,[[0,-64],[-35,-42],[-38,30],[-24,53],[24,53],[38,30],[35,-42]],'#6a3b25','#432b20');
 const hull=c.createLinearGradient(-35,0,35,0);hull.addColorStop(0,'#9b7347');hull.addColorStop(.45,'#e0be83');hull.addColorStop(1,'#a17c4a');
 poly(c,[[0,-57],[-29,-35],[-31,25],[-20,44],[20,44],[31,25],[29,-35]],hull,'#f4d19a');
 for(let i=-22;i<=22;i+=11)line(c,[[i,-30],[i,41]],'#8c603b',1);
 for(const yy of [-15,16]){c.fillStyle='#80553a';c.fillRect(-28,yy,56,8);}
 ellipse(c,0,-25,13,13,'#9d8260');ellipse(c,0,-28,10,10,'#4c5c3f');line(c,[[-15,-23],[15,-23]],'#462f1d',4);
 const shade=c.createLinearGradient(0,-12,0,25);shade.addColorStop(0,'#f6e7bc');shade.addColorStop(.45,'#d8bc8d');shade.addColorStop(1,'#92744b');poly(c,[[-31,-11],[31,-11],[34,25],[-34,25]],shade,'#795b36');
 for(let i=-24;i<28;i+=13)c.fillStyle='#ab6150',c.fillRect(i,-10,6,34);
 c.restore();
}
export function drawRocks(c,rocks,t){for(const r of rocks){const dt=r.t-t;if(dt>3500||dt<-650)continue;
 const x=laneX(r.lane),y=655-dt*.105;ellipse(c,x,y+8,38,14,'#b2d8bc70');if(boatRockArt?.complete&&boatRockArt.naturalWidth===512){c.drawImage(boatRockArt,256,0,256,256,x-49,y-53,98,98);continue;}poly(c,[[x-29,y+6],[x-17,y-21],[x+8,y-30],[x+29,y-7],[x+24,y+11]],'#8e9180','#4d665d');poly(c,[[x-17,y-21],[x+8,y-30],[x+9,y-7],[x-29,y+6]],'#bbbba4');}}
