// A cloth-covered pin trading board with six raised, individually textured
// enamel pin faces. Arm joints support it at the lower corners and present it.
import {anniversaryPins,anniversarySaleActive} from '../pins/anniversary.js?v=1';
const lerp=(a,b,t)=>a+(b-a)*t;
export function buildAnniversaryBoard(scene,parts){
 if(!anniversarySaleActive()||!parts?.wrists?.length||!parts?.armPivots?.length)return null;
 const B=BABYLON,parent=parts.armPivots[0].parent,root=new B.TransformNode("anniversary-handheld-board",scene);root.parent=parent;
 const meshes=[];
 const material=(name,hex,shine=.05)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(shine,shine,shine);m.backFaceCulling=false;return m;};
 const fabric=material("pin-board-dark-felt","#192c40"),edge=material("pin-board-stitched-edge","#0b1727"),rim=material("pin-board-gold-fasteners","#b68a45",.25);
 const box=(name,x,y,z,w,h,d,m)=>{const p=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);p.parent=root;p.position.set(x,y,z);p.material=m;meshes.push(p);parts.meshes.push(p);return p;};
 const width=.80,height=.87;
 box("pin-board-fabric-body",0,0,0,width,height,.055,fabric);
 for(const side of [-1,1]){
  box("pin-board-long-stitched-border",side*(width/2-.013),0,.024,.026,height,.027,edge);
  box("pin-board-short-stitched-border",0,side*(height/2-.013),.024,width,.026,.027,edge);
  for(const sy of [-1,1])box("pin-board-corner-fastener",side*(width/2-.047),sy*(height/2-.047),.040,.028,.028,.015,rim);
 }
 // Pin photos are masked transparent cutouts from the guest's source JPEG.
 const ratios=[.87,.80,1.16,.99,.93,.91];
 anniversaryPins.forEach((pin,i)=>{
  const maxW=.28,maxH=.219,a=ratios[i],h=Math.min(maxH,maxW/a),w=h*a,col=i%2,row=Math.floor(i/2);
  const m=material("pin-board-"+pin.id,"#ffffff",.12);
  m.diffuseTexture=new B.Texture(new URL("../pins/"+pin.artwork.replace("./","")+"?v=1",import.meta.url).href,scene,false,true);
  m.diffuseTexture.hasAlpha=true;m.useAlphaFromDiffuseTexture=true;m.transparencyMode=B.Material.MATERIAL_ALPHATEST;
  m.emissiveTexture=m.diffuseTexture;m.emissiveColor=new B.Color3(.38,.38,.38);m.specularColor=new B.Color3(.025,.025,.025);
  const face=B.MeshBuilder.CreatePlane("pin-board-display-"+pin.id,{width:w,height:h,sideOrientation:B.Mesh.DOUBLESIDE},scene);
  face.parent=root;face.position.set((col-.5)*.39,.275-row*.275,.041);face.rotation.y=Math.PI;face.material=m;meshes.push(face);parts.meshes.push(face);
 });
 let amount=0;
 const pose=(dt=0,present=false,reduceMotion=false)=>{
  const active=anniversarySaleActive();root.setEnabled(active);
  if(!active)return;
  const to=present?1:0;amount=reduceMotion?to:lerp(amount,to,Math.min(1,Math.max(0,dt)*4.2));
  // Rest with the board at the waist; lift towards the guest on interaction.
  for(let i=0;i<2;i++){
   const side=i?1:-1;parts.armPivots[i].rotation.set(lerp(.08,-.42,amount),0,-side*.105);
   parts.elbowPivots[i].rotation.set(lerp(-.85,-1.10,amount),0,0);
   parts.wrists[i].rotation.set(lerp(-.10,.18,amount),-side*.12,side*.14);
   if(parts.grips?.[i])parts.grips[i].rotation.z=side*.14;
  }
  parts.syncPoseJoints?.();
  parent.computeWorldMatrix(true);const inv=parent.getWorldMatrix().clone().invert();
  const hands=parts.wrists.map(w=>{w.computeWorldMatrix(true);return B.Vector3.TransformCoordinates(w.getAbsolutePosition(),inv);});
  const mid=hands[0].add(hands[1]).scale(.5);
  root.position.set(mid.x,mid.y+.13,mid.z+.17);
  // Adjust to actual wrist spacing rather than leaving the prop floating.
  root.scaling.x=Math.max(.78,Math.min(1.17,Math.abs(hands[1].x-hands[0].x)/width+.07));
  root.rotation.x=lerp(.035,-.22,amount);
  root.computeWorldMatrix(true);
 };
 pose(0,false,true);
 return {root,meshes,pose,get amount(){return amount;}};
}
