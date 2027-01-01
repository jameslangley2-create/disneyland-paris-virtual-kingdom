// One exchange per person. Only the server's next snapshot can change the
// offer on screen. No local transfer, speculative confirmations or auto-retry.
import {pinById,pinArtwork} from '../models/pins/catalogue.js?v=outfit-knight-0049';
import {isRetiredPin} from '../models/pins/buyable-collection.js?v=pin-retirement1';
const eligible=id=>pinById(id)?.tradeable===true&&!isRetiredPin(id);
const messages={
 busy:'One of you already has a trade in progress.',
 rate_limited:'Wait a few seconds before sending another invitation.',
 invalid:'That pin or action isn’t available. Check your offer.',
 changed:'The offer changed. Check both sides again.',
 conflict:'A pin is already owned or no longer available. Edit the offers.',
 unavailable:'Trading requires both players to be in the same room.',
 unknown:'Connection interrupted. Check the current trade and your Pinbook before trying again.',
 expired:'The trade expired or someone left the room.'
};
const timeLeft=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');

const kinds=['All pins','Open','Limited','Special'];
function category(id){
 const rarity=pinById(id)?.rarity||'';
 return rarity==='Open Edition'?'Open':rarity.includes('Limited')?'Limited':'Special';
}

export function createPinTrading({el,button,tradeAction,getPins,open,close,isOpen,say,toast,openChat,friendAction,friendState}){
 const view=el('section','vk-trade'),notice=button('','vk-trade-notice',()=>open());
 view.hidden=notice.hidden=true;
 notice.setAttribute('aria-live','polite');
 const tabs=el('nav','vk-trade-tabs'),body=el('div','vk-trade-body'),footer=el('div','vk-trade-footer');
 const scroll=el('div','vk-trade-scroll'),clock=el('span','vk-trade-clock'),chat=el('section','vk-trade-chat');
 tabs.setAttribute('aria-label','Filter your pins');
 clock.title='Time left to trade';
 scroll.append(body,chat);
 // A mobile keyboard can shorten the dialog after the input already has focus.
 new ResizeObserver(()=>{
  if(chat.contains(document.activeElement))scroll.scrollTop=scroll.scrollHeight;
 }).observe(scroll);
 view.append(tabs,scroll,footer);
 let trade=null,allowed=false,online=false,busy=false,session=0,signature='',checked=false,seenReceipt=null;
 let pinFocus=null,filter=kinds[0],help=false,chatKey='',inspected=null;
 const current=()=>trade&&trade.phase!=='completed';
 const actionButton=(label,op,disabled=false)=>{
  const b=button(label,'vk-trade-action',()=>run(op));
  b.dataset.tradeAction=op;b.disabled=busy||!online||disabled;
  return b;
 };

 // The native scroll areas also accept swipes, wheels, keyboard and the two arrow controls.
 function tray(name,content){
  const box=el('div','vk-trade-tray'),rail=el('div','vk-trade-rail');
  const track=el('div','vk-trade-track'),thumb=el('span');
  const arrow=(dir,label)=>button('','vk-trade-arrow',()=>{
   content.scrollBy(0,dir*content.clientHeight);
  },'Scroll '+name+' '+label);
  const up=arrow(-1,'up'),down=arrow(1,'down');
  content.tabIndex=0;content.setAttribute('aria-label',name);
  track.append(thumb);rail.append(up,track,down);box.append(content,rail);
  function sync(){
   const max=content.scrollHeight-content.clientHeight;
   up.disabled=content.scrollTop<1;down.disabled=content.scrollTop>=max-1;
   const size=Math.max(20,100*content.clientHeight/(content.scrollHeight||1));
   thumb.style.height=size+'%';
   thumb.style.top=(max>0?(100-size)*content.scrollTop/max:0)+'%';
  }
  function seek(event){
   const rect=track.getBoundingClientRect(),h=thumb.offsetHeight;
   if(rect.height>h)content.scrollTop=(event.clientY-rect.top-h/2)/(rect.height-h)*(content.scrollHeight-content.clientHeight);
  }
  track.addEventListener('pointerdown',e=>{track.setPointerCapture(e.pointerId);seek(e);});
  track.addEventListener('pointermove',e=>{if(track.hasPointerCapture(e.pointerId))seek(e);});
  content.addEventListener('scroll',sync,{passive:true});
  new ResizeObserver(sync).observe(content);
  return {box,sync};
 }
 const log=el('div','vk-trade-log'),messagesTray=tray('room messages',log);
 log.setAttribute('role','log');
 const chatHead=el('div','vk-trade-chat-head');
 chatHead.append(el('strong','','Room chat'),el('span','','Everyone here can see this'),
  button('Open chat','vk-trade-history',openChat,'Open room chat to report or block'));
 chat.append(chatHead,messagesTray.box);
 function setMessages(rows){
  const key=JSON.stringify(rows);
  if(chatKey===key)return;
  const end=!chatKey||log.scrollHeight-log.scrollTop-log.clientHeight<8,top=log.scrollTop;
  chatKey=key;log.replaceChildren();
  if(!rows.length)log.append(el('p','vk-trade-quiet','No messages in this room yet.'));
  for(const row of rows){
   const line=el('p');
   line.append(el('strong','',row.name+': '),document.createTextNode(row.text));
   log.append(line);
  }
  log.scrollTop=end?log.scrollHeight:top;messagesTray.sync();
 }
 const grid=el('div','vk-trade-grid'),inventoryTray=tray('your selected trade offers',grid);
 const filters=kinds.map(kind=>button(kind,'vk-trade-tab',()=>{
  filter=kind;help=false;inspected=null;draw();grid.scrollTop=0;inventoryTray.sync();
 }));
 const helpButton=button('?','vk-trade-help-button',()=>{help=!help;inspected=null;draw();},'How to trade');
 tabs.append(...filters,helpButton);

 function art(id){
  const pin=pinById(id),icon=el('span','vk-trade-art');
  icon.setAttribute('aria-hidden','true');
  // Artwork only comes from the local catalogue. Player text never uses HTML.
  if(pin){
   icon.addEventListener('error',()=>{
    icon.textContent=pin.name.split(/\s+/).slice(0,2).map(word=>word[0]).join('');
    icon.classList.add('vk-trade-initials');
   },{capture:true,once:true});
   icon.innerHTML=pinArtwork(pin,'small');
  }
  return icon;
 }
 function pinName(id){return pinById(id)?.name||'Unknown pin';}
 function describe(id){return pinName(id)+' · '+(pinById(id)?.rarity||'Unavailable');}
 function tip(text){
  const hint=el('p','vk-trade-tip',text);hint.setAttribute('role','status');return hint;
 }
 function inventory(pins,warning){
  const matches=pins.filter(id=>filter===kinds[0]||category(id)===filter);
  const guide=el('div','vk-trade-guide');
  const prompt=!pins.length?'No selected trade offers. Choose available pins in Lanyard before trading.':!matches.length?'No pins in this category.':
   trade.mine.length===5?'Five selected. Tap a ticked pin to remove it.':'Choose up to five pins to trade.';
  const caption=el('span','',prompt);
  guide.append(caption,clock);body.append(guide);
  filters.forEach((b,i)=>b.setAttribute('aria-pressed',String(!help&&kinds[i]===filter)));
  helpButton.setAttribute('aria-expanded',String(help));
  if(help){
   const notes=el('div','vk-trade-help');
   notes.append(el('strong','','How to trade'),
    el('p','','Tap a pin to add it. Tap it again to remove it. Tap an offered pin to see its name and rarity.'),
    el('p','','Lock both offers, check the lists, then both confirm. Changes reset both approvals.'),
    el('p','','The × hides this window. Stop trading cancels the swap. Chat is public. Never share personal details.'));
   body.append(notes);
  }else{
   grid.replaceChildren();
   for(const id of matches){
    const selected=trade.mine.includes(id);
    const toggle=button('','vk-trade-pick',()=>{
     pinFocus=id;inspected=null;
     run('offer',{pins:selected?trade.mine.filter(k=>k!==id):[...trade.mine,id]});
    },(selected?'Remove ':'Offer ')+pinName(id));
    toggle.title=describe(id);toggle.dataset.pin=id;
    toggle.setAttribute('aria-pressed',String(selected));
    toggle.disabled=busy||!online||(!selected&&trade.mine.length>=5);
    toggle.append(art(id));
    for(const evt of ['pointerenter','focus'])toggle.addEventListener(evt,()=>{caption.textContent=describe(id);});
    for(const evt of ['pointerleave','blur'])toggle.addEventListener(evt,()=>{caption.textContent=prompt;});
    grid.append(toggle);
   }
   for(let i=matches.length;i<Math.max(14,Math.ceil(matches.length/7)*7);i++)grid.append(el('span','vk-trade-slot'));
   body.append(inventoryTray.box);
  }
  if(warning)body.append(tip(warning));
 }
 function offer(ids,mine,canLock){
  const column=el('section','vk-trade-column'),rack=el('div','vk-trade-rack');
  const label=mine?'You are offering':trade.peer.nickname+' is offering';
  const heading=el('h3','',label);heading.title=label;column.append(heading);
  for(const id of ids){
   const tile=button('','vk-trade-tile',()=>{
    inspected=inspected===id?null:id;draw();
   },'Inspect '+pinName(id));
   tile.dataset.inspect=id;tile.title=describe(id);
   tile.setAttribute('aria-pressed',String(inspected===id));tile.append(art(id));rack.append(tile);
  }
  for(let i=ids.length;i<5;i++)rack.append(el('span','vk-trade-tile'));
  const count=el('span','vk-trade-total',ids.length+' / 5');
  count.setAttribute('aria-label',ids.length+' of 5 pins');rack.append(count);
  let state;
  if(mine){
   state=actionButton('Lock offer','lock',!canLock);
   state.title=canLock?'Lock these pins for review':'Both players need an eligible offer';
  }else{
   state=el('span','',trade.peerLocked?'Offer locked':'Choosing pins');
   state.classList.toggle('is-locked',trade.peerLocked);
  }
  state.classList.add('vk-trade-lock');column.append(rack,state);
  return column;
 }
 function reviewColumn(label,ids,state){
  const col=el('section','vk-trade-receipt');
  col.append(el('h3','',label));
  for(const id of ids){
   const row=el('div','vk-trade-row'),info=el('div');
   info.append(el('strong','',pinName(id)),el('small','',pinById(id)?.rarity||'Unavailable'));
   row.append(art(id),info);col.append(row);
  }
  if(state)col.append(el('span','vk-trade-state',state));
  return col;
 }
 function friendButton(friend){
  if(!friendAction||friend==='blocked')return;
  const label={incoming:'Accept friend',outgoing:'Request sent',accepted:'Friends',pending:'Sending…'}[friend]||'Add friend';
  const peerId=trade.peer.id;
  const add=button(label,'vk-trade-action',()=>friendAction(peerId,friend==='incoming'?'accept':'request'));
  add.disabled=!online||!!friend&&friend!=='incoming';
  footer.append(add);
 }
 function draw(force=false){
  const t=trade;
  notice.hidden=!current()||isOpen()||!online;
  if(!notice.hidden){
   const label=t.phase==='invited'&&t.incoming?t.peer.nickname+' wants to trade · Review':'Trade with '+t.peer.nickname+' · Open';
   if(notice.textContent!==label)notice.textContent=label;
  }
  if(!isOpen())return;
  clock.textContent=t?timeLeft(t.seconds):'';
  const pins=[...new Set(getPins?.()||[])].filter(eligible);
  const friend=t&&friendState?.(t.peer.id);
  const key=JSON.stringify([t&&{...t,seconds:0},online,busy,pins,filter,help,inspected,friend]);
  if(!force&&key===signature)return;
  signature=key;
  const top=scroll.scrollTop,gridTop=grid.scrollTop,active=document.activeElement?.dataset;
  const showInventory=t?.phase==='open'&&!t.locked;
  tabs.hidden=!showInventory;chat.hidden=t?.phase!=='open';
  body.replaceChildren();footer.replaceChildren();
  if(!t){
   body.append(tip(busy?'Checking the trade…':'This trade has closed. You can start another from a nearby player’s menu.'));
   footer.append(button('Done','vk-trade-action',close));return;
  }
  const done=t.phase==='completed',both=t.locked&&t.peerLocked;
  if(!showInventory){
   const heading=el('div','vk-trade-subtitle');
   heading.append(el('strong','',done?'Trade complete':t.phase==='invited'?'Trade invitation':'Review with '+t.peer.nickname));
   if(!done)heading.append(clock);
   body.append(heading);
  }
  if(t.phase==='invited'){
   const intro=el('div','vk-trade-intro');
   intro.append(el('span','vk-trade-emblem','⇄'),
    el('h3','',t.incoming?t.peer.nickname+' wants to trade':'Invitation sent'),
    el('p','',t.incoming?'Accept to choose your pins.':'Waiting for '+t.peer.nickname+' to accept.'),
    el('small','','Offer up to five pins each. Both players must lock and confirm before any pins move.'));
   body.append(intro);
   footer.append(actionButton(t.incoming?'Decline':'Cancel invitation','cancel'));
   if(t.incoming)footer.append(actionButton('Accept invitation','accept'));
   return;
  }
  const invalid=[...t.mine,...t.theirs].some(id=>!eligible(id))||t.mine.some(id=>!pins.includes(id));
  const duplicate=t.theirs.some(id=>pins.includes(id));
  const warning=!online?'Reconnecting… Trading is paused.':invalid?'A pin is no longer available. Edit the offer.':
   duplicate?'You already own a pin on offer. Ask for a different pin.':'';
  const pair=el('div','vk-trade-pair');
  const stop=actionButton('Stop trading','cancel');
  stop.setAttribute('aria-label','Cancel trade');
  if(showInventory){
   inventory(pins,warning);
   const canLock=!warning&&t.mine.length&&t.theirs.length;
   pair.classList.toggle('long-name',t.peer.nickname.length>16);
   pair.append(offer(t.mine,true,canLock),offer(t.theirs,false,canLock));
   body.append(pair);
   if(inspected&&[...t.mine,...t.theirs].includes(inspected))body.append(tip(describe(inspected)));
   friendButton(friend);footer.append(stop);
   grid.scrollTop=gridTop;inventoryTray.sync();
  }else{
   pair.classList.add('vk-trade-lists');
   pair.append(reviewColumn(done?'You gave':'You give',t.mine,done?'':t.confirmed?'Confirmed':'Locked'),
    reviewColumn(done?'You received':'You receive',t.theirs,done?'':t.peerConfirmed?'Confirmed':t.peerLocked?'Locked':'Choosing'));
   body.append(pair);
   if(done){
    body.append(tip('Swapped with '+t.peer.nickname+'. Your new pins are in your Pinbook.'));
    footer.append(button('Done','vk-trade-action',close));return;
   }
   body.append(tip(warning||(t.confirmed?'Waiting for the other player to confirm.':
    both?'Check both offers. The pins move when you both confirm.':'Waiting for the other player to lock their offer.')));
   footer.append(stop,actionButton('Edit offer','unlock'));
   if(both&&!t.confirmed){
    const check=el('input');check.type='checkbox';check.checked=checked;check.disabled=busy||!!warning;
    const review=el('label','vk-trade-review');
    review.append(check,el('span','','I’ve checked both offers'));body.append(review);
    const confirm=actionButton('Confirm trade','confirm',!checked||!!warning);
    check.addEventListener('change',()=>{checked=check.checked;confirm.disabled=busy||!checked||!!warning;});
    footer.append(confirm);
   }
  }
  scroll.scrollTop=top;
  if(!busy){
   const id=pinFocus||active?.pin;
   const next=[...body.querySelectorAll('button')].find(b=>id?b.dataset.pin===id:active?.inspect&&b.dataset.inspect===active.inspect);
   next?.focus({preventScroll:true});pinFocus=null;
  }
 }
 async function run(op,extra={}){
  if(!online||busy||!allowed)return;
  const token=session;
  busy=true;say('');draw();
  try{
   const result=await tradeAction(op,{id:trade?.id,revision:trade?.revision,...extra});
   if(session!==token)return;
   if(messages[result?.status])say(messages[result.status]);
   else if(op==='invite'&&result?.status==='invited'&&current()&&trade.peer.id===extra.peer)open();
   else if(op==='cancel'&&result?.status==='cancelled'&&isOpen())close();
  }catch{if(token===session)say(messages.unknown);}
  finally{if(token===session){busy=false;draw();}}
 }
 function setData(data){
  const prev=trade;
  allowed=!!tradeAction&&data?.trading===true;
  trade=allowed?data.trade:null;
  if(prev?.id!==trade?.id){
   filter=kinds[0];help=false;pinFocus=null;chatKey='';grid.scrollTop=0;log.replaceChildren();
  }
  if(prev?.id!==trade?.id||prev?.revision!==trade?.revision){
   inspected=null;
   checked=false;
   if(isOpen()){
    say(prev?.locked&&trade?.phase==='open'?'Approvals reset. Review both offers again.':'');
    if(prev?.phase!==trade?.phase||prev?.locked!==trade?.locked)scroll.scrollTop=0;
   }
  }
  if(trade?.phase==='completed'&&trade.id!==seenReceipt){
   seenReceipt=trade.id;toast('Pin trade complete. Check your Pinbook.');
  }
  draw();
 }
 function inviteButton(peer){
  if(!allowed)return null;
  const resume=current()&&trade.peer.id===peer.id;
  const b=button(resume?'Open trade':'Trade pins','vk-social-primary vk-trade-launch',()=>resume?open():run('invite',{peer:peer.id}));
  b.disabled=!online||busy||!!(current()&&!resume);
  return b;
 }
 return {view,notice,chat,setMessages,setData,inviteButton,draw,
  menuState:()=>[allowed,online,busy,current()?trade.peer.id:null],
  setOnline(value){if(!value)checked=false;online=value;draw();},
  reset(){session++;checked=false;seenReceipt=null;busy=false;online=false;pinFocus=null;signature='';setData(null);body.replaceChildren();grid.replaceChildren();log.replaceChildren();footer.replaceChildren();}
 };
}
