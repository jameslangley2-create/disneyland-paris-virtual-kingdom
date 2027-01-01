import {makeTradeOfferBoard} from "./lanyard-editor.js?v=1";
// Game-facing profile presentation: state stays in game.js, and all actions delegate.
import { clothing } from "../wardrobe.js?v=outfit-knight-0049";
import {PIRATE_HAT_ART} from "../models/guest/pirate-treasure-hat-art.js?v=1";
import {CHAMPION_HAT_ART} from "../models/guest/fireworks-champion-hat-art.js?v=1";
import {FACE_PRESET_LABELS,normalizeFacePreset} from "../models/guest/face-presets.js?v=1";
const NS="http://www.w3.org/2000/svg";
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const button=(cls,label,action)=>{const e=make("button",cls,label);e.type="button";e.addEventListener("click",action);return e;};
const color=(value,fallback)=>typeof value==="string"&&/^#[0-9a-f]{6}$/i.test(value)?value:fallback;
const title=(s)=>typeof s==="string"?s.replace(/(^|\s)\S/g,c=>c.toUpperCase()):"";
const clean=(s)=>typeof s==="string"&&s.trim()?s.trim():"";
const PATHS={
 back:'<path d="M61 20 32 50l29 30" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
 character:'<circle cx="50" cy="29" r="16"/><path d="M17 85v-9c0-17 14-29 33-29s33 12 33 29v9Z"/>',
 lanyard:'<path d="M24 13 43 56h14l19-43M40 13l10 25 10-25" fill="none" stroke-width="9"/><rect x="29" y="53" width="42" height="35" rx="8"/><circle cx="50" cy="72" r="7" fill="#182739" stroke="none"/>',
 backpack:'<path d="M50 20C35 9 17 9 8 16v60c14-5 27-4 42 8 15-12 28-13 42-8V16c-9-7-27-7-42 4Z" fill="none" stroke-width="7" stroke-linejoin="round"/><path d="M50 20v64M19 32l12 12-12 12-10-12m52 0h21m-21 13h16" fill="none" stroke-width="6" stroke-linecap="round"/>',
 edit:'<circle cx="38" cy="27" r="15"/><path d="M10 76c0-19 12-29 28-29 10 0 18 4 23 11L38 87H10Z"/><path d="m52 80 24-37 12 9-25 36-14 3Z"/>',
 settings:'<circle cx="50" cy="50" r="14" fill="none" stroke-width="8"/><path d="M50 9v15m0 52v15M9 50h15m52 0h15M21 21l11 11m36 36 11 11M21 79l11-11m36-36 11-11" fill="none" stroke-width="10" stroke-linecap="round"/>',
 wardrobe:'<path d="M40 26c0-16 24-16 24-2 0 10-14 12-14 20L9 70q-6 9 5 9h72q11 0 5-9L50 44" fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
 coin:'<circle cx="50" cy="50" r="43" fill="#ba7924"/><circle cx="50" cy="50" r="34" fill="#ffda78" stroke-width="3"/><path d="M50 26l6 15 16 1-12 11 4 16-14-9-14 9 4-16-12-11 16-1Z" fill="#cc923d" stroke-width="2"/>'
};
function icon(name,cls="vkcp-icon"){
 const e=document.createElementNS(NS,"svg");e.setAttribute("viewBox","0 0 100 100");e.setAttribute("class",cls);e.setAttribute("aria-hidden","true");e.setAttribute("fill","currentColor");e.setAttribute("stroke","currentColor");e.innerHTML=PATHS[name]||"";return e;
}
function slotName(avatar,slot){
 if(slot==="shoes"&&avatar.outfitStyle==="fantasy sorcerer tunic")return "Golden costume shoes (robe)";
 const key=avatar[slot];
 if(!key||key==="none")return "Not equipped";
 const known=Object.values(clothing).find(c=>c[0]===slot&&c[1]===key);
 return known?.[2]||title(key);
}
// Original vector illustrations, driven by known wardrobe mesh styles and safe RGB values.
function thumb(slot,a,empty){
 const wardrobeSlot={head:"hat",top:"outfitStyle",bottom:"bottoms",shoes:"shoes"}[slot];
 const specific=wardrobeSlot&&Object.entries(clothing).find(([_,c])=>c[0]===wardrobeSlot&&c[1]===a[wardrobeSlot])?.[0];
 if(specific&&(specific.startsWith("motors-")||specific.startsWith("sir-mickeys-")||specific==="sorcerer-fleece")){
  const img=document.createElement("img");img.className="vkcp-thumb";img.src=specific==="sorcerer-fleece"?"models/guest/sorcerer-fleece/merch-front.webp":specific.startsWith("sir-mickeys-")?"models/guest/sir-mickeys/"+specific+".webp?v=sorcerer2":"models/guest/motors/"+specific+".webp";img.alt=clothing[specific][2];img.style.objectFit="contain";return img;
 }

 const svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 110 100");svg.setAttribute("class","vkcp-thumb");svg.setAttribute("aria-hidden","true");
 const shirt=color(a.outfit,"#21395c"), pants=color(a.trousers,"#486987"), skin=color(a.skin,"#e8bb90"), hair=color(a.hair,"#503a32");
 let p="", hat=a.hat, top=a.outfitStyle, bottom=a.bottoms, shoe=a.shoes;
 if(slot==="head"){
   if(hat?.includes("ears")){const c=hat==="stitch ears"?"#4c81b8":"#262b35";p=`<path d="M26 86C10 52 30 32 55 32s45 20 29 54" fill="none" stroke="${c}" stroke-width="10"/><ellipse cx="26" cy="33" rx="24" ry="23" fill="${c}"/><ellipse cx="84" cy="33" rx="24" ry="23" fill="${c}"/>`+(hat==="rose ears"?'<circle cx="55" cy="32" r="13" fill="#bf4354"/>':"");}
   else if(hat==="fireworks champion hat")p=CHAMPION_HAT_ART;
   else if(hat==="pirate tricorn")p=PIRATE_HAT_ART;
   else if(hat==="safari")p='<ellipse cx="55" cy="66" rx="48" ry="15" fill="#977d49"/><path d="M25 65 32 28q23-20 46 0l9 37" fill="#c0a777"/><path d="M25 59q30 13 62 0" fill="none" stroke="#65553c" stroke-width="8"/>';
   else{const c=hat==="red cap"?"#b02132":hat==="green cap"?"#3b7751":hat==="backwards cap"?"#527295":"#21395c";p=`<path d="M14 67q-3-47 43-48 27 0 37 44l-1 11-43 1Z" fill="${c}"/><path d="M16 64q28-6 53 13-20 9-53 7L4 77Z" fill="${c}" stroke="#f4d6a4" stroke-opacity=".5"/><path d="M56 20Q34 28 37 66" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>`;}
 } else if(slot==="top"){
 const jacket=["varsity","field","adventurer","royal","classic","hoodie"].includes(top);
 p=`<path d="M38 14 15 25 4 55l22 9 6-15v44h46V49l6 15 22-9-11-30-23-11Q55 29 38 14Z" fill="${shirt}" stroke="#d3dce8" stroke-opacity=".4"/><path d="M38 14q17 19 34 0" fill="none" stroke="#e9dfd0" stroke-width="5"/><path d="M32 88q24 4 46 0" stroke="#fff" stroke-opacity=".2" fill="none" stroke-width="3"/>`;
 if(jacket)p+='<path d="M55 28v64M37 68 49 61m12 0 12 7" stroke="#e1cda6" stroke-width="2.5" fill="none"/>';
 if(top==="letter")p+='<text x="55" y="69" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="35" fill="#ffeed9">D</text>';
 if(top==="breton")p+='<path d="M32 45h46M32 56h46M32 67h46M32 78h46" stroke="#f1e5cd" stroke-width="5" opacity=".8"/>';
 } else if(slot==="bottom"){
 const short=bottom==="shorts",skirt=bottom==="skirt",hem=short?65:93;
 p=skirt?`<path d="M32 14h46l21 75H11Z" fill="${pants}"/><path d="M32 14h46v7H32Z" fill="#292738"/><path d="M41 22 34 88M64 22l7 66" stroke="#eee" stroke-opacity=".2"/>`:`<path d="M24 11h62l7 ${hem-11}H61l-6-47-6 47H17Z" fill="${pants}" stroke="#c4cbd6" stroke-opacity=".5"/><path d="M24 19h62M55 20v15M26 26q13 0 13-7M84 26q-13 0-13-7" stroke="#eee" stroke-opacity=".4" fill="none" stroke-width="2"/>`;
 if(bottom==="cargo trousers")p+='<rect x="21" y="42" width="16" height="18" rx="2" fill="#77704b"/><rect x="73" y="42" width="16" height="18" rx="2" fill="#77704b"/>';
 }else if(slot==="shoes"){
 const c=a.outfitStyle==="fantasy sorcerer tunic"?"#e6ac39":shoe==="high tops"?"#b42d40":shoe==="boots"?"#866645":"#e6e3db",h=shoe==="trainers"?48:20;
 p=`<path d="M37 ${h}h37L83 58 101 68v15H9V71l16-12Z" fill="${c}" stroke="#f9d9ab" stroke-opacity=".5"/><path d="M9 74q52 9 92 0v11H9Z" fill="#eae5d9"/><path d="M40 35h30m-34 9h37m-40 9h43" stroke="#f5eedb" stroke-width="3" opacity="${shoe==="trainers"?.35:1}"/><path d="M10 86h90" stroke="#999188" stroke-width="3"/>`;
 }else if(slot==="face"){
 p=`<path d="M37 70v25h36V70" fill="${skin}"/><ellipse cx="55" cy="48" rx="31" ry="40" fill="${skin}"/><ellipse cx="22" cy="51" rx="6" ry="9" fill="${skin}"/><ellipse cx="88" cy="51" rx="6" ry="9" fill="${skin}"/>`;
 if(a.hairStyle!=="bald"&&a.hairStyle!=="none")p+=`<path d="M24 42Q14 3 55 4 97 4 87 43L77 30Q44 33 36 19L30 42Z" fill="${hair}"/>`;
 p+='<path d="M35 43q6-5 13 0m14 0q7-5 13 0" stroke="#47382e" stroke-width="2.5" fill="none"/><ellipse cx="42" cy="48" rx="3" ry="4" fill="#332e28"/><ellipse cx="68" cy="48" rx="3" ry="4" fill="#332e28"/><path d="M55 50l-4 11 6 1m-12 6q10 8 20 0" stroke="#9d6651" fill="none" stroke-width="2.5" stroke-linecap="round"/>';
 if(a.beard&&a.beard!=="none")p+=`<path d="M28 60q8 28 27 27t27-27l-12 13q-15 13-30 0Z" fill="${hair}" opacity=".88"/>`;
 }else if(slot==="accessories"){
 p='<path d="M9 43q15-9 39 0l-4 5m22-5q24-9 35 0" stroke="#b6c9df" stroke-width="5" fill="none"/><path d="M46 48q9-8 18 0" stroke="#b6c9df" stroke-width="5" fill="none"/>';
 const rect=a.glasses==="square"?'rx="6"':'rx="17"';p+=`<rect x="12" y="39" width="34" height="30" ${rect} fill="#8aa2b9" fill-opacity="${a.glasses==="sunglasses"?.75:.15}" stroke="#b6c9df" stroke-width="4"/><rect x="64" y="39" width="34" height="30" ${rect} fill="#8aa2b9" fill-opacity=".3" stroke="#b6c9df" stroke-width="4"/>`;
 }else if(slot==="lanyard"){
 p='<path d="M27 8 55 67 83 8" stroke="#b7344a" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M27 8 55 67 83 8" stroke="#f0d5a4" stroke-width="2" stroke-dasharray="3 9" fill="none"/><rect x="38" y="63" width="34" height="30" rx="5" fill="#7c8997" stroke="#e7dda9" stroke-width="2"/><path d="m55 69 4 7 8 1-6 6 1 7-7-4-7 4 1-7-6-6 8-1Z" fill="#26354a"/>';
 }
 // Static markup uses exclusively whitelisted styles/colors above, no unsanitized data.
 svg.innerHTML=p;if(empty)svg.classList.add("vkcp-thumb-empty");return svg;
}

