import {createPiratesSurfaceMaps,applyPiratesMap,buildPirateCavern} from "./hero-scenery.js?v=piratehero1";
import {createTreasureRevealEffects,treasureRevealFrame,treasureRevealKind} from "./reveal.js?v=1";
import {isLowMemoryScene} from "../graphics/low-memory-textures.js?v=1";
import {portalLettering} from "../fantasyland/portal-sign-texture.js?v=iosmemory1";
import {piratesRoom,piratesChests,piratesFloorRadius,piratesPortal} from "./layout.js?v=roof-portals1";
const TAU=Math.PI*2;
const randFactory=(seed=427)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

export function buildPiratesTreasureRoom(scene,{onChest=()=>{},onExit=()=>{}}={}){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,rng=randFactory();
 const root=new B.TransformNode("pirates-treasure-room",scene);root.position.x=piratesRoom.x;
 const staticParts=new Map(),ownedMaterials=[],ownedTextures=[],compact=isLowMemoryScene(scene)||!!globalThis.window?.matchMedia?.("(pointer: coarse)")?.matches||scene.getEngine().getCaps().maxTextureSize<2048;
 function mat(name,col,spec=.13,em=0){const m=new B.StandardMaterial("pirate-"+name,scene);m.diffuseColor=B.Color3.FromHexString(col);m.specularColor.set(spec,spec,spec);m.specularPower=36;m.emissiveColor=m.diffuseColor.scale(em);m.maxSimultaneousLights=4;ownedMaterials.push(m);return m;}
 const limestone=mat("stone","#a99b82",.07,.035),stoneEdge=mat("edge","#b4a184",.10,.035),rock=[mat("rock-dark","#63707a",.09,.04),mat("rock-blue","#647c8a",.06,.055),mat("rock-grey","#827f7d",.05,.04),mat("rock-shadow","#505e67",.07,.05)];
 const cavern=mat("cavern-shell","#8b8e89",.095,.048);
 const wood=mat("chest-wood","#905b38",.12,.02),woodLight=mat("mahogany","#bb8153",.13,.02),dark=mat("timber","#493225",.08,.03),gold=mat("gilded-brass","#c9a267",.38,.065),goldLight=mat("gilt-highlight","#e6c77b",.51,.075),black=mat("iron","#293235",.26,.015),blue=mat("galleon","#305064",.12,.04),hull=mat("hull","#6a4933",.13,.04),sail=mat("sail","#cbbb9b",.06,.035),rope=mat("hemp","#b59b71",.055,.025),water=mat("lagoon","#a8d4d0",.58,.14),amber=mat("lantern-glow","#f6b66c",.20,.79),cyan=mat("waterglow","#2b8392",.32,.45),red=mat("banner","#7b3231",.055,.035),velvet=mat("chest-lining","#642821",.05,.055),gemTeal=mat("treasure-turquoise","#219ca8",.61,.12),gemRuby=mat("treasure-ruby","#9f344d",.61,.10),windowGlow=mat("stern-luminous-glass","#d59a5c",.24,.43);
 function texture(name,w,h,draw){const scale=compact?Math.min(1,320/Math.max(w,h)):1,W=Math.max(16,Math.round(w*scale)),H=Math.max(16,Math.round(h*scale)),t=new B.DynamicTexture("pirate-"+name,{width:W,height:H},scene,true);const c=t.getContext();c.save();c.scale(W/w,H/h);draw(c,w,h);c.restore();t.update();t.anisotropicFilteringLevel=compact?1:4;ownedTextures.push(t);return t;}
 const coinTex=texture("doubloon-stamped-relief",128,128,(c,w,h)=>{
  const X=w/2,Y=h/2,rr=w*.46,g=c.createRadialGradient(X-w*.18,Y-h*.18,1,X,Y,rr);g.addColorStop(0,"#f5dfa3");g.addColorStop(.66,"#d6b36a");g.addColorStop(1,"#a77a37");c.fillStyle=g;c.fillRect(0,0,w,h);
  for(const [r,th,col] of [[rr,2.0,"#a37d3f"],[rr*.91,1.2,"#f4dfa5"],[rr*.76,1.6,"#af8849"]]){c.beginPath();c.arc(X,Y,r,0,TAU);c.lineWidth=th;c.strokeStyle=col;c.stroke();}
  for(let j=0;j<24;j++){const a=j*TAU/24;c.beginPath();c.moveTo(X+Math.sin(a)*rr*.79,Y+Math.cos(a)*rr*.79);c.lineTo(X+Math.sin(a)*rr*.89,Y+Math.cos(a)*rr*.89);c.strokeStyle="#b58b40";c.lineWidth=1.1;c.stroke();}
  c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8,r=rr*(i%2?.18:.58);i?c.lineTo(X+Math.sin(a)*r,Y+Math.cos(a)*r):c.moveTo(X+Math.sin(a)*r,Y+Math.cos(a)*r);}c.closePath();c.fillStyle="#edcf85";c.fill();c.strokeStyle="#a27a3a";c.lineWidth=1.3;c.stroke();
 });
 const coinMat=mat("struck-doubloon","#f1cf82",.48,.075);coinMat.diffuseTexture=coinTex;coinMat.specularPower=84;
 const maps=createPiratesSurfaceMaps(scene,{compact,track:t=>ownedTextures.push(t)});
 // The grey-blue mineral atlas is shared with the sculpted cavern. Aged
 // oak, rubbed brass and canvas avoid the old uniformly saturated orange.
 for(const m of [cavern,...rock])applyPiratesMap(m,maps.rock);
 for(const m of [stoneEdge,limestone])applyPiratesMap(m,maps.stone);
 for(const m of [wood,woodLight,dark,hull,blue])applyPiratesMap(m,maps.wood);
 for(const m of [gold,goldLight,black])applyPiratesMap(m,maps.metal);
 for(const m of [sail,rope,red,velvet])applyPiratesMap(m,maps.sail);sail.twoSidedLighting=true;sail.emissiveColor.set(.10,.085,.056);
 gemTeal.specularPower=gemRuby.specularPower=95;windowGlow.specularPower=70;
 gold.specularPower=68;goldLight.specularPower=82;black.specularPower=55;
 const floorTex=texture("flagstone",512,512,(c,w,h)=>{
  c.fillStyle="#443f39";c.fillRect(0,0,w,h);const r=randFactory(85),cols=6,rows=6,W=w/cols,H=h/rows;
  for(let row=-1;row<=rows;row++)for(let col=-1;col<=cols;col++){
   const x=col*W+(row%2?W/2:0),y=row*H,gap=1.45,shade=107+r()*34,points=[[x+gap+5+r()*7,y+gap],[x+W-gap-5-r()*6,y+gap],[x+W-gap,y+gap+8+r()*5],[x+W-gap,y+H-gap-6-r()*6],[x+W-gap-6-r()*7,y+H-gap],[x+gap+8+r()*5,y+H-gap],[x+gap,y+H-gap-8-r()*7],[x+gap,y+gap+8+r()*7]];
   const trace=()=>{c.beginPath();c.moveTo(...points[0]);for(const q of points.slice(1))c.lineTo(...q);c.closePath();};
   const grd=c.createLinearGradient(x,y,x+W,y+H);grd.addColorStop(0,`rgb(${shade+33},${shade+24},${shade+11})`);grd.addColorStop(.45,`rgb(${shade+14},${shade+6},${shade-4})`);grd.addColorStop(1,`rgb(${shade-3},${shade-7},${shade-15})`);
   trace();c.fillStyle=grd;c.fill();c.strokeStyle="#555044";c.lineWidth=1.25;c.stroke();
   c.save();trace();c.clip();for(let j=0;j<90;j++){c.fillStyle=r()>.47?"#ead8be18":"#251e221d";const qx=x+r()*W,qy=y+r()*H;c.fillRect(qx,qy,.8+r()*4,.7+r()*3);}
   for(let j=0;j<2;j++){const qx=x+8+r()*(W-16),qy=y+8+r()*(H-16);c.strokeStyle="#3c332b2f";c.lineWidth=.75;c.beginPath();c.moveTo(qx,qy);c.lineTo(qx+4+r()*13,qy+2+r()*11);c.lineTo(qx+18+r()*7,qy+5-r()*9);c.stroke();}
   c.restore();c.strokeStyle="#ccb9926d";c.lineWidth=1.2;c.beginPath();c.moveTo(...points[7]);c.lineTo(...points[0]);c.lineTo(...points[1]);c.stroke();
  }
 });floorTex.uScale=5;floorTex.vScale=5;floorTex.wrapU=floorTex.wrapV=B.Texture.WRAP_ADDRESSMODE;
 const floorMat=mat("flags","#f0d9bd",.09,.09);floorMat.diffuseTexture=floorTex;floorMat.backFaceCulling=false;floorMat.emissiveColor.set(.135,.091,.052);
 const waterTex=maps.water.diffuse;applyPiratesMap(water,maps.water,4.5);water.backFaceCulling=false;water.emissiveColor.set(.028,.095,.105);water.specularPower=86;
 function add(mesh,x,y,z,material,parent=root,batch=false){mesh.parent=parent;mesh.position.set(x,y,z);mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=false;if(batch&&parent===root){if(!staticParts.has(material))staticParts.set(material,[]);staticParts.get(material).push(mesh);}return mesh;}
 const box=(name,x,y,z,w,h,d,m,parent=root,batch=true)=>add(M.CreateBox(name,{width:w,height:h,depth:d},scene),x,y,z,m,parent,batch);
 // True chamfered casing for the chest and plinth details, close to the
 // same original silhouette. Normal direction is verified from its centroid.
 function chamfer(name,x,y,z,w,h,d,r,m,parent=root,batch=true){
  const W=w/2,H=h/2,D=d/2,rad=Math.max(.003,Math.min(r,W*.42,H*.42,D*.42)),ring=[],faces=[],p=[],idx=[],uv=[],norm=[];
  for(const [Y,off] of [[-H,rad],[-H+rad,0],[H-rad,0],[H,rad]]){const A=W-off,C=D-off,R=Math.max(.002,rad-off*.54);for(const [X,Z] of [[-A+R,-C],[A-R,-C],[A,-C+R],[A,C-R],[A-R,C],[-A+R,C],[-A,C-R],[-A,-C+R]])ring.push([X,Y,Z]);}
  for(let k=0;k<3;k++)for(let j=0;j<8;j++){const a=k*8+j,b=k*8+(j+1)%8;faces.push([a,b,b+8,a+8]);}
  faces.push([0,1,2,3,4,5,6,7],[24,25,26,27,28,29,30,31]);
  // Each face has a coherent two-dimensional grain projection. Sharing UVs
  // across unrelated bevel faces caused a giant diagonal seam on the first
  // actual opened-chest render. Face-local vertices fix it deterministically.
  for(const ids0 of faces){
   const ids=ids0.slice(),A=B.Vector3.FromArray(ring[ids[0]]),D0=B.Vector3.FromArray(ring[ids[1]]).subtract(A),E=B.Vector3.FromArray(ring[ids[2]]).subtract(A);
   let N=B.Vector3.Cross(D0,E).normalize(),center=ids.reduce((q,i)=>q.addInPlace(B.Vector3.FromArray(ring[i])),B.Vector3.Zero()).scale(1/ids.length);
   if(B.Vector3.Dot(N,center)<0){N.scaleInPlace(-1);ids.reverse();}
   const base=p.length/3,nx=Math.abs(N.x),ny=Math.abs(N.y),nz=Math.abs(N.z);
   for(const i of ids){const q=ring[i];p.push(...q);norm.push(N.x,N.y,N.z);uv.push(nx>nz&&nx>ny?q[2]/d+.5:q[0]/w+.5,ny>nx&&ny>nz?q[2]/d+.5:q[1]/h+.5);}
   for(let j=1;j<ids.length-1;j++)idx.push(base,base+j,base+j+1);
  }
  const inferred=[];B.VertexData.ComputeNormals(p,idx,inferred);if(inferred.reduce((a,q,i)=>a+q*norm[i],0)<0)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
  const vd=new B.VertexData();vd.positions=p;vd.indices=idx;vd.normals=norm;vd.uvs=uv;const mesh=new B.Mesh(name,scene);vd.applyToMesh(mesh);return add(mesh,x,y,z,m,parent,batch);
 }
 const cyl=(name,x,y,z,h,b,t,m,n=16,parent=root,batch=true)=>add(M.CreateCylinder(name,{height:h,diameterBottom:b,diameterTop:t,tessellation:n},scene),x,y,z,m,parent,batch);
 const globe=(name,x,y,z,w,h,d,m,parent=root,batch=true)=>{const mesh=add(M.CreateSphere(name,{diameter:1,segments:compact?6:7},scene),x,y,z,m,parent,batch);mesh.scaling.set(w,h,d);return mesh;};
 function tube(name,pts,r,m,parent=root,batch=true){return add(M.CreateTube(name,{path:pts.map(p=>new V(...p)),radius:r,tessellation:compact?5:6,cap:B.Mesh.CAP_ALL},scene),0,0,0,m,parent,batch);}
 function beam(name,a,b,w,d,m,parent=root,batch=true){const p=new V(...a),q=new V(...b),diff=q.subtract(p),mid=V.Center(p,q);const mesh=box(name,mid.x,mid.y,mid.z,w,diff.length(),d,m,parent,batch);mesh.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),diff.normalize(),new B.Quaternion());return mesh;}
 // Authored oval metal fittings have many points around their broad
 // silhouette but only six/eight points through the small cross section.
 // This replaces a square tessellation grid on every tiny hoop and ring.
 function torus(name,x,y,z,diameter,thickness,m,parent=root,batch=true){
  const N=diameter>1.5?(compact?32:40):(compact?16:22),S=compact?6:8,R=diameter/2,r=thickness/2,p=[],uv=[],norm=[],ix=[],check=[];
  for(let i=0;i<=N;i++){const a=i*TAU/N;for(let j=0;j<=S;j++){const b=j*TAU/S,co=Math.cos(b),si=Math.sin(b);p.push((R+r*co)*Math.cos(a),r*si,(R+r*co)*Math.sin(a));norm.push(co*Math.cos(a),si,co*Math.sin(a));uv.push(i/N,j/S);if(i<N&&j<S){const q=i*(S+1)+j,t=q+S+1;ix.push(q,t,q+1,q+1,t,t+1);}}}
  B.VertexData.ComputeNormals(p,ix,check);if(check.reduce((a,q,i)=>a+q*norm[i],0)<0)for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];
  const v=new B.VertexData();v.positions=p;v.indices=ix;v.normals=norm;v.uvs=uv;const mesh=new B.Mesh(name,scene);v.applyToMesh(mesh);return add(mesh,x,y,z,m,parent,batch);
 }
 function textPlate(label,x,y,z,w,h,parent=root,front=1){
   const t=texture("plate-"+label,512,112,(c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#253c46");g.addColorStop(.5,"#152936");g.addColorStop(1,"#243b43");c.fillStyle=g;c.fillRect(0,0,W,H);
    c.strokeStyle="#b88947";c.lineWidth=12;c.strokeRect(7,7,W-14,H-14);c.strokeStyle="#f0d797";c.lineWidth=2;c.strokeRect(17,17,W-34,H-34);c.fillStyle="#f4d99e";c.font="bold "+(label.length>8?57:76)+"px Georgia";c.textAlign="center";c.textBaseline="middle";c.fillText(label,W/2,H/2,W-46);
    for(const x of [27,W-27])for(const y of [27,H-27]){c.beginPath();c.arc(x,y,4,0,TAU);c.fillStyle="#ca9b55";c.fill();}
   });
   const m=mat("type-"+label,"#ffffff",0);m.disableLighting=true;m.emissiveTexture=t;
   const plane=add(M.CreatePlane("pirate-label-"+label,{width:w,height:h},scene),x,y,z,m,parent,false);plane.rotation.y=front>0?Math.PI:0;return plane;
 }
 // Walkable circular flagstone dais, edge stones and a lower turquoise lagoon.
 const disk=cyl("treasure-island",0,-.45,0,.9,piratesFloorRadius*2,piratesFloorRadius*2,limestone,96);
 const fv=[0,0,0],fn=[0,1,0],fu=[.5,.5],fi=[];
 for(let i=0;i<=96;i++){const a=i*TAU/96,x=Math.sin(a)*piratesFloorRadius,z=Math.cos(a)*piratesFloorRadius;fv.push(x,0,z);fn.push(0,1,0);fu.push(.5+x/(piratesFloorRadius*2),.5+z/(piratesFloorRadius*2));if(i<96)fi.push(0,i+1,i+2);}
 const fd=new B.VertexData();fd.positions=fv;fd.normals=fn;fd.uvs=fu;fd.indices=fi;const floorMesh=new B.Mesh("treasure-flagstones",scene);fd.applyToMesh(floorMesh);floorMat.disableLighting=false;
 const floor=add(floorMesh,0,.055,0,floorMat,root,false);
 const lagoon=add(M.CreateGround("pirate-lagoon",{width:46,height:46},scene),0,-.65,0,water,root,false);
 for(let i=0;i<44;i++){const a=TAU*i/44;const edge=chamfer("island-stone-rim",Math.sin(a)*13.15,-.23,Math.cos(a)*13.15,1.82,.46,.60,.065,i%3?stoneEdge:limestone);edge.rotation.y=a;}
 // A flush worn brass inlay follows the existing rope perimeter, not
 // a raised object/collider. The compass rose remains the centrepiece.
 {
  const p=[],n=[],u=[],idx=[],N=compact?80:120;
  for(let i=0;i<=N;i++){const a=i*TAU/N;for(const r of [12.57,12.65]){p.push(Math.sin(a)*r,.063,Math.cos(a)*r);n.push(0,1,0);u.push(i/N*12,r<12.6?0:1);}if(i<N){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2);}}
  const v=new B.VertexData();v.positions=p;v.normals=n;v.uvs=u;v.indices=idx;const ring=new B.Mesh("pirates-worn-brass-perimeter-inlay",scene);v.applyToMesh(ring);gold.backFaceCulling=false;add(ring,0,0,0,gold,root,false);
 }
 // Compass rose: alternating brass points, concentric gilt inlay.
 const compass=texture("compass",512,512,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.translate(256,256);
  const gradient=c.createRadialGradient(0,0,32,0,0,245);gradient.addColorStop(0,"#6b5238e0");gradient.addColorStop(.73,"#3f37338c");gradient.addColorStop(1,"#292a2c00");
  c.fillStyle=gradient;c.beginPath();c.arc(0,0,239,0,TAU);c.fill();
  for(const [rr,th,col] of [[239,6,"#b7985a"],[226,2,"#e0c58e"],[211,3,"#503e2b"],[173,3,"#e1bc77"]]){c.beginPath();c.arc(0,0,rr,0,TAU);c.lineWidth=th;c.strokeStyle=col;c.stroke();}
  for(let i=0;i<72;i++){const a=i*TAU/72,R=i%6===0?205:215;c.beginPath();c.moveTo(Math.sin(a)*R,Math.cos(a)*R);c.lineTo(Math.sin(a)*222,Math.cos(a)*222);c.lineWidth=i%6===0?3:1.6;c.strokeStyle=i%6===0?"#e5cca0":"#bb9a5c";c.stroke();}
  for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);const L=i%2?157:218;c.beginPath();c.moveTo(0,-L);c.lineTo(38,0);c.lineTo(0,27);c.closePath();c.fillStyle="#a8874f";c.fill();c.beginPath();c.moveTo(0,-L);c.lineTo(-38,0);c.lineTo(0,27);c.closePath();c.fillStyle="#e4ca8c";c.fill();c.strokeStyle="#58452e";c.lineWidth=1.9;c.stroke();c.restore();}
  c.fillStyle="#e5c57c";c.beginPath();c.arc(0,0,19,0,TAU);c.fill();c.strokeStyle="#7e5d37";c.lineWidth=3;c.stroke();
  c.font="bold 22px Georgia";c.fillStyle="#f1dcae";c.textAlign="center";c.textBaseline="middle";c.fillText("N",0,-188);c.fillText("E",188,0);c.fillText("S",0,188);c.fillText("W",-188,0);
 });const cm=mat("compass-inlay","#ffffff",.18,.08);cm.diffuseTexture=compass;cm.opacityTexture=compass;compass.hasAlpha=true;cm.backFaceCulling=false;
 const cp=add(M.CreatePlane("pirate-compass",{width:7.2,height:7.2},scene),0,.071,.1,cm,root,false);cp.rotation.x=Math.PI/2;
 // Continuous closed natural rock vault with damp shelves, long ribs,
 // mineral strata and deep recesses. No additional floor collision.
 const caveHero=buildPirateCavern(scene,root,{material:cavern,compact});
 function rockAt(x,y,z,w,h,d,m){
   const mesh=add(M.CreateIcoSphere("cavern-rim-boulder",{radius:1,subdivisions:1,flat:false},scene),x,y,z,m),pts=mesh.getVerticesData(B.VertexBuffer.PositionKind),normals=[],ind=mesh.getIndices();
   for(let i=0;i<pts.length;i+=3){const t=1+.12*Math.sin(pts[i]*19+pts[i+1]*13+pts[i+2]*11);pts[i]*=t;pts[i+1]*=t;pts[i+2]*=t;}
   mesh.setVerticesData(B.VertexBuffer.PositionKind,pts);B.VertexData.ComputeNormals(pts,ind,normals);mesh.setVerticesData(B.VertexBuffer.NormalKind,normals);
   mesh.scaling.set(w,h,d);mesh.rotation.set(rng()*.31,rng()*TAU,rng()*.31);return mesh;
 }
 for(let i=0,N=compact?18:28;i<N;i++){const a=i*TAU/N;if(Math.cos(a)>.78)continue;const rr=18.8+rng()*1.65;
  rockAt(Math.sin(a)*rr,-.26+rng()*.3,Math.cos(a)*rr,1.15+rng()*1.1,1.1+rng()*1.75,1.20+rng()*.9,rock[i%4]);
  if(i%3===0)rockAt(Math.sin(a)*(rr+2.3),1.32,Math.cos(a)*(rr+2.3),2.35+rng(),2.9+rng()*2.1,1.65+rng(),rock[(i+1)%4]);
 }
 // Warm deck lanterns and rope balustrade leave the entry axis open.
 function lantern(x,y,z,parent=root,scale=1,batch=true){
  const S=(a)=>a*scale;
  cyl("lantern-foot",x,y+S(.12),z,S(.16),S(.66),S(.53),black,12,parent,batch);
  cyl("lantern-light",x,y+S(.48),z,S(.60),S(.43),S(.54),amber,8,parent,batch);
  for(let i=0;i<8;i++){let a=i*TAU/8;beam("lantern-rib",[x+Math.cos(a)*S(.25),y+S(.20),z+Math.sin(a)*S(.25)],[x+Math.cos(a)*S(.28),y+S(.81),z+Math.sin(a)*S(.28)],S(.045),S(.045),black,parent,batch);}
  for(const [h,r] of [[.19,.61],[.77,.62]])cyl("lantern-brass-bead",x,y+S(h),z,S(.055),S(r),S(r),gold,12,parent,batch);
  cyl("lantern-cap",x,y+S(.89),z,S(.28),S(.71),S(.24),black,8,parent,batch);globe("lantern-knob",x,y+S(1.07),z,S(.16),S(.18),S(.16),gold,parent,batch);
  const loop=torus("lantern-hanging-loop",x,y+S(1.17),z,S(.22),S(.036),black,parent,batch);loop.rotation.x=Math.PI/2;
 }
 for(let i=0,N=compact?40:64;i<N;i++){const a=i*TAU/N;for(let k=0;k<(compact?1:2);k++){const rr=13.75+k*.60+.1*Math.sin(i*2.1),x=Math.sin(a)*rr,z=Math.cos(a)*rr;const l=box("water-rim-shimmer",x,-.626+k*.006,z,.28+.52*rng(),.012,.034+rng()*.029,cyan);l.rotation.y=a+(rng()-.5)*.2;}}
 const posts=[];for(let i=0;i<24;i++){const a=TAU*i/24;if(Math.cos(a)>.92)continue;const x=Math.sin(a)*12.95,z=Math.cos(a)*12.95;posts.push({i,x,z});cyl("rope-post",x,.61,z,1.22,.25,.21,dark,10);cyl("rope-finial",x,1.24,z,.12,.39,.28,gold,10);if(i%4===0)lantern(x,1.28,z,root,.72);}
 for(let i=0;i<posts.length-1;i++){const a=posts[i],b=posts[i+1];if(b.i-a.i!==1)continue;tube("sagged-rope",Array.from({length:9},(_,j)=>{const t=j/8;return[a.x+(b.x-a.x)*t,1.06-.26*Math.sin(Math.PI*t),a.z+(b.z-a.z)*t];}),.055,rope);}
 // Entry arch with stairs represented by low decorative exterior stone slabs;
 // playable disc remains level to maintain mobile and multiplayer collisions.
 for(const side of [-1,1]){
  box("entry-stone-pier",side*2.65,.66,12.3,.86,1.3,.86,stoneEdge);
  lantern(side*2.65,1.30,12.3,root,1.18);
  beam("entry-curved-timber",[side*3.0,0,13.6],[side*3.0,5.0,13.6],.44,.55,dark);
  beam("entry-arch-brace",[side*3.0,4.25,13.6],[side*1.65,5.61,13.6],.38,.49,dark);
 }
 box("entry-top-beam",0,5.58,13.6,4.0,.45,.54,dark);
 textPlate("RETURN TO FANTASYLAND",0,4.67,13.25,4.78,.48,root,-1);
 const exitPick=box("pirates-exit-trigger",0,2.5,13.45,4.9,5,.15,mat("exit-pick","#ffffff",0),root,false);exitPick.visibility=0;exitPick.isPickable=true;exitPick.actionManager=new B.ActionManager(scene);exitPick.actionManager.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,onExit));
 // Ship stern in the lagoon, detailed tiered hull planking, balustrades,
 // warm captain's windows, gold scrollwork and torn cloth.
 const ship=new B.TransformNode("pirate-galleon",scene);ship.parent=root;ship.position.set(4.6,-.77,-17.65);ship.rotation.y=-.98;
 // Continuous wooden hull planked into genuine strakes, including a
 // closed transom and deck. The damp dark oak hull now supports the stern
 // architecture rather than looking like a group of floating shelves.
 const sections=[[-8.45,.12,.48],[-7.4,1.18,.87],[-6.1,2.20,1.0],[-4.4,2.92,1.08],[-2.5,3.54,1.10],[-.4,3.83,1.06],[1.5,3.84,1.01],[2.85,3.72,.97],[3.60,3.43,.95]];
 const levels=[.03,.17,.29,.42,.55,.68,.81,.92,1.03];
 const hullPoint=(section,v,side)=>{const [z,width,lift]=section,shape=v*(.90+.10*v)+.07*Math.sin(Math.PI*v);
  return [side*width*shape,.13+v*4.72*lift,z-(v<.26?.23*(.26-v):0)];};
 function shipSurface(name,pos,uv,indices,material,axis,sign=1){
  const normals=[];B.VertexData.ComputeNormals(pos,indices,normals);let value=0;for(let i=axis;i<normals.length;i+=3)value+=normals[i]*sign;
  if(value<0){for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];B.VertexData.ComputeNormals(pos,indices,normals);}
  const vd=new B.VertexData();vd.positions=pos;vd.indices=indices;vd.normals=normals;vd.uvs=uv;
  const mesh=new B.Mesh(name,scene);vd.applyToMesh(mesh);material.backFaceCulling=false;return add(mesh,0,0,0,material,ship,false);
 }
 for(let k=0;k<levels.length-1;k++)for(const side of [-1,1]){
  const ps=[],uv=[],idx=[],v0=levels[k],v1=levels[k+1];
  for(let i=0;i<sections.length;i++){for(const v of [v0,v1]){ps.push(...hullPoint(sections[i],v,side));uv.push((sections[i][0]+8.45)/3.2,v*6.0);}if(i<sections.length-1){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2);}}
  const m=k===6||k===7?blue:k%3===0?dark:hull;shipSurface("galleon-closed-hull-strake",ps,uv,idx,m,0,side);
  if(k%2===0||k>=5)tube("hull-strake-edge",sections.map(sec=>{const [x,y,z]=hullPoint(sec,v1,side);return[x+side*.033,y,z];}),k>=6?.050:.030,k>=6?gold:dark,ship,false);
 }
 // Bow and stern caps connect every strake; the stern leans slightly with
 // the hull and maintains the same visible Paris-inspired placement.
 for(const end of [0,sections.length-1])for(let k=0;k<levels.length-1;k++){
  const v0=levels[k],v1=levels[k+1],sec=sections[end],p=[...hullPoint(sec,v0,-1),...hullPoint(sec,v0,1),...hullPoint(sec,v1,1),...hullPoint(sec,v1,-1)];
  shipSurface("galleon-solid-transom",p,[0,v0*6,2.5,v0*6,2.5,v1*6,0,v1*6],[0,1,2,0,2,3],k>=6?blue:k%3===0?dark:hull,2,end===0?-1:1);
 }
 const deckP=[],deckU=[],deckI=[];for(let i=0;i<sections.length;i++){const sec=sections[i];for(const side of [-1,1]){const [x,y,z]=hullPoint(sec,1.025,side);deckP.push(x,y+.02,z);deckU.push(side>0?2.8:0,(z+8.5)/3.8);}if(i<sections.length-1){const q=i*2;deckI.push(q,q+1,q+2,q+1,q+3,q+2);}}
 shipSurface("galleon-sculpted-deck",deckP,deckU,deckI,dark,1);
 // Height and position of closed scenic hatch panels follow the real hull
 // sides; they are decorative timber panels, never interactable weapons.
 for(const side of [-1,1])for(const z of [-4.2,-2.2,-.20,1.75]){
  const sec=sections.reduce((a,b)=>Math.abs(a[0]-z)<Math.abs(b[0]-z)?a:b),q=hullPoint(sec,.88,side);
  chamfer("galleon-hatch-frame",q[0]+side*.045,q[1],sec[0],.15,.66,.76,.04,dark,ship,false);
  chamfer("galleon-closed-hatch",q[0]+side*.125,q[1],sec[0],.04,.49,.59,.015,hull,ship,false);
  for(const j of [-1,1])box("galleon-hatch-gilded-hinge",q[0]+side*.153,q[1]+j*.17,sec[0],.04,.045,.60,gold,ship,false);
 }
 // A supported two-level captain's stern with amber arched windows,
 // carved gilded ribs, layered railing and a proper dark-wood roof cap.
 chamfer("stern-cabin-volume",0,5.95,2.75,7.65,2.03,1.92,.09,blue,ship,false);
 box("stern-cabin-bottom",0,4.94,3.26,8.10,.26,1.11,dark,ship,false);
 box("stern-cabin-cornice",0,6.95,3.25,8.20,.24,1.18,gold,ship,false);
 for(let i=-4;i<=4;i++){
   const x=i*.82;chamfer("stern-window-frame",x,5.78,3.77,.73,1.66,.19,.055,gold,ship,false);
   chamfer("stern-warm-window",x,5.79,3.882,.54,1.37,.075,.025,windowGlow,ship,false);
   globe("window-arched-crown",x,6.41,3.897,.54,.48,.075,windowGlow,ship,false);
   box("window-mullion",x,5.79,3.938,.055,1.46,.055,dark,ship,false);box("window-cross",x,5.78,3.942,.56,.057,.055,dark,ship,false);
   for(const dx of [-.36,.36])cyl("stern-baluster",x+dx,4.54,3.90,.70,.12,.09,gold,8,ship,false);
 }
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){const y=2.16+j*.76;beam("stern-carved-corner-rib",[s*(2.00+j*.39),y,3.44],[s*(2.70+j*.36),y+.70,3.68],.09,.14,gold,ship,false);}
  beam("stern-gallery-bracket",[s*3.01,3.68,3.20],[s*3.50,4.89,3.98],.15,.18,dark,ship,false);
  cyl("stern-cabin-pilaster",s*3.77,5.9,3.79,2.06,.21,.18,gold,12,ship,false);
 }
 for(const y of [4.09,4.92,6.68])box("stern-rail",0,y,3.96,8.10,.14,.17,gold,ship,false);
 box("stern-raised-deck",0,5.02,-.55,7.86,.18,7.75,dark,ship,false);
 chamfer("stern-crown",0,7.10,3.25,8.28,.39,.67,.08,blue,ship,false);
 for(const s of [-1,1])for(let j=0;j<2;j++)tube("stern-scroll",Array.from({length:21},(_,i)=>{let t=i/20,a=t*TAU*1.1;return[s*(1.5+j*2.1)+Math.cos(a)*(.85-.52*t),7.32+Math.sin(a)*(.58-.37*t),3.65];}),.068,goldLight,ship,false);
 // Central carved compass badge on the stern crest, framed by two original
 // spiral flourishes. An emblem, not a signal that chest III has better loot.
 const badge=cyl("galleon-crest-badge",0,7.37,3.66,.13,1.05,1.05,dark,24,ship,false);badge.rotation.x=Math.PI/2;
 const rim=torus("galleon-crest-gilt",0,7.37,3.75,1.05,.065,goldLight,ship,false);rim.rotation.x=Math.PI/2;
 for(let i=0;i<8;i++){const a=i*TAU/8;beam("galleon-crest-compass-ray",[0,7.37,3.77],[Math.cos(a)*(i%2?.30:.42),7.37+Math.sin(a)*(i%2?.30:.42),3.77],.056,.047,gold,ship,false);}
 for(const s of [-1,1]){lantern(s*3.65,7.36,3.25,ship,.9,false);beam("galleon-mast",[s*1.8,5.0,-.4],[s*1.8,12.9,-.55],.25,.28,dark,ship,false);
  beam("yardarm",[s*1.8-2.7,11.8,-.52],[s*1.8+2.7,11.8,-.52],.18,.19,dark,ship,false);
  const sailP=[],sailU=[],sailI=[],sailN=[],cols=12,rows=9;
  for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){const u=k/cols,v=j/rows;const x=(u-.5)*4.4,y=11.73-v*(3.7+.35*Math.sin(u*19)*v**5),z=-.48+.75*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);sailP.push(s*1.8+x,y,z);sailU.push(u,v);if(j<rows&&k<cols){const a=j*(cols+1)+k,b=a+cols+1;sailI.push(a,b,a+1,b,b+1,a+1);}}
  B.VertexData.ComputeNormals(sailP,sailI,sailN);const sv=new B.VertexData();sv.positions=sailP;sv.indices=sailI;sv.normals=sailN;sv.uvs=sailU;const cloth=new B.Mesh("galleon-canvas",scene);sv.applyToMesh(cloth);sail.backFaceCulling=false;add(cloth,0,0,0,sail,ship,false);
  for(const dx of [-1,1]){
   tube("rigging",[[s*1.8+dx*2.35,5.2,1.1],[s*1.8,12.3,-.5]],.034,rope,ship,false);
   const U=dx*.38+.5;const pts=Array.from({length:10},(_,j)=>{const v=j/9;return[s*1.8+(U-.5)*4.4,11.73-v*(3.7+.35*Math.sin(U*19)*v**5),-.448+.75*Math.sin(Math.PI*U)*Math.sin(Math.PI*v)];});tube("sail-stitched-edge",pts,.018,rope,ship,false);
  }
 }
 // Pirate cavern timberwork: buttressed weathered beams on the far
 // rock faces, metal rings and hanging lanterns framed above the lagoon.
 for(const side of [-1,1]){
  const x=side*15.2,z=-7.0;
  beam("cave-timber-stanchion",[x,-.4,z],[x,9.3,z],.66,.72,dark);
  beam("cave-timber-buttress",[x,6.3,z],[side*12.8,9.5,z],.48,.52,woodLight);
  for(let j=0;j<5;j++)tube("beam-rope-lashing",Array.from({length:17},(_,k)=>{let a=k*TAU/16;return[x+.41*Math.cos(a),6.9+j*.10,z+.44*Math.sin(a)];}),.046,rope);
  beam("lantern-hanger",[x,6.1,z],[side*13.2,5.8,z],.13,.13,black);lantern(side*13.2,4.70,z,root,1.35);
  const flag=box("pirate-banner",x,5.50,z+.52,1.36,2.38,.05,red);flag.rotation.y=0;
  const symbol=texture("pirate-banner-symbol-"+side,128,256,(c,w,h)=>{c.fillStyle="#8a2e2f";c.fillRect(0,0,w,h);c.strokeStyle="#e7bf73";c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);c.fillStyle="#edcb80";c.font="bold 68px Georgia";c.textAlign="center";c.fillText("✦",w/2,110);c.font="bold 25px Georgia";c.fillText("PIRATES",w/2,148);});
  const fm=mat("banner-face-"+side,"#ffffff",.02);fm.disableLighting=true;fm.emissiveTexture=symbol;const face=add(M.CreatePlane("pirate-banner-art",{width:1.34,height:2.30},scene),x,5.50,z+.57,fm,root,false);face.rotation.y=Math.PI;
 }
 // Left dock with timber beams and small lanterns, entirely scenic.
 for(let i=0;i<9;i++){box("dock-plank",-12.5,1.35,-15.1+i*.48,5.7,.21,.44,woodLight);if(i%4===0){box("dock-post",-15.2,.45,-15.1+i*.48,.36,2.1,.37,dark);box("dock-post",-9.8,.45,-15.1+i*.48,.36,2.1,.37,dark);lantern(-9.8,1.55,-15.1+i*.48,root,.75);}}
 // Diagonal bracing, individual bollards and tied lines make the old
 // isolated landing look like a real smuggler's dock.
 for(const x of [-15.05,-10.0]){
  for(const z of [-15.0,-12.0]){
   cyl("dock-mooring-bollard",x,1.75,z,.92,.24,.21,dark,10);cyl("dock-bollard-cap",x,2.21,z,.11,.39,.25,gold,12);
   beam("dock-support-knee",[x,-.44,z],[x,1.25,z+.65],.18,.19,dark);
  }
  tube("dock-slack-mooring-rope",Array.from({length:13},(_,i)=>{const t=i/12;return[x,2.0-.24*Math.sin(Math.PI*t),-15+3*t];}),.042,rope);
 }
 for(let i=0;i<8;i++){const z=-15.5+i*.50;box("dock-plank-endgrain",-12.5,1.464,z,5.55,.018,.042,dark);}
 // Rock-edge props: casks, copper compass, anchor, old treasure crates,
 // and coin spill beyond player collision floor.
 function barrel(x,z,scale=1){
  const n=compact?12:18,profile=[[.04,.42],[.15,.48],[.38,.54],[.68,.565],[.96,.54],[1.21,.48],[1.33,.42]],p=[],nrm=[],ix=[],uv=[];
  for(let j=0;j<profile.length;j++){const [y,r]=profile[j];for(let i=0;i<=n;i++){const a=i*TAU/n;p.push(Math.cos(a)*r*scale,y*scale,Math.sin(a)*r*scale);uv.push(i/n*3.2,j/(profile.length-1));if(j&&i<n){const q=(j-1)*(n+1)+i,t=q+n+1;ix.push(q,t,q+1,q+1,t,t+1);}}}
  B.VertexData.ComputeNormals(p,ix,nrm);let dot=0;for(let j=0;j<p.length;j+=3)dot+=p[j]*nrm[j]+p[j+2]*nrm[j+2];if(dot<0){for(let j=0;j<ix.length;j+=3)[ix[j+1],ix[j+2]]=[ix[j+2],ix[j+1]];B.VertexData.ComputeNormals(p,ix,nrm);}
  const vd=new B.VertexData();vd.positions=p;vd.indices=ix;vd.normals=nrm;vd.uvs=uv;const m=new B.Mesh("cask-turned-staves",scene);vd.applyToMesh(m);add(m,x,0,z,woodLight);
  cyl("cask-wooden-head",x,1.315*scale,z,.065*scale,.84*scale,.84*scale,wood,18);
  for(const [y,r] of [[.17,.49],[.46,.56],[.91,.56],[1.20,.49]]){const hoop=torus("cask-riveted-iron-hoop",x,y*scale,z,r*2*scale,.061*scale,black);hoop.rotation.x=0;}
  for(let j=0;j<n;j++){const a=j*TAU/n;const pts=profile.map(([y,r])=>[x+(r+.008)*scale*Math.cos(a),y*scale,z+(r+.008)*scale*Math.sin(a)]);tube("cask-stave-seam",pts,.014*scale,dark);}
 }
 // Weathered shore outcrops deliberately top out below the existing
 // flagstone disk: grouped scenic casks/crates no longer float over water.
 for(const side of [-1,1]){
  for(const [x,z,w,d] of [[14.05,3.1,1.62,1.2],[14.30,.4,1.35,1.18],[14.50,-3.2,1.26,1.10]])rockAt(side*x,-.42,z,w,.43,d,rock[2]);
  rockAt(side*15.25,-.28,1.6,1.12,.43,.80,rock[0]);
  for(let j=0,N=compact?13:19;j<N;j++){const angle=j*2.399,rr=.54*Math.sqrt((j+.4)/N),X=side*(15.20+Math.cos(angle)*rr),Z=1.6+Math.sin(angle)*rr*.7;const p=cyl("shore-treasure-doubloon",X,.165+(j%4)*.034,Z,.032,.17,.17,coinMat,10);p.rotation.x=.04*Math.sin(j*2);}
 }
 rockAt(14.6,-.43,-5.6,1.22,.44,1.18,rock[1]);
 for(const s of [-1,1]){
  barrel(s*13.4,3.1,1.15);barrel(s*14,-3.2,.78);
  box("treasure-crate",s*13.7,.43,.4,1.26,.86,1.3,woodLight);for(const x of [-.49,.49])box("crate-band",s*13.7+x,.44,1.08,.10,.89,.06,dark);
  for(let i=0;i<24;i++)cyl("coin",s*(13.3+rng()*.95),.04+rng()*.08,1.2+rng()*1.5,.045,.18,.18,coinMat,10);
  lantern(s*13.7,.9,.4,root,.82);
 }
 const anchorX=14.5,anchorZ=-5.6;
 beam("anchor-shank",[anchorX,0,anchorZ],[anchorX,3.1,anchorZ],.22,.18,black);
 tube("anchor-arms",Array.from({length:19},(_,i)=>{const a=Math.PI+i*Math.PI/18;return[anchorX+Math.cos(a)*1.18,1.05+Math.sin(a)*.90,anchorZ];}),.16,black);
 box("anchor-cross",anchorX,2.5,anchorZ,1.55,.16,.18,black);torus("anchor-ring",anchorX,3.23,anchorZ,.56,.12,gold).rotation.x=Math.PI/2;
 // Five identical interactable chest geometry. Hinged lid surfaces use real
 // barrel curvature, side panels and brass bands rather than a box lid.
 const actors=[];
 for(const c of piratesChests){
   const actor=new B.TransformNode("pirate-chest-"+c.id,scene);actor.parent=root;actor.position.set(c.x-piratesRoom.x,0,c.z);actor.rotation.y=c.yaw;
   cyl("pirate-chest-plinth",0,.27,0,.54,3.56,3.56,stoneEdge,compact?24:32,actor,false);
   cyl("pirate-chest-plinth-moulding",0,.49,0,.14,3.44,3.37,limestone,compact?24:32,actor,false);
   cyl("plinth-lower-shadow-bead",0,.075,0,.065,3.53,3.53,dark,24,actor,false);
   torus("plinth-rubbed-brass-fillet",0,.49,0,3.44,.043,gold,actor,false);
   for(let j=0;j<12;j++){const angle=j*TAU/12+.08;const p=box("plinth-engraved-recess",Math.sin(angle)*1.75,.26,Math.cos(angle)*1.75,.028,.23,.045,dark,actor,false);p.rotation.y=angle;}
   textPlate(c.roman,0,.27,1.804,1.25,.35,actor);
   const base=new B.TransformNode("pirate-chest-body-"+c.id,scene);base.parent=actor;base.position.y=.56;
   chamfer("chest-body",0,.52,0,2.37,1.04,1.54,.065,wood,base,false);
   chamfer("chest-front-inlay",0,.58,.787,1.86,.62,.048,.018,woodLight,base,false);
   // Carved panels framed in mahogany; fine gilded rims read as embossed
   // fittings rather than covering the whole case in flat gold.
   for(const y of [.29,.88]){chamfer("chest-inlay-wood-rim",0,y,.808,1.88,.055,.066,.012,dark,base,false);box("chest-inlay-fine-gilt",0,y+.01,.848,1.79,.025,.020,gold,base,false);}
   for(const x of [-.92,.92])chamfer("chest-inlay-vertical-rim",x,.585,.809,.055,.57,.060,.012,dark,base,false);
   for(const side of [-1,1]){
    chamfer("chest-side-panel",side*1.185,.56,0,.055,.65,1.08,.02,woodLight,base,false);
    for(const y of [.25,.88])box("chest-side-panel-rim",side*1.216,y,0,.025,.044,1.08,dark,base,false);
   }
   for(const x of [-1.09,1.09]){
     for(const z of [-.76,.76])chamfer("chest-gold-corner",x,.54,z,.17,1.08,.18,.035,gold,base,false);
     for(const z of [-.79,.79])for(const y of [.18,.90])globe("chest-rivet",x,y,z,.095,.095,.05,goldLight,base,false);
     torus("side-handle",x*1.10,.66,0,.40,.065,gold,base,false).rotation.z=Math.PI/2;
   }
   for(const y of [.10,.96]){chamfer("chest-gold-rail",0,y,.80,2.38,.12,.12,.025,gold,base,false);chamfer("chest-gold-back-rail",0,y,-.80,2.38,.12,.12,.025,gold,base,false);
    for(const x of [-.86,-.43,0,.43,.86]){const stud=cyl("chest-hammered-stud",x,y,.869,.037,.057,.045,goldLight,8,base,false);stud.rotation.x=Math.PI/2;}}
   for(const s of [-1,1]){
     tube("chest-ornate-scroll",Array.from({length:23},(_,i)=>{let t=i/22,a=t*TAU*1.14;return[s*.58+Math.cos(a)*(.39-.24*t),.55+Math.sin(a)*(.20-.13*t),.831];}),.037,goldLight,base,false);
   }
   const lock=chamfer("chest-lock",0,.82,.852,.40,.43,.11,.05,gold,base,false);
   chamfer("chest-lock-escutcheon",0,.82,.915,.27,.31,.030,.012,goldLight,base,false);
   for(const x of [-.155,.155])for(const y of [.66,.98]){const stud=cyl("chest-lock-pin",x,y,.921,.026,.044,.035,goldLight,8,base,false);stud.rotation.x=Math.PI/2;}
   globe("keyhole",0,.82,.940,.105,.11,.025,black,base,false);box("keyhole-slot",0,.75,.940,.048,.13,.025,black,base,false);
   for(const side of [-1,1])tube("chest-brass-leaf",[[side*.36,.51,.84],[side*.42,.48,.84],[side*.53,.50,.84],[side*.58,.55,.84]],.018,gold,base,false);
   const lid=new B.TransformNode("chest-hinge-"+c.id,scene);lid.parent=base;lid.position.set(0,1.04,-.77);
   function surface(name,x0,x1,th0,th1,rad,material,segments=6){
    const verts=[],indices=[],normals=[],uv=[];
    for(let j=0;j<=segments;j++){const t=th0+(th1-th0)*j/segments;for(const x of [x0,x1]){verts.push(x,rad*Math.sin(t),.77+rad*Math.cos(t));normals.push(0,Math.sin(t),Math.cos(t));uv.push((x-x0)/(x1-x0),j/segments);}}
    for(let j=0;j<segments;j++){let k=j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
    const m=new B.Mesh(name,scene),v=new B.VertexData();v.positions=verts;v.indices=indices;v.normals=normals;v.uvs=uv;v.applyToMesh(m);material.backFaceCulling=false;return add(m,0,0,0,material,lid,false);
   }
   for(let j=0;j<9;j++){
    const a=j*Math.PI/9;surface("curved-wood-lid",-1.18,1.18,a+.006,(j+1)*Math.PI/9-.006,.77,j%3===1?woodLight:wood,compact?4:6);
    if(j)surface("curved-oak-stave-seam",-1.17,1.17,a-.006,a+.006,.764,dark,2);
   }
   for(const x of [-1.09,1.09])surface("curved-brass-lid-band",x-.095,x+.095,0,Math.PI,.80,gold,24);
   surface("curved-center-brass",-0.07,.07,0,Math.PI,.796,gold,24);
   // Solid side caps and backing plate keep the open lid believable.
   for(const side of [-1,1]){
     const verts=[side*1.18,0,.77],indices=[],uv=[.5,0];
     for(let j=0;j<=24;j++){let t=Math.PI*j/24;verts.push(side*1.18,.77*Math.sin(t),.77+.77*Math.cos(t));uv.push((1+Math.cos(t))/2,Math.sin(t));if(j>0)indices.push(0,j,j+1);}
     const normals=[];B.VertexData.ComputeNormals(verts,indices,normals);const v=new B.VertexData();v.positions=verts;v.indices=indices;v.normals=normals;v.uvs=uv;const mesh=new B.Mesh("lid-rounded-end",scene);v.applyToMesh(mesh);add(mesh,0,0,0,wood,lid,false);
   }
   box("lid-undercap",0,.017,.77,2.36,.062,1.53,wood,lid,false);
   // The red velvet lining only becomes visible after the original hinge
   // opens; a narrow worn gilded border reads like an old keepsake chest.
   box("lid-inner-velvet",0,-.027,.77,2.10,.024,1.29,velvet,lid,false);
   for(const z of [.125,1.415])box("lid-interior-gilt-edge",0,-.042,z,2.15,.018,.044,gold,lid,false);
   for(const x of [-1.07,1.07])box("lid-interior-gilt-edge",x,-.043,.77,.044,.020,1.29,gold,lid,false);
   for(const x of [-1.09,1.09])for(const t of [.26,1.08,1.90,2.73])globe("lid-band-hammered-stud",x,.807*Math.sin(t),.77+.807*Math.cos(t),.064,.058,.058,goldLight,lid,false);
   for(const x of [-1.02,1.02])chamfer("lid-inner-hinge-plate",x,-.018,.09,.24,.083,.21,.018,black,lid,false);
   const inside=box("chest-treasure-bed",0,1.048,0,2.04,.06,1.23,dark,base,false);inside.isVisible=false;
   const lootRoot=new B.TransformNode("chest-gold-loot-"+c.id,scene);lootRoot.parent=base;lootRoot.position.y=1.08;
   // The entire doubloon bed is purely cosmetic and identical in each
   // actor. It is only visible after the existing successful chest action.
   const coins=compact?34:48;
   for(let j=0;j<coins;j++){const a=j*2.399,r=.75*Math.sqrt((j+.9)/coins),X=Math.cos(a)*r*1.24,Z=Math.sin(a)*r*.73,Y=.028+(j%5)*.036;const co=cyl("chest-gold-coin",X,Y,Z,.042,.164+(j%3)*.019,.164+(j%3)*.019,coinMat,10,lootRoot,false);co.rotation.set(Math.sin(a)*.13,0,Math.cos(a)*.12);}
   for(const [X,Z,H] of [[-.55,-.27,3],[.51,.27,4],[-.18,.25,3]])for(let i=0;i<H;i++)cyl("chest-doubloon-stack",X,.038+i*.04,Z,.035,.21,.21,coinMat,12,lootRoot,false);
   for(const [X,Y,Z,R,m] of [[.31,.20,-.10,.16,gemTeal],[-.39,.14,.15,.13,gemRuby],[.04,.19,.27,.11,gemTeal]]){const gem=add(M.CreatePolyhedron("chest-treasure-jewel",{type:1,size:R},scene),X,Y,Z,m,lootRoot,false);gem.scaling.set(.86,1.1,.86);gem.rotation.y=R*12;}
   lootRoot.setEnabled(false);
   const hit=box("chest-click-target",0,1.24,0,2.72,2.50,1.90,black,actor,false);
   hit.visibility=0;hit.isPickable=true;hit.metadata={piratesChest:c.id};hit.actionManager=new B.ActionManager(scene);hit.actionManager.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,()=>onChest(c.id)));
   actors.push({id:c.id,actor,base,lid,inside,hit,lootRoot});
 }
 // Reduce draw calls without combining any independently animated node,
 // selectable mesh or treasure glint. All transforms are baked in parent-local space.
 function batchLocal(parent,exclude=[]){
   const byMaterial=new Map();for(const m of parent.getChildren(undefined,true)){if(!(m instanceof B.Mesh)||exclude.includes(m)||m.isPickable||!m.material||!m.getTotalVertices())continue;
    if(!byMaterial.has(m.material))byMaterial.set(m.material,[]);byMaterial.get(m.material).push(m);}
   for(const [material,parts] of byMaterial){if(parts.length<2)continue;for(const p of parts)p.parent=null;const merged=B.Mesh.MergeMeshes(parts,true,true);merged.parent=parent;merged.name="pirate-batch-"+material.name;merged.isPickable=false;}
 }
 batchLocal(ship);for(const a of actors){batchLocal(a.actor,[a.hit]);batchLocal(a.base,[a.inside]);batchLocal(a.lid);batchLocal(a.lootRoot);}
 // Batch static meshes with valid UVs. The five lids and hit targets remain
 // separate moving objects; static surfaces use low draw call counts.
 for(const [m,parts] of staticParts){const items=parts.filter(p=>!p.isDisposed());if(!items.length)continue;for(const p of items)p.parent=null;
  const merged=B.Mesh.MergeMeshes(items,true,true);merged.name="pirate-static-"+m.name;merged.parent=root;merged.isPickable=false;
 }
 // Warm foreground and blue lagoon lights illuminate geometry and avatars.
 const shadowTex=texture("plinth-contact-shadow",128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w*.50);g.addColorStop(0,"#000000aa");g.addColorStop(.48,"#00000070");g.addColorStop(.78,"#00000031");g.addColorStop(1,"#00000000");c.fillStyle=g;c.fillRect(0,0,w,h);});shadowTex.hasAlpha=true;
 const sm=mat("contact-shadow","#17171d",0);sm.disableLighting=true;sm.opacityTexture=shadowTex;sm.backFaceCulling=false;
 const glowTex=texture("pool-light",128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.50);g.addColorStop(0,"#ffd19d78");g.addColorStop(.30,"#ffbc674d");g.addColorStop(.58,"#f3ad5226");g.addColorStop(1,"#ffbd5900");c.fillStyle=g;c.fillRect(0,0,w,h);});glowTex.hasAlpha=true;
 const glowMat=mat("lantern-pool","#ffffff",0);glowMat.disableLighting=true;glowMat.emissiveTexture=glowTex;glowMat.opacityTexture=glowTex;glowMat.backFaceCulling=false;
 for(const c of piratesChests){
  const S=add(M.CreatePlane("chest-soft-contact-shadow",{width:4.42,height:4.42},scene),c.x-piratesRoom.x,.059,c.z,sm,root,false);S.rotation.x=Math.PI/2;
  const g=add(M.CreatePlane("warm-chest-pool",{width:5.25,height:5.25},scene),c.x-piratesRoom.x,.075,c.z+1.58,glowMat,root,false);g.rotation.x=Math.PI/2;
 }
 const revealTexture=texture("reveal-halo",128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w*.50);g.addColorStop(0,"#fff6ceef");g.addColorStop(.20,"#ffe6aebb");g.addColorStop(.48,"#ffc46769");g.addColorStop(.76,"#efab3822");g.addColorStop(1,"#ffc35b00");c.fillStyle=g;c.fillRect(0,0,w,h);});revealTexture.hasAlpha=true;
 const revealFX=createTreasureRevealEffects(scene,{root,compact,coinMat,haloTexture:revealTexture,mat,add});
 const lights=[];
 for(const [x,y,z,col,power,range] of [[-9,4.4,1.4,"#ffd19b",1.32,25],[9,4.7,2.3,"#ffca8b",1.42,25],[0,9.0,-11.5,"#91bfce",1.12,31]]){
  const l=new B.PointLight("pirate-room-lamp",new V(x+piratesRoom.x,y,z),scene);l.diffuse=B.Color3.FromHexString(col);l.specular=l.diffuse.scale(.48);l.intensity=power;l.range=range;l.setEnabled(false);lights.push(l);
 }
 let lightingBackup=null,disposed=false;
 function lighting(on){
  if(on&&!lightingBackup){
   const parkLights=["sky-light","sun"].map(n=>scene.getLightByName?.(n)).filter(Boolean).map(light=>({light,intensity:light.intensity,enabled:light.isEnabled()})),sky=scene.getMeshByName?.("park-sky");
   lightingBackup={parkLights,sky,skyEnabled:sky?.isEnabled(),clear:scene.clearColor?.clone()};
   for(const {light,intensity} of parkLights){
    if(light.name==="sun"){light.setEnabled(false);light.intensity=0;}
    else light.intensity=intensity*.45;
   }
   sky?.setEnabled(false);scene.clearColor=new B.Color4(.025,.037,.055,1);
  }else if(!on&&lightingBackup){
   const b=lightingBackup;for(const {light,intensity,enabled} of b.parkLights){light.intensity=intensity;light.setEnabled(enabled);}
   b.sky?.setEnabled(b.skyEnabled);if(b.clear)scene.clearColor=b.clear;lightingBackup=null;
  }
 }
 let reveal=null;
 function callback(r,phase){if(!r||r.lastPhase===phase)return;r.lastPhase=phase;try{r.onPhase(phase);}catch(error){console.warn("Treasure reveal phase",error);}}
 function notifyComplete(r){if(!r||r.called)return;r.called=true;try{r.onComplete();}catch(error){console.warn("Treasure reveal completion",error);}}
 function reset(){const r=reveal;reveal=null;revealFX.clear();for(const a of actors){a.base.rotation.z=0;a.lid.rotation.x=0;a.inside.isVisible=false;a.lootRoot.setEnabled(false);}notifyComplete(r);}
 function completeReveal(){const r=reveal;if(!r)return false;reveal=null;r.a.base.rotation.z=0;r.a.lid.rotation.x=-1.23;r.a.inside.isVisible=true;r.a.lootRoot.setEnabled(true);revealFX.clear();notifyComplete(r);return true;}
 function open(id,reduced=false,onComplete=()=>{},{kind="normal",onPhase=()=>{}}={}){
  if(disposed){onComplete();return;}reset();const a=actors.find(a=>a.id===id);if(!a){onComplete();return;}
  const r={a,time:0,onComplete,onPhase,kind:treasureRevealKind(kind),lastPhase:null,called:false};
  reveal=r;if(reduced){completeReveal();return;}revealFX.begin(a,r.kind);callback(r,"suspense");
 }
 function update(dt){if(disposed||!root.isEnabled())return;waterTex.uOffset=(waterTex.uOffset+dt*.008)%1;if(maps.water.normal)maps.water.normal.uOffset=waterTex.uOffset;if(!reveal)return;const r=reveal,a=r.a;r.time+=Math.min(.12,Math.max(0,Number(dt)||0));const f=treasureRevealFrame(r.kind,r.time);
  a.base.rotation.z=f.roll;a.lid.rotation.x=f.lid;a.inside.isVisible=f.loot;a.lootRoot.setEnabled(f.loot);revealFX.update(f);
  if(f.complete){completeReveal();return;}callback(r,f.stage);
 }
 function enable(on){if(disposed)return;lighting(on);root.setEnabled(on);for(const l of lights)l.setEnabled(on);if(!on)reset();}
 function dispose(){if(disposed)return;enable(false);disposed=true;
  // These are room-local materials and textures, never shared park assets.
  revealFX.dispose();for(const l of lights)l.dispose();root.dispose(false,false);
  for(const m of ownedMaterials)m.dispose(false,false);
  for(const t of ownedTextures)t.dispose();
 }
 root.metadata={pirateHero:true,compact,authoredCavern:caveHero.metadata,interactiveChests:actors.length,ownedMaterials:ownedMaterials.length,ownedTextures:ownedTextures.length};
 enable(false);
 return {root,actors,enable,reset,open,update,completeReveal,revealFX,lights,dispose,get reveal(){return reveal?{kind:reveal.kind,time:reveal.time,stage:reveal.lastPhase}:null;}};
}

