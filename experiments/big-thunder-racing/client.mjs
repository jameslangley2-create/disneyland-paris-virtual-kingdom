import {trackAt,TRACK_LENGTH,LAPS,sectionAt} from './track.mjs';
import {buildThunderScenery} from './scenery.mjs';
import {buildMineCart,defaultLook} from './cart.mjs';
import {newRace,addRacer,setReady,startRace,inputRace,stepRace,snapshot,TICK} from './race-core.mjs';
import {raceMusicSource} from './race-audio-config.mjs';
import {createRaceMusic} from './race-music.mjs';
const B=BABYLON,$=id=>document.getElementById(id),show=(id,yes)=>$(id).classList.toggle('hidden',!yes),compact=matchMedia('(pointer: coarse)').matches||innerWidth<600;
const engine=new B.Engine($('world'),true,{preserveDrawingBuffer:true,stencil:true,antialias:true,adaptToDeviceRatio:false});
if(compact)engine.setHardwareScalingLevel(1.25);
const scene=new B.Scene(engine);scene.metadata={vkLowMemory:compact};scene.clearColor=new B.Color4(.65,.80,.87,1);scene.fogColor=B.Color3.FromHexString('#e4c4a2');scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.0028;
const hemi=new B.HemisphericLight('desert bounce',new B.Vector3(0,1,0),scene);hemi.intensity=.95;hemi.diffuse.set(1,.91,.77);hemi.groundColor.set(.55,.34,.24);
const sun=new B.DirectionalLight('late afternoon sunlight',new B.Vector3(-.46,-.8,.36),scene);sun.intensity=1.1;sun.diffuse.set(1,.86,.70);
const cam=new B.FreeCamera('mine cart chase',new B.Vector3(-9,6,-95),scene);cam.fov=compact?1.04:1.05;cam.minZ=.30;cam.maxZ=480;scene.activeCamera=cam;
scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;scene.imageProcessingConfiguration.exposure=1.06;
// Sky dome uses an original painted gradient and soft cloud bands, with
// no photos or downloaded scene art. Static distant horizon, no live light.
try{const skyTex=new B.DynamicTexture('original desert sky',{width:compact?512:1024,height:compact?256:512},scene,false),g=skyTex.getContext(),w=skyTex.getSize().width,h=skyTex.getSize().height,grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#367aaa');grad.addColorStop(.28,'#6da8ce');grad.addColorStop(.48,'#c8dce0');grad.addColorStop(.57,'#e8c6a2');grad.addColorStop(1,'#8a7255');g.fillStyle=grad;g.fillRect(0,0,w,h);
 for(let j=0;j<16;j++){const x=(j*.127*w)%w,y=h*(.22+.14*Math.sin(j*4.2)**2),r=w*(.038+.016*Math.sin(j*3.1));for(let k=0;k<4;k++){const q=g.createRadialGradient(x+k*r*.39,y+Math.sin(k)*r*.08,0,x+k*r*.39,y+Math.sin(k)*r*.08,r*.65);q.addColorStop(0,'rgba(255,244,218,.45)');q.addColorStop(.6,'rgba(255,244,218,.20)');q.addColorStop(1,'rgba(255,244,218,0)');g.fillStyle=q;g.fillRect(x-r,y-r,x+r*3<0?0:r*4,r*2);}}skyTex.update();const sky=B.MeshBuilder.CreateSphere('painted sky dome',{diameter:650,segments:24,sideOrientation:B.Mesh.BACKSIDE},scene),m=new B.StandardMaterial('sky paint',scene);m.diffuseTexture=skyTex;m.disableLighting=true;m.specularColor.set(0,0,0);m.fogEnabled=false;m.backFaceCulling=false;sky.material=m;sky.infiniteDistance=true;sky.isPickable=false;}catch{}
