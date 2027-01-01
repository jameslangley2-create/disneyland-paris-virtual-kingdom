import {fallbackCourse} from './course-config.mjs';
import {buildImportedScenery} from './imported-renderer.mjs';
import {buildThunderScenery} from './scenery.mjs';
import {buildMineCart,defaultLook} from './cart.mjs';
import {readRaceAvatar,appearanceForRace,RACE_AVATAR_KEY} from './avatar-bridge.mjs';
import {parseParkReturn} from './park-race-launch.mjs';
import {cameraOccluderOpacity} from './camera-occlusion.mjs';
import {newRace,addRacer,setReady,startRace,inputRace,stepRace,snapshot,TICK} from './race-core.mjs';
import {raceMusicSource} from './race-audio-config.mjs';
import {createRaceMusic} from './race-music.mjs';
const bundle=window.__thunderCourseBundle||{course:fallbackCourse,available:[]},course=bundle.course,{trackAt,sectionAt,signedTrackDelta}=course,TRACK_LENGTH=course.trackLength,LAPS=course.laps;
const B=BABYLON,$=id=>document.getElementById(id),show=(id,yes)=>$(id).classList.toggle('hidden',!yes),compact=matchMedia('(pointer: coarse)').matches||innerWidth<600;
const engine=new B.Engine($('world'),true,{preserveDrawingBuffer:true,stencil:true,antialias:true,adaptToDeviceRatio:false});
if(compact)engine.setHardwareScalingLevel(1.25);
const scene=new B.Scene(engine);scene.metadata={vkLowMemory:compact};scene.clearColor=new B.Color4(.48,.70,.87,1);scene.fogColor=B.Color3.FromHexString('#dfb48a');scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.0033;
const hemi=new B.HemisphericLight('desert bounce',new B.Vector3(0,1,0),scene);hemi.intensity=.83;hemi.diffuse.set(.96,.90,.81);hemi.groundColor.set(.40,.25,.20);
const sun=new B.DirectionalLight('late afternoon sunlight',new B.Vector3(-.46,-.8,.36),scene);sun.intensity=1.24;sun.diffuse.set(1,.88,.71);
const cam=new B.FreeCamera('mine cart chase',new B.Vector3(-9,6,-95),scene);cam.fov=compact?1.18:1.00;cam.minZ=.30;cam.maxZ=480;scene.activeCamera=cam;
scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;scene.imageProcessingConfiguration.exposure=1.05;scene.imageProcessingConfiguration.contrast=1.23;
// Horizontally broad painted cloud formations match the aspect of the
// actual screen; no portrait stretching and no imported scenery.
let skyTex,sky;
function paintSky(){if(skyTex){skyTex.dispose();sky?.dispose();}try{const w=compact?512:1024,h=Math.round(w*innerHeight/innerWidth),tex=skyTex=new B.DynamicTexture('original painted sky',{width:w,height:Math.min(h,1024)},scene,false),g=tex.getContext(),hh=tex.getSize().height,grad=g.createLinearGradient(0,0,0,hh);grad.addColorStop(0,'#2369b5');grad.addColorStop(.53,'#5bafdc');grad.addColorStop(1,'#edcfac');g.fillStyle=grad;g.fillRect(0,0,w,hh);
for(let j=0;j<5;j++){const x=w*(.1+j*.235),y=hh*(.21+.11*Math.sin(j*3.2+1)),rx=w*(.14+.018*Math.sin(j)),ry=hh*.018;for(let k=0;k<5;k++){g.save();g.translate(x+rx*(k-2)*.39,y+ry*Math.cos(k*1.9));g.scale(rx,ry*(.8+.4*Math.cos(k)));const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(255,248,228,.55)');q.addColorStop(.50,'rgba(255,248,228,.23)');q.addColorStop(1,'rgba(255,248,228,0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();}}tex.update();sky=new B.Layer('original desert sky horizon',null,scene,true);sky.texture=tex;sky.color=new B.Color4(1,1,1,1);}catch{}}
paintSky();
const scenery=course.imported?await buildImportedScenery(scene,bundle,{compact}):buildThunderScenery(scene,{compact});
if(course.imported){$('course-label').textContent=course.name+ (course.provenance?.synthetic?' · ORIGINAL TEST GEOMETRY':' · OWNER-LOCAL IMPORT');$('course-intro').textContent='Private verified imported route. Steer into curves, brake for tight bends and line up with boost strips.';}
const selector=$('course-selector');if(selector&&bundle.available?.length>1){selector.closest('label').hidden=false;selector.replaceChildren();for(const c of bundle.available){const option=document.createElement('option');option.value=c.id;option.textContent=c.name;option.selected=c.id===course.id;selector.append(option);}selector.addEventListener('change',()=>{const u=new URL(location.href);if(selector.value==='fallback')u.searchParams.delete('course');else u.searchParams.set('course',selector.value);location.assign(u.href);});}
let studio=null;try{studio=await import('../../models/guest/stylised.js?v=race-avatar49');}catch(error){console.warn('Avatar studio unavailable; existing park compatibility rig used',error);}
// Do not offer a separate character selector. The preview is using the
// actual saved VK look when the same-origin park has supplied one.
let session=null,local=null;try{session=window.sessionStorage;local=window.localStorage;}catch{}
const loadedAvatar=readRaceAvatar({session,local}),savedLook=loadedAvatar.look,returnPath=parseParkReturn(loadedAvatar.handoff,location.origin);
if(returnPath){show('return-to-park',true);$('return-to-park').addEventListener('click',()=>{try{session?.removeItem('vk-thunder-private');session?.removeItem(RACE_AVATAR_KEY);}catch{}location.assign(returnPath);});}
$('racer-name').textContent=savedLook.name;
$('racer-source').textContent=loadedAvatar.source==='standalone-preview'?'Standalone preview avatar · your existing VK look will be used when entering from the park.':'Your existing Virtual Kingdom avatar';
let hero=buildMineCart(scene,0,savedLook,studio,compact),cars=new Map(),state=null,you=null,key=null,room=null,seq=0,polling=false,sending=false,lastSeen=0,leaving=false,raceActive=false,lookYaw=0,resultShown=false,lastPos=null;
let localRace=null,localSeq=0,localLast=performance.now(),localAcc=0;const networkAvailable=!!window.__thunderLocalServer;
if(!networkAvailable){$('join-multi').disabled=true;$('join-multi').textContent='MULTIPLAYER · LOCAL SERVER ONLY';$('room-code').disabled=true;}
let musicPrefs={volume:.65,muted:false};try{const g=JSON.parse(localStorage.getItem('vk-settings-v1')||'{}'),l=JSON.parse(localStorage.getItem('vk-thunder-music')||'{}');const v=Number(g.musicVolume);musicPrefs={volume:Number.isFinite(v)?(v>1?v/100:v):.65,muted:!!g.muted,...l};}catch{}
const raceMusic=createRaceMusic({source:raceMusicSource,volume:musicPrefs.volume,muted:musicPrefs.muted,onBlocked:yes=>show('music-enable',yes),onError:()=>show('music-settings',false)});
show('music-settings',raceMusic.configured);$('music-mute').checked=musicPrefs.muted;$('music-volume').value=Math.round(musicPrefs.volume*100);
const saveMusic=()=>localStorage.setItem('vk-thunder-music',JSON.stringify(musicPrefs));
$('music-mute').addEventListener('change',()=>{musicPrefs.muted=$('music-mute').checked;raceMusic.setMuted(musicPrefs.muted);saveMusic();});
$('music-volume').addEventListener('input',()=>{musicPrefs.volume=+$('music-volume').value/100;raceMusic.setVolume(musicPrefs.volume);saveMusic();});$('music-enable').addEventListener('click',()=>raceMusic.tryPlay());
document.addEventListener('visibilitychange',()=>raceMusic.setVisible(!document.hidden));raceMusic.setVisible(!document.hidden);
const active={left:false,right:false,go:false,brake:false};
function input(){return {steer:+active.right-+active.left,throttle:+active.go,brake:+active.brake};}
function release(){for(const k of Object.keys(active))active[k]=false;document.querySelectorAll('[data-control]').forEach(b=>b.classList.remove('held'));}
const mappings={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'go',w:'go',W:'go',ArrowDown:'brake',s:'brake',S:'brake',' ':'brake'};
addEventListener('keydown',e=>{if(raceActive&&mappings[e.key]){e.preventDefault();active[mappings[e.key]]=true;}});
addEventListener('keyup',e=>{if(mappings[e.key]){e.preventDefault();active[mappings[e.key]]=false;}});
addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
for(const b of document.querySelectorAll('[data-control]')){const k=b.dataset.control;const stop=e=>{e.preventDefault();active[k]=false;b.classList.remove('held');};b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);active[k]=true;b.classList.add('held');});for(const e of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(e,stop);}
async function api(path,body=null,auth=true){
 const opts=body===null?{method:'GET'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};
 if(auth&&key)opts.headers={...opts.headers,Authorization:'Bearer '+key};
 const r=await fetch('/race/'+path,opts),data=await r.json();if(!r.ok)throw Error(data.error||'Race request failed');return data;
}
function updateSession(){if(!session)return;if(key&&room&&you)session.setItem('vk-thunder-private',JSON.stringify({key,room,you,seq,courseFingerprint:course.fingerprint}));else session.removeItem('vk-thunder-private');}
function msg(text){$('lobby-message').textContent=text||'';}
function updateRoster(){
 const el=$('roster');el.replaceChildren();
 for(const r of state.racers){const row=document.createElement('div');row.className='roster-row'+(r.ready?' ready':'');const chip=document.createElement('span');chip.className='chip';chip.style.background=r.appearance?.outfit||'#654b3a';chip.textContent=r.name[0]?.toUpperCase()||'?';const name=document.createElement('b');name.textContent=r.name+(r.id===you?' (You)':'')+(r.cast?' · Cast':'');const status=document.createElement('small');status.textContent=!r.online?'OFFLINE':r.ready?'READY':'WAITING';row.append(chip,name,status);el.append(row);}
 $('room-count').textContent=state.racers.length+' / 8';$('room-title').textContent=state.room;$('room-mode').textContent=state.mode==='practice'?'SOLO PRACTICE · CAST':'PRIVATE MULTIPLAYER';
 const me=state.racers.find(r=>r.id===you),humans=state.racers.filter(r=>!r.cast);
 $('ready').textContent=me?.ready?'NOT READY':'READY';
 $('start').disabled=state.host!==you||humans.length<(state.mode==='practice'?1:2)||humans.some(r=>!r.ready||!r.online);
 $('start').textContent=state.host===you?'START RACE':'WAITING FOR HOST';
 $('room-hint').textContent=state.mode==='practice'?'Ready when you are. Three Cast drivers join your practice.':humans.length<2?'Share the room code with a second local player.':'All real players must be ready; the host starts.';
}
function placeText(n){const end=n%100;return n+([11,12,13].includes(end)?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th'));}
function timeText(n){if(n===null)return 'Racing';const mm=Math.floor(n/60),ss=(n%60).toFixed(2).padStart(5,'0');return mm+':'+ss;}
function results(){
 const me=state.racers.find(r=>r.id===you);if(!me)return;
 show('results',true);$('result-title').textContent=me.finishTime!==null?(me.place===1?'You won the rally!':placeText(me.place)+' place!'):'Race ended';
 $('result-note').textContent=me.finishTime!==null?LAPS+' laps completed · '+timeText(me.finishTime):'Time limit reached';
 $('standings').replaceChildren();for(const r of [...state.racers].sort((a,b)=>a.place-b.place)){const row=document.createElement('div');row.className='stand-row';const p=document.createElement('strong');p.textContent=placeText(r.place);const b=document.createElement('b');b.textContent=r.name+(r.cast?' · Cast':'');const t=document.createElement('span');t.textContent=timeText(r.finishTime);row.append(p,b,t);$('standings').append(row);}
 $('rematch').disabled=state.phase!=='finished'||state.host!==you;$('rematch').textContent=state.phase!=='finished'?'RACE FINISHING':state.host===you?'REMATCH':'WAITING FOR HOST';
}
function localSnapshot(){return {...snapshot(localRace),room:'PRACTICE',host:you};}
function makeLocalPractice(){
 localRace=newRace('practice',course);you='local-guest';room='PRACTICE';key=null;localSeq=0;addRacer(localRace,{id:you,name:savedLook.name,appearance:appearanceForRace(savedLook)});
 for(let i=0;i<3;i++)addRacer(localRace,{id:'cast-'+i,name:['Casey','Arthur','Léon'][i],appearance:{...defaultLook,skin:['#d5a17d','#a87551','#f1c7a5'][i],hair:['#322721','#686260','#b78145'][i],outfit:['#9d4738','#527158','#ad8042'][i]},cast:true});
 localLast=performance.now();localAcc=0;accept(localSnapshot());msg('');
}
function accept(data){if(data.courseId!==course.id||data.courseFingerprint!==course.fingerprint)throw Error('Race course revision mismatch');
 state={...data,you};lastSeen=performance.now();if(state.room)room=state.room;
 const me=state.racers?.find(r=>r.id===you);raceMusic.setRacing(state.phase==='racing'&&me?.finishTime===null);if(me&&Number.isFinite(me.inputSeq))seq=Math.max(seq,me.inputSeq+1);
 if(state.phase==='lobby'){
  raceActive=false;release();show('race-hud',false);show('results',false);show('lobby',true);show('join',false);show('room',true);updateRoster();lastPos=null;resultShown=false;
 }else{
  show('lobby',false);show('race-hud',true);raceActive=state.phase==='countdown'||state.phase==='racing';show('countdown',state.phase==='countdown');if(state.phase==='countdown')$('countdown').textContent=String(Math.max(1,Math.ceil(state.countdown)));
  const pos=me?.place||1;$('position').innerHTML=pos+'<sup>'+placeText(pos).replace(String(pos),'')+'</sup>';$('race-count').textContent='/ '+state.racers.length;
  $('lap').textContent=Math.min(LAPS,(me?.lap||0)+1)+' / '+LAPS;$('section').textContent=sectionAt(Math.max(0,me?.distance||0)).name;$('speed').querySelector('strong').textContent=Math.round((me?.speed||0)*3.6);show('boost',(me?.boost||0)>0);$('race-hud').classList.toggle('at-boost',(me?.boost||0)>0);
  if(me?.finishTime!==null&&me?.finishTime!==undefined||state.phase==='finished'){release();raceActive=false;results();}
 }
 updateSession();
}
async function join(mode){
 if(mode==='practice'){makeLocalPractice();return;}if(!networkAvailable){msg('Multiplayer requires the private local race server. Solo with Cast works offline.');return;}
 $('join-multi').disabled=$('join-practice').disabled=true;msg('Joining private race…');
 try{const data=await api('join',{room:$('room-code').value,name:savedLook.name,mode,appearance:appearanceForRace(savedLook),courseId:course.id,courseFingerprint:course.fingerprint},false);key=data.key;you=data.you;room=data.room;seq=0;msg('');accept(data);}
 catch(e){msg(e.message);}finally{$('join-multi').disabled=$('join-practice').disabled=false;}
}
$('join-multi').addEventListener('click',()=>join('multi'));$('join-practice').addEventListener('click',()=>join('practice'));
$('ready').addEventListener('click',async()=>{try{const me=state.racers.find(r=>r.id===you);if(localRace){setReady(localRace,you,!me.ready);accept(localSnapshot());}else accept(await api('ready',{room,ready:!me.ready}));msg('');}catch(e){msg(e.message);}});
$('start').addEventListener('click',async()=>{try{if(localRace){if(!startRace(localRace))throw Error('Ready first');accept(localSnapshot());}else accept(await api('start',{room}));msg('');}catch(e){msg(e.message);}});
$('rematch').addEventListener('click',async()=>{try{if(localRace)makeLocalPractice();else accept(await api('rematch',{room}));}catch(e){msg(e.message);}});
async function leave(){
 if(leaving)return;leaving=true;release();raceMusic.stop();try{if(key&&room)await api('leave',{room});}catch{}
 key=room=you=state=null;localRace=null;seq=0;raceActive=false;updateSession();for(const v of cars.values())v.cart.dispose();cars.clear();show('lobby',true);show('join',true);show('room',false);show('race-hud',false);show('results',false);msg('');leaving=false;lastPos=null;
}
$('leave').addEventListener('click',leave);$('exit-race').addEventListener('click',leave);$('result-leave').addEventListener('click',leave);
setInterval(()=>{if(!localRace)return;const now=performance.now();localAcc=Math.min(.18,localAcc+(now-localLast)/1000);localLast=now;while(localAcc>=TICK){localAcc-=TICK;if(localRace.phase==='countdown'||localRace.phase==='racing')inputRace(localRace,you,localSeq++,input());stepRace(localRace,TICK);}accept(localSnapshot());},80);
setInterval(async()=>{if(!key||polling||leaving)return;polling=true;try{accept(await api('state?room='+encodeURIComponent(room)));show('connection',false);}catch{if(performance.now()-lastSeen>900){show('connection',true);release();}}finally{polling=false;}},80);
setInterval(async()=>{if(!key||!raceActive||sending||leaving)return;sending=true;try{await api('input',{room,seq:seq++,input:input()});}catch{}finally{sending=false;}},50);
try{const s=JSON.parse(session?.getItem('vk-thunder-private')||'null');if(networkAvailable&&s?.key&&s?.room&&s?.you&&s.courseFingerprint===course.fingerprint){key=s.key;room=s.room;you=s.you;seq=s.seq||0;accept(await api('resume',{room}));}}catch{key=room=you=state=null;updateSession();}
function cameraFollow(t,dt,immediate=false,speed=0,boost=false,look=null){
 // Direction comes from the cart, not from an unrelated curve ahead. The
 // cart stays centred in the lower third while a slight predictive look
 // gives a clear view of the oncoming bend. Spring only in world-space.
 const tall=['fantasy pointed hat','fireworks champion hat','pirate tricorn'].includes(look?.hat),q=trackAt(t.distance,t.lane),back=(compact?5.75:5.3)+(tall?.65:0), a=trackAt(t.distance-back,t.lane*.88),heading=trackAt(t.distance+2.2,t.lane*.92);
 const desired=new B.Vector3(a.x,a.y+(compact?2.80:2.55)+(tall?.36:0),a.z),target=new B.Vector3(q.x+(heading.x-q.x)*.72,q.y+(compact?1.42:1.59)+(tall?.26:0),q.z+(heading.z-q.z)*.72);
 const f=immediate?1:1-Math.exp(-dt*15),g=immediate?1:1-Math.exp(-dt*21);
 cam.position=B.Vector3.Lerp(cam.position,desired,f);cam.setTarget(B.Vector3.Lerp(cam.getTarget(),target,g));
 const wanted=(compact?1.17:1.04)+(Math.min(1,speed/34)*.055)+(boost?.065:0);cam.fov+=(wanted-cam.fov)*(immediate?1:1-Math.exp(-dt*5));
 if(!Number.isFinite(cam.position.x))cam.position.set(q.x,q.y+3,q.z-5.5);
}
function cartFor(r,index){
 let v=cars.get(r.id);if(!v){const cart=buildMineCart(scene,index,r.appearance,studio,compact||r.id!==you,r.cast);v={cart,distance:r.distance,lane:r.lane,lastDistance:r.distance};cars.set(r.id,v);}return v;
}
let dust=null;try{const dt=new B.DynamicTexture('original cart dust',{width:64,height:64},scene,false),c=dt.getContext(),g=c.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'rgba(238,208,160,.69)');g.addColorStop(.55,'rgba(206,167,113,.32)');g.addColorStop(1,'rgba(187,149,99,0)');c.fillStyle=g;c.fillRect(0,0,64,64);dt.hasAlpha=true;dt.update();dust=new B.ParticleSystem('racer dust',compact?80:160,scene);dust.particleTexture=dt;dust.emitter=new B.Vector3(0,0,0);dust.minEmitBox.set(-.55,0,-.12);dust.maxEmitBox.set(.55,.15,.12);dust.color1=new B.Color4(.97,.76,.49,.46);dust.color2=new B.Color4(.81,.62,.39,.22);dust.colorDead=new B.Color4(.73,.54,.32,0);dust.minSize=.32;dust.maxSize=1.02;dust.minLifeTime=.39;dust.maxLifeTime=.82;dust.emitRate=0;dust.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;dust.minEmitPower=.6;dust.maxEmitPower=2.4;dust.updateSpeed=.016;dust.start();}catch{}
let elapsed=0,prevPhase='';
function frame(snap=false){
 const dt=Math.min(.05,engine.getDeltaTime()/1000)||.016;elapsed+=dt;scenery.update(dt);
 const phase=state?.phase||'join';
 if(phase==='join'||phase==='lobby'){if(dust)dust.emitRate=0;
  if(!hero)hero=buildMineCart(scene,0,savedLook,studio,compact);hero.root.setEnabled(true);const t=trackAt(-7.5,0);hero.update(t,0,0,dt);
  const a=trackAt(-15.5,-Math.min(4.8,course.halfWidth-.2)),b=trackAt(12,1.5);const k=snap?1:1-Math.exp(-dt*4);cam.position=B.Vector3.Lerp(cam.position,new B.Vector3(a.x,a.y+4.8,a.z),k);cam.setTarget(B.Vector3.Lerp(cam.getTarget(),new B.Vector3(b.x,b.y+1.8,b.z),k));
  for(const v of cars.values())v.cart.root.setEnabled(false);
 }else{
  if(hero){hero.dispose();hero=null;}const me=state.racers.find(r=>r.id===you);const now=performance.now(),lat=Math.max(0,Math.min(.12,(now-lastSeen)/1000));
  for(let i=0;i<state.racers.length;i++){
   const r=state.racers[i],point=trackAt(r.distance,r.lane),mp=me?trackAt(me.distance,me.lane):point,near=r.id===you||Math.hypot(point.x-mp.x,point.y-mp.y,point.z-mp.z)<(compact?95:150);
   if(!near&&!cars.has(r.id))continue;const v=cartFor(r,i),goal=r.distance+(phase==='racing'&&r.finishTime===null?r.speed*lat:0),blend=1-Math.exp(-dt*17);
   if(snap||Math.abs(goal-v.distance)>18||prevPhase==='lobby'||prevPhase==='join'){v.distance=goal;v.lane=r.lane;}else{v.distance+=(goal-v.distance)*blend;v.lane+=(r.lane-v.lane)*blend;}
   const local=me?.id===r.id,t=trackAt(v.distance,v.lane),m=me?trackAt(me.distance,me.lane):t,visible=local||Math.hypot(t.x-m.x,t.y-m.y,t.z-m.z)<(compact?90:145);
   v.cart.root.setEnabled(visible);if(visible){v.cart.update(t,r.speed,local?input().steer:(r.lane-v.lane)*1.4,dt);
    const tall=['fantasy pointed hat','fireworks champion hat','pirate tricorn'].includes(me?.appearance?.hat);
    v.cart.setCameraFade(cameraOccluderOpacity({isLocal:local,relativeS:signedTrackDelta(v.distance,me?.distance??v.distance),lateralDelta:v.lane-(me?.lane??v.lane),compact,tall}));
   }
   if(local){cameraFollow(v,dt,snap||prevPhase==='lobby'||prevPhase==='join'||lastPos===null,r.speed,r.boost>0,r.appearance);lastPos=v.distance;if(dust){const behind=trackAt(v.distance-1.45,v.lane);dust.emitter.set(behind.x,behind.y+.20,behind.z);dust.direction1.set(-Math.sin(t.yaw)*2,.25,-Math.cos(t.yaw)*2);dust.direction2.set(-Math.sin(t.yaw)*4,.9,-Math.cos(t.yaw)*4);dust.emitRate=phase==='racing'?Math.round(Math.min(compact?65:125,r.speed*(r.boost>0?5.8:3.1))):0;}}
  }
 }
 prevPhase=phase;scene.render();
}
engine.runRenderLoop(frame);let resizeTimer;window.addEventListener('resize',()=>{engine.resize();clearTimeout(resizeTimer);resizeTimer=setTimeout(paintSky,150);});
await scene.whenReadyAsync();show('loading',false);show('lobby',!(state&&state.phase!=='lobby'));
window.__thunderQA={ready:true,scene,engine,scenery,frame, pause(){engine.stopRenderLoop(frame);},resume(){engine.runRenderLoop(frame);},get state(){return state;},get you(){return you;},get cars(){return cars;},get compact(){return compact;},get studio(){return studio;},get course(){return course;},get avatarSource(){return loadedAvatar.source;},get avatarLook(){return {...savedLook};},get music(){return raceMusic.status;}}; // Local-only actual prototype QA
