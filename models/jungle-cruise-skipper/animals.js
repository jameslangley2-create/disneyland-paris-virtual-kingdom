// Stylised photo-safari animals. Each builder returns a root plus a pose hook
// so timing windows (toucan look, late smoke peak) can read from the mesh.
const TAU=Math.PI*2;

function kit(scene){
 const B=globalThis.BABYLON;
 const cache=kit.cache||(kit.cache=new WeakMap());
 if(cache.has(scene))return cache.get(scene);
 const mat=(name,hex,spec=.06,em=0)=>{
  const m=new B.StandardMaterial("safari-"+name,scene);
  m.diffuseColor=B.Color3.FromHexString(hex);
  m.specularColor=new B.Color3(spec,spec,spec);
  m.emissiveColor=m.diffuseColor.scale(em);
  return m;
 };
 const api={
  B,scene,mat,
  add(mesh,material,parent){mesh.material=material;mesh.parent=parent;mesh.isPickable=true;return mesh;},
  sph(name,x,y,z,sx,sy,sz,material,parent){const q=this.add(B.MeshBuilder.CreateSphere(name,{diameter:1,segments:12},scene),material,parent);q.position.set(x,y,z);q.scaling.set(sx,sy,sz);return q;},
  cyl(name,x,y,z,h,d,material,parent,top=d){const q=this.add(B.MeshBuilder.CreateCylinder(name,{height:h,diameterBottom:d,diameterTop:top,tessellation:12},scene),material,parent);q.position.set(x,y,z);return q;},
  box(name,x,y,z,w,h,d,material,parent){const q=this.add(B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),material,parent);q.position.set(x,y,z);return q;}
 };
 cache.set(scene,api);
 return api;
}

function eyes(K,parent,x,y,z,spread=.12,scale=1){
 const white=K.mat("eye-white","#f7f1e4",.25),dark=K.mat("eye-dark","#1a1410",.3);
 K.sph("eye-l",x-spread,y,z,.09*scale,.1*scale,.06*scale,white,parent);
 K.sph("eye-r",x+spread,y,z,.09*scale,.1*scale,.06*scale,white,parent);
 K.sph("pupil-l",x-spread,y,z+.03,.045*scale,.05*scale,.03*scale,dark,parent);
 K.sph("pupil-r",x+spread,y,z+.03,.045*scale,.05*scale,.03*scale,dark,parent);
}

