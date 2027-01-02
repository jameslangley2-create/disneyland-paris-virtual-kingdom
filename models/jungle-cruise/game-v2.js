import {jungleV2RewardCopy} from "./rewards-v2.js?v=build0068";
import {createRun,advanceRun,applyAction,snapshot,previewPhoto,replay,SCENE_LAYOUTS,MAX_DURATION_MS,VIEWFINDER_WIDTH,VIEWFINDER_HEIGHT} from "./rules-v2.js";
import {prepareSafariAvatar,readSafariLook,safariPreset,appearanceSchema,changeLook,writeSafariLook} from "./avatar-v2.js?v=arrival-hotel-0051";
import {createSafariWorld,clientToCanonical,canonicalToViewport} from "./world-v2.js?v=arrival-hotel-0051";
const N=n=>n.toLocaleString("en-GB"),timer=ms=>Math.floor(ms/60000)+":"+String(Math.floor(ms/1000)%60).padStart(2,"0");
const randomSeed=()=>1+crypto.getRandomValues(new Uint32Array(1))[0]%2147483646;
const title=s=>s?String(s).replace(/^\w/,c=>c.toUpperCase()):"";
export async function createSafariGame(host,{appearance,studio:studioOverride,makeAvatar,seed,quality:qualityOverride,now=()=>performance.now(),autoFrame=true,parkSession=null,medalRateVersion=1,worldFactory=createSafariWorld}={}){
 const compact=qualityOverride??((matchMedia("(pointer:coarse)").matches||/iPhone|iPad|iPod/i.test(navigator.userAgent))?.65:1);
 host.innerHTML=`<header class="safari-header"><div class="brand"><span class="compass">✥</span><img class="skipper-badge" hidden alt="Your selected skipper avatar"><div><small>Virtual Kingdom · Expedition Club</small><h1>Jungle Cruise</h1></div></div><div class="tag">PRIVATE PLAYTEST</div><div class="header-actions"><button data-action="zoom" title="Closer camera" aria-pressed="false">⌕ <span>Closer</span></button><button data-action="pause" disabled>Ⅱ <span>Pause</span></button></div></header>
 <section class="hud" aria-label="Expedition statistics"><div class="score"><small>PHOTO SCORE</small><strong data-hud="score">0</strong></div><div class="meter"><small>FUEL <span data-hud="fuel">100%</span></small><div class="gauge" role="progressbar" aria-label="Fuel" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i data-hud="fuelbar"></i></div></div><div><small>FILM</small><strong data-hud="film">21</strong></div><div><small>CRUISE</small><strong data-hud="cruise">1 / 3</strong></div><div class="time"><small>TIME LEFT</small><strong data-hud="time">0:00</strong></div></section>
 <section class="room-line"><div><small>EXPLORING</small><b data-hud="scene">Jungle Cruise Dock</b></div><div class="route" aria-label="Scene progress" data-hud="route"></div><span data-hud="position">1 / 6</span></section>
 <div class="stage"><div class="playfield"><canvas class="river" tabindex="0" aria-label="Isometric Jungle Cruise river. Tap or click animals to photograph them; mouse users can also aim and press Space."></canvas><div class="reticle" hidden><i></i><span>+</span><b>FOCUS</b></div><div class="flash"></div><div class="photo-feedback" aria-live="polite"></div><div class="room-announcement" aria-live="polite"></div><div class="outside-targets" hidden>Wildlife outside this view · use Overview</div><div class="expedition-overlay"><article class="intro"><small>Adventureland · Photo Safari</small><h2>Welcome aboard!</h2><p>Set sail on three river cruises. Tap or click directly on animals to photograph them. Aim for their centre for the best score. Avoid rocks and collect fuel and film.</p><p class="practice">Practice only · no live coins, pins or account changes.</p><button data-action="start" disabled>Start expedition</button><button data-action="appearance">Choose your skipper</button><button data-action="inspect">View skipper</button></article></div></div></div>
 <section class="controls" aria-label="Boat and camera controls"><div class="steering"><small>STEER BOAT</small><div><button data-drive="left" aria-label="Steer left"><i class="arrow left" aria-hidden="true"></i></button><button data-drive="right" aria-label="Steer right"><i class="arrow right" aria-hidden="true"></i></button></div></div><div class="engine-controls"><small>THROTTLE</small><div><button data-drive="reverse" aria-label="Reverse">REV</button><button data-drive="brake" aria-label="Brake">STOP</button><button data-drive="boost" aria-label="Accelerate">FAST</button></div></div></section>
 <footer class="help"><span class="tap-tip">Tap or click wildlife to photograph</span><span class="keyboard-tip">← → steer · ↑ ↓ throttle · Space also photographs</span></footer>
 <dialog class="appearance-dialog"><form method="dialog"><header><div><small>YOUR PARK AVATAR</small><h2>Choose your skipper</h2></div><button value="cancel" aria-label="Close appearance">×</button></header><p>This private preview uses the real park character rig. Select your matching look here; your live wardrobe isn’t changed.</p><div class="presets" aria-label="Avatar appearance presets"></div><div class="appearance-fields"></div><label class="lanyard"><input type="checkbox" name="lanyard"> Show pin lanyard</label><button class="save-look" value="save">Apply look</button></form></dialog>`;
 const $=s=>host.querySelector(s),byHud=n=>$('[data-hud="'+n+'"]'),action=n=>$('[data-action="'+n+'"]');
 const play=$(".playfield"),canvas=$("canvas"),overlay=$(".expedition-overlay"),reticle=$(".reticle"),feedback=$(".photo-feedback"),flash=$(".flash"),ann=$(".room-announcement"),dialog=$("dialog");
 const live=!!parkSession;
 if(live){
  $('.tag').textContent='PHOTO SAFARI';
  $('.practice').textContent='Ranked expedition rewards: '+jungleV2RewardCopy(medalRateVersion);
  action('start').textContent='Start ranked expedition';
  action('appearance').dataset.action='practice';action('practice').textContent='Practice';
  action('inspect').insertAdjacentHTML('beforebegin','<button data-action="scores">High scores</button>');
  $('.header-actions').insertAdjacentHTML('beforeend','<button data-action="exit" aria-label="Return to dock" title="Return to dock">×</button>');
  dialog.hidden=true;
 }
 let initialIntro=overlay.innerHTML,inspectionPrevious=null;
 const portraitMode=matchMedia("(max-width:650px) and (orientation:portrait)");let zoomPreference=null;
 const studio=await prepareSafariAvatar(studioOverride),initialLook=live?{...appearance}:readSafariLook(studio,appearance);let look=initialLook,draft=look;
 let run=createRun(seed||randomSeed()),s=snapshot(run),actions=[],started=false,paused=false,ended=false,disposed=false,lastWall=now(),activeMs=0,raf=0,room=-1,aim=null,zoom=portraitMode.matches?2.15:1,feedbackUntil=0,noticeUntil=0,lastCollisions=0,lastSupplies=0,lookBusy=false,lastDraw=-1000,graphicsFailed=false,lastWorldTick=0;
 const userRequestedDrive=new Set,heldPointers=new Map,photoPointers=new Map;
 let ranked=false,rankedToken=null,priorRunToken=null,busy=false,resultMessage='',pinWon=false,settled=false,exitFromPause=false;
 const world=worldFactory(canvas,{look,studio,makeAvatar,quality:compact,onContextLost:()=>graphicsLost()});
 play.classList.toggle("focus-view",zoom>1);world.update(s,0);world.setZoom(zoom);action("zoom").setAttribute("aria-pressed",String(zoom>1));action("zoom").querySelector("span").textContent=zoom>1?"Overview":"Closer";world.draw();action("start").disabled=false;initialIntro=overlay.innerHTML;
 function paintHUD(){
  byHud("score").textContent=N(s.score);byHud("fuel").textContent=s.fuelPercent+"%";byHud("fuelbar").style.width=s.fuelPercent+"%";byHud("fuelbar").parentElement.setAttribute("aria-valuenow",String(s.fuelPercent));byHud("fuelbar").classList.toggle("low",s.fuelPercent<24);
  byHud("film").textContent=s.film+" / "+s.maxFilm;byHud("cruise").textContent=s.cruise+" / 3";byHud("time").textContent=timer(Math.max(0,MAX_DURATION_MS-s.t));byHud("scene").textContent=SCENE_LAYOUTS[s.scene].name;byHud("position").textContent=(s.sceneIndex+1)+" / 6";
  byHud("route").style.setProperty("--route",((s.sceneIndex+s.sceneProgress)/6*100)+"%");
  action("pause").disabled=!started||ended||graphicsFailed||busy;
  if(live){$('.tag').textContent=ranked?'RANKED SAFARI':started?'PRACTICE':'PHOTO SAFARI';action('exit').disabled=busy;}
  if(room!==s.roomIndex){room=s.roomIndex;ann.textContent=s.scene==="dock"?"Cruise "+s.cruise+" · Expedition dock":SCENE_LAYOUTS[s.scene].name;noticeUntil=s.t+1700;}
  ann.classList.toggle("show",started&&!paused&&!ended&&s.t<noticeUntil);
  $(".outside-targets").hidden=!(zoom>1&&started&&!paused&&!ended&&s.animals.some(a=>{if(!a.visible||a.captured)return false;const p=canonicalToViewport(a.u,a.v,world.crop);return p.x<0||p.x>1||p.y<0||p.y>1;}));
  if(s.collisions>lastCollisions){lastCollisions=s.collisions;if(!feedbackUntil||feedbackUntil<s.t)toast("Rock collision! Fuel lost",false);}
  if(s.supplies>lastSupplies){lastSupplies=s.supplies;if(!feedbackUntil||feedbackUntil<s.t)toast("Supplies collected",true);}
  if(feedbackUntil&&s.t>feedbackUntil)feedback.classList.remove("show");
  if(aim&&started&&!paused&&!ended){const pos=canonicalToViewport(aim.u,aim.v,world.crop),p=previewPhoto(run,aim.u,aim.v);reticle.hidden=pos.x<0||pos.y<0||pos.x>1||pos.y>1;reticle.style.left=pos.x*100+"%";reticle.style.top=pos.y*100+"%";reticle.style.width=VIEWFINDER_WIDTH/world.crop.w*100+"%";reticle.style.height=VIEWFINDER_HEIGHT/world.crop.h*100+"%";reticle.classList.toggle("focused",p.focused&&p.ready);reticle.querySelector("b").textContent=p.focused&&p.ready?"READY":"FOCUS";}else reticle.hidden=true;
 }
 function toast(msg,good=true){feedback.textContent=msg;feedback.classList.toggle("bad",!good);feedback.classList.add("show");feedbackUntil=s.t+1300;}
 function apply(e){const res=applyAction(run,e);actions.push({...e});s=snapshot(run);return res;}
 function syncDrive(){if(!started||paused||ended||run.status!=="running")return;const valid=v=>userRequestedDrive.has(v)||[...heldPointers.values()].includes(v),steer=(valid("left")?100:0)-(valid("right")?100:0),throttle=valid("brake")?-67:valid("reverse")?-100:valid("boost")?100:0;
  if((steer!==s.boat.steer||throttle!==s.boat.throttle)&&run.t-run.lastDrive>=100)apply({kind:"drive",t:run.t,steer,throttle});
 }
 function release(){userRequestedDrive.clear();heldPointers.clear();photoPointers.clear();for(const b of host.querySelectorAll("[data-drive]"))b.classList.remove("held");}
 function shutter(){if(!started||paused||ended||!aim||!s.canPhoto)return;const pos=canonicalToViewport(aim.u,aim.v,world.crop);if(pos.x<0||pos.y<0||pos.x>1||pos.y>1)return;const p=apply({kind:"photo",t:run.t,u:aim.u,v:aim.v});toast(p.grade+(p.species?" · "+title(p.species):"")+(p.points?"  +"+N(p.points):""),p.grade!=="Miss");flash.classList.remove("take");void flash.offsetWidth;flash.classList.add("take");paintHUD();}
 function reset(newSeed=seed||randomSeed()){started=false;paused=false;run=createRun(newSeed);s=snapshot(run);actions=[];activeMs=0;lastWall=now();room=-1;lastWorldTick=0;ended=false;aim=null;lastCollisions=lastSupplies=0;feedbackUntil=noticeUntil=0;feedback.classList.remove("show");release();world.reset();world.update(s,0);paintHUD();}
 function continuePlay(){
  if(lookBusy||busy||disposed)return;
  play.classList.remove("inspecting");world.setInspection(false);overlay.classList.remove("inspection");
  started=true;paused=false;lastWall=now();syncDrive();overlay.hidden=true;canvas.focus({preventScroll:true});paintHUD();
 }
 function statusCard(title,message,buttons){
  overlay.hidden=false;overlay.classList.remove("inspection");overlay.innerHTML='<article class="intro"><small>Expedition Club</small><h2></h2><p role="status"></p><div class="safari-actions"></div></article>';
  overlay.querySelector("h2").textContent=title;overlay.querySelector('p').textContent=message;
  for(const [key,label] of buttons){const b=document.createElement("button");b.type="button";b.dataset.action=key;b.textContent=label;overlay.querySelector('.safari-actions').append(b);}
 }
 function menu(message=''){
  if(disposed)return;reset();ranked=false;settled=false;rankedToken=null;priorRunToken=null;pinWon=false;resultMessage='';
  overlay.hidden=false;overlay.classList.remove('inspection');overlay.innerHTML=initialIntro;
  if(message){const p=document.createElement('p');p.setAttribute('role','status');p.textContent=message;overlay.querySelector('.intro').append(p);}
  paintHUD();
 }
 async function start(practice=false){
  if(disposed||lookBusy||busy)return;
  if(!live){if(ended)reset();continuePlay();return;}
  if(started&&!ended&&paused){continuePlay();return;}
  if(rankedToken&&!settled){statusCard('Result still pending','Confirm your previous ranked result before starting another.',[['retry-result','Retry result'],['request-exit','Return to dock']]);return;}
  if(practice){ranked=false;rankedToken=null;settled=false;reset();continuePlay();return;}
  busy=true;statusCard('Preparing your expedition','Checking the ranked expedition service…',[]);paintHUD();
  try{
   const receipt=await parkSession.start();
   if(disposed){if(receipt?.status==='started'&&receipt.token)parkSession.abort(receipt.token).catch(()=>{});return;}
   if(receipt.status==='active'){priorRunToken=receipt.token;statusCard('Earlier expedition active','An earlier ranked safari is still open. Abandon that expedition to start again, or return to your existing session.',[['abandon-prior','Abandon earlier expedition'],['menu','Back']]);return;}
   if(receipt.status!=='started'){
    const message=receipt.status==='cooldown'?'Please wait '+receipt.remainingSeconds+' seconds before sailing again.':receipt.status==='legacy_active'?'A classic safari is still running. Finish it first, or wait until its session expires.':'Ranked expeditions are currently unavailable. Refresh the park to check for an update; Practice remains available.';
    statusCard('Not ready to sail',message,[['menu','Back']]);return;
   }
   ranked=true;rankedToken=receipt.token;settled=false;reset(receipt.seed);
  }catch(error){if(!disposed)statusCard('Could not start','The ranked service could not confirm your expedition. Refresh the park or choose Practice.',[['menu','Back']]);return;}
  finally{busy=false;if(!disposed)paintHUD();}
  continuePlay();
 }
 async function abandonPrior(){
  if(!priorRunToken||busy||disposed)return;busy=true;paintHUD();
  try{await parkSession.abort(priorRunToken);if(!disposed)menu('Earlier expedition closed. Try again in a few seconds.');}
  catch{if(!disposed)statusCard('Could not close expedition','The service did not confirm cancellation. Please try again.',[['abandon-prior','Retry cancellation'],['menu','Back']]);}
  finally{busy=false;if(!disposed)paintHUD();}
 }
 async function cancelRanked(){
  const token=rankedToken;rankedToken=null;
  if(!live||!token)return;
  try{await parkSession.abort(token);}catch{}
 }
 function requestExit(){
  if(!live||busy||disposed)return;
  if(started&&!ended){pause();statusCard('Return to the dock?',ranked?'Leaving now abandons this ranked expedition. No credits or pin will be awarded.':'Leaving now ends this practice expedition.',[['exit-confirm','Return to dock'],['resume','Keep sailing']]);paintHUD();}
  else if(rankedToken&&!settled){statusCard('Ranked result pending','Your result has not been confirmed. Retry before leaving, or leave without a confirmed reward.',[['retry-result','Retry result'],['exit-confirm','Leave anyway']]);}
  else parkSession.exit?.();
 }
 function graphicsLost(){
  graphicsFailed=true;paused=true;ended=true;release();cancelRanked();
  if(live)statusCard('3D graphics interrupted','Your expedition ended. No unverified reward was granted; return to the dock and try again.',[['exit-confirm','Return to dock']]);
  else {overlay.hidden=false;overlay.classList.remove("inspection");overlay.innerHTML='<article class="intro"><small>Expedition Club</small><h2>3D graphics interrupted</h2><p>Reload to begin a fresh practice expedition.</p><button data-action="reload">Reload preview</button></article>';}
  paintHUD();
 }
 function pause(message="Expedition paused"){
  if(!started||ended||busy)return;paused=true;release();overlay.hidden=false;overlay.classList.remove('inspection');
  if(live)statusCard(message,ranked?'Your ranked session expires 30 minutes after departure. Resume to finish the cruise.':'Take your time. The river is waiting for you.',[['resume','Resume expedition'],['request-exit','Return to dock']]);
  else {overlay.innerHTML=`<article class="intro"><small>Expedition Club</small><h2></h2><p>Take your time. The river is waiting for you.</p><button data-action="resume">Resume expedition</button><button data-action="restart">Restart practice</button></article>`;overlay.querySelector("h2").textContent=message;}
  paintHUD();
 }
 function showResults(message,canRetry=false){
  if(disposed)return;overlay.hidden=false;overlay.classList.remove('inspection');
  overlay.innerHTML=`<article class="intro results"><small>${ranked?'Ranked':'Practice'} expedition · ${s.status==="completed"?"Returned to dock":"Ended early"}</small><h2>Expedition results</h2><strong>${N(s.score)} <small>points</small></strong><div class="result-grid"><span><b>${s.captured} / 75</b>Animals photographed</span><span><b>${s.photosTaken}</b>Photos taken</span><span><b>${s.collisions}</b>Collisions</span><span><b>${timer(s.t)}</b>Time</span></div><p role="status"></p><div class="safari-actions"></div></article>`;
  overlay.querySelector('p').textContent=message;
  if(pinWon){const won=document.createElement('p');won.className='pin-won';won.textContent='Exclusive Jungle Cruise Safari pin unlocked!';overlay.querySelector('.intro').insertBefore(won,overlay.querySelector('.safari-actions'));}
  const add=(key,label)=>{const b=document.createElement('button');b.type='button';b.dataset.action=key;b.textContent=label;overlay.querySelector('.safari-actions').append(b);};
  if(live){if(canRetry)add('retry-result','Retry ranked result');else add('menu','New expedition');add('request-exit','Return to dock');}
  else {add('restart','New expedition');add('appearance','Change skipper');}
  paintHUD();
 }
 async function settleResult(){
  if(!live||!rankedToken||settled||busy||disposed)return;
  busy=true;statusCard('Developing your photographs','Verifying the ranked result…',[]);paintHUD();
  let receipt=null;
  try{
   for(let attempt=0;attempt<3;attempt++){
    try{receipt=await parkSession.finish(rankedToken,actions.slice(),s.t);}catch(error){if(attempt===2)throw error;await new Promise(r=>setTimeout(r,500*(attempt+1)));continue;}
    if(receipt?.status!=='too_early')break;
    await new Promise(r=>setTimeout(r,Math.min(3000,Math.max(500,(receipt.remainingSeconds||1)*1000))));
   }
   if(disposed)return;
   if(!['completed','already_completed'].includes(receipt?.status))throw Error('unconfirmed result');
   if(receipt.score!==s.score||receipt.elapsedMs!==s.t||receipt.captured!==s.captured||receipt.photosTaken!==s.photosTaken)throw Error('receipt mismatch');
   settled=true;rankedToken=null;pinWon=receipt.firstPinAwarded===true;
   resultMessage=receipt.coinsAwarded?('+'+receipt.coinsAwarded+' Park Coins · verified and saved.'):('0 Park Coins earned · Reach Bronze to earn coins. Your ranked expedition was verified.');
   if(receipt.keyAwarded===true)resultMessage+=' · +1 Castle Key added to Pinbook.';
   showResults(resultMessage);
  }catch{if(!disposed)showResults('No reward confirmation yet. Retry safely; your expedition can only be paid once.',true);}
  finally{busy=false;if(!disposed)paintHUD();}
 }
 async function finish(){
  ended=true;paused=true;release();
  let match=false;try{const verified=replay(run.seed,actions,s.t);match=verified.score===s.score&&verified.status===s.status&&verified.t===s.t;}catch{}
  overlay.dataset.replayMatch=String(match);
  if(!live){showResults('No coins, pins, rankings or account changes.');return;}
  if(!ranked){showResults('Practice complete. No coins, pins, rankings or account changes.');return;}
  if(s.status!=='completed'||!match){await cancelRanked();if(!disposed)showResults(!match?'Expedition could not be verified. No reward was granted.':'Expedition halted before returning to the dock. No reward was granted.');return;}
  await settleResult();
 }
 async function scores(){
  if(!live||busy||disposed||started&&!ended)return;busy=true;statusCard('Safari high scores','Loading the expedition chart…',[]);paintHUD();
  try{
   const [rows,classic]=await Promise.all([parkSession.leaderboard(),parkSession.legacyLeaderboard()]);
   if(disposed)return;statusCard('Safari high scores','Photo Safari V2 · separate from the classic rankings',[['menu','Back']]);
   const card=overlay.querySelector('.intro');
   for(const [title,list] of [['Photo Safari V2',rows],['Classic safari archive',classic]]){
    const h=document.createElement('h3');h.textContent=title;card.insertBefore(h,card.querySelector('.safari-actions'));
    const ol=document.createElement('ol');ol.className='safari-ranks';
    if(!list.length){const li=document.createElement('li');li.textContent='No ranked scores yet';ol.append(li);}
    else for(const row of list.slice(0,20)){const li=document.createElement('li');li.textContent=row.nickname+' · '+N(row.score);ol.append(li);}
    card.insertBefore(ol,card.querySelector('.safari-actions'));
   }
  }catch{if(!disposed)statusCard('Scores unavailable','Please try again later.',[['menu','Back']]);}
  finally{busy=false;if(!disposed)paintHUD();}
 }
 function frame(wall=now(),render=true){if(disposed)return;try{const delta=Math.min(250,Math.max(0,wall-lastWall));lastWall=wall;
  if(started&&!paused&&!ended){
    syncDrive();activeMs+=delta;advanceRun(run,activeMs);
    if(run.t!==lastWorldTick||run.status!=="running"){
      s=snapshot(run);world.update(s,Math.max(0,s.t-lastWorldTick)/1000);lastWorldTick=s.t;
      syncDrive();if(run.status!=="running")finish();paintHUD();
    }
    lastWall=now();
  }
  const drawInterval=started&&!paused&&!ended?(world.compact?30:15):250;
  if(render&&!graphicsFailed&&(!autoFrame||wall-lastDraw>=drawInterval)){world.draw();lastDraw=wall;}
  }catch(error){console.warn("Safari renderer interrupted",error);if(!graphicsFailed)graphicsLost();}
 if(autoFrame&&!disposed)raf=requestAnimationFrame(frame);
 }
 function pointerAim(e){if(!started||paused||ended)return false;aim=clientToCanonical(e.clientX,e.clientY,canvas.getBoundingClientRect(),world.crop);paintHUD();return Boolean(aim);}
 const handlers=[];
 function changeZoom(next,user=false){zoom=next;if(user)zoomPreference=next>1;play.classList.toggle("focus-view",zoom>1);world.setZoom(zoom);const b=action("zoom");b.setAttribute("aria-pressed",String(zoom>1));b.querySelector("span").textContent=zoom>1?"Overview":"Closer";world.draw();paintHUD();}
 function listen(el,type,fn,opt){el.addEventListener(type,fn,opt);handlers.push(()=>el.removeEventListener(type,fn,opt));}
 // Direct clicks on desktop and taps on touch/pen. Keep distinct pointer IDs
 // so a second finger can photograph animals while steering with the first.
 listen(canvas,"pointerdown",e=>{
  if(paused||!started||ended||e.button!==0)return;
  e.preventDefault();
  if(e.pointerType==="mouse"){if(pointerAim(e))shutter();return;}
  photoPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  canvas.setPointerCapture?.(e.pointerId);
 });
 listen(canvas,"pointermove",e=>{
  if(e.pointerType==="mouse"){pointerAim(e);return;}
  const p=photoPointers.get(e.pointerId);if(p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>12)photoPointers.delete(e.pointerId);
 });
 listen(canvas,"pointerup",e=>{
  const p=photoPointers.get(e.pointerId);photoPointers.delete(e.pointerId);
  if(!p||Math.hypot(e.clientX-p.x,e.clientY-p.y)>12||paused||!started||ended)return;
  e.preventDefault();
  if(pointerAim(e))shutter();
  // Touch feedback comes from the existing flash and score toast. Do not
  // leave a large viewfinder over the animal or obscure subsequent targets.
  aim=null;paintHUD();
 });
 for(const event of ["pointercancel","lostpointercapture"])listen(canvas,event,e=>photoPointers.delete(e.pointerId));
 for(const b of host.querySelectorAll("[data-drive]")){
  listen(b,"pointerdown",e=>{if(!started||paused||ended)return;e.preventDefault();b.setPointerCapture?.(e.pointerId);heldPointers.set(e.pointerId,b.dataset.drive);b.classList.add("held");syncDrive();});
  const up=e=>{heldPointers.delete(e.pointerId);b.classList.remove("held");syncDrive();};for(const event of ["pointerup","pointercancel","lostpointercapture"])listen(b,event,up);
 }
 const keys={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"boost",ArrowDown:"reverse",a:"left",d:"right",w:"boost",s:"reverse",b:"brake"};
 listen(window,"keydown",e=>{if(live&&e.key==="Escape"){e.preventDefault();requestExit();return;}if(dialog.open||!started||paused||ended||/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName))return;if(e.code==="Space"){e.preventDefault();if(!e.repeat)shutter();return;}const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){e.preventDefault();userRequestedDrive.add(k);syncDrive();}});
 listen(window,"keyup",e=>{const k=keys[e.key]||keys[e.key.toLowerCase()];if(k){userRequestedDrive.delete(k);syncDrive();}});
 listen(window,"blur",()=>{release();if(started&&!paused&&!ended)pause();});
 listen(document,"visibilitychange",()=>{if(document.hidden&&started&&!paused&&!ended)pause();});
 listen(portraitMode,"change",e=>{const focus=zoomPreference===null?e.matches:zoomPreference;changeZoom(focus?(e.matches?2.15:1.5):1);});
 function fillLookFields(){const area=$(".appearance-fields");area.replaceChildren();for(const o of appearanceSchema(studio)){const label=document.createElement("label"),sel=document.createElement("select");label.append(document.createTextNode(o.label));sel.name=o.key;for(const v of o.values){const opt=document.createElement("option");opt.value=v.value;opt.textContent=v.label;sel.append(opt);}sel.value=draft[o.key];sel.onchange=()=>{draft=changeLook(draft,o.key,sel.value,studio);};label.append(sel);area.append(label);}dialog.querySelector("input").checked=draft.lanyardVisible;}
 function inspectSkipper(){
  if(started&&!paused&&!ended)return;inspectionPrevious=overlay.innerHTML;play.classList.add("inspecting");world.setInspection(true);overlay.hidden=false;overlay.classList.add("inspection");overlay.innerHTML='<article class="skipper-caption"><div><small>YOUR IN-GAME SKIPPER</small><b>Actual equipped park avatar</b></div><button data-action="inspect-done">Done</button></article>';world.draw();
  const portrait=world.skipperPortrait();if(portrait){const badge=$(".skipper-badge");badge.src=portrait;badge.hidden=false;$(".compass").hidden=true;}
 }
 function closeInspection(){if(inspectionPrevious!==null)overlay.innerHTML=inspectionPrevious;else overlay.innerHTML=initialIntro;inspectionPrevious=null;overlay.classList.remove("inspection");play.classList.remove("inspecting");world.setInspection(false);world.draw();}
 function openAppearance(){if(live)return;draft={...look};fillLookFields();dialog.showModal();}
 for(const [id,name]of [["explorer","Explorer"],["park","Main Street"],["classic","Classic"]]){const b=document.createElement("button");b.type="button";b.textContent=name;b.onclick=()=>{draft=safariPreset(id,studio);fillLookFields();};$(".presets").append(b);}
 listen(dialog,"close",()=>{if(live||dialog.returnValue!=="save")return;draft.lanyardVisible=dialog.querySelector("input").checked;look=draft;writeSafariLook(look);$(".skipper-badge").hidden=true;$(".compass").hidden=false;lookBusy=true;try{world.setLook(look);if(!started||paused||ended)inspectSkipper();else world.draw();}finally{lookBusy=false;}});
 listen(host,"click",e=>{const b=e.target.closest("[data-action]");if(!b||b.disabled)return;switch(b.dataset.action){case "reload":location.reload();break;case "start":start();break;case "practice":start(true);break;case "resume":continuePlay();break;
 case "pause":paused?continuePlay():pause();break;case "restart":if(live)menu();else{reset();start();}break;case "menu":if(!busy)menu();break;
 case "abandon-prior":abandonPrior();break;case "scores":scores();break;case "retry-result":settleResult();break;
 case "exit":case "request-exit":requestExit();break;case "exit-confirm":parkSession?.exit?.();break;case "appearance":openAppearance();break;case "inspect":inspectSkipper();break;case "inspect-done":closeInspection();break;case "zoom":if(inspectionPrevious!==null)return;changeZoom(zoom===1?(portraitMode.matches?2.15:1.5):1,true);break;}});
 paintHUD();if(autoFrame)raf=requestAnimationFrame(frame);
 return {get snapshot(){return s;},get actions(){return actions.slice();},get appearance(){return {...look};},metrics:world.metrics,dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);handlers.forEach(fn=>fn());cancelRanked();world.dispose();host.replaceChildren();},frame,start,pause,reset};
}
