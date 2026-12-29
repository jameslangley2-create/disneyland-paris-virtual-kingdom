// Original material-batched Victorian bookshop; no reference photographs are embedded.
import {storyRoom,storyTables} from './layout.js?v=1';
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
export function buildStorybookRoom(scene){
 const B=BABYLON,root=new B.TransformNode('storybook-store-room',scene);root.position.set(storyRoom.x,0,storyRoom.z);
 const d=builder(scene,root,'storybook-',{
  cream:'#e9d6a9',warm:'#c5a87b',wood:'#805027',brown:'#513120',dark:'#382720',gold:['#c59c52',.30],green:'#36574b',rose:'#893d4a',navy:'#335477',teal:'#497f78',
  ochre:'#b78d40',paper:'#eee0bb',purple:'#70556e',red:'#a65b4c',globe:['#fff2c7',.1,.55],glass:['#93bbb7',.21,.09],slate:'#596c69'
 });
 const {box,cylinder,sphere,rod,arch,paint,plane,floor}=d,{halfW:X,halfD:Z,height:H}=storyRoom;
 const title=(name,line,sub)=>paint(name,512,160,(c,w,h)=>{c.fillStyle='#4c302c';c.fillRect(0,0,w,h);c.strokeStyle='#d9b478';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16);c.strokeRect(16,16,w-32,h-32);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff0c5';c.font='bold 44px Georgia';c.fillText(line,w/2,61,w-44);c.font='italic 25px Georgia';c.fillText(sub,w/2,118,w-40);});
 const parquet=paint('parquet',512,512,(c,w,h)=>{c.fillStyle='#674a34';c.fillRect(0,0,w,h);for(let z=0;z<8;z++)for(let x=-1;x<8;x++){const xx=x*64+(z%2)*32,yy=z*64;const k=(x+z*13+100)%5;c.fillStyle=['#ab8050','#b28a58','#946a46','#bd925d','#a77a55'][k];c.fillRect(xx+1,yy+1,62,62);for(let q=6;q<61;q+=11){c.strokeStyle='rgba(77,51,31,.18)';c.beginPath();c.moveTo(xx+2,yy+q);c.bezierCurveTo(xx+21,yy+q+2,xx+41,yy+q-1,xx+62,yy+q+1);c.stroke();}}});
 parquet.diffuseTexture.uScale=3;parquet.diffuseTexture.vScale=3;floor('parquet',0,0,X*2,Z*2,parquet,.04);
 const rug=paint('reading-carpet',512,512,(c,w,h)=>{
  c.fillStyle='#7e3b42';c.fillRect(0,0,w,h);c.strokeStyle='#c6a66c';c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);c.lineWidth=2;c.strokeRect(26,26,w-52,h-52);
  for(let y=44;y<h-30;y+=42)for(let x=44;x<w-30;x+=42){c.fillStyle='#9f5b51';c.beginPath();c.moveTo(x,y-13);c.lineTo(x+9,y);c.lineTo(x,y+13);c.lineTo(x-9,y);c.closePath();c.fill();c.fillStyle='#c39b67';c.fillRect(x-2,y-2,4,4);}
  c.strokeStyle='#d8bf81';c.lineWidth=4;c.beginPath();c.ellipse(w/2,h/2,112,77,0,0,Math.PI*2);c.stroke();
  c.strokeStyle='#b89661';c.lineWidth=2;for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.ellipse(w/2+62*Math.cos(a),h/2+40*Math.sin(a),25,10,a,0,Math.PI*2);c.stroke();}
 });floor('reading-carpet',0,1.05,5.6,5.4,rug,.055);
 for(const s of [-1,1]){
  box('cream',s*X,H/2,0,.3,H,2*Z+.3);box('cream',0,H/2,s*Z,2*X,H,.3);
  for(const y of [.20,1.19,4.0,5.95]){box('wood',s*(X-.21),y,0,.18,.13,2*Z);box('wood',0,y,s*(Z-.21),2*X,.13,.18);}
  box('green',s*(X-.21),.66,0,.10,1.08,2*Z);box('green',0,.66,s*(Z-.21),2*X,1.08,.10);
 }
 box('cream',0,H+.10,0,2*X+.4,.20,2*Z+.4);
 for(const x of [-5.2,0,5.2]){box('wood',x,H-.11,0,.28,.24,2*Z);for(const z of [-5.5,0,5.5])box('gold',x,H-.29,z,.42,.12,.42);}
 // Double-height bookshelves: dark timber, individually coloured gilt spines,
 // library ladders, carved piers, gallery railings and painted category plaques.
 const palette=['red','paper','navy','green','ochre','purple','rose','teal'];
 function bookshelf(cx,cz,yaw,w=3.0){
  const P=(u,y,v)=>[cx+Math.cos(yaw)*u+Math.sin(yaw)*v,y,cz-Math.sin(yaw)*u+Math.cos(yaw)*v];
  const b=(k,u,y,v,ww,h,dd)=>{const p=P(u,y,v);box(k,...p,ww,h,dd,yaw);};
  b('dark',0,2.92,-.38,w,5.55,.25);
  for(const side of [-1,1]){b('wood',side*(w/2-.08),2.86,0,.16,5.38,.84);b('gold',side*(w/2-.08),5.52,.09,.25,.12,.85);}
  for(let row=0;row<7;row++){
   const y=.23+row*.72;b('wood',0,y,0,w,.10,.82);b('gold',0,y,.43,w,.029,.06);
   for(let i=0;i<13;i++){
    const u=-w/2+.22+i*(w-.44)/13,h=.42+((i*7+row*3)%5)*.049,col=palette[(i*3+row*2)%palette.length];
    b(col,u,y+.06+h/2,.11,.15,h,.37);
    b('gold',u,y+.15,.30,.12,.023,.015);b('gold',u,y+h-.02,.30,.12,.018,.015);
   }
  }
  b('wood',0,5.45,0,w,.17,.96);b('wood',0,5.61,.02,w+.10,.15,.92);b('gold',0,5.70,.46,w+.14,.04,.08);
 }
 for(const side of [-1,1])for(const z of [-5.0,-1.7,1.6,4.9])bookshelf(side*7.03,z,side===1?-Math.PI/2:Math.PI/2,3.15);
 for(const x of [-4.4,-1.47,1.47,4.4])bookshelf(x,-7.12,0,2.8);
 // Gallery above the shelf bays, visible decorative balustrade.
 for(const s of [-1,1]){
  box('wood',s*6.7,3.91,-.6,1.55,.19,13.9);box('wood',s*5.92,4.84,-.6,.12,.12,13.9);box('gold',s*5.92,4.16,-.6,.12,.07,13.9);
  for(let z=-7.2;z<=6.1;z+=.43){cylinder('wood',s*5.92,4.50,z,.037,.68,6,.75);sphere('gold',s*5.92,4.49,z,.052);}
 }
 // Central reading/display table and merchandise remain scenery; shop sales
 // are displayed around the room; the pin is purchased through Clara.
 const table=storyTables[0];cylinder('wood',table.x,.14,table.z,.70,.17,20);cylinder('dark',table.x,.28,table.z,.53,.12,20,.76);cylinder('wood',table.x,.46,table.z,.31,.26,14,.68);sphere('wood',table.x,.59,table.z,.28,1.14);cylinder('dark',table.x,.79,table.z,.23,.25,16,1.55);cylinder('wood',table.x,1.0,table.z,table.r,.14,24);cylinder('gold',table.x,1.08,table.z,1.19,.025,24);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,x=.78*Math.cos(a),z=table.z+.78*Math.sin(a);box(palette[i],x,1.13,z,.31,.093,.44,a);box('paper',x,1.18,z,.29,.025,.40,a);}
 for(const s of [-1,1]){box('wood',s*4.4,.52,3.6,2.3,.86,1.3);box('gold',s*4.4,.99,3.6,2.36,.07,1.36);for(let i=0;i<6;i++){box(palette[i],s*4.4-.85+i*.34,1.06,3.6,.27,.06,.50);box('paper',s*4.4-.85+i*.34,1.10,3.6,.24,.025,.47);}}
 // Service desk in a clear camera line.
 box('dark',0,.52,-3.15,6.6,1.02,1.1);box('wood',0,1.04,-3.15,6.75,.16,1.2);box('gold',0,1.14,-3.15,6.55,.034,1.12);
 for(const x of [-2.55,-1.28,0,1.28,2.55]){box('wood',x,.52,-2.57,1.05,.66,.09);box('gold',x,.52,-2.50,.86,.50,.03);box('green',x,.52,-2.47,.77,.41,.035);}
 box('gold',2.1,1.30,-3.15,.66,.24,.38);box('dark',2.1,1.46,-3.23,.49,.10,.26);
 // Small counter merchandise display, matching the original collectible.
 const pinDisplay=paint('shop-pin-display',256,256,(c,w,h)=>{
  c.fillStyle='#3d574d';c.fillRect(0,0,w,h);c.strokeStyle='#d8b778';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.strokeRect(16,16,w-32,h-32);
  c.fillStyle='#e5c58a';c.beginPath();c.moveTo(128,39);c.lineTo(184,59);c.lineTo(180,126);c.quadraticCurveTo(175,161,128,179);c.quadraticCurveTo(81,161,76,126);c.lineTo(72,59);c.closePath();c.fill();
  c.fillStyle='#88494e';c.beginPath();c.moveTo(84,76);c.quadraticCurveTo(105,69,128,85);c.quadraticCurveTo(151,69,172,76);c.lineTo(172,142);c.quadraticCurveTo(151,132,128,150);c.quadraticCurveTo(105,132,84,142);c.closePath();c.fill();
  c.fillStyle='#fff0ca';c.beginPath();c.moveTo(90,82);c.quadraticCurveTo(110,77,128,92);c.quadraticCurveTo(146,77,166,82);c.lineTo(166,135);c.quadraticCurveTo(146,129,128,143);c.quadraticCurveTo(110,129,90,135);c.closePath();c.fill();
  c.strokeStyle='#aa8851';c.lineWidth=2;c.beginPath();c.moveTo(128,92);c.lineTo(128,143);c.stroke();
  c.textAlign='center';c.fillStyle='#fff0c8';c.font='bold 21px Georgia';c.fillText('EXCLUSIVE PIN',128,205);c.font='bold 17px Georgia';c.fillText('100 PARK COINS',128,228);
 });
 box('wood',-2.0,1.55,-3.15,.81,.81,.18);plane('souvenir-display',-2.0,1.55,-3.03,.75,.75,Math.PI,pinDisplay);
 // Tall entrance glass, front signage and old-fashioned pendant lanterns.
 for(const s of [-1,1]){box('green',s*4.9,2.55,Z-.23,4.0,3.6,.12);box('glass',s*4.9,2.81,Z-.34,3.7,2.71,.08);for(const x of [s*4.9-.92,s*4.9+.92])box('wood',x,2.8,Z-.39,.085,2.72,.09);box('wood',s*4.9,2.8,Z-.39,3.8,.08,.09);}
 box('wood',0,1.79,Z-.20,3.45,3.48,.21);box('glass',0,2.05,Z-.35,3.05,2.66,.10);box('wood',0,2.02,Z-.42,.11,3.4,.12);for(const s of [-1,1])box('gold',s*.16,1.35,Z-.47,.07,.23,.10);
 plane('exit-sign',0,4.13,Z-.41,3.3,1.01,0,title('exit','TOWN SQUARE','Sortie · Exit'));
 for(const z of [-4.9,.2,5.0]){
  rod('gold',[0,H-.2,z],[0,4.88,z],.035);cylinder('gold',0,4.83,z,.20,.18,12);
  for(let k=0;k<6;k++){const a=k*Math.PI/3,x=.86*Math.cos(a),zz=z+.86*Math.sin(a);rod('gold',[0,4.70,z],[x,4.45,zz],.045);rod('gold',[x,4.45,zz],[x,4.69,zz],.045);sphere('globe',x,4.80,zz,.19,1.4);}
 }
 const signs=title('brand','THE STORYBOOK STORE','Books · Stationery · Collectibles');
 plane('above-counter',0,5.84,-6.52,6.6,1.38,Math.PI,signs);
 const category=title('category','TALES & ADVENTURES','A Victorian library');
 plane('gallery-label',-5.76,5.66,.8,2.8,.87,-Math.PI/2,category);
 root.metadata={authored:true,library:true,staticBatches:d.finish()};
 root.setEnabled(false);return root;
}
