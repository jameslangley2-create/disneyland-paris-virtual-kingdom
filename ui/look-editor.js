import {thumb} from './character-profile.js?v=magic-authentic1';
import {clothing,owned,equip} from '../wardrobe.js?v=outfit-knight-0049';
import {FACE_PRESET_LABELS} from '../models/guest/face-presets.js?v=1';

// Pre-rendered from the guest rig; one atlas instead of a WebGL scene per tile.
const portraits={"hairStyle":{"classic":0,"long":1,"bun":2,"spiky":3,"curly":4,"crop":5,"bob":6,"ponytail":7,"side part":8,"twin buns":9,"curly bob":10,"long curls":11,"high curls":12,"textured crop":13,"taper fade":14,"slick back":15,"layered waves":16,"buzz cut":17,"bald":18},"face":{"oval":19,"round":20,"angular":21,"heart":22,"adventurer":23,"charming":24},"beard":{"none":25,"stubble":26,"moustache":27,"goatee":28,"full beard":29,"heavy stubble":30,"short boxed beard":31,"circle beard":32,"van dyke":33,"handlebar moustache":34}};
const wear={hat:'Hats',glasses:'Glasses',outfitStyle:'Tops',bottoms:'Bottoms',shoes:'Shoes'};
const looks={face:'Face',skin:'Skin',eyes:'Eyes',hairStyle:'Hair',beard:'Beard'};
const art={hat:'head',glasses:'accessories',outfitStyle:'top',bottoms:'bottom',shoes:'shoes'};
const paths={
 hat:'M3 15v-3a9 9 0 0 1 18 0v3H3l5 4h14l-5-4M12 3q-4 3-4 12',
 glasses:'M2 9h8v6q-4 4-8 0zM14 9h8v6q-4 4-8 0zM10 11q2-2 4 0M2 9V6m20 3V6',
 outfitStyle:'M9 3q3 5 6 0l7 4-3 5-2-1v10H7V11l-2 1-3-5z',
 bottoms:'M6 3h12l2 18h-6l-2-11-2 11H4zM6 6h12',
 shoes:'M3 8l5-2q3 7 12 8l2 3v3H2zM3 17h18m-9-6-2 2m5 0-1 2',
 face:'M4 11a8 8 0 0 1 16 0q0 10-8 11-8-1-8-11M4 10q4 2 7-3 3 4 9 3M9 13v1m6-1v1',
 skin:'M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2M8 15q0 3 3 3',
 eyes:'M1 12Q12-2 23 12 12 26 1 12M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
 hairStyle:'M3 18Q0 2 12 3q11 0 9 15-1-6-5-8Q10 15 3 18M4 13q6-1 10-6',
 beard:'M3 6q4 8 9 3 5 5 9-3 0 14-9 16Q3 20 3 6M9 15q3-2 6 0'
};
const extra={face:{gender:'Gender',build:'Build',nose:'Nose',earrings:'Earrings'},eyes:{eyeShape:'Eye shape',eyeSize:'Eye size',brows:'Eyebrows'},skin:{freckles:'Freckles'}};
const colours={hazel:'#978351',blue:'#559ccc',green:'#548573',brown:'#633f2c',grey:'#929da8'};
const title=s=>s[0].toUpperCase()+s.slice(1);
function node(tag,cls,text){
 const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n;
}
function button(label,fn){
 const b=node('button','',label);b.type='button';b.onclick=fn;return b;
}

