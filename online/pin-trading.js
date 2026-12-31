// One exchange per person. Only the server's next snapshot can change the
// offer on screen. No local transfer, speculative confirmations or auto-retry.
import {pinById,pinArtwork} from '../models/pins/catalogue.js?v=pin-retirement1';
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

export function createPinTrading({el,button,tradeAction,getPins,open,close,isOpen,say,toast}){
 const view=el('section','vk-trade'),notice=button('','vk-trade-notice',()=>open());
 view.hidden=notice.hidden=true;
 notice.setAttribute('aria-live','polite');
 const info=el('div','vk-trade-info'),clock=el('span','vk-trade-clock');
 const body=el('div','vk-trade-body'),footer=el('div','vk-trade-footer');
 view.append(info,body,footer);
 let trade=null,allowed=false,online=false,busy=false,session=0,signature='',checked=false,seenReceipt=null;
 let pinFocus=null;
 const current=()=>trade&&trade.phase!=='completed';
 const actionButton=(label,op,primary=false,disabled=false)=>{
  const b=button(label,primary?'vk-social-primary':'vk-social-secondary',()=>run(op));
  b.dataset.tradeAction=op;b.disabled=busy||!online||disabled;
  return b;
 };
 function card(id){
  const pin=pinById(id),art=el('span','vk-trade-art');
  art.setAttribute('aria-hidden','true');
  // Only static, bundled catalogue entries supply the artwork.
  if(pin)art.innerHTML=pinArtwork(pin,'small');
  const detail=el('span','vk-trade-detail');
  detail.append(el('strong','',pin?.name||'Unknown pin'),el('small','',pin?.rarity||'Unavailable'));
  return [art,detail];
 }
 function column(label,ids,locked,confirmed){
  const col=el('section','vk-trade-column');
  const state=confirmed?'Confirmed':locked?'Locked':'Choosing';
  col.append(el('h3','',label),el('span',locked?'vk-trade-ready':'vk-trade-choosing',state));
  if(!ids.length)col.append(el('p','vk-trade-empty','No pins yet'));
  for(const id of ids){
   const row=el('div','vk-trade-pin');row.append(...card(id));col.append(row);
  }
  return col;
 }
 function inventory(pins){
  const head=el('div','vk-trade-inventory-head');
  head.append(el('h3','','Your tradeable pins'),el('strong','',trade.mine.length+' / 5'));
  const list=el('div','vk-trade-grid');
  if(!pins.length)body.append(el('p','vk-trade-tip','You have no tradeable pins. Shop pins can be traded. Bound rewards stay with you.'));
  for(const id of pins){
   const selected=trade.mine.includes(id);
   const toggle=button('','vk-trade-pick',()=>{
    pinFocus=id;
    run('offer',{pins:selected?trade.mine.filter(k=>k!==id):[...trade.mine,id]});
   },(selected?'Remove ':'Offer ')+pinById(id).name);
   toggle.setAttribute('aria-pressed',String(selected));toggle.dataset.pin=id;
   toggle.disabled=busy||!online||(!selected&&trade.mine.length>=5);
   toggle.append(...card(id),el('span','vk-trade-mark',selected?'✓':'+'));
   list.append(toggle);
  }
  body.append(head,list);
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
  const key=JSON.stringify([t&&{...t,seconds:0},online,busy,pins]);
  if(!force&&key===signature)return;
  signature=key;
  const oldScroll=body.scrollTop,oldFocus=document.activeElement?.dataset?.tradeAction;
  info.replaceChildren();body.replaceChildren();footer.replaceChildren();
  if(!t){
   info.append(el('strong','','Pin trading'));
   body.append(el('p','vk-trade-tip',busy?'Checking the trade…':'This trade has closed. You can start another from a nearby player’s menu.'));
   footer.append(button('Done','vk-social-primary',close));return;
  }
  const done=t.phase==='completed';
  info.append(el('strong','',done?'Trade complete':'With '+t.peer.nickname));
  if(!done)info.append(clock);
  if(t.phase==='invited'){
   const intro=el('div','vk-trade-intro');
   intro.append(el('span','vk-trade-emblem','⇄'),
    el('h3','',t.incoming?t.peer.nickname+' wants to trade':'Invitation sent'),
    el('p','',t.incoming?'Accept to choose your pins.':'Waiting for '+t.peer.nickname+' to accept.'),
    el('small','','Offer up to five pins each. Both players must lock and confirm before any pins move.'));
   body.append(intro);
   footer.append(actionButton(t.incoming?'Decline':'Cancel invitation','cancel'));
   if(t.incoming)footer.append(actionButton('Accept invitation','accept',true));
   return;
  }
  const pair=el('div','vk-trade-pair');
  pair.append(column(done?'You gave':'You give',t.mine,t.locked,t.confirmed),
   column(done?'You received':'You receive',t.theirs,t.peerLocked,t.peerConfirmed));
  body.append(pair);
  if(done){
   body.append(el('p','vk-trade-tip','Swapped with '+t.peer.nickname+'. Your new pins are in your Pinbook.'));
   footer.append(button('Done','vk-social-primary',close));return;
  }
  footer.append(actionButton('Cancel trade','cancel'));
  const both=t.locked&&t.peerLocked;
  const invalid=[...t.mine,...t.theirs].some(id=>!eligible(id))||t.mine.some(id=>!pins.includes(id));
  const duplicate=t.theirs.some(id=>pins.includes(id));
  const tip=!online?'Reconnecting… Trading is paused.':invalid?'A pin is no longer available. Edit the offer.':
   duplicate?'You already own a pin on offer. Ask for a different pin.':t.confirmed?'Waiting for the other player to confirm.':
   both?'Review both sides. Confirming will complete the swap once you both agree.':
   t.locked?'Waiting for the other player to lock their offer.':'Choose up to five pins. Any edit resets both players’ approvals.';
  const hint=el('p','vk-trade-tip',tip);hint.setAttribute('role','status');body.append(hint);
  if(!t.locked){
   inventory(pins);
   footer.append(actionButton('Lock offer','lock',true,invalid||duplicate||!t.mine.length||!t.theirs.length));
  }else{
   footer.append(actionButton('Edit offer','unlock'));
   if(both&&!t.confirmed){
    const check=el('input');check.type='checkbox';check.checked=checked;check.disabled=busy||!online||invalid||duplicate;
    const review=el('label','vk-trade-review');
    review.append(check,el('span','','I’ve checked both offers'));body.append(review);
    const confirm=actionButton('Confirm trade','confirm',true,!checked||invalid||duplicate);
    check.addEventListener('change',()=>{checked=check.checked;confirm.disabled=!online||busy||!checked;});
    footer.append(confirm);
   }
  }
  body.scrollTop=oldScroll;
  if(!busy){
   const next=[...view.querySelectorAll('button')].find(b=>pinFocus?b.dataset.pin===pinFocus:oldFocus&&b.dataset.tradeAction===oldFocus);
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
  if(prev?.id!==trade?.id||prev?.revision!==trade?.revision){
   checked=false;
   if(isOpen()){
    say(prev?.locked&&trade?.phase==='open'?'Approvals reset. Review both offers again.':'');
    if(prev?.phase!==trade?.phase||!pinFocus)body.scrollTop=0;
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
 return {view,notice,setData,inviteButton,draw,
  menuState:()=>[allowed,online,busy,current()?trade.peer.id:null],
  setOnline(value){if(!value)checked=false;online=value;draw();},
  reset(){session++;checked=false;seenReceipt=null;busy=false;online=false;pinFocus=null;signature='';setData(null);body.replaceChildren();info.replaceChildren();footer.replaceChildren();}
 };
}
