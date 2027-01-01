// Original, batched Paris-inspired sculptural detail. No new live assets, lights
// or per-object draw calls. Merchandise remains the existing clothing collection.
const TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
function tube(g,k,points,radii,phase=0){
 const B=BABYLON;const rows=points.length-1;
 function at(u,v){const f=u*rows,i=Math.min(rows-1,Math.floor(f)),t=f-i;
  const p=points[i].map((q,j)=>mix(q,points[i+1][j],t)),rad=mix(radii[i],radii[i+1],t);
  const tangent=B.Vector3.FromArray(points[i+1]).subtract(B.Vector3.FromArray(points[i])).normalize();
  const guide=Math.abs(tangent.y)<.88?B.Vector3.Up():B.Axis.Z;
  const a=B.Vector3.Cross(tangent,guide).normalize(),b=B.Vector3.Cross(tangent,a).normalize(),th=TAU*v;
  const rib=1+.11*Math.cos(th*5+u*11+phase)+.055*Math.sin(th*3-u*13);
  return p.map((q,j)=>q+rad*rib*(a.asArray()[j]*Math.cos(th)+b.asArray()[j]*Math.sin(th)));
 }
 g.surface(k,rows,g.compact?12:18,at,true);
}
function curvedLeaf(g,p,d,size,index){
 const h=Math.hypot(d[0],d[2])||1,B=[d[2]/h,0,-d[0]/h];
 const pt=(u,v)=>{const t=v*2-1,w=size*(.48*Math.sin(Math.PI*u)**.75+.07*Math.sin(3*Math.PI*u))*t;
 return p.map((q,j)=>q+d[j]*size*u+B[j]*w+(j===1?.22*size*Math.sin(Math.PI*u)*(1-t*t)-.20*size*u*u:0));};
 g.surface(index%2?'leaf':'leafLight',8,4,(u,v)=>pt(u,v*.5),true);g.surface(index%2?'leafDark':'leaf',8,4,(u,v)=>pt(u,.5+v*.5),true);
 for(let i=0;i<5;i++)g.rod('beanDark',pt(i/5,.5),pt((i+1)/5,.5),.015,5);
 for(let i=1;i<4;i++)for(const v of [.12,.88])g.rod('beanMid',pt(i/5,.5),pt((i+1)/5,v),.009,4);
}
export function sculptedBeanstalk(g,x,z){
 // Entrance stem is a sculptural bundle of thick twisting vines, rooted within
 // the existing garden. No external collision envelope or passage changed.
 const main=t=>[x+.36*Math.sin(t*TAU*1.32)-.62*t*t,.22+9.7*t,z+.20*Math.cos(t*TAU*1.53)+.05*t];
 for(let strand=0;strand<5;strand++){
  const pts=[],rs=[];for(let i=0;i<=20;i++){const t=i/20,c=main(t),a=t*TAU*2.15+strand*TAU/5,spread=.36*(1-t)**.7+.08;
   pts.push([c[0]+spread*Math.cos(a),c[1],c[2]+spread*Math.sin(a)]);rs.push(.31*(1-t)**.84+.03);}
  tube(g,['beanDark','beanMid','vine','beanBright','beanMid'][strand],pts,rs,strand);
 }
 for(let i=0;i<6;i++){const a=i*TAU/6;const pts=[[x+.92*Math.cos(a),.23,z+.69*Math.sin(a)],[x+.66*Math.cos(a),.50,z+.50*Math.sin(a)],[x+.29*Math.cos(a),1.08,z+.29*Math.sin(a)]];tube(g,i%2?'beanDark':'beanMid',pts,[.18,.25,.22],i);}
 for(let i=0;i<9;i++){
  const t=.13+i*.083,c=main(t),side=i%2?-1:1,dir=[side*.85,.28,Math.cos(i*1.7)*.44];
  const bend=1.1+(i%3)*.22,p1=[c[0]+dir[0]*bend*.7,c[1]+.34,c[2]+dir[2]*bend*.7],p2=[c[0]+dir[0]*bend,c[1]+.90,c[2]+dir[2]*bend],p3=[c[0]+dir[0]*bend*.70,c[1]+1.45,c[2]+dir[2]*bend*.85];
  tube(g,i%2?'beanMid':'beanBright',[c,p1,p2,p3],[.20*(1-t)+.05,.16*(1-t)+.04,.105*(1-t)+.035,.023],i);
  curvedLeaf(g,p1,[dir[0],-.32,dir[2]+.24],.92+.32*(1-t),i);
  if(i<6){curvedLeaf(g,c,[dir[0]*.70,-.24,.85],.92+.24*(1-t),i+3);curvedLeaf(g,p1,[-dir[0]*.35,.22,-.78],.62+.29*(1-t),i+2);}
  curvedLeaf(g,p2,[-dir[0]*.42,.31,dir[2]+.51],.57+.28*(1-t),i+1);
  const spiral=[];for(let j=0;j<=10;j++){const a=j/10*Math.PI*1.6;spiral.push([p3[0]+side*.25*(1-Math.cos(a)),p3[1]+.34*Math.sin(a),p3[2]-.06*a]);}tube(g,'beanMid',[...spiral],spiral.map((_,j)=>.042*(1-j/11)+.007),i);
 }
 const c=main(.95),p=main(1);tube(g,'beanMid',[c,p,[p[0]-.48,p[1]+.42,p[2]+.13],[p[0]-.57,p[1]+1.0,p[2]+.35],[p[0]-.28,p[1]+1.37,p[2]+.48]],[.15,.09,.065,.042,.012]);
}
export function balcony(g,x,z,y){
 const w=2.77,depth=.70;g.box('oakDark',x,y,z+.27,w,.19,depth);g.box('oak',x,y+.115,z+.27,w+.12,.08,depth+.10);
 for(const side of [-1,1]){
  const xx=x+side*w*.43;g.rod('oakDark',[xx,y-.70,z-.02],[xx,y-.10,z+.48],.12,8);
  g.box('oak',xx,y-.30,z+.12,.31,.54,.33,side*.09);
 }
 for(let i=0;i<=8;i++){const xx=x-w*.49+i*w*.98/8;g.rod('oakDark',[xx,y+.13,z+.61],[xx,y+.91,z+.61],.052,7);g.ball('gold',xx,y+.52,z+.62,.063,.08,.055);g.rod('oak',[xx-.105,y+.18,z+.62],[xx+.105,y+.84,z+.62],.037,6);}
 for(const yy of [y+.15,y+.94])g.box('oak',x,yy,z+.61,w+.14,.13,.14);
 for(const side of [-1,1]){const xx=x+side*w*.5;for(const yy of [y+.15,y+.94])g.box('oak',xx,yy,z+.25,.13,.13,.79);g.box('oakDark',xx,y+.56,z+.61,.15,.90,.15);}
}
export function boutiqueName(g,x,y,z){
 const m=g.paint('paris-name',768,232,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.textAlign='center';c.lineJoin='round';c.font='bold 75px Georgia';c.strokeStyle='#f8e0ad';c.lineWidth=13;c.strokeText('Sir Mickey’s',w/2,106);c.strokeStyle='#60395e';c.lineWidth=3;c.strokeText('Sir Mickey’s',w/2,106);c.fillStyle='#77426d';c.fillText('Sir Mickey’s',w/2,106);
  c.font='italic bold 42px Georgia';c.strokeStyle='#f8e5bd';c.lineWidth=7;c.strokeText('BOUTIQUE',w/2,154);c.fillStyle='#7c5440';c.fillText('BOUTIQUE',w/2,154);
  for(const s of [-1,1]){c.save();c.translate(w/2+s*272,h*.56);c.scale(s,1);c.strokeStyle='#658761';c.lineWidth=4;c.beginPath();c.moveTo(-20,27);c.bezierCurveTo(24,-20,31,-40,52,-39);c.stroke();for(let i=0;i<5;i++){c.fillStyle=i%2?'#739765':'#8eaa6a';c.beginPath();c.ellipse(5+i*10,17-i*11,13,6,-.8,0,TAU);c.fill();}for(const [a,b,r,k] of [[14,3,8,'#d5846e'],[38,-22,10,'#7d8eaf'],[52,-39,7,'#d7a04f']]){c.fillStyle=k;for(let i=0;i<5;i++){c.beginPath();c.arc(a+r*.68*Math.cos(i*TAU/5),b+r*.68*Math.sin(i*TAU/5),r*.54,0,TAU);c.fill();}c.fillStyle='#e7b966';c.beginPath();c.arc(a,b,r*.4,0,TAU);c.fill();}c.restore();}
 });m.diffuseTexture.hasAlpha=true;m.useAlphaFromDiffuseTexture=true;m.transparencyMode=BABYLON.Material.MATERIAL_ALPHATEST;m.emissiveColor.set(.21,.16,.12);
 return g.plane('paris-name',x,y,z,3.38,1.02,Math.PI,m);
}
function star(g,x,y,z,r,k='gold'){
 const pts=[[x,y,z],...Array.from({length:10},(_,i)=>[x+Math.sin(i*Math.PI/5)*r*(i%2?.46:1),y+Math.cos(i*Math.PI/5)*r*(i%2?.46:1),z])],idx=[];for(let i=1;i<=10;i++)idx.push(0,i,i===10?1:i+1);g.poly(k,pts,idx);
}
export function mountedKnight(g,cx,cz){
 // Static ornate carousel display (not rideable): original modeling based on
 // the user's Goofy-and-horse reference. Lowest protruding hooves remain
 // within the registered podium footprint, and surrounding aisles stay wide.
 const ball=(k,x,y,z,a,b=a,c=a)=>g.ball(k,cx+x,y,cz+z,a,b,c),rod=(k,a,b,r,s=10)=>g.rod(k,[cx+a[0],a[1],cz+a[2]],[cx+b[0],b[1],cz+b[2]],r,s);
 const cyl=(k,x,y,z,r,h,axis='y',top=1,seg=24)=>g.cylinder(k,[cx+x,y,cz+z],r,h,axis,top,seg);
 const rows=(k,pts,seg=24)=>g.tapered(k,pts.map(p=>[cx+p[0],p[1],cz+p[2],p[3],p[4]]),seg);
 // Octagonal gift display cabinet with shaped mouldings.
 cyl('oakDark',0,.43,0,1.64,.82,'y',1,8);cyl('oak',0,.87,0,1.72,.18,'y',1,8);cyl('gold',0,.98,0,1.75,.08,'y',1,8);
 cyl('oak',0,1.05,0,1.65,.13,'y',1,24);cyl('tentPurple',0,1.10,0,.78,.17,'y',1,16);cyl('gold',0,1.22,0,.77,.09,'y',1,20);
 for(let i=0;i<8;i++){const a=TAU*i/8,x=Math.sin(a)*1.48,z=Math.cos(a)*1.48;g.box('oak',cx+x,.48,cz+z,1.1,.58,.12,a);g.box('tentDark',cx+Math.sin(a)*1.556,.48,cz+Math.cos(a)*1.556,.77,.39,.055,a);g.box('gold',cx+Math.sin(a)*1.60,.48,cz+Math.cos(a)*1.60,.24,.24,.04,a+.0);}
 // Folded, coloured clothing and toy-like hats match the boutique stock.
 for(let i=0;i<12;i++){const a=TAU*i/12,r=1.08+(i%2)*.24,x=Math.cos(a)*r,z=Math.sin(a)*r,k=['royal','ruby','lavender','ivoryRoyal','forest','rose'][i%6];g.box(k,cx+x,1.15,cz+z,.46,.16,.39,-a);g.box('gold',cx+x,1.245,cz+z,.41,.026,.32,-a);if(i%3===0)ball(k,x,1.44,z,.23,.22,.20);}
 cyl('tentPurple',0,1.55,0,.34,.52,'y',.88,20);cyl('gold',0,1.86,0,.34,.12);
 rod('gold',[0,1.89,0],[0,10.15,0],.115,16);
 // Twisted violet-and-gold pole.
 for(let i=0;i<38;i++){const a=i*.62,b=(i+1)*.62,y=1.96+i*.21;rod('tentPurple',[.107*Math.sin(a),y,.107*Math.cos(a)],[.107*Math.sin(b),y+.21,.107*Math.cos(b)],.055,7);}
 // Turn the horse diagonally so Goofy's face and waving hand are legible from entry.
 g.withYaw(cx,cz,-Math.PI*.19,()=>{
 // Horse forward toward entrance (+z), sculpted head, arched neck,
 // rearing forelegs, scalloped royal blue caparison and brass harness.
 ball('horseCream',0,3.02,-.05,.49,.55,1.13);
 rows('horseCream',[[0,2.87,.53,.34,.31],[0,3.17,.60,.47,.41],[0,3.44,.66,.43,.39],[0,3.69,.73,.34,.33],[0,4.16,.86,.27,.28],[0,4.53,1.06,.27,.25]],28);
 ball('horseCream',0,4.56,1.08,.35,.39,.47);ball('horseCream',0,4.52,1.50,.31,.20,.37);ball('mouth',0,4.33,1.43,.25,.12,.27);ball('ruby',0,4.28,1.56,.14,.055,.11);ball('horseCream',0,4.24,1.40,.235,.075,.25);for(const s of [-1,1])ball('teeth',s*.11,4.40,1.60,.095,.083,.065);
 ball('oak',0,4.29,.78,.30,.59,.16);
 for(const s of [-1,1]){
   ball('horseCream',s*.22,4.91,.95,.10,.23,.11);ball('oak',s*.22,4.93,.972,.073,.17,.08);
   ball('teeth',s*.266,4.62,1.27,.094,.128,.115);ball('goofyDark',s*.325,4.64,1.33,.051,.078,.07);
   ball('oak',s*.205,4.51,1.74,.073,.05,.05);
   // horse shoes are dark lacquered wood.
   const side=s,front=s===1?.73:.91;rod('horseCream',[s*.30,3.28,.48],[s*.47,2.83,front],.16);ball('horseCream',s*.47,2.83,front,.158,.158,.155);rod('horseCream',[s*.47,2.83,front],[s*.45,2.49,front+.20],.137);ball('oak',s*.45,2.45,front+.24,.19,.155,.22);
   rod('horseCream',[s*.29,3.0,-.77],[s*.49,2.62,-1.09],.18);rod('horseCream',[s*.49,2.62,-1.09],[s*.50,2.22,-.90],.13);ball('oak',s*.50,2.21,-.89,.19,.17,.23);
   // flowing textile covers the rounded horse body, each side scalloped.
   g.surface('horseBlue',14,6,(u,v)=>{const z=-1.10+2.04*u,angle=.15+v*1.47;return[cx+side*(.68*Math.sin(angle)+.035*Math.sin(u*TAU*2)*v),3.23+.50*Math.cos(angle)-.36*v-.04*Math.cos(u*TAU*4)*v,cz+z];},true);
   for(let j=0;j<13;j++){const z=-1.09+j*.156;rod('ruby',[side*.68,2.86,z],[side*.68,2.83,z+.15],.054,6);rod('gold',[side*.70,2.86,z],[side*.70,2.94,z+.075],.025,5);rod('gold',[side*.70,2.94,z+.075],[side*.70,2.86,z+.15],.025,5);}
   rod('ruby',[s*.24,4.40,1.31],[s*.29,3.64,.78],.034,7);rod('gold',[s*.265,4.44,1.31],[s*.31,4.43,1.57],.033,6);
 }
 for(let i=0;i<7;i++){const y=4.65-i*.118,z=.87-i*.05;ball('oak',0,y,z,.23,.13,.17);}
 rod('oak',[0,3.25,-1.01],[.39,2.72,-1.31],.13);rod('oak',[.39,2.72,-1.31],[.48,2.51,-1.16],.105);
 // Crystal blue saddle and knight Goofy's silver cuirass, visor, ears,
 // enormous peach muzzle and smiling open mouth.
 ball('ruby',0,3.53,-.19,.52,.10,.56);ball('knightSilver',0,4.15,-.23,.37,.53,.30);ball('charcoal',0,3.85,-.21,.39,.18,.33);
 for(const s of [-1,1]){ball('knightSilver',s*.30,4.36,-.20,.24,.21,.22);
  rod('knightSilver',[s*.24,3.88,-.16],[s*.54,3.55,.13],.16);rod('charcoal',[s*.54,3.55,.13],[s*.57,3.15,.11],.11);ball('knightSilver',s*.58,3.10,.19,.145,.13,.21);}
 rod('knightSilver',[-.34,4.35,-.11],[-.65,4.08,.20],.13);rod('knightSilver',[-.65,4.08,.20],[-.36,4.13,.75],.106);ball('knightSilver',-.34,4.13,.77,.135);
 rod('knightSilver',[.33,4.37,-.18],[.63,4.86,-.12],.135);rod('knightSilver',[.63,4.86,-.12],[1.05,5.15,.05],.106);ball('knightSilver',1.08,5.17,.04,.17,.09,.18);
 ball('goofyDark',0,4.83,-.12,.30,.36,.28);ball('goofySkin',0,4.87,.09,.285,.29,.20);
 for(const s of [-1,1]){ball('goofyDark',s*.30,4.57,-.18,.115,.37,.105);ball('teeth',s*.105,4.99,.115,.103,.15,.085);ball('goofyDark',s*.105,4.99,.19,.048,.09,.05);}
 ball('goofySkin',0,4.75,.32,.24,.16,.31);ball('mouth',0,4.60,.36,.19,.12,.19);ball('ruby',0,4.56,.48,.115,.045,.09);ball('goofySkin',0,4.51,.36,.19,.08,.17);ball('teeth',-.063,4.65,.495,.06,.075,.045);ball('teeth',.063,4.65,.495,.06,.075,.045);ball('goofyDark',0,4.79,.54,.14,.10,.12);
 ball('knightSilver',0,5.08,-.14,.34,.22,.31);g.ring('charcoal',[cx,4.99,cz-.14],.31,.042,'y',20);ball('ruby',0,5.37,-.25,.10,.28,.10);
 // Tournament lance extends upwards, tip well below existing canopy high point.
 rod('ruby',[-.34,3.95,.75],[-.57,6.65,1.00],.035,9);ball('gold',-.57,6.68,1,.09,.15,.09);
 for(let i=0;i<5;i++)rod('gold',[-.34-i*.042,4.22+i*.47,.77+i*.043],[-.39-i*.042,4.42+i*.47,.80+i*.043],.047,7);
 });
}
