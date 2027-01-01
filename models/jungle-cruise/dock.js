import {safePortalCanvasTexture,portalLettering} from "../fantasyland/portal-sign-texture.js?v=iosmemory1";
import {dock,nearDock,dockBlocks,jungleDockRoom,jungleDockDecks,jungleDockBuildings,jungleDockStaff,jungleBoarding,jungleDockExit} from "./dock-layout.js?v=roof-portals1";
export {dock,nearDock,dockBlocks} from "./dock-layout.js?v=roof-portals1";
import {safariCastLook,applySafariUniform} from "./dock-uniform.js?v=1";
const TAU=Math.PI*2;
const rngSeed=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function toolkit(scene,root,{portalLowMemory=false}={}){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3;const batches=new Map(),rawBatches=new Map(),rng=rngSeed(903);
 function mat(n,hex,em=0,spec=.12){const m=new B.StandardMaterial("jungle-dock-"+n,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(spec,spec,spec);m.specularPower=40;m.emissiveColor=m.diffuseColor.scale(em);return m;}
 const wood=mat("plank","#a36b36"),dark=mat("dark-timber","#58351f"),trim=mat("golden-timber","#dc9d45"),thatch=mat("thatch","#b7a37a"),thatchShade=mat("thatch-dark","#716d50"),thatchSun=mat("thatch-sun","#d0be94"),rope=mat("hemp-rope","#d0b58a"),iron=mat("iron","#39403c"),brass=mat("brass","#dcb269",.05,.65),glass=mat("windows","#384b42",.025,.42),green=mat("enamel","#244d3f"),sand=mat("sand","#d3a96b"),earth=mat("earth","#886944"),leaf=[mat("leaf-forest","#34753e",.28,.035),mat("leaf-jade","#519d4b",.25,.035),mat("leaf-lime","#87bd4e",.24,.035),mat("leaf-deep","#236645",.30,.025)],bark=mat("palm-bark","#947350"),water=mat("water","#36b8b0",.13,.64),amber=mat("lamp-glow","#ffcf72",.8,.1),red=mat("red-cask","#a8442e"),ivory=mat("canvas","#e6d6b2"),rock=[mat("rock-a","#7c7250"),mat("rock-b","#928566"),mat("rock-c","#68644c")];
 function texture(n,w,h,draw){if(portalLowMemory)return null;return safePortalCanvasTexture(scene,"jungle-"+n,w,h,draw);}
 const woodTex=texture("plank-grain",512,128,(c,w,h)=>{const r=rngSeed(44);c.fillStyle="#aa794c";c.fillRect(0,0,w,h);for(let i=0;i<65;i++){const y=r()*h;c.strokeStyle=i%3?"#6b45292d":"#ffdaa34c";c.lineWidth=.5+r()*2;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(150,y+r()*7,340,y-r()*6,w,y+2);c.stroke();}for(let i=0;i<20;i++){c.fillStyle="#5d3b2440";c.fillRect(r()*w,r()*h,2+r()*6,1+r()*2);}});
 if(woodTex){wood.diffuseTexture=woodTex;wood.diffuseColor.set(1.0,.83,.61);}
 const roofTex=texture("thatch-lines",256,256,(c,w,h)=>{const r=rngSeed(173);c.fillStyle="#c0ac77";c.fillRect(0,0,w,h);for(let i=0;i<180;i++){let x=r()*w;c.strokeStyle=i%2?"#73663b75":"#f5dda080";c.lineWidth=1+r()*1.3;c.beginPath();c.moveTo(x,-2);c.lineTo(x+r()*8-4,h+3);c.stroke();}});if(roofTex){roofTex.wrapU=roofTex.wrapV=B.Texture.WRAP_ADDRESSMODE;roofTex.uScale=2.6;roofTex.vScale=1.25;thatch.diffuseTexture=roofTex;thatchShade.diffuseTexture=roofTex;thatchSun.diffuseTexture=roofTex;}
 // Mottled ochre sandy landing rather than flat cream ground.
 const sandTex=texture("sand-grain",256,256,(c,w,h)=>{const r=rngSeed(944);c.fillStyle="#c8a36b";c.fillRect(0,0,w,h);for(let i=0;i<4500;i++){
   const k=r(),v=k<.5?"#6e573e20":k<.84?"#fff2c32a":"#a17c3e45";c.fillStyle=v;c.fillRect(r()*w,r()*h,.8+r()*3.5,.8+r()*2.7);
  }for(let i=0;i<20;i++){let x=r()*w,y=r()*h;const g=c.createRadialGradient(x,y,0,x,y,20+r()*30);g.addColorStop(0,"#97734c44");g.addColorStop(1,"#97734c00");c.fillStyle=g;c.fillRect(x-45,y-45,90,90);}});
 if(sandTex){sandTex.wrapU=sandTex.wrapV=B.Texture.WRAP_ADDRESSMODE;sandTex.uScale=5;sandTex.vScale=5;sand.diffuseTexture=sandTex;sand.diffuseColor.set(.97,.92,.82);}
 for(const m of leaf){m.twoSidedLighting=true;m.backFaceCulling=false;}
 const waterTex=texture("jungle-water-ripples",512,512,(c,w,h)=>{const r=rngSeed(123),g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,"#166a78");g.addColorStop(.52,"#29a5a0");g.addColorStop(1,"#186e77");c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<130;i++){const x=r()*w,y=r()*h;c.strokeStyle=i%5?"#b7ffe642":"#d4fff48e";c.lineWidth=.7+r()*2;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+8,y-3,x+22,y+3,x+39,y);c.stroke();}});if(waterTex){waterTex.wrapU=waterTex.wrapV=B.Texture.WRAP_ADDRESSMODE;waterTex.uScale=4;waterTex.vScale=4;water.diffuseTexture=waterTex;water.diffuseColor.set(.78,.98,.95);}water.backFaceCulling=false;
 function add(mesh,x,y,z,m,parent=root,batch=true){mesh.parent=parent;mesh.position.set(x,y,z);mesh.material=m;mesh.isPickable=false;if(batch&&parent===root){if(!batches.has(m))batches.set(m,[]);batches.get(m).push(mesh);}return mesh;}
 const box=(name,x,y,z,w,h,d,m,parent=root,batch=true)=>add(M.CreateBox("jungle-"+name,{width:w,height:h,depth:d},scene),x,y,z,m,parent,batch);
 const cyl=(name,x,y,z,h,b,t,m,n=12,parent=root,batch=true)=>add(M.CreateCylinder("jungle-"+name,{height:h,diameterBottom:b,diameterTop:t,tessellation:n},scene),x,y,z,m,parent,batch);
 function ball(name,x,y,z,w,h,d,m,parent=root,batch=true){const n=add(M.CreateSphere("jungle-"+name,{diameter:1,segments:9},scene),x,y,z,m,parent,batch);n.scaling.set(w,h,d);return n;}
 function beam(name,a,b,w,d,m,parent=root,batch=true){const p=new V(...a),q=new V(...b),diff=q.subtract(p),mid=V.Center(p,q);const n=box(name,mid.x,mid.y,mid.z,w,diff.length(),d,m,parent,batch);n.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),diff.normalize(),new B.Quaternion());return n;}
 function tube(name,points,r,m,parent=root,batch=true){return add(M.CreateTube("jungle-"+name,{path:points.map(p=>new V(...p)),radius:r,tessellation:6,cap:B.Mesh.CAP_ALL},scene),0,0,0,m,parent,batch);}
 function mesh(name,positions,indices,uvs,m,parent=root,batch=true){m.backFaceCulling=false;
  if(batch&&parent===root){if(!rawBatches.has(m))rawBatches.set(m,{positions:[],indices:[],uvs:[]});const d=rawBatches.get(m),base=d.positions.length/3;d.positions.push(...positions);d.uvs.push(...uvs);for(const i of indices)d.indices.push(base+i);return;}
  const normals=[];B.VertexData.ComputeNormals(positions,indices,normals);const shape=new B.VertexData();shape.positions=positions;shape.indices=indices;shape.normals=normals;shape.uvs=uvs;const n=new B.Mesh("jungle-"+name,scene);shape.applyToMesh(n);return add(n,0,0,0,m,parent,batch);
 }
 function sign(name,title,subtitle,x,y,z,w,h,parent=root,action=null){
  const t=portalLettering(scene,"jungle-"+name+"-lettering",1024,320,(c,W,H)=>{c.fillStyle="#244d3e";c.fillRect(0,0,W,H);c.strokeStyle="#d9b16c";c.lineWidth=12;c.strokeRect(16,16,W-32,H-32);c.fillStyle="#f7e0a1";c.textAlign="center";c.font="italic bold 102px Georgia";c.fillText(title,W/2,143,W-60);c.font="bold 45px Georgia";c.fillText(subtitle,W/2,248,W-65);},[title,subtitle],{background:[36,77,62],foreground:[247,224,161],border:[217,177,108],lowMemory:portalLowMemory});
  const mat=new B.StandardMaterial("jungle-"+name+"-paint",scene);mat.disableLighting=true;if(t)mat.emissiveTexture=t;else mat.emissiveColor=B.Color3.FromHexString("#244d3e");
  box(name+"-back",x,y,z-.04,w+.12,h+.10,.13,dark,parent,false);
  const p=add(M.CreatePlane("jungle-"+name+"-sign",{width:w,height:h},scene),x,y,z+.037,mat,parent,false);p.rotation.y=Math.PI;
  if(action){p.isPickable=true;p.actionManager=new B.ActionManager(scene);p.actionManager.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,action));}
  return p;
 }
 function lantern(x,y,z,scale=1){
  cyl("lantern-base",x,y+.05*scale,z,.1*scale,.42*scale,.36*scale,iron,8);cyl("lantern-glass",x,y+.33*scale,z,.49*scale,.30*scale,.38*scale,amber,8);
  for(let i=0;i<6;i++){const a=i*TAU/6;beam("lantern-rib",[x+Math.cos(a)*.17*scale,y+.08*scale,z+Math.sin(a)*.17*scale],[x+Math.cos(a)*.19*scale,y+.61*scale,z+Math.sin(a)*.19*scale],.035*scale,.035*scale,iron);}
  cyl("lantern-cap",x,y+.67*scale,z,.20*scale,.50*scale,.12*scale,iron,8);ball("lantern-finish",x,y+.80*scale,z,.12*scale,.15*scale,.12*scale,brass);
 }
 function barrel(x,z,scale=1,material=wood){cyl("dock-cask",x,.50*scale,z,scale,.67*scale,.81*scale,material,16);for(const y of [.20,.80])cyl("cask-hoop",x,y*scale,z,.095*scale,.81*scale,.81*scale,iron,16);}
 function crate(x,z,scale=1){box("packing-crate",x,.42*scale,z,.85*scale,.84*scale,.82*scale,wood);for(const dx of [-.35,.35])box("crate-vertical-frame",x+dx*scale,.42*scale,z+.44*scale,.11*scale,.85*scale,.08*scale,dark);beam("crate-diagonal",[x-.36*scale,.10*scale,z+.45*scale],[x+.36*scale,.74*scale,z+.45*scale],.10*scale,.08*scale,trim);}
 // Hip roof built from actual four sloping planes with shallow ridge, dense
 // thatch edges, timber fascia. UVs follow slopes rather than a solid box.
 function hipRoof(cx,y,cz,w,d,h){
  const wx=w/2,dz=d/2,ridge=Math.max(.2,(w-d)/2),P=(x,Y,z)=>[cx+x,y+Y,cz+z];
  const poly=[[[ -wx,0,-dz],[wx,0,-dz],[ridge,h,0],[-ridge,h,0]],[[wx,0,dz],[-wx,0,dz],[-ridge,h,0],[ridge,h,0]],[[ -wx,0,dz],[-wx,0,-dz],[-ridge,h,0]],[[wx,0,-dz],[wx,0,dz],[ridge,h,0]]];
  for(let i=0;i<4;i++){const pts=poly[i],pos=pts.flatMap(p=>P(...p)),idx=pts.length===4?[0,1,2,0,2,3]:[0,1,2],uv=pts.length===4?[0,0,1,0,1,1,0,1]:[0,0,1,0,.5,1];mesh("hip-roof-slope",pos,idx,uv,i%2?thatch:thatchSun);}
  for(const s of [-1,1]){
   const n=Math.max(8,Math.ceil(w/.25));for(let j=0;j<n;j++){const xx=-wx+(j+.5)*w/n,hang=.15+.11*rng();const p=box("ragged-thatch-end",cx+xx,y+.02,cz+s*(dz+.03),w/n*.92,.15,hang,j%4?thatchShade:thatchSun);p.rotation.x=s*.22;}
   beam("thatch-fascia",P(-wx,0,s*dz),P(wx,0,s*dz),.19,.21,thatchShade);
   beam("thatch-fascia",P(s*wx,0,-dz),P(s*wx,0,dz),.19,.21,thatchShade);
   beam("roof-hip",P(s*wx,0,s*dz),P(s*ridge,h,0),.17,.15,thatchShade);
   beam("roof-hip",P(s*wx,0,-s*dz),P(s*ridge,h,0),.17,.15,thatchShade);
  }beam("roof-ridge",P(-ridge,h,0),P(ridge,h,0),.20,.18,thatchShade);
 }
 function flush(){for(const [mat,data] of rawBatches){const shape=new B.VertexData(),normals=[];B.VertexData.ComputeNormals(data.positions,data.indices,normals);shape.positions=data.positions;shape.indices=data.indices;shape.uvs=data.uvs;if(leaf.includes(mat))for(let i=1;i<normals.length;i+=3)normals[i]=Math.abs(normals[i]);shape.normals=normals;const m=new B.Mesh("jungle-authored-"+mat.name,scene);shape.applyToMesh(m);add(m,0,0,0,mat,root,true);}rawBatches.clear();for(const [mat,parts] of batches){if(!parts.length)continue;for(const p of parts)p.parent=null;const merged=B.Mesh.MergeMeshes(parts,true,true);if(!merged)throw Error("Jungle dock material batch failure");merged.name="jungle-batch-"+mat.name;merged.parent=root;merged.isPickable=false;}}
 return {B,M,V,rng,mat,wood,dark,trim,thatch,thatchShade,thatchSun,rope,iron,brass,glass,green,sand,earth,leaf,bark,water,amber,red,ivory,rock,texture,waterTex,add,box,cyl,ball,beam,tube,mesh,sign,lantern,barrel,crate,hipRoof,flush};
}
// Decorated temporary Fantasyland entrance, distinct from the actual room.
export function buildJunglePortal(scene,onEnter=()=>{},{lowMemory=false}={}){
 const B=BABYLON,root=new B.TransformNode("jungle-cruise-dock",scene);root.position.set(dock.x,0,dock.z);
 const t=toolkit(scene,root,{portalLowMemory:lowMemory}),{box,cyl,ball,beam,tube,sign,lantern,hipRoof,dark,wood,trim,greens,green,leaf,rope,iron,brass}=t;
 box("portal-interior",0,1.68,0,3.15,3.10,.25,green);
 for(const side of [-1,1]){
  const x=side*1.74;cyl("portal-bamboo-post",x,1.72,0,3.44,.31,.25,wood,10);
  box("portal-foot",x,.11,0,.61,.22,.69,dark);
  for(let i=0;i<4;i++)cyl("portal-lashing",x,2.81+i*.063,0,.045,.35,.35,rope,12);
  beam("portal-angle-brace",[x,2.72,0],[side*1.2,3.30,0],.15,.18,trim);
  lantern(x,2.06,.54,.72);
  for(let i=0;i<4;i++){const a=i*Math.PI/3;ball("portal-tropical-leaf",x+side*.16+Math.cos(a)*.18,.28+i*.11,.43,.38,.65,.12,leaf[i%3]).rotation.z=side*.45;}
 }
 box("portal-roof-beam",0,3.42,0,4.15,.20,.62,dark);hipRoof(0,3.53,0,4.30,1.78,.78);
 sign("portal-name","Jungle Cruise","ENTER THE DOCK",0,3.08,.34,3.62,.80,root,onEnter);
 const seal=cyl("portal-compass",0,1.54,.20,.12,1.33,1.33,brass,32);seal.rotation.x=Math.PI/2;
 const wheel=cyl("portal-compass-center",0,1.54,.29,.12,1.13,1.13,green,32);wheel.rotation.x=Math.PI/2;
 for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const p=box("portal-compass-arrow",Math.cos(a)*.26,1.54+Math.sin(a)*.26,.38,.52,.065,.045,brass);p.rotation.z=a;}
 t.flush();return root;
}
// Backward-compatible exported builder for prototype integration/tests.
export const buildJungleDock=buildJunglePortal;

