// Private static dock rendition of the actual Skipper launch. Visual-only:
// use existing dock container, boarding signs and invisible hit surface
// unchanged. No avatar rig, wake simulation, movement, or gameplay state.
export function buildDockedSafariLaunch(scene,parent){
 const B=globalThis.BABYLON,V=(x,y,z)=>new B.Vector3(x,y,z),root=new B.TransformNode("docked-safari-hero-art",scene);
 const meshes=[],materials=[],textures=[];
 const mat=(n,c,s=.10,p=48)=>{const m=new B.StandardMaterial("dock-launch-"+n,scene);m.diffuseColor=B.Color3.FromHexString(c);m.specularColor=new B.Color3(s,s,s);m.specularPower=p;materials.push(m);return m;};
 const red=mat("deep-red-hull","#9e392a",.18),cream=mat("ivory-painted-rubrail","#f4dec0",.16),wood=mat("oiled-teak","#b68f5e",.18),dark=mat("dark-teak","#67442a",.11),metal=mat("stack-blackened-copper","#293639",.22),brass=mat("weathered-brass","#b49856",.24,52),lampGlass=mat("amber-lantern-glass","#dcb470",.07),rope=mat("hemp-rope","#bfa375",.03),cloth=mat("period-striped-canvas","#fff8de",.02),nameplate=mat("expedition-enameled-nameplate","#ffffff",.05);
 const add=(m,material,parent=root)=>{m.parent=parent;m.material=material;m.isPickable=false;m.receiveShadows=true;meshes.push(m);return m;};
 const node=(n,p=root)=>{const g=new B.TransformNode("dock-launch-"+n,scene);g.parent=p;return g;};
 const box=(n,x,y,z,w,h,d,m,p=root)=>{const q=add(B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),m,p);q.position.set(x,y,z);return q;};
 const cyl=(n,x,y,z,h,d,material,p=root,tess=14,top=d)=>{const q=add(B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:d,diameterTop:top,tessellation:tess},scene),material,p);q.position.set(x,y,z);return q;};
 const tube=(n,points,r,material,p=root,tess=8)=>add(B.MeshBuilder.CreateTube(n,{path:points.map(q=>V(...q)),radius:r,tessellation:tess,cap:B.Mesh.CAP_ALL},scene),material,p);
 const indexed=(n,positions,indices,uvs,material,p=root)=>{const m=new B.Mesh(n,scene),data=new B.VertexData(),normals=[];B.VertexData.ComputeNormals(positions,indices,normals);data.positions=positions;data.indices=indices;data.normals=normals;if(uvs)data.uvs=uvs;data.applyToMesh(m);return add(m,material,p);};
 const dt=(n,w,h,paint)=>{if(typeof document==="undefined")return null;const tex=new B.DynamicTexture(n,{width:w,height:h},scene,false);paint(tex.getContext(),w,h);tex.update(false);textures.push(tex);return tex;};
 wood.diffuseTexture=dt("safari-varnished-planks",128,64,(c,w,h)=>{c.fillStyle="#cfb28b";c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){c.fillStyle="#735c42";c.fillRect(0,y,w,1);for(let k=0;k<8;k++){const yy=y+2+k*1.5;c.strokeStyle=k%2?"#bd946a":"#e3c9a4";c.beginPath();c.moveTo(0,yy);for(let x=0;x<=128;x+=8)c.lineTo(x,yy+1.2*Math.sin(x*.045+k));c.stroke();}}});
 brass.diffuseTexture=dt("weathered-brass-finish",64,64,(c,w,h)=>{c.fillStyle="#dbcfa9";c.fillRect(0,0,w,h);let n=7309;for(let k=0;k<420;k++){n=(n*48271)%2147483647;const x=n%w;n=(n*48271)%2147483647;const y=n%h;c.fillStyle=k%7===0?"rgba(68,84,63,.22)":"rgba(76,58,29,.10)";c.fillRect(x,y,k%4===0?2:1,1);}});
 nameplate.diffuseTexture=dt("original expedition nameplate",256,64,(c,w,h)=>{c.fillStyle="#283b32";c.fillRect(0,0,w,h);c.strokeStyle="#d9ba70";c.lineWidth=4;c.strokeRect(4,4,w-8,h-8);c.fillStyle="#f4ddb0";c.textAlign="center";c.textBaseline="middle";c.font="bold 24px Georgia, serif";c.fillText("JUNGLE CRUISE",w/2,h/2);});
 nameplate.backFaceCulling=false;if(nameplate.diffuseTexture){nameplate.emissiveTexture=nameplate.diffuseTexture;nameplate.emissiveColor=new B.Color3(.14,.14,.14);}
 cloth.diffuseTexture=dt("safari-canvas-stripes",128,128,(c,w,h)=>{for(let i=0;i<6;i++){c.fillStyle=i%2?"#efe0ba":"#863e48";c.fillRect(i*w/6,0,w/6+1,h);}for(let i=0;i<128;i+=3){c.fillStyle="rgba(255,255,255,.07)";c.fillRect(0,i,w,.7);}});
 cloth.backFaceCulling=false;
 // The roof is lit from above (correct winding below) with a gentle
 // texture-matched bounce so the distinctive red/ivory stripes survive
 // shaded or nighttime rooms. The cloth is not a glowing billboard.
 if(cloth.diffuseTexture){cloth.emissiveTexture=cloth.diffuseTexture;cloth.emissiveColor=new B.Color3(.18,.18,.18);}
 lampGlass.emissiveColor=B.Color3.FromHexString("#79522e");
 const ochre=mat("gold-sheer-strake","#d2a354",.22),keel=mat("black-red-bootstripe","#563227",.15),leather=mat("leather-seat","#7b4632",.12);
 red.diffuseTexture=dt("safari-varnished-painted-carvel",256,128,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#853a3a");g.addColorStop(.17,"#b95a49");g.addColorStop(.45,"#963d35");g.addColorStop(.83,"#4e2929");g.addColorStop(1,"#763b33");c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=16){c.fillStyle="rgba(38,17,10,.24)";c.fillRect(0,y,w,1);c.fillStyle="rgba(255,198,130,.14)";c.fillRect(0,y+1,w,1);}
   let seed=1337;for(let i=0;i<480;i++){seed=(seed*48271)%2147483647;let x=seed%w;seed=(seed*48271)%2147483647;let y=seed%h;c.fillStyle=i%2?"rgba(255,185,123,.10)":"rgba(45,21,14,.11)";c.fillRect(x,y,2+seed%9,.65);}
 });red.diffuseColor.set(.99,.89,.82);

 // Sculpted cross sections: rounded narrow stern, broad midspan and fine
 // prow. Collision dimensions match the authoritative 2.3 x 1.15 m footprint.
 const sections=[[-1.16,.008],[-1.14,.18],[-1.085,.32],[-.98,.42],[-.80,.51],[-.58,.555],[-.30,.576],[0,.58],[.3,.56],[.54,.515],[.73,.432],[.89,.32],[1.02,.184],[1.10,.080],[1.17,.008]];
 const ring=[[-1,.28],[-.99,.20],[-.97,.10],[-.92,.02],[-.82,-.075],[-.62,-.15],[-.30,-.205],[0,-.22],[.30,-.205],[.62,-.15],[.82,-.075],[.92,.02],[.97,.10],[.99,.20],[1,.28]];
 let p=[],ix=[],uv=[];
 for(let i=0;i<sections.length;i++){let [x,w]=sections[i];for(let j=0;j<ring.length;j++){const [f,y]=ring[j],rise=.07*Math.pow(Math.abs(x)/1.15,4);p.push(x,y+rise,w*f);uv.push(i/(sections.length-1),j/(ring.length-1));if(i&&j){let a=(i-1)*ring.length+j-1,b=i*ring.length+j-1;ix.push(a,a+1,b,b,a+1,b+1);}}}
 red.backFaceCulling=false;indexed("shaped carvel hull",p,ix,uv,red);
 // Distinct expedition plate, fixed to the launch rather than a world label.
 for(const side of [-1,1]){
  const plate=add(B.MeshBuilder.CreatePlane("painted expedition identification",{width:.56,height:.115,sideOrientation:B.Mesh.DOUBLESIDE},scene),nameplate);plate.position.set(-.31,.16,side*.584);plate.rotation.y=side<0?0:Math.PI;plate.receiveShadows=false;
 }
 for(const side of [-1,1]){
  const coords=sections.map(([x,w])=>[x,.272+.07*Math.pow(Math.abs(x)/1.15,4),side*w]);
  tube("painted golden gunwale",coords,.035,cream);
  tube("gilt pinstriped sheerline",sections.map(([x,w])=>[x,.214+.07*Math.pow(Math.abs(x)/1.15,4),side*w*.998]),.016,ochre);
  tube("boot stripe",sections.map(([x,w])=>[x,.005+.07*Math.pow(Math.abs(x)/1.15,4),side*w*.93]),.022,keel);
  tube("carvel planking seam",sections.map(([x,w])=>[x,.097+.07*Math.pow(Math.abs(x)/1.15,4),side*w*.97]),.009,dark);
  for(let i=2;i<sections.length-3;i++){
   const [x,w]=sections[i];const brassStud=cyl("brass gunwale nail",x,.272+.07*Math.pow(Math.abs(x)/1.15,4),side*w*.93,.018,.021,brass,root,6);brassStud.receiveShadows=false;
  }
 }
 p=[];ix=[];uv=[];
 for(let i=0;i<sections.length;i++){const [x,w]=sections[i];p.push(x,.25,-w*.87,x,.25,w*.87);uv.push((x+1.15)/2.3,0,(x+1.15)/2.3,1);if(i)ix.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1);}
 wood.backFaceCulling=false;indexed("teak plank deck",p,ix,uv,wood);
 for(let j=0;j<13;j++){const x=-.92+j*.145,ws=Math.max(.2,.5*(1-Math.pow(Math.abs(x)/1.2,4)));box("transverse deck seam",x,.258,0,.012,.009,ws*1.68,dark);}
 for(const x of [-.73,-.27]){box("passenger bench",x,.44,0,.29,.075,.84,wood);for(const z of [-.31,.31])box("bench support",x,.35,z,.10,.18,.075,dark);}
 // Forward skipper's chair and visible steering console.
 box("skipper seat",.35,.47,0,.28,.075,.52,wood);
 box("oiled saddle cushion",.35,.51,0,.258,.037,.47,leather);
 box("seat brass edge",.215,.502,0,.021,.028,.47,brass);
 // Period expedition fixtures: genuine scale and a low forward profile so
 // the player's equipped avatar remains the prominent visual subject.
 for(const side of [-1,1]){
  tube("curved rear safety rail",[[-1.02,.33,side*.29],[-.99,.57,side*.35],[-.58,.59,side*.49],[-.20,.59,side*.49]],.022,brass);
  cyl("rail socket",-.21,.40,side*.49,.35,.035,brass,root,9);
 }
 // Compact foredeck tool-locker and a weathered brass headlight.
 box("foredeck tool chest",.98,.33,0,.16,.13,.24,dark);
 box("foredeck chest lid",.98,.405,0,.18,.035,.26,wood);
 cyl("headlamp support",1.02,.46,0,.13,.052,brass,root,10);
 const lamp=cyl("headlamp casing",1.035,.56,0,.10,.17,metal,root,14);lamp.rotation.z=Math.PI/2;
 const lens=cyl("headlamp golden lens",1.091,.56,0,.025,.138,lampGlass,root,14);lens.rotation.z=Math.PI/2;
