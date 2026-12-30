// Original Paris-inspired ground-floor hall, visible left staircase and
// independent rock entrance on the west side of the castle.
import {castleHall,galleryStairSolid,merlinDisplays,dragonWestPath,dragonWestEntry} from './ground-layout.js?v=hall1';
export function buildCastleGroundFloor(scene,shadows){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,root=new B.TransformNode('castle-ground-floor',scene),groups=new Map(),mats={},compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 for(const [k,c] of Object.entries({stone:'#bcb2a0',ivory:'#e0d0ad',base:'#a39583',gold:'#cba466',iron:'#4b4940',oak:'#664738',wood:'#947252',navy:'#314e68',burgundy:'#8c5052',green:'#436753',glass:'#a9c9c8',crystal:'#d2e6dd',amber:'#dcb785',lamp:'#ffe6b4',dark:'#2c3030',rock:'#777d71',rock2:'#8e9082',tile1:'#b9ad96',tile2:'#c9bca3',tile3:'#b1a28d',tile4:'#c0b09b',grout:'#918774'})){
  const m=mats[k]=new B.StandardMaterial('castle-ground-'+k,scene);m.diffuseColor=B.Color3.FromHexString(c);m.specularColor.set(...(['crystal','glass','gold'].includes(k)?[.55,.50,.42]:[.08,.075,.06]));m.specularPower=48;if(k==='lamp')m.emissiveColor.set(.65,.4,.14);
 }
 function put(o,k,x,y,z){o.position.set(x,y,z);o.parent=root;o.material=mats[k];o.isPickable=false;o.receiveShadows=true;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);return o;}
 function box(k,x,y,z,w,h,d){return put(M.CreateBox('castle-ground-'+k,{width:w,height:h,depth:d},scene),k,x,y,z);}
 function cyl(k,x,y,z,r,h,n=12,top=r){return put(M.CreateCylinder('castle-ground-'+k,{height:h,diameterBottom:r*2,diameterTop:top*2,tessellation:n},scene),k,x,y,z);}
 function ball(k,x,y,z,rx,ry=rx,rz=rx){const m=put(M.CreateSphere('castle-ground-'+k,{diameter:1,segments:compact?4:6},scene),k,x,y,z);m.scaling.set(rx*2,ry*2,rz*2);return m;}
 function rod(k,a,b,r){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),m=cyl(k,...A.add(D.scale(.5)).asArray(),r,D.length(),8);m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),D.normalize(),new B.Quaternion());return m;}
 function label(name,title,sub,x,y,z,w,h,yaw=0,bg='#374f63'){
  const t=new B.DynamicTexture('castle-ground-'+name+'-art',{width:768,height:224},scene,true),c=t.getContext();c.fillStyle=bg;c.fillRect(0,0,768,224);c.strokeStyle='#d0ab70';c.lineWidth=6;c.strokeRect(6,6,756,212);c.lineWidth=2;c.strokeRect(17,17,734,190);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffedc5';c.font='bold 47px Georgia';c.fillText(title,384,80,715);c.font='25px Georgia';c.fillText(sub,384,152,715);t.update();const m=new B.StandardMaterial('castle-ground-'+name+'-label',scene);m.diffuseTexture=t;m.emissiveColor.set(.26,.23,.18);m.backFaceCulling=false;const plane=M.CreatePlane(name,{width:w,height:h},scene);plane.parent=root;plane.position.set(x,y,z);plane.rotation.y=yaw;plane.material=m;plane.isPickable=false;
 }
 const z0=castleHall.startZ,z1=castleHall.endZ,mid=(z0+z1)/2,D=z0-z1,W=castleHall.halfW;
 // Original pale geometric flagstones and a restrained red/gold border.
 const tex=new B.DynamicTexture('castle-hall-flagstone',512,scene,true),c=tex.getContext();c.fillStyle='#aca491';c.fillRect(0,0,512,512);
 for(let j=0;j<8;j++)for(let i=-1;i<8;i++){const x=i*64+j%2*32,y=j*64;const fill=['#c4b8a4','#bcb19e','#cbbda6','#b6ae9e'][(i+j*3+12)%4];c.fillStyle=fill;c.fillRect(x+1,y+1,62,62);c.fillStyle='#dcccb7';c.fillRect(x+2,y+2,59,1);c.fillStyle='#a49986';c.fillRect(x+2,y+61,59,1);}
 tex.update();tex.uScale=3;tex.vScale=4;const fm=new B.StandardMaterial('castle-hall-floor-mat',scene);fm.diffuseTexture=tex;fm.specularColor.set(.06,.06,.06);const floor=M.CreateGround('castle-hall-original-flagstones',{width:W*2+.12,height:D},scene);floor.parent=root;floor.position.set(0,.151,mid);floor.material=fm;floor.receiveShadows=true;floor.isPickable=false;
 // Bevel-like individual flagstones with narrow joints, including subtle
 // tonal variation on the central walk. Batches keep draw calls small.
 for(let j=0;j<17;j++)for(let i=0;i<12;i++){
  const X=-W+(i+.5)*W/6,Z=z1+(j+.5)*D/17;
  const k='tile'+(1+(i*13+j*7+i*j)%4);
  box(k,X,.160,Z,W/6-.032,.027,D/17-.033);
 }
 for(const s of [-1,1]){
  box('base',s*(W+.11),3.35,mid,.40,6.7,D);box('ivory',s*(W-.08),.22,mid,.20,.36,D);box('ivory',s*(W-.08),3.65,mid,.26,.17,D);
  box('burgundy',s*2.27,.181,mid,.14,.015,D-.30);box('gold',s*2.42,.181,mid,.055,.017,D-.30);
  for(const z of [z0,z1]){
   box('stone',s*4.48,3.20,z,3.62,6.4,.37);box('ivory',s*2.69,1.89,z,.26,3.75,.38);
   const side=z===z0?-1:1;
   for(let y=.50;y<5.9;y+=.57){box('base',s*4.48,y,z+side*.194,3.57,.023,.026);for(let j=0;j<3;j++){const X=s*(3.06+j*1.02+((Math.round(y*10)%2)*.28));if(Math.abs(X)<6.10)box('base',X,y+.28,z+side*.195,.023,.55,.026);}}
   for(let q=0;q<3;q++)box('ivory',s*2.71,3.68+q*.13,z+side*.21,.36-q*.05,.125,.32);
  }
  for(const z of [-74.3,-75.9,-87.05]){
   const X=s*(W-.25);cyl('base',X,.19,z,.29,.28);cyl('ivory',X,2.15,z,.17,3.69,12,.125);cyl('gold',X,4.01,z,.23,.18);cyl('ivory',X,4.16,z,.31,.15);
   if(z!==-74.3){rod('iron',[X,2.14,z],[X-s*.30,2.57,z],.035);cyl('iron',X-s*.30,2.65,z,.13,.12,8);cyl('lamp',X-s*.30,2.85,z,.11,.26,8);cyl('iron',X-s*.30,3.03,z,.17,.10,8,0);}
  }
 }
 // Cross-ribbed stone ceiling with an ivory cornice and central bosses.
 const n=compact?12:18,arc=(a,z)=>[W*Math.cos(a),4.1+2.88*Math.sin(a),z];
 for(let i=0;i<n;i++){const a=i*Math.PI/n,b=(i+1)*Math.PI/n;const A=arc(a,z0),D0=arc(a,z1),C=arc(b,z1),E=arc(b,z0);const positions=[...A,...D0,...C,...E],indices=[0,1,2,0,2,3,2,1,0,3,2,0],normals=[];B.VertexData.ComputeNormals(positions,indices.slice(0,6),normals);const mesh=new B.Mesh('castle-ground-vault-panel',scene),vd=new B.VertexData();vd.positions=positions;vd.indices=indices;vd.normals=normals;vd.uvs=[0,0,0,1,1,1,1,0];vd.applyToMesh(mesh);put(mesh,'stone',0,0,0);}
 for(const z of [-73.62,-77.55,-82.25,-87.57]){
  for(let i=0;i<n;i++)rod('ivory',arc(i*Math.PI/n,z),arc((i+1)*Math.PI/n,z),.083);
  ball('gold',0,6.83,z,.18,.15,.18);
 }
 for(const z of [-76.3,-84.1]){rod('iron',[0,6.88,z],[0,5.68,z],.04);for(let i=0;i<10;i++){const a=i*Math.PI/5,b=(i+1)*Math.PI/5,x=.84*Math.cos(a),Z=z+.84*Math.sin(a);rod('iron',[x,5.63,Z],[.84*Math.cos(b),5.63,z+.84*Math.sin(b)],.055);rod('gold',[0,5.76,z],[x,5.63,Z],.033);cyl('lamp',x,5.79,Z,.055,.23,8);}}
 // Broad real staircase at the left of the ground-floor hall.
 // The first steps are reachable before the transfer trigger; the elevated
 // upper gallery is a separate room, keeping the original flat-floor game.
 const stair=galleryStairSolid,x=stair.x,front=stair.z+stair.halfD,steps=12,run=.31;
 for(let i=0;i<steps;i++){
  const h=.17*(i+1),z=front-run*(i+.5);
  box('stone',x,h/2,z,2.55,h,run+.03);box('ivory',x,h-.014,z+run*.30,2.57,.065,.105);
  for(const s of [-1,1])if(i%2===0){const sx=x+s*1.18;cyl('ivory',sx,h+.38,z,.05,.76,8);ball('gold',sx,h+.79,z,.075,.07,.075);}
 }
 for(const s of [-1,1]){
  const X=x+s*1.25;rod('oak',[X,.91,front-.05],[X,2.90,front-run*steps],.078);
  cyl('ivory',X,.42,front+.16,.16,.80,12);ball('gold',X,.88,front+.16,.135,.12,.135);
 }
 box('stone',x,1.02,front-run*steps-.16,2.65,2.04,.37);
 box('dark',x,3.56,front-run*steps-.35,2.13,3.0,.18);
 // Real visible stairs, not the old unmarked door embedded in the corridor.
 for(let i=0;i<18;i++){const a=i*Math.PI/18,b=(i+1)*Math.PI/18;rod('ivory',[x+1.25*Math.cos(a),3.63+1.35*Math.sin(a),front-run*steps-.13],[x+1.25*Math.cos(b),3.63+1.35*Math.sin(b),front-run*steps-.13],.11);}
 label('gallery-upstairs-direction','GALERIE DU CHÂTEAU','↑  CASTLE GALLERY · UPSTAIRS',x,3.89,front+.45,3.08,.89,Math.PI);
 for(const s of [-1,1]){box('ivory',x+s*1.24,3.04,front-run*steps-.12,.23,1.25,.19);box('gold',x+s*1.24,3.64,front-run*steps-.10,.29,.12,.22);}
 // Heraldic banners and narrow ornamental pilasters dress the stone hall.
 for(const s of [-1,1])for(const Z of [-75.05,-86.32]){
  const X=s*6.025;
  box('navy',X,4.56,Z,.06,1.22,.80);box('gold',X-s*.040,5.20,Z,.068,.075,.92);
  box('gold',X-s*.040,3.94,Z,.068,.075,.92);box('gold',X-s*.047,4.56,Z,.043,.60,.10);
  box('gold',X-s*.052,4.55,Z,.041,.10,.49);ball('gold',X-s*.075,4.55,Z,.035,.16,.16);
 }

 // Open Merlin alcove behind the stair, displaying crystal pieces, curios
 // and books. No imaginary extra shop is carved into the gallery upstairs.
 const long=merlinDisplays[0],back=merlinDisplays[1],island=merlinDisplays[2];
 for(const b of [long,back,island]){
  box('wood',b.x,.45,b.z,b.halfW*2,.90,b.halfD*2);box('oak',b.x,.96,b.z,b.halfW*2+.12,.13,b.halfD*2+.12);
  for(let j=0;j<(b===long?9:b===back?5:3);j++){
   const X=b===long?b.x:b.x-b.halfW+.21+j*(2*b.halfW-.42)/Math.max(1,(b===back?4:2)),Z=b===long?b.z-b.halfD+.25+j*(2*b.halfD-.50)/8:b.z;
   cyl('gold',X,1.06,Z,.11,.10,8);
   if(j%3===0){cyl('crystal',X,1.29,Z,.11,.42,6,.02);ball('glass',X,1.52,Z,.12,.16,.12);}
   else if(j%3===1){ball('glass',X,1.24,Z,.15,.16,.15);cyl('crystal',X,1.43,Z,.055,.15,8);}
   else{cyl('amber',X,1.21,Z,.12,.29,8,.08);ball('gold',X,1.42,Z,.065,.05,.065);}
  }
 }
 for(const z of [-83.0,-85.9]){box('oak',6.0,2.05,z,.22,1.8,1.55);for(let j=0;j<3;j++){box('wood',5.87,1.42+j*.49,z,.28,.075,1.52);for(let i=0;i<4;i++)box(i%2?'navy':'burgundy',5.79,1.58+j*.49,z-.48+i*.29,.17,.27,.20);}}
 label('merlin-enchanteur-sign','MERLIN L’ENCHANTEUR','CRISTAL · CURIOSITÉS',5.88,3.22,-84.0,3.12,.82,Math.PI/2,'#413e55');
 label('castle-passage-fantasyland','FANTASYLAND','↑  COUR DU CHÂTEAU',0,4.25,z1+.29,3.05,.63,Math.PI);
 // Independent west-side cave threshold, facing approaching plaza guests.
 const wx=dragonWestPath.x,wz=dragonWestPath.z1-.24;
 box('dark',wx,1.67,wz-.15,2.88,3.34,.14);
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){const zz=wz-(j%2)*.28,X=wx+s*(1.54+.13*(j%3));const rock=ball(j%2?'rock':'rock2',X,.38+j*.66,zz,.55+.06*(j%2),.49,.47);rock.rotation.z=s*.13;}
  rod('iron',[wx+s*1.15,1.27,wz+.09],[wx+s*1.15,1.92,wz+.21],.043);cyl('lamp',wx+s*1.15,1.89,wz+.27,.103,.26,8);cyl('iron',wx+s*1.15,2.06,wz+.27,.15,.11,8,0);
 }
 for(let i=0;i<16;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;rod(i%2?'rock':'rock2',[wx+1.48*Math.cos(a),2.51+1.18*Math.sin(a),wz+.10],[wx+1.48*Math.cos(b),2.51+1.18*Math.sin(b),wz+.10],.30);}
 label('dragon-west-cave-label','LA TANIÈRE DU DRAGON','THE DRAGON’S LAIR',wx,3.94,wz+.25,3.15,.84,Math.PI,'#394a40');
 // A modest direction board by the actual fork, clear of the path.
 box('oak',wx+2.11,.80,-65.30,.14,1.60,.15);
 label('dragon-west-wayfinding','LA TANIÈRE DU DRAGON','↑  ENTRÉE / ENTRANCE',wx+2.11,1.78,-65.30,2.35,.70,Math.PI,'#394a40');
 for(const [k,ms] of groups){const m=B.Mesh.MergeMeshes(ms,true,true);if(m){m.name='castle-ground-'+k+'-batch';m.parent=root;m.isPickable=false;m.receiveShadows=true;}}
 root.metadata={groundFloor:true,stairs:true,merlinAlcove:true,westDragonEntrance:true,authored:true};return root;
}