export function buildAnimal(scene,species,template=null){
 const K=kit(scene),B=K.B,root=new B.TransformNode("animal-"+species,scene);
 const pose={head:null,body:null};
 if(template){
  const cloned=template.clone("glb-"+species);
  cloned.parent=root;cloned.setEnabled(true);cloned.position.set(0,0,0);
  cloned.getChildMeshes().forEach(mesh=>{mesh.isPickable=true;mesh.metadata={species};mesh.setEnabled(true);});
  pose.head=cloned;
  pose.body=cloned;
  root.metadata={species,pose};
  return lifeApi(root,pose,species);
 }
 const hide=(hex)=>K.mat(species+"-"+hex,hex,.08);

 if(species==="toucan"){
  const body=hide("#1c1a18"),cream=hide("#f3e6c0"),beak=hide("#e08928"),tip=hide("#c43b2a");
  pose.body=K.sph("t-body",0,.55,0,.42,.38,.55,body,root);
  pose.head=new B.TransformNode("t-head",scene);pose.head.parent=root;pose.head.position.set(0,.82,.22);
  K.sph("t-skull",0,0,0,.28,.26,.28,body,pose.head);
  K.sph("t-throat",0,-.08,.12,.2,.16,.16,cream,pose.head);
  const bill=K.cyl("t-beak",0,-.02,.34,.42,.16,beak,pose.head,.05);bill.rotation.x=Math.PI/2;
  K.sph("t-tip",0,-.02,.56,.08,.07,.1,tip,pose.head);
  eyes(K,pose.head,0,.04,.12,.08,.8);
  K.cyl("t-leg-l",-.08,.22,0,.28,.05,hide("#c47a28"),root);
  K.cyl("t-leg-r",.08,.22,0,.28,.05,hide("#c47a28"),root);
 }else if(species==="monkey"){
  const fur=hide("#6a4328"),face=hide("#d7b089");
  pose.body=K.sph("m-body",0,.42,0,.32,.38,.28,fur,root);
  pose.head=K.sph("m-head",0,.78,.08,.26,.26,.24,fur,root);
  K.sph("m-face",0,.76,.2,.16,.16,.08,face,root);
  K.sph("m-ear-l",-.2,.82,.04,.1,.12,.06,fur,root);K.sph("m-ear-r",.2,.82,.04,.1,.12,.06,fur,root);
  eyes(K,root,0,.8,.2,.07,.7);
  const tail=K.cyl("m-tail",.18,.5,-.28,.55,.06,fur,root,.03);tail.rotation.x=.9;tail.rotation.z=-.4;
  K.sph("m-arm-l",-.22,.46,.1,.1,.28,.1,fur,root);K.sph("m-arm-r",.22,.46,.1,.1,.28,.1,fur,root);
 }else if(species==="hippo"){
  const skin=hide("#8d7d8c"),muzzle=hide("#a8929a");
  pose.body=K.sph("h-body",0,.42,0,1.55,.85,1.25,skin,root);
  pose.head=K.sph("h-head",0,.62,.85,.95,.62,.8,skin,root);
  K.sph("h-muzzle",0,.48,1.28,.7,.38,.42,muzzle,root);
  K.sph("h-ear-l",-.32,.95,.7,.14,.16,.08,skin,root);K.sph("h-ear-r",.32,.95,.7,.14,.16,.08,skin,root);
  eyes(K,root,0,.78,1.05,.22,1.1);
 }else if(species==="elephant"){
  const skin=hide("#8f918c"),ear=hide("#b08986"),ivory=hide("#f0e2c0");
  pose.body=K.sph("e-body",0,1.35,0,1.7,1.35,2.15,skin,root);
  pose.head=K.sph("e-head",0,1.7,1.25,1.05,1,.95,skin,root);
  K.sph("e-ear-l",-.85,1.75,1.05,.18,1.05,.85,ear,root);K.sph("e-ear-r",.85,1.75,1.05,.18,1.05,.85,ear,root);
  const trunk=K.cyl("e-trunk",0,1.05,1.85,1.5,.28,skin,root,.16);trunk.rotation.x=.85;
  K.cyl("e-tusk-l",-.22,1.25,1.85,.7,.08,ivory,root).rotation.x=1.15;
  K.cyl("e-tusk-r",.22,1.25,1.85,.7,.08,ivory,root).rotation.x=1.15;
  for(const [x,z] of [[-.5,-.6],[.5,-.6],[-.5,.55],[.5,.55]])K.cyl("e-leg",x,.55,z,1.1,.36,skin,root);
  eyes(K,root,0,1.85,1.6,.22,1);
 }else if(species==="hyena"){
  const fur=hide("#b08958"),spot=hide("#5a3c22"),dark=hide("#2c241c");
  pose.body=K.sph("y-body",0,.7,0,.7,.55,1.15,fur,root);
  pose.head=K.sph("y-head",0,.95,.7,.42,.38,.48,fur,root);
  K.sph("y-snout",0,.82,1.05,.22,.18,.28,dark,root);
  K.sph("y-ear-l",-.18,1.22,.62,.1,.2,.08,fur,root);K.sph("y-ear-r",.18,1.22,.62,.1,.2,.08,fur,root);
  K.sph("y-spot-a",-.2,.78,.1,.12,.1,.12,spot,root);K.sph("y-spot-b",.22,.7,-.2,.1,.09,.1,spot,root);
  for(const [x,z] of [[-.22,-.35],[.22,-.35],[-.22,.35],[.22,.35]])K.cyl("y-leg",x,.28,z,.5,.12,fur,root);
  eyes(K,root,0,1.02,.9,.12,.85);
 }else if(species==="flamingo"){
  const pink=hide("#e8899a"),deep=hide("#d46578"),leg=hide("#d7a0a4"),beak=hide("#2a2420");
  pose.body=K.sph("f-body",0,1.15,0,.38,.32,.5,pink,root);
  pose.head=new B.TransformNode("f-head",scene);pose.head.parent=root;pose.head.position.set(0,1.85,.18);
  K.cyl("f-neck",0,1.5,.08,.7,.08,pink,root);
  K.sph("f-skull",0,0,0,.16,.16,.18,deep,pose.head);
  const bill=K.cyl("f-beak",0,-.04,.2,.22,.06,beak,pose.head,.02);bill.rotation.x=1.2;
  eyes(K,pose.head,0,.04,.08,.06,.6);
  K.cyl("f-leg-l",-.08,.55,0,1.1,.045,leg,root);K.cyl("f-leg-r",.08,.55,0,1.1,.045,leg,root);
 }else if(species==="crocodile"){
  const olive=hide("#4f6a38"),belly=hide("#c2b56a");
  pose.body=K.sph("c-body",0,.22,0,.55,.28,1.45,olive,root);
  pose.head=K.sph("c-head",0,.24,1.05,.32,.18,.55,olive,root);
  K.sph("c-snout",0,.2,1.5,.18,.12,.4,belly,root);
  K.sph("c-eye-l",-.12,.38,.95,.08,.08,.08,hide("#d6a346"),root);K.sph("c-eye-r",.12,.38,.95,.08,.08,.08,hide("#d6a346"),root);
  const tail=K.cyl("c-tail",0,.18,-1.15,1.1,.16,olive,root,.04);tail.rotation.x=Math.PI/2;
 }else if(species==="lion"){
  const fur=hide("#c4964a"),mane=hide("#8a5424"),nose=hide("#3a2a22");
  pose.body=K.sph("l-body",0,.75,0,.85,.7,1.25,fur,root);
  K.sph("l-mane",0,1.15,.55,.85,.8,.7,mane,root);
  pose.head=K.sph("l-head",0,1.15,.85,.48,.46,.46,fur,root);
  K.sph("l-snout",0,1.02,1.15,.22,.16,.22,nose,root);
  for(const [x,z] of [[-.28,-.4],[.28,-.4],[-.28,.4],[.28,.4]])K.cyl("l-leg",x,.32,z,.6,.16,fur,root);
  const tail=K.cyl("l-tail",0,.85,-.9,.8,.07,fur,root,.04);tail.rotation.x=1.1;
  eyes(K,root,0,1.22,1.05,.14,.9);
 }else if(species==="rhino"){
  const hideM=hide("#8a8680"),horn=hide("#d8d0c0");
  pose.body=K.sph("r-body",0,.95,0,1.15,.9,1.7,hideM,root);
  pose.head=K.sph("r-head",0,1.05,1.15,.7,.6,.7,hideM,root);
  const spike=K.cyl("r-horn",0,1.35,1.55,.7,.16,horn,root,.02);spike.rotation.x=.7;
  K.cyl("r-horn2",0,1.15,1.7,.32,.1,horn,root,.02).rotation.x=.9;
  K.sph("r-ear-l",-.28,1.4,1,.12,.2,.08,hideM,root);K.sph("r-ear-r",.28,1.4,1,.12,.2,.08,hideM,root);
  for(const [x,z] of [[-.38,-.5],[.38,-.5],[-.38,.5],[.38,.5]])K.cyl("r-leg",x,.38,z,.7,.22,hideM,root);
  eyes(K,root,0,1.18,1.4,.18,.9);
 }else{
  const scale=hide("#3f6a32"),band=hide("#d6c15a");
  pose.body=K.sph("s-coil",0,.22,0,.7,.22,.7,scale,root);
  pose.head=K.sph("s-head",0,.55,.28,.22,.18,.28,scale,root);
  K.sph("s-band",0,.28,.2,.55,.08,.2,band,root);
  eyes(K,root,0,.6,.4,.07,.7);
 }

 root.metadata={species,pose};
 root.getChildMeshes().forEach(mesh=>{mesh.metadata={species};mesh.isPickable=true;});
 return lifeApi(root,pose,species);
}