box("skipper chair base",.35,.35,0,.16,.24,.18,dark);
 box("helm pedestal",.84,.46,0,.18,.42,.23,cream);cyl("helm column",.82,.70,0,.34,.08,brass);
 const wheel=node("ship-wheel");wheel.position.set(.765,.83,0);wheel.rotation.y=Math.PI/2;
 const rim=add(B.MeshBuilder.CreateTorus("steering wheel rim",{diameter:.31,thickness:.033,tessellation:22},scene),dark,wheel);rim.rotation.x=Math.PI/2;
 for(let i=0;i<6;i++){const a=i*Math.PI/3;const q=tube("wheel-spoke",[[0,0,0],[Math.cos(a)*.17,Math.sin(a)*.17,0]],.012,wood,wheel,6);q.isPickable=false;}
 const hub=cyl("wheel hub",0,0,0,.05,.08,brass,wheel);hub.rotation.x=Math.PI/2;
 // Aft-only canvas canopy deliberately leaves the player's head, clothing
 // and steering arm visible from the elevated VMK-style camera.
 for(const x of [-.86,-.17])for(const z of [-.46,.46]){
  cyl("weathered brass canopy stanchion",x,.77,z,1.00,.035,brass,root,10);
  cyl("post foot",x,.29,z,.07,.07,cream,root,10);
 }
 for(const z of [-.46,.46])tube("awning side tube",[[-.93,1.26,z],[-.10,1.26,z]],.021,brass);
 p=[];ix=[];uv=[];
 const rows=12,cols=14;
 for(let j=0;j<=rows;j++){const x=-.94+.84*j/rows;for(let i=0;i<=cols;i++){const z=-.535+1.07*i/cols,y=1.24+.19*(1-Math.pow(z/.535,2))-.026*Math.pow((x+.58)/.5,2);p.push(x,y,z);uv.push(i/cols,j/rows);if(i&&j){let a=(j-1)*(cols+1)+i-1,b=j*(cols+1)+i-1;ix.push(a,b,a+1,b,b+1,a+1);}}}
 indexed("curved striped safari canvas",p,ix,uv,cloth);
 for(const z of [-.535,.535]){
  // Continuous scalloped valance; piping traces its undulating edge.
  const face=[],ids=[],uvs=[],hem=[];
  for(let j=0;j<=36;j++){
   const t=j/36,x=-.94+.84*t,y=1.242-.026*Math.pow((x+.58)/.5,2),lo=y-.065-.044*Math.abs(Math.sin(t*Math.PI*6));
   face.push(x,y,z,x,lo,z);uvs.push(t,0,t,1);hem.push([x,lo,z]);if(j){let a=2*j-2;ids.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  indexed("woven striped scalloped valance",face,ids,uvs,cloth);
  tube("canvas rolled lower edge",hem,.009,cream,root,6);
  tube("awning side binding",[[-.94,1.23,z],[-.58,1.246,z],[-.10,1.23,z]],.013,cream);
 }
 for(const x of [-.94,-.10]){
  const rib=[];
  for(let i=0;i<=12;i++){const z=-.535+1.07*i/12;rib.push([x,1.24+.19*(1-Math.pow(z/.535,2))-.026*Math.pow((x+.58)/.5,2),z]);}
  tube("curved awning hoop",rib,.011,ochre,root,6);
 }
 cyl("old steam stack",-.845,.75,-.25,.45,.13,metal,root,16,.10);
 cyl("stack brass band",-.845,.945,-.25,.055,.155,brass,root,16);
 cyl("stack cap",-.845,1.00,-.25,.04,.185,metal,root,16);
 cyl("stack soot aperture",-.845,1.023,-.25,.003,.128,keel,root,12);
 cyl("boiler pressure vessel",-.89,.45,0,.40,.23,metal,root,14);
 cyl("boiler polished collar",-.89,.63,0,.045,.245,brass,root,12);
 tube("arched brass steam feed",[[-.89,.65,0],[-.89,.75,0],[-.845,.80,-.25]],.023,brass);

 for(const x of [-.99,.98])for(const z of [-.27,.27]){
  cyl("mooring bollard",x,.30,z,.13,.058,brass,root,10);
  cyl("cleat cap",x,.355,z,.032,.097,brass,root,10);
 }
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const x=-.75+i*.38,w=.49;
  const q=add(B.MeshBuilder.CreateTorus("rope float ring",{diameter:.16,thickness:.026,tessellation:13},scene),rope);q.rotation.x=Math.PI/2;q.position.set(x,.18,side*w);
 }
 // Ivory lifebuoy, two travelling lanterns and folded canvas lashing.
 for(const side of [-1,1]){
  const q=add(B.MeshBuilder.CreateTorus("canvas life ring",{diameter:.27,thickness:.069,tessellation:18},scene),cream);q.rotation.x=0;q.position.set(-.60,.37,side*.52);
  for(const a of [0,Math.PI*.5,Math.PI,Math.PI*1.5]){const band=box("life-ring lashing",-.60+Math.cos(a)*.136,.37+Math.sin(a)*.136,side*.535,.045,.032,.035,red);band.rotation.z=a;}
  cyl("lamp amber lens",-.12,1.14,side*.48,.12,.078,lampGlass,root,10);
  for(const y of [1.075,1.205])cyl("lamp metal cap",-.12,y,side*.48,.025,.095,metal,root,10);
 }
 // Mooring ropes run only at the forward and aft extremes, away from the
 // unchanged gangway and boarding marker. Lengths stay visually inside the
 // original launch envelope plus the narrow water gap to the wharf.
 for(const end of [-1,1]){
  const x=end*.82;
  tube("tied mooring line",[[x,.345,-.30],[x,.26,-.55],[x+end*.12,.10,-.74],[x+end*.21,.16,-.87]],.014,rope,root,8);
 }
 const coil=[];for(let i=0;i<=30;i++){const a=i/30*Math.PI*4.8,r=.092-i/30*.046;coil.push([-.93+r*Math.cos(a),.28+i*.0004,r*Math.sin(a)]);}
 tube("spare deck rope coil",coil,.013,rope,root,7);
 box("skipper field camera case",.48,.31,-.31,.16,.14,.19,dark);
 box("case brass clasp",.48,.36,-.415,.045,.028,.009,brass);
 // Static launch (no separately instantiated avatar or animated wake). Bake
 // all opaque fixtures in original local coordinates into material batches,
 // including steering wheel, minimizing room draw overhead.
 const groups=new Map();
 for(const m of meshes){if(!m.getTotalVertices())continue;const k=m.material.uniqueId+":"+m.getVerticesDataKinds().sort().join(",");if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m);}
 for(const group of groups.values()){
  if(group.length<2)continue;const material=group[0].material;
  group.forEach(m=>m.computeWorldMatrix(true));
  const merged=B.Mesh.MergeMeshes(group,true,false,undefined,false,true);
  if(merged){merged.parent=root;merged.material=material;merged.isPickable=false;merged.receiveShadows=true;merged.name="dock-hero-batched-"+material.name;}
 }
 root.parent=parent;
 root.rotation.y=Math.PI/2; // game +X prow faces -Z, matching original dock.
 root.scaling.set(3.3,2.08,2.20);
 root.position.y=-.16; // actual deck aligns with existing gangway, water -.54.
 function dispose(){root.dispose(false,false);materials.forEach(m=>m.dispose(false,false));textures.forEach(t=>t.dispose());}
 return {root,dispose,metrics:()=>{const m=root.getChildMeshes();return {draws:m.length,vertices:m.reduce((n,q)=>n+q.getTotalVertices(),0),triangles:m.reduce((n,q)=>n+q.getTotalIndices()/3,0),materials:materials.length,textures:textures.length};}};
}
