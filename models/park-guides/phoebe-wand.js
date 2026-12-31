// Hand-held, low-poly Minnie-inspired souvenir wand for Phoebe only.
// The shaft is aligned through the existing articulated grip, not floated
// beside the avatar. No shared avatar or other cast pose is modified.
export function createPhoebeWand(scene,parts){
 const B=BABYLON,M=B.MeshBuilder,T=B.TransformNode;
 if(!parts?.grips?.[1]||!parts.armPivots?.[1])return {meshes:[],update(){}};
 const grip=parts.grips[1],root=new T("phoebe-minnie-wand-grip",scene);
 root.parent=grip;root.position.set(-.030,-.068,-.027);root.rotation.x=Math.PI/2;
 const materials=new Map(),meshes=[];
 function material(name,hex,shine=.09){const m=new B.StandardMaterial("phoebe-wand-"+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(shine,shine,shine);m.specularPower=45;return m;}
 const black=material("black-enamel","#181823",.22),pink=material("rose-handle","#ee8ab8",.25),bow=material("pink-bow","#f39fc6",.15),white=material("polka-dots","#fff5f4",.08),rose=material("moulded-trim","#d96eaa",.19);
 function add(mesh,x,y,z,mat){mesh.position.set(x,y,z);mesh.material=mat;const bucket=materials.get(mat)||[];bucket.push(mesh);materials.set(mat,bucket);return mesh;}
 function ball(name,x,y,z,sx,sy,sz,mat){const m=M.CreateSphere("phoebe-wand-"+name,{diameter:1,segments:name==="dot"?5:10},scene);m.scaling.set(sx,sy,sz);return add(m,x,y,z,mat);}
 function shaft(name,y,h,b,t,mat){return add(M.CreateCylinder("phoebe-wand-"+name,{height:h,diameterBottom:b,diameterTop:t,tessellation:16},scene),0,y,0,mat);}
 // A moulded, gently flared pink shaft and ridged ends matching the
 // souvenir photos; the central shaft passes inside her curled fingers.
 shaft("handle",.127,.51,.083,.062,pink);shaft("foot",-.135,.041,.102,.095,rose);
 shaft("foot-highlight",-.112,.016,.108,.108,pink);shaft("top-collar",.376,.051,.07,.101,rose);
 shaft("top-highlight",.393,.014,.112,.112,pink);
 ball("attachment",0,.419,0,.077,.077,.063,black);
 // Thin, rounded black silhouette with circular ears. Both sides of the
 // satin bow are decorated so the prop reads from either camera angle.
 ball("face-disc",0,.573,0,.326,.312,.060,black);
 ball("ear-left",-.159,.718,0,.190,.190,.057,black);ball("ear-right",.159,.718,0,.190,.190,.057,black);
 for(const side of [-1,1]){
  const wing=ball("bow-loop",side*.073,.736,0,.125,.151,.068,bow);wing.rotation.z=side*.29;
  for(const face of [-1,1])for(const [dx,dy,r] of [[-.022,.042,.019],[.026,.028,.020],[-.034,-.007,.016],[.012,-.024,.018],[.032,-.048,.016]]){
   // Tiny rounded dots on each bow's face, offset just beyond its relief.
   ball("dot",side*.073+side*dx,.736+dy,face*.036,r,r,.008,white);
  }
 }
 ball("bow-knot",0,.734,0,.057,.073,.081,rose);
 for(const [mat,bucket] of materials){
   const mesh=B.Mesh.MergeMeshes(bucket,true,true);
   if(mesh){mesh.name="phoebe-minnie-wand-"+mat.name;mesh.parent=root;mesh.material=mat;mesh.isPickable=false;meshes.push(mesh);}
 }
 parts.meshes.push(...meshes);
 // Use this NPC's own authored facial morph, when the portrait rig is
 // available. The procedural compatibility face already has a sculpted smile.
 const faceMesh=parts.meshes.find(m=>m.name==="avatar-head"&&m.morphTargetManager);
 const faceTargets=faceMesh?.morphTargetManager;
 const smile=faceTargets&&Array.from({length:faceTargets.numTargets},(_,i)=>faceTargets.getTarget(i)).find(t=>t.name==="smile");
 let armed=true,age=3,triggered=0;
 function update(dt=0,distance=Infinity,reducedMotion=false){
  const step=Math.max(0,Math.min(.05,Number(dt)||0));
  if(distance>11)armed=true;
  if(distance<=8.5&&armed){armed=false;age=reducedMotion?3:0;triggered++;if(!reducedMotion)parts.wave?.();}
  if(reducedMotion)age=3;else age=Math.min(3,age+step);
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  // Raise to temple height, hold two lively wrist-led sweeps, then return
  // smoothly to the counter's idle pose. The arm stays outside the enlarged
  // child head and the sculpted pigtails, with the wand raised above her bows.
  const lift=smooth(age/.38)*smooth((2.25-age)/.43);
  const flickPhase=Math.max(0,Math.min(1,(age-.40)/1.34));
  const flickEnvelope=smooth(flickPhase/.10)*smooth((1-flickPhase)/.12);
  const wobble=Math.sin(flickPhase*Math.PI*4)*flickEnvelope*lift;
  const arm=parts.armPivots[1],elbow=parts.elbowPivots[1],wrist=parts.wrists[1];
  arm.rotation.set(-.12-1.83*lift,-.075+.23*lift,.18+.51*lift+.025*wobble);
  elbow.rotation.x=-1.23+.19*lift;
  wrist.rotation.set(-.23+1.43*lift+.17*wobble,-.14+.04*lift+.09*wobble,.035-.14*wobble);
  grip.rotation.z=.08;
  // The standard pose updates the shared expression first; boost only
  // Phoebe's existing smile morph while she is greeting.
  if(smile&&lift>0)smile.influence=Math.max(smile.influence,.96*lift);
  parts.syncPoseJoints?.();
 }
 update(0,Infinity,true);
 return {root,meshes,update,get waveCount(){return triggered;},get waving(){return age<2.25;}};
}