function lifeApi(root,pose,species){
 return {
  root,pose,
  setLife(phase,time,lookYaw=0){
   const appear=Math.min(1,phase/.12);
   const vanish=phase>.9?(1-phase)/.1:1;
   const vis=Math.max(0,Math.min(appear,vanish));
   const base=species==="monkey"||species==="snake"||species==="toucan"?1.55:species==="flamingo"||species==="hyena"?1.35:1.2;
   root.scaling.setAll((.35+.65*vis)*base);
   root.position.y=(species==="hippo"||species==="crocodile"?-.35:0)+ (1-appear)*.4;
   if(pose.head&&species==="toucan")pose.head.rotation.y=phase>.52&&phase<.82?lookYaw:Math.sin(time*1.4)*.15;
   if(pose.head&&species==="snake")pose.head.position.y=.4+Math.sin(Math.min(1,phase*1.4)*Math.PI)*.22;
   if(pose.body)pose.body.rotation.y=Math.sin(time*1.6)*.04;
   root.setEnabled(vis>.04);
  }
 };
}

export function smokePuff(scene,position){
 const B=globalThis.BABYLON;
 const mat=new B.StandardMaterial("smoke-"+Math.random(),scene);
 mat.diffuseColor=new B.Color3(.86,.86,.82);mat.emissiveColor=new B.Color3(.35,.35,.32);mat.alpha=.55;mat.disableLighting=true;
 const bits=[];
 for(let i=0;i<7;i++){
  const puff=B.MeshBuilder.CreateSphere("puff",{diameter:.4,segments:8},scene);
  puff.material=mat;puff.isPickable=false;
  puff.position.copyFrom(position);
  puff.position.x+=(Math.random()-.5)*.6;puff.position.z+=(Math.random()-.5)*.6;
  bits.push(puff);
 }
 let age=0;
 return {
  update(dt){
   age+=dt;
   bits.forEach((puff,i)=>{puff.scaling.setAll(1+age*2.4+i*.08);puff.position.y+=dt*(.4+i*.05);});
   mat.alpha=Math.max(0,.55-age*.7);
   return age< .85;
  },
  dispose(){bits.forEach(p=>p.dispose());mat.dispose();}
 };
}
