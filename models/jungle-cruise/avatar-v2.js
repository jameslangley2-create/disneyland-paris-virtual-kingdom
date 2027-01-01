// The safari uses the actual park explorer rig, not a pre-rendered NPC or
// bespoke generic skipper. On the isolated playtest all outfit choices are
// local only: no account reads or writes, and no wardrobe ownership changes.
import {createExplorer,prepareClassic} from "../../avatar.js?v=portrait-quality-0051";
import {clothing,kits} from "../../wardrobe.js?v=outfit-knight-0049";

const BASE=Object.freeze({gender:"male",face:"oval",skin:"#f1c7a5",hair:"#503a32",hairStyle:"classic",eyes:"hazel",beard:"none",build:"athletic",eyeShape:"almond",eyeSize:"medium",brows:"natural",nose:"classic",earrings:"none",freckles:"none",outfitStyle:"field",outfit:"#63633d",bottoms:"cargo trousers",trousers:"#ac956a",shoes:"boots",hat:"safari",glasses:"none",lanyardVisible:true});
const KEY="vk-jungle-v2-appearance";
const HAIR=["classic","long","bun","spiky","curly","crop","bob","ponytail","side part","twin buns","curly bob","long curls","high curls"];
const SKIN=["#ffdbbf","#f1c7a5","#d6a27e","#ba7959","#a96f4f","#865238","#70452f","#472b24"],SKIN_LABELS=["Porcelain","Ivory","Warm beige","Caramel","Golden tan","Chestnut","Deep brown","Espresso"];
const HAIR_COLOURS=["#241b18","#503a32","#a8753e","#d8c18a","#8b929c"],HAIR_LABELS=["Black","Brown","Auburn","Blonde","Silver"];
const FACE_LABELS={oval:"Classic",round:"Soft",angular:"Heroic",heart:"Heart",adventurer:"Adventurer",charming:"Charming"};
const label=s=>s.replace(/(^| )\w/g,c=>c.toUpperCase());
const clothFor=slot=>Object.values(clothing).filter(v=>v[0]===slot);
const uniq=items=>[...new Set(items)];
const hex=x=>typeof x==="string"&&/^#[a-fA-F0-9]{6}$/.test(x);
let studioPromise;
export async function prepareSafariAvatar(studioOverride){
 if(studioOverride!==undefined)return studioOverride;
 if(!studioPromise)studioPromise=import("../guest/stylised.js?v=portrait-quality-0051").catch(async()=>{await prepareClassic();return null;});
 return studioPromise;
}
export function appearanceSchema(studio){
 const opts=[
 {key:"gender",label:"Character",values:["male","female"]},
 {key:"face",label:"Face",values:studio?.portraitSkinColor?Object.keys(FACE_LABELS):["oval","round","angular"],labels:FACE_LABELS},
 {key:"skin",label:"Skin tone",values:SKIN,labels:SKIN_LABELS},
 {key:"hairStyle",label:"Hairstyle",values:uniq([...HAIR,...(studio?.hairChoices||[])])},
 {key:"hair",label:"Hair colour",values:HAIR_COLOURS,labels:HAIR_LABELS},
 {key:"eyes",label:"Eye colour",values:["hazel","blue","green","brown","grey"]},
 {key:"beard",label:"Facial hair",values:uniq(["none","stubble","moustache","goatee","full beard",...(studio?.beardChoices||[])])},
 ...Object.entries(studio?.options||{}).map(([key,values])=>({key,label:studio.labels?.[key]||label(key),values})),
 ...[["outfitStyle","Top"],["bottoms","Bottoms"],["shoes","Shoes"],["hat","Hat"],["glasses","Glasses"]].map(([key,title])=>{
  const items=clothFor(key),optional=key==="hat"||key==="glasses";
  return {key,label:title,values:uniq([...(optional?["none"]:[]),...items.map(v=>v[1])]),labels:Object.fromEntries([["none","None"],...items.map(v=>[v[1],v[2]])])};
 })
 ];
 return opts.map(o=>({...o,values:o.values.map((value,i)=>({value,label:Array.isArray(o.labels)?o.labels[i]:o.labels?.[value]||label(value)}))}));
}
export function sanitizeLook(raw={},studio){
 const out={...BASE,...(studio?.defaults||{})};
 // Only existing avatar appearance enums and six-digit colour values are accepted.
 // Never accept account fields, names, HTML, URLs, or arbitrary model paths.
 for(const {key,values} of appearanceSchema(studio))if(values.some(v=>v.value===raw?.[key]))out[key]=raw[key];
 for(const [key,slot] of [["outfit","outfitStyle"],["trousers","bottoms"]]){
  const equipped=clothFor(slot).find(v=>v[1]===out[slot]);
  out[key]=hex(raw?.[key])?raw[key]:equipped?.[4]||BASE[key];
 }
 out.lanyardVisible=typeof raw?.lanyardVisible==="boolean"?raw.lanyardVisible:BASE.lanyardVisible;
 return out;
}
export function safariPreset(id,studio){
 const kit=kits.find(k=>k.id===id)||kits.find(k=>k.id==="explorer"),a={...BASE};
 if(kit)for(const item of kit.items){const v=clothing[item];if(v){a[v[0]]=v[1];if(v[0]==="outfitStyle")a.outfit=v[4];if(v[0]==="bottoms")a.trousers=v[4];}}
 return sanitizeLook(a,studio);
}
export function changeLook(raw,key,value,studio){
 const next={...raw,[key]:value};
 if(key==="outfitStyle"||key==="bottoms"){
  const item=clothFor(key).find(v=>v[1]===value);
  if(item?.[4])next[key==="outfitStyle"?"outfit":"trousers"]=item[4];
 }
 return sanitizeLook(next,studio);
}
export function readSafariLook(studio,provided){
 if(provided)return sanitizeLook(provided,studio);
 try{
  const saved=localStorage.getItem(KEY);
  if(saved)return sanitizeLook(JSON.parse(saved),studio);
  // Account-backed park appearances are supplied by the embedding park
  // adapter. The static private site cannot reach those accounts.
  const sameOrigin=localStorage.getItem("vk-avatar");
  if(sameOrigin)return sanitizeLook(JSON.parse(sameOrigin),studio);
 }catch{}
 return safariPreset("explorer",studio);
}
export function writeSafariLook(look){
 try{localStorage.setItem(KEY,JSON.stringify(look));}catch{}
}
export function makeSafariAvatar(scene,actor,look,studio,makeAvatar){
 const clean=makeAvatar?{...look}:sanitizeLook(look,studio);
 // Production adapter may use the exact already-loaded park renderer.
 const rig=makeAvatar?makeAvatar(scene,actor,clean,{lanyard:true,lanyardVisible:clean.lanyardVisible}):createExplorer(scene,actor,clean,false,studio,{lanyard:true,lanyardVisible:clean.lanyardVisible});
 if(!rig?.updatePose||!rig.canSit)throw Error("The park avatar rig could not take the skipper's seat.");
 return rig;
}
