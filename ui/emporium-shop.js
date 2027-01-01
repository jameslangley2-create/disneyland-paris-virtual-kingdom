// Original, VMK-inspired shopping panel: real catalogue, no external artwork.
// Purchases delegate to the game's existing authoritative economy.
const E=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=String(txt);return n;};
const B=(cls,txt,fn)=>{const b=E('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b;};
const categories=[['rooms','Rooms'],['furnishings','Furnishings'],['pins','Pins'],['clothing','Clothing'],['posters','Posters'],['specials','Specials']];
const color=x=>/^#[a-f0-9]{6}$/i.test(x||'')?x:'#446c8c';
function clothingArt(item){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('class','vkshop-clothing-art');svg.setAttribute('aria-hidden','true');
 const c=color(item.color),s=item.style;
 if(item.slot==='hat'){
  if(s.includes('ears'))svg.innerHTML='<path d="M22 86Q10 38 50 39Q90 38 78 86" fill="none" stroke="#353041" stroke-width="10"/><circle cx="23" cy="28" r="22" fill="#343044" stroke="#d9bc77" stroke-width="2"/><circle cx="77" cy="28" r="22" fill="#343044" stroke="#d9bc77" stroke-width="2"/>'+(s==='rose ears'?'<path d="M31 37Q25 16 50 27Q75 16 69 37Q56 46 50 35Q44 46 31 37Z" fill="#b85169" stroke="#e4bd87" stroke-width="2"/>':'');
  else if(s==='safari')svg.innerHTML='<ellipse cx="50" cy="66" rx="46" ry="13" fill="#bda16c" stroke="#99734a" stroke-width="3"/><path d="M23 65L29 28Q50 10 71 28L77 65Z" fill="#e4c993" stroke="#99734a" stroke-width="2"/><path d="M25 57Q50 66 75 57" stroke="#745434" fill="none" stroke-width="8"/>';
  else {const h=s.includes('red')?'#ab3948':s.includes('green')?'#477b5d':s.includes('backwards')?'#487bad':'#253f65';svg.innerHTML='<path d="M14 64Q10 20 50 14Q88 20 89 64L85 74H28Z" fill="'+h+'" stroke="#c6af81" stroke-width="2"/><path d="M18 64Q43 53 74 73Q45 89 10 78Z" fill="'+h+'" stroke="#d8d6ca" stroke-width="2"/><path d="M50 15Q29 25 29 56" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>';}
 }else if(item.slot==='glasses'){svg.innerHTML='<path d="M7 38L16 44M84 44L93 38M45 46Q50 40 55 46" fill="none" stroke="#b49b62" stroke-width="5"/><rect x="10" y="39" width="34" height="28" rx="'+(s==='square'?5:14)+'" fill="#7d9bb9" fill-opacity="'+(s==='sunglasses'?.78:.25)+'" stroke="#d9bd7d" stroke-width="4"/><rect x="56" y="39" width="34" height="28" rx="'+(s==='square'?5:14)+'" fill="#7d9bb9" fill-opacity="'+(s==='sunglasses'?.78:.25)+'" stroke="#d9bd7d" stroke-width="4"/>';}
 else if(item.slot==='bottoms'){
  if(s==='skirt')svg.innerHTML='<path d="M30 14H70L92 85H8Z" fill="'+c+'" stroke="#d1b68b" stroke-width="2"/><path d="M30 14H70V23H30Z" fill="#493746"/><path d="M38 25L28 84M62 25L72 84" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>';
  else{const y=s==='shorts'?67:93;svg.innerHTML='<path d="M24 12H76L87 '+y+'H58L50 45L42 '+y+'H13Z" fill="'+c+'" stroke="#cabb98" stroke-width="2"/><path d="M24 20H76M50 21V35M24 31Q36 30 38 23M76 31Q64 30 62 23" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>';}
 }else if(item.slot==='shoes'){const h=s==='boots'?'#856447':s==='high tops'?'#a83349':'#ebe1cf';svg.innerHTML='<path d="M32 18H65L74 56L93 68V84H7V70L26 54Z" fill="'+h+'" stroke="#cbbd9c" stroke-width="2"/><path d="M7 73Q50 83 93 72V84H7Z" fill="#eeead8"/><path d="M35 32H64M34 42H67M33 52H70" stroke="#f8f0db" stroke-width="3"/>';}
 else {
  const jacket=['varsity','classic','royal','adventurer','field','hoodie'].includes(s);svg.innerHTML='<path d="M35 13L13 25L4 54L22 62L31 48V91H69V48L78 62L96 54L87 25L65 13Q50 25 35 13Z" fill="'+c+'" stroke="#dccca5" stroke-width="2"/><path d="M35 13Q50 28 65 13" fill="none" stroke="#efdfc2" stroke-width="4"/><path d="M31 87H69" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>'+(jacket?'<path d="M50 25V88M35 64L45 60M55 60L65 64" stroke="#d4c3a2" stroke-width="2" fill="none"/>':'')+(s==='letter'?'<text x="50" y="66" text-anchor="middle" font-family="Georgia" font-size="34" font-style="italic" fill="#fff1de">D</text>':s==='breton'?'<path d="M31 45H69M31 56H69M31 67H69M31 78H69" stroke="#f0e4cc" stroke-width="5"/>':'');
 }
 return svg;
}
let artSequence=0;
function art(item,renderPin,large=false){
 const box=E('span','vkshop-art');
 if(item.kind==='pin'||item.kind==='reward'){const markup=renderPin(item.id);if(typeof markup==='string'){box.innerHTML=markup;const suffix='-vkshop-'+(++artSequence);for(const node of box.querySelectorAll('[id]')){const old=node.id;node.id+=suffix;for(const ref of box.querySelectorAll('[fill],[stroke],[clip-path],[filter]'))for(const prop of ['fill','stroke','clip-path','filter'])if(ref.getAttribute(prop)==='url(#'+old+')')ref.setAttribute(prop,'url(#'+old+suffix+')');}}else if(markup instanceof Node)box.append(markup);}
 else if(item.kind==='clothing'){
  if(item.art){const img=E('img','vkshop-clothing-art');img.src=large&&item.detailArt?item.detailArt:item.art;img.alt=item.name;img.loading='lazy';img.decoding='async';img.style.objectFit='contain';box.append(img);}
  else box.append(clothingArt(item));
 }else box.textContent='✧';
 return box;
}
// Common physical shop catalogue. The UI never invents inventory or prices.
export function renderShopCatalogue({host,items,coins,selection,owned,renderPin,onBuy,pending=false,shopName="The Emporium",intro="",location="Main Street, U.S.A."}){
 if(!host||!Array.isArray(items)||!selection)throw Error("Shop catalogue missing");
 const root=E("section","vkshop vmk-catalogue"),banner=E("header","vkshop-banner");
 banner.append(E("span","vkshop-tag","VIRTUAL KINGDOM"),E("strong","vkshop-title","Shopping"),E("span","vkshop-intro",location));
 const wallet=E("div","vkshop-wallet");wallet.append(E("span","vkshop-coin","✧"),E("strong","",Math.max(0,Math.floor(coins)).toLocaleString("en-GB")),E("small","","Park Coins"));banner.append(wallet);root.append(banner);
 const tabs=E("nav","vkshop-tabs");tabs.setAttribute("aria-label","Shop categories");
 for(const [id,label] of categories){const b=B("vkshop-tab",label,()=>{selection.tab=id;selection.id=null;selection.page=0;draw();b.focus({preventScroll:true});});b.dataset.category=id;tabs.append(b);}
 root.append(tabs);
 const body=E("div","vkshop-body"),directory=E("aside","vkshop-directory"),detail=E("section","vkshop-detail"),browse=E("section","vkshop-browse"),grid=E("div","vkshop-items"),pager=E("div","vkshop-pager");
 directory.append(E("div","vkshop-directory-label","CURRENT SHOP"),E("strong","vkshop-store-name",shopName),E("p","vkshop-store-intro",intro),E("span","vkshop-location",location));
 grid.setAttribute("aria-label","Shop items");browse.append(E("div","vkshop-collection","MERCHANDISE"),grid,pager);body.append(directory,detail,browse);root.append(body);
 const footer=E("footer","vkshop-footer");footer.append(E("span","","Collect your favourite souvenirs."),E("span","vkshop-credit","YOUR CREDIT  ✧ "+Math.max(0,Math.floor(coins)).toLocaleString("en-GB")));root.append(footer);
 function draw(){
  for(const b of tabs.children)b.setAttribute("aria-pressed",String(b.dataset.category===selection.tab));
  const filtered=items.filter(i=>selection.tab==="specials"?i.featured:selection.tab==="pins"?i.kind==="pin":selection.tab==="clothing"?i.kind==="clothing":false);
  const pages=Math.max(1,Math.ceil(filtered.length/9));
  selection.page=Math.min(pages-1,Math.max(0,Number.isInteger(selection.page)?selection.page:0));
  const current=filtered.slice(selection.page*9,(selection.page+1)*9);
  if(!current.some(i=>i.id===selection.id))selection.id=current[0]?.id??null;
  grid.replaceChildren();detail.replaceChildren();pager.replaceChildren();
  browse.querySelector(".vkshop-collection").textContent=categories.find(c=>c[0]===selection.tab)[1].toUpperCase()+" · "+filtered.length+" ITEM"+(filtered.length===1?"":"S");
  if(!filtered.length){const future=["rooms","furnishings","posters"].includes(selection.tab);
   const empty=E("div","vkshop-empty");empty.append(E("span","","✧"),E("strong","",future?"Coming soon":"No items in this category"),E("p","",future?"This collection will open in a future update.":"Try another category at this shop."));grid.append(empty);
   detail.append(E("div","vkshop-preview vkshop-empty-preview","✦"),E("span","vkshop-category",future?"FUTURE COLLECTION":"CURRENT SHOP"),E("h3","",categories.find(c=>c[0]===selection.tab)[1]),E("p","vkshop-description",future?"Not for purchase yet.":"Choose Pins or another category."));
   return;
  }
  for(const item of current){const card=B("vkshop-card","",()=>{selection.id=item.id;draw();[...grid.children].find(c=>c.dataset.item===item.id)?.focus({preventScroll:true});});
   card.setAttribute("aria-pressed",String(item.id===selection.id));card.setAttribute("aria-label",item.name);card.dataset.item=item.id;
   card.append(art(item,renderPin),E("span","vkshop-card-name",item.name),E("small","vkshop-card-price",owned(item)?"Owned":item.kind==="reward"?"Visit reward":item.price+" ✧"));grid.append(card);
  }
  const prev=B("vkshop-page-button","‹",()=>{selection.page--;selection.id=null;draw();});prev.disabled=selection.page===0;prev.setAttribute("aria-label","Previous page");
  const next=B("vkshop-page-button","›",()=>{selection.page++;selection.id=null;draw();});next.disabled=selection.page===pages-1;next.setAttribute("aria-label","Next page");
  pager.append(prev,E("span","vkshop-page-label","Page "+(selection.page+1)+" / "+pages),next);
  const item=current.find(i=>i.id===selection.id);if(!item)return;
  const preview=E("div","vkshop-preview");preview.dataset.preview=item.id;preview.append(art(item,renderPin,true));
  detail.append(preview,E("span","vkshop-category",item.kind==="reward"?"FIRST VISIT REWARD":item.kind==="pin"?(item.rarity||"COLLECTIBLE PIN"):"CLOTHING"),E("h3","vkshop-selected-name",item.name),E("p","vkshop-description",item.detail||"A keepsake for your Virtual Kingdom collection."));
  if(item.kind==="reward"){detail.append(E("div","vkshop-reward",owned(item)?"Already in your collection":"Speak to Esmeralda at the fortune cabinet for this pin and 50 Park Coins."));return;}
  detail.append(E("div","vkshop-selected-price",item.price.toLocaleString("en-GB")+" Park Coins"));
  const status=owned(item)?"OWNED":pending?"Purchasing…":coins<item.price?"NOT ENOUGH COINS":"BUY";
  const buy=B("vkshop-buy",status,()=>onBuy(item));buy.disabled=owned(item)||pending||coins<item.price;buy.dataset.buy=item.id;if(item.kind==="clothing")buy.dataset.wear=item.id;else buy.dataset.buyItem=item.id;detail.append(buy);
 }
 if(!categories.some(c=>c[0]===selection.tab))selection.tab="pins";
 host.replaceChildren(root);draw();
}
export function renderEmporiumShop(options){return renderShopCatalogue({...options,shopName:"The Emporium",intro:"Rare treasures · Park classics · Magical keepsakes",location:"Main Street, U.S.A."});}
