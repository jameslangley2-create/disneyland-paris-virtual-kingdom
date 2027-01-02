// Quest Journal displays server-owned stage progress. No client activity can
// unlock stages or grant the collectible; every mutation is confirmed by RPC.
export const PARK_QUEST_STEPS=Object.freeze([
 Object.freeze({id:'caseys-hotdog',title:'A Taste of Main Street',place:'Casey’s Corner',story:'Buy one hot dog from Casey’s Corner. It costs 50 Park Coins; earn coins from park activities first if needed.',target:1,path:'M4 13l8-8a4 4 0 0 1 6 6l-8 8a4 4 0 0 1-6-6Zm-1 3 13-13m-7 18 12-12'}),
 Object.freeze({id:'castle-spark',title:'A Spark of Magic',place:'Castle rooftop',story:'The castle needs a little magic. Finish a ranked Castle Fireworks show with a positive score.',target:1,path:'M12 2v20M2 12h20M5 5l14 14M19 5 5 19M7 12l5-5 5 5-5 5Z'}),
 Object.freeze({id:'storybook-journey',title:'Through the Storybook',place:'Fantasyland',story:'Travel through two enchanted stories. Complete both Snow White and It’s a Small World.',target:2,path:'M12 5C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1v15M5 8h4m-4 4h4m6-4h4m-4 4h4'}),
 Object.freeze({id:'pirate-treasure',title:'The Pirate’s Discovery',place:'Pirates Treasure Room',story:'Find the pirate’s treasure! Open a chest using a Castle Key. Rides can earn daily keys when available; a high Fireworks score can also earn one. No purchase needed.',target:1,path:'M3 10h18v10H3Zm0 0V8l3-4h12l3 4v2M3 13h18m-11 0v4h4v-4M7 4v6m10-6v6'})
]);
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=String(txt);return n;};
const button=(cls,label,fn,key)=>{const n=make('button',cls,label);n.type='button';n.dataset.pqFocus=key;n.addEventListener('click',fn);return n;};
function svg(path){const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('viewBox','0 0 24 24');n.setAttribute('aria-hidden','true');const p=document.createElementNS(n.namespaceURI,'path');p.setAttribute('d',path);for(const [k,v] of Object.entries({fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linecap':'round','stroke-linejoin':'round'}))p.setAttribute(k,v);n.append(p);return n;}
function canonical(r){
 if(r?.status!=='ok'||!Number.isInteger(r.stage)||r.stage<0||r.stage>6||typeof r.ready!=='boolean'||r.rewardPin!=='kingdom-adventurer-quest'||!Array.isArray(r.steps)||r.steps.length!==4)return null;
 const steps=PARK_QUEST_STEPS.map((def,i)=>{
  const match=r.steps.filter(x=>x?.id===def.id);if(match.length!==1)return null;
  const x=match[0];if(x.target!==def.target||!Number.isInteger(x.progress)||x.progress<0||x.progress>x.target)return null;
  return {...def,progress:x.progress};
 });
 if(steps.some(x=>!x))return null;
 return {stage:r.stage,ready:r.ready,steps,rewardPin:r.rewardPin};
}
function meter(value,total,label){const n=make('div','vkpq-meter');n.setAttribute('role','progressbar');n.setAttribute('aria-label',label);n.setAttribute('aria-valuemin','0');n.setAttribute('aria-valuemax',String(total));n.setAttribute('aria-valuenow',String(value));const f=make('span','vkpq-meter-fill');f.style.width=value*100/total+'%';n.append(f);return n;}
function bounded(fn){let timer;return Promise.race([Promise.resolve().then(fn),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('quest_timeout')),20000);})]).finally(()=>clearTimeout(timer));}
export function createParkQuestPanel({host,read,action,onProfile=()=>{},onNotify=()=>{},isCurrent=()=>true}={}){
 if(!host||typeof read!=='function'||typeof action!=='function')throw new TypeError('Quest Journal requires a host, read and action.');
 let opened=false,serial=0,root=null,payload=null,phase='loading',message='',inRead=null,token=null;
 const pending=new Map();
 const session=()=>{try{return isCurrent()||null;}catch{return null;}};
 const same=owner=>owner!==null&&owner===session();
 const active=(stamp,owner)=>opened&&serial===stamp&&token===owner&&same(owner)&&root?.isConnected;
 const busy=()=>!!inRead||pending.has(token);
 const currentFocus=()=>root?.contains(document.activeElement)?document.activeElement.dataset.pqFocus:null;
 function restoreFocus(key){if(!key)return;const n=[...root.querySelectorAll('[data-pq-focus]')].find(x=>x.dataset.pqFocus===key&&!x.disabled);(n||root.querySelector('.vkpq-refresh:not(:disabled)'))?.focus({preventScroll:true});}
 function render(){
  if(!opened||!root?.isConnected)return;
  const focus=currentFocus();root.replaceChildren();root.setAttribute('aria-busy',String(busy()));
  const hero=make('header','vkpq-hero');const line=make('div','vkpq-hero-top'),intro=make('div','vkpq-hero-intro');
  intro.append(make('span','vkpq-eyebrow','KINGDOM CHRONICLES · 01'),make('h3','vkpq-tagline','A Welcome VK Adventure'));
  const refresh=button('vkpq-refresh','Refresh',()=>void refreshPanel(),'refresh');refresh.prepend(svg('M20 7a8 8 0 1 0 1 8m-1-8V2m0 5h-5'));refresh.setAttribute('aria-label','Refresh quest journal');refresh.disabled=busy();
  line.append(intro,refresh);hero.append(line,make('p','vkpq-intro','Phoebe has a special welcome adventure: explore Main Street, the castle, Fantasyland and a pirate treasure, then tell her all about it.'));
  if(payload){const count=Math.min(4,Math.max(0,payload.stage-1));const s=make('div','vkpq-summary');s.append(make('strong','',count+' / 4 chapters completed'),meter(count,4,'Adventure chapters completed'));hero.append(s);}
  root.append(hero);
  const live=make('p','vkpq-status',message);live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.hidden=!message;root.append(live);
  if(!payload){
   const box=make('div','vkpq-empty');box.append(make('strong','',phase==='loading'?'Opening your journal…':'Quest journal unavailable'),make('p','',phase==='loading'?'Checking your verified adventure progress.':'Your progress cannot be checked right now.'));
   if(phase!=='loading'){const retry=button('vkpq-retry','Try again',()=>void refreshPanel(),'retry');retry.disabled=busy();box.append(retry);}root.append(box);restoreFocus(focus);return;
  }
  const step=payload.stage;
  if(step===0){const visit=make('aside','vkpq-home vkpq-home-active');visit.append(svg('M4 22V10l8-6 8 6v12M9 22v-8h6v8M2 11 12 2l10 9'),make('div','vkpq-home-copy'));visit.lastChild.append(make('strong','','Meet Phoebe to begin'),make('p','','Visit Guest Services in the Esplanade and talk to Phoebe. She will start your welcome adventure.'));root.append(visit);}
  const list=make('ol','vkpq-list');
  for(let i=0;i<4;i++){
   const q=payload.steps[i],n=i+1,completed=payload.stage>n,current=payload.stage===n,ready=current&&payload.ready,display=completed?'complete':current?(ready?'ready':'current'):'locked';
   const card=make('li','vkpq-quest vkpq-'+display);card.dataset.questId=q.id;if(current)card.setAttribute('aria-current','step');
   const badge=make('div','vkpq-icon');badge.append(svg(completed?'M5 12l4 4L19 6':q.path));
   const content=make('div','vkpq-content'),head=make('div','vkpq-card-head');
   head.append(make('span','vkpq-chapter','CHAPTER '+['I','II','III','IV'][i]+' · '+q.place),make('span','vkpq-state',completed?'Complete':ready?'Ready':current?'In progress':'Locked'));
   content.append(head,make('h4','vkpq-title',q.title));
   if(current||payload.stage===0)content.append(make('p','vkpq-objective',q.story));
   if(current){const p=make('div','vkpq-card-progress');p.append(make('span','vkpq-progress-text',q.progress+' / '+q.target+(q.target===2?' rides completed':' completed')),meter(q.progress,q.target,q.title+' progress'));content.append(p);}
   if(ready){const b=button('vkpq-action',pending.has(token)?'Confirming…':step===4?'Complete Chapter':'Continue Adventure',()=>void submit('continue'),'action');b.disabled=busy()||phase!=='ready';content.append(b);}
   card.append(badge,content);list.append(card);
  }
  root.append(list);
  if(step>0){const visit=make('aside','vkpq-home'+(step===5?' vkpq-home-active':step===6?' vkpq-home-complete':''));visit.append(svg(step===6?'M5 12l4 4L19 6':'M4 22V10l8-6 8 6v12M9 22v-8h6v8M2 11 12 2l10 9'),make('div','vkpq-home-copy'));visit.lastChild.append(make('strong','',step===6?'Welcome adventure complete':'Return to Phoebe'),make('p','',step===6?'Phoebe has given you your special pin.':step===5?'Head back to Guest Services in the Esplanade and talk to Phoebe to receive your reward.':'After all four chapters, return to Guest Services in the Esplanade and talk to Phoebe.'));root.append(visit);}
  const reward=make('aside','vkpq-prize'+(payload.stage===6?' vkpq-redeemed':''));const tile=make('div','vkpq-prize-art');tile.append(svg('M12 2l6 5 4 6-4 6-6 3-6-3-4-6 4-6Zm0 5 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z'));
  const img=make('img');img.alt='Mickey Trip Compass collectible pin';img.src='./assets/pins/kingdom-adventurer-quest.svg?v=welcome0067';img.addEventListener('load',()=>{tile.classList.add('has-art');});img.addEventListener('error',()=>img.remove());tile.append(img);
  const desc=make('div','vkpq-prize-copy');desc.append(make('span','vkpq-eyebrow',payload.stage===6?'COLLECTED · IN YOUR PINBOOK':'QUEST REWARD'),make('strong','','Mickey Trip Compass Pin'),make('p','',payload.stage===6?'Adventure complete. Your collectible is yours!':'An authentic 2015 collectible for completing Phoebe’s welcome adventure.'));
  reward.append(tile,desc);root.append(reward);
  root.append(make('p','vkpq-note',step===6?'Every chapter is complete. Your reward is recorded permanently.':step===0?'Start by visiting Phoebe whenever you’re ready. There is no time limit.':step===5?'Only Phoebe can award your pin in person.':'Return to this journal to continue after each chapter. Only activity after that chapter begins counts.'));
  restoreFocus(focus);
 }
 async function refreshPanel(){
  if(!opened||!root?.isConnected||!same(token)||busy())return;
  const stamp=serial,owner=token,request={};inRead=request;phase=payload?'refreshing':'loading';message=payload?'Refreshing your adventure…':'';render();
  try{const r=await bounded(read);if(!active(stamp,owner))return;payload=canonical(r);phase=payload?'ready':'unavailable';message=payload?'':'Your quest progress is temporarily unavailable.';}
  catch{if(active(stamp,owner)){payload=null;phase='unavailable';message='Connection interrupted. Try refreshing your journal.';}}
  finally{if(inRead===request)inRead=null;if(active(stamp,owner))render();}
 }
 async function submit(act){
  if(!opened||!root?.isConnected||!same(token)||busy()||phase!=='ready'||!payload)return;
  const owner=token,stamp=serial,stage=payload.stage;
  if(act!=='continue'||stage<1||stage>4||!payload.ready)return;
  const request={};pending.set(owner,request);message='Confirming your adventure…';render();
  try{
   const r=await bounded(()=>action(act,stage));if(!same(owner))return;
   if(r?.profile)onProfile(r.profile);
   if(!active(stamp,owner))return;
   const next=canonical(r?.quest);if(!next){payload=null;phase='unavailable';message='Could not confirm your progress. Refresh to retry safely.';return;}
   payload=next;phase='ready';
   switch(r.status){
    case 'started':message='Your adventure was started by Phoebe.';break;
    case 'advanced':message=next.stage===5?'All chapters complete! Return to Phoebe to collect your pin.':'Chapter complete! Your next chapter is now unlocked.';break;
    case 'claimed':message='Adventure complete! Your Mickey Trip Compass Pin is in your Pinbook.';break;
    case 'not_near_phoebe':message='Talk to Phoebe at Guest Services in the Esplanade.';break;
    case 'already_done':message='That chapter or reward is already recorded.';break;
    case 'stage_changed':message='Your quest has progressed elsewhere. Your journal is up to date.';break;
    case 'not_ready':message='This chapter is not complete yet. Your progress is up to date.';break;
    default:message='Unable to confirm this action. Refresh to check your journal.';
   }
  }catch{if(active(stamp,owner)){phase='ready';message='Connection interrupted. Refresh or retry safely; your chapter progress is safe.';}}
  finally{if(pending.get(owner)===request)pending.delete(owner);if(active(stamp,owner))render();else if(opened&&same(owner)&&token===owner)void refreshPanel();}
 }
 function open(){
  serial++;token=session();opened=true;inRead=null;payload=null;phase='loading';message='';root=make('section','vkpq-panel');root.setAttribute('aria-label','A Welcome VK Adventure quest journal');host.replaceChildren(root);
  // Every fresh trip from Character opens at the journal masthead, rather
  // than retaining an earlier modal's scroll position.
  host.closest('.panel')?.scrollTo(0,0);
  if(!token){phase='unavailable';message='Sign in to access your quest journal.';render();return;}
  if(pending.has(token)){message='Finishing your previous quest action…';render();return;}render();void refreshPanel();
 }
 function close(){serial++;opened=false;inRead=null;payload=null;root?.remove();root=null;token=null;}
 return {open,close,refresh:refreshPanel,isOpen:()=>opened&&!!root?.isConnected};
}
