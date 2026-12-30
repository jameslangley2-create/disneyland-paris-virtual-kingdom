import {portalLettering} from "../fantasyland/portal-sign-texture.js?v=iosmemory1";
import {piratesRoom,piratesChests,piratesFloorRadius,piratesPortal} from "./layout.js?v=wide2";
const TAU=Math.PI*2;
const randFactory=(seed=427)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

export function buildPiratesTreasureRoom(scene,{onChest=()=>{},onExit=()=>{}}={}){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,rng=randFactory();
 const root=new B.TransformNode("pirates-treasure-room",scene);root.position.x=piratesRoom.x;
 const staticParts=new Map();
 function mat(name,col,spec=.13,em=0){const m=new B.StandardMaterial("pirate-"+name,scene);m.diffuseColor=B.Color3.FromHexString(col);m.specularColor.set(spec,spec,spec);m.specularPower=36;m.emissiveColor=m.diffuseColor.scale(em);return m;}
 const limestone=mat("stone","#94795e"),stoneEdge=mat("edge","#ab8e6a"),rock=[mat("rock-dark","#3f4659",.12,.10),mat("rock-blue","#547083",.12,.12),mat("rock-grey","#777178",.12,.10),mat("rock-shadow","#36495c",.12,.13)];
 const wood=mat("chest-wood","#744323"),woodLight=mat("mahogany","#9b5832"),dark=mat("timber","#3b221a"),gold=mat("gilded-brass","#d4a04d",.75,.055),goldLight=mat("gilt-highlight","#ffce73",.75,.10),black=mat("iron","#1f232c"),blue=mat("galleon","#214559"),hull=mat("hull","#3e3b35"),sail=mat("sail","#c7b18e"),rope=mat("hemp","#b89260"),water=mat("lagoon","#127a83",.72,.24),amber=mat("lantern-glow","#ffc657",.10,.87),cyan=mat("waterglow","#119cb2",.1,.62),red=mat("banner","#8a2e2f");
 function texture(name,w,h,draw){const t=new B.DynamicTexture("pirate-"+name,{width:w,height:h},scene,true);draw(t.getContext(),w,h);t.update();t.anisotropicFilteringLevel=4;return t;}
 const floorTex=texture("flagstone",512,512,(c,w,h)=>{
   c.fillStyle="#705c4f";c.fillRect(0,0,w,h);const r=randFactory(85);
   for(let row=-1;row<7;row++)for(let col=-1;col<7;col++){
     const x=col*102+(row%2?50:0),y=row*91,shade=132+r()*44;c.fillStyle="rgb("+[shade+20,shade+3,shade-13].map(Math.round).join(",")+")";
     c.beginPath();c.moveTo(x+4,y+3);c.lineTo(x+95,y+2);c.lineTo(x+101,y+21);c.lineTo(x+98,y+84);c.lineTo(x+8,y+87);c.lineTo(x+2,y+58);c.closePath();c.fill();
     c.strokeStyle="rgba(236,190,130,.25)";c.lineWidth=2;c.stroke();
     for(let j=0;j<45;j++){c.fillStyle=r()>.5?"#ead8a51b":"#1e1b241c";c.fillRect(x+6+r()*87,y+6+r()*78,1+r()*5,1+r()*3);}
   }
 });floorTex.uScale=5;floorTex.vScale=5;floorTex.wrapU=floorTex.wrapV=B.Texture.WRAP_ADDRESSMODE;const floorMat=mat("flags","#ffffff",.12);floorMat.diffuseTexture=floorTex;floorMat.backFaceCulling=false;floorMat.emissiveColor.set(.13,.10,.074);
 const grain=texture("woodgrain",512,256,(c,w,h)=>{c.fillStyle="#94552e";c.fillRect(0,0,w,h);const r=randFactory(777);
  for(let i=0;i<14;i++){c.fillStyle=i%2?"#673c23":"#8a4b28";c.fillRect(0,i*18,w,17);for(let j=0;j<8;j++){c.strokeStyle=r()>.5?"#bd855344":"#321a1855";c.beginPath();let y=i*18+r()*17;c.moveTo(0,y);c.bezierCurveTo(160,y+4,288,y-5,w,y+1);c.stroke();}}
 });wood.diffuseTexture=grain;wood.diffuseColor.set(.9,.9,.9);
 const waterTex=texture("water",512,256,(c,w,h)=>{const r=randFactory(107);const grd=c.createLinearGradient(0,0,w,h);grd.addColorStop(0,"#0a5666");grd.addColorStop(.5,"#218fa0");grd.addColorStop(1,"#0e5b6a");c.fillStyle=grd;c.fillRect(0,0,w,h);for(let i=0;i<100;i++){c.strokeStyle=i%4?"#37e0d52e":"#b2ffec70";c.lineWidth=i%3+1;let x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+12,y-3,x+32,y+4,x+50,y);c.stroke();}});waterTex.uScale=4;waterTex.vScale=4;waterTex.wrapU=waterTex.wrapV=B.Texture.WRAP_ADDRESSMODE;water.diffuseTexture=waterTex;water.diffuseColor.set(.68,.92,.95);water.backFaceCulling=false;water.emissiveColor.set(.045,.23,.26);
 function add(mesh,x,y,z,material,parent=root,batch=false){mesh.parent=parent;mesh.position.set(x,y,z);mesh.material=material;mesh.isPickable=false;mesh.receiveShadows=false;if(batch&&parent===root){if(!staticParts.has(material))staticParts.set(material,[]);staticParts.get(material).push(mesh);}return mesh;}
 const box=(name,x,y,z,w,h,d,m,parent=root,batch=true)=>add(M.CreateBox(name,{width:w,height:h,depth:d},scene),x,y,z,m,parent,batch);
 const cyl=(name,x,y,z,h,b,t,m,n=16,parent=root,batch=true)=>add(M.CreateCylinder(name,{height:h,diameterBottom:b,diameterTop:t,tessellation:n},scene),x,y,z,m,parent,batch);
 const globe=(name,x,y,z,w,h,d,m,parent=root,batch=true)=>{const mesh=add(M.CreateSphere(name,{diameter:1,segments:10},scene),x,y,z,m,parent,batch);mesh.scaling.set(w,h,d);return mesh;};
 function tube(name,pts,r,m,parent=root,batch=true){return add(M.CreateTube(name,{path:pts.map(p=>new V(...p)),radius:r,tessellation:7,cap:B.Mesh.CAP_ALL},scene),0,0,0,m,parent,batch);}
 function beam(name,a,b,w,d,m,parent=root,batch=true){const p=new V(...a),q=new V(...b),diff=q.subtract(p),mid=V.Center(p,q);const mesh=box(name,mid.x,mid.y,mid.z,w,diff.length(),d,m,parent,batch);mesh.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),diff.normalize(),new B.Quaternion());return mesh;}
 function torus(name,x,y,z,diameter,thickness,m,parent=root,batch=true){return add(M.CreateTorus(name,{diameter,thickness,tessellation:32},scene),x,y,z,m,parent,batch);}
 function textPlate(label,x,y,z,w,h,parent=root,front=1){
   const t=texture("plate-"+label,512,112,(c,W,H)=>{c.fillStyle="#d1a35b";c.fillRect(0,0,W,H);c.strokeStyle="#f8dc96";c.lineWidth=8;c.strokeRect(5,5,W-10,H-10);c.fillStyle="#332319";c.font="bold 76px Georgia";c.textAlign="center";c.textBaseline="middle";c.fillText(label,W/2,H/2,W-20);});
   const m=mat("type-"+label,"#ffffff",0);m.disableLighting=true;m.emissiveTexture=t;
   const plane=add(M.CreatePlane("pirate-label-"+label,{width:w,height:h},scene),x,y,z,m,parent,false);plane.rotation.y=front>0?Math.PI:0;return plane;
 }
 // Walkable circular flagstone dais, edge stones and a lower turquoise lagoon.
 const disk=cyl("treasure-island",0,-.45,0,.9,piratesFloorRadius*2,piratesFloorRadius*2,limestone,96);
 const fv=[0,0,0],fn=[0,1,0],fu=[.5,.5],fi=[];
 for(let i=0;i<=96;i++){const a=i*TAU/96,x=Math.sin(a)*piratesFloorRadius,z=Math.cos(a)*piratesFloorRadius;fv.push(x,0,z);fn.push(0,1,0);fu.push(.5+x/(piratesFloorRadius*2),.5+z/(piratesFloorRadius*2));if(i<96)fi.push(0,i+1,i+2);}
 const fd=new B.VertexData();fd.positions=fv;fd.normals=fn;fd.uvs=fu;fd.indices=fi;const floorMesh=new B.Mesh("treasure-flagstones",scene);fd.applyToMesh(floorMesh);floorMat.disableLighting=true;floorMat.diffuseTexture=null;floorMat.emissiveTexture=floorTex;floorMat.emissiveColor=B.Color3.Black();
 const floor=add(floorMesh,0,.055,0,floorMat,root,false);
 const lagoon=add(M.CreateGround("pirate-lagoon",{width:46,height:46},scene),0,-.65,0,water,root,false);
 for(let i=0;i<44;i++){const a=TAU*i/44;const edge=box("island-stone-rim",Math.sin(a)*13.15,-.23,Math.cos(a)*13.15,1.85,.46,.62,i%3?stoneEdge:limestone);edge.rotation.y=a;}
 // Compass rose: alternating brass points, concentric gilt inlay.
 const compass=texture("compass",512,512,(c,w,h)=>{
  c.clearRect(0,0,w,h);const r=245;c.translate(256,256);for(const rr of [238,222,172]){c.beginPath();c.arc(0,0,rr,0,TAU);c.lineWidth=3;c.strokeStyle="#d5a76d";c.stroke();}
  for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);const l=i%2?166:226;c.beginPath();c.moveTo(0,-l);c.lineTo(37,0);c.lineTo(0,22);c.closePath();c.fillStyle="#a57a43";c.fill();c.beginPath();c.moveTo(0,-l);c.lineTo(-37,0);c.lineTo(0,22);c.closePath();c.fillStyle="#e8c281";c.fill();c.restore();}
  c.beginPath();c.arc(0,0,17,0,TAU);c.fillStyle="#ead0a0";c.fill();
 });const cm=mat("compass-inlay","#ffffff",.05);cm.diffuseTexture=compass;cm.opacityTexture=compass;compass.hasAlpha=true;
 const cp=add(M.CreatePlane("pirate-compass",{width:7.2,height:7.2},scene),0,.071,.1,cm,root,false);cp.rotation.x=Math.PI/2;
 // Cavern perimeter: layered faceted rocks, irregular pillars and deep ceiling.
 const cavern=mat("cavern-shell","#243547",.025,.08);cavern.backFaceCulling=false;
 const cave=cyl("cavern-enclosure",0,7.1,0,16.3,49,44,cavern,36);cave.material.backFaceCulling=false;
 // The shell is open through the actual interior: remove the lower cap by
 // using a tube surface with inward normals instead of a filled cylinder.
 cave.dispose();staticParts.get(cavern).splice(staticParts.get(cavern).indexOf(cave),1);
 const shell=M.CreateCylinder("cavern-wall",{height:16.3,diameterBottom:49,diameterTop:44,tessellation:36,cap:B.Mesh.NO_CAP,sideOrientation:B.Mesh.DOUBLESIDE},scene);add(shell,0,7.0,0,cavern);
 box("cavern-ceiling",0,15.5,0,48,1,48,cavern);
 const stoneGrain=texture("cave-rock",256,256,(c,w,h)=>{const r=randFactory(954);c.fillStyle="#9eabb6";c.fillRect(0,0,w,h);for(let i=0;i<3200;i++){const t=120+r()*100;c.fillStyle="rgba("+[t,t+2,t+5].map(Math.round).join(",")+",.24)";c.fillRect(r()*w,r()*h,2+r()*11,2+r()*9);}for(let i=0;i<45;i++){let x=r()*w,y=r()*h;c.strokeStyle="#28384640";c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+7+r()*28,y+12+r()*30);c.lineTo(x+5+r()*40,y+19+r()*28);c.stroke();}});for(const m of rock){m.diffuseTexture=stoneGrain;m.diffuseColor.scaleInPlace(1.18);}stoneEdge.diffuseTexture=stoneGrain;limestone.diffuseTexture=stoneGrain;
 function rockAt(x,y,z,w,h,d,m){
   const mesh=add(M.CreateIcoSphere("cavern-facet",{radius:1,subdivisions:2,flat:true},scene),x,y,z,m);
   const pts=mesh.getVerticesData(B.VertexBuffer.PositionKind),normals=[],ind=mesh.getIndices();
   for(let i=0;i<pts.length;i+=3){let t=1+.13*Math.sin(pts[i]*23+pts[i+1]*17+pts[i+2]*19);pts[i]*=t;pts[i+1]*=t;pts[i+2]*=t;}
   mesh.setVerticesData(B.VertexBuffer.PositionKind,pts);B.VertexData.ComputeNormals(pts,ind,normals);mesh.setVerticesData(B.VertexBuffer.NormalKind,normals);
   mesh.scaling.set(w,h,d);mesh.rotation.set(rng()*.31,rng()*TAU,rng()*.31);return mesh;
 }
 for(let i=0;i<52;i++){const a=i*TAU/52;const rr=22.0+rng()*1.0;
  rockAt(Math.sin(a)*rr,1.4+rng(),Math.cos(a)*rr,1.8+rng()*1.9,3.2+rng()*2.5,1.8+rng()*1.6,rock[i%4]);
  rockAt(Math.sin(a)*(rr+.5),7.1+rng()*2,Math.cos(a)*(rr+.5),2.2+rng()*1.3,6.2+rng()*3,2.3+rng()*1.4,rock[(i+1)%4]);
  if(i%3===0)rockAt(Math.sin(a)*20.5,13.9,Math.cos(a)*20.5,1.8+rng()*1.0,3.4+rng()*1.5,1.8+rng()*1.0,rock[i%4]);
 }
 for(let i=0;i<14;i++){const a=i*TAU/14;if(Math.cos(a)<-.48||Math.cos(a)>.78)continue;rockAt(Math.sin(a)*15.7,-.5,Math.cos(a)*15.7,1.3+rng()*.45,.68+rng()*.6,1.3+rng()*.45,rock[i%4]);}
 // Warm deck lanterns and rope balustrade leave the entry axis open.
 function lantern(x,y,z,parent=root,scale=1,batch=true){
  const S=(a)=>a*scale;
  cyl("lantern-foot",x,y+S(.12),z,S(.16),S(.66),S(.53),black,12,parent,batch);
  cyl("lantern-light",x,y+S(.48),z,S(.60),S(.43),S(.54),amber,8,parent,batch);
  for(let i=0;i<8;i++){let a=i*TAU/8;beam("lantern-rib",[x+Math.cos(a)*S(.25),y+S(.20),z+Math.sin(a)*S(.25)],[x+Math.cos(a)*S(.28),y+S(.81),z+Math.sin(a)*S(.28)],S(.045),S(.045),black,parent,batch);}
  cyl("lantern-cap",x,y+S(.89),z,S(.28),S(.71),S(.24),black,8,parent,batch);globe("lantern-knob",x,y+S(1.07),z,S(.16),S(.18),S(.16),gold,parent,batch);
 }
 for(let i=0;i<24;i++){const a=i*TAU/24;const x=Math.sin(a)*13.68,z=Math.cos(a)*13.68;const line=box("water-rim-shimmer",x,-.622,z,.69,.018,.09,cyan);line.rotation.y=a;}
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
 const ship=new B.TransformNode("pirate-galleon",scene);ship.parent=root;ship.position.set(4.6,-.63,-17.1);ship.rotation.y=-.98;
 const P=(x,y,z)=>[x,y,z];
 // Longitudinal hand-authored hull rings taper toward the prow.
 const sections=[[-8.5,.18,.30],[-6.7,1.85,1.0],[-3.9,3.1,1.15],[-.5,3.8,1.1],[2.4,4.05,1.0],[3.6,3.78,.93]];
 const levels=[.18,.36,.55,.75,.91,1.03,1.13];
 for(let k=0;k<levels.length-1;k++){
   const pos=[],uv=[],indices=[],normals=[];
   for(const side of [-1,1])for(let i=0;i<sections.length;i++){const [z,width,lift]=sections[i];for(const v of [levels[k],levels[k+1]]){pos.push(side*width*v,(.2+v*4.7)*lift,z);uv.push(i/2,v*2);}}
   const n=sections.length*2;
   for(let side=0;side<2;side++)for(let j=0;j<sections.length-1;j++){let i=side*n+j*2;indices.push(i,i+1,i+2,i+1,i+3,i+2);}
   B.VertexData.ComputeNormals(pos,indices,normals);const data=new B.VertexData();data.positions=pos;data.indices=indices;data.normals=normals;data.uvs=uv;const mesh=new B.Mesh("ship-plank-strake",scene);data.applyToMesh(mesh);const m=k%2?blue:hull;m.backFaceCulling=false;add(mesh,0,0,0,m,ship,false);
   for(const side of [-1,1])tube("hull-brass-line",sections.map(([z,width,lift])=>[side*width*levels[k+1],(.2+levels[k+1]*4.7)*lift,z]),.046,k===4?gold:dark,ship,false);
 }
 // Broad sculpted transom planks beneath the captain's windows.
 for(let k=0;k<6;k++)box("stern-transom-plank",0,.72+k*.67,3.60,3.1+k*.82,.70,.20,k%2?blue:hull,ship,false);
 for(let i=-4;i<=4;i++){
   const x=i*.82;box("stern-window-frame",x,5.58,2.95,.73,1.66,.22,gold,ship,false);
   box("stern-warm-window",x,5.62,3.08,.54,1.40,.08,amber,ship,false);
   globe("window-arched-crown",x,6.26,3.08,.54,.52,.09,amber,ship,false);
   box("window-mullion",x,5.62,3.15,.06,1.50,.07,dark,ship,false);box("window-cross",x,5.60,3.15,.56,.065,.08,dark,ship,false);
   cyl("stern-baluster",x,4.35,3.55,.84,.15,.13,gold,10,ship,false);
 }
 for(const y of [4.0,4.82,6.72])box("stern-rail",0,y,3.54,8.15,.17,.25,gold,ship,false);
 box("stern-raised-deck",0,5.0,-.7,8.72,.24,8.4,dark,ship,false);
 box("stern-crown",0,7.1,2.95,8.5,.50,.43,blue,ship,false);
 for(const s of [-1,1])for(let j=0;j<2;j++)tube("stern-scroll",Array.from({length:21},(_,i)=>{let t=i/20,a=t*TAU*1.1;return[s*(1.4+j*2.2)+Math.cos(a)*(.85-.52*t),7.32+Math.sin(a)*(.58-.37*t),3.21];}),.068,goldLight,ship,false);
 for(const s of [-1,1]){lantern(s*3.65,7.36,2.9,ship,.9,false);beam("galleon-mast",[s*1.8,5.0,-.4],[s*1.8,12.9,-.55],.25,.28,dark,ship,false);
  beam("yardarm",[s*1.8-2.7,11.8,-.52],[s*1.8+2.7,11.8,-.52],.18,.19,dark,ship,false);
  const sailP=[],sailU=[],sailI=[],sailN=[],cols=12,rows=9;
  for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){const u=k/cols,v=j/rows;const x=(u-.5)*4.4,y=11.73-v*(3.7+.35*Math.sin(u*19)*v**5),z=-.48+.75*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);sailP.push(s*1.8+x,y,z);sailU.push(u,v);if(j<rows&&k<cols){const a=j*(cols+1)+k,b=a+cols+1;sailI.push(a,b,a+1,b,b+1,a+1);}}
  B.VertexData.ComputeNormals(sailP,sailI,sailN);const sv=new B.VertexData();sv.positions=sailP;sv.indices=sailI;sv.normals=sailN;sv.uvs=sailU;const cloth=new B.Mesh("galleon-canvas",scene);sv.applyToMesh(cloth);sail.backFaceCulling=false;add(cloth,0,0,0,sail,ship,false);
  for(const dx of [-1,1])tube("rigging",[[s*1.8+dx*2.35,5.2,1.1],[s*1.8,12.3,-.5]],.034,rope,ship,false);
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
 // Rock-edge props: casks, copper compass, anchor, old treasure crates,
 // and coin spill beyond player collision floor.
 function barrel(x,z,scale=1){cyl("cask",x,.69*scale,z,1.36*scale,.9*scale,1.16*scale,woodLight,16);for(const y of [.28,1.12])cyl("cask-hoop",x,y*scale,z,.12*scale,1.13*scale,1.14*scale,black,16);}
 for(const s of [-1,1]){
  barrel(s*13.4,3.1,1.15);barrel(s*14,-3.2,.78);
  box("treasure-crate",s*13.7,.43,.4,1.26,.86,1.3,woodLight);for(const x of [-.49,.49])box("crate-band",s*13.7+x,.44,1.08,.10,.89,.06,dark);
  for(let i=0;i<24;i++)cyl("coin",s*(13.3+rng()*.95),.04+rng()*.08,1.2+rng()*1.5,.045,.18,.18,goldLight,10);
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
   cyl("pirate-chest-plinth",0,.27,0,.54,3.56,3.56,stoneEdge,24,actor,false);
   cyl("pirate-chest-plinth-moulding",0,.49,0,.14,3.44,3.37,limestone,24,actor,false);
   textPlate(c.roman,0,.27,1.804,1.25,.35,actor);
   const base=new B.TransformNode("pirate-chest-body-"+c.id,scene);base.parent=actor;base.position.y=.56;
   box("chest-body",0,.52,0,2.37,1.04,1.54,wood,base,false);
   box("chest-front-inlay",0,.58,.791,1.86,.62,.045,woodLight,base,false);
   for(const x of [-1.09,1.09]){
     for(const z of [-.76,.76])box("chest-gold-corner",x,.54,z,.17,1.08,.18,gold,base,false);
     for(const z of [-.79,.79])for(const y of [.18,.90])globe("chest-rivet",x,y,z,.095,.095,.05,goldLight,base,false);
     torus("side-handle",x*1.10,.66,0,.40,.065,gold,base,false).rotation.z=Math.PI/2;
   }
   for(const y of [.10,.96]){box("chest-gold-rail",0,y,.80,2.38,.12,.12,gold,base,false);box("chest-gold-back-rail",0,y,-.80,2.38,.12,.12,gold,base,false);}
   for(const s of [-1,1]){
     tube("chest-ornate-scroll",Array.from({length:23},(_,i)=>{let t=i/22,a=t*TAU*1.14;return[s*.58+Math.cos(a)*(.39-.24*t),.55+Math.sin(a)*(.20-.13*t),.831];}),.037,goldLight,base,false);
   }
   const lock=box("chest-lock",0,.82,.852,.32,.40,.11,goldLight,base,false);
   globe("keyhole",0,.82,.916,.105,.11,.025,black,base,false);box("keyhole-slot",0,.75,.916,.048,.13,.025,black,base,false);
   const lid=new B.TransformNode("chest-hinge-"+c.id,scene);lid.parent=base;lid.position.set(0,1.04,-.77);
   function surface(name,x0,x1,th0,th1,rad,material,segments=6){
    const verts=[],indices=[],normals=[],uv=[];
    for(let j=0;j<=segments;j++){const t=th0+(th1-th0)*j/segments;for(const x of [x0,x1]){verts.push(x,rad*Math.sin(t),.77+rad*Math.cos(t));normals.push(0,Math.sin(t),Math.cos(t));uv.push((x-x0)/(x1-x0),j/segments);}}
    for(let j=0;j<segments;j++){let k=j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
    const m=new B.Mesh(name,scene),v=new B.VertexData();v.positions=verts;v.indices=indices;v.normals=normals;v.uvs=uv;v.applyToMesh(m);material.backFaceCulling=false;return add(m,0,0,0,material,lid,false);
   }
   for(let j=0;j<9;j++)surface("curved-wood-lid",-1.18,1.18,j*Math.PI/9+.006,(j+1)*Math.PI/9-.006,.77,j%2?wood:woodLight,4);
   for(const x of [-1.09,1.09])surface("curved-brass-lid-band",x-.095,x+.095,0,Math.PI,.80,gold,24);
   surface("curved-center-brass",-0.07,.07,0,Math.PI,.796,gold,24);
   // Solid side caps and backing plate keep the open lid believable.
   for(const side of [-1,1]){
     const verts=[side*1.18,0,.77],indices=[],uv=[.5,0];
     for(let j=0;j<=24;j++){let t=Math.PI*j/24;verts.push(side*1.18,.77*Math.sin(t),.77+.77*Math.cos(t));uv.push((1+Math.cos(t))/2,Math.sin(t));if(j>0)indices.push(0,j,j+1);}
     const normals=[];B.VertexData.ComputeNormals(verts,indices,normals);const v=new B.VertexData();v.positions=verts;v.indices=indices;v.normals=normals;v.uvs=uv;const mesh=new B.Mesh("lid-rounded-end",scene);v.applyToMesh(mesh);add(mesh,0,0,0,wood,lid,false);
   }
   box("lid-undercap",0,.017,.77,2.36,.062,1.53,woodLight,lid,false);
   const inside=box("chest-treasure-bed",0,1.048,0,2.04,.06,1.23,dark,base,false);inside.isVisible=false;
   const lootRoot=new B.TransformNode("chest-gold-loot-"+c.id,scene);lootRoot.parent=base;lootRoot.position.y=1.08;
   for(let j=0;j<22;j++){const a=j*2.399,r=.62*Math.sqrt((j+.9)/22);const coin=cyl("chest-gold-coin",Math.cos(a)*r*1.40,.025+(j%4)*.024,Math.sin(a)*r*.71,.039,.155,.155,j%3?goldLight:gold,10,lootRoot,false);coin.rotation.set(Math.sin(a)*.17,0,Math.cos(a)*.15);}
   const gem=add(M.CreatePolyhedron("chest-treasure-jewel",{type:1,size:.15},scene),.31,.15,-.10,cyan,lootRoot,false);gem.scaling.set(.86,1.1,.86);
   lootRoot.setEnabled(false);
   const hit=box("chest-click-target",0,1.24,0,2.72,2.50,1.90,black,actor,false);
   hit.visibility=0;hit.isPickable=true;hit.metadata={piratesChest:c.id};hit.actionManager=new B.ActionManager(scene);hit.actionManager.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,()=>onChest(c.id)));
   // Tiny preallocated glints: no heavy particle engine or extra draw
   // calls while closed. Animation is purely presentation after RPC success.
   const effects=[];for(let i=0;i<10;i++){const p=globe("treasure-glint",0,0,0,.105,.12,.105,i%3?goldLight:amber,base,false);p.isVisible=false;effects.push(p);}
   actors.push({id:c.id,actor,base,lid,inside,effects,hit,lootRoot});
 }
 // Reduce draw calls without combining any independently animated node,
 // selectable mesh or treasure glint. All transforms are baked in parent-local space.
 function batchLocal(parent,exclude=[]){
   const byMaterial=new Map();for(const m of parent.getChildren(undefined,true)){if(!(m instanceof B.Mesh)||exclude.includes(m)||m.isPickable||!m.material||!m.getTotalVertices())continue;
    if(!byMaterial.has(m.material))byMaterial.set(m.material,[]);byMaterial.get(m.material).push(m);}
   for(const [material,parts] of byMaterial){if(parts.length<2)continue;for(const p of parts)p.parent=null;const merged=B.Mesh.MergeMeshes(parts,true,true);merged.parent=parent;merged.name="pirate-batch-"+material.name;merged.isPickable=false;}
 }
 batchLocal(ship);for(const a of actors){batchLocal(a.actor,[a.hit]);batchLocal(a.base,[a.inside,...a.effects]);batchLocal(a.lid);batchLocal(a.lootRoot);}
 // Batch static meshes with valid UVs. The five lids and hit targets remain
 // separate moving objects; static surfaces use low draw call counts.
 for(const [m,parts] of staticParts){const items=parts.filter(p=>!p.isDisposed());if(!items.length)continue;for(const p of items)p.parent=null;
  const merged=B.Mesh.MergeMeshes(items,true,true);merged.name="pirate-static-"+m.name;merged.parent=root;merged.isPickable=false;
 }
 // Warm foreground and blue lagoon lights illuminate geometry and avatars.
 const glowTex=texture("pool-light",128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"#ffcc7b99");g.addColorStop(.38,"#ffb9594f");g.addColorStop(1,"#ffbd5900");c.fillStyle=g;c.fillRect(0,0,w,h);});glowTex.hasAlpha=true;const glowMat=mat("lantern-pool","#ffffff",0);glowMat.disableLighting=true;glowMat.emissiveTexture=glowTex;glowMat.opacityTexture=glowTex;glowMat.backFaceCulling=false;
 for(const c of piratesChests){const g=add(M.CreatePlane("warm-chest-pool",{width:4.6,height:4.6},scene),c.x-piratesRoom.x,.075,c.z+1.70,glowMat,root,false);g.rotation.x=Math.PI/2;}
 const lights=[];
 for(const [x,y,z,col,power,range] of [[-9,4,2,"#ffba68",1.35,23],[9,4,2,"#ffc477",1.35,23],[0,10,-9,"#5fcde8",1.15,28]]){
  const l=new B.PointLight("pirate-room-lamp",new V(x+piratesRoom.x,y,z),scene);l.diffuse=B.Color3.FromHexString(col);l.intensity=power;l.range=range;l.setEnabled(false);lights.push(l);
 }
 let reveal=null;
 function reset(){reveal=null;for(const a of actors){a.base.rotation.z=0;a.lid.rotation.x=0;a.inside.isVisible=false;a.lootRoot.setEnabled(false);for(const p of a.effects)p.isVisible=false;}}
 function open(id,reduced=false,onComplete=()=>{}){reset();const a=actors.find(a=>a.id===id);if(!a){onComplete();return;}if(reduced){a.lid.rotation.x=-1.23;a.inside.isVisible=true;a.lootRoot.setEnabled(true);onComplete();return;}
  reveal={a,time:0,onComplete};}
 function update(dt){if(!root.isEnabled())return;waterTex.uOffset=(waterTex.uOffset+dt*.008)%1;if(!reveal)return;const r=reveal,a=r.a;r.time+=Math.min(.07,dt);const t=r.time;
  a.base.rotation.z=t<.68?Math.sin(t*42)*.035*(1-t/.68):0;
  if(t>.55){const q=Math.min(1,(t-.55)/.62);a.lid.rotation.x=-1.23*(1-(1-q)**3);a.inside.isVisible=true;a.lootRoot.setEnabled(true);}
  for(let i=0;i<a.effects.length;i++){let p=a.effects[i],life=(t-.70-i*.031);p.isVisible=life>0&&life<1.22;if(p.isVisible){let f=life/1.22,ang=i*2.399;p.position.set(Math.cos(ang)*(.12+f*1.15),1.12+f*2.2,Math.sin(ang)*(.12+f*.96));p.scaling.setAll(.08+.07*Math.sin(Math.PI*f));}}
  if(t>=2){for(const p of a.effects)p.isVisible=false;reveal=null;r.onComplete();}
 }
 function enable(on){root.setEnabled(on);for(const l of lights)l.setEnabled(on);if(!on)reset();}
 enable(false);
 return {root,actors,enable,reset,open,update,lights};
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
