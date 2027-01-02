// Temporary expedition entrance in the castle gallery. Exact user-provided
// roof-free Jungle Cruise logo; the existing portal collision footprint,
// position, facing direction and entry callback remain authoritative.
import {safePortalCanvasTexture,portalLettering} from "../fantasyland/portal-sign-texture.js?v=iosmemory1";
import {galleryJunglePortal as dock} from "../castle/gallery-portals.js?v=roof-portals1";
const tau=Math.PI*2;
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const fullLogo=new URL("../jungle-cruise-skipper/jungle-cruise-logo.webp?v=build0070",import.meta.url).href;
const compactLogo=new URL("../jungle-cruise-skipper/jungle-cruise-logo-compact.webp?v=build0070",import.meta.url).href;
export function buildRefinedJunglePortal(scene,onEnter=()=>{},{lowMemory=false}={}){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,root=new B.TransformNode("jungle-cruise-dock",scene);
 root.position.set(dock.x,0,dock.z);root.rotation.y=dock.yaw||0;
 const batches=new Map(),rnd=rng(9061);
 function mat(n,c,s=.08,em=0){const m=new B.StandardMaterial("jungle-portal-"+n,scene);m.diffuseColor=B.Color3.FromHexString(c);m.specularColor.set(s,s,s);m.specularPower=36;m.emissiveColor=m.diffuseColor.scale(em);return m;}
 const wood=mat("weathered-teak","#a7845b"),dark=mat("aged-walnut","#654b35"),edge=mat("sanded-wood-edge","#b99967"),end=mat("end-grain","#7a5b43"),deep=mat("recess-shadow","#263c31",.015,.03),forest=mat("evergreen-panel","#294a39",.045,.05),copper=mat("bronze-hardware","#aa8a52",.34),iron=mat("blackened-iron","#3b4238",.25),rope=mat("hemp-lashings","#c6aa77",.035),canvas=mat("safari-canvas","#d4c195",.025),glow=mat("lantern-glow","#ffcf71",.07,.76),plant=[mat("leaf-deep","#335c37",.03,.04),mat("leaf-jade","#578845",.03,.07),mat("leaf-sun","#8cb65b",.04,.09)];
 const grain=safePortalCanvasTexture(scene,"jungle-portal-teak-grain",256,128,(c,w,h)=>{
  const r=rng(843);c.fillStyle="#dfc8a6";c.fillRect(0,0,w,h);
  for(let j=0;j<105;j++){const y=r()*h;c.strokeStyle=j%3?"#805d3d45":"#f3e7ce75";c.lineWidth=.5+r()*1.5;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.25,y+3*r(),w*.68,y-5*r(),w,y+3*r());c.stroke();}
  for(let i=0;i<5;i++){const x=r()*w,y=r()*h;for(let j=0;j<3;j++){c.strokeStyle="#5b46345c";c.lineWidth=.65;c.beginPath();c.ellipse(x,y,4+j*5,1+j*.7,0,0,tau);c.stroke();}}
 },!!lowMemory);
 if(grain)for(const m of [wood,dark,edge,end])m.diffuseTexture=grain;
 for(const m of plant){m.backFaceCulling=false;m.twoSidedLighting=true;}
 function add(q,x,y,z,m,batch=true){q.parent=root;q.position.set(x,y,z);q.material=m;q.isPickable=false;if(batch){if(!batches.has(m))batches.set(m,[]);batches.get(m).push(q);}return q;}
 const box=(n,x,y,z,w,h,d,m,batch=true)=>add(M.CreateBox("jungle-portal-"+n,{width:w,height:h,depth:d},scene),x,y,z,m,batch);
 const cyl=(n,x,y,z,h,b,t,m,segments=10)=>add(M.CreateCylinder("jungle-portal-"+n,{height:h,diameterBottom:b,diameterTop:t,tessellation:segments},scene),x,y,z,m);
 const sphere=(n,x,y,z,w,h,d,m)=>{const q=add(M.CreateSphere("jungle-portal-"+n,{diameter:1,segments:7},scene),x,y,z,m);q.scaling.set(w,h,d);return q;};
 const beam=(n,a,b,w,d,m)=>{const u=new V(...a),v=new V(...b),dlt=v.subtract(u),mid=V.Center(u,v),q=box(n,mid.x,mid.y,mid.z,w,dlt.length(),d,m);q.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),dlt.normalize(),new B.Quaternion());return q;};
 const tube=(n,points,r,m)=>add(M.CreateTube("jungle-portal-"+n,{path:points.map(p=>new V(...p)),radius:r,tessellation:7,cap:B.Mesh.CAP_ALL},scene),0,0,0,m);
 function leaf(n,x,y,z,len,w,a,m){
  const dx=Math.cos(a),dy=Math.sin(a),vx=-dy*w,vy=dx*w;
  const pos=[x,y,z,x+dx*len*.52+vx,y+dy*len*.52+vy,z+.05,x+dx*len,y+dy*len,z+.10,x+dx*len*.52-vx,y+dy*len*.52-vy,z+.05,x+dx*len*.47,y+dy*len*.47,z+.14];
  for(let i=0;i<pos.length;i+=3){pos[i]=Math.max(-2.17,Math.min(2.17,pos[i]));pos[i+2]=Math.min(.83,pos[i+2]);}
  const ix=[0,1,4,1,2,4,2,3,4,3,0,4],norm=[];B.VertexData.ComputeNormals(pos,ix,norm);const vd=new B.VertexData();vd.positions=pos;vd.indices=ix;vd.normals=norm;vd.uvs=[0,0,.5,0,1,.5,.5,1,.5,.5];const q=new B.Mesh("jungle-portal-"+n,scene);vd.applyToMesh(q);return add(q,0,0,0,m);
 }
 function lamp(x,y,z,s=.82){
  const bob=cyl("lantern-base",x,y,z,.12*s,.39*s,.37*s,iron,10);
  cyl("lantern-glass",x,y+.27*s,z,.49*s,.29*s,.35*s,glow,10);
  for(let j=0;j<6;j++){const a=j*tau/6;beam("lantern-rib",[x+Math.cos(a)*.16*s,y+.02*s,z+Math.sin(a)*.16*s],[x+Math.cos(a)*.17*s,y+.54*s,z+Math.sin(a)*.17*s],.029*s,.029*s,iron);}
  cyl("lantern-cap",x,y+.58*s,z,.18*s,.45*s,.13*s,iron,10);sphere("lantern-finial",x,y+.69*s,z,.10*s,.12*s,.10*s,copper);
  tube("lantern-hook",[[x,y+.75*s,z],[x,y+.84*s,z],[x,y+.84*s,z-.12],[x,y+.73*s,z-.16]],.026*s,iron);
 }
 // A compact, dimensional doorway within existing 4.4m × 1.8m footprint.
 // Dark recessed green boards are scenic only; actual entry is the same
 // proximity action (not a physical walk-through collision change).
 box("back-recess",0,1.35,-.48,3.42,2.70,.15,deep);
 for(let i=0;i<12;i++){const x=-1.54+i*.28;box("shadow-board",x,1.31,-.373,.266,2.62,.065,i%3===0?forest:deep);}
 box("door-recess-header",0,2.54,-.24,3.40,.24,.29,dark);
 // A brass compass arch-like badge inside the door, without fake exit text.
 const disc=cyl("recess-compass",0,1.65,-.255,.055,.78,.78,copper,24);disc.rotation.x=Math.PI/2;
 const core=cyl("recess-compass-core",0,1.65,-.213,.07,.66,.66,forest,24);core.rotation.x=Math.PI/2;
 for(let i=0;i<4;i++){const a=i*tau/4,q=box("recess-compass-arrow",Math.sin(a)*.155,1.65+Math.cos(a)*.155,-.158,.036,.24,.035,copper);q.rotation.z=-a;}
 // Splayed, open-looking double timber leaves flank the alcove.
 for(const side of [-1,1]){
  const px=side*1.76;
  box("column-foot-block",px,.13,.15,.57,.25,.70,end);
  box("major-teak-post",px,1.54,.10,.31,3.08,.38,wood);
  box("post-face-bead",px,1.54,.31,.11,2.77,.06,edge);
  box("post-cap",px,3.10,.10,.45,.18,.49,dark);
  for(const h of [.30,2.55,2.67])for(let k=0;k<3;k++)cyl("post-rope-binding",px,h+k*.036,.10,.029,.43,.43,rope,14);
  for(const y of [.43,2.81]){sphere("post-brass-bolt",px,y,.345,.085,.085,.045,copper);}
  beam("angled-header-knee",[px,2.40,.12],[px-side*.58,2.91,.12],.17,.23,edge);
  const xx=side*1.22;
  box("open-looking-door-leaf",xx,1.32,-.09,.71,2.56,.17,dark);
  for(let j=0;j<4;j++)box("door-leaf-plank",xx-.265+j*.177,1.32,.031,.164,2.40,.055,wood);
  for(const y of [.42,2.23])box("aged-door-strap",xx,y,.077,.74,.11,.07,dark);
  beam("door-cross-brace",[xx-.29,.51,.09],[xx+.29,2.13,.09],.075,.07,edge);
  for(const y of [.56,2.08])sphere("door-strap-rivet",xx+side*.26,y,.14,.055,.055,.036,iron);
  // Side-mounted real lanterns and a tied canvas roll echo the scenic dock.
  lamp(px-side*.20,1.91,.57,.72);
  const roll=cyl("rolled-safari-canvas",side*1.51,.53,.35,.69,.25,.25,canvas,12);roll.rotation.z=side*.10;
  for(const y of [.29,.76])cyl("canvas-roll-rope",side*1.51,y,.35,.041,.29,.29,rope,12);
  const crateX=side*1.92;
  box("supplies-crate",crateX,.29,.47,.44,.57,.52,dark);
  for(const q of [-1,1]){box("crate-trim",crateX+q*.17,.29,.75,.067,.56,.058,edge);box("crate-trim",crateX,.29+q*.23,.75,.42,.067,.058,edge);}
  beam("crate-crossbrace",[crateX-.17,.14,.79],[crateX+.17,.44,.79],.057,.05,wood);
  // Low leaves are restricted to side bays; no plant extends into the
  // playable approach or creates a new collision footprint.
  for(let j=0;j<6;j++){const a=side*(j*.42-.80)+Math.PI/2;leaf("doorway-fern",side*1.91,.48,.48,.33+rnd()*.30,.085+rnd()*.038,a,plant[j%3]);}
  const path=Array.from({length:11},(_,j)=>[px+side*.10*Math.sin(j*.83),2.73-j*.105,.27]);tube("post-vine-stem",path,.018,plant[0]);
  for(let j=0;j<path.length;j++){const [x,y,z]=path[j];leaf("post-vine-leaf",x,y,z,.19+rnd()*.08,.065,((j%2?1:-1)*side)*.58-Math.PI*.5,plant[j%3]);}
 }
 box("weathered-threshold",0,.058,.24,3.26,.116,.81,dark);
 for(let j=0;j<9;j++)box("threshold-board",-1.44+j*.36,.118,.24,.34,.033,.76,j%3===0?end:wood);
 box("expedition-lintel",0,2.91,.07,4.17,.29,.41,dark);
 box("lintel-golden-edge",0,3.05,.27,4.15,.084,.07,edge);
 // Roof-free logo spans the doorway with no extra roof/backdrop obscuring
 // its photographed lanterns, oars, wheel or exact lettering.
 const signWidth=4.24,signHeight=signWidth*408/960,signY=3.47,signZ=.47;
 const fallbackTex=portalLettering(scene,"jungle-portal-fallback",512,192,(c,w,h)=>{
  c.fillStyle="#2b473a";c.fillRect(0,0,w,h);c.strokeStyle="#d0b279";c.lineWidth=5;c.strokeRect(5,5,w-10,h-10);c.fillStyle="#f5e0ab";c.textAlign="center";c.font="bold 48px Georgia";c.fillText("Jungle Cruise",w/2,84,w-20);c.font="bold 22px Georgia";c.fillText("PHOTO SAFARI · ENTER",w/2,139,w-20);
 },["Jungle Cruise","Photo Safari · Enter"],{lowMemory,background:[43,71,58],foreground:[245,224,171],border:[208,178,121]});
 const fallbackMat=mat("fallback-sign","#2b473a",0);fallbackMat.disableLighting=true;if(fallbackTex)fallbackMat.emissiveTexture=fallbackTex;else fallbackMat.emissiveColor=B.Color3.FromHexString("#2b473a");
 const fallback=add(M.CreatePlane("jungle-portal-fallback-sign",{width:3.78,height:1.12},scene),0,3.45,signZ-.019,fallbackMat,false);fallback.rotation.y=Math.PI;
 const logoMat=new B.StandardMaterial("jungle-portal-exact-logo",scene);logoMat.disableLighting=true;logoMat.diffuseColor=B.Color3.Black();logoMat.emissiveColor=B.Color3.White();logoMat.specularColor=B.Color3.Black();logoMat.useAlphaFromDiffuseTexture=true;logoMat.transparencyMode=B.Material.MATERIAL_ALPHATESTANDBLEND;logoMat.alphaCutOff=.055;
 const logo=add(M.CreatePlane("jungle-portal-exact-user-logo",{width:signWidth,height:signHeight},scene),0,signY,signZ,logoMat,false);logo.rotation.y=Math.PI;logo.setEnabled(false);
 try{
  const tex=new B.Texture(lowMemory?compactLogo:fullLogo,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE,()=>{
   if(root.isDisposed())return;logo.setEnabled(true);fallback.setEnabled(false);
  },()=>{if(!root.isDisposed()){logo.setEnabled(false);fallback.setEnabled(true);}});
  tex.hasAlpha=true;tex.wrapU=tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;tex.anisotropicFilteringLevel=lowMemory?2:4;
  logoMat.diffuseTexture=tex;logoMat.emissiveTexture=tex;
  if(tex.isReady()){logo.setEnabled(true);fallback.setEnabled(false);}
 }catch{/* keep readable local fallback and entry callback */}
 const entryHit=box("doorway-pick-surface",0,1.29,.82,3.2,2.58,.045,deep,false);entryHit.visibility=0;
 for(const q of [entryHit,logo,fallback]){
  q.isPickable=true;q.actionManager=new B.ActionManager(scene);
  q.actionManager.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,onEnter));
 }
 // Merge only static scenic pieces by material; keep action surfaces intact.
 for(const [m,parts] of batches){if(!parts.length)continue;for(const q of parts)q.parent=null;const merged=B.Mesh.MergeMeshes(parts,true,true);if(!merged)throw Error("Jungle excursion portal batch failure");merged.name="jungle-portal-batch-"+m.name;merged.parent=root;merged.isPickable=false;}
 return root;
}
