// Casey's timing challenge. Each round buys one hot dog; no rewards for speed.
export const CASEYS_CHALLENGE_COST=100,CASEYS_TARGET=5,CASEYS_STRIKES=3,CASEYS_GOAL=15,CASEYS_BITE_DELAY=650,CASEYS_LIMIT=120000;
export function biteMarker(seed,index,perfect,t,start){
 const half=1100-65*perfect,phase=(t-start+((seed%401+137*index)%401))%(2*half);
 return {marker:Math.floor(Math.min(phase,2*half-phase)*1000/half),center:430+((seed%141+53*index)%141)};
}
export function evaluateCaseysBites(seed,bites){
 if(!Number.isInteger(seed)||seed<0||!Array.isArray(bites)||bites.length>7)return null;
 let perfect=0,strikes=0,start=0,last=null;
 for(let i=0;i<bites.length;i++){
  const t=bites[i]?.t;
  if(perfect>=CASEYS_TARGET||strikes>=CASEYS_STRIKES||!Number.isInteger(t)||t<start||t>CASEYS_LIMIT)return null;
  const {marker,center}=biteMarker(seed,i,perfect,t,start);
  last=Math.abs(marker-center)<=105;last?perfect++:strikes++;
  start=t+CASEYS_BITE_DELAY;
 }
 return {perfect,strikes,start,last,status:perfect===CASEYS_TARGET?'completed':strikes===CASEYS_STRIKES?'failed':'playing'};
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function progressOf(r){
 const p=r?.progress||r||{};
 return {completed:clamp(Number.isSafeInteger(p.completed)?p.completed:0,0,CASEYS_GOAL),pinOwned:p.pinOwned===true};
}
const html=`
<div class="cc-plate">
 <header class="cc-sign"><svg viewBox="0 0 152 68" aria-hidden="true"><g fill="#d6a65e" stroke="#80501f" stroke-width="2"><path d="M14 10Q19 1 25 5L135 58Q141 66 132 66L12 23Q5 17 14 10Z"/><path d="M138 10Q133 1 127 5L17 58Q11 66 20 66L140 23Q147 17 138 10Z"/></g><circle cx="76" cy="31" r="26" fill="#f3ddaf" stroke="#b68b49" stroke-width="3"/><g fill="none" stroke="#8c232b" stroke-width="2"><path d="M57 12Q70 31 57 50M95 12Q82 31 95 50"/><path d="M57 17l7 2m-5 5 8 2m-7 5h8m-9 7 8 -2m-10 9 8 -3M95 17l-7 2m5 5 -8 2m7 5h-8m9 7 -8 -2m10 9 -8 -3"/></g></svg><h2>Casey’s <span>Hot Dog Challenge</span></h2><p>Time your bites!</p></header>
 <button class="cc-close" type="button" aria-label="Close challenge">✕ Close</button>
 <div class="cc-score"><div><h3>Attempts left</h3><div class="cc-balls" aria-label="3 attempts remaining"><i></i><i></i><i></i></div></div><div><h3>Perfect bites</h3><strong class="cc-counter">0 / 5</strong></div></div>
 <div class="cc-gauge" aria-label="Timing meter"><div class="cc-target">Sweet<br>spot</div><div class="cc-marker"></div></div>
 <div class="cc-message" aria-live="polite"></div>
 <div class="cc-actions">
  <button type="button" class="cc-main">Start challenge · 100 coins</button>
  <button type="button" class="cc-alt" hidden>Cancel</button>
 </div>
 <footer class="cc-progress"><span>Champion pin · <strong class="cc-total">– / 15</strong></span><span class="cc-balance"></span><div class="cc-meter"><div></div></div></footer>
</div>`;
export function createCaseysChallenge({host,start,finish,abort,progress,balance,onBite,onClose,storageKey='vk-caseys-challenge-order',clock=()=>performance.now(),frame=requestAnimationFrame,cancelFrame=cancelAnimationFrame}){
 if(!host)throw Error('Challenge host unavailable');
 const doc=host.ownerDocument,dialog=doc.createElement('dialog');
 dialog.className='caseys-challenge';
 dialog.setAttribute('aria-label','Casey’s Hot Dog Challenge');
 dialog.innerHTML=html;
 host.append(dialog);
 const el=c=>dialog.querySelector(c),main=el('.cc-main'),alt=el('.cc-alt'),close=el('.cc-close'),message=el('.cc-message'),counter=el('.cc-counter'),balls=el('.cc-balls'),target=el('.cc-target'),marker=el('.cc-marker'),total=el('.cc-total'),meter=el('.cc-meter div'),balanceLabel=el('.cc-balance');
 let mode='idle',run=null,bites=[],round=null,requestId=null,animation=null,beginAt=0,pinProgress=null,confirming=false,busy=false,disposed=false;
 const put=(s)=>{message.textContent=s;};
 const setProgress=r=>{pinProgress=progressOf(r);total.textContent=pinProgress.pinOwned?'Pin earned!':pinProgress.completed+' / '+CASEYS_GOAL;meter.style.width=(pinProgress.completed/CASEYS_GOAL*100)+'%';};
 const refreshBalance=()=>{const n=balance?.();balanceLabel.textContent=Number.isSafeInteger(n)?n.toLocaleString('en-GB')+' coins':'';};
 const toggleBusy=v=>{busy=v;main.disabled=v;alt.disabled=v;close.disabled=v;};
 const setAction=(label,secondary='')=>{main.textContent=label;alt.textContent=secondary;alt.hidden=!secondary;};
 const showRound=()=>{counter.textContent=(round?.perfect||0)+' / '+CASEYS_TARGET;const left=CASEYS_STRIKES-(round?.strikes||0);balls.setAttribute('aria-label',left+' attempts remaining');[...balls.children].forEach((ball,i)=>ball.classList.toggle('spent',i>=left));};
 const elapsed=()=>Math.min(CASEYS_LIMIT,Math.max(0,Math.floor(clock()-beginAt)));
 const stopFrame=()=>{if(animation!==null){cancelFrame(animation);animation=null;}};
 function paint(){
  animation=null;if(mode!=='playing'||confirming||!dialog.open)return;
  const time=elapsed();if(time>=CASEYS_LIMIT){void abandon('The round expired. Start a new hot dog to try again.');return;}
  const current=biteMarker(run.seed,bites.length,round.perfect,Math.max(time,round.start),round.start);
  marker.style.left=current.marker/10+'%';target.style.left=(current.center-105)/10+'%';
  main.disabled=busy||time<round.start;
  animation=frame(paint);
 }
 function stop(){stopFrame();run=null;bites=[];round=null;confirming=false;showRound();}
 function resetIntro(note){
  stop();mode='idle';toggleBusy(false);setAction('Start challenge · 100 coins');
  put(note||'Land the marker in the sweet spot five times before three misses. One hot dog costs 100 coins. Earn the special pin after 15 completed hot dogs.');
  refreshBalance();target.style.left='39.5%';marker.style.left='0%';
 }
 function readOrder(){if(requestId)return requestId;try{const saved=sessionStorage.getItem(storageKey);if(/^[0-9a-f-]{36}$/i.test(saved||''))requestId=saved;}catch{}if(!requestId){requestId=crypto.randomUUID();try{sessionStorage.setItem(storageKey,requestId)}catch{}}return requestId;}
 function clearOrder(){requestId=null;try{sessionStorage.removeItem(storageKey)}catch{}}
 async function begin(){
  if(busy||mode!=='idle')return;
  if(!start){put('Sign in with your park account to play the challenge.');return;}
  toggleBusy(true);setAction('Ordering…');put('Preparing one hot dog · 100 coins.');
  try{
   const r=await start(readOrder());if(disposed)return;
   if(r?.progress)setProgress(r);refreshBalance();
   if(r?.status==='started'&&typeof r.token==='string'&&Number.isInteger(r.seed)&&r.seed>=0){
    clearOrder();run=r;bites=[];round=evaluateCaseysBites(r.seed,bites);beginAt=clock();mode='playing';confirming=false;showRound();setAction('Take a bite','');toggleBusy(false);put('Tap, click or press Space in the sweet spot.');paint();main.focus();return;
   }
   if(r?.status==='active'&&typeof r.token==='string'){
    clearOrder();run=r;mode='active';setAction('Abandon previous hot dog','Close');put('A charged challenge is already active. Abandon it before purchasing another. The previous charge is not refunded.');toggleBusy(false);return;
   }
   clearOrder();
   resetIntro(r?.status==='insufficient'?'You need 100 Park Coins to buy a challenge hot dog.':r?.status==='cooldown'?'Please wait a moment before trying again.':r?.status==='already_completed'?'That order has already finished. Start a new hot dog when ready.':'Unable to start a challenge. No new order was confirmed.');
  }catch(e){if(disposed)return;mode='idle';toggleBusy(false);setAction('Check order again');put('Order not confirmed. Try again to check the same order without another charge.');}
 }
 async function settle(){
  if(busy||!run)return;stopFrame();mode='settling';toggleBusy(true);setAction('Checking score…');put('Checking your timing with the park…');
  try{
   const r=await finish(run.token,bites.map(x=>({t:x.t})));if(disposed)return;
   if(r?.progress)setProgress(r);refreshBalance();
   if(r?.status==='too_early'){mode='retry';toggleBusy(false);setAction('Check score again');put('The park is still checking the timing. Check the score again in a moment.');return;}
   if(!r||!['completed','already_completed','failed','expired','aborted','invalid'].includes(r.status))throw Error('unconfirmed outcome');
   const won=r.successful===true;mode='result';toggleBusy(false);setAction('Play again · 100 coins','Close');
   put(r.pinAwarded?'Champion! You earned the Casey’s Challenge pin.':won?'Home run! Five perfect bites. One hot dog completed.':r.status==='failed'?'Three misses. Nice try! This hot dog did not count towards the pin.':'Round not completed. No pin progress was awarded.');
   run=null;confirming=false;
  }catch(e){if(disposed)return;mode='retry';toggleBusy(false);setAction('Check score again');put('Score not confirmed yet. Retry the same result without a new charge.');}
 }
 function bite(){
  if(busy||mode!=='playing'||confirming)return;
  const t=elapsed();if(t<round.start||t>=CASEYS_LIMIT)return;
  const next=evaluateCaseysBites(run.seed,[...bites,{t}]);if(!next)return;
  bites.push({t});round=next;showRound();
  put(next.last?'Perfect bite!':'Miss! Keep your eye on the sweet spot.');
  try{onBite?.(next.last);}catch{}
  if(next.status!=='playing'){void settle();return;}
  main.disabled=true;
 }
 async function abandon(note='Hot dog forfeited. The 100-coin charge is not refunded.',leave=false){
  if(busy||!run)return;stopFrame();mode='aborting';toggleBusy(true);setAction('Leaving…');put('Closing your round…');
  try{
   const r=await abort(run.token);if(disposed)return;if(r?.progress)setProgress(r);refreshBalance();
   if(!r||!['aborted','expired','already_completed','failed','completed'].includes(r.status))throw Error('unconfirmed cancellation');
   resetIntro(note);if(leave)closeNow();
  }catch{if(disposed)return;mode='active';confirming=false;toggleBusy(false);setAction('Check cancellation again','Close');put('Cancellation not confirmed. Check again before buying another hot dog.');}
 }
 function closeNow(){if(busy||!dialog.open)return;stopFrame();dialog.close();stop();mode='idle';onClose?.();}
 function askClose(){
  if(busy)return;
  if(mode==='playing'||mode==='retry'){
   if(confirming){confirming=false;void abandon(undefined,true);return;}
   confirming=true;stopFrame();setAction('Forfeit hot dog','Keep playing');put('Leave this charged round? No refund. You can continue instead.');main.disabled=false;return;
  }
  closeNow();
 }
 main.addEventListener('click',()=>{
  if(busy)return;
  if(confirming){confirming=false;void abandon(undefined,true);return;}
  if(mode==='playing')bite();
  else if(mode==='retry')void settle();
  else if(mode==='active')void abandon();
  else if(mode==='result'){resetIntro();void begin();}
  else if(mode==='idle')void begin();
 });
 alt.addEventListener('click',()=>{
  if(confirming){confirming=false;if(mode==='playing'){setAction('Take a bite');put('Continue timing your bites.');paint();}else{setAction('Check score again');put('Check your submitted score again.');}return;}
  closeNow();
 });
 close.addEventListener('click',askClose);
 dialog.addEventListener('cancel',e=>{e.preventDefault();askClose();});
 dialog.addEventListener('keydown',e=>{
  // Space plays only while the timing round is active, never buys a hot dog.
  if(e.code==='Space'&&mode==='playing'&&!confirming&&!e.repeat){e.preventDefault();e.stopPropagation();bite();}
  else if(e.code==='Space'&&e.repeat)e.preventDefault();
  e.stopPropagation();
 });
 async function open(){
  if(disposed||dialog.open)return;
  resetIntro();dialog.showModal();refreshBalance();main.focus();
  try{const r=await progress?.();if(dialog.open&&mode==='idle'&&r)setProgress(r);}catch{if(dialog.open&&!pinProgress)total.textContent='Progress unavailable';}
 }
 return {open,isOpen:()=>dialog.open,dispose(){disposed=true;stopFrame();dialog.close();dialog.remove();},close:askClose};
}
