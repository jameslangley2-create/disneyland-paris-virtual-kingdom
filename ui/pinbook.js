// The Pinbook is an inventory presentation only. Authoritative ownership,
// lanyard and favourite persistence are provided by the live game controller.
import {pinGuideEntries,AVAILABILITY} from '../models/pins/guide.js?v=welcome0067';
import {pinArtwork} from '../models/pins/catalogue.js?v=welcome0067';
const categories=[
 ['main','Main Street U.S.A.','M18 84V38L50 14l32 24v46M12 84h76M28 84V50h12v34m20 0V50h12v34M50 14V4M42 26h16'],
 ['attractions','Attractions','M7 86 39 24l15 29 15-19 24 52ZM28 45l11-21 10 20M66 45l3-11 7 11'],
 ['characters','Characters','M34 36a15 15 0 1 1 0-30 15 15 0 0 1 0 30Zm32 0a15 15 0 1 1 0-30 15 15 0 0 1 0 30ZM50 92a31 31 0 1 1 0-62 31 31 0 0 1 0 62Z'],
 ['limited','Limited Editions','M50 7 63 35l31 4-23 23 6 31-27-15-27 15 6-31L6 39l31-4Z'],
 ['events','Events & Achievements','M17 24h66v66H17zM17 42h66M32 13v22M68 13v22M50 48l6 12 14 2-10 10 2 13-12-6-12 6 2-13-10-10 14-2Z'],
 ['resort','Park & Resort Icons','M12 88h76M19 88V48h16V34l15-20 15 20v14h16v40M43 88V66a7 7 0 0 1 14 0v22M50 14V4'],
 ['magic','Special Collectibles','M24 29h52l10 16-36 43L14 45Zm-10 16h72M24 29l26 59 26-59']
];
export const PINBOOK_CATEGORIES=Object.freeze(categories.map(([id,label,path])=>Object.freeze({id,label,path})));
const characters=new Set(['vmk-aladdin-pin','vmk-alice-wonderland-pin','vmk-cinderella-pin','vmk-snow-white-pin','vmk-nightmare-before-christmas-pin']);
const resort=new Set(['vmk-disney-mgm-studio-pin','vmk-animal-kingdom-pin','vmk-california-adventure-pin','vmk-epcot-pin']);
const attractions=new Set(['vmk-autopia-pin','vmk-dumbo-pin','vmk-fantasyland-castle-pin','vmk-hong-kong-fantasyland-pin','vmk-rocketship-pin','vmk-haunted-mansion-pin','vmk-matterhorn-pin','vmk-pirates-caribbean-pin']);
export function pinbookCategory(entry){
 const {id,series='',rarity=''}=entry;
 if(series==='25th Anniversary Collection'||series==='Founding Collection'||/Limited Edition|Limited Release|Timed Exclusive/i.test(rarity))return 'limited';
 if(series==='Main Street Memories'||id==='vmk-hong-kong-main-street-pin')return 'main';
 if(series==='Character Classics'||series==='Kingdom Characters'||series==='Medieval Magic Collection'||characters.has(id))return 'characters';
 if(id==='kingdom-adventurer-quest'||series==='Castle Games'||series==='Main Street Games'||series==='Seasonal Celebrations'||id==='fireworks-pin')return 'events';
 if(series==='Adventureland Adventures'||attractions.has(id))return 'attractions';
 if(series==='Park Icons'||series==='Resort Memories'||resort.has(id))return 'resort';
 if(series==='Magic Collectibles'||series==='2019 Hidden Mickey · Disney Short Films')return 'magic';
 // A future series still appears in the complete book immediately.
 if(/character/i.test(series))return 'characters';
 if(/attraction|adventure|ride/i.test(series))return 'attractions';
 if(/event|achievement|game|seasonal/i.test(series))return 'events';
 if(/main street/i.test(series))return 'main';
 if(/limited/i.test(rarity))return 'limited';
 if(/park|resort/i.test(series))return 'resort';
 return 'magic';
}
const ordered=(a,b)=>a.series.localeCompare(b.series,'en-GB')||a.name.localeCompare(b.name,'en-GB')||a.id.localeCompare(b.id);
const uniqueEntries=entries=>[...new Map(entries.filter(e=>e?.id&&e.pin&&!e.pin.retired).map(e=>[e.id,e])).values()];
export const PINBOOK_PAGE_SIZE=9;
export const PINBOOK_FAVORITE_LIMIT=5;
export function pinbookModel(entries,ownedIds,{category='main',filter='all',query='',page=0,pageSize=PINBOOK_PAGE_SIZE}={}){
 const all=uniqueEntries(entries),idSet=new Set(all.map(e=>e.id)),owned=new Set((Array.isArray(ownedIds)?ownedIds:[]).filter(id=>idSet.has(id))),count=list=>list.reduce((n,e)=>n+Number(owned.has(e.id)),0);
 const groups=PINBOOK_CATEGORIES.map(c=>{const pins=all.filter(e=>pinbookCategory(e)===c.id).sort(ordered);return {...c,pins,owned:count(pins),total:pins.length};}).filter(c=>c.total>0);
 const globalSeries=new Map();
 for(const e of all){const s=globalSeries.get(e.series)||{total:0,owned:0};s.total++;s.owned+=Number(owned.has(e.id));globalSeries.set(e.series,s);}
 const current=groups.find(c=>c.id===category)||groups[0]||{id:category,pins:[],owned:0,total:0},terms=String(query).toLocaleLowerCase('en-GB').trim().split(/\s+/).filter(Boolean);
 const filtered=current.pins.filter(e=>(filter==='owned'?owned.has(e.id):filter==='missing'?!owned.has(e.id):true)&&terms.every(t=>[e.name,e.id,e.series,e.rarity,e.places?.join(' '),e.description].join(' ').toLocaleLowerCase('en-GB').includes(t)));
 const size=Math.max(1,Math.min(20,Math.floor(Number(pageSize))||PINBOOK_PAGE_SIZE)),pageCount=Math.max(1,Math.ceil(filtered.length/size)),safePage=Math.max(0,Math.min(pageCount-1,Math.floor(Number(page))||0)),visible=filtered.slice(safePage*size,(safePage+1)*size),sections=[];
 for(const e of visible){let s=sections.find(v=>v.name===e.series);if(!s){const members=current.pins.filter(p=>p.series===e.series);s={name:e.series,items:[],owned:count(members),total:members.length,global:globalSeries.get(e.series)};sections.push(s);}s.items.push(e);}
 return {all,owned,groups,current,globalSeries,total:all.length,collected:owned.size,filtered,visible,sections,page:safePage,pageCount,size};
}
export function validFavorites(ids,model){
 return [...new Set(Array.isArray(ids)?ids:[])].filter(id=>model.owned.has(id)).slice(0,PINBOOK_FAVORITE_LIMIT);
}
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const button=(cls,text,fn)=>{const n=node('button',cls,text);n.type='button';if(fn)n.addEventListener('click',fn);return n;};
const icon=path=>{const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('viewBox','0 0 100 100');n.setAttribute('aria-hidden','true');n.innerHTML='<path d="'+path+'" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';return n;};
const lock=()=>icon('M28 43V27a22 22 0 0 1 44 0v16M19 43h62v48H19zM50 61v14');
const goldStar='★';
const pinArt=(e,missing=false,small=false)=>{
 const wrap=node('div','pb-art'+(missing?' pb-art-missing':'')+(small?' pb-art-small':''));wrap.innerHTML=pinArtwork(e.pin,small?'small':'');
 if(missing){const badge=node('span','pb-lock');badge.append(lock());badge.setAttribute('aria-label','Not collected');wrap.append(badge);}return wrap;
};
const badge=(text,cls='')=>node('span','pb-badge'+(cls?' '+cls:''),text);
const count=(a,b)=>a+' / '+b;
function progress(value,total,label){
 const p=node('div','pb-progress'),v=node('span');p.setAttribute('role','progressbar');p.setAttribute('aria-label',label);p.setAttribute('aria-valuemin','0');p.setAttribute('aria-valuemax',String(total||1));p.setAttribute('aria-valuenow',String(value));v.style.width=(total?value*100/total:0)+'%';p.append(v);return p;
}
function detailRow(dl,title,content){
 const row=node('div','pb-detail-row');row.append(node('dt','',title),node('dd','',content));dl.append(row);
}
function describeAvailability(e){
 if(e.availability==='buyable')return 'Available at '+e.offers.filter(o=>!o.fallbackOnly).map(o=>o.shop).join(', ');
 if(e.availability==='fallback')return 'Legacy shop offering; may not be accessible in the current park.';
 if(e.availability==='reward')return e.unlock||'Earn this pin in game.';
 if(e.treasureEligible)return 'Not on sale; possible reward at the Pirates Treasure Room.';
 return e.unlock||'Not currently obtainable.';
}
export function createPinbook({host,getState,getFavorites=()=>[],onToggleFavorite=()=>({status:'unavailable'}),onToggleLanyard=()=>false,onNotify=()=>{},getKeyCount=()=>null,loadKeys=null,entries=()=>pinGuideEntries()}={}){
 let root=null,tab='pins',selection={category:'main',filter:'all',query:'',page:0},selected='main-street-usa-pin',pendingFavorite=null,pendingOffer=null,keys=null,keyLoading=false,disposed=false;
 const narrow=()=>globalThis.matchMedia?.('(max-width: 740px)')?.matches;
 function scrollTo(selector){if(narrow())queueMicrotask(()=>root?.querySelector(selector)?.scrollIntoView({block:'start',behavior:'instant'}));}
 function showPin(id,fromFavorite=false){
  selected=id;
  if(fromFavorite){const e=entries().find(p=>p.id===id);if(e){selection.category=pinbookCategory(e);selection.filter='all';selection.query='';const m=pinbookModel(entries(),getState()?.pins,selection);selection.page=Math.floor(m.filtered.findIndex(p=>p.id===id)/PINBOOK_PAGE_SIZE);tab='pins';}}
  render();scrollTo('.pb-detail');
 }
 function filter(next){selection={...selection,...next,page:Object.hasOwn(next,'page')?next.page:0};const list=root?.querySelector('.pb-series-list');if(list)list.scrollTop=0;render();}
 async function favorite(id){
  if(pendingFavorite||pendingOffer||disposed)return;
  const model=pinbookModel(entries(),getState()?.pins,selection),current=validFavorites(getFavorites(),model);
  if(!model.owned.has(id))return onNotify('Collect this pin before making it a favourite.');
  if(!current.includes(id)&&current.length>=PINBOOK_FAVORITE_LIMIT)return onNotify('Your five favourites are full. Remove one first.');
  pendingFavorite=id;render();
  try{
   const result=await onToggleFavorite(id);
   if(result===false||result?.status==='full')onNotify('Your five favourites are full. Remove one first.');
   else if(result?.status==='unowned')onNotify('You need to own this pin first.');
   else if(result?.status==='unavailable')onNotify('Favourites could not be saved. Try again.');
  }catch{onNotify('Favourites could not be saved. Try again.');}
  finally{pendingFavorite=null;if(root?.isConnected&&!disposed)render();}
 }
 async function loadKeyCount(){
  if(!loadKeys||keyLoading)return;
  keyLoading=true;
  try{const result=await loadKeys();const value=Number(result?.keys??result);keys=Number.isFinite(value)?Math.max(0,Math.floor(value)):null;}
  catch{keys=null;}
  finally{keyLoading=false;if(root?.isConnected&&!disposed&&tab==='items')render();}
 }
 function render(){
  if(disposed||!host)return;
  const wasActive=root?.isConnected,focused=wasActive&&document.activeElement?.classList?.contains('pb-search'),caret=focused?document.activeElement.selectionStart:null,oldScroll=wasActive?root.querySelector('.pb-series-list')?.scrollTop:0;
  const state=getState?.()||{},model=pinbookModel(entries(),state.pins,selection),favorites=validFavorites(getFavorites(),model),displayed=new Set((state.tradeOfferPins||[]).filter(id=>model.owned.has(id)));
  selection.page=model.page;
  if(!model.visible.some(e=>e.id===selected))selected=(model.visible.find(e=>model.owned.has(e.id))||model.visible[0])?.id??null;
  const chosen=model.visible.find(e=>e.id===selected),isOwned=chosen&&model.owned.has(chosen.id),isFavorite=chosen&&favorites.includes(chosen.id),worn=chosen&&displayed.has(chosen.id);
  root=node('section','pb-book'+(tab==='items'?' pb-items-active':''));root.setAttribute('aria-label','My Pinbook');
  for(const cls of ['tl','tr','bl','br'])root.append(node('span','pb-corner pb-'+cls));
  const left=node('aside','pb-left'),mast=node('header','pb-mast');
  mast.append(icon('M16 84h68M23 84V48h15V35l12-19 12 19v13h15v36M50 16V6M43 84V66h14v18'),node('h2','pb-title','My Pinbook'));
  const tabs=node('div','pb-tabs');
  for(const [id,label] of [['pins','Pins'],['items','Items']]){const b=button('pb-pill',label,()=>{if(tab===id)return;tab=id;render();if(id==='items')loadKeyCount();});b.setAttribute('aria-pressed',String(tab===id));tabs.append(b);}
  mast.append(tabs,node('strong','pb-total',count(model.collected,model.total)+' collected'),progress(model.collected,model.total,'Total collection'));
  left.append(mast);
  const nav=node('nav','pb-categories');nav.setAttribute('aria-label','Pin categories');
  for(const c of model.groups){const b=button('pb-category','',()=>{tab='pins';filter({category:c.id,query:'',filter:'all'});});b.setAttribute('aria-current',tab==='pins'&&c.id===model.current.id?'true':'false');b.append(icon(c.path));const text=node('span','pb-cat-text');text.append(node('strong','',c.label),node('small','',count(c.owned,c.total)));b.append(text,node('span','pb-chevron','›'));nav.append(b);}
  left.append(nav);
  const fav=node('section','pb-favorites');fav.append(node('h3','',goldStar+' My Favourites'),node('p','',count(favorites.length,PINBOOK_FAVORITE_LIMIT)+' personal favourites'));
  const slots=node('div','pb-fav-slots');
  for(let i=0;i<PINBOOK_FAVORITE_LIMIT;i++){const id=favorites[i],e=model.all.find(p=>p.id===id),b=button('pb-fav-slot',e?'':'☆',e?()=>showPin(id,true):null);b.setAttribute('aria-label',e?'Favourite '+(i+1)+': '+e.name:'Empty favourite slot '+(i+1));if(e){b.append(pinArt(e,false,true));b.title=e.name;}else{b.disabled=true;b.classList.add('pb-fav-empty');}slots.append(b);}
  fav.append(slots);left.append(fav);root.append(left);
  if(tab==='items'){
   const items=node('main','pb-items');items.append(node('h2','pb-category-heading','Items'),node('p','pb-subtle','Your non-pin souvenirs are kept separately from the collection.'));
   const value=getKeyCount(),known=Number.isFinite(value)?Math.max(0,Math.floor(value)):keys;
   const key=node('article','pb-item-card'),keyIcon=icon('M36 45a22 22 0 1 1 0-44 22 22 0 0 1 0 44Zm16-6 37 37-11 11-11-11-8 8-12-12 8-8-14-14');key.append(keyIcon);
   const kt=node('div','');kt.append(node('h3','','Castle Keys'),node('strong','',Number.isFinite(known)?String(known):keyLoading?'Checking…':'Not available'),node('p','','Earn one key each day from ranked Castle Fireworks, Photo Safari, Snow White and Small World. Open up to two different chests per UK day, one key each, at the Pirates Treasure Room; save spare keys for future visits.'));
   key.append(kt);items.append(key);
   const other=Array.isArray(state.inventoryItems)?state.inventoryItems:[];for(const it of other){const label=typeof it==='string'?it:typeof it?.name==='string'?it.name:typeof it?.id==='string'?it.id:null;if(!label)continue;const row=node('article','pb-item-card');row.append(node('span','pb-item-mark','✧'),node('div','',label.replace(/-/g,' ')));items.append(row);}
   root.append(items);host.replaceChildren(root);return;
  }
  const center=node('main','pb-catalogue'),head=node('header','pb-collection-head');
  head.append(node('h2','pb-category-heading',model.current.label),node('p','pb-subtle',count(model.current.owned,model.current.total)+' collected in this category'));
  const tools=node('div','pb-tools'),filters=node('div','pb-filters');filters.setAttribute('aria-label','Filter ownership');
  for(const [id,label] of [['all','All'],['owned','Owned'],['missing','Missing']]){const b=button('pb-pill',label,()=>filter({filter:id}));b.setAttribute('aria-pressed',String(selection.filter===id));filters.append(b);}
  const search=node('input','pb-search');search.type='search';search.placeholder='Find a pin…';search.setAttribute('aria-label','Search pins in category');search.value=selection.query;search.addEventListener('input',e=>filter({query:e.target.value}));tools.append(filters,search);head.append(tools);center.append(head);
  const sections=node('div','pb-series-list');
  for(const s of model.sections){const group=node('section','pb-series'),title=node('h3','pb-series-title');title.append(node('span','',s.name),node('small','',count(s.owned,s.total)));group.append(title);
   if(s.global?.total!==s.total)group.append(node('p','pb-series-global','Full series: '+count(s.global.owned,s.global.total)+' collected'));
   const grid=node('div','pb-grid');
   for(const e of s.items){const own=model.owned.has(e.id),b=button('pb-pin-card'+(!own?' pb-pin-missing':'')+(e.id===selected?' pb-pin-selected':''),'',()=>showPin(e.id));
    b.dataset.pinId=e.id;b.setAttribute('aria-pressed',String(e.id===selected));b.setAttribute('aria-label',e.name+' · '+(own?'Collected':'Missing'));b.append(pinArt(e,!own),node('strong','pb-pin-name',e.name));if(favorites.includes(e.id))b.append(node('span','pb-card-star',goldStar));if(displayed.has(e.id))b.append(node('span','pb-card-worn','Trade offer'));grid.append(b);
   }group.append(grid);sections.append(group);
  }
  if(!model.visible.length)sections.append(node('p','pb-empty','No '+(selection.filter==='owned'?'collected':selection.filter==='missing'?'missing':'matching')+' pins in this category.'));
  center.append(sections);const paging=node('footer','pb-paging'),prev=button('pb-page','‹ Prev',()=>filter({page:model.page-1})),next=button('pb-page','Next ›',()=>filter({page:model.page+1}));
  prev.disabled=model.page===0;next.disabled=model.page+1>=model.pageCount;paging.append(prev,node('span','',(model.page+1)+' / '+model.pageCount),next);center.append(paging);root.append(center);
  const detail=node('aside','pb-detail');detail.setAttribute('aria-label','Selected pin details');
  if(chosen){
   detail.append(pinArt(chosen,!isOwned),node('h2','pb-detail-name',chosen.name),badge(isOwned?'Collected':'Missing',isOwned?'pb-owned':'pb-missing-status'));
   const divider=node('div','pb-ornament','◆');detail.append(divider);
   const dl=node('dl','pb-meta');detailRow(dl,'Rarity',chosen.rarity);detailRow(dl,'Series',chosen.series);detailRow(dl,'Availability',AVAILABILITY[chosen.availability]||'Not currently obtainable');
   if(chosen.places.length)detailRow(dl,'Found at',chosen.places.join(' · '));
   if(chosen.prices.length)detailRow(dl,'Price',chosen.prices.map(p=>p.toLocaleString('en-GB')).join(' / ')+' Park Coins');
   if(chosen.release)detailRow(dl,'Release',chosen.release);
   detail.append(dl,node('p','pb-hint',describeAvailability(chosen)));
   if(chosen.treasureEligible&&chosen.availability!=='reward')detail.append(node('p','pb-treasure','May also appear in an eligible Rare Pirates Treasure chest.'));
   const actions=node('div','pb-detail-actions');
   const wear=button('pb-gold',pendingOffer===chosen.id?'Saving…':worn?'Remove trade offer':'Offer for trade',async()=>{if(!isOwned||pendingOffer||pendingFavorite)return;pendingOffer=chosen.id;render();try{await onToggleLanyard(chosen.id);}catch{onNotify('Trade offer could not be saved.');}finally{pendingOffer=null;if(root?.isConnected&&!disposed)render();}});
   wear.disabled=!isOwned||!!pendingOffer||!!pendingFavorite||chosen.pin.tradeable!==true||(!worn&&displayed.size>=15);
   const star=button('pb-outline',pendingFavorite===chosen.id?'Saving…':isFavorite?'★ Remove favourite':'☆ Set favourite',()=>favorite(chosen.id));
   star.disabled=!isOwned||!!pendingFavorite||!!pendingOffer||(!isFavorite&&favorites.length>=PINBOOK_FAVORITE_LIMIT);
   actions.append(wear,star);
   if(!isOwned)actions.append(node('small','pb-subtle','Collect this pin to wear or, if tradeable, offer it.'));
   else if(chosen.pin.tradeable!==true)actions.append(node('small','pb-subtle','This reward can be worn as a favourite, but cannot be traded.'));
   else if(!worn&&displayed.size>=15)actions.append(node('small','pb-subtle','Trade board full · remove an offer first.'));
   if(isOwned&&!isFavorite&&favorites.length>=PINBOOK_FAVORITE_LIMIT)actions.append(node('small','pb-subtle','All five favourites are filled. Remove one first.'));
   actions.append(button('pb-back-to-list','Back to collection',()=>scrollTo('.pb-catalogue')));detail.append(actions);
  }else detail.append(node('p','pb-empty','Choose a pin to view its artwork, rarity and how to collect it.'));
  root.append(detail);host.replaceChildren(root);
  const catalogue=root.querySelector('.pb-series-list');if(catalogue&&oldScroll)catalogue.scrollTop=oldScroll;
  if(focused){search.focus({preventScroll:true});try{search.setSelectionRange(caret,caret);}catch{}}
 }
 return {render,open(){disposed=false;keys=null;render();if(tab==='items')loadKeyCount();},dispose(){disposed=true;root?.remove();root=null;},get model(){return pinbookModel(entries(),getState?.()?.pins,selection);}};
}
