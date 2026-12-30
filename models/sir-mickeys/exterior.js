import {boutiqueBuilder} from './geometry.js';
import {sirMickeysExterior} from './layout.js';
const TAU=Math.PI*2;
const frame=(g,x,y,z,w,h,fill='teal',trim='oakDark')=>{
 g.box(fill,x,y,z,w,h,.12);
 g.box(trim,x-w/2,y,z+.08,.09,h+.20,.14);g.box(trim,x+w/2,y,z+.08,.09,h+.20,.14);
 for(const yy of [y-h/2,y+h/2])g.box(trim,x,yy,z+.08,w+.16,.10,.14);
 g.box('gold',x,y,z+.092,.046,h,.07);g.box('gold',x,y,z+.092,w,.046,.07);
};
function gable(g,x,z,w,d,base,high,roof='roof'){
 const a=x-w/2,b=x+w/2,z0=z-d/2,z1=z+d/2,wall='plaster',angle=Math.atan2(high,w/2);
 for(const zz of [z0,z1]){
  g.poly(wall,[[a,base,zz],[x,base+high,zz],[b,base,zz]],[0,1,2,0,2,1]);
  g.rod('oakDark',[a,base,zz],[x,base+high,zz],.075,8);
  g.rod('oakDark',[b,base,zz],[x,base+high,zz],.075,8);
  g.rod('oakDark',[x,base,zz],[x,base+high,zz],.066,8);
 }
 for(const side of [-1,1]){
  const cx=x+side*w/4,cy=base+high/2,length=Math.hypot(w/2,high)+.20;
  g.surface(roof,1,1,(u,v)=>[x+side*(w/2+.16)*u,base+high*(1-u)+.10,z0-.19+(d+.38)*v],true);
  const rows=11;
  for(let k=1;k<=rows;k++){const u=k/rows,xx=x+side*(w/2+.16)*u,yy=base+high*(1-u)+.12;
   if(g.compact){const dX=.022*side,dY=-.022*2*high/w;g.poly(k%4===0?'roofLight':'roofDark',[[xx-dX,yy-dY,z0-.21],[xx+dX,yy+dY,z0-.21],[xx+dX,yy+dY,z1+.21],[xx-dX,yy-dY,z1+.21]],[0,1,2,0,2,3]);}
   else g.rod(k%4===0?'roofLight':'roofDark',[xx,yy,z0-.21],[xx,yy,z1+.21],.018,5);
   if(k%2)for(let j=0;j<Math.ceil(d/.55);j++){const zz=z0+j*.55+(k%2)*.25;if(zz>z1)break;
    if(g.compact)g.poly('roofDark',[[xx,yy,zz-.012],[xx,yy,zz+.012],[xx-side*w/2/rows,yy+high/rows,zz+.012],[xx-side*w/2/rows,yy+high/rows,zz-.012]],[0,1,2,0,2,3]);
    else g.rod('roofDark',[xx,yy,zz],[xx-side*w/2/rows,yy+high/rows,zz],.010,4);
   }
  }
  g.rod('roofDark',[x+side*(w/2+.16),base+.11,z0-.2],[x+side*(w/2+.16),base+.11,z1+.2],.07,6);
 }
 g.rod('gold',[x,base+high+.12,z0-.24],[x,base+high+.12,z1+.24],.052,8);
}
function turret(g,x,z,r,base,roofH,roof='roof'){
 g.cylinder('sand',[x,base*.5,z],r,base,'y',1,28);
 for(const [yy,w,h,k] of [[.26,.08,.46,'stone'],[base-.48,.08,.13,'mortar'],[base-.24,.13,.23,'stone'],[base-.06,.15,.12,'gold']])g.cylinder(k,[x,yy,z],r+w,h,'y',1,28);
 // Masonry corner/joint marks around rounded tower.
 for(let row=0;row<5;row++)for(let i=0;i<12;i++){
  const a=TAU*(i+(row%2?.5:0))/12,xx=x+(r+.012)*Math.sin(a),zz=z+(r+.012)*Math.cos(a);
  g.box('mortar',xx,.73+row*.65,zz,.018,.48,.03,a);
 }
 for(let row=0;row<4;row++){const y=.55+(row+1)*.65;if(g.compact)g.surface('mortar',1,24,(u,v)=>[x+(r+.013)*Math.sin(TAU*v),y+(u-.5)*.021,z+(r+.013)*Math.cos(TAU*v)],true);else g.ring('mortar',[x,y,z],r+.012,.011,'y',24);}
 const points=[[x,base,z,r+.18,r+.18],[x,base+.12,z,r+.13,r+.13],[x,base+roofH*.37,z,r*.79,r*.79],[x,base+roofH*.72,z,r*.40,r*.40],[x,base+roofH,z,.012,.012]];
 g.tapered(roof,points,48);
 for(let i=1;i<10;i++){const yy=base+roofH*i/10;let j=0;while(j<points.length-2&&yy>points[j+1][1])j++;const a=points[j],b=points[j+1],rr=a[3]+(b[3]-a[3])*((yy-a[1])/(b[1]-a[1]))+.015;if(g.compact)g.surface(i%3===0?'roofLight':'roofDark',1,24,(u,v)=>[x+(rr+.008)*Math.sin(TAU*v),yy+(u-.5)*.028,z+(rr+.008)*Math.cos(TAU*v)],true);else g.ring(i%3===0?'roofLight':'roofDark',[x,yy,z],rr,.022,'y',32);}
 g.ball('gold',x,base+roofH+.04,z,.105,.146,.105);
 g.rod('gold',[x,base+roofH,z],[x,base+roofH+.69,z],.034,8);
 g.poly('red',[[x,base+roofH+.66,z],[x+.64,base+roofH+.49,z],[x,base+roofH+.34,z]],[0,1,2,0,2,1]);
}
function leaf(g,center,dir,size,light=false){
 const [x,y,z]=center,[dx,dy,dz]=dir,L=Math.hypot(dx,dy,dz),a=[dx/L,dy/L,dz/L],h=Math.hypot(a[0],a[2])||1,b=[a[2]/h,0,-a[0]/h];
 // Tapered, asymmetrically curled blade; alternating half-leaf tones
 // define its central ridge without a texture or extra mesh draw call.
 const point=(u,v)=>{const s=2*v-1,lobe=1+.055*Math.sin(u*TAU*3+s*.72),t=size*Math.sin(Math.PI*u)**.76*(.50+.075*Math.sin(Math.PI*u))*lobe,sp=size*u;
  const curl=.13*size*Math.sin(Math.PI*u)*(s*s)-.17*size*u*u;
  return[x+a[0]*sp+b[0]*t*s+.05*size*u*u,y+a[1]*sp+.26*size*Math.sin(Math.PI*u)*(1-s*s)+curl,z+a[2]*sp+b[2]*t*s];};
 g.surface(light?'leafLight':'leaf',9,3,(u,v)=>point(u,v*.5),true);
 g.surface(light?'leaf':'leafDark',9,3,(u,v)=>point(u,.5+v*.5),true);
 for(let i=0;i<6;i++)g.rod('leafDark',point(i/6,.5),point((i+1)/6,.5),.014,5);
 for(let i=1;i<4;i++)for(const v of [.13,.87]){if(g.compact){const pts=[point(i/5,.492),point(i/5,.508),point((i+1)/5,v+.008),point((i+1)/5,v-.008)];for(const q of pts)q[1]+=.009;g.poly(light?'leafDark':'vineDark',pts,[0,1,2,0,2,3]);}else g.rod(light?'leafDark':'vineDark',point(i/5,.5),point((i+1)/5,v),.009,4);}
}
function beanstalk(g,x,z){
 const p=i=>{const t=i/30;return[x+.43*Math.sin(t*TAU*1.7)+.38*t*t,.15+8.55*t,z+.31*Math.cos(t*TAU*1.8)-.38*t*t];};
 g.surface('vine',30,18,(u,v)=>{const c=p(u*30),r=.28-.18*u,a=v*TAU;return[c[0]+r*Math.sin(a),c[1],c[2]+r*Math.cos(a)];},true);
 const tip=p(30);for(let i=0;i<10;i++){const a=i/10*Math.PI*1.4,b=(i+1)/10*Math.PI*1.4,cp=t=>[tip[0]+.45*(1-Math.cos(t)),tip[1]+.37*Math.sin(t),tip[2]-.12*t];g.rod('vine',cp(a),cp(b),.085*(1-i/11),6);}
 for(let i=2;i<30;i+=3){const c=p(i),a=i*1.52,dir=[Math.cos(a),.24+Math.sin(i)*.17,Math.sin(a)],tip=[c[0]+dir[0]*.48,c[1]+dir[1]*.48,c[2]+dir[2]*.48];
  g.rod('vineDark',c,tip,.066,6);leaf(g,tip,dir,1.11+(i%4)*.19,i%2===0);}
 // Spiral tendril and giant pumpkin foliage near the little fence.
 for(let i=0;i<20;i++){const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
  g.rod('vine',[x+.46*Math.cos(a),.3+i*.065,z+.46*Math.sin(a)],[x+.46*Math.cos(b),.3+(i+1)*.065,z+.46*Math.sin(b)],.052,7);}
 for(let i=0;i<5;i++){const a=i*2.4,r=.45+i*.17,c=[x+r*Math.cos(a),.30,z+r*Math.sin(a)];g.ball(i%2?'roofLight':'brass',...c,.29,.23,.28);g.rod('vine',c,[c[0]+.045,c[1]+.30,c[2]],.04,6);leaf(g,[c[0],.36,c[2]],[Math.cos(a),.15,Math.sin(a)],.65,true);}
}
export function buildSirMickeysExterior(scene,parent=null,options={}){
 const B=BABYLON,root=new B.TransformNode('sir-mickeys-exterior',scene);root.parent=parent;root.position.set(sirMickeysExterior.x,0,sirMickeysExterior.z);root.rotation.y=Math.PI/2;
 const g=boutiqueBuilder(scene,root,'sir-mickeys-ext-',options);
 // front local z=+6.3 faces world +X. Main body leaves a sculpted
 // recessed arched entry and the small open beanstalk garden.
 g.box('stone',0,.18,-.22,10.8,.36,11.8);
 g.box('sand',0,2.18,-.72,10.10,3.9,10.75);
 g.box('plaster',0,4.23,-.72,9.98,1.05,10.6);
 g.box('oakDark',0,3.7,-.72,10.28,.18,10.9);
 g.box('stone',0,.55,-.65,10.28,.55,10.9);
 const faceZ=4.7;
 for(const xx of [-5.08,5.08]){
  for(let row=0;row<5;row++)for(let j=0;j<12;j++){const zz=-5.7+j*.94+(row%2?.35:0);if(zz>4.2)continue;g.box((j+row)%7===0?'stone':'sand',xx,.78+row*.57,zz,.12,.50,.86);}
  for(const zz of [-4.6,-1.0,2.5]){g.box('oakDark',xx,4.24,zz,.13,.99,.12);g.rod('oak',[xx,3.90,zz-.43],[xx,4.67,zz+.43],.058,6);}
 }
 // Ashlar blocks around doorway and pilasters; stone joints understated.
 for(let row=0;row<5;row++)for(let i=0;i<12;i++){const x=-4.83+i*.84+(row%2?.34:0),y=.77+row*.59;
  if(x>4.87||Math.abs(x-.85)<1.52)continue;
  g.box((i+row)%5===0?'stone':'sand',x,y,faceZ+.035,.76,.52,.12);
 }
 for(const x of [-3.70,3.85]){
  frame(g,x,2.57,faceZ+.13,1.58,1.97,'tealDark');g.arch('stone',x,3.55,faceZ+.15,.61,.79,.16,.21);
  g.box('roofDark',x,1.49,faceZ+.23,1.95,.15,.26);
  for(const xx of [x-.60,x+.60])g.box('sand',xx,2.56,faceZ+.26,.10,1.97,.10);
  g.box('greenGlass',x,2.57,faceZ+.18,1.36,1.76,.034);
 }
 // Timbered pitched roof, two side gables and central red turret.
 gable(g,0,-1.10,10.75,10.8,4.75,3.0,'roof');
 gable(g,-3.49,3.66,3.28,2.35,4.61,1.83,'teal');
 gable(g,3.55,3.64,3.30,2.6,4.61,1.76,'roof');
 for(const [gx,gz] of [[-3.49,4.87],[3.55,4.98]]){g.box('tealDark',gx,5.19,gz,.58,.62,.09);g.arch('oakDark',gx,5.48,gz+.03,.38,.29,.07,.12,12);g.box('oakDark',gx,5.19,gz+.08,.045,.59,.05);g.box('oakDark',gx,4.87,gz+.10,.78,.10,.19);}
 turret(g,-3.84,-3.88,1.30,5.7,2.4,'teal');
 // Foreground round portal, recessed dark interior opening at z=6.20.
 turret(g,.85,3.62,2.54,4.66,3.60,'roof');
 // Overlay a dark arched opening, visible from the approach. Actual entry
 // transfers at the threshold, preserving outdoor collision envelope.
 const x=.85,z=6.195,wide=1.33,base=2.9;
 g.box('black',x,1.52,z+.035,wide*2,3.04,.10);
 const fan=[[x,base,z+.02]];for(let i=0;i<=30;i++){const a=Math.PI*i/30;fan.push([x+wide*Math.cos(a),base+1.38*Math.sin(a),z+.02]);}
 const tris=[];for(let i=1;i<=30;i++)tris.push(0,i,i+1,0,i+1,i);
 g.poly('black',fan,tris);g.arch('stone',x,base,z+.09,1.38,wide,.25,.26);g.arch('sand',x,base,z+.26,1.38,wide,.095,.08);
 for(const s of [-1,1]){
  const px=x+s*(wide+.135);g.box('stone',px,1.50,z+.13,.28,2.92,.24);
  for(let i=0;i<5;i++)g.box('sand',px,.40+i*.54,z+.27,.31,.06,.05);
  g.box('gold',px,2.84,z+.20,.34,.10,.32);
  // Carved lantern sconce with cap.
  g.rod('iron',[px,2.5,z+.24],[px,2.55,z+.42],.036,7);
  g.cylinder('iron',[px,2.60,z+.44],.12,.25,'y',.72,6);
  g.ball('lamp',px,2.58,z+.45,.084,.139,.084);
  g.cylinder('iron',[px,2.78,z+.44],.14,.13,'y',0,6);
 }
 // Open door leaves against jambs instead of blocking the walk-in silhouette.
 for(const s of [-1,1]){const px=x+s*1.05;
  g.box('oak',px,1.53,z+.11,.42,2.91,.12,s*.25);g.box('gold',px-s*.12,1.52,z+.20,.035,2.48,.04);
  for(const y of [1.0,2.38])g.box('iron',px,y,z+.20,.40,.07,.04);
 }
 // Small enamel shield sign perpendicular to facade, reference-inspired.
 const sign=g.paint('shield',384,448,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.fillStyle='#254c67';c.beginPath();c.moveTo(15,10);c.lineTo(w-15,10);c.lineTo(w-25,h*.74);c.quadraticCurveTo(w/2,h-5,25,h*.74);c.closePath();c.fill();c.strokeStyle='#d9b96a';c.lineWidth=10;c.stroke();
  c.fillStyle='#f6e7b9';c.beginPath();c.arc(w/2,h*.38,w*.19,0,TAU);c.fill();c.fillStyle='#315b6e';c.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4-Math.PI/2,r=j%2?w*.06:w*.165;c.lineTo(w/2+Math.cos(a)*r,h*.38+Math.sin(a)*r);}c.closePath();c.fill();c.fillStyle='#f6e7b9';
  c.beginPath();c.moveTo(w*.33,h*.72);c.lineTo(w*.44,h*.74);c.lineTo(w*.50,h*.66);c.lineTo(w*.56,h*.74);c.lineTo(w*.67,h*.72);c.lineTo(w*.62,h*.82);c.lineTo(w*.38,h*.82);c.closePath();c.fill();
 });sign.diffuseTexture.hasAlpha=true;sign.useAlphaFromDiffuseTexture=true;sign.transparencyMode=B.Material.MATERIAL_ALPHATEST;
 g.rod('iron',[-1.93,4.35,5.67],[-1.93,4.35,6.25],.05,8);g.rod('iron',[-1.93,3.96,5.67],[-1.93,4.35,6.25],.04,7);
 g.plane('shield',-1.93,3.75,6.22,.94,1.09,Math.PI/2,sign);
 // Name readable straight on, over the side facade.
 const plaque=g.paint('plaque',768,192,(c,w,h)=>{c.fillStyle='#294e65';c.fillRect(0,0,w,h);c.strokeStyle='#ddbf6f';c.lineWidth=10;c.strokeRect(10,10,w-20,h-20);c.font='bold 83px Georgia';c.fillStyle='#fff2c5';c.textAlign='center';c.fillText('SIR MICKEY’S',w/2,93);c.font='italic 43px Georgia';c.fillText('BOUTIQUE  ·  TENUES',w/2,155);});
 g.plane('entrance-name',.85,4.89,6.38,2.80,.70,Math.PI,plaque);for(const q of [-1,1])g.rod('iron',[.85+q*1.01,4.88,6.13],[.85+q*1.01,4.88,6.35],.040,6);
 // Giant climbing beanstalk at the left of the door, root in garden.
 g.box('earth',-4.32,.16,5.15,2.41,.24,1.75);
 for(const zz of [4.32,6.0]){g.box('oak',-4.32,.48,zz,2.47,.10,.10);for(let xx=-5.48;xx<=-3.16;xx+=.34){g.box('oak',xx,.38,zz,.095,.55,.12);g.ball('oakDark',xx,.68,zz,.068,.075,.067);}}
 for(const xx of [-5.51,-3.12]){g.box('oak',xx,.48,5.15,.1,.10,1.76);for(let zz=4.32;zz<=6.04;zz+=.35)g.box('oak',xx,.38,zz,.12,.55,.095);}
 beanstalk(g,-4.36,4.95);
 root.metadata={sirMickeysExterior:true,stats:g.finish(),bounds:sirMickeysExterior};return root;
}
