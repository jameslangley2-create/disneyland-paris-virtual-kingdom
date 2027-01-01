// Original mine-cart racer, not a repurposed PS1 vehicle model. The live
// park's articulated guest rig sits in the seat and holds the steering wheel.
import {createExplorer} from '../../avatar.js?v=race-avatar49';
export const cartColours=['#385d79','#9d4738','#527158','#ad8042','#815b7e','#717e8e','#b3673e','#547675'];
export {defaultLook} from './avatar-bridge.mjs';
import {defaultLook,appearanceForRace} from './avatar-bridge.mjs';
export function buildMineCart(scene,index,appearance,studio,compact=false,cast=false){
 const B=BABYLON,root=new B.TransformNode('bespoke mine cart '+index,scene),V=B.Vector3,created=[];
 const mat=(n,hex,shine=.08,emissive=0)=>{const m=new B.StandardMaterial('cart-'+index+'-'+n,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(shine,shine,shine);m.specularPower=46;if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);created.push(m);return m;};
 const paint=mat('enamel',cartColours[index%cartColours.length],.42),wood=mat('oak','#91623d',.12),woodDark=mat('grained-oak','#624128',.10),iron=mat('cast-iron','#2c3133',.30),steel=mat('wheel-rim','#666970',.40),brass=mat('aged-brass','#c8a266',.37),seat=mat('leather-seat','#5b3428',.10),cream=mat('nameplate','#efe0b3',.1),lamp=mat('warm-lamp','#ffe7aa',.12,.68);
 const staticMeshes=[];
 const attach=(m,k,x=0,y=0,z=0,parent=root,dynamic=false)=>{m.material=k;m.parent=parent;m.position.set(x,y,z);m.isPickable=false;if(!dynamic)staticMeshes.push(m);return m;};
 const box=(n,k,x,y,z,w,h,d)=>attach(B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),k,x,y,z);
 const cyl=(n,k,x,y,z,r,h,axis='y',parent=root,dynamic=false,top=1)=>{const m=attach(B.MeshBuilder.CreateCylinder(n,{diameterTop:r*2*top,diameterBottom:r*2,height:h,tessellation:compact?10:16},scene),k,x,y,z,parent,dynamic);if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;return m;};
 const torus=(n,k,x,y,z,r,t,axis='x',parent=root,dynamic=false)=>{const m=attach(B.MeshBuilder.CreateTorus(n,{diameter:r*2,thickness:t,tessellation:compact?12:20},scene),k,x,y,z,parent,dynamic);if(axis==='x')m.rotation.z=Math.PI/2;else if(axis==='z')m.rotation.x=Math.PI/2;return m;};
 const sphere=(n,k,x,y,z,w,h,d)=>{const m=attach(B.MeshBuilder.CreateSphere(n,{diameter:1,segments:compact?6:10},scene),k,x,y,z);m.scaling.set(w,h,d);return m;};
 function wedge(n,k,y0,y1,x0,x1,z0,z1){const p=[-x0,y0,-z0,x0,y0,-z0,x0,y0,z0,-x0,y0,z0,-x1,y1,-z1,x1,y1,-z1,x1,y1,z1,-x1,y1,z1],idx=[0,3,2,0,2,1,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7],normal=[];B.VertexData.ComputeNormals(p,idx,normal);const m=new B.Mesh(n,scene),v=new B.VertexData();Object.assign(v,{positions:p,indices:idx,normals:normal,uvs:[0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1]});v.applyToMesh(m);return attach(m,k);}
 wedge('tapered black iron underframe',iron,.28,.50,.70,.83,1.13,1.38);
 wedge('tapered painted cart bed',paint,.50,.70,.73,.86,1.25,1.40);
 box('oak footwell',woodDark,0,.64,0,1.57,.12,2.42);
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){const y=.79+j*.145;const m=box('individual oak body slat',j%2?woodDark:wood,side*(.77+j*.035),y,-.08,.14,.137,2.28);m.rotation.z=side*-.11;}
  box('enamel top lip',paint,side*.89,1.12,-.07,.17,.12,2.40);
  box('lower iron trim',iron,side*.80,.59,-.07,.16,.12,2.46);
  for(const z of [-1.15,-.10,1.04]){const m=box('riveted iron strap',iron,side*.88,.87,z,.08,.50,.13);m.rotation.z=side*-.1;for(const y of [.70,.98])sphere('domed brass rivet',brass,side*.932,y,z,.083,.083,.083);}
  for(const z of [-.82,.82])cyl('axle end',iron,side*.76,.35,z,.15,.17,'x');
 }
 // Rounded timber and brass rear framing is prominently visible in chase
 // view. The number board sits on a plank rather than the plain rectangle.
 box('rear wooden wall',wood,0,.95,-1.18,1.7,.46,.16);for(const y of [.81,.96,1.09])box('rear individual oak edge',woodDark,0,y,-1.266,1.60,.027,.035);
 box('enamel rear rim',paint,0,1.18,-1.18,1.80,.15,.17);
 box('rear brass strip',brass,0,1.22,-1.28,1.69,.045,.043);
 box('rear aged iron bumper',iron,0,.53,-1.39,1.70,.15,.12);
 for(const side of [-1,1]){
  const b=box('rear rounded iron corner shoe',iron,side*.78,.78,-1.28,.14,.52,.11);b.rotation.z=side*-.09;
  for(const h of [.63,.80,1.02])sphere('rear brass rivet',brass,side*.78,h,-1.35,.082,.082,.064);
  box('painted rear corner guard',paint,side*.83,1.065,-1.28,.14,.16,.14);
 }
 box('brass race plate frame',brass,0,.94,-1.278,.64,.40,.050);
 
 box('rear race number plaque',cream,0,.94,-1.316,.53,.32,.052);
 for(const side of [-1,1])sphere('back safety reflector',lamp,side*.61,.88,-1.29,.12,.12,.05);
 box('upholstered seat cushion',seat,0,.78,-.46,1.43,.18,.70);box('upholstered seat back',seat,0,1.11,-.87,1.44,.65,.16);
 box('front dashboard',paint,0,1.00,.86,1.57,.22,.22);
 // Distinct mining locomotive-shaped nose, cowcatcher and smokestack.
 cyl('mini boiler',paint,0,.80,1.10,.39,.67,'z');cyl('boiler iron end cap',iron,0,.80,1.47,.40,.12,'z');torus('brass Boiler trim',brass,0,.80,1.54,.28,.055,'z');
 sphere('large amber headlamp',lamp,0,.83,1.59,.39,.39,.15);
 cyl('smokestack shaft',iron,0,1.17,1.09,.13,.31,'y');cyl('flared stack top',iron,0,1.36,1.09,.18,.13,'y',root,false,1.25);
 box('front heavy iron bumper',iron,0,.43,1.44,1.70,.15,.2);
 for(let j=-4;j<=4;j++){const m=box('cowcatcher iron slat',brass,j*.16,.37,1.57,.08,.23,.22);m.rotation.x=-.40;}
 const wheels=[];
 for(const side of [-1,1])for(const z of [-.94,.94]){
  const wroot=new B.TransformNode('wheel spin',scene);wroot.parent=root;wroot.position.set(side*.87,.38,z);
  cyl('cast iron wheel',iron,0,0,0,.39,.19,'x',wroot,true);
  cyl('steel wheel outer face',steel,side*.108,0,0,.32,.055,'x',wroot,true);
  torus('wheel rim',brass,side*.15,0,0,.32,.052,'x',wroot,true);
  cyl('axle brass hub',brass,side*.18,0,0,.105,.12,'x',wroot,true);
  for(let j=0;j<6;j++){const a=j*Math.PI/3;const m=attach(B.MeshBuilder.CreateBox('cast spoke',{width:.06,height:.25,depth:.06},scene),iron,side*.151,Math.cos(a)*.14,Math.sin(a)*.14,wroot,true);m.rotation.x=a;}
  wheels.push(wroot);
 }
 const steering=new B.TransformNode('steering column',scene);steering.parent=root;steering.position.set(0,1.16,.51);steering.rotation.x=-.35;
 cyl('steering stem',iron,0,-.14,0,.043,.40,'y',steering,true);torus('steering wheel',woodDark,0,.07,0,.26,.056,'y',steering,true);cyl('hub',brass,0,.07,0,.08,.06,'y',steering,true);
 for(let j=0;j<3;j++){const a=j*TAU/3;const m=attach(B.MeshBuilder.CreateBox('steering spoke',{width:.035,height:.03,depth:.25},scene),iron,Math.sin(a)*.114,.07,Math.cos(a)*.114,steering,true);m.rotation.y=a;}
 // Number is rendered on a separate decal, not part of existing park IDs.
 try{const t=new B.DynamicTexture('race number '+index,{width:96,height:64},scene,true),c=t.getContext();c.fillStyle='#efe0b3';c.fillRect(0,0,96,64);c.fillStyle='#4b3323';c.font='bold 48px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(String(index+1),48,36);t.update();const m=mat('number','#ffffff',.02,.12);m.diffuseTexture=t;m.backFaceCulling=false;const decal=attach(B.MeshBuilder.CreatePlane('number plate',{width:.49,height:.30},scene),m,0,.94,-1.349);decal.rotation.y=0;}
 catch{}
 // Merge the fixed cart geometry down to shared material batches before
 // creating the actual avatar; animated wheels/steering remain independent.
 const byMat=new Map();for(const mesh of staticMeshes){const key=mesh.material.name+'|'+mesh.getVerticesDataKinds().sort().join(',');if(!byMat.has(key))byMat.set(key,[]);byMat.get(key).push(mesh);}
 for(const meshes of byMat.values()){const material=meshes[0].material;if(meshes.length>1){const merged=B.Mesh.MergeMeshes(meshes,true,true,undefined,false,true);if(merged){merged.material=material;merged.parent=root;merged.isPickable=false;}}}
 // Soft contact patch belongs to the vehicle, not a runtime shadow map.
 try{const tex=new B.DynamicTexture('cart contact shadow '+index,{width:64,height:64},scene,false),c=tex.getContext(),g=c.createRadialGradient(32,32,5,32,32,31);g.addColorStop(0,'rgba(29,19,12,.66)');g.addColorStop(.6,'rgba(29,19,12,.39)');g.addColorStop(1,'rgba(31,22,16,0)');c.fillStyle=g;c.fillRect(0,0,64,64);tex.hasAlpha=true;tex.update();const shadow=mat('contact-shadow','#ffffff',0);shadow.diffuseTexture=tex;shadow.useAlphaFromDiffuseTexture=true;shadow.disableLighting=true;shadow.zOffset=-1;const q=attach(B.MeshBuilder.CreateGround('cart contact patch',{width:2.55,height:3.45},scene),shadow,0,-.055,0,root,true);q.alphaIndex=1;}catch{}
 const avatar=new B.TransformNode('seated individual VK racer',scene);avatar.parent=root;avatar.position.set(0,0,-.46);const scale=.72;avatar.scaling.setAll(scale);
 const look=appearanceForRace(appearance);let rig=null;
 if(cast){
  // Cast-only lightweight stylised drivers. Human entrants always use the
  // full current VK rig, preserving their individual avatar and clothing.
  const skin=mat('cast-skin',look.skin,.08),hair=mat('cast-hair',look.hair,.04),jacket=mat('cast-jacket',look.outfit,.08),linen=mat('cast-shirt','#e9debf',.06),dark=mat('cast-boots','#3a342e',.08),eye=mat('cast-eye','#282321',.1);
  const bust=(n,k,x,y,z,w,h,d)=>{const m=attach(B.MeshBuilder.CreateSphere(n,{diameter:1,segments:9},scene),k,x,y,z,avatar,true);m.scaling.set(w,h,d);return m;};
  bust('cast torso',jacket,0,1.66,.03,.84,1.03,.47);bust('cast head',skin,0,2.35,.06,.65,.77,.57);bust('cast hair cap',hair,0,2.61,-.055,.67,.40,.61);
  for(const side of [-1,1]){bust('cast ear',skin,side*.31,2.37,.045,.15,.20,.13);bust('cast eye',eye,side*.145,2.42,.32,.07,.075,.038);bust('cast sleeve',linen,side*.44,1.73,.14,.27,.55,.28);bust('cast arm',skin,side*.39,1.61,.48,.22,.25,.62);}
  bust('cast nose',skin,0,2.31,.37,.16,.17,.18);bust('cast lap',dark,0,1.19,.23,.70,.42,.7);
  rig={updatePose(){},syncPoseJoints(){}};
 }else{try{rig=createExplorer(scene,avatar,look,compact,studio,{lanyard:look.lanyardVisible===true});}catch(error){for(const n of avatar.getChildren())n.dispose(false,true);console.warn('Private cart fallback avatar',error);rig=createExplorer(scene,avatar,look,true,null,{lanyard:look.lanyardVisible===true});}}
 const seatHeight=.91/scale;let poseTimer=1,spin=0;
 const update=(t,speed,steer,dt)=>{
  root.position.set(t.x,t.y+.11,t.z);root.rotation.set(t.pitch,t.yaw,t.bank+.035*steer);
  spin+=speed*dt/.39;for(const w of wheels)w.rotation.x=spin;
  steering.rotation.y=steer*.45;poseTimer+=dt;
  if(poseTimer>.07){rig.updatePose(Math.min(poseTimer,.15),0,false,false,steer*.4,seatHeight);for(let i=0;i<2;i++){const side=i?1:-1;rig.armPivots?.[i]?.rotation.set(-.94+side*steer*.12,side*.035,side*-.15);if(rig.elbowPivots?.[i])rig.elbowPivots[i].rotation.x=-.49-side*.08*steer;}rig.syncPoseJoints?.();poseTimer=0;}
 };
 update({x:0,y:0,z:0,pitch:0,yaw:0,bank:0},0,0,.08);
 // Cache mesh visibilities after approved wardrobe creation. The local
 // camera can fade only a nearby rear occluder, never the actual simulation.
 const fadeParts=root.getChildMeshes().map(m=>[m,m.visibility]);let fade=1;
 function setCameraFade(a){a=Math.max(.09,Math.min(1,a));if(Math.abs(a-fade)<.018)return;fade=a;for(const [m,base] of fadeParts)if(!m.isDisposed())m.visibility=base*a;}
 return {root,rig,avatar,update,setCameraFade,get cameraFade(){return fade;},dispose(){root.dispose(false,true);for(const m of created)m.dispose();}};
}
const TAU=Math.PI*2;