export function openLookEditor({host,state,mode,slot,appearance,shadeNames,preview,save,close}){
 const wardrobe=mode==='wardrobe', tabs=wardrobe?wear:looks, items=owned(state);
 const start={...state.avatar}, root=node('section','look-editor');
 let draft={...start}, key=wardrobe?(Object.hasOwn(wear,slot)?slot:'outfitStyle'):'hairStyle', busy=false;
 root.dataset.mode=mode;
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
 root.innerHTML=`<div class="le-stage">
  <div class="le-header"><button aria-label="Back to character">‹</button><h1></h1><span></span></div>
  <div class="le-view"><canvas aria-label="Drag to rotate your character"></canvas></div>
  <svg viewBox="0 0 120 18" class="le-turn" aria-hidden="true"><path d="M5 5Q60 24 115 5M11 2 4 5l4 7m101-10 7 3-4 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>
 </div><div class="le-drawer"><nav></nav><div class="le-options"></div>
 <div class="le-error" role="alert"></div><div class="le-actions"></div></div>`;
 const get=q=>root.querySelector(q), nav=get('nav'), area=get('.le-options'), error=get('.le-error');
 const heading=wardrobe?'Wardrobe':'Edit appearance';
 root.setAttribute('aria-label',heading);get('h1').textContent=heading;
 get('.le-header span').textContent='◉ '+state.coins;
 const back=get('.le-header button');
 function finish(){if(!busy){root.remove();close();}}
 back.onclick=finish;
 function show(){
  const look={...draft};
  if(key==='hairStyle')look.hat='none';
  if(key==='eyes')look.glasses='none';
  preview(get('canvas'),look,!wardrobe&&root.dataset.body!=='true');
 }
 function refresh(){
  for(const b of area.querySelectorAll('[data-field]'))b.setAttribute('aria-pressed',String(draft[b.dataset.field]===b.value));
  for(const h of area.querySelectorAll('[data-current]')){
   const all=[...area.querySelectorAll('[data-field="'+h.dataset.current+'"]')];
   const i=all.findIndex(b=>b.value===draft[h.dataset.current]);
   h.textContent=i<0?'Choose':all[i].title;
   if(h.nextSibling)h.nextSibling.textContent=i<0?'':(i+1)+' / '+all.length;
  }
  show();
 }
 function choice(field,value,label){
  const b=button('',()=>{
   if(wardrobe)equip(draft,items,{...draft,[field]:value});
   else draft[field]=value;
   root.dataset.body=String(field==='build');refresh();
  });
  b.dataset.field=field;b.value=value;b.title=label;b.setAttribute('aria-label',label);return b;
 }
 function group(field,label){
  if(!wardrobe&&!appearance[field])return;
  const row=node('div','le-row'), current=node('strong','');
  current.dataset.current=field;current.setAttribute('aria-live','polite');
  if(label)row.append(node('span','',label));
  row.append(current);if(!label)row.append(node('small',''));
  const swatch=['eyes','skin','hair'].includes(field);
  const grid=node('div',swatch?'le-swatches':label?'le-chips':'le-grid');
  area.append(row,grid);
  if(wardrobe){
   if(['hat','glasses'].includes(field)){const none=choice(field,'none','None');none.textContent='None';grid.append(none);}
   for(const id of items){
    const [part,v,name,,fabric]=clothing[id];if(part!==field)continue;
    const b=choice(field,v,name), a={...draft,[field]:v};
    if(field==='outfitStyle')a.outfit=fabric;
    if(field==='bottoms')a.trousers=fabric;
    if(field==='shoes')a.outfitStyle='';
    const sprite=["varsity","field","letter","hoodie","stripes","knit","adventure","royal","coat"].indexOf(id);
    if(sprite>=0){
     const tile=node("span","le-top");tile.style.backgroundPosition=(sprite%3)*50+"% "+Math.floor(sprite/3)*50+"%";
     b.append(tile);grid.append(b);continue;
    }
    const image=thumb(art[field],a,false);
    image.onerror=()=>image.replaceWith(name);b.append(image);grid.append(b);
   }
  }else appearance[field].forEach((v,i)=>{
   const name=shadeNames[field]?.[i]||(field==='face'?FACE_PRESET_LABELS[v]:title(v));
   const b=choice(field,v,name), p=portraits[field]?.[v];
   if(swatch)b.style.setProperty('--shade',colours[v]||v);
   else if(Number.isInteger(p)){
    const pic=node('span','le-portrait');pic.style.backgroundPosition=(p%6)*20+'% '+Math.floor(p/6)*20+'%';b.append(pic);
   }else b.textContent=name;
   grid.append(b);
  });
 }
 function render(){
  root.dataset.body='false';
  for(const b of nav.children)b.setAttribute('aria-pressed',String(b.value===key));
  area.replaceChildren();group(key);
  if(key==='hairStyle')group('hair','Hair colour');
  for(const [field,label] of Object.entries(extra[key]||{}))group(field,label);
  if(key==='face'){
   const label=node('label','le-name','Character name'),input=node('input','');
   input.value=draft.name;input.maxLength=18;input.oninput=()=>draft.name=input.value;
   label.append(input);area.append(label);
  }
  area.scrollTop=0;refresh();
  const picked=get('.le-grid [aria-pressed=true]');
  if(picked)area.querySelector('.le-grid').scrollTop=Math.floor([...picked.parentNode.children].indexOf(picked)/4)*(picked.offsetHeight+8);
 }
 for(const [id,label] of Object.entries(tabs)){
  const b=button(label,()=>{key=id;render()});b.value=id;
  b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'"/></svg>');nav.append(b);
 }
 const reset=button('↶ Reset',()=>{draft={...start};error.textContent='';render()});
 const done=button(wardrobe?'Save outfit':'Save changes',async()=>{
  if(busy)return;
  busy=true;root.inert=true;error.textContent='';let ok=false;
  try{ok=await save({...draft,name:draft.name.trim().slice(0,18)||start.name});}
  catch(e){console.warn('Unable to save avatar',e);}
  finally{busy=false;root.inert=false;}
  if(ok)finish();else{error.textContent='Could not save. Please try again.';done.focus();}
 });
 get('.le-actions').append(reset,done);
 root.onkeydown=e=>{
  if(e.key==='Escape'){e.stopPropagation();finish();}
  if(e.key==='Tab'&&e.shiftKey&&e.target===root){e.preventDefault();done.focus();return;}
  if(e.key==='Tab'&&((e.shiftKey&&e.target===back)||(!e.shiftKey&&e.target===done))){
   e.preventDefault();(e.shiftKey?done:back).focus();
  }
 };
 host.append(root);render();root.tabIndex=-1;root.focus({preventScroll:true});
 return {resize:show};
}