// A genuinely walkable, third-person modelled dock. All playable decks
// correspond to dock-layout.js. The boat is the only mini-game entrance.
export function buildJungleDockRoom(scene,{makeAvatar,onBoard=()=>{},onExit=()=>{},onGuide=()=>{}}={}){
 const B=BABYLON,root=new B.TransformNode("jungle-cruise-dock-room",scene);root.position.x=jungleDockRoom.x;
 const t=toolkit(scene,root),{M,V,rng,add,box,cyl,ball,beam,tube,mesh,sign,lantern,barrel,crate,hipRoof,wood,dark,trim,thatch,thatchShade,thatchSun,rope,iron,brass,glass,green,sand,earth,leaf,bark,water,amber,red,ivory,rock}=t;
 // Lake surface and warm stone/sand banks. Low islands are scenic perimeter,
 // separated from walking surfaces by the same water collision as the bridge.
 const skyTexture=t.texture("sunset-dock-skydome",512,512,(c,w,h)=>{
   const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,"#6f99b0");grad.addColorStop(.33,"#9fc0b9");grad.addColorStop(.50,"#e5a173");grad.addColorStop(.59,"#f7bd81");grad.addColorStop(.73,"#7ca8a5");grad.addColorStop(1,"#517f89");c.fillStyle=grad;c.fillRect(0,0,w,h);
 });
 const skyMat=new B.StandardMaterial("jungle-dock-tropical-sky",scene);skyMat.disableLighting=true;if(skyTexture)skyMat.emissiveTexture=skyTexture;else skyMat.emissiveColor=B.Color3.FromHexString("#735983");skyMat.backFaceCulling=false;skyMat.specularColor=B.Color3.Black();
 const sky=add(M.CreateSphere("jungle-dock-skydome",{diameter:110,segments:24,sideOrientation:B.Mesh.DOUBLESIDE},scene),0,1,0,skyMat,root,false);sky.infiniteDistance=false;sky.isPickable=false;
 add(M.CreateGround("jungle-lagoon",{width:58,height:52},scene),0,-.54,0,water,root,false);
 function island(x,z,rx,rz,h=.55){
  const n=cyl("tropical-bank",x,-.49,z,h*1.9,2,2,sand,32);n.scaling.set(rx,1,rz);
  for(let i=0;i<15;i++){const a=i*TAU/15;const r=.94+.04*rng();const q=add(M.CreatePolyhedron("bank-rock",{type:1,size:1},scene),x+Math.cos(a)*rx*r,-.43,z+Math.sin(a)*rz*r,rock[i%3]);q.scaling.set(.62+rng()*.48,.45+rng()*.26,.55+rng()*.44);q.rotation.y=rng()*TAU;}
 }
 island(0,12.3,10.2,5.45,.53);island(-17.7,-1,5.8,17.8,.7);island(19.2,-7.5,4.7,12,.66);island(0,-19.5,17.4,5.0,.70);
 const bankGreen=t.mat("jungle-bank-grass","#557c35",.16,.04);
 for(const [x,z,rx,rz] of [[-17.9,-.8,5.22,16.8],[19.3,-7.6,4.1,11.0],[0,-19.5,16.5,4.4]]){
  const g=cyl("green-bank-top",x,.193,z,.07,2,2,bankGreen,40);g.scaling.set(rx,1,rz);
 }

 // Explicit sand surface matching playable landing; timber bridge starts at
 // its north lip. A broad bench-like dock is not a menu or painted backdrop.
 box("arrival-sand",0,-.09,12.2,19,.18,9,sand);
 function plankDeck(name,x,z,w,d,{slats=true,posts=true}={}){
  box(name+"-foundation",x,-.19,z,w,.24,d,dark);
  const count=Math.ceil(d/.42);for(let i=0;i<count;i++){const depth=d/count,sag=name==="rope-bridge"?-.065*Math.sin(Math.PI*(i+.5)/count):0;box(name+"-plank",x,-.018+sag,z-d/2+(i+.5)*depth,w-.02,.15,depth-.028,wood);}
  for(const side of [-1,1]){box(name+"-rim",x+side*(w/2-.11),-.08,z,.22,.22,d,trim);}
  if(posts)for(const sx of [-1,1])for(let j=0;j<Math.ceil(d/3);j++){
    const zz=z-d/2+.45+j*3;box(name+"-support",x+sx*(w/2-.36),-.60,zz,.36,1.14,.36,dark);beam(name+"-brace",[x+sx*(w/2-.36),-.98,zz],[x+sx*(w/2-1.4),-.22,zz],.21,.2,dark);
  }
 }
 for(const d of jungleDockDecks){if(d.id==="landing")continue;plankDeck(d.id,d.x-jungleDockRoom.x,d.z,d.halfW*2,d.halfD*2);}
 // Main rope bridge: four actual bamboo posts and hand-knotted, sagged
 // handrails/netting, plus a level walkable plank surface for avatar physics.
 for(const s of [-1,1]){
  for(const z of [2.3,9.05]){const x=s*2.01;cyl("bridge-tall-post",x,1.12,z,2.24,.39,.32,dark,10);
   for(const y of [.29,1.26,1.98])for(let k=0;k<3;k++)cyl("bridge-post-wrap",x,y+k*.06,z,.045,.43,.43,rope,10);
   cyl("bridge-post-cap",x,2.27,z,.12,.39,.25,trim,10);}
  const curve=y=>Array.from({length:21},(_,j)=>{let u=j/20;return[s*2.02,y-.37*Math.sin(Math.PI*u),2.3+(9.05-2.3)*u];});
  tube("bridge-hand-rope",curve(1.59),.055,rope);tube("bridge-middle-rope",curve(.95),.041,rope);tube("bridge-lower-rope",curve(.33),.040,rope);
  for(let j=0;j<16;j++){let u=j/15,z=2.3+(9.05-2.3)*u,y=1.59-.37*Math.sin(Math.PI*u);tube("bridge-net-upright",[[s*2.02,.19,z],[s*2.02,y,z]],.028,rope);}
 }
 // Rope guards and pilings define the actual waterfront edge and keep
 // the bridge entrance and boarding gangway open.
 function railSegment(x0,z0,x1,z1){
  const len=Math.hypot(x1-x0,z1-z0),n=Math.max(2,Math.ceil(len/2.75));const poles=[];
  for(let j=0;j<=n;j++){let u=j/n,x=x0+(x1-x0)*u,z=z0+(z1-z0)*u;poles.push([x,z]);cyl("quay-bollard",x,.51,z,1.02,.22,.20,dark,10);cyl("quay-bollard-cap",x,1.05,z,.10,.29,.28,trim,10);}
  for(let j=1;j<poles.length;j++){const [a,b]=poles[j-1],[c,d]=poles[j];tube("quay-rope",Array.from({length:9},(_,i)=>{let q=i/8;return[a+(c-a)*q,.86-.19*Math.sin(Math.PI*q),b+(d-b)*q];}),.043,rope);}
 }
 railSegment(-11.02,2.52,-2.18,2.52);railSegment(2.18,2.52,11.02,2.52);railSegment(-11.02,2.52,-11.02,-6.70);railSegment(11.02,2.52,11.02,-.20);railSegment(11.02,-2.50,11.02,-6.70);
 railSegment(-8.55,-13.15,8.55,-13.15);railSegment(-9.42,8.1,-2.13,8.1);railSegment(2.13,8.1,9.42,8.1);
 // Twin period timber buildings and tower. Informed by the VMK dock's
 // golden timber frames, dark shutters, criss-cross balcony rails, hip
 // roofs and hanging jungle vines, re-authored as fully dimensional scenery.
 function hut(b,{tower=false,title,subtitle}){
  const x=b.x-jungleDockRoom.x,z=b.z,w=b.halfW*2,d=b.halfD*2,H=tower?7.55:6.8,front=z+b.halfD;
  box("hut-plinth",x,.15,z,w+.10,.30,d+.10,dark);
  box("hut-lower-wall",x,1.92,z,w-.16,3.45,d-.16,wood);
  box("hut-upper-wall",x,4.92,z,w-.16,2.56,d-.16,dark);
  for(const side of [-1,1]){
   for(const q of [-1,1]){
    box("hut-corner-post",x+side*(w/2-.14),H*.5,z+q*(d/2-.13),.28,H,.27,trim);
    box("hut-base-trim",x+side*(w/2-.10),.28,z,.16,.24,d,trim);
   }
   for(let j=0;j<3;j++){
    const zz=z-d*.30+j*d*.30;
    box("hut-side-window-frame",x+side*w/2,4.93,zz,.16,1.70,1.34,trim);box("hut-side-window",x+side*(w/2+.09),4.93,zz,.08,1.49,1.10,glass);
    for(const q of [-1,1])box("hut-side-window-sash",x+side*(w/2+.15),4.93,zz+q*.55,.07,1.56,.075,trim);
    box("hut-side-crossbar",x+side*(w/2+.15),4.93,zz,.07,.075,1.19,trim);
   }
  }
  for(const y of [.37,3.27,6.24]){box("hut-facade-rail",x,y,front+.03,w,.18,.21,trim);for(const side of [-1,1])box("hut-side-rail",x+side*(w/2),y,z,.18,.16,d,trim);}
  // Timber lower door and open-looking shutters (no hidden enterable interior).
  for(const q of [-1,1]){
    const xx=x+q*w*.27;
    box("lower-shutter-frame",xx,1.88,front+.03,w*.31,1.72,.17,trim);
    box("lower-shutter",xx,1.88,front+.14,w*.27,1.52,.08,glass);
    for(const i of [-1,0,1])box("lower-window-mullion",xx+i*w*.09,1.88,front+.20,.065,1.54,.10,trim);
    for(const y of [1.42,2.10])box("lower-window-rail",xx,y,front+.21,w*.28,.08,.10,trim);
  }
  box("office-door",x,1.20,front+.10,w*.17,2.34,.14,dark);
  box("office-door-beading",x,1.20,front+.19,w*.145,2.17,.05,green);
  const shutter=t.mat("shutter-"+b.id,"#754236",.03,.025),shutterEdge=t.mat("shutter-slat-"+b.id,"#5c322b",.025,.02);
  for(const q of [-1,1]){
   const xx=x+q*w*.39;
   box("upper-shutter-panel",xx,4.91,front+.20,.59,1.88,.12,shutter);
   for(let j=0;j<10;j++){const sl=box("upper-shutter-slat",xx,4.12+j*.165,front+.278,.54,.083,.066,shutterEdge);sl.rotation.x=.16;}
   for(const y of [4.0,5.78])box("upper-shutter-edging",xx,y,front+.281,.60,.075,.066,trim);
  }
  // Golden upper balcony and X-braces.
  box("balcony-deck",x,3.26,front+.30,w,.28,.62,wood);
  for(let j=0;j<4;j++){let xa=x-w/2+j*w/4,xb=xa+w/4;
   box("upper-window",xa+w/8,4.95,front+.08,w/4-.19,2.18,.13,glass);
   box("upper-window-mullion",xa+w/8,4.95,front+.15,.08,2.28,.1,trim);
   box("upper-window-cross",xa+w/8,4.95,front+.15,w/4-.14,.10,.10,trim);
   box("balcony-post",xa+.10,3.80,front+.59,.10,1.02,.12,trim);
   beam("balcony-x-brace",[xa+.12,3.35,front+.59],[xb-.1,4.19,front+.59],.075,.07,trim);
   beam("balcony-x-brace",[xb-.10,3.35,front+.59],[xa+.12,4.19,front+.59],.075,.07,trim);
  }
  for(const y of [3.39,4.22])box("balcony-rail",x,y,front+.57,w,.11,.11,trim);
  if(tower){
   box("watch-tower-top",x,6.70,z,w-.65,1.55,d-.56,green);
   for(const side of [-1,1])for(const q of [-1,1])box("tower-upper-post",x+side*(w/2-.36),6.80,z+q*(d/2-.30),.19,1.80,.19,trim);
   hipRoof(x,7.55,z,w+.66,d+.67,1.58);
  }else{
   hipRoof(x,6.37,z,w+.85,d+.84,2.32);
   // Secondary raised dormer over period ticket office.
   box("roof-dormer-base",x,7.25,front-1.03,2.10,1.1,1.10,wood);
   box("roof-dormer-window",x,7.25,front-.43,1.42,.70,.10,glass);
   hipRoof(x,7.86,front-.90,2.4,1.45,.72);
  }
  const porchY=3.04;
  for(const q of [-1,1]){const px=x+q*(w/2-.18);box("porch-pillar",px,1.57,front+.45,.22,3.14,.22,trim);beam("porch-brace",[px,2.46,front+.45],[px-q*.56,3.07,front+.45],.14,.14,trim);lantern(px-q*.11,2.58,front+.65,.8);}
  box("porch-eave",x,3.15,front+.43,w+.23,.18,1.12,dark);sign("hut-"+b.id,title,subtitle,x,2.68,front+1.09,w*.79,.80);
  // Overgrowth drapes from the thatched hips and roof edge in uneven
  // strands, as in a period jungle outpost. Small sculpted leaves are batched.
  for(const s of [-1,1]){
   const baseY=tower?7.53:6.36;
   const path=Array.from({length:22},(_,j)=>{let u=j/21;return[x+s*(w*.39+.09*Math.sin(j*.9)),baseY+(1-u)*(tower?.95:1.28)-.22*u,front-.82+u*.98];});
   tube("roof-creeping-vine",path,.036,leaf[0]);
   for(let j=0;j<path.length;j++){const [vx,vy,vz]=path[j],l=ball("roof-pothos-leaf",vx+.14*Math.sin(j*1.1),vy+.02,vz,.27,.17,.32,leaf[j%4]);l.rotation.y=Math.sin(j)*.8;l.rotation.z=s*.4;}
  }
  // Climbing vines. Each small leaf is a real low-poly mesh with paired
  // strands descending the frame, keeping windows/signboards readable.
  for(const q of [-1,1]){
    const px=x+q*(w*.42);
    tube("hut-vine",Array.from({length:20},(_,i)=>[px+.14*Math.sin(i*.68),6.6-i*.26,front+.23]),.028,leaf[0]);
    for(let i=0;i<18;i++){const f=ball("vine-leaf",px+.22*Math.sin(i*.9),6.6-i*.28,front+.25,.21,.33,.075,leaf[i%3]);f.rotation.z=Math.sin(i*.9)*.72;}
  }
 }
 hut(jungleDockBuildings[0],{title:"Jungle Cruise",subtitle:"EXPEDITION DISPATCH"});
 hut(jungleDockBuildings[1],{tower:true,title:"Photo Safari",subtitle:"SKIPPERS & SUPPLIES"});
 // Wharf supplies and ticket-board sign just off the crossing.
 crate(-8.8,1.45,1.12);barrel(-8.0,1.48,.88,red);barrel(9.6,-5.85,1.25,red);crate(10.2,-5.85,.68);
 for(const x of [-9.3,9.3])lantern(x,0,1.5,1.05);
 // Actual gangway and safari river launch. Its hull uses longitudinal
 // section rings rather than a box, with sculpted prow, transom and canopy.
 const boat=new B.TransformNode("jungle-safari-boat",scene);boat.parent=root;boat.position.set(13.52,-.33,-1.0);
 const boatWood=t.mat("boat-hull","#785034"),boatTrim=t.mat("boat-cream","#ead9b2"),boatGreen=t.mat("boat-green","#45684e");
 const hullP=[],hullU=[],hullI=[],sections=[[-4.6,.12,.3],[-3.5,1.02,.65],[-1.4,1.36,.84],[1.4,1.42,.82],[3.5,1.28,.76],[4.3,1.08,.62]],levels=[0,.28,.63,1];
 for(const side of [-1,1])for(let i=0;i<sections.length;i++)for(let j=0;j<levels.length;j++){const [z,w,h]=sections[i],l=levels[j];hullP.push(side*w*(.34+.66*l),-.40+h*l,z);hullU.push(i/(sections.length-1),l);}
 let n=sections.length*levels.length;for(let s=0;s<2;s++)for(let i=0;i<sections.length-1;i++)for(let j=0;j<levels.length-1;j++){let a=s*n+i*levels.length+j,b=a+levels.length;hullI.push(a,a+1,b,a+1,b+1,b);}
 mesh("boat-shaped-hull",hullP,hullI,hullU,boatWood,boat,false);
 for(const side of [-1,1]){
  tube("boat-gunwale",sections.map(([z,w,h])=>[side*w,h-.36,z]),.085,boatTrim,boat,false);
  tube("boat-waterline",sections.map(([z,w,h])=>[side*w*.77,-.15+h*.48,z]),.042,boatGreen,boat,false);
 }
 box("boat-deck",0,.40,0,2.37,.10,6.66,wood,boat,false);
 for(const zz of [-2.15,-.85,.45,1.75]){box("boat-passenger-seat",0,.68,zz,2.12,.16,.45,boatGreen,boat,false);for(const x of [-.82,.82])box("seat-leg",x,.50,zz,.12,.30,.3,dark,boat,false);}
 for(const x of [-.94,.94])for(const z of [-3.0,3.02])cyl("boat-canopy-post",x,1.61,z,2.43,.095,.08,iron,10,boat,false);
 for(let j=0;j<10;j++){const z=-3.2+j*.67;const m=j%2?boatGreen:ivory;
  const pts=[],uv=[],ind=[];for(let k=0;k<=8;k++){const a=Math.PI*k/8,x=Math.cos(a)*1.48,y=2.77+.42*Math.sin(a);pts.push(x,y,z-.337,x,y,z+.337);uv.push(k/8,0,k/8,1);if(k<8){let a=k*2;ind.push(a,a+1,a+2,a+1,a+3,a+2);}}mesh("boat-canopy-stripe",pts,ind,uv,m,boat,false);
 }
 box("skipper-console",0,.83,-3.04,.96,.78,.63,boatWood,boat,false);
 const wheel=M.CreateTorus("jungle-skippers-wheel",{diameter:.5,thickness:.055,tessellation:16},scene);add(wheel,0,1.31,-2.65,iron,boat,false).rotation.x=Math.PI/2;
 for(const a of [0,Math.PI/2]){const p=box("wheel-spoke",0,1.31,-2.65,.44,.05,.045,iron,boat,false);p.rotation.z=a;}
 const buoy=M.CreateTorus("jungle-life-ring",{diameter:.60,thickness:.12,tessellation:20},scene);add(buoy,-1.36,.87,1.5,ivory,boat,false).rotation.z=Math.PI/2;
 sign("boat-marquise","Jungle Cruise","BOARD HERE",0,2.49,3.13,2.36,.61,boat,onBoard);sign("boarding-board","Board Safari","Click or press E",10.30,2.06,-3.5,2.45,.76,root,onBoard);box("board-sign-post",10.3,.80,-3.5,.19,1.60,.20,dark);
 const hit=box("boat-boarding-pick",13.5,1.08,-1.0,2.55,2.25,8.10,glass,root,false);hit.visibility=0;hit.isPickable=true;hit.actionManager=new B.ActionManager(scene);hit.actionManager.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,onBoard));
 // The VMK-style landing remains an open jungle approach. Use two
 // side-mounted signs instead of a roof behind the spawn camera. The
 // return trigger remains centered on the broad, level sandy path.
 for(const side of [-1,1]){
   const x=side*3.4;box("arrival-post",x,.94,15.40,.22,1.88,.23,dark);
   for(let j=0;j<3;j++)cyl("arrival-post-binding",x,1.38+j*.075,15.40,.052,.31,.31,rope,12);
   lantern(x,1.87,15.40,.72);
 }
 const exitSign=sign("exit-dock","Fantasyland","RETURN TO PARK", -3.40,1.60,15.38,2.76,.78,root,onExit);exitSign.rotation.y=0;exitSign.position.z=15.27;
 const exitWelcome=sign("arrival-name","Jungle Cruise","WELCOME TO THE DOCK",3.4,1.60,15.38,2.81,.78);exitWelcome.rotation.y=0;exitWelcome.position.z=15.27;
 sign("landing-directions","Jungle Cruise","CROSS THE ROPE BRIDGE", -5.6,1.88,10.60,2.94,.86,root);
 box("landing-direction-post",-5.6,.72,10.6,.20,1.44,.21,dark);
 // Lush palms, leaf clusters, fern beds and colourful flowers. Foliage is
 // generated mesh geometry, batched by material and limited to scenic banks.
 function palm(x,z,h,leanX,leanZ,scale=1){
  const top=[x+leanX,h,z+leanZ];let prior=[x,0,z];
  const steps=8;for(let i=1;i<=steps;i++){const u=i/steps,next=[x+leanX*u*u,h*u,z+leanZ*u*u];beam("palm-trunk",prior,next,(.36-.17*u)*scale,(.35-.16*u)*scale,bark);
   if(i%2===0){const ring=cyl("palm-bark-ring",next[0],next[1],next[2],.055*scale,.41*scale,.37*scale,earth,10);ring.rotation.z=-leanX*.065;}prior=next;}
  for(let i=0;i<11;i++){
   const a=i*TAU/11+rng()*.12,len=(3.1+rng()*1.6)*scale,spread=(.92+rng()*.25)*scale,dx=Math.cos(a),dz=Math.sin(a);
   const pts=[],uv=[],idx=[],steps=10;
   for(let j=0;j<=steps;j++){const u=j/steps,xx=top[0]+dx*len*u,zz=top[2]+dz*len*u,yy=h+Math.sin(Math.PI*u)*(.84*scale)-u*u*(1.46*scale),ww=spread*.31*Math.sin(Math.PI*u)**.83*(1-u*.34);
    for(const side of [-1,1]){pts.push(xx-dz*ww*side,yy-.19*ww,zz+dx*ww*side);uv.push((side+1)/2,u);}if(j<steps){const k=j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}
   }mesh("curved-palm-frond",pts,idx,uv,leaf[i%4]);
   // Ribbed smaller leaflets on outer fronds, for the distinctive tropical silhouette.
   for(let j=1;j<9;j++){let u=j/10,xx=top[0]+dx*len*u,zz=top[2]+dz*len*u,yy=h+Math.sin(Math.PI*u)*(.84*scale)-u*u*(1.46*scale);
    for(const side of [-1,1]){
     const ww=spread*Math.sin(Math.PI*u)*1.05,ex=xx-dz*ww*side+dx*.18*scale,ez=zz+dx*ww*side+dz*.18*scale;
     const positions=[xx,yy-.05,zz,xx-dz*ww*.42*side+dx*.18,yy-.12,zz+dx*ww*.38*side+dz*.13,ex,yy-.43,ez,xx-dz*ww*.42*side-dx*.12,yy-.13,zz+dx*ww*.37*side-dz*.09];
     mesh("palm-leaflet",positions,[0,1,2,0,2,3],[.5,0,0,.4,.5,1,1,.4],leaf[(i+j)%4]);
    }
   }
  }
  for(let j=0;j<4;j++){let a=j*TAU/4;ball("palm-coconut",top[0]+Math.cos(a)*.24,top[1]-.19,top[2]+Math.sin(a)*.24,.34,.38,.34,earth);}
 }
 for(const [x,z,h,lx,lz,scale] of [
  [-15.3,9.2,6.8,-.8,.6,1.04],[-18.3,4.3,8.2,.9,-.45,1.08],[-16.3,-2.8,7.4,.5,.4,.92],[-18.0,-10.0,9.0,.8,1.0,1.06],[-14.6,-17.4,7.8,.25,.65,1.0],
  [16.5,9.1,6.5,-.65,1.25,1.07],[19.7,3.9,8.8,-.8,.7,1.06],[19.6,-1.7,7.5,-1.0,.20,.95],[16.7,-10.4,9.1,-.55,1.13,1.18],[13.8,-16.7,7.3,.65,.7,.95],
  [-10.5,-18.8,8.1,-.55,.9,.97],[-4.9,-20.0,9.5,.35,.85,1.1],[1.1,-21.0,7.7,.75,.57,1.0],[7.1,-18.8,9.4,-.45,.5,1.07],
  [-10.0,14.1,4.9,-.9,-.25,.82],[10.4,14.6,5.7,.70,-.52,.86],[-13.6,16.6,7.1,.8,-.45,.96],[13.4,17.5,6.2,-.4,-.55,.92]
 ])palm(x,z,h,lx,lz,scale);
 function plant(x,z,size){
  for(let j=0;j<7;j++){const a=j*TAU/7+rng()*.5,L=size*(.7+rng()*.44),H=size*(.55+rng()*.55),dx=Math.cos(a),dz=Math.sin(a),wx=-dz*.27*size,wz=dx*.27*size;
   mesh("tropical-ground-leaf",[x,.02,z,x+dx*L*.45+wx,H*.85,z+dz*L*.45+wz,x+dx*L,H*.32,z+dz*L,x+dx*L*.45-wx,H*.9,z+dz*L*.45-wz],[0,1,2,0,2,3],[.5,0,0,.55,.5,1,1,.55],leaf[j%4]);
  }
 }
 const pink=t.mat("tropical-flower","#c75c89",.05),yellow=t.mat("tropical-gold-flower","#edbe56",.08);
 for(let i=0;i<95;i++){
  const side=i%2?-1:1,x=side*(12.2+rng()*9),z=-17+rng()*34;if(Math.abs(z)<6&&side>0)continue;
  const sz=.55+rng()*1.35;plant(x,z,sz);if(i%5===0){ball("tropical-bloom",x,.61,z,.22,.34,.22,i%2?pink:yellow);ball("tropical-bloom",x+.23,.46,z+.17,.19,.26,.18,i%2?pink:yellow);}
 }
 for(let i=0;i<33;i++){const x=-16+rng()*32,z=-17-rng()*6;plant(x,z,.8+rng()*1.5);}
 for(const s of [-1,1])for(let i=0;i<9;i++){let x=s*(8.9+rng()*1.2),z=10+rng()*6.3;plant(x,z,.53+rng()*.60);}
 // Dense fern and rounded shrub clusters hug rocky river banks.
 // Terrain remains nonwalkable away from the marked landing/bridge.
 for(const side of [-1,1])for(let j=0;j<18;j++){
   const x=side*(13.6+1.1*rng()),z=-16+j*1.85;
   if(side>0&&z>-6&&z<6)continue;const h=.52+rng()*.36;
   for(let k=0;k<4;k++){const a=k*TAU/4;const q=add(M.CreateIcoSphere("riverbank-shrub-lobe",{radius:1,subdivisions:1,flat:true},scene),x+.46*Math.cos(a),h,z+.54*Math.sin(a),leaf[(j+k)%4]);q.scaling.set(.73+rng()*.43,.50+rng()*.37,.67+rng()*.42);q.rotation.y=rng()*TAU;plant(x+.50*Math.cos(a),z+.54*Math.sin(a),.85);}
 }
 for(const side of [-1,1])for(let i=0;i<10;i++){
  const x=side*(9.42+rng()*.68),z=8.8+i*.77;plant(x,z,.75+rng()*.42);
  const q=add(M.CreateIcoSphere("landing-shrub",{radius:1,subdivisions:1,flat:true},scene),x,.4,z,leaf[i%4]);q.scaling.set(.53,.41,.55);
 }
 // Low background jungle canopy and rocky cliffs break the distant horizon.
 for(let i=0;i<30;i++){
  const x=-23+i*1.65,z=-23-rng()*2.5,y=2.5+rng()*2.8;
  for(let j=0;j<3;j++){const q=add(M.CreateIcoSphere("jungle-canopy-lobe",{radius:1,subdivisions:2,flat:true},scene),x+(rng()-.5)*2,y+j*.8,z+(rng()-.5)*1.6,leaf[(i+j)%4]);q.scaling.set(1.9+rng()*1.4,2.4+rng()*1.4,1.6+rng()*.8);q.rotation.y=rng()*TAU;}
 }
 t.flush();
 // Authentic cartoon cast models wearing coordinated safari field jackets,
 // safari hats, muted khaki trousers, boots, name badge and red neckerchief.
 // Each worker gently turns and waves when a visitor approaches.
 const workers=[];
 for(const def of jungleDockStaff){
  const actor=new B.TransformNode("jungle-dock-worker-"+def.id,scene);actor.parent=root;actor.position.set(def.x-jungleDockRoom.x,0,def.z);actor.rotation.y=def.yaw;
  try{
   if(!makeAvatar)throw Error("avatar unavailable");
   const look=safariCastLook(def);
   const parts=makeAvatar(scene,actor,look);parts.updatePose?.(0);
   applySafariUniform(scene,parts,def);
   if(parts.fill){parts.fill.intensity=.36;}
   const action=new B.ActionManager(scene);action.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,()=>onGuide(def)));for(const m of parts.meshes||[]){if(m.isEnabled()){m.isPickable=true;m.actionManager=action;}}
   workers.push({...def,actor,parts,close:false,cooldown:0});
  }catch(error){actor.dispose(false,true);console.warn("Safari dock worker unavailable",def.id,error);}
 }
 const sunset=new B.DirectionalLight("jungle-dock-warm-key",new V(-.6,-.65,.55),scene);
 sunset.diffuse=B.Color3.FromHexString("#ffcf90");sunset.specular=B.Color3.FromHexString("#ddb17a");sunset.intensity=.38;
 sunset.includedOnlyMeshes=root.getChildMeshes().filter(m=>m!==sky);sunset.setEnabled(false);
 let enabled=false;
 function enable(on){enabled=on;root.setEnabled(on);sunset.setEnabled(on);for(const w of workers){w.parts.fill?.setEnabled(on);if(!on){w.close=false;w.cooldown=0;}}}
 function update(dt,p,reduce=false){if(!enabled)return;waterTexMove(dt);for(const w of workers){const d=Math.hypot(p.x-w.x,p.z-w.z);w.cooldown=Math.max(0,w.cooldown-dt);
  if(d<6.6){const desired=Math.atan2(p.x-w.x,p.z-w.z),diff=Math.atan2(Math.sin(desired-w.actor.rotation.y),Math.cos(desired-w.actor.rotation.y));w.actor.rotation.y+=diff*Math.min(1,dt*4.2);}
  if(d<5.8&&!w.close&&w.cooldown===0&&!reduce){w.parts.wave?.();w.cooldown=8;}
  w.close=d<6.4;if(d<20||reduce)w.parts.updatePose?.(reduce?0:dt,0,false,false,0);
 }}
 function waterTexMove(dt){if(!t.waterTex)return;t.waterTex.uOffset=(t.waterTex.uOffset+dt*.009)%1;t.waterTex.vOffset=(t.waterTex.vOffset+dt*.003)%1;}
 enable(false);return {root,boat,workers,enable,update};
}
