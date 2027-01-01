// A small station ticket and journey HUD; scenery remains the principal view.
import {railroadDestinations,railroadStation} from '../models/railroad/routes.js?v=station-immersion1';
export function createRailroadUI({host,onBoard,onCancel,onClose=()=>{}}){
 const root=document.createElement('div');root.className='vk-railroad hidden';root.innerHTML='<div class="railroad-curtain" aria-hidden="true"></div><section class="railroad-ticket" role="dialog" aria-modal="true" aria-label="Railroad destinations"><header><span class="railroad-crest" aria-hidden="true">✦</span><small>DISNEYLAND RAILROAD</small><h2></h2><p data-conductor></p></header><div class="railroad-destinations"></div><footer><small>Complimentary park travel</small><button type="button" data-close>Back to park</button></footer></section><section class="railroad-travel" aria-label="Railroad journey"><header><small>DISNEYLAND RAILROAD</small><h2></h2><p role="status" aria-live="polite"></p><progress aria-label="Journey progress" max="1" value="0"></progress></header><button type="button" data-cancel>Return to departure station</button></section>';
 host.append(root);
 const ticket=root.querySelector('.railroad-ticket'),travel=root.querySelector('.railroad-travel'),destinations=root.querySelector('.railroad-destinations'),status=travel.querySelector('p'),progress=travel.querySelector('progress'),cancel=root.querySelector('[data-cancel]');
 let station=null,phase='closed',lastStage='',inert=[];
 function setOpen(open){root.classList.toggle('hidden',!open);host.classList.toggle('railroad-active',open);if(open&&!inert.length){inert=[...host.children].filter(n=>n!==root&&n.id!=='castle-zone-loading'&&!n.inert);for(const n of inert)n.inert=true;}else if(!open){for(const n of inert)n.inert=false;inert=[];}}
 function close(){if(phase==='closed')return;phase='closed';station=null;lastStage='';root.dataset.phase='closed';setOpen(false);onClose();}
 function open(id){
  if(phase!=='closed'||!railroadStation(id)?.available)return false;
  station=id;phase='select';root.dataset.phase=phase;root.style.setProperty('--rail-fade','0');ticket.querySelector('h2').textContent=railroadStation(id).name;ticket.querySelector('[data-conductor]').textContent=(id==='main-street'?'Henri':'Émile')+' · Conductor: Bonjour! Where would you like to travel?';destinations.replaceChildren();
  for(const d of railroadDestinations(id)){const b=document.createElement('button');b.type='button';b.disabled=!d.available;b.dataset.destination=d.id;const name=document.createElement('strong'),note=document.createElement('small');name.textContent=d.land;note.textContent=d.available?'Board train  ›':'Future station · closed';b.append(name,note);b.addEventListener('click',()=>onBoard(station,d.id));destinations.append(b);}
  setOpen(true);destinations.querySelector('button:not(:disabled)')?.focus({preventScroll:true});return true;
 }
 function update(s){
  if(!s.active){close();return;}
  phase=s.phase;root.dataset.phase=phase;station=s.route.from;travel.querySelector('h2').textContent='To '+railroadStation(s.route.to).land;
  status.textContent=s.message||'All aboard';cancel.textContent=s.cancelRequested?'Returning to departure station…':'Return to departure station';cancel.disabled=s.cancelRequested||phase==='returning'||phase==='arriving';if(phase!=='riding'){root.style.setProperty('--rail-fade',phase==='loading'?'0':'1');progress.value=phase==='loading'||phase==='arriving'?1:0;}if(phase==='preparing')cancel.focus({preventScroll:true});lastStage='';
 }
 function frame(f){
  if(phase!=='riding')return;
  root.style.setProperty('--rail-fade',f.fade.toFixed(3));progress.value=f.progress;
  if(lastStage!==f.stage){lastStage=f.stage;status.textContent=f.stage==='boarding'?'All aboard':f.stage==='tunnel'?'Through the tunnel…':'Enjoy the journey';}
 }
 root.querySelector('[data-close]').addEventListener('click',close);cancel.addEventListener('click',onCancel);
 function key(e){if(phase==='closed')return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(phase==='select')close();else onCancel();}else if(e.key==='Tab'){const a=[...(phase==='select'?ticket:travel).querySelectorAll('button:not(:disabled)')],i=a.indexOf(document.activeElement);if(a.length){e.preventDefault();e.stopImmediatePropagation();a[(i<0?0:(i+(e.shiftKey?-1:1)+a.length)%a.length)].focus();}}}
 window.addEventListener('keydown',key,true);
 return {open,close,update,frame,get isOpen(){return phase!=='closed';},dispose(){close();window.removeEventListener('keydown',key,true);root.remove();}};
}
