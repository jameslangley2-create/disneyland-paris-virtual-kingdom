// Mobile-first private editor. A slot click, followed by a pin click, is an
// explicit selection; displaying a pin for trade never transfers ownership.
import {pinById,pinArtwork} from '../models/pins/catalogue.js?v=magic-authentic1';
import {LANYARD_LIMITS,eligibleLanyardPins,normalizeLanyard,selectLanyardSlot} from '../models/pins/lanyard-selection.js?v=magic-authentic1';
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const button=(cls,label,fn)=>{const n=make('button',cls,label);n.type='button';n.addEventListener('click',fn);return n;};
const art=id=>{const n=make('span','vkln-art');const pin=pinById(id);if(pin)n.innerHTML=pinArtwork(pin,'small');return n;};
export function createLanyardEditor({host,getState,onSave,onPreview,onNotify=()=>{},renderMagic=null}){
 let root=null,board=null,inventory=null,counter=null,remove=null,selectionText=null,search=null,
  status=null,tabs=null,inventoryNav=null,mode='favorites',slot=0,pending=false,opened=false,query='',inventoryPage=0;
 const pageSize=18;
 function message(text){status.textContent=text;}
 function selections(kind=mode){const s=getState();return normalizeLanyard(kind==='favorites'?s.favoritePins:s.tradeOfferPins,kind,s.pins);}
 function draw(){
  if(!opened||!root?.isConnected)return;
  const current=selections(),cap=LANYARD_LIMITS[mode],s=getState();
  slot=Math.min(slot,current.length,cap-1);
  for(const [kind,b] of Object.entries(tabs))b.setAttribute('aria-pressed',String(kind===mode));
  board.className='vkln-slots '+(mode==='offers'?'vkln-offer-slots':'vkln-favorite-slots');
  board.replaceChildren();counter.textContent=current.length+' / '+cap;
  for(let i=0;i<cap;i++){
   const id=current[i],n=button('vkln-slot'+(i===slot?' vkln-selected':'')+(id?'':' vkln-empty'),'',()=>{if(pending)return;slot=Math.min(i,current.length,cap-1);draw();});
   n.setAttribute('aria-label',id?'Slot '+(i+1)+': '+pinById(id).name:'Empty slot '+(i+1));n.setAttribute('aria-pressed',String(i===slot));n.disabled=pending||i>current.length;
   if(id)n.append(art(id));else n.append(make('span','vkln-plus','+'));
   n.append(make('span','vkln-slot-number',String(i+1)));board.append(n);
  }
  const selected=current[slot],pin=pinById(selected);
  selectionText.textContent=pin?'Slot '+(slot+1)+' · '+pin.name:'Slot '+(slot+1)+' · Choose a pin';
  remove.disabled=pending||!selected;
  const owned=eligibleLanyardPins(s.pins,mode),q=query.trim().toLowerCase(),matches=owned.filter(id=>!q||(pinById(id).name+' '+(pinById(id).series||'')).toLowerCase().includes(q));
  const pages=Math.max(1,Math.ceil(matches.length/pageSize));inventoryPage=Math.max(0,Math.min(inventoryPage,pages-1));
  const y=inventory.scrollTop;inventory.replaceChildren();
  for(const id of matches.slice(inventoryPage*pageSize,(inventoryPage+1)*pageSize)){
   const p=pinById(id),index=current.indexOf(id),n=button('vkln-pin'+(index===slot?' vkln-pin-current':''),'',()=>commit(id));
   n.disabled=pending;n.append(art(id),make('span','vkln-pin-name',p.name));
   if(index>=0)n.append(make('span','vkln-pin-slot','Slot '+(index+1)));
   n.setAttribute('aria-label',p.name+(index>=0?', already in slot '+(index+1):'')+', choose for slot '+(slot+1));inventory.append(n);
  }
  if(!matches.length)inventory.append(make('p','vkln-empty-note',owned.length?'No matching pins.':mode==='favorites'?'Collect pins to wear your favourites.':'No tradeable pins in your Pinbook yet.'));
  inventory.scrollTop=y;
  inventoryNav.replaceChildren();inventoryNav.hidden=pages<=1;
  if(pages>1){const prev=button('vkln-remove','Previous',()=>{inventoryPage--;inventory.scrollTop=0;draw();}),next=button('vkln-remove','Next',()=>{inventoryPage++;inventory.scrollTop=0;draw();});prev.disabled=pending||inventoryPage===0;next.disabled=pending||inventoryPage===pages-1;inventoryNav.append(prev,make('span','vkln-status','Page '+(inventoryPage+1)+' / '+pages),next);}
  if(search)search.disabled=pending;
  // In a future candidate the real Magic module may mount here. Until then
  // no magic tab, generic active pin, pretend ability or nonfunctional control.
 }
 async function commit(id){
  if(pending||!opened)return;
  const current=selections(),kind=mode,next=selectLanyardSlot(current,kind,slot,id,getState().pins);
  if(!next){message('Choose an owned '+(kind==='offers'?'tradeable ':'')+'pin.');return;}
  if(JSON.stringify(next)===JSON.stringify(current))return;
  pending=true;message('Saving…');draw();
  try{
   const result=await onSave(kind,next);
   if(result?.status!=='saved'){message('Could not save. Your previous selection is unchanged.');onNotify('Could not save your lanyard. Try again.');}
   else message(kind==='favorites'?'Favourites saved.':'Trade offers saved. No pins transferred.');
  }catch{message('Could not save. Your previous selection is unchanged.');}
  finally{pending=false;if(opened)draw();}
 }
 function open(){
  if(opened){draw();return;}
  opened=true;mode='favorites';slot=0;query='';inventoryPage=0;host.replaceChildren();
  root=make('section','vkln-editor');const top=make('header','vkln-top'),intro=make('div','vkln-intro');
  const eyebrow=make('small','vkln-eyebrow','COLLECTOR LANYARD');intro.append(eyebrow,make('h2','','Wear your favourites'),make('p','','Choose five pins to wear and show on your character. Select separate pins for your trade board.'));
  const preview=make('div','vkln-preview'),canvas=make('canvas','vkln-avatar');canvas.setAttribute('aria-label','3D preview of your own character and favourite pins');preview.append(canvas);top.append(preview,intro);root.append(top);
  const tabBar=make('nav','vkln-tabs');tabBar.setAttribute('aria-label','Lanyard sections');tabs={};
  for(const [kind,label] of [['favorites','Worn favourites · 5'],['offers','Trade offers · 15']]){
   tabs[kind]=button('vkln-tab',label,()=>{if(pending)return;mode=kind;slot=0;query='';inventoryPage=0;search.value='';message(kind==='offers'?'Only selected trade offers are visible to nearby players. Listing does not trade.':'Tap a slot, then choose a pin.');draw();});tabBar.append(tabs[kind]);
  }
  root.append(tabBar);
  const heading=make('div','vkln-heading');heading.append(make('h3','','Your selected pins'),counter=make('strong','vkln-count'));
  root.append(heading,board=make('div','vkln-slots'));
  const toolbar=make('div','vkln-selected-row');toolbar.append(selectionText=make('span','vkln-selection'),remove=button('vkln-remove','Remove',()=>commit(null)));root.append(toolbar);
  root.append(status=make('p','vkln-status','Tap a slot, then choose a pin.'));status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  // A real implemented/earned Magic section is reachable before the
  // potentially long private collection. Standalone Lanyard renders none.
  if(typeof renderMagic==='function'){const magic=make('section','vkln-magic');root.append(magic);renderMagic(magic);}
  const inventoryTitle=make('div','vkln-heading');inventoryTitle.append(make('h3','','Your private Pinbook'));root.append(inventoryTitle);
  search=make('input','vkln-search');search.type='search';search.placeholder='Find a pin…';search.setAttribute('aria-label','Find owned pins');search.addEventListener('input',()=>{query=search.value;inventoryPage=0;inventory.scrollTop=0;draw();});root.append(search,inventory=make('div','vkln-inventory'),inventoryNav=make('nav','vkln-inventory-nav'));inventoryNav.setAttribute('aria-label','Owned pin pages');
  root.append(make('small','vkln-disclaimer','Trading requires an accepted invitation, both players locking their offers, and both confirming. Your remaining collection is private.'));
  host.append(root);draw();onPreview?.(canvas);
 }
 function close(){opened=false;root?.remove();root=null;}
 return {open,close,update:draw,isOpen:()=>opened};
}

// Public boards receive only explicitly opted-in IDs and local artwork.
// Never accept an ownership list or a peer's HTML.
export function makeTradeOfferBoard(ids,{unavailable=false,pinName=id=>pinById(id)?.name||id}={}){
 const board=make('section','vkln-public-board'),list=normalizeLanyard(ids,'offers');
 const head=make('div','vkln-heading');head.append(make('h3','','Available for trade'),make('strong','vkln-count',list.length+' / 15'));board.append(head);
 if(unavailable){board.append(make('p','vkln-status','Available when this guest is nearby.'));return board;}
 if(!list.length){board.append(make('p','vkln-status','No pins selected for trade.'));return board;}
 const grid=make('div','vkln-public-grid');
 for(const id of list){const n=make('div','vkln-public-pin');n.append(art(id),make('small','',pinName(id)));n.setAttribute('aria-label',pinName(id));grid.append(n);}
 board.append(grid,make('p','vkln-status','Ask to trade. Both players must confirm an exchange.'));
 return board;
}
