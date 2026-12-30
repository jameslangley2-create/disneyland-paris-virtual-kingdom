// Original Paris-inspired ground-floor hall, visible left staircase and
// independent rock entrance on the west side of the castle.
import {castleHall,galleryStairSolid,merlinDisplays,dragonWestPath,dragonWestEntry,groundBoutiqueEntry} from './ground-layout.js?v=hall1';
export function buildCastleGroundFloor(scene,shadows){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,root=new B.TransformNode('castle-ground-floor',scene),groups=new Map(),mats={},compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 for(const [k,c] of Object.entries({stone:'#bcb2a0',ivory:'#e0d0ad',base:'#a39583',gold:'#cba466',iron:'#4b4940',oak:'#664738',wood:'#947252',navy:'#314e68',burgundy:'#8c5052',green:'#436753',glass:'#a9c9c8',crystal:'#d2e6dd',amber:'#dcb785',lamp:'#ffe6b4',dark:'#2c3030',rock:'#777d71',rock2:'#8e9082',tile1:'#b9ad96',tile2:'#c9bca3',tile3:'#b1a28d',tile4:'#c0b09b',grout:'#a89b86',masonryJoint:'#aaa18f',doorOak:'#6e4932',doorWalnut:'#80573b',doorShadow:'#4e3529',doorIron:'#414245',vault:'#c5bbaa'})){
  const m=mats[k]=new B.StandardMaterial('castle-ground-'+k,scene);m.diffuseColor=B.Color3.FromHexString(c);m.specularColor.set(...(['crystal','glass','gold'].includes(k)?[.55,.50,.42]:[.08,.075,.06]));m.specularPower=48;if(k==='lamp')m.emissiveColor.set(.65,.4,.14);
 }
 function put(o,k,x,y,z){o.position.set(x,y,z);o.parent=root;o.material=mats[k];o.isPickable=false;o.receiveShadows=true;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);return o;}
 function box(k,x,y,z,w,h,d){return put(M.CreateBox('castle-ground-'+k,{width:w,height:h,depth:d},scene),k,x,y,z);}
 function cyl(k,x,y,z,r,h,n=12,top=r){return put(M.CreateCylinder('castle-ground-'+k,{height:h,diameterBottom:r*2,diameterTop:top*2,tessellation:n},scene),k,x,y,z);}
 function ball(k,x,y,z,rx,ry=rx,rz=rx){const m=put(M.CreateSphere('castle-ground-'+k,{diameter:1,segments:compact?4:6},scene),k,x,y,z);m.scaling.set(rx*2,ry*2,rz*2);return m;}
 function rod(k,a,b,r){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),m=cyl(k,...A.add(D.scale(.5)).asArray(),r,D.length(),8);m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),D.normalize(),new B.Quaternion());return m;}
 // Original planar/quadrilateral geometry. Babylon's normals are derived
 // from each face except the hall vault, which uses analytic inward normals.
 function poly(k,points){
  const positions=points.flat(),indices=[0,1,2,0,2,3,2,1,0,3,2,0],normals=[];
  B.VertexData.ComputeNormals(positions,indices.slice(0,6),normals);
  const o=new B.Mesh('castle-ground-shaped-'+k,scene),vd=new B.VertexData();
  vd.positions=positions;vd.indices=indices;vd.normals=normals;vd.uvs=[0,0,0,1,1,1,1,0];
  vd.applyToMesh(o);return put(o,k,0,0,0);
 }
 // Four-sided stone block with a very shallow flat bevel. Its face remains
 // level with the surrounding walk, avoiding wobbly or exaggerated joints.
 function flagstone(k,x,y,z,w,d){
  const bevel=.010,h=.026,topY=y+h/2,baseY=y-h/2;
  const verts=[[-w/2,baseY,-d/2],[w/2,baseY,-d/2],[w/2,baseY,d/2],[-w/2,baseY,d/2],
   [-w/2,topY-bevel,-d/2],[w/2,topY-bevel,-d/2],[w/2,topY-bevel,d/2],[-w/2,topY-bevel,d/2],
   [-w/2+bevel,topY,-d/2+bevel],[w/2-bevel,topY,-d/2+bevel],[w/2-bevel,topY,d/2-bevel],[-w/2+bevel,topY,d/2-bevel]];
  const pos=[],ix=[],uv=[];
  function face(a,b,c,q){const j=pos.length/3;for(const i of [a,b,c,q]){const [X,Y,Z]=verts[i];pos.push(x+X,Y,z+Z);uv.push((X+w/2)/w,(Z+d/2)/d);}ix.push(j,j+1,j+2,j,j+2,j+3);}
  for(let i=0;i<4;i++){const j=(i+1)%4;face(i,j,j+4,i+4);face(i+4,j+4,j+8,i+8);}
  face(8,9,10,11);
  const norm=[];B.VertexData.ComputeNormals(pos,ix,norm);
  const m=new B.Mesh('castle-ground-beveled-'+k,scene),v=new B.VertexData();v.positions=pos;v.indices=ix;v.normals=norm;v.uvs=uv;v.applyToMesh(m);put(m,k,0,0,0);
 }
 function label(name,title,sub,x,y,z,w,h,yaw=0,bg='#374f63'){
  const t=new B.DynamicTexture('castle-ground-'+name+'-art',{width:768,height:224},scene,true),c=t.getContext();c.fillStyle=bg;c.fillRect(0,0,768,224);c.strokeStyle='#d0ab70';c.lineWidth=6;c.strokeRect(6,6,756,212);c.lineWidth=2;c.strokeRect(17,17,734,190);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffedc5';c.font='bold 47px Georgia';c.fillText(title,384,80,715);c.font='25px Georgia';c.fillText(sub,384,152,715);t.update();const m=new B.StandardMaterial('castle-ground-'+name+'-label',scene);m.diffuseTexture=t;m.emissiveColor.set(.26,.23,.18);m.backFaceCulling=false;const plane=M.CreatePlane(name,{width:w,height:h},scene);plane.parent=root;plane.position.set(x,y,z);plane.rotation.y=yaw;plane.material=m;plane.isPickable=false;
 }
 const z0=castleHall.startZ,z1=castleHall.endZ,mid=(z0+z1)/2,D=z0-z1,W=castleHall.halfW;
 // A single solid-coloured mortar substrate under properly aligned,
 // lightly beveled individual limestone flagstones. No competing tiled
 // texture shines through the narrow joints.
 const floor=M.CreateGround('castle-hall-original-flagstones',{width:W*2+.12,height:D},scene);
 floor.parent=root;floor.position.set(0,.150,mid);floor.material=mats.grout;floor.receiveShadows=true;floor.isPickable=false;
 const stoneTex=new B.DynamicTexture('castle-original-subtle-limestone',128,scene,true),tc=stoneTex.getContext();
 tc.fillStyle='#e1dbcf';tc.fillRect(0,0,128,128);
 let seed=91235;const noise=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return(seed>>>0)/4294967296;};
 for(let j=0;j<550;j++){const a=.012+noise()*.045;tc.fillStyle=j%3?'rgba(74,59,40,'+a+')':'rgba(255,255,242,'+a+')';tc.fillRect(noise()*128,noise()*128,1+noise()*2,1+noise()*3);}
 stoneTex.update();for(const k of ['tile1','tile2','tile3','tile4'])mats[k].diffuseTexture=stoneTex;
 for(let j=0;j<17;j++)for(let i=0;i<12;i++){
  const X=-W+(i+.5)*W/6,Z=z1+(j+.5)*D/17;
  const k='tile'+(1+(i*13+j*7+i*j)%4);
  flagstone(k,X,.160,Z,W/6-.022,D/17-.022);
 }
 for(const s of [-1,1]){
  const nicheLo=groundBoutiqueEntry.z-2.69,nicheHi=groundBoutiqueEntry.z+2.69;
  const wallBand=(k,y,h,x,w)=>{if(s>0){box(k,x,y,mid,w,h,D);return;}for(const [a,b] of [[z1,nicheLo],[nicheHi,z0]])box(k,x,y,(a+b)/2,w,h,b-a);};
  wallBand('stone',2.06,4.12,s*(W+.11),.40);
  if(s<0){box('stone',-W-.65,2.06,groundBoutiqueEntry.z,.22,4.12,nicheHi-nicheLo);box('stone',-W-.24,3.65,groundBoutiqueEntry.z,.64,.94,nicheHi-nicheLo);for(const z of [nicheLo,nicheHi])box('ivory',-W-.16,1.90,z,.52,3.80,.17);}
  box('ivory',s*(W-.08),.22,mid,.20,.36,D);box('ivory',s*(W-.08),3.65,mid,.26,.17,D);
  // The cornice physically meets the elliptical spring line. Shallow
  // staggered ashlar joints soften the large wall surfaces.
  box('base',s*(W-.025),4.02,mid,.25,.24,D);
  box('ivory',s*(W-.065),4.11,mid,.27,.10,D);
  for(let row=0;row<6;row++){
   const y=.57+row*.56,X=s*(W-.097);
   if(s>0)box('masonryJoint',X,y,mid,.024,.018,D-.15);else for(const [a,b] of [[z1+.075,nicheLo],[nicheHi,z0-.075]])box('masonryJoint',X,y,(a+b)/2,.024,.018,b-a);
   for(let zz=z1+.32+(row%2)*.57;zz<z0-.30;zz+=1.16)if(s>0||zz<nicheLo||zz>nicheHi)box('masonryJoint',X,y+.28,zz,.024,.54,.016);
  }
  box('burgundy',s*2.27,.181,mid,.14,.015,D-.30);box('gold',s*2.42,.181,mid,.055,.017,D-.30);
  for(const z of [z0,z1]){
   const inward=z===z0?-1:1,F=z+inward*.17;
   // Close the complete junction between the broad hall vault and the
   // narrow approach tunnel. Each spandrel follows both actual arch curves.
   const outY=u=>4.10+2.88*Math.sqrt(Math.max(0,1-(u/W)**2));
   // Exact pointed Gothic profile shared with the neighbouring narrow
   // vestibule in castle.js: a 60-degree circular arc each half.
   const pointed=(u,r,h)=>3.47+h*Math.sqrt(Math.max(0,1-((Math.abs(u)+r)/(2*r))**2))/(Math.sqrt(3)/2);
   const inY=u=>pointed(u,2.59,2.75);
   const strips=compact?14:22;
   for(const [lo,hi,arch] of [[0,2.59,true],[2.59,W,false]]){
    for(let i=0;i<strips;i++){
     const u=lo+(hi-lo)*i/strips,v=lo+(hi-lo)*(i+1)/strips;
     const P=[s*u,arch?inY(u):.15,F],Q=[s*v,arch?inY(v):.15,F],R=[s*v,outY(v),F],T=[s*u,outY(u),F];
     const order=(s*inward<0)?[P,Q,R,T]:[T,R,Q,P];poly('stone',order);
     const back=order.map(v=>[v[0],v[1],z]);poly('stone',back.slice().reverse());
     const pb=[P[0],P[1],z],qb=[Q[0],Q[1],z],rb=[R[0],R[1],z],tb=[T[0],T[1],z];
     // A capped reveal physically closes the thickness at the Gothic
     // inner edge, and the outer edge meets the barrel vault without gaps.
     if(arch)poly('ivory',s*inward>0?[P,Q,qb,pb]:[pb,qb,Q,P]);
     poly('stone',s*inward>0?[T,R,rb,tb]:[tb,rb,R,T]);
    }
   }
   // Cream stone surrounds carry through to the vestibule, so the wall
   // ends cleanly at the arch instead of stopping in an exposed square.
   box('ivory',s*2.69,1.83,F,.22,3.62,.31);
   box('base',s*2.70,.28,F,.35,.27,.37);box('ivory',s*2.70,3.43,F,.35,.18,.35);
   const rings=compact?14:22;
   for(let i=0;i<rings;i++){
    const a=i*Math.PI/3/rings,b=(i+1)*Math.PI/3/rings;
    const p=[s*(-2.59+5.18*Math.cos(a)),3.47+2.75*Math.sin(a)/(Math.sqrt(3)/2),F+inward*.025],q=[s*(-2.59+5.18*Math.cos(b)),3.47+2.75*Math.sin(b)/(Math.sqrt(3)/2),F+inward*.025];
    const r=[s*(-2.79+5.58*Math.cos(b)),3.47+2.91*Math.sin(b)/(Math.sqrt(3)/2),F+inward*.025],t=[s*(-2.79+5.58*Math.cos(a)),3.47+2.91*Math.sin(a)/(Math.sqrt(3)/2),F+inward*.025];
    poly(i%4===0?'base':'ivory',(s*inward>0)?[p,q,r,t]:[t,r,q,p]);
   }
   // Staggered masonry joints are limited to the shoulder and never cross
   // the opening, cornice or curved vault.
   for(let row=0;row<6;row++){
    const y=.51+row*.55;box('masonryJoint',s*4.40,y,F+inward*.012,3.20,.017,.025);
    for(let j=0;j<3;j++){const X=s*(3.08+j*.99+(row%2)*.27);if(Math.abs(X)<6.09)box('masonryJoint',X,y+.28,F+inward*.013,.018,.53,.024);}
   }
  }
  for(const z of [-74.3,-75.9,-87.05]){
   const X=s*(W-.25);cyl('base',X,.19,z,.29,.28);cyl('ivory',X,2.15,z,.17,3.69,12,.125);cyl('gold',X,4.01,z,.23,.18);cyl('ivory',X,4.16,z,.31,.15);
   if(z!==-74.3){rod('iron',[X,2.14,z],[X-s*.30,2.57,z],.035);cyl('iron',X-s*.30,2.65,z,.13,.12,8);cyl('lamp',X-s*.30,2.85,z,.11,.26,8);cyl('iron',X-s*.30,3.03,z,.17,.10,8,0);}
  }
 }
 // Continuous elliptical vault, smoothed using analytic inward normals
 // at shared vertices. The side cornice sits at the true arch spring line.
 const n=compact?28:44,arc=(a,z)=>[W*Math.cos(a),4.10+2.88*Math.sin(a),z];
 const positions=[],indices=[],normals=[],uvs=[];
 for(let i=0;i<=n;i++){
  const a=i*Math.PI/n,N=new V(-Math.cos(a)/W,-Math.sin(a)/2.88,0).normalize();
  for(const Z of [z0,z1]){positions.push(...arc(a,Z));normals.push(...N.asArray());uvs.push(i/n,(z0-Z)/D);}
 }
 for(let i=0;i<n;i++){const j=i*2;indices.push(j,j+1,j+3,j,j+3,j+2);}
 const vaultMesh=new B.Mesh('castle-ground-smooth-vault',scene),vaultData=new B.VertexData();
 vaultData.positions=positions;vaultData.indices=indices;vaultData.normals=normals;vaultData.uvs=uvs;vaultData.applyToMesh(vaultMesh);put(vaultMesh,'vault',0,0,0);
 for(const z of [-73.62,-77.55,-82.25,-87.57]){
  for(let i=0;i<n;i++)rod('ivory',arc(i*Math.PI/n,z),arc((i+1)*Math.PI/n,z),.065);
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
 const landingH=.17*steps,landingZ=front-run*steps,doorZ=landingZ-.31;
 // A real landing slab and fitted pointed portal; no oversized black slab
 // behind an unrelated round arch. The panel and ring share the same
 // lancet shape and live wholly above the existing stair footprint.
 box('stone',x,landingH/2,landingZ-.17,2.65,landingH,.38);
 box('ivory',x,landingH+.025,landingZ-.15,2.66,.070,.38);
 const sill=landingH+.062,spring=sill+1.64,half=.98,rise=1.15;
 const lancet=(u,r,h)=>{
  const c=(h*h-r*r)/(2*r),R=r+c;
  return spring+Math.sqrt(Math.max(0,R*R-(Math.abs(u)+c)**2));
 };
 function doorStrip(k,u,v,bottom,r,h,Z){
  const A=[x+u,bottom,Z],B0=[x+v,bottom,Z],C=[x+v,lancet(v,r,h),Z],D=[x+u,lancet(u,r,h),Z];
  poly(k,[A,D,C,B0]);
 }
 // Double leaf is a shape-filled dark timber door, not a texture-masked void.
 // Its narrow planks fit up into the point of the arch.
 const segments=compact?20:28;
 for(let i=0;i<segments;i++){
  const u=-half+i*2*half/segments,v=-half+(i+1)*2*half/segments;
  doorStrip('doorShadow',u,v,sill,half,rise,doorZ-.018);
  const gap=.013;doorStrip(i%4===0?'doorOak':'doorWalnut',u+gap/2,v-gap/2,sill+.018,half,rise,doorZ+.005);
  // The back is also closed within the same Gothic outline.
  doorStrip('doorShadow',u,v,sill,half,rise,doorZ-.09);
 }
 for(const s of [-1,1]){
  const X=x+s*(half+.115);
  box('base',X,sill+.14,doorZ,.31,.25,.26);
  box('stone',X,(sill+spring)/2,doorZ,.22,spring-sill,.27);
  box('ivory',X,spring-.065,doorZ,.30,.13,.34);
  for(let j=1;j<3;j++)box('ivory',X,sill+j*(spring-sill)/3,doorZ+.14,.245,.055,.045);
  // Two metal straps and a brass pull fixed to the actual door leaf.
  for(const y of [sill+.43,sill+1.14]){
   box('doorIron',x+s*.49,y,doorZ+.035,.76,.075,.046);
   for(const u of [.17,.73])ball('gold',x+s*u,y,doorZ+.066,.030,.030,.018);
  }
  box('gold',x+s*.21,sill+.84,doorZ+.041,.095,.22,.040);
  ball('gold',x+s*.21,sill+.89,doorZ+.082,.055,.055,.035);
 }
 // Carved cream Gothic ring with fitted tapered voussoirs and an
 // articulated inner/outer edge. Front and rear panels close each wedge.
 const outer=1.27,outerRise=1.37,archN=compact?14:22;
 for(const s of [-1,1])for(let i=0;i<archN;i++){
  const t=i/archN,u=(i+1)/archN;
  const a=s*half*(1-t),b=s*half*(1-u),A=s*outer*(1-t),C=s*outer*(1-u);
  const p=[x+a,lancet(a,half,rise),doorZ+.088],q=[x+b,lancet(b,half,rise),doorZ+.088];
  const r=[x+C,lancet(C,outer,outerRise),doorZ+.088],v=[x+A,lancet(A,outer,outerRise),doorZ+.088];
  const frontFace=s>0?[p,q,r,v]:[v,r,q,p],backFace=frontFace.map(P=>[P[0],P[1],doorZ-.125]);
  poly(i%5===0?'stone':'ivory',frontFace);poly('stone',backFace.slice().reverse());
  poly('base',[p,q,[q[0],q[1],doorZ-.125],[p[0],p[1],doorZ-.125]]);
  poly('stone',[v,r,[r[0],r[1],doorZ-.125],[v[0],v[1],doorZ-.125]]);
 }
 // The keystone joins both pointed arch halves, and the small sign is
 // mounted on a wood backing plate on the door rather than hovering at
 // the stair foot or interrupting the walkway.
 ball('gold',x,spring+rise+.08,doorZ+.105,.085,.13,.055);
 // Gilded enamel attraction plaque, fitted to the existing door leaf.
 // The title names the actual destination; the lower line retains the
 // gallery's French name and upward direction. All trim is visual only.
 const signY=sill+1.49,signZ=doorZ+.078;
 box('doorOak',x,signY,doorZ+.043,1.88,.62,.095);
 box('gold',x,signY,signZ,1.80,.56,.045);
 label('gallery-upstairs-direction','CASTLE FIREWORKS','↑  GALERIE DU CHÂTEAU',x,signY,signZ+.026,1.75,.51,Math.PI,'#263e58');
 for(const side of [-1,1]){
  ball('gold',x+side*.90,signY,signZ+.045,.049,.049,.026);
  ball('gold',x+side*.78,signY+.32,signZ,.055,.055,.032);
 }
 // Small central heraldic sunburst above the plaque.
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4;
  rod('gold',[x+.035*Math.cos(a),signY+.35+.035*Math.sin(a),signZ],[x+.105*Math.cos(a),signY+.35+.105*Math.sin(a),signZ],.012);
 }
 ball('gold',x,signY+.35,signZ,.045,.045,.028);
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
 box('oak',6.065,3.22,-84.0,.11,.86,3.15);
 label('merlin-enchanteur-sign','MERLIN L’ENCHANTEUR','CRISTAL · CURIOSITÉS',6.000,3.22,-84.0,3.12,.82,Math.PI/2,'#413e55');
 box('oak',0,6.62,z1+.205,2.66,.51,.065);
 label('castle-passage-fantasyland','FANTASYLAND','↑  COUR DU CHÂTEAU',0,6.62,z1+.245,2.60,.46,Math.PI);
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
