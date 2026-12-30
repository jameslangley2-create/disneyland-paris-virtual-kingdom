import {boutiqueBuilder} from './geometry.js';
import {sirMickeysRoom,sirMickeysFixtures} from './layout.js';
const TAU=Math.PI*2;
const looks=[
 ['royal','ivoryRoyal','gold','cream','gold'],['wizard','indigo','violet','indigo','gold'],
 ['ruby','charcoal','steel','steel','gold'],['forestDark','russet','forest','ivory','brass'],
 ['roseBrocade','lavender','rose','rose','gold']
];
function placard(g,name,x,y,z,w,h,title,sub){
 const mat=g.paint(name,512,192,(c,W,H)=>{
  c.fillStyle='#314c59';c.fillRect(0,0,W,H);c.strokeStyle='#c9a058';c.lineWidth=8;c.strokeRect(7,7,W-14,H-14);c.strokeStyle='#f6dfae';c.lineWidth=2;c.strokeRect(17,17,W-34,H-34);
  c.textAlign='center';c.fillStyle='#f8eac4';c.font='bold 43px Georgia';c.fillText(title,W/2,H*.43,W-38);c.font='italic 28px Georgia';c.fillText(sub,W/2,H*.72,W-38);
 });
 return g.plane(name,x,y,z,w,h,Math.PI,mat);
}
function stoneArch(g,x,z,wide,base=4.2,fill='stone'){
 g.arch(fill,x,base,z,wide*.76,wide,.16,.29);g.arch('sand',x,base,z+.17,wide*.76,wide,.08,.08);
 for(const s of [-1,1]){
  const px=x+s*(wide+.09);
  g.box('sand',px,base/2,z,.20,base,.25);g.box('stone',px,.28,z,.38,.45,.34);
  g.box('gold',px,base-.04,z,.28,.10,.31);
 }
}
function stainedWindow(g,x,z,name){
 const mat=g.paint(name,256,384,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.save();c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.31);c.bezierCurveTo(0,h*.12,w*.22,0,w*.5,0);c.bezierCurveTo(w*.78,0,w,h*.12,w,h*.31);c.lineTo(w,h);c.closePath();c.clip();c.fillStyle='#233f53';c.fillRect(0,0,w,h);
  const colors=['#78b6a9','#68a0c3','#e6bb6b','#bd78a5','#7c84b5','#dca5ae'];
  for(let j=0;j<8;j++)for(let i=0;i<4;i++){
   const xx=w*(i+.5)/4,yy=h*(j+.5)/8,r=w/7;
   c.fillStyle=colors[(i*3+j*5)%colors.length];c.beginPath();c.moveTo(xx,yy-r);c.lineTo(xx+r,yy);c.lineTo(xx,yy+r);c.lineTo(xx-r,yy);c.closePath();c.fill();c.lineWidth=5;c.strokeStyle='#233f53';c.stroke();}
  c.fillStyle='#e6d1a1';c.beginPath();c.arc(w/2,h*.27,w*.15,0,TAU);c.fill();c.stroke();
  c.fillStyle='#446c84';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?w*.07:w*.14;c.lineTo(w/2+Math.cos(a)*r,h*.27+Math.sin(a)*r);}c.closePath();c.fill();c.restore();
 });
 mat.diffuseTexture.hasAlpha=true;mat.useAlphaFromDiffuseTexture=true;mat.transparencyMode=BABYLON.Material.MATERIAL_ALPHATEST;
 g.plane(name,x,4.27,z,2.06,2.85,Math.PI,mat);
 stoneArch(g,x,z+.08,1.15,4.80,'stone');g.box('oak',x,2.75,z+.15,2.53,.16,.32);
}
function leaf(g,p,d,size,k='leaf'){
 const n=Math.hypot(d[0],d[2])||1,b=[d[2]/n,0,-d[0]/n];
 const f=(u,v)=>{const w=.43*size*Math.sin(Math.PI*u),t=(v-.5)*2;return[p[0]+d[0]*u*size+b[0]*w*t,p[1]+d[1]*u*size+.19*size*Math.sin(Math.PI*u)*(1-t*t),p[2]+d[2]*u*size+b[2]*w*t];};
 g.surface(k,6,5,f,true);for(let i=0;i<4;i++)g.rod('vineDark',f(i/4,.5),f((i+1)/4,.5),.013,4);
}
function floor(g){
 const m=g.paint('tile-floor',1024,1024,(c,w,h)=>{
  c.fillStyle='#d5c4a3';c.fillRect(0,0,w,h);
  const n=16,d=w/n;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   c.fillStyle=['#d6c5a7','#ccb89a','#e1d1b4','#c4b298'][(i*31+j*7+i*j)%4];c.fillRect(i*d+1,j*d+1,d-2,d-2);
   c.strokeStyle='#b4a48a';c.lineWidth=1;c.strokeRect(i*d+4,j*d+4,d-8,d-8);
   for(let k=0;k<3;k++){c.fillStyle='rgba(105,83,62,.06)';c.fillRect((i*d+9+k*13+j*3)%w,j*d+8+k*9,8,1);}
  }
  // A gold-bordered repeating geometric woven carpet down the main aisle.
  c.fillStyle='#623449';c.fillRect(w*.375,0,w*.25,h);
  c.fillStyle='#ae8152';for(const xx of [w*.382,w*.612])c.fillRect(xx,0,w*.006,h);
  for(let j=0;j<16;j++){const y=j*h/16+h/32;c.fillStyle='#77536c';c.beginPath();c.moveTo(w/2,y-19);c.lineTo(w*.58,y);c.lineTo(w/2,y+19);c.lineTo(w*.42,y);c.closePath();c.fill();c.strokeStyle='#c29a62';c.lineWidth=2;c.stroke();}
 });
 g.ground('stone-floor',0,0,26,25,m,.015);
 // Central decorative tile medallion; unobstructed floor feature.
 const R=2.10;g.cylinder('mosaic',[0,.026,1.0],R,.024,'y',1,48);g.ring('gold',[0,.044,1.0],R-.08,.026,'y',48);
 g.cylinder('violet',[0,.045,1.0],R-.19,.018,'y',1,48);
 for(let i=0;i<8;i++){const a=i*TAU/8,pt=(r,t)=>[r*Math.cos(t),.059,1+r*Math.sin(t)];g.poly(i%2?'ivory':'gold',[pt(.30,a),pt(1.5,a-.16),pt(1.84,a),pt(1.5,a+.16)],[0,1,2,0,2,3,2,1,0,3,2,0]);}
 g.cylinder('gold',[0,.065,1.0],.30,.02,'y',1,24);
}
function rails(g,x,z,style,side){
 const [top,bottom,hat,sleeves,trim]=looks[style];
 g.box('oakDark',x,.27,z,2.0,.50,3.91);g.box('oak',x,.53,z,2.10,.13,3.98);
 for(const q of [-1,1])for(const s of [-1,1]){g.rod('oakDark',[x+q*.86,.63,z+s*1.81],[x+q*.86,3.42,z+s*1.81],.08,8);g.ball('gold',x+q*.86,3.48,z+s*1.81,.11);}
 g.rod('brass',[x,3.34,z-1.82],[x,3.34,z+1.82],.042,8);
 for(let i=0;i<5;i++){
  const zz=z-1.42+i*.68;g.rod('brass',[x,3.34,zz],[x,3.15,zz],.025,6);
  const material=i%2?top:sleeves;g.tapered(material,[[x,1.55,zz,.39,.09],[x,1.68,zz,.39,.12],[x,2.8,zz,.34,.14],[x,3.08,zz,.25,.10],[x,3.13,zz,.09,.06]],14);
  for(const q of [-1,1]){g.rod(sleeves,[x+q*.23,3.05,zz],[x+q*.48,2.28,zz],.14,10);g.rod(trim,[x+q*.31,2.90,zz],[x+q*.48,2.28,zz],.025,5);}
  g.box(trim,x,2.32,zz+.15,.055,1.22,.04);g.box(trim,x,1.83,zz+.14,.57,.055,.04);if(style===2){g.box('ivory',x,2.38,zz+.155,.19,.72,.045);g.poly('gold',[[x-.13,2.60,zz+.19],[x+.13,2.60,zz+.19],[x+.10,2.43,zz+.19],[x,2.30,zz+.19],[x-.10,2.43,zz+.19]],[0,1,2,0,2,3,0,3,4]);}else if(style===4){for(let j=0;j<3;j++)g.ball('gold',x,2.66-j*.19,zz+.18,.034,.034,.022);for(const s of [-1,1])g.ball('rose',x+s*.14,2.45,zz+.17,.07,.06,.025);}
  g.ring('gold',[x,3.12,zz],.12,.025,'y',12);
 }
}
function display(g,x,z,style,label){
 const [top,bottom,hat,sleeves,trim]=looks[style];
 // Wood-and-brass display podium with an original coherent miniature
 // merchandise bust. Details mirror the actual wearable items.
 g.box('oakDark',x,.19,z,3.30,.34,1.79);g.box('oak',x,.39,z,3.46,.12,1.90);
 for(const q of [-1,1]){g.box('gold',x+q*1.51,.29,z+.93,.09,.23,.05);g.box('oak',x+q*1.23,.62,z+.05,.67,.35,.66);}
 g.cylinder('brass',[x,.60,z],.39,.22,'y',.85,18);
 const y=.45;g.tapered(bottom,[[x,y+.60,z,.37,.24],[x,y+.72,z,.37,.25],[x,y+1.26,z,.32,.24],[x,y+1.42,z,.34,.23]],18);
 if(style===4)g.tapered('lavender',[[x,y+.59,z,.62,.42],[x,y+.77,z,.60,.40],[x,y+1.30,z,.36,.26],[x,y+1.42,z,.32,.21]],24);
 else for(const q of [-1,1])g.tapered(bottom,[[x+q*.17,y+.32,z,.145,.15],[x+q*.17,y+.65,z,.16,.17],[x+q*.17,y+1.04,z,.17,.17]],16);
 g.tapered(top,[[x,y+1.24,z,.38,.25],[x,y+1.43,z,.31,.22],[x,y+1.75,z,.38,.25],[x,y+2.05,z,.40,.24],[x,y+2.20,z,.22,.17],[x,y+2.24,z,.11,.11]],22);
 for(const q of [-1,1]){
  g.rod(sleeves,[x+q*.32,y+2.07,z],[x+q*.49,y+1.45,z],.15,14);
  g.ring(trim,[x+q*.49,y+1.45,z],.147,.024,'y',12);
  g.rod(trim,[x+q*.13,y+2.19,z+.17],[x+q*.06,y+1.48,z+.24],.022,6);
 }
 g.box(trim,x,y+1.44,z+.25,.47,.056,.06);
 if(style===2){g.box('ivory',x,y+1.83,z+.25,.17,.62,.04);g.poly('gold',[[x-.16,y+1.93,z+.283],[x+.16,y+1.93,z+.283],[x+.12,y+1.75,z+.283],[x,y+1.62,z+.283],[x-.12,y+1.75,z+.283]],[0,1,2,0,2,3,0,3,4,2,1,0,3,2,0,4,3,0]);}
 else if(style===1){for(let i=0;i<5;i++){const a=i*TAU/5;g.ball(trim,x+.16*Math.cos(a),y+1.81+.17*Math.sin(a),z+.26,.035,.035,.02);}}
 else if(style===3){for(let j=0;j<4;j++){const yy=y+2.04-j*.14;g.rod('ivory',[x-.073,yy,z+.265],[x+.073,yy-.10,z+.265],.014,5);g.rod('ivory',[x+.073,yy,z+.265],[x-.073,yy-.10,z+.265],.014,5);}}
 else for(let j=0;j<5;j++)g.ball(trim,x,y+2.03-j*.122,z+.26,.028,.028,.020);
 g.cylinder('oak',[x,y+2.30,z],.12,.22,'y',.75,16);g.ball('oak',x,y+2.53,z,.27,.30,.24);
 if(style===1){
  g.cylinder('indigo',[x,y+2.67,z],.41,.08,'y',1,24);g.tapered('wizard',[[x,y+2.67,z,.29,.28],[x,y+2.92,z,.22,.22],[x-.07,y+3.14,z,.145,.14],[x-.16,y+3.43,z,.02,.02]],24);
  g.ring('gold',[x,y+2.72,z],.28,.024,'y',20);
 }else if(style===2){
  g.ball('steel',x,y+2.70,z,.30,.24,.28);g.ring('gold',[x,y+2.61,z],.284,.023,'y',24);g.ball('ruby',x,y+2.97,z-.08,.085,.19,.12);
 }else if(style===3){
  g.ball('forestDark',x,y+2.68,z,.33,.16,.27);g.ring('russet',[x,y+2.60,z],.29,.035,'y',20);g.rod('ruby',[x-.25,y+2.63,z],[x-.41,y+2.99,z],.046,8);
 }else{
  g.ring('gold',[x,y+2.65,z],.29,.035,'y',24);
  for(let i=-2;i<=2;i++){const a=i*.42;g.ball(style===4?'rose':'blue',x+.27*Math.sin(a),y+2.68+(i===0?.09:.02),z+.26*Math.cos(a),.052,.073,.038);}
 }
 // Folded garment stacks beside the hero mannequin.
 for(const s of [-1,1])for(let j=0;j<3;j++){const k=j===1?bottom:top;g.box(k,x+s*1.12,.87+j*.108,z,.64,.087,.52,j*.05);g.box(trim,x+s*1.12,.90+j*.108,z+.265,.45,.018,.03);}
}
function shelves(g,x,z,side){
 const d=2.0;
 for(let i=0;i<5;i++){const zz=z+(i-2)*3.05;g.box('oakDark',x,.35,zz,1.0,.63,2.90);g.box('oak',x,1.02,zz,1.12,.12,2.96);
  for(const q of [-1,1])g.box('oakDark',x,2.2,zz+q*1.43,.15,3.05,.12);
  for(const y of [1.65,2.44,3.22])g.box('oak',x,y,zz,1.05,.10,2.94);
  const l=looks[i];for(let j=0;j<3;j++)for(let k=0;k<2;k++){
   const yy=1.10+k*.17,zz2=zz+(j-1)*.82;g.box(l[j%2],x,yy,zz2,.76,.135,.62);g.box(l[4],x-side*.384,yy,zz2,.026,.018,.48);}
  for(let j=0;j<3;j++){const zz2=zz+(j-1)*.80;g.cylinder('oak',[x,1.77,zz2],.13,.21,'y',.58,10);g.ball(l[2],x,2.02,zz2,.29,.16,.28);g.ring('gold',[x,1.94,zz2],.25,.019,'y',16);}
  for(let j=0;j<4;j++){g.box(j%2?'plum':'ivory',x,2.60,zz+(j-1.5)*.61,.76,.22,.52);g.box('gold',x-side*.39,2.60,zz+(j-1.5)*.61,.021,.035,.45);}
  g.box('gold',x,3.25,zz,1.16,.05,2.99);
 }
}
function counter(g){
 g.box('oakDark',0,.77,-7.10,8.48,1.50,1.50);g.box('tealDark',0,.83,-6.32,8.25,1.32,.075);
 g.box('oak',0,1.56,-7.10,8.78,.18,1.72);g.box('gold',0,1.49,-6.23,8.58,.05,.08);
 for(let i=0;i<7;i++){const x=-3.60+i*1.20;g.box('oak',x,.81,-6.25,1.10,1.05,.12);g.box('teal',x,.81,-6.16,.89,.84,.12);g.box('gold',x,.81,-6.09,.016,.61,.05);}
 // Tailoring service: folded cloth, threaded spools, shears and receipt book.
 for(let i=0;i<4;i++){g.box(looks[i][0],-3.20,1.70+i*.10,-7.01,.92,.085,.63);g.box('gold',-3.20,1.73+i*.10,-6.69,.80,.017,.04);}
 for(let i=0;i<4;i++){const x=2.72+i*.28;g.cylinder('oak',[x,1.79,-7.00],.09,.28,'y',1,12);g.cylinder(looks[i][0],[x,1.79,-7],.115,.19,'y',1,16);g.cylinder('oak',[x,1.925,-7],.13,.04,'y',1,12);}
 g.box('ivory',-.98,1.68,-7.04,.53,.045,.39,.2);g.box('oakDark',-.98,1.704,-7.04,.02,.015,.40,.2);
 for(const s of [-1,1]){g.rod('steel',[1.26,1.692,-7.06],[1.67,1.692,-7.06+s*.18],.023,6);g.ring('brass',[1.24+s*.075,1.715,-7.06],.085,.024,'y',12);}
}
function tent(g){
 const W=12.3,D=11.9,stripes=24;
 for(let i=0;i<stripes;i++){
  const a=TAU*i/stripes,b=TAU*(i+1)/stripes,color=i%2?'ivory':'ruby';
  const p=(u,v)=>{const t=a+(b-a)*v,r=1-u*.91;return [W*r*Math.cos(t),6.28+u*4.53-.24*Math.sin(Math.PI*u)*Math.sin(v*Math.PI)-.10*Math.sin(Math.PI*v),D*r*Math.sin(t)];};
  g.surface(color,14,5,p,true);
  g.surface('gold',10,2,(u,v)=>{const q=p(u,v*.035);q[1]-=.025;return q;},true);if(i%2===0){for(const uu of [.15,.33,.51,.69]){const pts=[[uu-.014,.5],[uu,.45],[uu+.014,.5],[uu,.55]].map(([u,v])=>{const q=p(u,v);q[1]-=.026;return q;});g.poly('gold',pts,[0,1,2,0,2,3]);}}
 }
 // Purple scalloped canopy valance, gilded hems and tassels.
 for(let i=0;i<stripes;i++){
  const a=TAU*i/stripes,b=TAU*(i+1)/stripes;
  g.surface('violet',5,8,(u,v)=>{const t=a+(b-a)*v;return[W*Math.cos(t),6.26-u*(.24+.40*Math.sin(Math.PI*v)),D*Math.sin(t)];},true);
  const t=(a+b)/2;g.ball('gold',W*Math.cos(t),5.57,D*Math.sin(t),.07,.15,.07);
 }
 g.cylinder('gold',[0,10.66,0],.65,.26,'y',1,24);
 // Star chandelier hanging safely clear of the avatar.
 g.rod('iron',[0,10.63,0],[0,6.74,0],.055,7);g.ring('gold',[0,6.55,0],1.32,.07,'y',30);
 for(let i=0;i<10;i++){const a=i*TAU/10,x=1.32*Math.cos(a),z=1.32*Math.sin(a);g.rod('gold',[0,6.98,0],[x,6.55,z],.035,6);g.cylinder('brass',[x,6.57,z],.19,.09,'y',1,12);g.cylinder('ivory',[x,6.75,z],.055,.34,'y',1,12);g.ball('lamp',x,6.97,z,.045,.08,.045);}
}
export function buildSirMickeysRoom(scene,options={}){
 const B=BABYLON,root=new B.TransformNode('sir-mickeys-room',scene);root.position.set(sirMickeysRoom.x,0,0);
 const g=boutiqueBuilder(scene,root,'sir-mickeys-room-',options);
 floor(g);
 // Warm plaster and ashlar, exposed beams, tall festival tent roof.
 g.box('plaster',0,4.25,-12.32,26,8.5,.35);g.box('plaster',-12.83,4.25,0,.35,8.5,25);g.box('plaster',12.83,4.25,0,.35,8.5,25);
 // Front wall with wide, readable return doorway; actual exit is in aisle.
 g.box('plaster',-7.80,4.25,12.30,10.4,8.5,.35);g.box('plaster',7.80,4.25,12.30,10.4,8.5,.35);g.box('plaster',0,7.13,12.30,5.2,2.74,.35);
 for(const x of [-12.62,12.62]){
  g.box('oakDark',x,.55,0,.16,1.0,24.3);g.box('oak',x,1.05,0,.27,.15,24.4);
  for(let i=0;i<7;i++){const z=-10.9+i*3.65;g.box('oakDark',x,3.65,z,.30,7.2,.31);g.box('sand',x,.25,z,.38,.45,.49);}
  g.box('oakDark',x,6.0,0,.32,.30,24.5);
 }
 g.box('oakDark',0,.55,-12.07,25.2,1.0,.16);g.box('oak',0,1.06,-12.04,25.3,.14,.30);
 for(const z of [-4.25,4.25]){
  g.rod('oakDark',[-12.6,6.05,z],[-9.5,7.0,z],.15,8);g.rod('oakDark',[12.6,6.05,z],[9.5,7.0,z],.15,8);
 }
 // Ashlar pilasters, lower masonry and built-in textile panels add
 // depth without creating impassable furniture in the player aisle.
 for(let row=0;row<5;row++)for(let i=0;i<24;i++){const x=-12.1+i*1.04+(row%2?.42:0),y=1.34+row*.54;if(x>12.1)continue;g.box((i+row)%6===0?'stone':'sand',x,y,-12.08,.92,.46,.14);}
 for(const x of [-12.55,12.55])for(let row=0;row<4;row++)for(let i=0;i<23;i++){const z=-11.6+i*1.03+(row%2?.38:0);if(z>11.8)continue;g.box((i+row)%5===0?'stone':'sand',x,1.32+row*.58,z,.12,.50,.93);}
 for(const x of [-5.6,5.6]){g.box('oakDark',x,4.12,-11.98,.28,7.95,.28);g.box('stone',x,1.08,-11.88,.44,.52,.33);g.box('gold',x,5.98,-11.86,.38,.14,.34);}
 for(const x of [-8.9,8.9])stainedWindow(g,x,-11.90,x<0?'window-west':'window-east');
 // Suspended beanstalk winds across the ceiling above the merchandise.
 const v=i=>[-11.3+22.6*i/28,6.24+.36*Math.sin(i*.45),-9.5+1.10*Math.cos(i*.38)];
 for(let i=0;i<28;i++){g.rod('vine',v(i),v(i+1),.14-.04*i/28,10);if(i%2===0){const p=v(i),dir=[i%4===0?.55:-.42,-.52,i%3===0?.65:-.65];leaf(g,p,dir,1.15+(i%3)*.18,i%4?'leaf':'leafLight');}}
 tent(g);
 shelves(g,-11.8,-.8,-1);shelves(g,11.8,-.8,1);
 display(g,-8,-5.4,0,'Royal');display(g,8,-5.4,1,'Sorcerer');
 rails(g,-8.8,1.5,2,-1);rails(g,8.8,1.5,4,1);
 display(g,-5.2,6.5,3,'Tailor');
 // Rose accessory/tiara and knight crest tables: all have physical collision.
 g.box('oakDark',5.25,.48,6.5,2.65,.87,1.85);g.box('oak',5.25,.94,6.5,2.85,.14,2.02);
 for(let i=0;i<3;i++){const x=4.45+i*.81;g.cylinder('oak',[x,1.21,6.5],.25,.48,'y',.85,16);g.ring('gold',[x,1.49,6.5],.26,.036,'y',22);for(let j=-2;j<=2;j++)g.ball(j===0?'rose':'ivory',x+.24*Math.sin(j*.4),1.50+(j===0?.10:0),6.5+.24*Math.cos(j*.4),.049,.059,.038);}
 for(const x of [-8.7,8.7]){g.box('oakDark',x,.85,-10,5.88,1.52,1.42);g.box('oak',x,1.62,-10,6.04,.12,1.58);for(let i=0;i<6;i++){const xx=x-2.40+i*.95;g.box(looks[i%5][0],xx,1.76,-10,.69,.14,.78);g.box(looks[i%5][4],xx,1.80,-9.61,.52,.025,.04);}}
 counter(g);
 // Retail signs in clear view from central aisle; no popup buttons.
 const tapestry=g.paint('royal-tapestry',384,512,(c,w,h)=>{c.fillStyle='#615075';c.fillRect(0,0,w,h);c.strokeStyle='#bb9252';c.lineWidth=8;c.strokeRect(9,9,w-18,h-18);c.strokeStyle='#d3ad63';c.lineWidth=2;for(let y=30;y<h;y+=42)for(let x=30;x<w;x+=42){c.beginPath();c.moveTo(x,y-12);c.lineTo(x+12,y);c.lineTo(x,y+12);c.lineTo(x-12,y);c.closePath();c.stroke();}c.fillStyle='#d8b777';c.beginPath();c.moveTo(w*.28,h*.41);c.lineTo(w*.38,h*.45);c.lineTo(w*.50,h*.30);c.lineTo(w*.62,h*.45);c.lineTo(w*.72,h*.41);c.lineTo(w*.66,h*.57);c.lineTo(w*.34,h*.57);c.closePath();c.fill();c.fillStyle='#e9d5a3';c.textAlign='center';c.font='italic 24px Georgia';c.fillText('Tailleurs du Royaume',w/2,h*.70);});
 g.plane('royal-tapestry',0,2.76,-11.86,4.62,3.58,Math.PI,tapestry);
 g.rod('gold',[-2.53,4.60,-11.82],[2.53,4.60,-11.82],.075,10);
 for(const x of [-3.42,3.42]){g.rod('iron',[x,3.65,-11.94],[x,3.65,-11.63],.035,7);g.ball('lamp',x,3.66,-11.60,.13,.20,.13);g.cylinder('brass',[x,3.88,-11.60],.19,.20,'y',0,8);}
 placard(g,'main-sign',0,5.08,-11.76,6.5,.93,'Sir Mickey’s Boutique','Royal clothing and accessories');
 placard(g,'return-sign',0,5.5,12.03,3.5,.97,'Sortie · Exit','Return to Fantasyland').rotation.y=0;
 placard(g,'royal-sign',-8,3.91,-5.60,2.95,.80,'Storytale Royal','Embroidered velvet');
 placard(g,'sorcerer-sign',8,4.31,-5.6,2.95,.80,'Sorcerer Apprentice','Starlit brocade');
 placard(g,'knight-sign',-8.8,3.91,1.4,2.78,.80,'Carousel Knight','Heraldic tailoring');
 placard(g,'rose-sign',8.8,3.91,1.4,2.78,.80,'Enchanted Rose','Fairy-tale gowns');
 placard(g,'tailor-sign',-5.2,3.91,6.30,2.65,.80,'Brave Tailor','Hand-laced doublets');
 // Interior doorway and brass lanterns.
 stoneArch(g,0,11.95,2.15,3.75,'stone');
 for(const x of [-3.05,3.05]){g.rod('iron',[x,2.95,12.04],[x,3.05,11.78],.035,7);g.ball('lamp',x,3.02,11.78,.12,.20,.12);g.cylinder('iron',[x,3.26,11.78],.19,.20,'y',0,8);}
 const stats=g.finish(),parts=root.getChildMeshes(),outdoorLights=[...scene.lights];
 // Moderate diffuse fill plus two local golden pools, instead of exposing
 // the indoor tent and masonry to full midday outdoor ambient.
 for(const light of outdoorLights)if(!light.includedOnlyMeshes?.length)light.excludedMeshes=[...new Set([...(light.excludedMeshes||[]),...parts])];
 const ambient=new B.HemisphericLight('sir-mickeys-room-soft-fill',new B.Vector3(.12,1,.25),scene);ambient.diffuse=new B.Color3(1,.91,.79);ambient.groundColor=new B.Color3(.42,.32,.39);ambient.intensity=.60;ambient.includedOnlyMeshes=parts;
 const back=new B.PointLight('sir-mickeys-tailor-lantern-pool',new B.Vector3(sirMickeysRoom.x,5.25,-6.3),scene);
 back.diffuse=new B.Color3(1,.80,.55);back.intensity=.86;back.range=13;back.includedOnlyMeshes=parts;
 const front=new B.PointLight('sir-mickeys-canopy-lantern-pool',new B.Vector3(sirMickeysRoom.x,5.65,3.2),scene);front.diffuse=new B.Color3(.96,.86,.68);front.intensity=.69;front.range=14;front.includedOnlyMeshes=parts;
 root.metadata={sirMickeysRoom:true,stats,fixtures:sirMickeysFixtures};
 return root;
}
