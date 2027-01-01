// Source retained; one explicit flag governs scene ownership and perimeter access.
import {villageGate} from './layout.js?v=1';
import {buildHoarding,hoardingLayout} from '../bespoke/frontierland/hoarding.js?v=arrival-hotel-0051';
export const disneyVillageOpen=false;
export const villageClosurePlacement=Object.freeze({x:villageGate.x,z:villageGate.z,scale:.58,heightScale:.8,yaw:-Math.PI/2});
export function buildVillageClosure(scene,shadows,{compact=false}={}){
 const B=BABYLON,p=villageClosurePlacement,h=hoardingLayout;
 const root=new B.TransformNode('disney-village-closed-entrance',scene);
 const wall=buildHoarding(B,scene,root,{compact,shadows,variant:'disney-village'});
 // Front plane faces west towards the Esplanade. The ends overlap its fixed fence.
 root.position.set(p.x+h.frontZ*p.scale,0,p.z);
 root.rotation.y=p.yaw;root.scaling.set(p.scale,p.heightScale,p.scale);
 root.metadata={closed:true,temporary:true,wall:wall.metadata};
 return root;
}