// Temporary Fantasyland portal: actual timber arch, nautical shield, rope,
// lanterns and clearly readable name. Removed when Adventureland opens.
export function buildPiratesPortal(scene,onEnter=()=>{},{lowMemory=false}={}){
 const B=BABYLON,M=B.MeshBuilder;
 const root=new B.TransformNode("pirates-temporary-portal",scene);root.position.set(piratesPortal.x,0,piratesPortal.z);root.rotation.y=piratesPortal.yaw;
 function mat(name,col,em=0){const m=new B.StandardMaterial("pirate-portal-"+name,scene);m.diffuseColor=B.Color3.FromHexString(col);m.emissiveColor=m.diffuseColor.scale(em);return m;}
 const wood=mat("wood","#5e3822"),gold=mat("gold","#ddad55"),blue=mat("deep-blue","#143d50",.18),black=mat("iron","#17262c"),amber=mat("lantern","#ffc860",.65),stone=mat("stone","#a18d72");
 function box(n,x,y,z,w,h,d,m){const q=M.CreateBox(n,{width:w,height:h,depth:d},scene);q.parent=root;q.position.set(x,y,z);q.material=m;q.isPickable=false;return q;}
 function cyl(n,x,y,z,h,b,t,m){const q=M.CreateCylinder(n,{height:h,diameterBottom:b,diameterTop:t,tessellation:12},scene);q.parent=root;q.position.set(x,y,z);q.material=m;q.isPickable=false;return q;}
 box("pirate-portal-back",0,1.98,0,3.74,3.96,.34,blue);
 for(const s of [-1,1]){
   box("pirate-portal-foot",s*1.9,.27,0,.84,.54,1.0,stone);
   box("pirate-portal-beam",s*1.9,2.22,0,.55,4.25,.64,wood);
   for(let n=0;n<4;n++)box("pirate-portal-rope",s*1.9,1.18+n*.08,.02,.63,.06,.70,gold);
   box("pirate-portal-lamp-bracket",s*1.9,2.97,.38,.12,.14,.58,black);
   cyl("pirate-portal-lamp",s*1.9,2.65,.69,.55,.34,.45,amber);cyl("pirate-portal-lamp-roof",s*1.9,3.00,.69,.25,.62,.08,black);
 }
 box("pirate-portal-top",0,4.26,0,4.49,.64,.74,wood);box("pirate-portal-plaque",0,3.56,.22,3.66,.75,.15,black);
 const tex=portalLettering(scene,"pirate-portal-label",1024,224,(ctx,w,h)=>{
  ctx.fillStyle="#183747";ctx.fillRect(0,0,w,h);ctx.textAlign="center";ctx.fillStyle="#f8d990";ctx.font="bold 60px Georgia";ctx.fillText("PIRATES TREASURE ROOM",w/2,118,w-30);ctx.font="32px Georgia";ctx.fillStyle="#e8c987";ctx.fillText("TEMPORARY ENTRANCE",512,176);
 },["PIRATES TREASURE ROOM","TEMPORARY ENTRANCE"],{lowMemory});
 const sign=box("pirate-portal-label",0,3.58,.311,3.56,.66,.012,black);const pm=new B.StandardMaterial("pirate-portal-lettering",scene);pm.disableLighting=true;if(tex)pm.emissiveTexture=tex;else pm.emissiveColor=B.Color3.FromHexString("#183747");const face=M.CreatePlane("pirate-portal-readable",{width:3.56,height:.66},scene);face.parent=root;face.position.set(0,3.58,.33);face.rotation.y=Math.PI;face.material=pm;face.isPickable=false;
 // Correct DynamicTexture constructor is (name,{width,height},scene,mipmaps).
 // The former (name,256,256,scene,true) treated 256 as the Scene and gave
 // an undefined 2D context, aborting the entire Fantasyland room build.
 const t=portalLettering(scene,"pirate-portal-symbol",256,256,(c,W,H)=>{
  c.fillStyle="#143d50";c.fillRect(0,0,W,H);c.strokeStyle="#e1b85e";c.lineWidth=9;c.beginPath();c.arc(128,128,103,0,TAU);c.stroke();
  for(let k=0;k<8;k++){c.save();c.translate(128,128);c.rotate(k*Math.PI/4);c.beginPath();c.moveTo(0,-90);c.lineTo(16,0);c.lineTo(-16,0);c.closePath();c.fillStyle=k%2?"#c18e46":"#f6d385";c.fill();c.restore();}
 },["PIRATES","ENTER"],{lowMemory});
 const symbol=new B.StandardMaterial("portal-compass",scene);symbol.disableLighting=true;if(t)symbol.emissiveTexture=t;else symbol.emissiveColor=B.Color3.FromHexString("#143d50");const p=M.CreatePlane("portal-compass",{width:1.72,height:1.72},scene);p.parent=root;p.position.set(0,2.15,.19);p.rotation.y=Math.PI;p.material=symbol;p.isPickable=true;p.actionManager=new B.ActionManager(scene);p.actionManager.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,onEnter));
 return root;
}
