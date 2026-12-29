// Material-batched original Paris Belle Epoque interior.
import {emporiumRoom,emporiumBoxes,emporiumTables} from './layout.js?v=1';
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
 return {materials,box,cylinder,sphere,rod,arch,ring,paint,plane,floor,finish};
}
export function buildEmporiumRoom(scene){
 const B=BABYLON,root=new B.TransformNode('emporium-room',scene);root.position.set(emporiumRoom.x,0,emporiumRoom.z);
 const d=builder(scene,root,'emporium-',{
 cream:'#f0dfb7',ivory:['#f9edce',.14,.13],wood:'#8d603b',dark:'#4d3022',mahogany:'#603b2a',gold:['#c29b51',.36],bronze:['#88784e',.26],green:'#416658',teal:'#426f70',rose:'#9c4454',purple:'#695079',navy:'#38536d',blue:'#577da0',red:'#b04b43',paper:'#f3e6ce',
 pearl:['#ffffdc',.1,.65],glass:['#b1d7dc',.24,.17],mint:['#d1e5d2',.21,.12],violet:['#817abb',.22,.18],black:'#292a2f',cream2:'#c8ac81'
 });
 const {box,cylinder,sphere,rod,arch,ring,paint,plane,floor}=d,{halfW:X,halfD:Z,height:H}=emporiumRoom;
 const title=(name,line,sub,bg='#37564e')=>paint(name,512,160,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);for(const i of [9,17]){c.strokeStyle='#d6b372';c.lineWidth=i===9?5:2;c.strokeRect(i,i,w-2*i,h-2*i);}c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff0c5';c.font='bold 44px Georgia';c.fillText(line,w/2,59,w-38);c.font='italic 24px Georgia';c.fillText(sub,w/2,119,w-40);});
 const mosaic=paint('mosaic-stone',512,512,(c,w,h)=>{
  c.fillStyle='#e6d9bb';c.fillRect(0,0,w,h);
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){let a=x*64,b=y*64;c.fillStyle=(x+y)%2?'#cbb89e':'#eadfca';c.fillRect(a+1,b+1,62,62);c.strokeStyle='#9b8060';c.lineWidth=1.5;c.strokeRect(a+3,b+3,58,58);c.fillStyle='#507b70';c.beginPath();c.moveTo(a+32,b+14);c.lineTo(a+50,b+32);c.lineTo(a+32,b+50);c.lineTo(a+14,b+32);c.closePath();c.fill();c.fillStyle='#d4aa64';c.beginPath();c.arc(a+32,b+32,6,0,Math.PI*2);c.fill();}
 });
 mosaic.diffuseTexture.uScale=3;mosaic.diffuseTexture.vScale=3;floor('mosaic',0,0,2*X,2*Z,mosaic,.04);
 // Real shallow mosaic tesserae stay legible under mobile texture filtering.
 for(let z=-8.5;z<=8.5;z+=1.0)for(let x=-9.5;x<=9.5;x+=1.0){
  const outside=Math.abs(x)>8||Math.abs(z)>7;
  box(outside?'cream2':'ivory',x,.052,z,.974,.026,.974);
  if(outside||((Math.round(x+9.5)+Math.round(z+8.5))%2===0)){
   box(outside?'green':'cream2',x,.068,z,outside?.40:.21,.011,outside?.40:.21,Math.PI/4);
   if(outside)box('gold',x,.078,z,.13,.012,.13,Math.PI/4);
  }
 }
 for(const side of [-1,1]){box('green',side*7.98,.075,0,.075,.016,16);box('gold',side*8.11,.079,0,.047,.017,16);box('green',0,.075,side*6.98,16,.016,.075);box('gold',0,.079,side*7.11,16,.017,.047);}

 const medallion=paint('medallion',512,512,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.fillStyle='#31594f';c.beginPath();c.arc(0,0,250,0,2*Math.PI);c.fill();for(const [r,col] of [[238,'#d2a765'],[218,'#f2deb2'],[192,'#6c8272'],[164,'#213f3b']]){c.strokeStyle=col;c.lineWidth=6;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke();}
  for(let i=0;i<16;i++){c.rotate(Math.PI/8);c.fillStyle='#b99353';c.beginPath();c.moveTo(0,-228);c.lineTo(10,-210);c.lineTo(0,-192);c.lineTo(-10,-210);c.fill();}
  c.font='bold 134px Georgia';c.fillStyle='#ffedc2';c.textAlign='center';c.textBaseline='middle';c.fillText('E',0,3);c.font='bold 27px Georgia';c.fillText('EMPORIUM',0,100);
 });medallion.diffuseTexture.hasAlpha=true;floor('entry-medallion',0,5.55,3.8,3.0,medallion,.092);
 // Double-height plaster, dark timber panelling, pilasters and cornices.
 for(const s of [-1,1]){
  box('cream',s*X,H/2,0,.35,H,2*Z+.4);box('cream',0,H/2,s*Z,2*X,H,.35);
  box('green',s*(X-.22),.70,0,.12,1.28,2*Z);box('green',0,.70,s*(Z-.22),2*X,1.28,.12);
  for(const y of [.18,1.35,4.18,6.98,7.25]){box('wood',s*(X-.20),y,0,.20,.15,2*Z);box('wood',0,y,s*(Z-.20),2*X,.15,.20);box('gold',s*(X-.34),y+.08,0,.04,.035,2*Z);box('gold',0,y+.08,s*(Z-.34),2*X,.035,.04);}
 }
 for(const x of [-6.7,6.7]){box('ivory',x,H+.12,0,6.65,.24,18.2);}
 for(const z of [-7.0,7.0])box('ivory',0,H+.13,z,7.0,.26,4.15);
 // Paris-inspired central gilded glass dome, above an open atrium.
 const domeBase=H-.05,domeR=3.4,domeRise=2.2;
 ring('gold',0,domeBase,0,domeR,.11,48);ring('bronze',0,domeBase+.11,0,domeR-.12,.055,48);
 // Fill the square corners surrounding the circular dome with cream plaster.
 const rimMesh=new B.Mesh('emporium-dome-ceiling-surround',scene),rp=[],ri=[],rn=[];
 const rimPoint=t=>{const x=Math.cos(t),z=Math.sin(t),r=Math.min(3.525/Math.max(Math.abs(x),.00001),4.94/Math.max(Math.abs(z),.00001));return [x*r,H+.06,z*r];};
 for(let i=0;i<64;i++){const a=i*Math.PI/32,b=(i+1)*Math.PI/32,k=rp.length/3;rp.push(domeR*Math.cos(a),H+.06,domeR*Math.sin(a),...rimPoint(a),...rimPoint(b),domeR*Math.cos(b),H+.06,domeR*Math.sin(b));ri.push(k,k+1,k+2,k,k+2,k+3);}
 B.VertexData.ComputeNormals(rp,ri,rn);const rd=new B.VertexData();rd.positions=rp;rd.indices=ri;rd.normals=rn;rd.applyToMesh(rimMesh);rimMesh.parent=root;rimMesh.material=d.materials.ivory;rimMesh.material.backFaceCulling=false;rimMesh.isPickable=false;
 const domePoint=(a,b)=>[domeR*Math.cos(a)*Math.sin(b),domeBase+domeRise*Math.cos(b),domeR*Math.sin(a)*Math.sin(b)];
 for(let i=0;i<16;i++){const a=i*Math.PI/8;
  for(let j=0;j<12;j++)rod('gold',domePoint(a,j*Math.PI/24),domePoint(a,(j+1)*Math.PI/24),.038,6);
 }
 for(const b of [.33,.66,1.0,1.33])ring('gold',0,domeBase+domeRise*Math.cos(b),0,domeR*Math.sin(b),.035,48);
 // Lightweight opaque tinted curved panes behind the metalwork; no transparent overdraw.
 const sky=new B.Mesh('emporium-glass-dome-panels',scene),v=[],n=[],ii=[];
 for(let i=0;i<32;i++)for(let j=0;j<12;j++){const a=i*Math.PI/16,a2=(i+1)*Math.PI/16,b=j*Math.PI/24,b2=(j+1)*Math.PI/24,pts=[domePoint(a,b),domePoint(a,b2),domePoint(a2,b2),domePoint(a2,b)],base=v.length/3;
  pts.forEach(p=>v.push(...p));ii.push(base,base+1,base+2,base,base+2,base+3);}
 B.VertexData.ComputeNormals(v,ii,n);const vert=new B.VertexData();vert.positions=v;vert.indices=ii;vert.normals=n;vert.applyToMesh(sky);sky.parent=root;sky.material=d.materials.glass;sky.material.backFaceCulling=false;sky.isPickable=false;
 // Ornate support columns and arched gallery detail.
 for(const x of [-6.3,6.3])for(const z of [-6.0,-1.7,4.75]){
  cylinder('mahogany',x,.18,z,.37,.26,14);cylinder('ivory',x,3.07,z,.23,5.58,18);for(let i=0;i<10;i++){const a=i*Math.PI/5;rod('cream2',[x+.216*Math.cos(a),.61,z+.216*Math.sin(a)],[x+.216*Math.cos(a),5.66,z+.216*Math.sin(a)],.020,6);}for(const y of [.48,5.84,6.01])cylinder('gold',x,y,z,.32,.20,12);box('wood',x,6.23,z,.72,.28,.72);
 }
 for(const x of [-7.5,7.5]){box('wood',x,4.46,-.2,2.3,.2,15.7);box('gold',x>0?6.37:-6.37,5.38,-.2,.10,.10,15.7);for(let z=-7.7;z<7.6;z+=.43)cylinder('wood',x>0?6.37:-6.37,4.99,z,.042,.74,8);}
 // Merchandise wall cabinetry, coloured shirts on hangers, folded tops, enamel stands and plush displays.
 const product=['navy','red','rose','green','purple','teal','cream2','blue'];
 function shelf(x,z,yaw,width=3.7){
  const P=(u,y,v)=>[x+Math.cos(yaw)*u+Math.sin(yaw)*v,y,z-Math.sin(yaw)*u+Math.cos(yaw)*v];
  const b=(k,u,y,v,w,h,d)=>{box(k,...P(u,y,v),w,h,d,yaw);};
  b('dark',0,2.02,-.38,width,3.94,.25);for(const side of [-1,1])b('wood',side*(width/2-.08),2.0,0,.16,3.97,.9);
  for(const y of [.33,1.13,2.07,3.02,3.98]){b('wood',0,y,0,width,.10,.91);b('gold',0,y,.46,width,.038,.055);}
  for(let row=0;row<3;row++)for(let i=0;i<8;i++){const u=-width/2+.32+i*(width-.64)/7,k=product[(i+3*row)%product.length],y=.41+row*.88;b(k,u,y+.16,.10,.31,.16,.48);b(k,u,y+.31,.10,.29,.12,.44);b('paper',u+.05,y+.35,.35,.12,.035,.05);}
  for(let i=0;i<7;i++){const u=-width/2+.35+i*(width-.7)/6,k=product[i];b(k,u,3.36,.10,.38,.48,.33);b('cream',u,3.36,.30,.13,.14,.025);}
  b('wood',0,4.09,0,width+.2,.20,.98);b('gold',0,4.20,.39,width+.21,.033,.09);
 }
 for(const s of [-1,1])for(const z of [-5.7,-1.8,2.1,6.0])shelf(s*8.65,z,s===1?-Math.PI/2:Math.PI/2,3.35);
 for(const x of [-6.0,-2,2,6])shelf(x,-7.9,0,3.65);
 // Freestanding garment racks with full silhouettes and brass hanger rails.
 for(const x of [-3.4,3.4]){
  box('wood',x,.15,.35,3.0,.18,.96);for(const s of [-1,1]){rod('gold',[x+s*1.35,.19,.35],[x+s*1.35,2.35,.35],.055);box('wood',x+s*1.35,.12,.35,.27,.16,.78);}
  rod('gold',[x-1.4,2.34,.35],[x+1.4,2.34,.35],.048);
  for(let i=0;i<7;i++){let xx=x-1.18+i*.39,k=product[(i+(x>0?2:0))%product.length];
   rod('gold',[xx,2.14,.34],[xx,2.32,.34],.019);box(k,xx,1.68,.35,.30,.91,.51);box(k,xx,1.98,.35,.36,.29,.78);box('ivory',xx,2.13,.35,.17,.10,.18);box('cream2',xx,1.25,.61,.26,.023,.025);box('cream2',xx,1.98,.75,.25,.027,.026);box('wood',xx,.92,.35,.27,.04,.48);}
 }
 for(const x of [-4.5,4.5]){
  box('wood',x,.52,3.3,2.8,.86,2.08);box('gold',x,.99,3.3,2.92,.065,2.16);
  for(let i=0;i<5;i++)for(const z of [2.91,3.7]){const xx=x-1.03+i*.52;box(product[(i+(z>3?2:0))%product.length],xx,1.08,z,.44,.15,.63);box('paper',xx,1.17,z,.13,.023,.18);}
 }
 cylinder('wood',0,.12,2.9,.66,.21,20);cylinder('mahogany',0,.50,2.9,.27,.72,16);cylinder('wood',0,.93,2.9,1.0,.15,24);ring('gold',0,1.01,2.9,.96,.028,28);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5,x=.59*Math.cos(a),z=2.9+.59*Math.sin(a);sphere('cream2',x,1.25,z,.21,1.3);sphere('cream2',x,1.55,z,.19);for(const s of [-1,1])sphere('cream2',x+s*.14,1.68,z,.08);sphere('dark',x,1.52,z+.15,.045);box('rose',x,1.34,z+.18,.17,.08,.05);}
 // Shop counter & fortune teller alcove, dialogue camera points towards both.
 for(const [x,z,w,k] of [[-4.9,-3.55,6.1,'green'],[4.7,-3.7,5.5,'purple']]){
  box('dark',x,.54,z,w,1.06,1.17);box('wood',x,1.11,z,w+.15,.13,1.29);box('gold',x,1.19,z,w+.04,.026,1.20);
  for(let i=0;i<5;i++){const xx=x-w/2+.57+i*(w-1.14)/4;box('wood',xx,.55,z+.62,.92,.70,.10);box('gold',xx,.55,z+.69,.79,.52,.035);box(k,xx,.55,z+.72,.70,.43,.035);}
 }
 box('gold',-6.2,1.37,-3.6,.78,.26,.48);box('dark',-6.2,1.56,-3.65,.58,.14,.30);
 const pinSigns=title('pinboard','COLLECTIBLE PINS','Browse at the counter');plane('pin-board',-4.8,2.96,-6.85,5.4,1.2,Math.PI,pinSigns);
 // Fortune booth with velvet drapery, hand-painted celestial signs and animated crystal.
 box('purple',4.7,3.86,-6.72,5.9,4.0,.25);for(const s of [-1,1]){
  const x=4.7+s*2.54;box('wood',x,2.74,-5.65,.32,5.25,.35);cylinder('gold',x,5.32,-5.65,.25,.20,12);
  for(let i=0;i<9;i++){const xx=x-s*i*.16;box('purple',xx,3.23,-6.22,.19,3.94,.14);if(i%2===0)box('violet',xx,3.23,-6.11,.075,3.8,.05);}
  rod('gold',[x,2.28,-6.06],[x-s*1.2,2.55,-6.06],.035);
 }
 arch('gold',4.7,4.92,-5.66,2.55,1.35,.085,0,28);box('purple',4.7,5.60,-6.28,5.0,.72,.3);plane('fortune-sign',4.7,5.49,-5.49,4.76,1.15,Math.PI,title('fortune','ESMERALDA','Fortunes · Good luck · Park magic','#553b68'));
 const stars=paint('fortune-stars',512,512,(c,w,h)=>{c.fillStyle='#452e61';c.fillRect(0,0,w,h);c.fillStyle='#d7b877';for(let i=0;i<42;i++){const x=19+(i*97)%474,y=18+(i*163)%474,r=3+(i%4)*2;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.35,y-r*.35);c.lineTo(x+r,y);c.lineTo(x+r*.35,y+r*.35);c.lineTo(x,y+r);c.lineTo(x-r*.35,y+r*.35);c.lineTo(x-r,y);c.lineTo(x-r*.35,y-r*.35);c.closePath();c.fill();}c.strokeStyle='#e9c981';c.lineWidth=4;c.beginPath();c.arc(255,255,145,0,2*Math.PI);c.stroke();});plane('celestial-backdrop',4.7,3.42,-6.51,4.97,3.55,Math.PI,stars);
 cylinder('gold',4.7,1.27,-3.62,.42,.16,18);cylinder('mahogany',4.7,1.38,-3.62,.30,.14,18);
 const orb=B.MeshBuilder.CreateSphere('esmeralda-crystal-ball',{diameter:.66,segments:20},scene);orb.parent=root;orb.position.set(4.7,1.75,-3.62);orb.material=new B.StandardMaterial('esmeralda-crystal-glow',scene);orb.material.diffuseColor=B.Color3.FromHexString('#9d9cdd');orb.material.emissiveColor=B.Color3.FromHexString('#7168b0');orb.material.specularPower=96;orb.isPickable=false;
 const orbit=[];for(let i=0;i<5;i++){const q=B.MeshBuilder.CreateSphere('esmeralda-fortune-spark',{diameter:.065,segments:6},scene);q.parent=root;q.material=d.materials.pearl;q.isPickable=false;orbit.push(q);}
 // Shop-front windows, grand door, chandeliers and category plaques.
 for(const s of [-1,1]){box('wood',s*5.7,2.92,Z-.21,5.9,4.58,.22);box('glass',s*5.7,3.0,Z-.38,5.48,4.1,.12);for(const xx of [s*5.7-1.62,s*5.7,s*5.7+1.62])box('wood',xx,3.0,Z-.48,.095,4.10,.11);box('wood',s*5.7,3.0,Z-.48,5.48,.11,.12);}
 box('wood',0,2.02,Z-.21,3.8,3.95,.24);box('glass',0,2.27,Z-.4,3.38,3.25,.09);box('wood',0,2.02,Z-.48,.12,3.8,.13);for(const s of [-1,1])box('gold',s*.18,1.48,Z-.55,.055,.26,.10);
 plane('exit-sign',0,4.69,Z-.53,3.9,1.2,0,title('exit','MAIN STREET','Sortie · Exit'));
 plane('shop-sign',-4.9,5.48,-6.54,5.8,1.25,Math.PI,title('brand','EMPORIUM','Clothing · Pins · Souvenirs'));
 for(const z of [-5.8,0,5.65]){rod('gold',[0,z===0?8.95:H,z],[0,5.52,z],.038);cylinder('gold',0,5.45,z,.22,.22,14);ring('gold',0,5.15,z,1.08,.06,24);for(let i=0;i<8;i++){const a=i*Math.PI/4,x=1.05*Math.cos(a),zz=z+1.05*Math.sin(a);rod('gold',[0,5.36,z],[x,5.12,zz],.04);rod('gold',[x,5.12,zz],[x,5.43,zz],.04);sphere('pearl',x,5.55,zz,.18,1.18);}}
 root.metadata={authored:true,dome:true,fortuneBooth:true,staticBatches:d.finish()};
 let phase=0;root.update=(dt,reduceMotion=false)=>{if(!root.isEnabled())return;if(!reduceMotion)phase+=dt;orb.material.emissiveColor.set(.32+.12*Math.sin(phase*1.4),.28+.1*Math.sin(phase*1.4),.56+.12*Math.sin(phase*1.4));orbit.forEach((q,i)=>{const a=phase*.7+i*Math.PI*2/5;q.position.set(4.7+.45*Math.cos(a),1.79+.22*Math.sin(a*2),-3.62+.45*Math.sin(a));});};
 root.setEnabled(false);return root;
}
