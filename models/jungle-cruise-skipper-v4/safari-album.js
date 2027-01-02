// Session-only expedition scrapbook. Every image comes from the current
// cruise's actual camera crop. No storage, network fetch, or prize logic.
const photoSource=value=>typeof value==="string"&&value.length<=350000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value)?value:null;
const number=value=>Number.isFinite(value)?Math.max(0,Math.floor(value)):0;
function element(doc,tag,cls,text){
 const node=doc.createElement(tag);if(cls)node.className=cls;if(text!=null)node.textContent=text;return node;
}
function format(value){return number(value).toLocaleString();}
function photoImage(doc,shot,cls="field-photo",tag="div"){
 const wrap=element(doc,tag,cls),src=photoSource(shot.thumb);
 const missing=()=>{wrap.replaceChildren(element(doc,"span","field-photo-missing","Photo unavailable"));};
 if(!src){missing();return wrap;}
 const img=element(doc,"img");img.alt="Your photograph of "+shot.name;img.decoding="async";img.src=src;
 img.addEventListener("error",missing,{once:true});wrap.append(img);return wrap;
}
export function createSafariAlbum(host){
 const doc=host.ownerDocument;
 let shots=[],selected=0,mode="page",total=0;
 const button=(text,cls,action)=>{const btn=element(doc,"button",cls,text);btn.type="button";btn.addEventListener("click",action);return btn;};
 function show(next,focusSelector=null){if(!shots.length)return;selected=Math.max(0,Math.min(shots.length-1,next));mode="page";render();if(focusSelector){const focus=host.querySelector(focusSelector);(focus?.disabled?host.querySelector(".field-nav button:not(:disabled)"):focus)?.focus({preventScroll:true});}}
 function render(){
  host.replaceChildren();host.classList.add("field-journal");
  const mast=element(doc,"header","field-journal-mast");
  const title=element(doc,"div","field-journal-heading");
  title.append(element(doc,"small","field-eyebrow","JUNGLE NAVIGATION CO."),element(doc,"h3","","Expedition field journal"));
  const stamp=element(doc,"span","field-stamp",shots.length?shots.length+" SPECIES":"NO SIGHTINGS");
  mast.append(title,stamp);host.append(mast);
  if(!shots.length){
   host.append(element(doc,"p","field-journal-empty","Your album is empty. Frame an animal before it disappears and its best photograph will appear here."));
   return;
  }
  const subtitle=element(doc,"p","field-summary",`${total} successful photo${total===1?"":"s"} · best of each species · this expedition only`);
  host.append(subtitle);
  const modes=element(doc,"div","field-modes");
  const page=button("Flip through","",()=>{mode="page";render();});
  const sheet=button("Contact sheet","",()=>{mode="sheet";render();});
  for(const [b,key] of [[page,"page"],[sheet,"sheet"]]){b.setAttribute("aria-pressed",String(mode===key));b.classList.toggle("is-selected",mode===key);}
  modes.append(page,sheet);host.append(modes);
  if(mode==="sheet"){
   const grid=element(doc,"div","field-contact-sheet");
   shots.forEach((shot,index)=>{
    const cell=button("","field-contact-card",()=>show(index));
    cell.setAttribute("aria-label",`Open ${shot.name}, ${shot.rating}, ${format(shot.points)} points`);
    cell.append(photoImage(doc,shot,"field-contact-photo"),element(doc,"strong","",shot.name),element(doc,"small","",format(shot.points)+" pts"));
    grid.append(cell);
   });
   host.append(grid);return;
  }
  const shot=shots[selected],pageWrap=element(doc,"article","field-page");
  const photoMount=element(doc,"div","field-photo-mount");
  photoMount.append(photoImage(doc,shot));
  const caption=element(doc,"div","field-note");
  caption.append(element(doc,"small","field-eyebrow",selected===0?"TOP PHOTOGRAPH":"FIELD RECORD"),element(doc,"h4","",shot.name));
  const quality=element(doc,"div","field-photo-facts");
  quality.append(element(doc,"span","field-rating",shot.rating),element(doc,"strong","field-points","+"+format(shot.points)+" pts"));
  caption.append(quality);
  pageWrap.append(photoMount,caption);host.append(pageWrap);
  const nav=element(doc,"nav","field-nav");nav.setAttribute("aria-label","Photo pages");
  const previous=button("‹ Previous","field-prev",()=>show(selected-1,".field-prev")),next=button("Next ›","field-next",()=>show(selected+1,".field-next"));
  previous.disabled=selected===0;next.disabled=selected===shots.length-1;
  const count=element(doc,"span","field-page-number",`${selected+1} of ${shots.length}`);count.setAttribute("aria-live","polite");
  nav.append(previous,count,next);host.append(nav);
  if(shots.length>1){
   const strip=element(doc,"div","field-filmstrip");strip.setAttribute("aria-label","Best photographs");
   shots.forEach((record,index)=>{const b=button("","field-thumb",()=>show(index));b.setAttribute("aria-label",`Photo ${index+1}: ${record.name}`);b.setAttribute("aria-current",index===selected?"true":"false");b.append(photoImage(doc,record,"field-thumb-photo"));strip.append(b);});
   host.append(strip);
   const selectedThumb=strip.children[selected];strip.scrollLeft=selectedThumb.offsetLeft-(strip.clientWidth-selectedThumb.offsetWidth)/2;
  }
 }
 function setRecords(records,photoCount=records?.length||0){
  shots=(records||[]).filter(r=>r&&typeof r.name==="string"&&typeof r.rating==="string").slice().sort((a,b)=>number(b.points)-number(a.points));
  selected=0;mode="page";total=number(photoCount);render();
 }
 function clear(){shots=[];total=0;selected=0;mode="page";host.replaceChildren();}
 function onKey(e){if(!shots.length||mode!=="page")return;const direction=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!direction)return;e.preventDefault();show(selected+direction,direction>0?".field-next":".field-prev");}
 host.addEventListener("keydown",onKey);
 return {setRecords,clear,dispose(){clear();host.removeEventListener("keydown",onKey);}};
}
export function updateSafariShotCard(element,{text,shot=null}){
 element.replaceChildren();
 if(!shot){element.textContent=text;return;}
 const doc=element.ownerDocument,detail=element.ownerDocument.createElement("span");detail.className="safari-shot-details";
 detail.append(element.ownerDocument.createTextNode(shot.rating+" · "+shot.name),element.ownerDocument.createElement("br"),element.ownerDocument.createTextNode("+"+format(shot.points)+" points"));
 const image=photoImage(doc,shot,"safari-shot-photo","span");
 element.append(image,detail);
}
