import {HIDDEN_MICKEY_TOTAL,HIDDEN_MICKEY_IDS,HIDDEN_MICKEY_REWARDS} from '../models/hidden-mickey/targets.js?v=1';
import {PHOTO_FOV,photoDirection,choosePhoto} from '../models/hidden-mickey/framing.js?v=1';
import {hiddenMickeyMarkers,refreshHiddenMickeyMarkers,photoLineVisible} from '../models/hidden-mickey/markers.js?v=1';
import {normalizeHiddenMickeyReply} from '../models/hidden-mickey/protocol.js?v=1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const v3=a=>new BABYLON.Vector3(...a);
const asArray=v=>[v.x,v.y,v.z];
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Approved Pinbook assets are supplied by the independently staged catalogue;
// no duplicate image files or alternative placeholder art in the quest.
const rewardArt=r=>new URL('../models/pins/hidden-mickey-2019/'+(r.count===10?'barnyard-concert':'steamboat-willie')+'.webp?v=hidden-mickey-2019-v1',import.meta.url).href;
const cameraIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v14H3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="14" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
export function createHiddenMickeyCamera({
 host,canvas,scene,player,camera,launchButton,
 canOpen=()=>true,canRemain=()=>true,releaseControls=()=>{},getZone=()=>null,
 getProgress,recordPhoto,isPractice=()=>false,reduceMotion=()=>false,lookSettings=()=>({sensitivity:1,invert:false}),
 onProgress=()=>{},onMessage=()=>{}
}={}){
 if(!host||!canvas||!scene||!player||!camera||typeof getProgress!=='function'||typeof recordPhoto!=='function')throw Error('hidden_mickey_camera_missing_dependencies');
 let active=false,disposed=false,photoCamera=null,previousCamera=null,visibility=[],session=0,yaw=0,elevation=0,pointer=null,album=false,loading=false,posting=false,progress=null,unavailable=false,flashTimer=null,lastFocus=null,photoObserver=null;
 const overlay=document.createElement('section');overlay.id='hidden-mickey-camera';overlay.className='hm-camera';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','hm-camera-title');
 overlay.innerHTML=`
 <div class="hm-look-pad" aria-hidden="true"></div>
 <header class="hm-camera-header">
   <div class="hm-camera-crest">${cameraIcon}</div>
   <div class="hm-camera-heading"><small>VIRTUAL KINGDOM · PHOTO QUEST</small><h2 id="hm-camera-title">Hidden Mickey Hunt</h2><span data-hm-mode></span></div>
   <button class="hm-album-button" type="button" aria-label="Open photo journal"><strong data-hm-count>—/20</strong><small>JOURNAL</small></button>
   <button class="hm-close" type="button" aria-label="Lower camera and return to park">×</button>
 </header>
 <div class="hm-viewfinder" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b><span></span></div>
 <div class="hm-photo-result" hidden><img alt="Your last photograph" data-hm-photo><div><strong data-hm-result-title></strong><small data-hm-result-detail></small></div></div>
 <div class="hm-camera-bottom"><p class="hm-camera-notice" role="status" aria-live="polite" data-hm-message>Drag to look around. Centre all three circles in the finder.</p>
  <div class="hm-shutter-row"><button class="hm-shutter" type="button" aria-label="Take photograph"><span></span></button></div>
  <p class="hm-camera-controls">Take photo <span class="hm-keyboard-note">· Space</span> <span>•</span> Walk between photos</p>
 </div><div class="hm-flash" aria-hidden="true"></div>
 <section class="hm-journal" aria-label="Hidden Mickey quest journal" hidden>
  <div class="hm-journal-card"><header><div><small>THE KINGDOM'S HIDDEN DETAILS</small><h3>Photo Journal</h3></div><button data-hm-journal-close type="button" aria-label="Return to viewfinder">×</button></header>
   <p>Look closely at the park's architecture, paving and decorative details. Find and photograph all 20 hidden Mickey silhouettes; no character photos count.</p>
   <div class="hm-journal-progress"><span data-hm-journal-count>0 of 20 photographed</span><progress value="0" max="20" aria-label="Hidden Mickey quest progress"></progress></div>
   <div class="hm-stamps" data-hm-stamps></div>
   <div class="hm-milestones">${HIDDEN_MICKEY_REWARDS.map(r=>`<div data-hm-milestone="${r.count}"><img class="hm-milestone-image" src="${rewardArt(r)}" alt="${r.label} collectible pin" loading="lazy"><div><strong>${r.label}</strong><small>${r.count} photos · Exclusive pin</small></div><b data-hm-reward-state>LOCKED</b></div>`).join('')}</div>
   <p class="hm-journal-tip">Walk to a new spot after lowering your camera. Raise it again, drag to aim, keep the complete silhouette visible and take the shot.</p>
   <button class="hm-raise" type="button" data-hm-journal-close>RAISE CAMERA</button>
  </div>
 </section>`;
 // An older independent checkout may not yet carry the catalogue. Keep
 // the reward name accessible even when its approved image is unavailable.
 for(const image of overlay.querySelectorAll('.hm-milestone-image'))image.addEventListener('error',()=>{image.hidden=true;},{once:true});
 host.append(overlay);
 const $=sel=>overlay.querySelector(sel),lookPad=$('.hm-look-pad'),shutter=$('.hm-shutter'),message=$('[data-hm-message]'),journal=$('.hm-journal'),stamps=$('[data-hm-stamps]'),count=$('[data-hm-count]'),resultBox=$('.hm-photo-result'),lastPhoto=$('[data-hm-photo]'),albumButton=$('.hm-album-button');
 for(let i=0;i<HIDDEN_MICKEY_TOTAL;i++){
  const slot=document.createElement('span');slot.className='hm-stamp';slot.dataset.id=HIDDEN_MICKEY_IDS[i];slot.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="9" cy="10" r="7"/><circle cx="31" cy="10" r="7"/><circle cx="20" cy="24" r="14"/></svg>';slot.setAttribute('aria-label','Photograph '+(i+1)+' not found');stamps.append(slot);
 }
 const updateShutter=()=>{shutter.disabled=loading||posting||album||unavailable;shutter.setAttribute('aria-busy',String(posting));};
 const tell=text=>{message.textContent=text;};
 function renderProgress(){
  const n=progress?.count??0,found=new Set(progress?.foundIds||[]);
  count.textContent=(progress?n:'—')+'/'+HIDDEN_MICKEY_TOTAL;
  $('[data-hm-journal-count]').textContent=progress?n+' of '+HIDDEN_MICKEY_TOTAL+' photographed':'Checking your journal…';
  journal.querySelector('progress').value=n;
  for(let i=0;i<stamps.children.length;i++){
   const slot=stamps.children[i],yes=found.has(slot.dataset.id);slot.classList.toggle('found',yes);slot.setAttribute('aria-label','Photograph '+(i+1)+(yes?' found':' not found'));
  }
  for(const row of journal.querySelectorAll('[data-hm-milestone]')){
   const yes=n>=Number(row.dataset.hmMilestone);row.classList.toggle('earned',yes);
   row.querySelector('[data-hm-reward-state]').textContent=yes?(isPractice()?'PRACTICE':'UNLOCKED'):'LOCKED';
  }
  if(launchButton){const badge=launchButton.querySelector('[data-hm-launch-count]');if(badge)badge.textContent=progress?String(n):'';launchButton.setAttribute('aria-label','Raise Hidden Mickey camera'+(progress?' · '+n+' of 20 found':''));}
 }
 function applyReply(raw){
  const r=normalizeHiddenMickeyReply(raw);progress=r;renderProgress();onProgress(r);return r;
 }
 function setAlbum(next){
  album=!!next;journal.hidden=!album;overlay.classList.toggle('journal-open',album);albumButton.setAttribute('aria-expanded',String(album));updateShutter();
  if(active){if(album)journal.querySelector('[data-hm-journal-close]').focus({preventScroll:true});else shutter.focus({preventScroll:true});}
 }
 function setAim(){
  if(!photoCamera)return;
  photoCamera.position.copyFrom(player.position);photoCamera.position.y+=2.47;
  photoCamera.setTarget(photoCamera.position.add(v3(photoDirection(yaw,elevation))));
  photoCamera.getViewMatrix(true);
 }
 function look(dx,dy){
  const s=lookSettings()||{},speed=clamp(Number(s.sensitivity)||1,.5,2)*.0046;
  yaw+=dx*speed;elevation=clamp(elevation+(s.invert?1:-1)*dy*speed,-1.24,1.12);setAim();
 }
 function clearPhotoObserver(){if(photoObserver){scene.onAfterRenderObservable.remove(photoObserver);photoObserver=null;}}
 const capturePreview=token=>new Promise(resolve=>{
  let done=false,observer=null;const finish=value=>{if(done)return;done=true;if(observer)scene.onAfterRenderObservable.remove(observer);if(photoObserver===observer)photoObserver=null;resolve(value);};
  clearPhotoObserver();
  observer=photoObserver=scene.onAfterRenderObservable.addOnce(()=>{
   if(session!==token||!active)return finish(null);
   try{
    const png=document.createElement('canvas');const aspect=canvas.width/Math.max(1,canvas.height);png.width=aspect>=1?220:Math.max(112,Math.round(220*aspect));png.height=aspect>=1?Math.max(90,Math.round(220/aspect)):220;
    const ctx=png.getContext('2d');ctx.drawImage(canvas,0,0,png.width,png.height);finish(png.toDataURL('image/jpeg',.74));
   }catch(_){finish(null);}
  });
  setTimeout(()=>finish(null),220);
 });
 function flash(){
  clearTimeout(flashTimer);if(reduceMotion())return;
  overlay.classList.add('photo-flash');flashTimer=setTimeout(()=>overlay.classList.remove('photo-flash'),125);
 }
 async function refresh(token){
  loading=true;unavailable=false;updateShutter();tell('Loading your photo journal…');
  try{
   const r=await getProgress();
   if(!active||token!==session)return;
   if(!r||r.status==='disabled'||r.status==='unavailable'){
    if(r)applyReply(r);unavailable=true;tell('The Hidden Mickey Hunt is not available yet.');return;
   }
   applyReply(r);tell(progress.count===HIDDEN_MICKEY_TOTAL?'Hunt complete! You can still take photographs.':'Drag to look around. Centre all three circles in the finder.');
  }catch(_){if(active&&token===session){unavailable=true;tell('Photo journal could not connect. Lower and raise your camera to try again.');}}
  finally{if(active&&token===session){loading=false;updateShutter();renderProgress();}}
 }
 async function takePhoto(){
  if(!active||album||loading||posting||unavailable||!photoCamera)return false;
  const token=session,zone=getZone();
  if(!zone){tell('Stand in an open park area to take quest photos.');return false;}
  setAim();
  const direction=photoDirection(yaw,elevation),eye=asArray(photoCamera.position);
  const aspect=(canvas.clientWidth||canvas.width||1)/(canvas.clientHeight||canvas.height||1);
  const marks=hiddenMickeyMarkers(scene).map(m=>m.metadata).filter(m=>m.target.zone===zone&&m.center);
  const shot=choosePhoto(marks,{eye,forward:direction,aspect,fov:PHOTO_FOV,visible:(a,b)=>photoLineVisible(scene,a,b,player)});
  if(!shot){flash();tell('No hidden Mickey in frame. Move closer, keep the whole silhouette in view, and try again.');return false;}
  const previewPromise=capturePreview(token);posting=true;updateShutter();
  let photo=null;
  try{
   photo=await previewPromise;if(!active||token!==session)return false;
   flash();tell('Checking photograph…');
   let r=await recordPhoto(shot.mark.id);
   // Presence is heartbeat-limited. A single retry lets a recently arriving
   // guest's own authentic outdoor coordinates catch up. No client position
   // or proof of a reward is supplied to the RPC.
   if(r?.status==='not_near'&&active&&session===token){await pause(2700);if(!active||session!==token)return false;r=await recordPhoto(shot.mark.id);}
   if(!active||token!==session)return false;
   if(!r||r.status==='disabled'||r.status==='unavailable'){unavailable=true;tell('The hunt is temporarily unavailable. Your earlier photos are safe.');return false;}
   const checked=applyReply(r);
   if(checked.status==='not_near'){tell('Your park connection has not caught up. Try another shot in a moment.');return false;}
   if(!['found','already_found'].includes(checked.status)){tell('That photograph did not count. Try another angle.');return false;}
   const isNew=checked.status==='found';
   resultBox.hidden=false;
   if(photo){lastPhoto.src=photo;lastPhoto.hidden=false;}else{lastPhoto.removeAttribute('src');lastPhoto.hidden=true;}
   $('[data-hm-result-title]').textContent=isNew?'Hidden Mickey found!':'Already photographed';
   $('[data-hm-result-detail]').textContent=checked.count+' / 20 in your journal';
   if(isNew&&checked.newPins.length){
    const names=checked.newPins.map(id=>HIDDEN_MICKEY_REWARDS.find(r=>r.pinId===id)?.label).filter(Boolean);
    tell('Congratulations! '+names.join(' and ')+' pin unlocked in your Pinbook.');
   }else if(checked.count===20){tell('All 20 found! Your Hidden Mickey Hunt is complete.');}
   else tell(isNew?'Great photo! Find another hidden Mickey.':'Already in your journal. Each silhouette counts only once.');
   return true;
  }catch(_){if(active&&token===session)tell('Could not verify this photograph. Try again; no progress has been added locally.');return false;}
  finally{if(active&&session===token){posting=false;updateShutter();}}
 }
 function open({journal:showJournal=false}={}){
  if(disposed||active||!canOpen()||scene.activeCamera!==camera){if(!active)onMessage('You can raise your camera when standing in the outdoor park.');return false;}
  active=true;const token=++session;lastFocus=document.activeElement;releaseControls();
  refreshHiddenMickeyMarkers(scene,player.position,player);
  previousCamera=scene.activeCamera;camera.detachControl?.();
  const dir=camera.getDirection(BABYLON.Axis.Z);
  yaw=Math.atan2(dir.x,dir.z);elevation=clamp(Math.atan2(dir.y,Math.hypot(dir.x,dir.z)),-1.24,1.12);
  photoCamera=new BABYLON.FreeCamera('hidden-mickey-first-person-camera',player.position.clone(),scene);photoCamera.minZ=.05;photoCamera.maxZ=camera.maxZ||200;photoCamera.fov=PHOTO_FOV;photoCamera.fovMode=BABYLON.Camera.FOVMODE_VERTICAL_FIXED;
  visibility=player.getChildMeshes().map(m=>[m,m.isVisible]);for(const [m] of visibility)m.isVisible=false;
  scene.activeCamera=photoCamera;setAim();
  host.classList.add('hm-camera-active');overlay.hidden=false;overlay.dataset.practice=String(!!isPractice());
  $('[data-hm-mode]').textContent=isPractice()?'Practice camera · progress not saved':'';
  album=false;resultBox.hidden=true;lastPhoto.removeAttribute('src');posting=false;unavailable=false;setAlbum(showJournal);
  renderProgress();refresh(token);return true;
 }
 function close({restoreFocus=true}={}){
  if(!active)return false;
  active=false;session++;pointer=null;clearPhotoObserver();clearTimeout(flashTimer);
  overlay.classList.remove('photo-flash','journal-open');overlay.hidden=true;host.classList.remove('hm-camera-active');
  if(scene.activeCamera===photoCamera)scene.activeCamera=previousCamera||camera;
  photoCamera?.dispose();photoCamera=null;previousCamera=null;
  for(const [m,was] of visibility)if(!m.isDisposed?.())m.isVisible=was;visibility=[];
  camera.attachControl?.(canvas,true);releaseControls();posting=false;loading=false;album=false;lastPhoto.removeAttribute('src');resultBox.hidden=true;
  if(restoreFocus){if(lastFocus?.isConnected&&lastFocus!==document.body&&!lastFocus.hidden)lastFocus.focus({preventScroll:true});else canvas.focus({preventScroll:true});}
  lastFocus=null;return true;
 }
 function update(){
  if(disposed)return;
  if(active){if(!canRemain()||scene.activeCamera!==photoCamera){close({restoreFocus:false});return;}setAim();}
  else if(launchButton){launchButton.hidden=!canOpen();}
 }
 function handleKey(e){
  if(!active)return;
  const key=e.key.toLowerCase();
  if(key==='tab'){
   const buttons=[...(album?journal:overlay).querySelectorAll('button:not(:disabled)')].filter(b=>!b.closest('[hidden]'));
   if(buttons.length){e.preventDefault();const i=buttons.indexOf(document.activeElement);buttons[(i<0?0:(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length)].focus();}
  }else if(key==='escape'){e.preventDefault();if(album)setAlbum(false);else close();}
  else if(!album&&['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s'].includes(key)){e.preventDefault();look((key==='arrowleft'||key==='a'?-22:key==='arrowright'||key==='d'?22:0),(key==='arrowup'||key==='w'?-22:key==='arrowdown'||key==='s'?22:0));}
  else if(!album&&(key===' '||key==='enter')&&!e.repeat&&(e.target===shutter||e.target===canvas||e.target===document.body)){e.preventDefault();takePhoto();}
  // The ordinary movement/chat/ride controls must never receive camera keys.
  e.stopImmediatePropagation();
 }
 lookPad.addEventListener('pointerdown',e=>{if(!active||album||pointer||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};lookPad.setPointerCapture?.(e.pointerId);e.preventDefault();});
 lookPad.addEventListener('pointermove',e=>{if(!pointer||pointer.id!==e.pointerId)return;look(e.clientX-pointer.x,e.clientY-pointer.y);Object.assign(pointer,{x:e.clientX,y:e.clientY});e.preventDefault();});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])lookPad.addEventListener(name,e=>{if(pointer?.id===e.pointerId)pointer=null;});
 shutter.addEventListener('click',takePhoto);$('.hm-close').addEventListener('click',()=>close());albumButton.addEventListener('click',()=>setAlbum(true));
 for(const b of journal.querySelectorAll('[data-hm-journal-close]'))b.addEventListener('click',()=>setAlbum(false));
 window.addEventListener('keydown',handleKey,true);
 const hide=()=>{if(document.hidden&&active)close({restoreFocus:false});};document.addEventListener('visibilitychange',hide);
 function dispose(){if(disposed)return;close({restoreFocus:false});disposed=true;window.removeEventListener('keydown',handleKey,true);document.removeEventListener('visibilitychange',hide);overlay.remove();}
 return {open,close,update,dispose,takePhoto,get isOpen(){return active;},get progress(){return progress;},get camera(){return photoCamera;}};
}
