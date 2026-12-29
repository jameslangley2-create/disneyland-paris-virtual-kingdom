// Material-batched original Paris Belle Epoque interior.
import {emporiumRoom,emporiumBoxes,emporiumTables} from './layout.js?v=vmk2';
function builder(scene,root,prefix,colors){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,materials={},batches=new Map(),cache=new Map();
 for(const [key,value] of Object.entries(colors)){
  const [hex,gloss=.10,emissive=0]=Array.isArray(value)?value:[value];const m=materials[key]=new B.StandardMaterial(prefix+key,scene);
  m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(gloss,gloss,gloss);m.specularPower=42;
  if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);
 }
 const boxUnit=B.VertexData.CreateBox({size:1}),sphereUnit=B.VertexData.CreateSphere({diameter:1,segments:7});
 const vv=new V(),nn=new V(),out=new V(),zero=Q.Identity();
 function append(key,src,x,y,z,sx=1,sy=1,sz=1,q=zero){
  if(!batches.has(key))batches.set(key,{p:[],n:[],u:[],i:[]});
  const b=batches.get(key),base=b.p.length/3,m=B.Matrix.FromQuaternionToRef(q,new B.Matrix());
  for(let k=0;k<src.positions.length;k+=3){
   vv.set(src.positions[k]*sx,src.positions[k+1]*sy,src.positions[k+2]*sz);V.TransformCoordinatesToRef(vv,m,out);b.p.push(out.x+x,out.y+y,out.z+z);
   nn.set(src.normals[k]/sx,src.normals[k+1]/sy,src.normals[k+2]/sz);V.TransformNormalToRef(nn,m,out);out.normalize();b.n.push(out.x,out.y,out.z);
   b.u.push(src.uvs?.[k/3*2]??0,src.uvs?.[k/3*2+1]??0);
  }for(const i of src.indices)b.i.push(base+i);
 }
 function cylinderSrc(n,top){const k=n+'/'+top;if(!cache.has(k))cache.set(k,B.VertexData.CreateCylinder({diameterTop:top,diameterBottom:1,height:1,tessellation:n}));return cache.get(k);}
 function box(key,x,y,z,w,h,d,yaw=0){append(key,boxUnit,x,y,z,w,h,d,yaw?Q.RotationAxis(B.Axis.Y,yaw):zero);}
 function cylinder(key,x,y,z,r,h,n=14,top=1){append(key,cylinderSrc(n,top),x,y,z,2*r,h,2*r);}
 function sphere(key,x,y,z,r,sy=1){append(key,sphereUnit,x,y,z,2*r,2*r*sy,2*r);}
 function rod(key,a,b,r,n=6){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),mid=A.add(D.scale(.5));append(key,cylinderSrc(n,1),mid.x,mid.y,mid.z,2*r,D.length(),2*r,Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()));}
 function arch(key,x,y,z,w,h,r=.07,yaw=0,n=24){
  // Rectangular lower legs plus a softly arched crown; y = shoulder/spring.
  const p=t=>[x+Math.cos(yaw)*w*Math.cos(t),y+h*Math.sin(t),z-Math.sin(yaw)*w*Math.cos(t)];
  for(let i=0;i<n;i++)rod(key,p(i*Math.PI/n),p((i+1)*Math.PI/n),r,7);
 }
 function ring(key,x,y,z,r,width=.055,n=32){for(let i=0;i<n;i++){const p=t=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];rod(key,p(i*2*Math.PI/n),p((i+1)*2*Math.PI/n),width,6);}}
 function paint(name,w,h,draw){
  const tex=new B.DynamicTexture(prefix+name,{width:w,height:h},scene,true),c=tex.getContext();draw(c,w,h);tex.update();tex.anisotropicFilteringLevel=4;
  const m=new B.StandardMaterial(prefix+name+'-mat',scene);m.diffuseTexture=tex;m.specularColor.set(.05,.05,.05);m.backFaceCulling=false;return m;
 }
 function plane(name,x,y,z,w,h,yaw,m){const p=B.MeshBuilder.CreatePlane(prefix+name,{width:w,height:h},scene);p.position.set(x,y,z);p.rotation.y=yaw;p.material=m;p.parent=root;p.isPickable=false;return p;}
 function floor(name,x,z,w,d,m,y=.02){const p=B.MeshBuilder.CreateGround(prefix+name,{width:w,height:d},scene);p.position.set(x,y,z);p.material=m;p.parent=root;p.isPickable=false;return p;}
 function finish(){
  for(const [key,b] of batches){const mesh=new B.Mesh(prefix+key+'-batch',scene),data=new B.VertexData();data.positions=b.p;data.normals=b.n;data.uvs=b.u;data.indices=b.i;data.applyToMesh(mesh);
   mesh.material=materials[key];mesh.parent=root;mesh.isPickable=false;
  }
  return batches.size;
 }
 function surface(key,nu,nv,point){
  const p=[],n=[],u=[],i=[];for(let j=0;j<=nv;j++)for(let k=0;k<=nu;k++){p.push(...point(k/nu,j/nv));u.push(k/nu,j/nv);}
  for(let j=0;j<nv;j++)for(let k=0;k<nu;k++){let a=j*(nu+1)+k,b=a+nu+1;i.push(a,b,a+1,a+1,b,b+1);}
  B.VertexData.ComputeNormals(p,i,n);append(key,{positions:p,normals:n,uvs:u,indices:i},0,0,0);
 }
 return {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface,finish};
}
// A handcrafted theatrical fortune shop, recalling the isometric VMK room's
// distinctive red curtains, reversed shop windows, astrological rug and curios.
export function buildEmporiumRoom(scene){
 const B=BABYLON,root=new B.TransformNode('emporium-room',scene);root.position.set(emporiumRoom.x,0,emporiumRoom.z);
 const d=builder(scene,root,'emporium-',{
  wood:'#53301f',walnut:'#301c1a',cherry:'#74402b',carve:'#9b6340',gold:['#ba883d',.45,.08],brass:['#d5ad58',.5,.12],bronze:'#815333',velvet:['#63152a',.015],red:['#8a2541',.025],fold:['#421523',.015],
  plaster:'#866c59',ceiling:'#302337',blue:['#245caa',.22,.22],cyan:['#4ea5e7',.3,.4],glass:['#88b8dd',.22,.32],navy:'#163444',cream:'#d8bd86',ivory:'#efe0b2',black:'#1b1b23',
  green:'#35524c',teal:'#2b777a',rose:'#af3f54',purple:'#69417f',rust:'#963b26',pearl:['#ffeaba',.22,.85],amber:['#e8a344',.1,.72],greenGlow:['#a0c15e',.08,.78]
 });
 const {box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface}=d,{halfW:X,halfD:Z,height:H}=emporiumRoom;
 const PI=Math.PI;
 // Subtle wood grain in the walnut relief; all textures are authored locally.
 const grain=paint('walnut-grain',256,256,(c,w,h)=>{c.fillStyle='#bd9a7c';c.fillRect(0,0,w,h);for(let i=0;i<135;i++){const x=(i*37)%w;c.strokeStyle=i%3===0?'#7d594540':'#e2c39b34';c.lineWidth=i%4===0?1.4:.55;c.beginPath();c.moveTo(x,-4);c.bezierCurveTo(x+7,62,x-6,151,x+3,h+4);c.stroke();}});
 for(const k of ['wood','walnut','cherry','carve'])d.materials[k].diffuseTexture=grain.diffuseTexture;
 // Tiled mosaic with Greek-key edging, hand-drawn small warm tesserae.
 const mosaic=paint('antique-mosaic',1024,1024,(c,w,h)=>{
  c.fillStyle='#b99369';c.fillRect(0,0,w,h);let seed=91;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  for(let j=0;j<56;j++)for(let i=0;i<60;i++){const a=i*w/60,b=j*h/56,sw=w/60,sh=h/56,k=rand();c.fillStyle=k<.25?'#bb8e64':k<.55?'#cfaa7e':'#dfbc90';c.fillRect(a+.55,b+.55,sw-1.1,sh-1.1);if(i%8===4&&j%8===4){c.fillStyle='#772b3d';c.fillRect(a,b,sw,sh);c.fillRect(a-sw,b-sh,sw,sh);c.fillRect(a+sw,b-sh,sw,sh);c.fillRect(a-sw,b+sh,sw,sh);c.fillRect(a+sw,b+sh,sw,sh);}}
  for(const p of [30,44,84,98]){c.strokeStyle=p===30||p===98?'#6f2a36':'#f0d49a';c.lineWidth=p===30||p===98?11:5;c.strokeRect(p,p,w-p*2,h-p*2);}
  c.fillStyle='#84354a';c.fillRect(50,50,w-100,30);c.fillRect(50,h-80,w-100,30);c.fillRect(50,80,30,h-160);c.fillRect(w-80,80,30,h-160);
  c.strokeStyle='#e2bb76';c.lineWidth=3;
  for(let n=0;n<22;n++){const a=84+n*39;for(const y of [55,h-74]){c.beginPath();c.moveTo(a,y+20);c.lineTo(a,y);c.lineTo(a+30,y);c.lineTo(a+30,y+15);c.lineTo(a+12,y+15);c.lineTo(a+12,y+6);c.lineTo(a+23,y+6);c.stroke();}for(const x of [55,w-74]){c.beginPath();c.moveTo(x+20,a);c.lineTo(x,a);c.lineTo(x,a+30);c.lineTo(x+15,a+30);c.lineTo(x+15,a+12);c.lineTo(x+6,a+12);c.lineTo(x+6,a+23);c.stroke();}}
 });floor('ornate-mosaic',0,0,2*X,2*Z,mosaic,.025);
 const rug=paint('astrological-carpet',1024,1024,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.translate(w/2,h/2);const disk=(r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(0,0,r,0,PI*2);c.fill();};disk(502,'#301e32');disk(489,'#963d4b');disk(467,'#e1b875');disk(453,'#762a40');disk(425,'#d9b069');disk(414,'#0f346d');disk(391,'#143d82');disk(278,'#265b9c');disk(198,'#123e78');disk(94,'#1f4d8d');
  function circle(r,col,width){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke();}
  for(const r of [478,442,410,367,285,269,205,96,84])circle(r,'#c29d58',r===410?5:2.5);
  for(let i=0;i<44;i++){c.save();c.rotate(i*PI/22);c.strokeStyle='#ecc780';c.lineWidth=4;c.beginPath();c.moveTo(-25,-450);c.lineTo(-25,-469);c.lineTo(23,-469);c.lineTo(23,-441);c.lineTo(-11,-441);c.lineTo(-11,-458);c.lineTo(12,-458);c.stroke();c.restore();}
  for(let i=0;i<12;i++){c.save();c.rotate(i*PI/6);c.strokeStyle='#cba762';c.lineWidth=2;c.beginPath();c.moveTo(0,-205);c.lineTo(0,-366);c.stroke();c.rotate(PI/12);c.fillStyle='#ecd28f';c.font='36px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'][i],0,-317);c.font='17px Georgia';c.fillText(String(i+1).padStart(2,'0'),0,-248);c.restore();}
  for(let i=0;i<180;i++){const a=i*2.399963,r=105+((i*137)%295),x=r*Math.cos(a),y=r*Math.sin(a);c.fillStyle=i%5===0?'#dce4ff':'#8cb9e5';c.beginPath();c.arc(x,y,i%7===0?3:1.3,0,PI*2);c.fill();}
  for(let i=0;i<8;i++){c.save();c.rotate(i*PI/4);c.fillStyle=i%2?'#c79b51':'#efd48b';c.beginPath();c.moveTo(0,-195);c.lineTo(18,-44);c.lineTo(0,-17);c.lineTo(-18,-44);c.closePath();c.fill();c.restore();}
  circle(68,'#f4ce77',5);disk(48,'#cda45d');c.fillStyle='#eac986';c.font='bold 34px Georgia';c.textAlign='center';c.fillText('✦',0,12);
 });rug.diffuseTexture.hasAlpha=true;rug.diffuseTexture.getAlphaFromRGB=false;rug.useAlphaFromDiffuseTexture=true;rug.emissiveColor=B.Color3.FromHexString('#162246');floor('star-chart-rug',0,-.75,7.7,7.7,rug,.052);
 // Full-height walnut theatre panelling. Carved pilasters frame windows and velvet bays.
 for(const side of [-1,1]){
  box('walnut',side*X,H/2,0,.28,H,2*Z);box('walnut',0,H/2,side*Z,2*X,H,.28);
  for(const y of [.15,.86,1.09,6.85,7.15]){box('cherry',side*(X-.18),y,0,.21,.14,2*Z);box('cherry',0,y,side*(Z-.18),2*X,.14,.21);}
  for(const z of [-6,-2,2,6]){box('wood',side*(X-.25),3.9,z,.34,6.8,.29);box('carve',side*(X-.43),6.67,z,.25,.42,.52);box('carve',side*(X-.43),.42,z,.25,.39,.43);}
 }
 box('ceiling',0,H+.12,0,2*X,.20,2*Z);for(const x of [-7.8,-3.9,0,3.9,7.8])box('wood',x,H-.14,0,.22,.3,2*Z);
 // Scene painting visible through the shop's arched display windows. Original miniature exterior.
 const windowMat=paint('twilight-main-street-window',768,768,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#24518f');g.addColorStop(.6,'#70a9d6');g.addColorStop(1,'#2c508b');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){const x=i*123-20,top=90+(i*71)%160;c.fillStyle=['#6783a4','#54789b','#88aec6'][i%3];c.fillRect(x,top,116,535-top);c.fillStyle='#2b4a75';c.beginPath();c.moveTo(x-10,top);c.lineTo(x+58,top-80);c.lineTo(x+125,top);c.closePath();c.fill();for(let j=0;j<4;j++){c.fillStyle='#c4d4d6';for(let k=0;k<2;k++)c.fillRect(x+18+k*58,top+36+j*76,23,38);}}
  c.fillStyle='#3b649e';c.fillRect(0,510,w,258);c.strokeStyle='#6e91bd';c.lineWidth=3;for(let j=0;j<9;j++){c.beginPath();c.moveTo(0,510+j*j*3.8);c.lineTo(w,510+j*j*3.8);c.stroke();}for(let j=-7;j<=7;j++){c.beginPath();c.moveTo(w/2+j*34,510);c.lineTo(w/2+j*175,768);c.stroke();}
  for(let i=0;i<5;i++){let x=40+i*175;c.fillStyle='#274269';c.fillRect(x,435,7,108);c.fillStyle='#ecd999';c.fillRect(x-9,420,25,23);}
  c.save();c.translate(w,0);c.scale(-1,1);c.font='bold 65px Georgia';c.fillStyle='#122a4d';c.textAlign='center';c.fillText('EMPORIUM',w/2,575,w-70);c.strokeStyle='#cbd6d4';c.lineWidth=1;c.strokeText('EMPORIUM',w/2,575,w-70);c.restore();
  c.strokeStyle='#a3d3ed75';c.lineWidth=15;c.beginPath();c.moveTo(120,10);c.lineTo(6,265);c.moveTo(410,0);c.lineTo(120,625);c.stroke();
 });windowMat.emissiveColor=B.Color3.FromHexString('#416cb0');windowMat.diffuseColor=B.Color3.FromHexString('#b6ceff');
 // Gold-framed rectangular window with arch drapes around its edge. Curtains use real folds.
 function curtain(x,z,angle,width,height,tied=false){
  const C=Math.cos(angle),S=Math.sin(angle),P=(u,y,v)=>[x+u*C+v*S,y,z-u*S+v*C];
  // Real, continuous draped fabric, softly rippled in both dimensions.
  // Each curtain is merged in the shared velvet batch (no individual draw calls).
  surface('velvet',48,14,(u,v)=>{
   const fold=Math.sin(u*2*PI*7), pinch=tied?1-.36*Math.exp(-Math.pow((v-.39)*5,2)):1;
   const widthAt=width*pinch, xx=(u-.5)*widthAt, yy=.22+(height-.22)*v;
   const depth=.08+(.08+.045*(1-pinch))*fold+.025*Math.sin(v*PI*3+u*PI);
   return P(xx,yy,depth);
  });
  d.materials.velvet.backFaceCulling=false;d.materials.velvet.twoSidedLighting=true;
  if(tied){const p1=P(-width/2,height*.39,.14),p2=P(width/2,height*.39,.14);rod('gold',p1,p2,.036);sphere('brass',...P(0,height*.39-.2,.17),.07,1.45);}
 }
 function window(x,z,yaw,w=4.8){
  const C=Math.cos(yaw),S=Math.sin(yaw),P=(u,y,v)=>[x+u*C+v*S,y,z-u*S+v*C];
  box('cherry',...P(0,3.6,0),w+.36,5.78,.17,yaw);
  plane('mirrored-letter-window',...P(0,3.66,.12),w,5.36,yaw+PI,windowMat);
  for(const u of [-w/2,0,w/2])box('carve',...P(u,3.68,.23),.11,5.45,.15,yaw);
  for(const y of [1.0,2.66,4.59,6.36])box('carve',...P(0,y,.25),w+.12,.115,.15,yaw);
  arch('gold',...P(0,5.49,.33),w*.5,.9,.042,yaw,26);
  curtain(...P(-w/2+.38,0,.36).filter((_,i)=>i!==1),yaw,1.2,6.82,true);curtain(...P(w/2-.38,0,.36).filter((_,i)=>i!==1),yaw,1.2,6.82,true);
  surface('red',64,12,(u,v)=>{
   const xx=(u-.5)*w, scallop=.27*Math.abs(Math.sin(u*PI*4));
   const yy=6.78-v*(.27+scallop),dep=.42+.12*Math.sin(u*PI*12)*Math.sin(v*PI/2)+.12*v;
   return P(xx,yy,dep);
  });d.materials.red.backFaceCulling=false;d.materials.red.twoSidedLighting=true;
  for(let i=0;i<48;i++){const P0=t=>P((t-.5)*w,6.51-.27*Math.abs(Math.sin(t*PI*4)),.54+.12*Math.sin(t*PI*12));rod('gold',P0(i/48),P0((i+1)/48),.014,5);}

 }
 // Rear and eastern arched windows recall the original shop's back-right panorama.
 window(-4.55,-8.62,0,5.0);window(3.65,-8.62,0,5.25);window(9.62,-3.5,-PI/2,5.05);window(9.62,3.05,-PI/2,4.55);
 for(const z of [-6.7,-3.8,-.9,2.0,4.9,7.6])curtain(-9.55,z,PI/2,2.65,6.85,false);
 for(const x of [-6.2,-3.5,3.5,6.2])curtain(x,8.67,PI,2.55,6.85,true);
 for(const x of [-7.8,.15,7.6])curtain(x,-8.6,0,1.5,6.85,true);
 // Shop's entry vestibule, decorative sign and door, exact exit remains clear.
 const sign=(name,title,sub,bg='#42283a')=>paint(name,512,192,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle='#d8ab5a';c.lineWidth=5;c.strokeRect(7,7,w-14,h-14);c.lineWidth=1.5;c.strokeRect(17,17,w-34,h-34);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f9e0a4';c.font='bold 43px Georgia';c.fillText(title,w/2,70,w-42);c.fillStyle='#e5c895';c.font='italic 23px Georgia';c.fillText(sub,w/2,132,w-38);});
 box('cherry',0,2.26,8.65,3.7,4.5,.24);box('navy',0,2.42,8.47,3.14,3.62,.08);for(const x of [-1.55,0,1.55])box('carve',x,2.4,8.38,.12,3.74,.14);for(const x of [-.24,.24])box('brass',x,1.48,8.27,.055,.30,.12);
 plane('exit',0,5.17,8.38,3.6,1.1,0,sign('exit-sign','MAIN STREET','Return to the park'));
 const shopSign=sign('shop-sign','SHOP OF FORTUNES','Curiosities · Clothing · Souvenirs','#243653');plane('shop-sign',-5.1,5.70,-7.95,5.4,1.32,PI,shopSign);
 // Cabinet immediately recognizable from the classic fortune shop's central silhouette.
 const cz=-.75, cw=1.0, cd=.83;
 box('walnut',0,.14,cz,1.96,.26,1.62);box('cherry',0,.66,cz,1.86,1.02,1.52);box('wood',0,1.24,cz,1.98,.13,1.66);
 for(const s of [-1,1]){
  box('carve',s*.82,.72,cz+.787,.16,.89,.08);box('gold',s*.82,.72,cz+.837,.025,.71,.025);
 }
 // The posts dominate but side glazing uses very faint tint for readable silhouette.
 for(const x of [-.88,.88])for(const z of [cz-.74,cz+.74]){
  box('walnut',x,2.3,z,.12,2.18,.12);box('brass',x,2.30,z,.035,2.13,.155);
  cylinder('gold',x,3.36,z,.12,.14,10);cylinder('gold',x,1.38,z,.106,.14,10);
 }
 box('walnut',0,2.30,cz-.78,1.77,2.06,.12);box('purple',0,2.30,cz-.67,1.56,1.94,.08);
 surface('velvet',44,8,(u,v)=>[(u-.5)*1.56,1.36+v*1.90,cz-.61+.042*Math.sin(u*PI*16)]);
 box('cherry',0,3.38,cz,2.03,.19,1.74);box('gold',0,3.49,cz,2.12,.055,1.82);
 box('walnut',0,3.61,cz,1.92,.18,1.62);box('cherry',0,3.76,cz,1.72,.14,1.39);
 for(const s of [-1,1]){rod('gold',[s*.94,3.52,cz+.82],[s*.66,3.85,cz+.82],.04);sphere('brass',s*.85,3.67,cz+.64,.095,1.4);}
 arch('brass',0,3.57,cz+.84,.68,.34,.044,0,24);sphere('gold',0,3.91,cz+.84,.11);
 box('carve',0,.67,cz+.825,1.32,.77,.07);box('gold',0,.67,cz+.871,1.19,.65,.02);box('walnut',0,.67,cz+.891,1.10,.56,.027);
 const esSign=sign('esmeralda-plaque','ESMERALDA','FORTUNES','#4c2835');plane('fortune-nameplate',0,.68,cz+.910,1.08,.54,PI,esSign);
 const glassMat=new B.StandardMaterial('emporium-fortune-cabinet-glass',scene);glassMat.diffuseColor=B.Color3.FromHexString('#9ed3ee');glassMat.specularColor=B.Color3.FromHexString('#d5f0ff');glassMat.alpha=.13;glassMat.backFaceCulling=false;glassMat.specularPower=90;
 for(const s of [-1,1]){plane('cabinet-glass-side',s*.89,2.31,cz,1.43,1.91,s*PI/2,glassMat);rod('gold',[s*.89,1.37,cz-.75],[s*.89,1.37,cz+.75],.035);}
 // Front glass occupies no face area: a delicate upper/edge frame, no opaque barrier.
 rod('brass',[-.89,3.28,cz+.74],[.89,3.28,cz+.74],.04);
 cylinder('bronze',-.67,1.40,cz+.53,.16,.10,16);cylinder('gold',-.67,1.49,cz+.53,.13,.095,16);
 const orb=B.MeshBuilder.CreateSphere('esmeralda-crystal-ball',{diameter:.30,segments:16},scene);orb.parent=root;orb.position.set(-.67,1.68,cz+.53);orb.material=new B.StandardMaterial('esmeralda-crystal-glow',scene);orb.material.diffuseColor=B.Color3.FromHexString('#85c3e9');orb.material.emissiveColor=B.Color3.FromHexString('#4a8bc0');orb.material.specularPower=96;orb.isPickable=false;
 const orbit=[];for(let i=0;i<5;i++){const o=B.MeshBuilder.CreateSphere('esmeralda-fortune-spark',{diameter:.048,segments:6},scene);o.parent=root;o.material=d.materials.pearl;o.isPickable=false;orbit.push(o);}
 // Standalone floating oversized art cards, entirely original celestial illustrations.
 function cardArt(kind){return paint('oracular-'+kind,256,384,(c,w,h)=>{
  const bg=['#dfbc79','#b0bbc1','#bf9279','#a6bca3','#b7a8bb'][kind%5];c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.strokeStyle='#583c38';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.lineWidth=2;c.strokeRect(17,17,w-34,h-34);
  const name=['THE SUN','THE MOON','THE TOWER','THE WORLD','THE STAR'][kind%5];c.fillStyle='#5b4245';c.font='bold 15px Georgia';c.textAlign='center';c.fillText(['XIX','XVIII','XVI','XXI','XVII'][kind%5],128,42);
  c.fillStyle=['#7d5573','#3e5678','#914d47','#47735e','#565482'][kind%5];c.fillRect(25,57,206,266);
  for(let i=0;i<30;i++){let x=39+(i*73)%177,y=68+(i*131)%225;c.fillStyle='#e4cc8f';c.beginPath();c.arc(x,y,1.5+(i%3),0,2*PI);c.fill();}
  if(kind===0||kind===1||kind===4){
   c.save();c.translate(128,158);if(kind===4){c.fillStyle='#e9ce83';c.beginPath();for(let j=0;j<16;j++){const a=j*PI/8-PI/2,r=j%2?26:74;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();}
   else{if(kind===0){for(let i=0;i<18;i++){c.rotate(PI/9);c.fillStyle='#dba953';c.beginPath();c.moveTo(-8,50);c.lineTo(0,80);c.lineTo(8,50);c.fill();}}c.fillStyle='#e5c779';c.beginPath();c.arc(0,0,50,0,PI*2);c.fill();if(kind===1){c.fillStyle='#3e5678';c.beginPath();c.arc(22,-15,46,0,PI*2);c.fill();}else{c.strokeStyle='#654c3d';c.lineWidth=3;c.beginPath();c.arc(0,9,17,.2,PI-.2);c.stroke();for(const x of [-17,17]){c.fillStyle='#654c3d';c.beginPath();c.arc(x,-9,4,0,PI*2);c.fill();}}}c.restore();
  }else if(kind===2){c.fillStyle='#c2af8d';c.fillRect(95,155,64,135);c.fillRect(75,135,104,20);for(const x of [75,105,135,165])c.fillRect(x,118,14,23);c.fillStyle='#4d3444';c.fillRect(117,238,22,52);c.fillRect(120,174,15,25);c.strokeStyle='#f3db89';c.lineWidth=8;c.beginPath();c.moveTo(179,62);c.lineTo(134,112);c.lineTo(164,116);c.lineTo(129,164);c.stroke();}
  else{c.strokeStyle='#cbad65';c.lineWidth=9;c.beginPath();c.ellipse(128,182,78,112,0,0,PI*2);c.stroke();c.fillStyle='#dcb77e';c.beginPath();c.arc(128,126,19,0,2*PI);c.fill();c.fillStyle='#ae697d';c.beginPath();c.moveTo(128,145);c.quadraticCurveTo(91,190,93,250);c.lineTo(160,250);c.quadraticCurveTo(148,177,128,145);c.fill();}
  c.fillStyle='#a78c68';c.beginPath();c.moveTo(25,306);c.quadraticCurveTo(86,253,128,288);c.quadraticCurveTo(178,247,231,305);c.lineTo(231,323);c.lineTo(25,323);c.fill();
  c.fillStyle='#493637';c.font='bold 22px Georgia';c.fillText(name,128,353,220);
 });}
 const cards=[];for(const [i,x,y,z,roll] of [[0,-6.5,5.02,-5.9,-.29],[1,-3.2,5.65,-5.6,.22],[2,4.55,5.68,-4.7,-.18],[3,7.2,5.2,-.9,.27],[4,-7.5,4.7,1.4,-.21]]){
  const m=cardArt(i);m.emissiveColor=B.Color3.FromHexString('#251c25');const p=plane('floating-card-'+i,x,y,z,1.29,1.94,PI+(i%2?.25:-.28),m);p.rotation.z=roll;cards.push({p,y,roll});
 }
 // Margot's small, richly carved walnut counter and a handful of curated products.
 const mx=-4.9,mz=-3.55;box('walnut',mx,.63,mz,4.39,1.20,1.28);box('cherry',mx,1.28,mz,4.4,.14,1.3);
 for(let i=0;i<3;i++){const x=mx-1.39+i*1.39;box('carve',x,.62,mz+.65,1.22,.87,.075);box('gold',x,.62,mz+.69,1.04,.69,.02);box('wood',x,.62,mz+.71,.97,.62,.04);sphere('brass',x,.62,mz+.75,.075,1.2);}
 box('bronze',mx-.90,1.52,mz,.70,.31,.51);box('green',mx-.90,1.73,mz,.43,.16,.32);
 for(let i=0;i<4;i++){const x=mx+.45+i*.36;box(['red','teal','purple','blue'][i],x,1.46,mz,.27,.19,.34);box('gold',x,1.565,mz,.16,.022,.18);}
 box('walnut',-5.3,.82,-7.2,4.6,1.6,1.42);box('cherry',-5.3,1.68,-7.2,4.65,.13,1.45);for(const x of [-6.8,-5.25,-3.8]){box('carve',x,.82,-6.48,1.35,1.16,.08);box('blue',x,.82,-6.42,1.13,.91,.04);for(const q of [-.35,0,.35])sphere('gold',x+q,.82,-6.37,.058);}
 // Crystal bottles, antique folios and small illuminated candles.
 for(let i=0;i<6;i++){const x=-7.0+i*.59,y=1.82+i%2*.06;cylinder(i%2?'greenGlow':'ivory',x,y+.19,-7.05,.062,.37,12);sphere('amber',x,y+.43,-7.05,.049,1.4);cylinder('brass',x,1.78,-7.05,.14,.08,12);}
 // Tall pin cabinet amid mysterious wares.
 const px=6.25,pz=-.1;box('walnut',px,1.52,pz,1.68,3.04,1.95);box('cherry',px,3.06,pz,1.73,.18,2);box('carve',px,1.55,pz+1.0,1.53,2.51,.09);box('navy',px,1.55,pz+1.06,1.36,2.31,.04);
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){const x=px-.43+i*.43,y=.75+j*.55; sphere('gold',x,y,pz+1.10,.119,1.05);sphere(['cyan','rose','purple','greenGlow'][(i+j)%4],x,y,pz+1.19,.084);}
 // Modest clothing rail, styled as a single shop curiosity rather than a uniform retail grid.
 box('wood',-8,.12,-.1,1.33,.20,3.28);for(const z of [-1.57,1.37])rod('gold',[-8,.20,z],[-8,2.64,z],.055);
 rod('brass',[-8,2.63,-1.58],[-8,2.63,1.38],.048);for(let i=0;i<7;i++){const z=-1.35+i*.40,k=['rose','green','purple','teal','blue','rust','cream'][i];rod('gold',[-8,2.4,z],[-8,2.62,z],.022);box(k,-8,1.83,z,.73,1.17,.27);box(k,-8,2.09,z,1.04,.33,.31);box('cream',-8,2.43,z,.26,.075,.10);}
 // Decorative travel props. All sit inside shared layout footprints, and distinct hitboxes
 // permit future Coming Soon interactions without pretending that the rides are open.
 function portal(id,x,z,w,h,depth){const hit=B.MeshBuilder.CreateBox('emporium-portal-'+id,{width:w,height:h,depth},scene);hit.position.set(x,h/2,z);hit.parent=root;hit.visibility=0;hit.isVisible=true;hit.isPickable=true;hit.metadata={emporiumPortal:id};}
 function lathe(key,name,x,z,profile,tess=36){
  const shape=profile.map(([r,y])=>new B.Vector3(r,y,0));const mesh=B.MeshBuilder.CreateLathe('emporium-'+name,{shape,tessellation:tess,sideOrientation:B.Mesh.DOUBLESIDE},scene);mesh.position.set(x,0,z);mesh.parent=root;mesh.material=d.materials[key];mesh.isPickable=false;return mesh;
 }
 // Oversized deep-blue teacup with lip, dish and swept handle.
 let x=3.9,z=-6.7;lathe('navy','cup-saucer',x,z,[[0,.09],[.82,.09],[1.04,.16],[1.05,.21],[.82,.24],[0,.24]]);
 lathe('blue','cup-shell',x,z,[[.44,.24],[.62,.31],[.76,.55],[.88,.95],[.96,1.24],[.96,1.33],[.88,1.33],[.80,1.03],[.65,.52],[.43,.37],[.22,.37]]);
 ring('cyan',x,1.33,z,.94,.047,32);ring('gold',x,.49,z,.64,.034,28);
 for(let i=0;i<24;i++){const a=i*2*PI/24,b=(i+1)*2*PI/24;const P=t=>[x+.95+.39*Math.sin(t),.88+.38*Math.cos(t),z];rod('blue',P(a),P(b),.10,8);}
 portal('teacup',x,z,2.9,1.6,2.05);
 // Rocket: red retro body and chrome nose, rocket gantry and brass warning lamp.
 x=7.8;z=-3.7;cylinder('walnut',x,.10,z,.88,.18,24);cylinder('bronze',x,.26,z,.68,.20,24);lathe('rust','rocket-fuselage',x,z,[[.39,.36],[.47,.62],[.49,1.28],[.46,2.23],[.40,2.65],[.13,3.12],[0,3.28]],24);
 for(const y of [.52,1.42,2.4])ring('brass',x,y,z,y>2?.42:.49,.034,24);
 sphere('glass',x,1.97,z+.43,.25,1.03);ring('gold',x,2.72,z,.36,.035,24);
 for(let i=0;i<3;i++){const a=i*2*PI/3;const rx=Math.cos(a),rz=Math.sin(a);rod('bronze',[x+rx*.42,1.08,z+rz*.42],[x+rx*.76,.36,z+rz*.76],.11,8);rod('gold',[x+rx*.72,.40,z+rz*.72],[x+rx*.70,2.55,z+rz*.70],.032,7);}
 portal('rocket',x,z,1.80,3.35,2.24);
 // Mine locomotive with red boiler, dark green cab, spoked wheels and short platform.
 x=7.1;z=2.9;box('walnut',x,.09,z,2.78,.16,2.70);for(const s of [-1,1])box('bronze',x+s*.64,.21,z,.065,.11,2.45);
 box('black',x,.46,z,1.77,.47,2.08);box('rust',x,.69,z-.15,1.30,.32,1.88);
 // boiler is a horizontal lathe approximation via sphere and rods.
 rod('rust',[x,1.02,z-.47],[x,1.02,z+.86],.49,20);rod('black',[x,1.02,z+.86],[x,1.02,z+.93],.47,20);sphere('amber',x,1.14,z+.99,.14);
 cylinder('black',x,1.68,z+.56,.20,.43,14);cylinder('bronze',x,1.91,z+.56,.27,.10,16);
 box('green',x,1.43,z-.65,1.22,1.26,.72);box('navy',x,2.12,z-.65,1.46,.18,.88);box('glass',x,1.63,z-.255,.82,.52,.035);
 for(const s of [-1,1])for(const q of [-.70,.05,.72]){const xx=x+s*.91;rod('rust',[xx-.08,.43,z+q],[xx+.08,.43,z+q],.32,18);rod('gold',[xx-.09,.43,z+q],[xx+.09,.43,z+q],.10,12);}
 portal('train',x,z,2.79,2.25,2.72);
 // Miniature Victorian riverboat, canopy and scalloped trim.
 x=-6.9;z=3.1;box('walnut',x,.11,z,3.55,.20,2.9);lathe('navy','boat-hull',x,z,[[0,.26],[.62,.26],[1.07,.55],[1.14,.79],[0,.79]],28).scaling.set(1.52,1,1.02);
 box('cream',x,.84,z,2.72,.13,1.66);box('wood',x,1.02,z,1.28,.18,.74);
 for(const dx of [-1.10,1.10])for(const dz of [-.59,.59])rod('bronze',[x+dx,.92,z+dz],[x+dx,2.05,z+dz],.047);
 for(let i=0;i<7;i++){const xx=x-1.14+i*.38;box(i%2?'ivory':'rose',xx,2.10,z,.38,.15,1.55);sphere(i%2?'ivory':'rose',xx,2.02,z+.77,.16,.55);}
 cylinder('bronze',x+.78,1.55,z,.13,.56,12);cylinder('gold',x+.78,1.86,z,.17,.08,12);
 portal('boat',x,z,3.55,2.24,2.89);
 // Three softly luminous blue crystal spheres and a single antique fortune pedestal.
 x=3.75;z=5.6;cylinder('walnut',x,.10,z,.57,.18,20);cylinder('cherry',x,.52,z,.29,.70,16);cylinder('bronze',x,.93,z,.57,.18,18);sphere('blue',x,1.37,z,.42);sphere('cyan',x-.12,1.52,z+.22,.095,.65);ring('gold',x,1.03,z,.44,.035,22);
 // Hanging brass lanterns and practical glow pools, scoped to this interior only.
 for(const [x,z,y] of [[-5,-3,5.1],[5,-4.7,5.1],[-5,4,5.2],[5,4,5.2]]){rod('bronze',[x,H-.18,z],[x,y+.28,z],.032);cylinder('gold',x,y+.17,z,.30,.14,12);sphere('pearl',x,y-.04,z,.22,1.20);cylinder('bronze',x,y-.34,z,.24,.10,12);for(let i=0;i<4;i++){const a=i*PI/2;rod('bronze',[x+.23*Math.cos(a),y+.13,z+.23*Math.sin(a)],[x+.19*Math.cos(a),y-.34,z+.19*Math.sin(a)],.022);}}
 const nb=d.finish();const meshes=root.getChildMeshes().filter(m=>m.isVisible&&m.visibility!==0);
 const scoped=(name,x,y,z,hex,intensity,range)=>{const l=new B.PointLight('emporium-'+name,new B.Vector3(emporiumRoom.x+x,y,z),scene);l.diffuse=B.Color3.FromHexString(hex);l.specular=l.diffuse.scale(.45);l.intensity=intensity;l.range=range;l.includedOnlyMeshes=meshes;l.parent=root;l.position.set(x,y,z);return l;};
 scoped('warm-cabinet',0,3.2,.9,'#ffd5b1',1.45,8.5);scoped('blue-window',4.8,4.1,-5.6,'#7bb2ff',2.1,14);scoped('candle-counter',-5.7,3.5,-3.7,'#ffc481',1.25,12);
 root.metadata={authored:true,fortuneBooth:true,vmkInspired:true,staticBatches:nb};
 let phase=0;root.update=(dt,reduceMotion=false)=>{if(!root.isEnabled())return;if(!reduceMotion)phase+=dt;orb.material.emissiveColor.set(.28+.08*Math.sin(phase*1.4),.46+.07*Math.sin(phase*1.4),.75+.1*Math.sin(phase*1.4));orbit.forEach((o,i)=>{const a=phase*.8+i*PI*2/5;o.position.set(-.67+.19*Math.cos(a),1.68+.12*Math.sin(a*2),cz+.53+.19*Math.sin(a));});cards.forEach(({p,y,roll},i)=>{p.position.y=y+(reduceMotion?0:.075*Math.sin(phase*.50+i));p.rotation.z=roll+(reduceMotion?0:.024*Math.sin(phase*.61+i));});};
 root.update(0,true);root.setEnabled(false);return root;
}
