// La Chaumière des Sept Nains, real Castle Courtyard façade.
// Visual references: https://www.designingdisney.com/parks/disneyland-paris/disneyland-park/fantasyland/designing-fantasyland-seven-dwarfs-cottage-shop/
// The 2026 roof refurbishment retains its distinctive multicolour ceramic
// Burgundian pattern; original procedural artwork, no copied photographs.
// Scenic frontage only; established footprint and player collision unchanged.
import {seeded} from './art-surfaces.js?v=vmkland1';
const PI=Math.PI,T=PI*2;
export function buildSevenDwarfsCottage(scene,root,d,bounds,{compact=false}={}){
 const B=BABYLON,{x,z,halfW:w,halfD:dep}=bounds,front=z-dep,west=x-w;const {paint}=d;const turn=(P)=>[2*x-P[0],P[1],2*z-P[2]],box=(k,X,Y,Z,W,H,D,yaw=0)=>d.box(k,...turn([X,Y,Z]),W,H,D,yaw+PI),rod=(k,A,C,r,n)=>d.rod(k,turn(A),turn(C),r,n),cylinder=(k,X,Y,Z,...args)=>d.cylinder(k,...turn([X,Y,Z]),...args),sphere=(k,X,Y,Z,...args)=>d.sphere(k,...turn([X,Y,Z]),...args),arch=(k,X,Y,Z,w,h,r,yaw=0,n)=>d.arch(k,...turn([X,Y,Z]),w,h,r,yaw+PI,n),plane=(k,X,Y,Z,w,h,yaw,m)=>d.plane(k,...turn([X,Y,Z]),w,h,yaw+PI,m),surface=(k,nu,nv,point)=>d.surface(k,nu,nv,(u,v)=>turn(point(u,v)));
 const palette={stucco:'#ddbd9d',towerWall:'#d99784',blueFrame:'#315a70',windowInterior:'#352d29',rondelTrim:'#d0b480',clockGold:'#cb9b54',terracotta:'#a77059',shelf:'#745039',toysRed:'#c04f55',toysBlue:'#487b9a',toysGreen:'#68865d',toyFur:'#c28c60',windowCream:'#ead4ac',darkBronze:'#56422f',clockBlue:'#6d9c9c'};
 for(const [k,hex] of Object.entries(palette)){const m=d.materials[k]=new B.StandardMaterial('cottage-'+k,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.setAll(k==='clockGold'?.22:.035);if(['toysRed','toysBlue','toysGreen','toyFur','windowCream'].includes(k))m.emissiveColor=m.diffuseColor.scale(.125);}
 const r=seeded(61402),tileColors=['#733d2c','#8f4e38','#ba745a','#aa6247','#df9b6b','#b88254','#5a5044','#997253','#a2583e','#b08763'];
 function glazedRoof(c,W,H,tower=false){const R=seeded(tower?69115:6134),rows=tower?25:19,cols=18,DX=W/cols,DY=H/rows;c.fillStyle=tower?'#263d41':'#634431';c.fillRect(0,0,W,H);
  for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){let k=i+(j%2)*.5,pattern=Math.abs((k%10+10)%10-5)+Math.abs(j%10-5);const x=k*DX,y=j*DY;let fill;
   if(tower)fill=pattern<3.5?['#326b65','#46867f','#5d9b92','#397d79'][Math.floor(R()*4)]:['#283d4a','#384e57','#427176','#375964','#546c6a'][Math.floor(R()*5)];
   else fill=pattern<2.7?['#d4ad6d','#836747','#b78a58'][Math.floor(R()*3)]:tileColors[Math.floor(R()*tileColors.length)];
   c.fillStyle=fill;c.beginPath();c.moveTo(x+1,y+1);c.lineTo(x+DX-1,y+1);c.lineTo(x+DX-1,y+DY*.76);c.quadraticCurveTo(x+DX*.50,y+DY+1,x+1,y+DY*.76);c.closePath();c.fill();c.strokeStyle='rgba(40,27,24,.4)';c.lineWidth=.85;c.stroke();c.fillStyle='rgba(249,221,178,.20)';c.fillRect(x+2,y+1.25,DX-4,1);
   for(let p=0;p<5;p++){c.fillStyle=p%2?'rgba(252,212,163,.11)':'rgba(70,41,40,.14)';c.fillRect(x+2+R()*(DX-4),y+2+R()*(DY*.63),1+R()*2,.9+R());}
  }
 }
 const terracotta=d.materials.cottageRoof=paint('cottage-burgundian-ceramic',768,512,(c,W,H)=>glazedRoof(c,W,H,false));terracotta.backFaceCulling=false;
 const copper=d.materials.towerRoof=paint('cottage-green-diamond-ceramic',768,768,(c,W,H)=>glazedRoof(c,W,H,true));copper.backFaceCulling=false;
 const stucco=paint('cottage-plaster-detail',512,512,(c,W,H)=>{const R=seeded(8270);c.fillStyle='#fff0d9';c.fillRect(0,0,W,H);for(let i=0;i<4600;i++){const x=R()*W,y=R()*H;c.fillStyle=i%2?'#a3826021':'#fffaf0aa';c.fillRect(x,y,1+R()*3,1+R()*2);}for(let j=0;j<26;j++){const X=R()*W,Y=R()*H,rr=20+R()*70,g=c.createRadialGradient(X,Y,0,X,Y,rr);g.addColorStop(0,'#a98d6520');g.addColorStop(1,'#a98d6500');c.fillStyle=g;c.fillRect(X-rr,Y-rr,rr*2,rr*2);}}).diffuseTexture;
 d.materials.stucco.diffuseTexture=stucco;d.materials.towerWall.diffuseTexture=stucco;
 // Frontage model is turned to face the accessible north court (+Z). The taller clock tower and historic
 // battlements rise above the connected roof; only eaves overhang its edge.
 const towerX=x+w-1.62,towerW=3.18,towerD=3.86,base=4.21,towerY=6.51,mainW=2*w-towerW,mainX=west+mainW/2;
 box('stucco',mainX,base/2,z,mainW,base,2*dep-.10);box('stone',mainX,.27,z,mainW,.53,2*dep);
 box('towerWall',towerX,towerY/2,z,towerW,towerY,towerD);box('cream',towerX,.18,z,towerW+.06,.34,towerD+.06);
 box('walnut',mainX,3.98,front,mainW+.18,.23,.24);
 // Main roof plane uses individually painted geometric terracotta tiles;
 // a raised ridge and rolled edge complete the visible roof silhouette.
 const rise=2.05,roofSpan=dep+.14,a=west-.12,b=towerX-towerW/2+.02;
 for(const side of [-1,1])surface('cottageRoof',compact?12:18,compact?8:14,(u,v)=>[a+(b-a)*u,base+rise*(1-v),z+side*roofSpan*v]);
 for(const side of [-1,1])rod('walnut',[a,base,z+side*roofSpan],[a,base+rise,z],.085);
 rod('terracotta',[a,base+rise+.025,z],[b,base+rise+.025,z],.105);
 for(let xx=a;xx<b;xx+=.36){sphere('terracotta',xx,base+rise+.045,z,.108,.52);}
 // Back wall battlements behind the tiled shop roof, a signature real
 // Castle Courtyard silhouette. The wall stays in the existing footprint.
 box('stone',mainX,5.22,z+dep-.27,mainW,2.17,.56);box('cream',mainX,6.24,z+dep-.27,mainW+.04,.12,.65);
 for(let xx=west+.33;xx<towerX-towerW/2-.2;xx+=.81){box('stone',xx,6.44,z+dep-.27,.44,.43,.52);box('cream',xx,6.68,z+dep-.27,.49,.11,.57);}
 // Three carved wood dormers, each with its own dark louvered arch.
 const dormerY=5.02;for(const xx of [west+1.36,west+3.75,west+6.12]){
  box('walnut',xx,dormerY,front+.72,.99,1.20,.60);box('lightwood',xx,dormerY+.62,front+.55,1.13,.18,.76);box('wood',xx,dormerY-.53,front+.45,1.13,.17,.18);
  box('windowInterior',xx,dormerY,front+.39,.65,.78,.05);for(let j=0;j<8;j++)box('lightwood',xx,dormerY-.32+j*.082,front+.355,.59,.027,.05);
  arch('wood',xx,dormerY+.14,front+.335,.34,.33,.035,0,12);
 }
 // Continuous stone quoin blocks, warm apricot plaster and scalloped
 // ornamental cornice on the genuinely distinct tower.
 for(const sx of [-1,1])for(const sz of [-1,1])for(let j=0;j<15;j++){box(j%4===0?'cream':'stone',towerX+sx*(towerW/2-.16),.37+j*.408,z+sz*(towerD/2-.16),j%2?.29:.44,.34,j%2?.44:.29);}
 box('wood',towerX,towerY-.13,z,towerW+.22,.18,towerD+.18);
 box('stucco',towerX,towerY-.45,z,towerW+.05,.34,towerD+.07);
 for(const side of [-1,1]){
  for(let i=0;i<7;i++){const X=towerX-towerW/2+(i+.5)*towerW/7;arch('roof2',X,towerY-.75,z+side*(towerD/2+.02),towerW/15,.11,.043,0,9);}
  for(let i=0;i<8;i++){const Z=z-towerD/2+(i+.5)*towerD/8;arch('roof2',towerX+side*(towerW/2+.02),towerY-.75,Z,towerD/16,.11,.043,PI/2,9);}
 }
 const peak=9.45,extW=towerW/2+.13,extD=towerD/2+.14;
 for(const side of [-1,1]){
  surface('towerRoof',compact?12:18,compact?10:16,(u,v)=>[towerX+side*extW*(1-v),towerY+(peak-towerY)*v,z+(u*2-1)*extD*(1-v)]);
  surface('towerRoof',compact?12:18,compact?10:16,(u,v)=>[towerX+(u*2-1)*extW*(1-v),towerY+(peak-towerY)*v,z+side*extD*(1-v)]);
 }
 for(const sx of [-1,1])for(const sz of [-1,1])rod('roof2',[towerX+sx*extW,towerY,z+sz*extD],[towerX,peak,z],.042);
 cylinder('clockGold',towerX,peak+.12,z,.072,.24,10,.65);sphere('clockGold',towerX,peak+.30,z,.11,1.26);
 // Very distinctive coloured fresco clock on the prominent village tower.
 // Original painted rosette, Roman numerals and gold sun-like center.
 const clock=paint('cottage-clock-fresco',512,512,(c,W,H)=>{const R=seeded(7321);c.fillStyle='#caad94';c.fillRect(0,0,W,H);c.strokeStyle='#5b939b';c.lineWidth=10;c.strokeRect(14,14,W-28,H-28);c.strokeStyle='#f2d8ab';c.lineWidth=3;c.strokeRect(28,28,W-56,H-56);
  for(const X of [56,W-56])for(const Y of [56,H-56]){c.save();c.translate(X,Y);for(let j=0;j<7;j++){c.rotate(T/7);c.fillStyle='#729c99';c.beginPath();c.ellipse(13,0,18,7,0,0,T);c.fill();}c.fillStyle='#e0b062';c.beginPath();c.arc(0,0,9,0,T);c.fill();c.restore();}
  c.translate(W/2,H/2);for(const [rr,color] of [[196,'#856449'],[188,'#e3bd72'],[177,'#b8835d'],[159,'#e5c3a4'],[107,'#648b91'],[96,'#254c66'],[83,'#86693c']]){c.fillStyle=color;c.beginPath();c.arc(0,0,rr,0,T);c.fill();}
  c.strokeStyle='#523c31';c.lineWidth=3;for(let i=0;i<60;i++){let a=i*T/60,r0=i%5?174:163;c.beginPath();c.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);c.lineTo(Math.cos(a)*182,Math.sin(a)*182);c.stroke();}
  const nums=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];c.font='bold 24px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#5d4939';for(let i=0;i<12;i++){const a=i*T/12-PI/2;c.fillText(nums[i],Math.cos(a)*143,Math.sin(a)*143);}
  c.strokeStyle='#ae9658';c.lineWidth=9;for(let j=0;j<12;j++){const a=j*T/12;c.beginPath();c.moveTo(Math.cos(a)*40,Math.sin(a)*40);c.lineTo(Math.cos(a+.12)*76,Math.sin(a+.12)*76);c.stroke();}
  c.fillStyle='#ebd293';c.beginPath();c.arc(0,0,56,0,T);c.fill();c.strokeStyle='#654532';c.lineWidth=3;c.beginPath();c.moveTo(-20,-8);c.quadraticCurveTo(-13,-14,-7,-8);c.moveTo(7,-8);c.quadraticCurveTo(13,-14,20,-8);c.moveTo(0,-4);c.lineTo(4,12);c.moveTo(-10,23);c.quadraticCurveTo(0,29,10,23);c.stroke();
 });clock.diffuseColor.set(1,1,1);clock.emissiveColor.set(.095,.07,.045);
 // Face south and west: both genuine courtyard viewpoints get the fresco.
 plane('cottage-clock-south',towerX,4.65,front-.026,2.38,2.38,0,clock);
 plane('cottage-clock-west',towerX+towerW/2+.026,4.65,z,2.35,2.35,-PI/2,clock);
 for(const [X,Z,yaw] of [[towerX,front-.04,0],[towerX+towerW/2+.04,z,-PI/2]]){
  const U=[Math.cos(yaw),0,-Math.sin(yaw)],N=[-Math.sin(yaw),0,-Math.cos(yaw)],p=(u,y,v)=>[X+U[0]*u+N[0]*v,y,Z+U[2]*u+N[2]*v];
  for(const [angle,L,width] of [[-PI/3,.64,.026],[2*PI/3,.91,.017]]){const u=Math.sin(angle)*L,Y=4.65+Math.cos(angle)*L;rod('darkBronze',p(0,4.65,.018),p(u,Y,.018),width,7);sphere('clockGold',...p(u,Y,.025),width*1.15);}
  sphere('clockGold',...p(0,4.65,.033),.068);
 }
 // Stone archivolt on the tower below, with its deep, non-enterable scenic
 // recess and a painted warm doorway. No false interact prompt is exposed.
 box('windowInterior',towerX,1.38,front-.026,2.02,2.66,.08);
 box('walnut',towerX,1.10,front-.07,1.70,1.95,.10);
 for(const side of [-1,1]){box('stone',towerX+side*1.08,1.16,front-.09,.34,2.28,.25);box('cream',towerX+side*1.14,.25,front-.10,.49,.32,.32);}
 arch('cream',towerX,2.26,front-.11,1.12,.77,.18,0,18);arch('darkstone',towerX,2.26,front-.14,1.00,.68,.062,0,16);
 for(let j=0;j<9;j++){let a=(j+.5)*PI/9;const X=towerX+1.13*Math.cos(a),Y=2.26+.79*Math.sin(a);sphere('stone',X,Y,front-.12,.158,.92);}
 // The real shop's cobalt-blue deep display bay and round green art-glass
 // transom. Three-dimensional objects and layered shelves sit at the back.
 const wx=mainX+.46,ww=mainW-.99,Z=front-.037;
 box('walnut',wx,1.92,Z,ww+.18,3.04,.22);box('windowInterior',wx,1.90,front-.173,ww-.25,2.55,.055);
 const colorGlass=paint('cottage-rondel-transom',768,128,(c,W,H)=>{const R=seeded(8791);c.fillStyle='#273d38';c.fillRect(0,0,W,H);const rr=H*.215;for(let j=0;j<3;j++)for(let i=0;i<30;i++){const X=i*2*rr+(j%2)*rr,Y=rr+j*rr*1.73;c.beginPath();c.arc(X,Y,rr*.85,0,T);const g=c.createRadialGradient(X-rr*.24,Y-rr*.25,0,X,Y,rr);g.addColorStop(0,'#a9b481');g.addColorStop(.53,['#557f73','#5a8e78','#718e63','#8e9d62'][Math.floor(R()*4)]);g.addColorStop(1,'#3f5548');c.fillStyle=g;c.fill();c.strokeStyle='#c5ad75';c.lineWidth=1.25;c.stroke();}});
 colorGlass.emissiveColor.set(.09,.13,.07);
 plane('cottage-rondel-glass',wx,2.86,front-.214,ww-.32,.48,0,colorGlass);
 for(const y of [.68,1.43,2.14])box('shelf',wx,y,front-.220,ww-.35,.09,.16);
 function toy(u,y,j){const X=wx+u,Z=front-.255;const k=['toysRed','toysBlue','toysGreen','windowCream'][j%4];
  if(j%3===0){sphere('toyFur',X,y+.15,Z,.105,1.18);sphere('toyFur',X,y+.32,Z,.086,1);for(const side of [-1,1]){sphere('toyFur',X+side*.067,y+.385,Z,.038);sphere('toyFur',X+side*.12,y+.16,Z,.041,1.3);sphere('toyFur',X+side*.065,y+.045,Z,.046);}sphere('walnut',X,y+.31,Z-.07,.028,.72);}
  else if(j%3===1){cylinder(k,X,y+.15,Z,.12,.29,12,.35);sphere('windowCream',X,y+.34,Z,.071,1.12);sphere('walnut',X,y+.405,Z,.078,.52);box('clockGold',X,y+.15,Z-.10,.10,.025,.035);}
  else{box(k,X,y+.12,Z,.22,.22,.12);box('clockGold',X,y+.12,Z-.07,.038,.23,.012);box('clockGold',X,y+.18,Z-.07,.22,.028,.012);}
 }
 const N=compact?5:Math.max(6,Math.floor(ww/.66));for(let row=0;row<3;row++)for(let i=0;i<N;i++)toy(-ww*.44+(i+.5)*ww*.88/N,[.72,1.47,2.18][row],i+row*3);
 const frameZ=front-.318;for(const y of [.47,2.57,3.15])box('blueFrame',wx,y,frameZ,ww,.11,.10);
 for(let i=0;i<=N;i++){const X=wx-ww*.5+i*ww/N;box('blueFrame',X,1.81,frameZ,.085,2.70,.12);if(i>0&&i<N){box('rondelTrim',X,2.88,frameZ-.04,.032,.53,.035);}}
 box('cream',wx,.40,front-.18,ww+.24,.15,.42);
 // Hand-crafted wood signboard, small coloured heraldic accents and two
 // real hanging warm lanterns. The text identifies the real scenic venue.
 const sign=paint('cottage-front-sign',1024,290,(c,W,H)=>{c.clearRect(0,0,W,H);c.beginPath();c.moveTo(32,75);c.bezierCurveTo(80,36,178,42,235,30);c.bezierCurveTo(355,-8,421,23,512,14);c.bezierCurveTo(604,23,668,-8,789,30);c.bezierCurveTo(846,42,943,36,992,75);c.lineTo(992,251);c.quadraticCurveTo(512,285,32,251);c.closePath();c.fillStyle='#d9ad78';c.fill();c.strokeStyle='#8e4c37';c.lineWidth=15;c.stroke();c.strokeStyle='#f7dfac';c.lineWidth=4;c.stroke();
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#7c4137';c.font='italic bold 72px Georgia';c.fillText('La Chaumière',W/2,97,W*.85);c.fillStyle='#315670';c.font='bold 72px Georgia';c.fillText('des Sept Nains',W/2,171,W*.86);c.fillStyle='#815239';c.font='bold 28px Georgia';c.fillText('JOUETS ET VÊTEMENTS',W/2,238,W*.70);
 });sign.diffuseTexture.hasAlpha=true;sign.useAlphaFromDiffuseTexture=true;sign.emissiveColor.set(.17,.10,.045);
 plane('cottage-carved-shop-marquee',wx,3.66,front-.325,ww*.97,1.07,0,sign);
 for(const X of [wx-ww*.31,wx+ww*.31]){rod('iron',[X,4.05,front-.10],[X,3.96,front-.61],.032);box('iron',X,3.95,front-.65,.25,.10,.24);box('glow',X,3.79,front-.65,.17,.24,.17);cylinder('iron',X,4.06,front-.65,.15,.16,8,.16);}
 // West side, visible on entering the courtyard, gets matching stone
 // quoin blocks, actual arched warm window, carved timber and foliage sill.
 for(const [zz,Y] of [[z-1.1,1.75],[z+.92,1.75]]){box('walnut',west-.038,Y,zz,.10,1.56,1.22);box('window',west-.101,Y,zz,.06,1.28,.91);for(const vv of [-.31,0,.31])box('blueFrame',west-.15,Y,zz+vv,.07,1.35,.046);box('blueFrame',west-.15,Y,zz,.07,.065,1.15);box('cream',west-.16,Y-.73,zz,.22,.13,1.38);}
 // Chimney breaks the tiled ridge. Lightly worn brick mantle and cap.
 box('stone',west+1.03,6.19,z+.22,.65,2.34,.70);box('cream',west+1.03,7.33,z+.22,.84,.17,.86);box('darkstone',west+1.03,7.49,z+.22,.58,.20,.61);
 return {authored:true,reference:'real Paris clock-tower shop frontage',width:2*w,depth:2*dep};
}
