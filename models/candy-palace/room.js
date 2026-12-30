// Original Atlantic City confectionery diorama and room. Material-batched geometry.
import {candyRoom,candyBoxes} from './layout.js';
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
function shell(c,x,y,size,color='#bb9262',turn=0){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(size/52,size/52);c.fillStyle=color;c.strokeStyle='#9f7752';c.lineWidth=1.7;
 c.beginPath();c.moveTo(0,34);for(let i=0;i<=8;i++){const a=Math.PI+i*Math.PI/8,r=i%2?43:50;c.lineTo(r*Math.cos(a),r*Math.sin(a));}c.closePath();c.fill();c.stroke();
 c.strokeStyle='#f5e4be';c.lineWidth=2;for(let i=0;i<=8;i++){const a=Math.PI+i*Math.PI/8;c.beginPath();c.moveTo(0,28);c.quadraticCurveTo(11*Math.cos(a),-1,46*Math.cos(a),46*Math.sin(a));c.stroke();}
 c.restore();
}
function label(c,w,h,main,sub='',bg='#456e71'){
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle='#e8c68a';c.lineWidth=7;c.strokeRect(9,9,w-18,h-18);c.lineWidth=2;c.strokeRect(20,20,w-40,h-40);c.textAlign='center';c.textBaseline='middle';
 c.font='bold '+Math.round(h*(sub?.32:.47))+'px Georgia';c.fillStyle='#fff2c9';c.fillText(main,w/2,h*(sub?.37:.5),w-55);
 if(sub){c.font='italic '+Math.round(h*.18)+'px Georgia';c.fillStyle='#f1dba3';c.fillText(sub,w/2,h*.73,w-45);}
}
function candyPattern(c,w,h,colors,seed=17){
 let state=seed;const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 c.fillStyle='#8f6339';c.fillRect(0,0,w,h);
 const step=19;
 for(let y=-10;y<h+12;y+=step)for(let x=-10;x<w+12;x+=step){
  const xx=x+(Math.floor(y/step)%2)*9+r()*5,yy=y+r()*5;
  c.save();c.translate(xx,yy);c.rotate(r()*2);c.fillStyle=colors[Math.floor(r()*colors.length)];c.strokeStyle='#48372955';c.lineWidth=1.4;c.beginPath();c.ellipse(0,0,9.4,8.2,0,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#fff9d777';c.beginPath();c.ellipse(-2.6,-3.2,2.6,1.5,0,0,Math.PI*2);c.fill();c.restore();
 }const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1e25294a');g.addColorStop(.15,'#fff8d744');g.addColorStop(.25,'#ffffff11');g.addColorStop(.85,'#ffffff05');g.addColorStop(1,'#25343d4a');c.fillStyle=g;c.fillRect(0,0,w,h);
}
export function buildCandyPalace(scene){
 const B=BABYLON,root=new B.TransformNode('boardwalk-candy-room',scene);root.position.set(candyRoom.x,0,candyRoom.z);
 const d=builder(scene,root,'candy-',{
   cream:'#f4e3c4',ivory:'#fff2d6',sand:'#dbc199',coral:'#bd746f',pink:'#e3a49c',darkRose:'#a84e57',teal:'#427f7b',deepTeal:'#295855',aqua:'#79b7b0',
   wood:'#975d3c',walnut:'#633b29',gold:['#d4ae61',.42],brass:['#ead092',.42],glass:['#9bd1cd',.35,.1],globe:['#fff3d0',.14,.6],
   red:'#bf4b52',yellow:'#ecc45d',blue:'#527fbe',green:'#649d71',purple:'#a677b2',orange:'#d77e45',mint:'#89beb3',white:'#fff7da',
   choc:'#6f402c',fudge:'#9f6245',cake:'#cba473',biscuit:'#ebc886',icing:'#f8ded8',paper:'#fff5d5',
   candyMix:'#ffffff',candyRed:'#ffffff',candyBlue:'#ffffff',candyGreen:'#ffffff',candyGold:'#ffffff',candyViolet:'#ffffff',balloon:'#ffffff'
 });
 const {box,cylinder,sphere,rod,arch,ring,paint,plane,floor,surface}=d,{halfW:X,halfD:Z,height:H}=candyRoom;
 const PI=Math.PI;
 // Sandy terrazzo and original shell tiles with a double sea-wave mosaic border.
 const mosaic=paint('shell-terrazzo',1024,1024,(c,w,h)=>{
  c.fillStyle='#e0c8a4';c.fillRect(0,0,w,h);let seed=23;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<13500;i++){const x=rand()*w,y=rand()*h,s=rand()*3+.3;c.fillStyle=['#b8a48655','#fff1d27a','#bf947344','#a88d7140','#f5dfb799'][i%5];c.fillRect(x,y,s,s*.55);}
  for(let z=1;z<8;z++)for(let x=1;x<8;x++){if((x+z)%2===0)shell(c,x*128,z*128,15,'#c0a57855',(x%2)*PI);}
  for(const off of [12,24,53,84]){c.strokeStyle=off===53?'#4d9691':off===24?'#306560':'#b17b72';c.lineWidth=off===53?35:4;c.strokeRect(off,off,w-off*2,h-off*2);}
  for(let s=0;s<4;s++){c.save();c.translate(w/2,h/2);c.rotate(s*PI/2);c.translate(-w/2,-h/2);
   c.strokeStyle='#f6e4c4';c.lineWidth=2.8;
   for(let i=39;i<w-40;i+=40){c.beginPath();c.moveTo(i,54);c.quadraticCurveTo(i+13,37,i+33,54);c.quadraticCurveTo(i+13,70,i,54);c.stroke();}c.restore();}
  c.beginPath();c.arc(w/2,h/2,163,0,PI*2);c.fillStyle='#e6dbc0';c.fill();c.strokeStyle='#6eaaa3';c.lineWidth=11;c.stroke();
  for(let i=0;i<12;i++){const a=i*PI/6;shell(c,w/2+123*Math.cos(a),h/2+123*Math.sin(a),18,'#c29f70',a+PI/2);}
  c.strokeStyle='#b68b67';c.lineWidth=3;c.beginPath();c.arc(w/2,h/2,98,0,2*PI);c.stroke();shell(c,w/2,h/2+8,71,'#d4ac78');
 });floor('seaside-floor',0,0,2*X,2*Z,mosaic,.025);
 // High cream and coral wall panels, fan medallions and carved pilasters.
 for(const s of [-1,1]){
  box('cream',s*X,H/2,0,.31,H,2*Z+.32);box('cream',0,H/2,s*Z,2*X,H,.31);
  box('coral',s*(X-.22),.62,0,.14,1.18,2*Z);box('coral',0,.62,s*(Z-.22),2*X,1.18,.14);
  for(const y of [.16,1.23,6.15,6.63,7.12]){const k=y>6?'gold':'teal';box(k,s*(X-.26),y,0,.21,.11,2*Z);box(k,0,y,s*(Z-.26),2*X,.11,.21);}
  for(let z=-7;z<8;z+=3.45){box('pink',s*(X-.29),3.70,z,.20,4.85,.40);box('gold',s*(X-.40),6.09,z,.25,.20,.61);box('teal',s*(X-.42),1.35,z,.29,.25,.58);}
  for(let x=-7.5;x<9;x+=3.75){box('pink',x,3.70,s*(Z-.30),.40,4.85,.22);box('gold',x,6.09,s*(Z-.41),.60,.20,.25);}
 }
 box('aqua',0,H+.12,0,2*X+.4,.24,2*Z+.4);
 // The Atlantic City mural is newly drawn for the game, not a copy of the
 // original Disney painting: antique travel-poster illustration, sea, piers,
 // period kiosks, umbrellas and original Ferris wheel / balloon silhouettes.
 const mural=paint('atlantic-city-original-mural',1536,768,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h*.6);sky.addColorStop(0,'#49a8ca');sky.addColorStop(.65,'#c2e3db');sky.addColorStop(1,'#f1d9a8');c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.fillStyle='#fff6ceaa';for(let i=0;i<13;i++){const x=(i*127+21)%w,y=129+(i*31)%100;c.beginPath();c.ellipse(x,y,32+i%3*8,15,0,0,2*PI);c.fill();c.beginPath();c.ellipse(x+21,y+8,35,14,0,0,2*PI);c.fill();}
  c.fillStyle='#419a9a';c.fillRect(0,378,w,212);c.strokeStyle='#c6e2d6';c.lineWidth=3;
  for(let row=0;row<9;row++)for(let x=0;x<w;x+=52){const y=402+row*17;c.beginPath();c.moveTo(x+(row%2)*21,y);c.quadraticCurveTo(x+21,y-5,x+43,y);c.stroke();}
  c.fillStyle='#eacb8d';c.beginPath();c.moveTo(0,540);c.bezierCurveTo(340,461,900,573,1536,486);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill();
  // A lively pier with fanciful Atlantic-front buildings.
  c.fillStyle='#a06d47';c.fillRect(75,426,565,19);
  for(let i=0;i<22;i++)c.fillRect(84+i*25,445,7,112);
  for(let i=0;i<7;i++){const x=90+i*78,y=346-(i%3)*37,bw=66;
   c.fillStyle=['#d49b77','#e8cda0','#a7c9be'][i%3];c.fillRect(x,y,bw,426-y);
   c.fillStyle=['#9d4d50','#517d83','#b28757'][i%3];c.beginPath();c.moveTo(x-8,y);c.lineTo(x+bw/2,y-42);c.lineTo(x+bw+8,y);c.closePath();c.fill();
   c.fillStyle='#5a7c89';for(let j=0;j<3;j++)c.fillRect(x+9+j*17,y+18,9,17);
   c.fillStyle='#8f5a43';c.fillRect(x+25,399,17,27);
  }
  // Ferris wheel and stylised roller coaster on distant right shore.
  c.strokeStyle='#95633e';c.lineWidth=6;const cx=1235,cy=315,r=116;
  c.beginPath();c.arc(cx,cy,r,0,2*PI);c.stroke();c.beginPath();c.moveTo(cx-65,cy+167);c.lineTo(cx,cy);c.lineTo(cx+65,cy+167);c.stroke();
  for(let i=0;i<12;i++){const a=i*PI/6,x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);c.strokeStyle='#aa764c';c.lineWidth=3;c.beginPath();c.moveTo(cx,cy);c.lineTo(x,y);c.stroke();c.fillStyle=i%2?'#c46a62':'#eac976';c.fillRect(x-13,y-3,26,18);}
  c.strokeStyle='#99694e';c.lineWidth=6;c.beginPath();c.moveTo(1030,475);c.bezierCurveTo(1120,417,1180,520,1240,454);c.bezierCurveTo(1320,363,1385,415,1455,477);c.stroke();
  c.lineWidth=3;for(let x=1045;x<1450;x+=28){c.beginPath();c.moveTo(x,465-24*Math.sin((x-1045)*.022));c.lineTo(x,530);c.stroke();}
  // Painted 1890s hot-air balloons and beach umbrellas, original stripes.
  function balloon(x,y,s,p){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=p;c.beginPath();c.ellipse(0,0,49,63,0,0,2*PI);c.fill();c.strokeStyle='#f2d68e';c.lineWidth=4;for(const u of [-.78,-.36,.36,.78]){c.beginPath();c.moveTo(0,-63);c.bezierCurveTo(55*u,-30,59*u,20,0,63);c.stroke();}c.strokeStyle='#936a42';c.lineWidth=3;c.beginPath();c.moveTo(-16,52);c.lineTo(-14,83);c.lineTo(14,83);c.lineTo(16,52);c.stroke();c.fillStyle='#8f5a3e';c.fillRect(-16,83,32,21);c.restore();}
  balloon(835,245,.92,'#bd625d');balloon(1015,160,.49,'#d8ae66');balloon(550,185,.42,'#567f9f');
  for(let i=0;i<8;i++){const x=100+i*178,y=638+(i%3)*23;c.strokeStyle='#80583e';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-72);c.stroke();c.fillStyle=['#c26566','#568d94','#e5b85d'][i%3];c.beginPath();c.arc(x,y-69,36,PI,2*PI);c.lineTo(x+36,y-69);c.closePath();c.fill();}
  // In-universe sign typography with framing, not replicated source text art.
  c.fillStyle='#f4d99e';c.strokeStyle='#8f583a';c.lineWidth=7;c.beginPath();c.roundRect(388,22,760,104,48);c.fill();c.stroke();c.font='bold 64px Georgia';c.fillStyle='#894d3c';c.textAlign='center';c.textBaseline='middle';c.fillText('ATLANTIC CITY · 1892',w/2,73,700);
  c.fillStyle='#f7dfad';c.strokeStyle='#a76c4c';c.lineWidth=5;c.beginPath();c.roundRect(573,688,390,62,26);c.fill();c.stroke();c.font='italic 35px Georgia';c.fillStyle='#7b5344';c.fillText('By the seaside',w/2,719);
 });mural.emissiveColor=B.Color3.FromHexString('#2a251d');
 // Tall dark-walnut arched cash-wrap surround and rows of incandescent bulbs.
 const title=paint('boardwalk-title',1100,180,(c,w,h)=>label(c,w,h,'BOARDWALK CANDY PALACE','Chocolate · Bonbons · Confections','#315e61'));
 box('walnut',0,3.5,-8.58,11.2,6.7,.28);box('gold',0,3.75,-8.38,10.44,4.95,.12);
 plane('seaside-mural',0,3.75,-8.29,10.20,4.70,PI,mural);
 for(const s of [-1,1]){box('wood',s*5.32,3.55,-8.30,.46,6.70,.52);box('brass',s*5.32,6.18,-8.02,.76,.34,.57);box('coral',s*5.32,.60,-8.02,.75,.39,.55);}
 arch('gold',0,5.93,-8.03,5.0,.63,.09,0,36);arch('walnut',0,6.03,-8.08,5.35,.66,.22,0,36);
 for(let i=0;i<=26;i++){const a=i*PI/26;sphere('globe',5.05*Math.cos(a),5.87+.62*Math.sin(a),-7.88,.070);}
 plane('boardwalk-name',0,6.35,-7.99,8.9,1.10,PI,title);
 // Decorative pastel candy tubes; original candy-drop textures wrap around
 // cylinders with highlights, avoids thousands of individually modelled beads.
 const candyColors=[
  ['candyMix',['#de4e55','#efbf52','#5aaa83','#5188c5','#b76baa','#e5834c','#f3d7a2']],
  ['candyRed',['#b83342','#d45361','#ea7c80','#f4aba8']],
  ['candyBlue',['#245d9d','#418dc3','#6eb8dc','#9ccee8']],
  ['candyGreen',['#3a8a6a','#6bb27b','#b6cc78','#75b6a2']],
  ['candyGold',['#c88b36','#e1ac4b','#e8c46c','#f4d890']],
  ['candyViolet',['#8b529f','#b572b4','#d69fc9','#c685aa']]];
 candyColors.forEach(([k,colors],i)=>{const m=paint(k,256,512,(c,w,h)=>candyPattern(c,w,h,colors,17+i*27));d.materials[k].diffuseTexture=m.diffuseTexture;d.materials[k].emissiveColor=B.Color3.FromHexString('#242020');});
 // Illuminated multi-colour candy columns flank the register; gilded shell caps.
 for(const s of [-1,1]){
  const x=s*6.2,z=-6.55;
  cylinder('wood',x,.18,z,.61,.36,20);cylinder('gold',x,.42,z,.57,.18,20);
  cylinder('candyMix',x,2.55,z,.48,4.14,24);
  for(const y of [.58,4.58]){cylinder('gold',x,y,z,.53,.15,20);cylinder('brass',x,y+.08,z,.58,.066,24);}
  for(let i=0;i<8;i++){const a=i*PI/4,xx=x+.40*Math.cos(a),zz=z+.40*Math.sin(a);sphere(i%2?'pink':'cream',xx,4.88,zz,.20,1.18);sphere('gold',xx,5.08,zz,.067);}
  cylinder('teal',x,5.17,z,.68,.19,20);cylinder('cream',x,5.40,z,.58,.28,20,.85);
 }
 // Long curved confectionery counter, flanking staff-only low cabinets.
 for(const b of candyBoxes.filter(b=>b.id.startsWith('counter'))){
  box('wood',b.x,.55,b.z,b.halfW*2,1.10,b.halfD*2);box('ivory',b.x,1.1,b.z,b.halfW*2+.10,.14,b.halfD*2+.10);box('walnut',b.x,.11,b.z,b.halfW*2,.19,b.halfD*2+.08);
  const n=Math.ceil(b.halfW*2/1.34);
  for(let i=0;i<n;i++){const x=b.x-b.halfW+(i+.5)*b.halfW*2/n;box('gold',x,.58,b.z+b.halfD+.024,.95,.71,.037);box('coral',x,.58,b.z+b.halfD+.045,.86,.62,.037);}
 }
 // Two clean transparent pastry showcases with real cookies, cake pops and fudge.
 function displayCase(x,z){
  const width=3.65,depth=.99;box('walnut',x,1.22,z,width,.13,depth);
  const material=new B.StandardMaterial('candy-showcase-glass',scene);material.diffuseColor=B.Color3.FromHexString('#bde7e2');material.specularColor=B.Color3.FromHexString('#eef6e0');material.alpha=.15;material.backFaceCulling=false;material.specularPower=85;
  const g=B.MeshBuilder.CreateBox('candy-glazed-showcase',{width,height:.84,depth},scene);g.parent=root;g.position.set(x,1.78,z);g.material=material;g.isPickable=false;
  for(const y of [1.35,2.16]){box('brass',x,y,z+depth/2,width+.08,.045,.05);box('brass',x,y,z-depth/2,width+.08,.045,.05);}
  for(const sx of [-1,1]){box('gold',x+sx*width*.5,1.76,z+depth/2,.046,.85,.046);box('gold',x+sx*width*.5,1.76,z-depth/2,.046,.85,.046);}
  box('paper',x,1.41,z,width-.18,.04,depth-.16);
  for(let k=0;k<6;k++){
   const xx=x-1.46+k*.56;
   cylinder('biscuit',xx,1.49,z+.19,.16,.10,12);cylinder(k%2?'choc':'fudge',xx,1.56,z+.19,.13,.055,11);
   for(const t of [-1,1])sphere('choc',xx+t*.047,1.59,z+.19,.018,.5);
   cylinder('cake',xx,1.54,z-.20,.13,.19,12);sphere(k%2?'pink':'icing',xx,1.72,z-.20,.135,.66);sphere('red',xx,1.81,z-.20,.035);
  }
 }
 displayCase(-3.0,-4.05);displayCase(3.0,-4.05);
 box('walnut',0,1.30,-4.24,.64,.24,.42);box('glass',0,1.59,-4.32,.48,.35,.12);box('gold',0,1.41,-4.19,.50,.06,.06);
 // Tall dispenser wall cabinets recall the 2025 renovated confectionery.
 const disp=candyBoxes.find(b=>b.id==='dispensers');box('cream',disp.x+.37,2.39,disp.z,1.07,4.7,disp.halfD*2);box('gold',disp.x-.20,4.47,disp.z,.15,.16,disp.halfD*2);
 box('cream',disp.x-.92,.47,disp.z,.18,.95,disp.halfD*2);box('gold',disp.x-.98,1.04,disp.z,.20,.11,disp.halfD*2+.1);
 const candies=['candyRed','candyBlue','candyGreen','candyGold','candyViolet','candyMix'];
 for(let i=0;i<13;i++){const z=disp.z-3.30+i*.55,k=candies[i%candies.length],x=disp.x-.71;
  cylinder(k,x,2.75,z,.205,2.87,18);cylinder('gold',x,4.25,z,.24,.09,16);cylinder('gold',x,1.27,z,.245,.12,16);
  box('teal',x-.15,1.09,z,.24,.31,.32);cylinder('brass',x-.28,.96,z,.055,.15,10);
  box('paper',x-.24,1.55,z,.07,.23,.24);
 }
 for(const z of [disp.z-3.52,disp.z+3.52]){box('pink',disp.x-.57,2.98,z,.29,3.4,.21);for(let i=0;i<8;i++){rod('white',[disp.x-.75,1.66+i*.37,z-.11],[disp.x-.75,1.91+i*.37,z+.11],.038,7);}}
 box('gold',disp.x-.80,4.53,disp.z,.36,.12,7.34);const sweets=paint('sweets-label',900,160,(c,w,h)=>label(c,w,h,'A HANDFUL OF SWEETS','Pick your favourite','#ad6565'));
 plane('dispenser-heading',disp.x-1.0,4.86,disp.z,6.83,.59,PI/2,sweets);
 // Low freestanding merchandise islands: sculpted wood, tiers of jars and tins.
 function jar(x,y,z,k,r=.16,h=.51){
  cylinder(k,x,y+h*.5,z,r,h,14);cylinder('glass',x,y+h*.5,z,r+.012,.055,14);cylinder('gold',x,y+h+.02,z,r*1.05,.085,14);sphere('brass',x,y+h+.1,z,r*.33,.9);
 }
 for(const b of candyBoxes.filter(b=>b.id.includes('island'))){
  box('walnut',b.x,.10,b.z,b.halfW*2+.12,.17,b.halfD*2+.12);box('pink',b.x,.55,b.z,b.halfW*2,1.02,b.halfD*2);
  box('ivory',b.x,1.11,b.z,b.halfW*2+.15,.18,b.halfD*2+.15);
  for(const s of [-1,1]){box('gold',b.x+s*b.halfW+.014,.59,b.z,.035,.71,b.halfD*1.59);box('coral',b.x+s*(b.halfW+.037),.59,b.z,.024,.59,b.halfD*1.44);}
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=b.x+(i-1)*.73,z=b.z+(j-1)*.79;jar(x,1.21,z,candies[(i+j*2)%candies.length],.19,.36+(i+j)%3*.08);}
  // Distinct lollipop bouquets and striped sweet boxes on the low shelves.
  for(const s of [-1,1]){
   const x=b.x+s*.80,z=b.z+b.halfD-.35;
   box('teal',x,1.35,z,.55,.24,.42);box('gold',x,1.49,z,.56,.045,.43);
   for(let i=0;i<3;i++){const xx=x+(i-1)*.12;rod('wood',[xx,1.50,z],[xx,1.93+i%2*.12,z],.018,6);sphere(['red','yellow','mint'][i],xx,1.96+i%2*.12,z,.10,.96);}
  }
 }
 // West-wall low display of souvenir gift boxes, visible in the cutaway.
 // It is behind the playable wall margin so not a new collision obstacle.
 for(let i=0;i<8;i++){const z=-2.55+i*.85;box('wood',-9.36,.2,z,.56,.37,.77);box('cream',-9.36,.41,z,.65,.09,.82);for(let j=0;j<3;j++){const col=['pink','teal','yellow'][j];box(col,-9.36,.51+j*.18,z,.44,.17,.51);box('gold',-9.12,.51+j*.18,z,.027,.17,.06);}}
 // Original coaster-like window panorama in the preserved east wall bay.
 const view=paint('seaside-window',600,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#79b9ce');g.addColorStop(.5,'#c8e3d6');g.addColorStop(1,'#e4c080');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#559b9a';c.fillRect(0,.58*h,w,.19*h);c.fillStyle='#9b674d';c.fillRect(0,.77*h,w,.035*h);
  for(let i=0;i<8;i++){c.fillStyle=i%2?'#c77e75':'#eed4a4';c.beginPath();c.moveTo(i*77,290);c.lineTo(i*77+40,226);c.lineTo(i*77+75,290);c.closePath();c.fill();}
  c.strokeStyle='#efd5a0';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);for(const x of [w/3,2*w/3]){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}c.beginPath();c.moveTo(0,h*.5);c.lineTo(w,h*.5);c.stroke();
 });box('wood',X-.30,3.1,5.80,.20,4.0,4.33);plane('seaside-window',X-.45,3.1,5.80,4.1,3.78,PI/2,view);
 // Souvenir enamel display: original candy pin artwork, no real-world price.
 const pin=paint('souvenir-pin',512,256,(c,w,h)=>{
  label(c,w,h,'CANDY PALACE PIN','Exclusive souvenir · 50 coins','#427f7b');
  c.fillStyle='#fbe5ac';c.beginPath();c.arc(72,h/2,37,0,2*PI);c.fill();c.fillStyle='#d86d78';c.beginPath();c.arc(72,h/2,28,0,2*PI);c.fill();c.strokeStyle='#fff2ce';c.lineWidth=5;c.beginPath();c.arc(72,h/2,17,.5,5.8);c.stroke();c.strokeStyle='#dbb56e';c.lineWidth=4;c.beginPath();c.moveTo(72,h/2+34);c.lineTo(72,h/2+57);c.stroke();
 });box('wood',-2.20,1.67,-4.0,.68,.60,.13);plane('souvenir-pin',-2.20,1.67,-3.92,.63,.53,PI,pin);
 // Decorative floating balloons remain projected against far wall in overview.
 const balloonTexture=paint('balloon-brocade',512,512,(c,w,h)=>{c.fillStyle='#c97870';c.fillRect(0,0,w,h);for(let i=0;i<12;i++){c.fillStyle=['#c66a6e','#d3ac61','#4c887f'][i%3];c.fillRect(i*w/12,0,w/12+1,h);c.strokeStyle='#f5d68c';c.lineWidth=2;c.beginPath();c.moveTo(i*w/12,0);c.lineTo(i*w/12,h);c.stroke();for(let j=0;j<9;j++){const y=j*57;c.strokeStyle='#f8e4b040';c.beginPath();c.moveTo(i*w/12,y);c.lineTo((i+1)*w/12,y+28);c.lineTo(i*w/12,y+56);c.stroke();}}});d.materials.balloon.diffuseTexture=balloonTexture.diffuseTexture;
 function balloon(x,z,y,s){
  sphere('balloon',x,y,z,s,1.20);ring('gold',x,y-.07,z,s*.988,.022,30);
  cylinder('gold',x,y-s*1.16,z,.17*s,.12,12);cylinder('wood',x,y-s*1.53,z,.34*s,.31*s,14,.9);ring('gold',x,y-s*1.40,z,.35*s,.024,18);
  for(let i=0;i<6;i++){const a=i*PI/3,xx=Math.cos(a),zz=Math.sin(a);rod('brass',[x+xx*.24*s,y-s*1.10,z+zz*.24*s],[x+xx*.30*s,y-s*1.39,z+zz*.30*s],.018,6);}
 }
 balloon(-7.1,-6.65,5.87,.64);balloon(7.1,-6.65,5.85,.65);
 // Ornate gilt chandelier fixtures appear in normal dialogue, hidden as whole
 // meshes in the orthographic overview so no unsupported 'floating' hardware.
 function chandelier(x,z){
  const group=new B.TransformNode('candy-ceiling-chandelier',scene);group.parent=root;group.position.set(x,H-1.01,z);
  const mat=d.materials.brass;
  function mesh(name,kind,options,x,y,z,material){const m=B.MeshBuilder[kind](name,options,scene);m.parent=group;m.position.set(x,y,z);m.material=material;m.isPickable=false;m.metadata={classicHide:true};return m;}
  mesh('candy-chandelier-stem','CreateCylinder',{diameter:.075,height:1.25,tessellation:8},0,.3,0,mat);
  mesh('candy-chandelier-center','CreateSphere',{diameter:.38,segments:8},0,-.36,0,mat);
  for(let k=0;k<8;k++){const a=k*PI/4,xx=.65*Math.cos(a),zz=.65*Math.sin(a);const arm=mesh('candy-chandelier-arm','CreateCylinder',{diameter:.07,height:.67,tessellation:8},xx*.5,-.32,zz*.5,mat);arm.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,new B.Vector3(xx,0,zz).normalize(),new B.Quaternion());mesh('candy-chandelier-light','CreateSphere',{diameter:.27,segments:8},xx,-.18,zz,d.materials.globe);mesh('candy-chandelier-drop','CreateSphere',{diameter:.11,segments:5},xx,-.54,zz,d.materials.glass);}
 }
 chandelier(-4.5,1.0);chandelier(4.5,1.0);
 // Low entry threshold and full glazed double doors for close dialogue.
 box('wood',0,2.04,Z-.20,3.54,4.08,.24);for(const s of [-1,1]){box('teal',s*.79,2.04,Z-.34,1.47,3.85,.15);box('glass',s*.79,2.30,Z-.41,1.22,2.65,.06);box('gold',s*.18,1.46,Z-.49,.13,.22,.06);}
 const exit=paint('exit',512,150,(c,w,h)=>label(c,w,h,'MAIN STREET','Exit · Sortie','#b36c69'));plane('exit',0,4.72,Z-.42,3.55,.92,0,exit);
 root.metadata={authored:true,walkable:true,candyPalace:true,atlanticCity:true,shellTerrazzo:true,candyDispensers:13,staticBatches:d.finish()};
 root.setEnabled(false);return root;
}
