import {applyFireworksMagicPose} from "../models/magic/fireworks-magic.js?v=magic1";
// Only cosmetic, allowlisted fields leave the authenticated profile.
// No private identifiers, external assets, mesh URLs, or account data enter a rig.
import {createExplorer} from "../avatar.js?v=magic-authentic1";
import {clothing} from "../wardrobe.js?v=outfit-knight-0049";
import {FACE_PRESET_IDS,normalizeFacePreset} from "../models/guest/face-presets.js?v=1";
const options={
 gender:["male","female"],face:FACE_PRESET_IDS,
 skin:["#f1c7a5","#ffdbbf","#d6a27e","#ba7959","#a96f4f","#865238","#70452f","#472b24"],
 eyes:["brown","hazel","blue","green","grey"],hair:["#503a32","#241b18","#a8753e","#d8c18a","#8b929c"],
 hairStyle:["taper fade","classic","long","bun","spiky","curly","crop","bob","ponytail","side part","twin buns","curly bob","long curls","high curls","textured crop","slick back","layered waves","buzz cut","bald"],
 beard:["none","stubble","moustache","goatee","full beard","heavy stubble","short boxed beard","circle beard","van dyke","handlebar moustache"],
 build:["athletic","average","slim","muscular"],eyeShape:["almond","soft","lifted"],eyeSize:["medium","small","large"],brows:["natural","bold","arched","fine"],nose:["classic","button","broad"],earrings:["none","studs","hoops"],freckles:["none","light"]
};
const catalog=Object.values(clothing),styles=slot=>catalog.filter(c=>c[0]===slot);
function choose(value,choices,fallback=choices[0]){return typeof value==="string"&&choices.includes(value)?value:fallback;}
function garment(slot,requested,color,fallback){
 // A legacy red starter has a colour only. Newer costumes can share its
 // colour, so check the explicit style first and retain the old fallback.
 const rows=styles(slot);
 const legacy=slot==="outfitStyle"&&color===clothing.letter[4]?clothing.letter:null;
 return rows.find(c=>c[1]===requested)||legacy||rows.find(c=>c[4]&&c[4]===color)||rows.find(c=>c[1]===fallback);
}
export function normalizePeerAppearance(a={}){
 const result={};
 for(const [key,choices] of Object.entries(options))result[key]=key==="face"?normalizeFacePreset(a?.[key]):choose(a?.[key],choices);
 const top=garment("outfitStyle",a?.outfitStyle,a?.outfit,"varsity"),bottom=garment("bottoms",a?.bottoms,a?.trousers,"jeans");
 result.outfitStyle=top[1];result.outfit=top[4];result.bottoms=bottom[1];result.trousers=bottom[4];
 result.shoes=choose(a?.shoes,styles("shoes").map(c=>c[1]),result.bottoms==="shorts"?"high tops":result.bottoms==="cargo trousers"?"boots":"trainers");
 result.hat=choose(a?.hat,["none",...styles("hat").map(c=>c[1])],"none");
 result.glasses=choose(a?.glasses,["none",...styles("glasses").map(c=>c[1])],"none");
 return result;
}
// A nearby peer shares the same articulated mesh/wardrobe as the local guest.
// Farther guests use the same authored model with the existing simpler detail
// level. Never instantiate an exaggerated primitive/capsule proxy.
// Only world remotes have a fixed advertised outfit between packets. Hidden
// wardrobe geometry is redundant there: retain the complete selected rig,
// including all joints, and recreate it on an actual appearance change.
// Character previews keep the editable wardrobe path unchanged.
export function releaseInactivePeerWardrobe(parts,scene,before){
 const meshes=parts.root.getChildMeshes();
 const hidden=meshes.filter(m=>!m.isEnabled(false)&&!m.name.startsWith('collector-')&&m.getChildren().length===0);
 const removed=new Set(hidden);
 // The rig's pose code retains all pivots/bones; materials are shared with
 // visible pieces and are disposed by the normal whole-peer ownership path.
 if(parts.meshes){for(let i=parts.meshes.length-1;i>=0;i--)if(removed.has(parts.meshes[i]))parts.meshes.splice(i,1);}
 for(const mesh of hidden)mesh.dispose(false,false);
 // Only dispose resources *created by this peer* which cannot be used by
 // a retained mesh. Keep every shared scene material/texture intact and
 // leave the rig's skeletons available to the animator.
 // Never collect internal skeletal/morph textures just because they are
 // not exposed through a material sampler.
 const used=new Set();
 const add=m=>{if(!m||used.has(m))return;used.add(m);for(const sub of m.subMaterials||[])add(sub);};
 for(const mesh of scene.meshes)add(mesh.material);
 const retiredTextures=new Set();
 for(const resource of [...scene.materials]){
  if(!before.materials.has(resource)&&!used.has(resource)){
   for(const texture of resource.getActiveTextures?.()||[])retiredTextures.add(texture);
   resource.dispose(false,false);
  }
 }
 const textureRefs=new Set();
 for(const resource of [...scene.materials,...(scene.multiMaterials||[])])
  for(const texture of resource.getActiveTextures?.()||[])textureRefs.add(texture);
 for(const texture of [...scene.textures])
  if(!before.textures.has(texture)&&!textureRefs.has(texture)&&
   (retiredTextures.has(texture)||/^guest-skin-(plain|freckles)$/.test(texture.name)))texture.dispose();
 return hidden.length;
}
export function createPeerAvatar(scene,appearance,onPick,{studio=null,highDetail=true,groundAt=()=>0,favoritePins=[],fixedAppearance=false}={}){
 const B=BABYLON,root=new B.TransformNode("online-guest-detailed",scene);
 root.metadata={remoteAvatar:true,highDetail,fixedAppearance};
 let look=normalizePeerAppearance(appearance),parts=null,owned=null,action=null,disposed=false,previous=null;
 const groups=["materials","textures","skeletons","lights"];
 function clear(){
  parts?.disposeLanyardPins?.();parts?.disposeRigged?.();if(parts?.root)parts.root.dispose(false,false);parts=null;
  action?.dispose();action=null;
  if(owned){for(const name of ["lights","skeletons","materials","textures"])for(const resource of owned[name])try{resource.dispose(false,false);}catch{}owned=null;}
 }
 function build(){
  const before=Object.fromEntries(groups.map(k=>[k,new Set(scene[k])]));
  try{
   parts=createExplorer(scene,root,look,!highDetail,studio,{lanyard:true,lanyardVisible:true,favoritePins});
   if(fixedAppearance)releaseInactivePeerWardrobe(parts,scene,before);
   owned=Object.fromEntries(groups.map(k=>[k,scene[k].filter(r=>!before[k].has(r))]));
   if(onPick){action=new B.ActionManager(scene);action.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,onPick));for(const m of root.getChildMeshes()){m.isPickable=true;m.actionManager=action;}}
  }catch(e){
   for(const node of root.getChildren())node.dispose(false,false);
   owned=Object.fromEntries(groups.map(k=>[k,scene[k].filter(r=>!before[k].has(r))]));clear();throw e;
  }
 }
 try{build();}catch(e){root.dispose(false,false);throw e;}
 function applyLook(next){
  if(disposed)return;
  const normalized=normalizePeerAppearance(next);
  if(JSON.stringify(normalized)===JSON.stringify(look))return;
  const footwearChanged=look.shoes!==normalized.shoes;look=normalized;
  if(fixedAppearance||!highDetail&&footwearChanged){clear();build();}else parts.apply(look);
 }
 function step(dt,moving,waving,seatHeight=null){
  if(disposed)return;
  const p=root.position,delta=previous?Math.hypot(p.x-previous.x,p.z-previous.z):0;
  previous={x:p.x,z:p.z};
  const speed=moving?Math.min(10,Math.max(2,delta/Math.max(.016,dt))):0;
  if(waving)parts.wave();
  parts.updatePose(dt,seatHeight==null?speed:0,seatHeight==null&&speed>7.25,p.y-groundAt(p.x,p.z)>.05,0,seatHeight);
 }
 function dispose(){if(disposed)return;disposed=true;clear();root.dispose(false,false);}
 function setFavoritePins(ids){favoritePins=Array.isArray(ids)?ids.slice(0,5):[];parts?.setLanyardPins?.(favoritePins);}
 return {root,applyLook,step,magicPose:(elapsed,reduced)=>{if(!disposed&&parts)applyFireworksMagicPose(parts,elapsed,reduced);},dispose,highDetail,setFavoritePins};
}