const scenery=buildThunderScenery(scene,{compact});
let studio=null;try{studio=await import('../../models/guest/stylised.js?v=vintage1');}catch(error){console.warn('Avatar studio unavailable; existing park compatibility rig used',error);}
let savedLook=defaultLook;try{const a=JSON.parse(localStorage.getItem('vk-avatar')||'null');if(a&&typeof a==='object')savedLook={...defaultLook,...a};}catch{}
$('nickname').value=String(savedLook.name||'Park Guest').slice(0,18);
if([...$('look-skin').options].some(o=>o.value===savedLook.skin))$('look-skin').value=savedLook.skin;
if([...$('look-colour').options].some(o=>o.value===savedLook.outfit))$('look-colour').value=savedLook.outfit;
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
function updateSession(){if(key&&room&&you)sessionStorage.setItem('vk-thunder-private',JSON.stringify({key,room,you,seq}));else sessionStorage.removeItem('vk-thunder-private');}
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
 $('result-note').textContent=me.finishTime!==null?'Three laps completed · '+timeText(me.finishTime):'Time limit reached';
 $('standings').replaceChildren();for(const r of [...state.racers].sort((a,b)=>a.place-b.place)){const row=document.createElement('div');row.className='stand-row';const p=document.createElement('strong');p.textContent=placeText(r.place);const b=document.createElement('b');b.textContent=r.name+(r.cast?' · Cast':'');const t=document.createElement('span');t.textContent=timeText(r.finishTime);row.append(p,b,t);$('standings').append(row);}
 $('rematch').disabled=state.phase!=='finished'||state.host!==you;$('rematch').textContent=state.phase!=='finished'?'RACE FINISHING':state.host===you?'REMATCH':'WAITING FOR HOST';
}
function localSnapshot(){return {...snapshot(localRace),room:'PRACTICE',host:you};}
function makeLocalPractice(){
 localRace=newRace('practice');you='local-guest';room='PRACTICE';key=null;localSeq=0;addRacer(localRace,{id:you,name:$('nickname').value.trim().slice(0,18)||'Park Guest',appearance:{...savedLook,skin:$('look-skin').value,outfit:$('look-colour').value}});
 for(let i=0;i<3;i++)addRacer(localRace,{id:'cast-'+i,name:['Casey','Arthur','Léon'][i],appearance:{...defaultLook,skin:['#d5a17d','#a87551','#f1c7a5'][i],hair:['#322721','#686260','#b78145'][i],outfit:['#9d4738','#527158','#ad8042'][i]},cast:true});
 localLast=performance.now();localAcc=0;accept(localSnapshot());msg('');
}
function accept(data){
 state={...data,you};lastSeen=performance.now();if(state.room)room=state.room;
 const me=state.racers?.find(r=>r.id===you);raceMusic.setRacing(state.phase==='racing'&&me?.finishTime===null);if(me&&Number.isFinite(me.inputSeq))seq=Math.max(seq,me.inputSeq+1);
 if(state.phase==='lobby'){
  raceActive=false;release();show('race-hud',false);show('results',false);show('lobby',true);show('join',false);show('room',true);updateRoster();lastPos=null;resultShown=false;
 }else{
  show('lobby',false);show('race-hud',true);raceActive=state.phase==='countdown'||state.phase==='racing';show('countdown',state.phase==='countdown');if(state.phase==='countdown')$('countdown').textContent=String(Math.max(1,Math.ceil(state.countdown)));
  const pos=me?.place||1;$('position').innerHTML=pos+'<sup>'+placeText(pos).replace(String(pos),'')+'</sup>';$('race-count').textContent='/ '+state.racers.length;
  $('lap').textContent=Math.min(LAPS,(me?.lap||0)+1)+' / '+LAPS;$('section').textContent=sectionAt(Math.max(0,me?.distance||0)).name;$('speed').querySelector('strong').textContent=Math.round((me?.speed||0)*3.6);show('boost',(me?.boost||0)>0);
  if(me?.finishTime!==null&&me?.finishTime!==undefined||state.phase==='finished'){release();raceActive=false;results();}
 }
 updateSession();
}
async function join(mode){
 if(mode==='practice'){makeLocalPractice();return;}if(!networkAvailable){msg('Multiplayer requires the private local race server. Solo with Cast works offline.');return;}
 $('join-multi').disabled=$('join-practice').disabled=true;msg('Joining private race…');
 try{const data=await api('join',{room:$('room-code').value,name:$('nickname').value,mode,appearance:{...savedLook,skin:$('look-skin').value,outfit:$('look-colour').value}},false);key=data.key;you=data.you;room=data.room;seq=0;msg('');accept(data);}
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
try{const s=JSON.parse(sessionStorage.getItem('vk-thunder-private')||'null');if(networkAvailable&&s?.key&&s?.room&&s?.you){key=s.key;room=s.room;you=s.you;seq=s.seq||0;accept(await api('resume',{room}));}}catch{key=room=you=state=null;updateSession();}
function cameraFollow(t,dt,immediate=false){
 const a=trackAt(t.distance-7.0,t.lane*.60),b=trackAt(t.distance+9.5,t.lane*.25),q=trackAt(t.distance,t.lane);
 const desired=new B.Vector3(a.x,a.y+3.25,a.z),target=new B.Vector3(b.x,b.y+1.05,b.z),f=immediate?1:1-Math.exp(-dt*9);
 cam.position=B.Vector3.Lerp(cam.position,desired,f);cam.setTarget(B.Vector3.Lerp(cam.getTarget(),target,f));
 if(!Number.isFinite(cam.position.x))cam.position.set(q.x,q.y+5,q.z-7);
}
function cartFor(r,index){
 let v=cars.get(r.id);if(!v){const cart=buildMineCart(scene,index,r.appearance,studio,compact||r.id!==you,r.cast);v={cart,distance:r.distance,lane:r.lane,lastDistance:r.distance};cars.set(r.id,v);}return v;
}
let dust=null;try{const dt=new B.DynamicTexture('original cart dust',{width:64,height:64},scene,false),c=dt.getContext(),g=c.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'rgba(238,208,160,.69)');g.addColorStop(.55,'rgba(206,167,113,.32)');g.addColorStop(1,'rgba(187,149,99,0)');c.fillStyle=g;c.fillRect(0,0,64,64);dt.hasAlpha=true;dt.update();dust=new B.ParticleSystem('racer dust',compact?80:160,scene);dust.particleTexture=dt;dust.emitter=new B.Vector3(0,0,0);dust.minEmitBox.set(-.55,0,-.12);dust.maxEmitBox.set(.55,.15,.12);dust.color1=new B.Color4(.95,.76,.49,.34);dust.color2=new B.Color4(.81,.62,.39,.22);dust.colorDead=new B.Color4(.73,.54,.32,0);dust.minSize=.18;dust.maxSize=.73;dust.minLifeTime=.25;dust.maxLifeTime=.58;dust.emitRate=0;dust.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;dust.minEmitPower=.6;dust.maxEmitPower=2.4;dust.updateSpeed=.016;dust.start();}catch{}
let elapsed=0,prevPhase='';
function frame(snap=false){
 const dt=Math.min(.05,engine.getDeltaTime()/1000)||.016;elapsed+=dt;scenery.update(dt);
 const phase=state?.phase||'join';
 if(phase==='join'||phase==='lobby'){if(dust)dust.emitRate=0;
  if(!hero)hero=buildMineCart(scene,0,savedLook,studio,compact);hero.root.setEnabled(true);const t=trackAt(-7.5,0);hero.update(t,0,0,dt);
  const a=trackAt(-15.5,-4.8),b=trackAt(12,1.5);const k=snap?1:1-Math.exp(-dt*4);cam.position=B.Vector3.Lerp(cam.position,new B.Vector3(a.x,a.y+4.8,a.z),k);cam.setTarget(B.Vector3.Lerp(cam.getTarget(),new B.Vector3(b.x,b.y+1.8,b.z),k));
  for(const v of cars.values())v.cart.root.setEnabled(false);
 }else{
  if(hero){hero.dispose();hero=null;}const me=state.racers.find(r=>r.id===you);const now=performance.now(),lat=Math.max(0,Math.min(.12,(now-lastSeen)/1000));
  for(let i=0;i<state.racers.length;i++){
   const r=state.racers[i],point=trackAt(r.distance,r.lane),mp=me?trackAt(me.distance,me.lane):point,near=r.id===you||Math.hypot(point.x-mp.x,point.y-mp.y,point.z-mp.z)<(compact?95:150);
   if(!near&&!cars.has(r.id))continue;const v=cartFor(r,i),goal=r.distance+(phase==='racing'&&r.finishTime===null?r.speed*lat:0),blend=1-Math.exp(-dt*17);
   if(snap||Math.abs(goal-v.distance)>18||prevPhase==='lobby'||prevPhase==='join'){v.distance=goal;v.lane=r.lane;}else{v.distance+=(goal-v.distance)*blend;v.lane+=(r.lane-v.lane)*blend;}
   const local=me?.id===r.id,t=trackAt(v.distance,v.lane),m=me?trackAt(me.distance,me.lane):t,visible=local||Math.hypot(t.x-m.x,t.y-m.y,t.z-m.z)<(compact?90:145);
   v.cart.root.setEnabled(visible);if(visible)v.cart.update(t,r.speed,local?input().steer:(r.lane-v.lane)*1.4,dt);
   if(local){cameraFollow(v,dt,snap||prevPhase==='lobby'||prevPhase==='join'||lastPos===null);lastPos=v.distance;if(dust){const behind=trackAt(v.distance-1.45,v.lane);dust.emitter.set(behind.x,behind.y+.20,behind.z);dust.direction1.set(-Math.sin(t.yaw)*2,.25,-Math.cos(t.yaw)*2);dust.direction2.set(-Math.sin(t.yaw)*4,.9,-Math.cos(t.yaw)*4);dust.emitRate=phase==='racing'?Math.round(Math.min(compact?50:95,r.speed*(r.boost>0?5:2.8))):0;}}
  }
 }
 prevPhase=phase;scene.render();
}
engine.runRenderLoop(frame);window.addEventListener('resize',()=>engine.resize());
await scene.whenReadyAsync();show('loading',false);show('lobby',!(state&&state.phase!=='lobby'));
window.__thunderQA={ready:true,scene,engine,scenery,frame, pause(){engine.stopRenderLoop(frame);},resume(){engine.runRenderLoop(frame);},get state(){return state;},get you(){return you;},get cars(){return cars;},get compact(){return compact;},get studio(){return studio;},get music(){return raceMusic.status;}}; // Local-only actual prototype QA
