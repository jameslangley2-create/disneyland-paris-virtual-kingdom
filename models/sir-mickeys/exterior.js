import {boutiqueBuilder} from './geometry.js?v=boutique-paris-0050';
import {sculptedBeanstalk,balcony,boutiqueName} from './paris-details.js?v=boutique-paris-0050';
import {sirMickeysExterior} from './layout.js?v=boutique-paris-0050';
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
  const rows=18;
  for(let k=1;k<=rows;k++){const u=k/rows,xx=x+side*(w/2+.16)*u,yy=base+high*(1-u)+.12;
   {const dX=.022*side,dY=-.022*2*high/w;g.poly(k%4===0?'roofLight':'roofDark',[[xx-dX,yy-dY,z0-.21],[xx+dX,yy+dY,z0-.21],[xx+dX,yy+dY,z1+.21],[xx-dX,yy-dY,z1+.21]],[0,1,2,0,2,3]);}
   if(k%2)for(let j=0;j<Math.ceil(d/.55);j++){const zz=z0+j*.55+(k%2)*.25;if(zz>z1)break;
    g.poly('roofDark',[[xx,yy,zz-.012],[xx,yy,zz+.012],[xx-side*w/2/rows,yy+high/rows,zz+.012],[xx-side*w/2/rows,yy+high/rows,zz-.012]],[0,1,2,0,2,3]);

   }
  }
  g.rod('roofDark',[x+side*(w/2+.16),base+.11,z0-.2],[x+side*(w/2+.16),base+.11,z1+.2],.07,6);
 }
 g.rod('gold',[x,base+high+.12,z0-.24],[x,base+high+.12,z1+.24],.052,8);
}
function turret(g,x,z,r,base,roofH,roof='roof'){
 g.cylinder('plasterCream',[x,base*.5,z],r,base,'y',1,36);
 for(const [yy,w,h,k] of [[.26,.08,.46,'stone'],[base-.48,.08,.13,'mortar'],[base-.24,.13,.23,'stone'],[base-.06,.15,.12,'gold']])g.cylinder(k,[x,yy,z],r+w,h,'y',1,28);
 // Individual worn sandstone inclusions in otherwise pale plaster.
 for(let row=0;row<Math.ceil(base/.60);row++)for(let i=0;i<10;i++){
  if((row*19+i*13)%7>1)continue;
  const a=TAU*(i+(row%2?.5:0)) / 10,xx=x+(r-.01)*Math.sin(a),zz=z+(r-.01)*Math.cos(a);
  g.box((i+row)%3===0?'archStone':'stonePale',xx,.62+row*.60,zz,.18+(i%3)*.12,.16+(row%3)*.10,.095,a);
 }
 const points=[[x,base,z,r+.18,r+.18],[x,base+.12,z,r+.13,r+.13],[x,base+roofH*.37,z,r*.79,r*.79],[x,base+roofH*.72,z,r*.40,r*.40],[x,base+roofH,z,.012,.012]];
 g.tapered(roof,points,48);
 for(let i=1;i<24;i++){const yy=base+roofH*i/24;let j=0;while(j<points.length-2&&yy>points[j+1][1])j++;const a=points[j],b=points[j+1],rr=a[3]+(b[3]-a[3])*((yy-a[1])/(b[1]-a[1]))+.015;g.surface(i%3===0?'roofLight':'roofDark',1,24,(u,v)=>[x+(rr+.008)*Math.sin(TAU*v),yy+(u-.5)*.028,z+(rr+.008)*Math.cos(TAU*v)],true);}
 g.ball('gold',x,base+roofH+.04,z,.105,.146,.105);
 g.rod('gold',[x,base+roofH,z],[x,base+roofH+.69,z],.034,8);
 g.poly('red',[[x,base+roofH+.66,z],[x+.64,base+roofH+.49,z],[x,base+roofH+.34,z]],[0,1,2,0,2,1]);
}
export function buildSirMickeysExterior(scene,parent=null,options={}){
 const B=BABYLON,root=new B.TransformNode('sir-mickeys-exterior',scene);root.parent=parent;root.position.set(sirMickeysExterior.x,0,sirMickeysExterior.z);root.rotation.y=Math.PI/2;
 const g=boutiqueBuilder(scene,root,'sir-mickeys-ext-',options);
 // front local z=+6.3 faces world +X. Main body leaves a sculpted
 // recessed arched entry and the small open beanstalk garden.
 g.box('stone',0,.18,-.22,10.8,.36,11.8);
 g.box('plasterCream',0,2.18,-.72,10.10,3.9,10.75);
 g.box('plasterCream',0,4.23,-.72,9.98,1.05,10.6);
 g.box('oakDark',0,3.7,-.72,10.28,.18,10.9);
 g.box('stone',0,.55,-.65,10.28,.55,10.9);
 const faceZ=4.7;
 for(const xx of [-5.08,5.08]){
  for(let row=0;row<5;row++)for(let j=0;j<12;j++){const zz=-5.7+j*.94+(row%2?.35:0);if(zz>4.2)continue;g.box((j+row)%7===0?'stone':'sand',xx,.78+row*.57,zz,.12,.50,.86);}
  for(const zz of [-4.6,-1.0,2.5]){g.box('oakDark',xx,4.24,zz,.13,.99,.12);g.rod('oak',[xx,3.90,zz-.43],[xx,4.67,zz+.43],.058,6);}
 }
 // Ashlar blocks around doorway and pilasters; stone joints understated.
 if(!g.compact)for(let row=0;row<5;row++)for(let i=0;i<12;i++){const x=-4.83+i*.84+(row%2?.34:0),y=.77+row*.59;
  if(x>4.87||Math.abs(x-.85)<1.52)continue;
  if((i+row)%4===0)g.box((i+row)%5===0?'archStone':'stonePale',x,y,faceZ+.018,.44,.28,.06);
 }
 for(const x of [-3.70,3.85]){
  frame(g,x,2.57,faceZ+.13,1.58,1.97,'tealDark');g.arch('stone',x,3.55,faceZ+.15,.61,.79,.16,.21);
  g.box('roofDark',x,1.49,faceZ+.23,1.95,.15,.26);
  for(const xx of [x-.60,x+.60])g.box('sand',xx,2.56,faceZ+.26,.10,1.97,.10);
  g.box('oakDark',x,2.57,faceZ+.18,1.36,1.76,.034);
  for(let i=0;i<4;i++){const xx=x-.46+(i%2)*.92,yy=2.08+Math.floor(i/2)*.97;g.box(i%2?'greenGlass':'amberGlass',xx,yy,faceZ+.20,.43,.68,.027);}
  for(let i=0;i<4;i++){const xx=x-.62+i*.39;g.rod('oakDark',[xx,1.73,faceZ+.23],[Math.min(x+.62,xx+.78),2.60,faceZ+.23],.018,5);g.rod('oakDark',[xx,3.42,faceZ+.23],[Math.min(x+.62,xx+.78),2.60,faceZ+.23],.018,5);}
 }
 // Timbered pitched roof, two side gables and central red turret.
 gable(g,0,-1.10,10.75,10.8,4.75,3.0,'roof');
 gable(g,-3.49,3.66,3.28,2.35,4.61,1.83,'teal');
 gable(g,3.55,3.64,3.30,2.6,4.61,1.76,'roof');
 for(const [gx,gz] of [[-3.49,4.87],[3.55,4.98]]){g.box('tealDark',gx,5.19,gz,.58,.62,.09);g.arch('oakDark',gx,5.48,gz+.03,.38,.29,.07,.12,12);g.box('oakDark',gx,5.19,gz+.08,.045,.59,.05);g.box('oakDark',gx,4.87,gz+.10,.78,.10,.19);}
 turret(g,-2.4,2.9,1.08,4.85,3.15,'teal');
 // Foreground round portal, recessed dark interior opening at z=6.20.
 turret(g,.85,3.62,2.54,6.55,4.90,'roof');
 // Overlay a dark arched opening, visible from the approach. Actual entry
 // transfers at the threshold, preserving outdoor collision envelope.
 const x=.85,z=6.195,wide=1.33,base=2.20;
 g.box('black',x,1.10,z+.035,wide*2,2.20,.10);
 const fan=[[x,base,z+.15]];for(let i=0;i<=30;i++){const a=Math.PI*i/30;fan.push([x+wide*Math.cos(a),base+1.04*Math.sin(a),z+.15]);}
 const tris=[];for(let i=1;i<=30;i++)tris.push(0,i,i+1,0,i+1,i);
 g.poly('black',fan,tris);g.arch('archStone',x,base,z+.09,1.04,wide,.29,.26);g.arch('stonePale',x,base,z+.26,1.04,wide,.065,.08);
 for(let i=0;i<=12;i++){const a=i*Math.PI/12;const p=r=>[x+(wide+r)*Math.cos(a),base+(1.04+r)*Math.sin(a),z+.235];g.rod('mortar',p(.055),p(.28),.015,4);}
 for(const s of [-1,1]){
  const px=x+s*(wide+.135);g.box('archStone',px,1.08,z+.13,.28,2.14,.24);
  for(let i=0;i<4;i++)g.box('stonePale',px,.34+i*.48,z+.27,.31,.06,.05);
  g.box('gold',px,2.18,z+.20,.34,.10,.32);
  // Carved lantern sconce with cap.
  g.rod('iron',[px,2.5,z+.24],[px,2.55,z+.42],.036,7);
  g.cylinder('iron',[px,2.60,z+.44],.12,.25,'y',.72,6);
  g.ball('lamp',px,2.58,z+.45,.084,.139,.084);
  g.cylinder('iron',[px,2.78,z+.44],.14,.13,'y',0,6);
 }
 // Open door leaves against jambs instead of blocking the walk-in silhouette.
 for(const s of [-1,1]){const px=x+s*1.05;
  g.box('oak',px,1.10,z+.11,.42,2.15,.12,s*.25);g.box('gold',px-s*.12,1.10,z+.20,.035,1.90,.04);
  for(const y of [.75,1.77])g.box('iron',px,y,z+.20,.40,.07,.04);
 }
 // Small enamel shield sign perpendicular to facade, reference-inspired.
 const sign=g.paint('shield',384,448,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.fillStyle='#254c67';c.beginPath();c.moveTo(15,10);c.lineTo(w-15,10);c.lineTo(w-25,h*.74);c.quadraticCurveTo(w/2,h-5,25,h*.74);c.closePath();c.fill();c.strokeStyle='#d9b96a';c.lineWidth=10;c.stroke();
  c.fillStyle='#f6e7b9';c.beginPath();c.arc(w/2,h*.38,w*.19,0,TAU);c.fill();c.fillStyle='#315b6e';c.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4-Math.PI/2,r=j%2?w*.06:w*.165;c.lineTo(w/2+Math.cos(a)*r,h*.38+Math.sin(a)*r);}c.closePath();c.fill();c.fillStyle='#f6e7b9';
  c.beginPath();c.moveTo(w*.33,h*.72);c.lineTo(w*.44,h*.74);c.lineTo(w*.50,h*.66);c.lineTo(w*.56,h*.74);c.lineTo(w*.67,h*.72);c.lineTo(w*.62,h*.82);c.lineTo(w*.38,h*.82);c.closePath();c.fill();
 });sign.diffuseTexture.hasAlpha=true;sign.useAlphaFromDiffuseTexture=true;sign.transparencyMode=B.Material.MATERIAL_ALPHATEST;
 g.rod('iron',[-1.93,4.35,5.67],[-1.93,4.35,6.25],.05,8);g.rod('iron',[-1.93,3.96,5.67],[-1.93,4.35,6.25],.04,7);
 g.plane('shield',-1.93,3.75,6.22,.94,1.09,Math.PI/2,sign);
 // Paris-like stone balcony and warm leaded window above painted name.
 const balconyY=4.32,balconyZ=6.18;
 g.box('oakDark',x,5.12,balconyZ+.014,1.28,1.62,.09);
 g.box('amberGlass',x,5.11,balconyZ+.085,.92,1.25,.045);
 g.arch('archStone',x,5.40,balconyZ+.08,.58,.78,.19,.22);
 for(const s of [-1,1]){g.box('archStone',x+s*.88,4.89,balconyZ+.14,.22,1.0,.16);g.rod('oakDark',[x-.45,4.53,balconyZ+.15],[x+.45,5.70,balconyZ+.15],.029,5);}
 g.rod('oakDark',[x-.45,5.70,balconyZ+.16],[x+.45,4.53,balconyZ+.16],.029,5);
 g.box('oakDark',x,5.14,balconyZ+.17,.065,1.28,.09);
 balcony(g,x,6.18,balconyY);
 boutiqueName(g,x,3.85,6.38);
 // Recessed warm practical, painted stone-shadow gradient plus actual bevel
 // trim and textile relief in front of the dark opening.
 const entryMat=g.paint('entry-amber-depth',384,448,(c,w,h)=>{
  const grad=c.createRadialGradient(w*.50,h*.26,12,w*.50,h*.43,w*.75);
  grad.addColorStop(0,'#a66b42');grad.addColorStop(.40,'#70402c');grad.addColorStop(1,'#251d26');c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(32,23,27,.27)';for(let y=20;y<h;y+=31){c.fillRect(0,y,w,2);for(let x=(y%2)*25;x<w;x+=52)c.fillRect(x,y,2,30);}
 });g.plane('entry-amber-depth',x,1.09,z+.106,1.92,2.14,Math.PI,entryMat);
 for(const s of [-1,1]){
  const px=x+s*.63;g.box('oakDark',px,1.04,z+.19,.30,2.02,.09);g.box('oak',px,1.95,z+.23,.35,.16,.11);
  for(let i=0;i<3;i++){const xx=px+s*(i-.8)*.165;g.box(['royal','ruby','forest'][i],xx,.94,z+.25,.15,.84,.055);g.box('gold',xx,1.32,z+.286,.13,.04,.02);}
 }
 g.ball('lamp',x,1.99,z+.24,.084,.104,.055);g.box('iron',x,2.10,z+.23,.20,.09,.08);
 // Giant climbing beanstalk at the left of the door, root in garden.
 g.box('earth',-4.32,.16,5.15,2.41,.24,1.75);
 for(const zz of [4.32,6.0]){g.box('oak',-4.32,.48,zz,2.47,.10,.10);for(let xx=-5.48;xx<=-3.16;xx+=.34){g.box('oak',xx,.38,zz,.095,.55,.12);g.ball('oakDark',xx,.68,zz,.068,.075,.067);}}
 for(const xx of [-5.51,-3.12]){g.box('oak',xx,.48,5.15,.1,.10,1.76);for(let zz=4.32;zz<=6.04;zz+=.35)g.box('oak',xx,.38,zz,.12,.55,.095);}
 sculptedBeanstalk(g,-4.36,4.95);
 root.metadata={sirMickeysExterior:true,stats:g.finish(),bounds:sirMickeysExterior};return root;
}
