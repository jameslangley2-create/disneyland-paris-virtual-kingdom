import {safePortalCanvasTexture,portalLettering} from "../fantasyland/portal-sign-texture.js?v=iosmemory1";
import {dock,nearDock,dockBlocks,jungleDockRoom,jungleDockDecks,jungleDockBuildings,jungleDockStaff,jungleBoarding,jungleDockExit} from "./dock-layout.js?v=roof-portals1";
export {dock,nearDock,dockBlocks} from "./dock-layout.js?v=roof-portals1";
import {safariCastLook,applySafariUniform} from "./dock-uniform.js?v=1";
import {buildRefinedDockArchitecture} from "./dock-architecture-refined.js?v=build0069";
import {buildDockedSafariLaunch} from "./dock-boat-refined.js?v=build0069";
import {buildDockBanksRefined} from "./dock-banks-refined.js?v=build0069";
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
   const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,"#496884");grad.addColorStop(.25,"#8ba4a0");grad.addColorStop(.43,"#cc8d86");grad.addColorStop(.50,"#ffc28c");grad.addColorStop(.57,"#f0b778");grad.addColorStop(.72,"#7cbbb0");grad.addColorStop(1,"#527e80");c.fillStyle=grad;c.fillRect(0,0,w,h);
   const r=rngSeed(671);for(let i=0;i<55;i++){const x=r()*w,y=h*(.31+r()*.20),rx=25+r()*100,ry=3+r()*12;const g=c.createRadialGradient(x,y,0,x,y,rx);g.addColorStop(0,i%3?"#ffd89660":"#b8748050");g.addColorStop(1,"#e6b68b00");c.save();c.translate(x,y);c.scale(1,ry/rx);c.translate(-x,-y);c.fillStyle=g;c.fillRect(x-rx,y-rx,rx*2,rx*2);c.restore();}
 });
 const skyMat=new B.StandardMaterial("jungle-dock-tropical-sky",scene);skyMat.disableLighting=true;if(skyTexture)skyMat.emissiveTexture=skyTexture;else skyMat.emissiveColor=B.Color3.FromHexString("#735983");skyMat.backFaceCulling=false;skyMat.specularColor=B.Color3.Black();
 const sky=add(M.CreateSphere("jungle-dock-skydome",{diameter:110,segments:24,sideOrientation:B.Mesh.DOUBLESIDE},scene),0,1,0,skyMat,root,false);sky.infiniteDistance=false;sky.isPickable=false;
 // A seamless painted water material with elongated refracted bands and
 // soft caustics. It is rendered as actual water geometry, not a backdrop.
 const lagoon=t.texture("refined-lagoon-surface",512,512,(c,w,h)=>{
  const image=c.createImageData(w,h),pix=image.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w*TAU,v=y/h*TAU,warp=.34*Math.sin(u*2+v)+.23*Math.sin(u*3-v*2);
   const broad=.5+.5*Math.sin(v*3+Math.sin(u*2+v)*.8),ripple=Math.sin(v*21+Math.sin(u*5+v*2)*1.6+warp),fine=Math.sin(v*37+Math.sin(u*7-v*3)*1.2),caustic=Math.pow(Math.max(0,ripple*.72+fine*.28),8)*.44;
   const tone=broad*.27+(.5+.5*ripple)*.10+caustic,i=(y*w+x)*4;
   pix[i]=Math.round(22+tone*73);pix[i+1]=Math.round(98+tone*94);pix[i+2]=Math.round(93+tone*76);pix[i+3]=255;
  }c.putImageData(image,0,0);
 });
 if(lagoon){t.waterTex?.dispose();t.waterTex=lagoon;lagoon.wrapU=lagoon.wrapV=B.Texture.WRAP_ADDRESSMODE;lagoon.uScale=3;lagoon.vScale=4;water.diffuseTexture=lagoon;water.diffuseColor.set(.79,.96,.92);water.emissiveColor.set(.018,.044,.042);water.specularColor.set(.29,.40,.37);water.specularPower=68;}
 add(M.CreateGround("jungle-lagoon",{width:58,height:52},scene),0,-.54,0,water,root,false);
 // Explicit sand surface matching playable landing; timber bridge starts at
 // its north lip. A broad bench-like dock is not a menu or painted backdrop.
 box("arrival-sand",0,-.09,12.2,19,.18,9,sand);
 buildRefinedDockArchitecture(t,root,jungleDockDecks,jungleDockBuildings);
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
 // Actual gangway and safari river launch. Its hull uses longitudinal
 // section rings rather than a box, with sculpted prow, transom and canopy.
 const boat=new B.TransformNode("jungle-safari-boat",scene);boat.parent=root;boat.position.set(13.52,-.33,-1.0);
 buildDockedSafariLaunch(scene,boat);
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
 // Irregular layered banks and tropical canopy retain the existing walkable deck footprints.
 buildDockBanksRefined(t,root,{compact:!!globalThis.matchMedia?.("(pointer:coarse)")?.matches});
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
 sunset.diffuse=B.Color3.FromHexString("#ffcf90");sunset.specular=B.Color3.FromHexString("#ddb17a");sunset.intensity=.48;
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
