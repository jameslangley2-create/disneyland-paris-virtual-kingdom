// Castle Court: stage-one-only Paris-inspired landscaped foreground.
// All objects use original procedural art, local batched materials and isolated
// lights. No shared park geometry, camera, random sequence or finale changes.
export function createCastleCourtVista(B,scene,{compact,group,materials}){
 const V=B.Vector3,TAU=Math.PI*2,root=new B.TransformNode('fw-stage-one-castle-court',scene),g=group(root),{box,ell,canopy,tube,rod,wedge,roof}=g,glows=[],ripples=[];
 let state=0x9d3ab04c;
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const palette={
  courtPale:['#a89a9d',.08],courtStone:['#817984',.065],courtShadow:['#3f4256',.025],courtIvory:['#c6b3a2',.12],
  courtCopper:['#574439',.065],courtGold:['#a8854d',.14],courtLamp:['#ffe2a4',1],
  courtSoil:['#303039',.025],courtHedge:['#203d34',.025],courtLeaf:['#3c6449',.045],courtLeafLight:['#638265',.065],
  courtPink:['#b17698',.14],courtRose:['#99566e',.12],courtLilac:['#766dac',.13],courtFlower:['#d4b5ae',.16],
  courtPool:['#234969',.10],courtWaterEdge:['#7cbbbf',.21],courtJet:['#9fcbda',.26],
  courtPaving:['#b0a2aa',.08],courtTileRose:['#9f6e83',.12],courtTileOchre:['#bda471',.12],courtTileBlue:['#516c84',.10]
 };
 for(const [key,[hex,emit]] of Object.entries(palette)){
  const m=materials[key]=new B.StandardMaterial('fw-castle-court-'+key,scene);
  m.diffuseColor=B.Color3.FromHexString(hex);m.emissiveColor=m.diffuseColor.scale(emit);
  m.specularColor.set(.045,.04,.06);m.specularPower=26;
  if(key==='courtLamp'){m.disableLighting=true;m.specularColor.set(0,0,0);}
  if(['courtPool','courtWaterEdge','courtJet'].includes(key)){m.specularColor.set(.34,.39,.45);m.specularPower=54;}
  if(key==='courtGold'){m.specularColor.set(.22,.19,.10);m.specularPower=38;}
 }
 // Weathered individual irregular stones in the paving. Tile the 256px
 // original texture at human scale rather than stretching stripes over a road.
 const paving=new B.DynamicTexture('fw-court-original-cobbles',{width:256,height:256},scene,true),ctx=paving.getContext();
 ctx.fillStyle='#615d66';ctx.fillRect(0,0,256,256);
 for(let row=0;row<8;row++)for(let col=-1;col<6;col++){
  const x=col*51.2+(row%2)*25.6,y=row*32,w=49.0,h=30.0,n=150+Math.floor(rnd()*34),c=[n,n-5,n+2];
  const path=()=>{ctx.beginPath();ctx.moveTo(x+2.3,y+.8);ctx.lineTo(x+w-3,y+.5+rnd());ctx.quadraticCurveTo(x+w,y+1,x+w,y+5);ctx.lineTo(x+w-1,y+h-3);ctx.quadraticCurveTo(x+w-1,y+h,x+w-5,y+h);ctx.lineTo(x+3,y+h-.9);ctx.quadraticCurveTo(x,y+h-2,x,y+h-5);ctx.lineTo(x+.5,y+4);ctx.quadraticCurveTo(x+.5,y+1,x+2.3,y+.8);ctx.closePath();};
  path();ctx.fillStyle='rgb('+c.join(',')+')';ctx.fill();ctx.save();ctx.clip();
  for(let k=0;k<16;k++){ctx.fillStyle=k%3?'rgba(27,30,39,.075)':'rgba(255,243,225,.09)';ctx.fillRect(x+rnd()*w,y+rnd()*h,.6+rnd()*4,.6+rnd()*2.0);}
  ctx.restore();ctx.strokeStyle='rgba(251,239,229,.19)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+3,y+h-2);ctx.lineTo(x+4,y+2);ctx.lineTo(x+w-5,y+2);ctx.stroke();
 }
 paving.update(false);paving.wrapU=paving.wrapV=B.Texture.WRAP_ADDRESSMODE;materials.courtPaving.diffuseTexture=paving;
 materials.courtPaving.specularColor.set(.025,.025,.035);
 for(const k of ['courtStone','courtPale','courtIvory'])materials[k].diffuseTexture=materials.stone.diffuseTexture;
 // UVs are sized in actual metres. All ground pieces are shallow/above the
 // old landscape so stage 5 continues using the untouched original ground.
 function path(x,z,w,d,y=.102){
  const m=B.MeshBuilder.CreateGround('fw-court-paving-strip',{width:w,height:d,subdivisions:1},scene);
  m.position.set(x,y,z);m.parent=root;m.material=materials.courtPaving;m.isPickable=false;
  const uv=m.getVerticesData(B.VertexBuffer.UVKind);for(let i=0;i<uv.length;i+=2){uv[i]*=w/2.45;uv[i+1]*=d/2.45;}m.setVerticesData(B.VertexBuffer.UVKind,uv);m.freezeWorldMatrix();
 }
 path(10,27.0,7.10,13.6);path(10,36.0,6.55,4.32,.112);path(10,40.04,6.55,3.70,.11);
 // Side walks around the ornamental gardens meet the bridge.
 for(const s of [-1,1]){
  path(10+s*6.45,28.30,2.05,11.25,.104);path(10+s*4.76,23.10,3.20,1.62,.108);path(10+s*4.82,33.25,3.28,1.55,.108);
 }
 // A flush celestial stone medallion marks the castle approach. Rings and
 // star-inlays are made of indexed meshes, not floating billboards.
 function medallion(){
  const x0=10,z0=28.05,y=.118,N=48;
  const p=[],n=[],uv=[],by={courtIvory:[],courtStone:[],courtTileRose:[],courtTileBlue:[],courtTileOchre:[]},pt=(r,a)=>[x0+Math.cos(a)*r,y,z0+Math.sin(a)*r];
  function quad(k,a,b,c,d){const j=p.length/3;p.push(...a,...b,...c,...d);n.push(0,1,0,0,1,0,0,1,0,0,1,0);uv.push(0,0,0,1,1,1,1,0);by[k].push(j,j+2,j+1,j,j+3,j+2);}
  for(let i=0;i<N;i++){
   const a=i*TAU/N,b=(i+1)*TAU/N;
   quad('courtIvory',pt(1.98,a),pt(2.12,a),pt(2.12,b),pt(1.98,b));quad(i%2?'courtTileRose':'courtTileBlue',pt(1.65,a),pt(1.96,a),pt(1.96,b),pt(1.65,b));
   quad('courtStone',pt(.28,a),pt(1.63,a),pt(1.63,b),pt(.28,b));quad('courtTileOchre',pt(.018,a),pt(.27,a),pt(.27,b),pt(.018,b));
  }
  // Inner compass leaves above the flush ring.
  for(let j=0;j<8;j++){
   const a=j*TAU/8,top=pt(j%2?1.14:1.53,a);quad(j%2?'courtTileBlue':'courtTileOchre',[x0,.122,z0],pt(.40,a-.30),[top[0],.122,top[2]],pt(.40,a+.30));
  }
  for(const [k,indices] of Object.entries(by)){if(!indices.length)continue;const m=new B.Mesh('fw-court-inlaid-'+k,scene),vd=new B.VertexData();vd.positions=p;vd.normals=n;vd.uvs=uv;vd.indices=indices;vd.applyToMesh(m);m.material=materials[k];m.parent=root;m.isPickable=false;m.freezeWorldMatrix();}
 }
 medallion();
 // Fine grain on curved coping and sculpted Gothic balustrades.
 function plinth(x,z,s=1){
  box('courtShadow',x,.145,z,.48*s,.25,.48*s);box('courtStone',x,.31,z,.54*s,.09,.54*s);
  tube('courtCopper',x,.47,z,.145*s,.26,8,.68);tube('courtGold',x,.59,z,.14*s,.06,8);
 }
 function lantern(x,z,y=2.2,scale=1,existing=false){
  const q=scale,r=.155*q,base=y-.24*q;
  if(!existing){plinth(x,z,q);rod('courtCopper',[x,.36*q,z],[x,base,z],.065*q,8);ell('courtLamp',x,y,z,.23*q,.31*q,.23*q);}
  // Add tapered metal collars and a four-sided gold-edged lantern frame
  // around the original low-cost bulb when it already exists.
  tube('courtCopper',x,base-.07*q,z,.17*q,.075*q,8,.58);tube('courtGold',x,base,z,.18*q,.06*q,8);
  for(let j=0;j<4;j++){
   const a=TAU*j/4+Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
   rod('courtCopper',[x+dx*r,base+.015,z+dz*r],[x+dx*r*.77,y+.24*q,z+dz*r*.77],.021*q,5);
   const a2=a+Math.PI/4;rod('courtGold',[x+dx*r,base+.055,z+dz*r],[x+Math.cos(a2)*r*1.1,y+.11*q,z+Math.sin(a2)*r*1.1],.012*q,4);
  }
  tube('courtCopper',x,y+.255*q,z,.21*q,.09*q,8,.91);tube('courtGold',x,y+.326*q,z,.21*q,.14*q,8,.15);
  ell('courtGold',x,y+.41*q,z,.075*q,.09*q,.075*q);
  if(!existing)glows.push(new V(x,y,z));
 }
 // Reface the six old approach lamps at their exact position so their
 // unchanged source geometry doesn't produce duplicate poles or bulbs.
 for(const x of [6.25,13.75])for(const z of [23,29,34]){plinth(x,z,.94);lantern(x,z,2.2,1.05,true);}
 // Short illuminated ornamental bridge with actual limestone baluster detail.
 for(const s of [-1,1]){
  const x=10+s*3.38;
  box('courtStone',x,.55,36.1,.36,.14,4.83);box('courtPale',x,.65,36.1,.43,.10,4.83);
  for(let i=0;i<7;i++){const z=34.03+i*.68;tube('courtStone',x,.372,z,.107,.34,8,.72);ell('courtPale',x,.44,z,.21,.20,.21);}
  for(const z of [33.73,38.47]){
   box('courtStone',x,.52,z,.53,.90,.53);box('courtPale',x,1.02,z,.69,.13,.62);ell('courtGold',x,1.17,z,.19,.21,.19);
  }
 }
 // A sculpted pair of fountain basins, scalloped pedestal, jewellery-like
 // warm acorn finial and thin individual water streams with animated ripples.
 function fountain(x,z){
  tube('courtShadow',x,.13,z,1.51,.22,24);tube('courtStone',x,.26,z,1.44,.15,24);tube('courtPale',x,.39,z,1.48,.14,24);
  tube('courtPool',x,.474,z,1.36,.028,32);
  for(let j=0;j<32;j++){const a=j*TAU/32;rod('courtIvory',[x+Math.cos(a)*1.41,.47,z+Math.sin(a)*1.41],[x+Math.cos(a+TAU/32)*1.41,.47,z+Math.sin(a+TAU/32)*1.41],.050,6);}
  for(let j=0;j<8;j++){const a=j*TAU/8;ell('courtStone',x+Math.cos(a)*1.41,.30,z+Math.sin(a)*1.41,.22,.22,.22);}
  tube('courtPale',x,.55,z,.48,.16,16,.82);tube('courtStone',x,.75,z,.32,.30,16,.68);tube('courtPale',x,.99,z,.24,.19,16,1.65);
  tube('courtStone',x,1.16,z,.53,.19,20,.68);tube('courtPale',x,1.28,z,.58,.085,24);tube('courtPool',x,1.337,z,.51,.024,24);tube('courtStone',x,1.51,z,.11,.35,10,.86);
  ell('courtGold',x,1.76,z,.24,.29,.24);
  for(let j=0;j<6;j++){
   const a=j*TAU/6;for(let k=0;k<9;k++){const at=t=>[x+Math.cos(a)*(.08+t*1.04),1.70+.60*Math.sin(Math.PI*t)-1.17*t*t,z+Math.sin(a)*(.08+t*1.04)];rod('courtJet',at(k/9),at((k+1)/9),.017,5);}
   ell('courtWaterEdge',x+Math.cos(a)*1.12,.492,z+Math.sin(a)*1.12,.14,.022,.12);
  }
  const m=B.MeshBuilder.CreateTorus('fw-court-water-ripple',{diameter:1.65,thickness:.016,tessellation:28},scene);m.position.set(x,.498,z);m.material=materials.courtWaterEdge;m.parent=root;m.isPickable=false;ripples.push(m);
  for(let j=0;j<3;j++){const a=(j+.5)*TAU/3;ell('courtLamp',x+Math.cos(a)*1.22,.16,z+Math.sin(a)*1.22,.12,.09,.12);}
 }
 for(const s of [-1,1])fountain(10+s*5.20,28.95);
 // Petals are faceted, gently cup-shaped indexed geometry grouped by
 // pigment. Their tiny scale does not justify a whole UV sphere per petal.
 const bloomData={};
 function flowerPiece(k,ps,ix){
  const b=bloomData[k]??={p:[],i:[],u:[]},off=b.p.length/3;
  b.p.push(...ps.flat());b.i.push(...ix.map(v=>v+off));for(let j=0;j<ps.length;j++)b.u.push(.5,.5);
 }
 function bloom(x,y,z,k,phase){
  const size=.096;
  for(let j=0;j<5;j++){
   const a=phase+j*TAU/5,dx=Math.cos(a),dz=Math.sin(a),sx=-dz,sz=dx;
   flowerPiece(k,[[x,y,z],[x+dx*size*.53+sx*size*.48,y+.027,z+dz*size*.53+sz*size*.48],[x+dx*size,y+.046,z+dz*size],[x+dx*size*.53-sx*size*.48,y+.021,z+dz*size*.53-sz*size*.48]],[0,1,2,0,2,3]);
  }
  const rr=.022;flowerPiece('courtFlower',[[x-rr,y+.016,z],[x,y+.018,z+rr],[x+rr,y+.016,z],[x,y+.018,z-rr]],[0,1,2,0,2,3]);
  // Stem and two angled, folded leaves support the visible bloom.
  const c=Math.cos(phase)*.032,v=Math.sin(phase)*.032;
  flowerPiece('courtLeafLight',[[x-c*.18,.26,z-v*.18],[x+c*.18,.26,z+v*.18],[x+c*.18,y,z+v*.18],[x-c*.18,y,z-v*.18]],[0,1,2,0,2,3]);
  for(const f of [-1,1])flowerPiece('courtLeaf',[[x,.32,z],[x+f*c-.7*v,.36,z+f*v+.7*c],[x+f*c*3,.40,z+f*v*3],[x+f*c+.7*v,.36,z+f*v-.7*c]],[0,1,2,0,2,3]);
 }
 function finishFlowers(){
  for(const [k,data] of Object.entries(bloomData)){
   const m=new B.Mesh('fw-court-flower-batch-'+k,scene),vd=new B.VertexData();vd.positions=data.p;vd.indices=data.i;vd.uvs=data.u;vd.normals=[];B.VertexData.ComputeNormals(data.p,data.i,vd.normals);vd.applyToMesh(m);m.material=materials[k];m.material.backFaceCulling=false;m.material.twoSidedLighting=true;m.parent=root;m.isPickable=false;m.freezeWorldMatrix();
  }
 }
 // Formal Paris garden borders. Staggered low shrubs and flowers bring
 // geometry and colour to the lower corners without crowding the sky.
 function border(x,z,rx,rz,kind){
  const y=.15,N=24;
  const at=(a,offset=0)=>[x+Math.cos(a)*(rx+offset),y,z+Math.sin(a)*(rz+offset)];
  for(let j=0;j<N;j++){const a=j*TAU/N,b=(j+1)*TAU/N;rod('courtShadow',at(a),at(b),.105,5);const p=at(a),q=at(b);rod('courtPale',[p[0],.26,p[2]],[q[0],.26,q[2]],.067,6);}
  for(let j=0;j<(compact?17:23);j++){
   const a=j*TAU/(compact?17:23)+rnd()*.07,xx=x+Math.cos(a)*(rx-.29),zz=z+Math.sin(a)*(rz-.29),h=.28+rnd()*.17;
   canopy(j%4?'courtHedge':'courtLeaf',xx,.22+h*.5,zz,.55,h+.24,.57);if(j%2===0)canopy('courtLeaf',xx-.04,.37+h*.50,zz+.07,.38,.23,.41);
  }
  const cols=['courtPink','courtRose','courtLilac','courtFlower'];
  for(let j=0;j<(compact?22:34);j++){
   const a=j*2.399,rad=Math.sqrt(rnd())*.79,xx=x+Math.cos(a)*rx*rad,zz=z+Math.sin(a)*rz*rad,yy=.45+rnd()*.21;
   if(j%3===0)canopy('courtLeafLight',xx,.31,zz,.26,.22,.25);
   bloom(xx,yy-.04,zz,cols[(j+kind)%4],a);
  }
  // Low formal topiary forms stay well below the tallest castle battlements.
  if(kind%2){tube('courtCopper',x,.48,z,.06,.72,7);canopy('courtHedge',x,.94,z,.72,.72,.72);canopy('courtLeaf',x-.12,1.06,z-.04,.57,.51,.54);canopy('courtHedge',x,1.42,z,.43,.50,.44);}
 }
 for(const s of [-1,1]){
  border(10+s*5.0,24.3,1.36,1.23,0);border(10+s*5.1,32.0,1.35,.95,1);border(10+s*7.95,25.9,1.08,2.60,2);border(10+s*7.95,31.65,1.07,2.1,3);
  // Retaining wall and low arched garden balustrade behind the fountains.
  const xx=10+s*9.2;
  box('courtStone',xx,.28,31.1,.47,.52,13.9);box('courtPale',xx,.58,31.1,.61,.13,13.92);
  for(let j=0;j<10;j++){let z=24.8+j*1.42;box('courtStone',xx,.73,z,.48,.40,.39);box('courtIvory',xx,.96,z,.61,.09,.51);if(j%2===0)ell('courtGold',xx,1.10,z,.18,.20,.18);}
  for(const z of [25.8,32.8])lantern(10+s*7.06,z,2.16,.88);
 }
 // Layered stone garden arcade wings, outside the principal castle silhouette.
 // Small arched recesses, masonry voussoirs and a hipped slate roof share the
 // existing night skyline palette. More legible on widescreen, modest on mobile.
 function arcade(x,z,s){
  const xx=x,zz=z;
  box('courtShadow',xx,.19,zz,5.5,.34,2.72);box('courtStone',xx,1.10,zz,5.12,2.0,2.25);
  box('courtPale',xx,2.20,zz,5.28,.22,2.34);box('courtIvory',xx,2.38,zz,5.15,.12,2.22);roof('slate',xx,2.43,zz,5.46,.73,2.50);
  for(let j=0;j<3;j++){
   const cx=xx+(j-1)*1.62,front=zz-1.143;
   box('courtShadow',cx,1.03,front,1.08,1.35,.035);ell('courtShadow',cx,1.72,front,.99,.91,.041);box('glass',cx,1.02,front-.05,.60,.72,.04);
   for(let k=0;k<10;k++){const a=k*Math.PI/10,b=(k+1)*Math.PI/10;rod('courtIvory',[cx+.58*Math.cos(a),1.55+.59*Math.sin(a),front-.10],[cx+.58*Math.cos(b),1.55+.59*Math.sin(b),front-.10],.075,5);}
   for(const t of [-1,1]){box('courtPale',cx+t*.60,1.03,front-.07,.14,1.51,.14);box('courtStone',cx+t*.61,.28,front-.09,.24,.18,.20);}
   box('courtCopper',cx,1.05,front-.09,.045,.78,.045);box('courtCopper',cx,1.08,front-.10,.64,.045,.046);
   if(j===1){ell('courtLamp',cx,1.85,front-.16,.13,.22,.13);glows.push(new V(cx,1.85,front-.16));}
  }
  // Behind each wing, a petite round turret with blue slate and gilt finial.
  const tx=xx+s*2.50; tube('courtStone',tx,1.72,zz+.44,.70,3.35,14);tube('courtIvory',tx,3.40,zz+.44,.77,.16,14);tube('roofBlue',tx,4.04,zz+.44,.86,1.24,14,.035);tube('courtGold',tx,4.74,zz+.44,.036,.23,7,.16);
  box('glassBlue',tx,2.23,zz-.29,.33,.70,.04);
 }
 arcade(-1.50,38.7,-1);arcade(21.5,38.7,1);
 const batched=g.finish();finishFlowers();
 const stats={vertices:root.getChildMeshes().reduce((n,m)=>n+m.getTotalVertices(),0),triangles:root.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0),batches:root.getChildMeshes().length,batched:batched.batches};root.metadata=stats;
 // Only the court receives these low warm washes; the castle and all other
 // vistas have exactly their existing lights.
 const meshes=root.getChildMeshes(),lights=[];
 for(const [x,z,intensity] of [[5.2,27.5,.72],[14.8,27.5,.72],[10,35,.55]]){
  const l=new B.PointLight('fw-court-path-light',new V(x,3.1,z),scene);l.diffuse.set(1,.76,.47);l.intensity=intensity;l.range=13.7;l.includedOnlyMeshes=meshes;lights.push(l);
 }
 function setEnabled(on){root.setEnabled(on);for(const l of lights)l.setEnabled(on);}
 function update(time,reduced){for(let i=0;i<ripples.length;i++){const p=ripples[i],f=reduced?.92:.82+.24*((time*.00034+i*.5)%1);p.scaling.set(f,1,f);}}
 setEnabled(false);
 return {root,glows,stats,setEnabled,update};
}
