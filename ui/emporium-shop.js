// Original, VMK-inspired shopping panel: real catalogue, no external artwork.
// Purchases delegate to the game's existing authoritative economy.
const E=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=String(txt);return n;};
const B=(cls,txt,fn)=>{const b=E('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b;};
const categories=[['specials','Specials','✦'],['pins','Pins','◈'],['clothing','Clothing','♧'],['furnishings','Furnishings','⌂']];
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
function art(item,renderPin){
 const box=E('span','vkshop-art');
 if(item.kind==='pin'||item.kind==='reward'){const markup=renderPin(item.id);if(typeof markup==='string'){box.innerHTML=markup;const suffix='-vkshop-'+(++artSequence);for(const node of box.querySelectorAll('[id]')){const old=node.id;node.id+=suffix;for(const ref of box.querySelectorAll('[fill],[stroke],[clip-path]'))for(const prop of ['fill','stroke','clip-path'])if(ref.getAttribute(prop)==='url(#'+old+')')ref.setAttribute(prop,'url(#'+old+suffix+')');}}else if(markup instanceof Node)box.append(markup);}
 else if(item.kind==='clothing')box.append(clothingArt(item));else box.textContent='✧';
 return box;
}
export function renderEmporiumShop({host,items,coins,selection,owned,renderPin,onBuy,pending=false}){
 if(!host||!Array.isArray(items))throw Error('Emporium catalogue missing');
 const root=E('section','vkshop');const banner=E('header','vkshop-banner');
 banner.append(E('span','vkshop-tag','✦  SHOP OF FORTUNES  ✦'),E('div','vkshop-intro','Rare treasures • Park classics • Magical keepsakes'));
 const wallet=E('div','vkshop-wallet');wallet.append(E('span','vkshop-coin','✧'),E('strong','',Math.max(0,Math.floor(coins)).toLocaleString('en-GB')),E('small','','Park Coins'));banner.append(wallet);root.append(banner);
 const tabs=E('nav','vkshop-tabs');tabs.setAttribute('aria-label','Emporium shop categories');for(const [id,label,icon] of categories){const b=B('vkshop-tab',icon+'  '+label,()=>{selection.tab=id;selection.id=null;draw();});b.dataset.category=id;tabs.append(b);}
 root.append(tabs);
 const body=E('div','vkshop-body'),grid=E('div','vkshop-items'),detail=E('div','vkshop-detail');grid.setAttribute('aria-label','Shop items');body.append(grid,detail);root.append(body);
 function draw(){
  for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.category===selection.tab));
  const filtered=items.filter(i=>selection.tab==='specials'?i.featured:selection.tab==='pins'?i.kind==='pin':selection.tab==='clothing'?i.kind==='clothing':false);
  if(!filtered.some(i=>i.id===selection.id))selection.id=filtered[0]?.id??null;
  grid.replaceChildren();detail.replaceChildren();
  if(!filtered.length){const empty=E('div','vkshop-empty');empty.append(E('span','','♜'),E('strong','','Guest room furnishings'),E('p','','Collect furniture and decorate your own room when guest rooms open.'));grid.append(empty);detail.append(E('div','vkshop-empty','Future collection · Coming soon'));return;}
  for(const item of filtered){const card=B('vkshop-card','',()=>{selection.id=item.id;draw();[...grid.children].find(c=>c.dataset.item===item.id)?.focus({preventScroll:true});});
   card.setAttribute('aria-pressed',String(item.id===selection.id));card.setAttribute('aria-label',item.name);card.dataset.item=item.id;
   card.append(art(item,renderPin),E('span','vkshop-card-name',item.name),E('small','vkshop-card-price',owned(item)?'Owned':item.kind==='reward'?'Visit reward':item.price+' ✧'));grid.append(card);
  }
  const item=filtered.find(i=>i.id===selection.id);if(!item)return;
  const preview=E('div','vkshop-preview');preview.append(art(item,renderPin));detail.append(preview,E('span','vkshop-category',item.kind==='reward'?'FIRST VISIT REWARD':item.kind==='pin'?'COLLECTIBLE PIN':'CLOTHING'),E('h3','',item.name),E('p','vkshop-description',item.detail||'A magical keepsake for your Virtual Kingdom collection.'));
  if(item.kind==='reward'){detail.append(E('div','vkshop-reward',owned(item)?'Already in your collection':'Speak to Esmeralda in the central fortune cabinet to receive this pin and 40 Park Coins.'));return;}
  const status=owned(item)?'OWNED':pending?'Purchasing…':coins<item.price?'Not enough coins':'BUY · '+item.price+' ✧';
  const buy=B('vkshop-buy',status,()=>onBuy(item));buy.disabled=owned(item)||pending||coins<item.price;buy.dataset.buy=item.id;if(item.kind==='clothing')buy.dataset.wear=item.id;else buy.dataset.buyItem=item.id;detail.append(buy);
 };
 if(!categories.some(c=>c[0]===selection.tab))selection.tab='specials';
 host.replaceChildren(root);draw();
}
