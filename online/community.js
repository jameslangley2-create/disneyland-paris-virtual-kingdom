// Social card data never grants ownership or privileges. Only catalogue art
// and fixed shapes use markup. Names, chat and receipt fields are plain text.
import {pinCatalog,pinById,pinArtwork} from '../models/pins/catalogue.js?v=outfit-knight-0049';
import {isRetiredPin} from '../models/pins/buyable-collection.js?v=pin-retirement1';
const el=(tag,cls,text)=>{
 const n=document.createElement(tag);n.className=cls;
 if(text!=null)n.textContent=text;return n;
};
function button(label,action,cls='vk-card-button',aria=label){
 const b=el('button',cls,label);b.type='button';b.setAttribute('aria-label',aria);
 b.addEventListener('click',action);return b;
}
export const eligible=id=>pinById(id)?.tradeable===true&&!isRetiredPin(id);
const pinName=id=>pinById(id)?.name||'Unknown pin';
const rarity=id=>pinById(id)?.rarity||'Unavailable';
export function pinIcon(id){
 const pin=pinById(id),icon=el('span','vk-trade-art');
 icon.setAttribute('aria-hidden','true');
 if(pin){
  icon.addEventListener('error',()=>{
   icon.textContent=pin.name.split(/\s+/).slice(0,2).map(word=>word[0]).join('');
   icon.classList.add('vk-trade-initials');
  },{capture:true,once:true});
  icon.innerHTML=pinArtwork(pin,'small');
 }
 return icon;
}
export function pinPreview(id){
 const detail=el('div','vk-pin-preview');
 detail.setAttribute('role','status');
 detail.append(pinIcon(id),el('strong','',pinName(id)+' · '+rarity(id)));
 return detail;
}
function pinTile(id,label,action){
 if(!id)return el('span','vk-card-tile empty');
 const tile=button('',action,'vk-card-tile',label+' '+pinName(id));
 tile.title=pinName(id)+' · '+rarity(id);tile.append(pinIcon(id));
 return tile;
}
function pinRow(ids,label,onInspect){
 const rack=el('div','vk-card-row');rack.setAttribute('role','group');rack.setAttribute('aria-label',label);
 for(let i=0;i<5;i++){
  const id=ids?.[i];
  rack.append(pinTile(id,label,()=>onInspect(id)));
 }
 return rack;
}
function badge(kind,desc,text){
 const n=el('span','vk-medal '+kind,text);
 n.title=desc;n.setAttribute('role','img');n.setAttribute('aria-label',desc);return n;
}
function portrait(look={}){
 const safe=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;
 const n=badge('portrait','Character portrait');
 const hair=safe(look.hair,'#583726'),skin=safe(look.skin,'#f1c7a5'),shirt=safe(look.outfit,'#256dcd');
 const glasses=look.glasses&&look.glasses!=='none';
 n.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true">'+
  '<path d="M6 69 Q9 48 32 48 T58 69" fill="'+shirt+'" stroke="#261846" stroke-width="2"/>'+
  '<path d="M24 52L32 60L40 52" fill="none" stroke="#fffdde" stroke-width="3"/>'+
  '<path d="M14 29Q6 26 10 35L15 39C18 57 46 57 49 39L54 35Q58 26 50 29Q52 8 32 9T14 29" stroke="#62371c" stroke-width="2" fill="'+skin+'"/>'+
  (look.hairStyle==='bald'?'':'<path d="M13 33Q2 13 18 10Q28 -1 46 5L43 8Q61 11 50 33L46 22L37 18L25 24L27 19L19 22Z" fill="'+hair+'" stroke="#342139" stroke-width="2"/><path d="M18 14Q26 6 35 9" stroke="#fff6" stroke-width="3" fill="none" stroke-linecap="round"/>')+
  '<g fill="#352432"><ellipse cx="24" cy="32" rx="2.5" ry="3.5"/><ellipse cx="40" cy="32" rx="2.5" ry="3.5"/></g>'+
  (glasses?'<g stroke="#231d35" stroke-width="2" fill="#83c9ff33"><circle cx="23" cy="32" r="7"/><circle cx="41" cy="32" r="7"/><path d="M30 31H34"/></g>':'')+
  '<path d="M26 41Q32 47 38 41" fill="none" stroke="#893934" stroke-width="2" stroke-linecap="round"/></svg>';
 return n;
}
function heading(name,exit,help){
 const top=el('div','vk-card-head'),title=el('h2','',name);title.title=name;
 top.append(button(help?'?':'‹',help||exit,'vk-card-square',help?'About this card':'Go back'),title,
  button('×',exit,'vk-card-square','Close social panel'));
 return top;
}
function panelNote(text){const n=el('p','vk-card-note',text);n.setAttribute('role','status');return n;}
export function guestCard({name,profile,loading,unavailable,exit,back,trade,friend,view,ignore,report,edit,history}){
 const board=profile?.board,own=!!edit;
 const card=el('article','vk-card'),tools=el('div','vk-card-tools'),info=el('div','vk-card-info');
 const favorites=profile?.favoritePins||[];
 const reset=()=>{info.replaceChildren();info.hidden=true;};
 const reveal=(...nodes)=>{
  info.hidden=false;info.replaceChildren(button('×',reset,'vk-card-square','Close details'),...nodes);
  info.querySelector('button').focus({preventScroll:true});
 };
 const help=()=>reveal(el('strong','','About this card'),panelNote('The gold badge counts favourites. The purple star marks a collector. Arrows mean a completed trade.'),
  panelNote('Tap a pin to look closer. A wish or offer is only a suggestion. Both players still have to confirm a trade.'),
  panelNote(own?'Set favourites in your Pinbook. Edit your card to choose wishes, offers and room sharing.':'Ignore blocks this player. You can undo it in the Blocked tab.'));
 const medals=el('div','vk-card-medals');
 const status=el('div','vk-card-status');
 const open=board?.trading&&board?.accepts;
 const line=loading?'Loading card…':unavailable?'Away from this room':!board?'Park guest':!board.trading?'Trading unavailable':open?'Open to trades':'Trade invites paused';
 medals.append(portrait(profile?.avatar),board?.trader?badge('trader','Completed a trade','⇄'):badge('collector','Pin collector','★'),
  badge('gold',favorites.length+' favourite pins',favorites.length));
 status.append(el('strong',open?'ready':'',line),
  el('span','',board?.wanted?.length?'Looking for '+pinName(board.wanted[0]):board?.offering?.length?'Offering '+pinName(board.offering[0]):unavailable?'Come closer to view their pins.':loading?'Checking pin shelves…':'Tap a pin for a closer look.'));
 medals.append(status);card.append(heading(name,exit,help),medals);
 for(const [title,kind,pins] of [['Favourites','favourites',favorites],['Wishlist','wishlist',board?.wanted],['For trade','offering',board?.offering]]){
  card.append(el('h3','vk-card-strip '+kind,title),pinRow(pins,title,id=>reveal(pinPreview(id))));
 }
 if(board?.offering?.length>5)card.append(button('View all '+board.offering.length+' offered pins',()=>{
  const rows=el('div','vk-card-offers-detail');
  for(let i=0;i<board.offering.length;i+=5)rows.append(pinRow(board.offering.slice(i,i+5),'For trade',id=>reveal(pinPreview(id))));
  reveal(el('strong','','Offered pins'),rows);
 },'vk-card-return'));
 if(own){
  tools.append(button('Edit my card',edit,'vk-card-button wide green'),button('Trade history',history),button('Friends',back));
 }else{
  const action=button(friend.label,friend.run,'vk-card-button wide green');
  action.disabled=friend.disabled;
  const tradeButton=trade||button('Trade',()=>{});
  if(!trade||trade.textContent==='Trade pins'){
   tradeButton.setAttribute('aria-label','Trade pins');tradeButton.textContent='Trade';
   tradeButton.disabled=!trade||tradeButton.disabled||board?.accepts===false;
  }
  tradeButton.className='vk-card-button green';
  const character=button('View character',view.run,'vk-card-button vk-social-character-button','View Character: '+name);
  character.disabled=view.disabled;
  const block=button('Ignore',ignore.run,'vk-card-button red');block.disabled=ignore.disabled;
  const reportButton=button('Report',()=>reveal(...report()),'vk-card-button red');
  tools.append(action,tradeButton,reportButton,block,character);
  card.append(button('‹  Back to online players',back,'vk-card-return','Back to online players'));
 }
 reset();card.insertBefore(tools,card.querySelector('.vk-card-return'));card.append(info);
 return card;
}

