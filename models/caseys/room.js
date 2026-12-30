// Original Victorian ballpark diner. Material batches share geometry and textures.
import {caseysRoom,caseysVisual,caseysBoxes,caseysTables} from './layout.js?v=spacious1';
export function builder(scene,root,prefix,colors,sphereSegments=7){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,materials={},batches=new Map(),cache=new Map();
 for(const [key,value] of Object.entries(colors)){
  const [hex,gloss=.10,emissive=0]=Array.isArray(value)?value:[value];const m=materials[key]=new B.StandardMaterial(prefix+key,scene);
  m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(gloss,gloss,gloss);m.specularPower=42;
  if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);
 }
 const boxUnit=B.VertexData.CreateBox({size:1}),sphereUnit=B.VertexData.CreateSphere({diameter:1,segments:sphereSegments});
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
 return {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,finish};
}
export function border(c,w,h,bg='#eee0b7',line='#8c251e'){
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=line;c.lineWidth=9;c.strokeRect(9,9,w-18,h-18);c.lineWidth=2;c.strokeRect(22,22,w-44,h-44);
}
export function title(c,text,x,y,size,color='#822d29',weight='bold'){
 c.fillStyle=color;c.font=weight+' '+size+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y);
}
export function ball(c,x,y,r){c.fillStyle='#fff4d6';c.strokeStyle='#643b27';c.lineWidth=3;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();
 c.strokeStyle='#b12f29';c.lineWidth=3;
 for(const s of [-1,1]){c.beginPath();c.moveTo(x+s*r*.65,y-r*.76);c.quadraticCurveTo(x+s*r*.22,y,x+s*r*.65,y+r*.76);c.stroke();
 for(let q=-.55;q<=.56;q+=.21){c.beginPath();c.moveTo(x+s*r*.35,y+r*q);c.lineTo(x+s*r*.56,y+r*q-r*.09);c.stroke();}}
}
function hotdog(c,x,y,s=1){c.save();c.translate(x,y);c.rotate(-.09);c.scale(s,s);c.fillStyle='#b47736';c.beginPath();c.roundRect(-80,-23,160,49,24);c.fill();c.fillStyle='#8c3221';c.beginPath();c.roundRect(-85,-13,170,25,12);c.fill();c.strokeStyle='#e9b933';c.lineWidth=6;c.beginPath();for(let i=-66;i<=66;i+=6)c.lineTo(i,Math.sin(i*.21)*5);c.stroke();c.restore();}
export function buildCaseysRoom(scene,shadows){
 const B=BABYLON,root=new B.TransformNode('caseys-corner-room',scene);root.position.set(caseysRoom.x,0,caseysRoom.z);
 const d=builder(scene,root,'caseys-',{
  cream:'#faf0d9',plaster:'#e4d0aa',ceilingWarm:['#f0dfbb',.08,.18],ceilingInset:['#ddcaa6',.05,.12],red:['#9d372d',.22],bright:'#c2503a',green:['#41624a',.23],greenDark:'#243e32',
  gold:['#bd9756',.4],wood:'#865136',dark:'#4c3126',white:'#fff1d6',black:'#33332c',glass:['#92b4bb',.3,.11],
  globe:['#ffedbd',.12,.64],steel:['#a8a79b',.38],bread:'#dbaa61',sausage:'#a55237',paper:'#f5e8c6',drink:'#7a3125'
 });
 const {box,cylinder,sphere,rod,paint,plane,floor}=d,{halfW:X,height:H}=caseysRoom;
 const F=caseysVisual.frontZ,R=caseysVisual.backZ,Z=F,mid=(F+R)/2,depth=F-R;
 // Encaustic black-cream tiled floor with red diamond accents and dark grout.
 const tile=paint('floor',512,512,(c,w,h)=>{
  c.fillStyle='#52483d';c.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=i*64,y=j*64;c.fillStyle=(i+j)%2===0?'#eedfc0':'#913f34';c.fillRect(x+2,y+2,60,60);
   if((i+j)%2===0){c.fillStyle='#a84a39';c.beginPath();c.moveTo(x+32,y+23);c.lineTo(x+41,y+32);c.lineTo(x+32,y+41);c.lineTo(x+23,y+32);c.closePath();c.fill();}
  }
 });tile.diffuseTexture.wrapU=tile.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;tile.diffuseTexture.uScale=5;tile.diffuseTexture.vScale=depth/4;floor('tiles',0,mid,2*X,depth,tile,.018);
 // Victorian lower green panelling, white tiled restaurant upper walls, red cornice.
 for(const s of [-1,1]){
  box('cream',s*X,H/2,mid,.32,H,depth+.3);box('cream',0,H/2,s>0?F:R,2*X,H,.32);
  box('green',s*(X-.22),.68,mid,.14,1.36,depth);box('green',0,.68,s>0?F-.22:R+.22,2*X,1.36,.14);
  for(const y of [.13,1.36,4.75,5.46,7.85]){box(y>4?'red':'dark',s*(X-.29),y,mid,.18,.12,depth);box(y>4?'red':'dark',0,y,s>0?F-.29:R+.29,2*X,.12,.18);}
  for(let z=R+1.2;z<F-1;z+=3.53){
   box('red',s*(X-.31),4.1,z,.22,5.7,.22);box('gold',s*(X-.40),6.87,z,.24,.16,.35);box('dark',s*(X-.33),.7,z,.13,1.04,.15);
  }
  for(let x=-9.0;x<=9.5;x+=3.6){box('red',x,4.1,s>0?F-.31:R+.31,.22,5.7,.22);box('dark',x,.7,s>0?F-.33:R+.33,.15,1.04,.13);}
 }
 box('ceilingWarm',0,H+.12,mid,2*X+.45,.24,depth+.45);
 for(const x of [-7.2,0,7.2])for(let z=R+3.55;z<F;z+=7.15){
  box('ceilingInset',x,H-.07,z,6.98,.14,6.94);box('ceilingWarm',x,H-.15,z,6.57,.12,6.58);
  if(z>6&&Math.abs(x)<1)continue; // keep the entry camera aisle unobstructed
  cylinder('gold',x,H-.34,z,.26,.18,12);rod('gold',[x,H-.4,z],[x,H-1.02,z],.045,8);
  cylinder('gold',x,H-1.01,z,.2,.13,12);sphere('globe',x,H-1.22,z,.24,1.04);
 }
 // Warm paper-striped walls, small red ceramic border and framed pilasters.
 const wallPaper=paint('fine-striped-paper',256,256,(c,w,h)=>{
  c.fillStyle='#f0e3c5';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){c.fillStyle='#d5c5a1';c.fillRect(x,0,8,h);c.fillStyle='#bba982';c.fillRect(x+11,0,2,h);}
 });wallPaper.diffuseTexture.uScale=4;
 for(const s of [-1,1]){
  plane('paper-sides',s*(X-.18),3.07,mid,depth-.7,3.18,s>0?Math.PI/2:-Math.PI/2,wallPaper);
  plane('paper-end',0,3.07,s>0?F-.18:R+.18,2*X-.7,3.18,s>0?0:Math.PI,wallPaper);
  for(let i=R+.8;i<F-.7;i+=.48)box('dark',s*(X-.31),.67,i,.055,1.05,.034);for(let i=-9;i<=9;i+=.48)box('dark',i,.67,s>0?F-.31:R+.31,.034,1.05,.055);
 }
 // Stained glass bowl pendants in Casey's colours, with brass fittings.
 for(const x of [-6.6,6.6])for(const z of [1.5,6.25]){
  rod('gold',[x,H-.2,z],[x,3.84,z],.035);cylinder('gold',x,3.78,z,.18,.12,16);
  sphere('globe',x,3.49,z,.38,.62);
  for(let k=0;k<10;k++){const a=k*Math.PI/5;rod(k%2?'green':'bright',[x+.12*Math.cos(a),3.72,z+.12*Math.sin(a)],[x+.37*Math.cos(a),3.49,z+.37*Math.sin(a)],.035,6);}
  d.ring('gold',x,3.47,z,.386,.025,24);sphere('gold',x,3.23,z,.052);
 }
 // Window panels use original soft streetscape silhouettes, no external photographs.
 const window=paint('window',384,512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#83adb9');grad.addColorStop(.65,'#d3e4de');grad.addColorStop(1,'#f1d8aa');c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<6;i++){const x=i*75-20,y=270+(i%3)*33;c.fillStyle=['#b3a58a','#c6b18e','#829e8b'][i%3];c.fillRect(x,y,60,h-y);c.fillStyle='#eff0d6';for(let j=0;j<3;j++)c.fillRect(x+12+j*14,y+20,8,28);}
  c.strokeStyle='#f1d7ad';c.lineWidth=10;c.strokeRect(6,6,w-12,h-12);for(let i=1;i<3;i++){c.fillRect(0,0,0,0);c.beginPath();c.moveTo(i*w/3,0);c.lineTo(i*w/3,h);c.stroke();}
  c.beginPath();c.moveTo(0,h*.43);c.lineTo(w,h*.43);c.stroke();
 });
 for(const s of [-1,1])for(const z of [2.1,5.6,8.2,12.1,16.0]){
  box('dark',s*(X-.35),3.03,z,.14,2.98,2.5);
  plane('window',s*(X-.44),3.03,z,2.28,2.76,s>0?Math.PI/2:-Math.PI/2,window);
  box('cream',s*(X-.45),1.49,z,.30,.12,2.66);
 }
 // Staff kitchen backdrop, glazed subway tiles and period style fixtures.
 const backsplash=paint('subway',512,256,(c,w,h)=>{
  c.fillStyle='#c4b59c';c.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=-1;i<=8;i++){const x=i*64+(j%2)*32,y=j*32;c.fillStyle='#f1e7ce';c.fillRect(x+1,y+1,62,30);}
 });backsplash.diffuseTexture.wrapU=backsplash.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;backsplash.diffuseTexture.uScale=3;
 plane('kitchen-tiles',0,2.4,R+.19,2*X-.55,2.66,Math.PI,backsplash);
 box('steel',0,.83,R+1.22,19,1.4,1.45);box('steel',0,1.56,R+1.22,19,.16,1.55);
 for(const x of [-6.2,-3.2,3.2,6.2]){
  box('dark',x,2.18,R+1.35,2.36,1.12,1.1);box('steel',x,2.17,R+1.97,2.12,.93,.12);box('black',x,2.17,R+2.05,1.74,.66,.065);
  rod('steel',[x-.61,2.46,R+2.16],[x+.61,2.46,R+2.16],.035);
 }
 // Three contiguous actual order counters; centre cashier remains exposed.
 for(const b of caseysBoxes.filter(b=>b.id.includes('counter'))){
  box('red',b.x,.64,b.z,b.halfW*2,1.28,1.3);box('cream',b.x,1.31,b.z,b.halfW*2+.05,.16,1.42);box('dark',b.x,.12,b.z,b.halfW*2,.22,1.37);
  const n=Math.max(2,Math.floor(b.halfW*2/1.3));for(let k=0;k<n;k++){const x=b.x-b.halfW+(k+.5)*b.halfW*2/n;
   box('gold',x,.67,b.z+.665,.95,.86,.035);box('red',x,.67,b.z+.691,.84,.74,.035);}
 }
 for(const x of [-6.8,3.15,6.8]){box('dark',x,1.5,-2.26,.6,.23,.44);box('steel',x,1.78,-2.33,.45,.36,.16);box('black',x,1.78,-2.244,.36,.26,.025);}
 // Serving tray, hot-dog displays and period condiment bottles.
 for(const x of [-2.2,2.1]){box('steel',x,1.402,-1.9,1.0,.05,.65);box('paper',x,1.44,-1.9,.86,.03,.53);
  for(let j=0;j<2;j++){const z=-2.04+j*.27;rod('bread',[x-.30,1.51,z],[x+.30,1.51,z],.125,10);rod('sausage',[x-.28,1.59,z],[x+.28,1.59,z],.075,10);}
 }
 for(const x of [-8.8,-7.8,7.8,8.8])for(const [i,k] of ['bright','gold'].entries()){cylinder(k,x+i*.19,1.55,-1.9,.073,.28,10);cylinder('cream',x+i*.19,1.72,-1.9,.034,.07,8);}
 // Distinct original menu art and counter header.
 const header=paint('header',1024,256,(c,w,h)=>{border(c,w,h,'#8b2e27','#e1c58d');ball(c,105,128,60);ball(c,919,128,60);title(c,"CASEY'S CORNER",512,101,77,'#fff0c7');title(c,'HOT DOGS  •  BALLPARK FAVORITES',512,184,35,'#e8cf91');});
 box('dark',0,4.64,-3.3,13.94,1.03,.29);plane('header',0,4.64,-3.12,13.72,.94,Math.PI,header);
 const menus=[['HOT DOGS','CLASSIC DOG','CHEDDAR DOG','CHILI DOG'],['THE BALLPARK','HOT DOGS','CRISPY FRIES','PICK YOUR FAVORITE'],['REFRESHMENTS','COLD DRINKS','LEMONADE','BALLPARK SNACKS']];
 menus.forEach((lines,i)=>{const m=paint('menu'+i,512,512,(c,w,h)=>{border(c,w,h);title(c,lines[0],w/2,73,43);c.strokeStyle='#a24a36';c.lineWidth=3;c.beginPath();c.moveTo(38,113);c.lineTo(w-38,113);c.stroke();lines.slice(1).forEach((l,j)=>title(c,l,w/2,158+j*74,26,'#31543b'));if(i!==2)hotdog(c,w/2,417,1.4);else ball(c,w/2,415,55);});
  const x=(i-1)*4.6;box('dark',x,3.04,-5.36,4.15,2.04,.22);plane('menu',x,3.04,-5.21,3.98,1.91,Math.PI,m);
 });
 // Banquettes and café stools, all accounted for by collision envelopes.
 for(const b of caseysBoxes.filter(b=>b.id.includes('banquette'))){
  const s=Math.sign(b.x);box('dark',b.x,.31,b.z,1.30,.58,b.halfD*2);
  box('red',b.x,.64,b.z,1.31,.20,b.halfD*2);
  box('red',b.x+s*.43,1.1,b.z,.26,1.00,b.halfD*2);
  for(let z=b.z-b.halfD+.35;z<b.z+b.halfD;z+=.55)box('bright',b.x+s*.27,1.1,z,.025,.86,.035);
 }
 for(const t of caseysTables){
  cylinder('dark',t.x,.12,t.z,.38,.16,12);cylinder('gold',t.x,.51,t.z,.09,.83,10);cylinder('wood',t.x,.99,t.z,.68,.11,20);cylinder('cream',t.x,1.05,t.z,.65,.045,20);
  for(const s of [-1,1]){const z=t.z+s*.94;cylinder('dark',t.x,.34,z,.065,.60,9);cylinder('red',t.x,.69,z,.30,.14,14);cylinder('gold',t.x,.12,z,.28,.05,12);}
  cylinder('paper',t.x,1.10,t.z,.15,.045,12);cylinder('drink',t.x+.22,1.23,t.z-.13,.07,.28,10);
 }
 // Original period baseball posters and an actual bat-and-ball display.
 for(const s of [-1,1]){
  const m=paint('poster'+s,384,512,(c,w,h)=>{border(c,w,h,'#e3ce9d','#84372d');title(c,s<0?'MUDVILLE':'BASE BALL',w/2,63,42);title(c,s<0?'NINE':'CHAMPIONSHIP',w/2,117,30,'#31543b');ball(c,w/2,258,91);
   title(c,s<0?'THE HOME NINE':'ALL-AMERICAN GAME',w/2,409,24,'#31543b');title(c,'EST. 1888',w/2,456,25);});
  box('dark',s*(X-.34),3.10,-1.33,.14,2.7,2.0);plane('poster',s*(X-.43),3.10,-1.33,1.83,2.52,s>0?Math.PI/2:-Math.PI/2,m);
  // Front wall memorabilia either side of the entry.
  box('greenDark',s*5.05,3.05,Z-.30,3.6,2.85,.16);box('gold',s*5.05,3.05,Z-.415,3.42,2.63,.10);box('cream',s*5.05,3.05,Z-.48,3.30,2.5,.07);
  rod('wood',[s*5.05-1.12,2.20,Z-.55],[s*5.05+1.12,3.94,Z-.55],.13,12);
  rod('wood',[s*5.05+1.12,2.20,Z-.59],[s*5.05-1.12,3.94,Z-.59],.13,12);
  sphere('white',s*5.05,3.1,Z-.79,.25);rod('red',[s*5.05-.12,3.04,Z-1.0],[s*5.05+.12,3.18,Z-1.0],.018,8);
 }
 // A vintage scoreboard and original period team portraits, framed cards,
 // baseball bats, caps and enamel pennants make the restaurant distinct.
 const score=paint('scoreboard',1024,512,(c,w,h)=>{
  border(c,w,h,'#244332','#c7a564');title(c,'MUDVILLE BALL CLUB',w/2,75,62,'#ffedc2');title(c,'INNING    1   2   3   4   5   6   7   8   9',w/2,155,33,'#e7c985');
  title(c,'HOME      0   1   0   2   0   1   0   0   3',w/2,244,34,'#f8e1ae');title(c,'VISITORS  0   0   1   0   0   0   1   0   0',w/2,321,34,'#f8e1ae');ball(c,w/2,419,55);
 });
 box('dark',0,4.70,Z-.32,4.15,1.14,.15);plane('scoreboard',0,4.70,Z-.41,3.95,1.02,0,score);
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){const x=s*(7.3+j*.85),y=2.28+(j%2)*.57;
   const card=paint('team-card'+s+j,128,170,(c,w,h)=>{border(c,w,h,'#dfc99b','#784b32');c.fillStyle='#7d6650';c.fillRect(24,32,80,93);c.fillStyle='#ddbd89';c.beginPath();c.arc(64,68,21,0,Math.PI*2);c.fill();c.fillStyle='#7a3328';c.fillRect(39,47,49,14);c.fillStyle='#c8b28b';c.beginPath();c.ellipse(64,115,31,27,0,0,2*Math.PI);c.fill();title(c,'BALL CLUB',64,143,13,'#503b29');});
   plane('team-card',x,y,Z-.39,.58,.8,0,card);
  }
 }
 // Equipment displays and pennants above cafe banquettes, scaled to
 // nearby guests. Original illustrated baseball graphics, not copied photos.
 for(const s of [-1,1]){
  for(const z of [1.9,5.3,8.0]){
   const pennant=paint('pennant'+s+z,256,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#983a30';c.beginPath();c.moveTo(5,5);c.lineTo(w-5,h/2);c.lineTo(5,h-5);c.closePath();c.fill();c.strokeStyle='#d6b46c';c.lineWidth=5;c.stroke();title(c,'MUDVILLE',80,64,24,'#fff0ce');});
   pennant.diffuseTexture.hasAlpha=true;pennant.useAlphaFromDiffuseTexture=true;plane('pennant',s*(X-.49),4.48,z,1.35,.65,s>0?Math.PI/2:-Math.PI/2,pennant);
  }
  const x=s*(X-.50),z=-.10;
  box('dark',x,2.60,z,.19,1.83,1.7);
  box('gold',x-s*.12,2.60,z,.06,1.72,1.57);
  box('greenDark',x-s*.16,2.60,z,.06,1.60,1.46);
  rod('wood',[x-s*.24,1.94,z-.53],[x-s*.24,3.21,z+.51],.10,12);
  rod('wood',[x-s*.26,1.94,z+.53],[x-s*.26,3.21,z-.51],.10,12);
  sphere('white',x-s*.36,2.60,z,.22);
  d.ring('red',x-s*.36,2.60,z,.20,.018,16);
 }
 // Counter corner glassless display trays and folded vintage baseball caps.
 for(const x of [-7.6,7.45]){
  box('dark',x,1.43,-2.04,.78,.055,.43);
  sphere('red',x,1.58,-2.07,.20,.61);box('red',x,1.50,-1.87,.37,.035,.22);sphere('gold',x,1.66,-2.07,.035);
 }
 // Clearly marked French/English exit at same physical end as spawn.
 // Wide open vestibule beyond the walking/exit threshold. The actual
 // door is visible down the passage; the low rails make the portal clear and
 // let the elevated third-person camera see back into the dining hall.
 for(const side of [-1,1]){
  for(let x=3.22;x<=9.3;x+=1.5){cylinder('gold',side*x,.57,caseysVisual.exitZ,.065,1.12,10);sphere('gold',side*x,1.17,caseysVisual.exitZ,.09);}
  rod('greenDark',[side*3.22,.78,caseysVisual.exitZ],[side*9.22,.78,caseysVisual.exitZ],.055,8);
  box('red',side*2.85,.77,caseysVisual.exitZ,.30,1.54,.30);sphere('gold',side*2.85,1.58,caseysVisual.exitZ,.14);
 }
 const threshold=paint('threshold',512,160,(c,w,h)=>{border(c,w,h,'#31543b','#e2c48a');title(c,'EXIT  ↑  SORTIE',w/2,h/2,50,'#fff3d0');});floor('exit-threshold',0,8.72,4.75,.70,threshold,.038);
 box('dark',0,1.75,Z-.26,3.45,3.50,.20);for(const s of [-1,1]){box('red',s*.78,1.6,Z-.40,1.42,3.07,.13);box('glass',s*.78,2.05,Z-.49,1.2,1.9,.05);box('gold',s*.25,1.37,Z-.54,.13,.10,.12);}
 const exit=paint('exit',512,128,(c,w,h)=>{border(c,w,h,'#31543b','#e2c48a');title(c,'EXIT  •  SORTIE',w/2,h/2,47,'#fff3d0');});plane('exit',0,3.83,Z-.47,3.45,.69,0,exit);
 for(const side of [-1,1])plane('exit-lane',side*3.25,1.33,caseysVisual.exitZ-.05,1.15,.38,0,exit);
 root.metadata={authored:true,walkable:true,caseysCorner:true,baseballDiner:true,caseysTerraceUpgrade:true,batches:d.finish()};
 root.setEnabled(false);return root;
}
