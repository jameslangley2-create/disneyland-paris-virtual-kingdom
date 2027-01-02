// Scenic-only closures; the actual Village route stays disabled.
import {eastAdventureWorldGate,westDisneyVillageGate} from './teaser-layout.js?v=1';
import {buildHoarding,hoardingLayout} from '../bespoke/frontierland/hoarding.js?v=teasers1';
export const disneyVillageOpen=false;
export const villageClosurePlacement=Object.freeze({...westDisneyVillageGate,scale:.58,heightScale:.8,yaw:Math.PI/2});
export const adventureWorldClosurePlacement=Object.freeze({...eastAdventureWorldGate,scale:.58,heightScale:.8,yaw:-Math.PI/2});
function closure(scene,shadows,p,name,variant,compact){
 const B=BABYLON,h=hoardingLayout,root=new B.TransformNode(name,scene);
 try {
  const wall=buildHoarding(B,scene,root,{compact,shadows,variant});
  root.position.set(p.x-Math.sin(p.yaw)*h.frontZ*p.scale,0,p.z);
  root.rotation.y=p.yaw;root.scaling.set(p.scale,p.heightScale,p.scale);
  root.metadata={closed:true,temporary:true,sceneryOnly:true,variant,wall:wall.metadata};
  return root;
 }catch(error){root.dispose(false,true);throw error;}
}
export function buildVillageClosure(scene,shadows,{compact=false}={}){
 return closure(scene,shadows,villageClosurePlacement,'disney-village-closed-entrance','disney-village',compact);
}
export function buildAdventureWorldClosure(scene,shadows,{compact=false}={}){
 return closure(scene,shadows,adventureWorldClosurePlacement,'disney-adventure-world-closed-entrance','adventure-world',compact);
}