// A view lifetime token prevents a slow save or receipt response from reopening
// a dismissed page, replacing an editor or leaking between signed-in sessions.
export function createMyCard({request,getSelfProfile,getPins,back,close,say}){
 const view=el('section','vk-my-card');
 let epoch=0;
 function reset(){epoch++;view.replaceChildren();view.scrollTop=0;}
 function page(title,body,goBack){
  reset();
  const top=heading(title,close);
  top.firstChild.replaceWith(button('‹',goBack,'vk-card-square','Go back'));
  view.append(top,body);
 }
 async function show(){
  const content=panelNote('Loading your card…');
  page('My card',content,back);
  const token=epoch,board=await request('card');
  if(token!==epoch)return;
  if(!board){content.textContent='Your card is unavailable. Reconnect to the park and try again.';return;}
  const profile=getSelfProfile();
  view.replaceChildren(guestCard({name:profile?.avatar?.name||'My card',profile:{...profile,board},
   edit:()=>edit(board),history,exit:close,back}));
 }
 async function history(){
  const list=el('div','vk-card-receipts');page('Trade history',list,show);
  list.append(panelNote('Checking completed trades…'));
  const token=epoch,data=await request('history');
  if(token!==epoch)return;
  if(!data?.history?.length){
   list.replaceChildren(panelNote(data?'No completed trades yet.':'Trade history is unavailable. Try again later.'));return;
  }
  list.replaceChildren(panelNote('Your last 20 completed trades. Only you can see this list.'));
  for(const entry of data.history){
   const box=el('article','vk-receipt'),preview=el('div','');
   const when=new Date(entry.at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
   box.append(el('strong','',entry.nickname),el('time','',when));
   for(const [label,ids] of [['You gave',entry.gave],['You received',entry.received]]){
    box.append(el('h3','vk-card-strip',label),pinRow(ids,label,id=>preview.replaceChildren(pinPreview(id))));
   }
   box.append(preview);list.append(box);
  }
 }
 function edit(board){
  const draft={wanted:[...board.wanted],offering:[...board.offering]},owned=new Set(getPins());
  const container=el('div','vk-card-editor'),tabs=el('div','vk-card-switch'),search=el('input','vk-social-input');
  const hint=panelNote(''),choices=el('div','vk-card-choices'),message=panelNote(''),picks=el('div','');
  page('Edit my card',container,show);
  const token=epoch;
  search.type='search';search.placeholder='Find a pin';search.setAttribute('aria-label','Find a pin');
  let shelf='wanted',busy=false;
  const all=Object.keys(pinCatalog).filter(eligible).sort((a,b)=>pinName(a).localeCompare(pinName(b)));
  function refresh(){
   const ids=draft[shelf],wanted=shelf==='wanted',filter=search.value.trim().toLowerCase();
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.shelf===shelf));
   const limit=wanted?5:15;
   hint.textContent=(wanted?'Pins you want':'Pins you own')+' · '+ids.length+' of '+limit+' selected';
   picks.replaceChildren(pinRow(ids.slice(0,5),'Remove',id=>toggle(id)));
   if(!wanted)for(let i=5;i<ids.length;i+=5)picks.append(pinRow(ids.slice(i,i+5),'Remove',id=>toggle(id)));
   const matches=all.filter(id=>owned.has(id)!==wanted&&pinName(id).toLowerCase().includes(filter));
   choices.replaceChildren();
   if(!matches.length)choices.append(panelNote(wanted?'No matching pins.':'No matching tradeable pins in your Pinbook.'));
   // Use incremental pages to avoid mounting hundreds of catalogue images.
   let i=0;
   function more(){
    for(const end=Math.min(i+20,matches.length);i<end;i++){
     const id=matches[i],tile=pinTile(id,'Select',()=>toggle(id));
     tile.append(el('span','',pinName(id)));tile.setAttribute('aria-pressed',String(ids.includes(id)));
     tile.disabled=busy||(ids.length>=limit&&!ids.includes(id));choices.append(tile);
    }
    if(i<matches.length){
     const next=button('More pins',()=>{next.remove();more();});choices.append(next);
    }
   }
   more();
  }
  function toggle(id){
   if(busy)return;
   const ids=draft[shelf],index=ids.indexOf(id);
   if(index!==-1)ids.splice(index,1);else if(ids.length<(shelf==='wanted'?5:15))ids.push(id);
   refresh();message.textContent='';
  }
  for(const [key,label] of [['wanted','Wishlist'],['offering','For trade']]){
   const btn=button(label,()=>{if(shelf!==key){shelf=key;search.value='';choices.scrollTop=0;refresh();}});
   btn.dataset.shelf=key;tabs.append(btn);
  }
  search.addEventListener('input',()=>{choices.scrollTop=0;refresh();});
  container.append(tabs,hint,picks,search,choices,message);
  function check(label,checked){
   const row=el('label','vk-card-check'),input=el('input','');input.type='checkbox';input.checked=checked;
   row.append(input,el('span','',label));container.append(row);return input;
  }
  const accepts=check('Accept new trade requests',board.accepts),sharing=check('Let friends see and join my room',board.sharing);
  const controls=el('div','vk-card-switch'),cancel=button('Cancel',show,'vk-card-button red');
  const save=button('Save card',async()=>{
   if(busy)return;
   busy=true;cancel.disabled=save.disabled=sharing.disabled=accepts.disabled=true;
   message.textContent='Saving…';
   const result=await request('save',{p_wanted:draft.wanted,p_offering:draft.offering,p_accepts:accepts.checked,p_sharing:sharing.checked});
   if(token!==epoch)return;
   if(result){say('Card saved.');show();return;}
   busy=false;cancel.disabled=save.disabled=sharing.disabled=accepts.disabled=false;refresh();
   message.textContent='Could not save. Check your connection and pin ownership.';
  },'vk-card-button green');
  controls.append(save,cancel);container.append(controls);refresh();
 }
 return {view,show,reset};
}
