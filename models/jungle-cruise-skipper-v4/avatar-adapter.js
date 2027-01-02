// Small seat adapter so the photo safari can use today's park explorer,
// and later the concept explorer, without the safari owning avatar code.
import {createExplorer,prepareClassic} from "../../avatar.js?v=welcome0067";

export async function loadSafariLook(){
 try{
  const saved=localStorage.getItem("vk-avatar");
  if(saved)return JSON.parse(saved);
 }catch{}
 return {gender:"male",face:"oval",skin:"#f1c7a5",hair:"#503a32",hairStyle:"classic",eyes:"hazel",outfitStyle:"field",outfit:"#63633d",bottoms:"cargo trousers",trousers:"#ac956a",shoes:"boots",hat:"safari",glasses:"none"};
}

export async function prepareSafariStudio(){
 try{
  const studio=await import("../guest/stylised.js");
  return studio;
 }catch{
  await prepareClassic();
  return null;
 }
}

export function makeSafariAvatar(scene,actor,look,studio){
 // Concept explorers are still on their own branch. If that module is present
 // later, prefer it; otherwise seat the current park explorer.
 const rig=createExplorer(scene,actor,look||{},false,studio,{lanyard:true,lanyardVisible:look?.lanyardVisible!==false});
 if(!rig?.updatePose||!rig.canSit)throw Error("The park avatar could not take the skipper seat.");
 return rig;
}

export async function tryConceptAvatar(scene,actor,look){
 try{
  const concept=await import("../guest/concept/actor.js");
  if(typeof concept.attachConceptExplorer==="function")return concept.attachConceptExplorer(scene,actor,look);
 }catch{}
 return null;
}