export function createCharacterProfile({host,onPreview,onClose,onEdit,onWardrobe,onSettings,onLanyardToggle,onNavigate,renderPin,readOnly=false}={}){
 if(!host)throw new TypeError("Character profile requires a host");
 let opened=false, priorFocus=null, data={}, destroyed=false,priorInert=false;
 const root=make("section","vkcp"+(readOnly?" vkcp-public":""));root.hidden=true;root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label",readOnly?"Public character profile":"Character profile");
 const scroll=make("div","vkcp-scroll"), header=make("header","vkcp-header");
 const closeBtn=button("vkcp-back","",()=>close());closeBtn.setAttribute("aria-label",readOnly?"Back to player menu":"Back to park");closeBtn.append(icon("back"));
 const brand=make("span","vkcp-brand","Virtual Kingdom"), coins=make("div","vkcp-coins"), coinsValue=make("strong","vkcp-coins-value");coins.append(icon("coin"),coinsValue,make("small","","Park Coins"));
 header.append(closeBtn,brand,readOnly?make("span","vkcp-public-label","Public profile"):coins); const frame=make("main","vkcp-frame");
 const mast=make("div","vkcp-mast"), crown=make("div","vkcp-crown","✦"), heading=make("h1","","Character"), name=make("p","vkcp-name");mast.append(crown,heading,name);
 const stage=make("div","vkcp-stage"), left=make("div","vkcp-slots vkcp-left"), right=make("div","vkcp-slots vkcp-right"), preview=make("div","vkcp-preview");
 const canvas=make("canvas","vkcp-canvas");canvas.setAttribute("aria-label","Rotating full-body character preview");preview.append(make("div","vkcp-glow"),canvas);
 const navigate=(which)=>{close();onNavigate?.(which);}, action=(fn)=>{close();fn?.();};
 const slots=[
 ["head","Head","hat",left,()=>action(onWardrobe)],
 ["top","Top","outfitStyle",left,()=>action(onWardrobe)],
 ["bottom","Bottom","bottoms",left,()=>action(onWardrobe)],
 ["shoes","Shoes","shoes",left,()=>action(onWardrobe)],
 ["face","Face preset","face",right,()=>action(onEdit)],
 ["accessories","Accessories","glasses",right,()=>action(onWardrobe)],
 ["lanyard","Lanyard",null,right,()=>navigate("lanyard")]];
 const slotElements=slots.map(([id,label,key,col,fn])=>{
  const b=readOnly?make("div","vkcp-slot"):button("vkcp-slot","",fn), art=make("span","vkcp-slot-art"), text=make("span","vkcp-slot-text"), labelEl=make("strong","",label), detail=make("span","vkcp-slot-detail");
  text.append(labelEl,detail);b.append(art,text);col.append(b);return {id,label,key,b,art,detail};
 });
 stage.append(left,preview,right);
 const pinSection=make("section","vkcp-pin-section"), pinHeading=make("div","vkcp-pin-heading"), pinTitle=make("h2","","Five worn favourites"), pinCount=make("span","vkcp-pin-count"), pinBoard=make("div","vkcp-pin-board");
 pinHeading.append(pinTitle,pinCount);pinSection.append(pinHeading,pinBoard);if(!readOnly)pinSection.append(button("vkcp-action","Edit worn favourites",()=>navigate("lanyard")));
 const actions=make("div","vkcp-actions");
 for(const [label,i,fn] of [["Edit appearance","edit",onEdit],["Wardrobe","wardrobe",onWardrobe],...onSettings?[["Settings","settings",onSettings]]:[]]){const b=button("vkcp-action","",()=>action(fn));b.append(icon(i),make("span","",label));actions.append(b);}
 const toggleLanyard=onLanyardToggle?button("vkcp-action","Hide wearable lanyard",()=>onLanyardToggle()):null;if(toggleLanyard)actions.append(toggleLanyard);
 const offerSection=make("section","vkcp-offer-section");frame.append(mast,stage,pinSection,offerSection);if(!readOnly)frame.append(actions);scroll.append(header,frame);
 const nav=make("nav","vkcp-nav");nav.setAttribute("aria-label","Park menus");
 for(const [label,value] of [["Character","character"],["Lanyard","lanyard"],["Pinbook","backpack"]]){
  const b=button("vkcp-nav-btn","",()=>{if(value!=="character")navigate(value);});
  if(value==="character")b.setAttribute("aria-current","page");b.append(icon(value),make("span","",label));nav.append(b);
 }
 root.append(scroll);if(!readOnly)root.append(nav);host.append(root);
 function update(next={}){
  if(destroyed)return;data={...data,...next};const a=data.avatar||{}, pins=Array.isArray(data.displayedPins)?data.displayedPins.filter(id=>typeof id==="string"):[],favorites=[...new Set((Array.isArray(data.favoritePins)?data.favoritePins:pins).filter(id=>typeof id==="string"))].slice(0,5);
  if(toggleLanyard)toggleLanyard.textContent=data.lanyardVisible===false?"Show wearable lanyard":"Hide wearable lanyard";
  name.textContent=clean(a.name)||"Park Guest";coinsValue.textContent=Number.isFinite(data.coins)?Math.max(0,Math.floor(data.coins)).toLocaleString("en-GB"):"—";
  for(const s of slotElements){
   const detail=s.id==="face"?FACE_PRESET_LABELS[normalizeFacePreset(a.face)]+(a.beard&&a.beard!=="none"?" · "+title(a.beard):""):s.id==="lanyard"?(data.tradeOfferPins||[]).length+" trade offers":slotName(a,s.key);
   s.detail.textContent=detail;s.b.setAttribute("aria-label",s.label+": "+detail);s.art.replaceChildren(thumb(s.id,a,detail==="Not equipped"));
  }
  pinCount.textContent=favorites.length+" / 5 favourites";
  offerSection.replaceChildren(makeTradeOfferBoard(data.tradeOfferPins));
  pinBoard.replaceChildren();
  for(let i=0;i<5;i++){
   const id=favorites[i], cls="vkcp-pin"+(!id?" vkcp-pin-empty":"");
   const b=readOnly?make("div",cls):button(cls,"",()=>navigate("lanyard"));
   b.setAttribute("aria-label",id?"Favourite pin: "+title(id.replace(/-/g," ")):readOnly?"Empty favourite pin slot":"Empty favourite pin slot, open Lanyard");
   let art; if(id){try{art=renderPin?.(id);}catch{}}
   if(typeof art==="string"&&art.trim())b.innerHTML=art;else if(art instanceof Node)b.append(art);else b.textContent=id?"✦":readOnly?"—":"+";
   pinBoard.append(b);
  }
 }
 function open(next={}){
  if(destroyed)return;
  update(next);
  if(opened)return;
  priorFocus=document.activeElement;priorInert=root.inert;if(readOnly)root.inert=false;opened=true;root.hidden=false;scroll.scrollTop=0;closeBtn.focus({preventScroll:true});
  try{onPreview?.(canvas)}catch(e){close();throw e;}
 }
 function close(){
  if(!opened)return;opened=false;root.hidden=true;if(readOnly)root.inert=priorInert;try{onClose?.()}finally{if(priorFocus?.isConnected&&!priorFocus.closest("[hidden]"))priorFocus.focus({preventScroll:true});priorFocus=null;}
 }
 function keyboard(e){
  if(!opened)return;if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();return;}
  if(e.key!=="Tab")return;
  const all=[...root.querySelectorAll("button:not(:disabled),[tabindex='0']")];const first=all[0],last=all[all.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 }
 root.addEventListener("keydown",keyboard);
 return {open,update,close,isOpen:()=>opened,destroy(){if(destroyed)return;close();destroyed=true;root.remove();}};
}
