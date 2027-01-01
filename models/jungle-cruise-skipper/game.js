import {buildSkipperBoat} from "./boat.js";
import {createSkipperWorld} from "./world.js";
import {REWARD_CONFIG,laughLabel,readDemoSave,scoreCruise,tipForLaugh,todayStamp,writeDemoSave} from "./rewards.js";
import {CHANNEL_HALF,JOURNAL_PAGES,JOKE_STOPS,OBSTACLES,REHEARSAL_SECONDS,STEER_LIMIT,TRIP_SECONDS,WILDLIFE,clamp,journalComplete,pageComplete,pathFrame,pickHippoPlan,sceneAt} from "./route.js";

const SAVE=readDemoSave();

function hornSound(){
 try{
  const ctx=hornSound.ctx||(hornSound.ctx=new (window.AudioContext||window.webkitAudioContext)());
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type="sawtooth";osc.frequency.setValueAtTime(220,ctx.currentTime);osc.frequency.exponentialRampToValueAtTime(140,ctx.currentTime+.28);
  gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.12,ctx.currentTime+.03);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.32);
  osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.34);
 }catch{}
}

export function startSkipperDemo(host){
 const params=new URLSearchParams(location.search);
 const debug=params.get("debug")==="1"||params.has("jump");
 host.innerHTML=`
  <canvas id="skipper-canvas" aria-label="Jungle Cruise Skipper Demo river"></canvas>
  <div class="skipper-ui">
   <header class="skipper-top">
    <div><small>VIRTUAL KINGDOM · DEMO MODE</small><h1>Jungle Cruise Skipper Demo</h1></div>
    <div class="skipper-top-actions">
     <button type="button" data-act="journal">Journal</button>
     <button type="button" data-act="pause">Pause</button>
    </div>
   </header>
   <section class="skipper-hud" hidden>
    <div><small>SCENE</small><strong data-hud="scene">Adventure Dock</strong></div>
    <div><small>TIME</small><strong data-hud="time">4:00</strong></div>
    <div><small>PHOTOS</small><strong data-hud="photos">0</strong></div>
    <div><small>HITS</small><strong data-hud="hits">0</strong></div>
    <div class="skipper-progress"><i data-hud="bar"></i></div>
   </section>
   <p class="skipper-toast" data-hud="toast" role="status"></p>
   <div class="skipper-menu">
    <p class="kicker">PLAYTEST · ALONGSIDE THE EXISTING SAFARI</p>
    <h2>You are the skipper</h2>
    <p>The boat follows the river. Steer left and right to weave past rocks, logs and crocodiles. Blast the horn when hippos surface. Snap rare animals for the expedition journal, and pick a pun when passengers want a joke.</p>
    <p class="note">This demo does not change the current Jungle Cruise, Park Coins, or wardrobe. Rewards are shown on the end screen from one config object.</p>
    <div class="skipper-actions">
     <button type="button" data-act="start">Start 4-minute cruise</button>
     <button type="button" data-act="rehearse">Quick rehearsal</button>
     <button type="button" data-act="howto">How to skipper</button>
    </div>
   </div>
   <div class="skipper-controls" hidden>
    <button type="button" data-act="left" aria-label="Steer left">◀</button>
    <button type="button" data-act="horn">HORN</button>
    <button type="button" data-act="photo">PHOTO</button>
    <button type="button" data-act="right" aria-label="Steer right">▶</button>
   </div>
   <div class="joke-panel" hidden>
    <small>SKIPPER JOKE</small>
    <h3 data-joke="title">Temple Ruins</h3>
    <p>Pick a pun. The passenger laugh meter decides the tip.</p>
    <div class="joke-cards" data-joke="cards"></div>
    <div class="laugh-meter" hidden data-joke="meter"><span>Laugh meter</span><i></i><b data-joke="laugh"></b></div>
   </div>
   <div class="hippo-banner" hidden data-hud="hippo">HIPPO SURFACING · BLAST THE HORN</div>
   <div class="journal-panel" hidden>
    <header><h3>Expedition Journal</h3><button type="button" data-act="close-journal">×</button></header>
    <div data-journal="pages"></div>
    <p data-journal="hat"></p>
   </div>
   <div class="end-panel" hidden>
    <h2>Cruise complete</h2>
    <ul data-end="lines"></ul>
    <p class="end-total" data-end="total"></p>
    <p class="note" data-end="hat"></p>
    <div class="skipper-actions">
     <button type="button" data-act="again">Cruise again</button>
     <button type="button" data-act="menu">Back to menu</button>
    </div>
   </div>
   <div class="pause-panel" hidden>
    <h2>Paused</h2>
    <button type="button" data-act="resume">Resume</button>
    <button type="button" data-act="menu">Leave cruise</button>
   </div>
   ${debug?'<div class="debug-bar"><button data-jump="0.02">Dock</button><button data-jump="0.14">Temple</button><button data-jump="0.30">Hippos</button><button data-jump="0.46">Elephants</button><button data-jump="0.62">Gorillas</button><button data-jump="0.80">Falls</button><button data-jump="0.94">Grotto</button><button data-act="force-joke">Joke</button><button data-act="force-hippo">Hippo</button></div>':""}
  </div>`;

 const canvas=host.querySelector("#skipper-canvas");
 const $=s=>host.querySelector(s);
 const hud=$(".skipper-hud"),menu=$(".skipper-menu"),controls=$(".skipper-controls"),toast=$("[data-hud=toast]");
 const jokePanel=$(".joke-panel"),journalPanel=$(".journal-panel"),endPanel=$(".end-panel"),pausePanel=$(".pause-panel"),hippoBanner=$(".hippo-banner");
 const world=createSkipperWorld(canvas,{quality:devicePixelRatio>1?.85:1});
 const boat=buildSkipperBoat(world.scene);
 const keys=new Set();
 let phase="menu",tripSeconds=TRIP_SECONDS,u=0,lat=0,latVel=0,hits=0,tips=0,photos=new Set(SAVE.journal),foundThisRun=new Set();
 let jokeIndex=0,activeJoke=null,hippoPlan=pickHippoPlan(Date.now()%100000),activeHippo=null,rock=0,steerHold=0,paused=false,elapsed=0,last=performance.now(),raf=0,firstOfDay=SAVE.lastCruiseDate!==todayStamp();
 let rehearsal=false;

 const say=(text,ms=2200)=>{toast.textContent=text;clearTimeout(say.t);say.t=setTimeout(()=>{if(toast.textContent===text)toast.textContent="";},ms);};
 const hudSet=(k,v)=>{const n=host.querySelector("[data-hud="+k+"]");if(n)n.textContent=v;};

 function renderJournal(){
  const wrap=$("[data-journal=pages]");wrap.replaceChildren();
  JOURNAL_PAGES.forEach(page=>{
   const card=document.createElement("article");card.className="journal-page"+(pageComplete(page,photos)?" done":"");
   card.innerHTML="<h4>"+page.title+"</h4><ul>"+page.need.map(id=>{
    const animal=WILDLIFE.find(a=>a.id===id);return "<li class='"+(photos.has(id)?"got":"")+"'>"+(photos.has(id)?"✓ ":"○ ")+animal.name+(animal.rare?" · rare":"")+"</li>";
   }).join("")+"</ul>";
   wrap.append(card);
  });
  const hat=$("[data-journal=hat]");
  hat.textContent=journalComplete(photos)?"Journal complete. Skipper Hat unlock is stubbed in this demo — "+REWARD_CONFIG.skipperHat.purchaseNote:"Fill every page to stub-unlock the Skipper Hat.";
 }

 function jumpTo(value){
  u=clamp(value,0,.99);elapsed=u*tripSeconds;
  jokeIndex=JOKE_STOPS.findIndex(stop=>stop.u>u);if(jokeIndex<0)jokeIndex=JOKE_STOPS.length;
  jokePanel.hidden=true;activeJoke=null;if(phase==="joke")phase="cruise";
  if(activeHippo){activeHippo.root.setEnabled(false);activeHippo=null;hippoBanner.hidden=true;}
  world.hippoActors.forEach(actor=>{if(actor.win.u<u){actor.phase="done";actor.root.setEnabled(false);}else if(actor.phase==="done"&&actor.win.u>=u)actor.phase="idle";});
  world.followCamera.snap=true;placeBoat();controls.hidden=phase!=="cruise";
  say("Jumped to "+sceneAt(u).name);
 }

 function placeBoat(){
  const f=pathFrame(u);
  boat.root.position.set(f.x+f.nx*lat,.08,f.z+f.nz*lat);
  boat.root.rotation.y=f.yaw+latVel*.08;
 }

 function resetRun(seconds){
  tripSeconds=seconds;u=params.get("jump")?clamp(parseFloat(params.get("jump"))||0,0,.98):0;lat=0;latVel=0;hits=0;tips=0;foundThisRun=new Set();
  jokeIndex=0;activeJoke=null;activeHippo=null;rock=0;elapsed=0;paused=false;steerHold=0;
  hippoPlan=pickHippoPlan((Math.random()*1e9)|0);world.ensureHippos(hippoPlan).forEach(a=>{a.root.setEnabled(false);a.phase="idle";a.rise=0;});
  world.obstacleMeshes.forEach(o=>o.hit=false);
  placeBoat();
 }

 function showMenu(){
  phase="menu";menu.hidden=false;hud.hidden=true;controls.hidden=true;jokePanel.hidden=true;endPanel.hidden=true;pausePanel.hidden=true;hippoBanner.hidden=true;
 }

 function begin(seconds,isRehearsal=false){
  rehearsal=isRehearsal;resetRun(seconds);phase="cruise";menu.hidden=true;endPanel.hidden=true;pausePanel.hidden=true;hud.hidden=false;controls.hidden=false;world.followCamera.snap=true;
  say(isRehearsal?"Rehearsal cruise · same river, faster current.":"Cast off. Steer gently and watch the banks.");
 }

 function collide(){
  hits++;rock=1;latVel*=-.35;say("Bump! Ease around the obstacle.");
 }

 function tryPhoto(id){
  const animal=WILDLIFE.find(a=>a.id===id)||WILDLIFE.find(a=>Math.abs(a.u-u)<.035);
  if(!animal){say("No wildlife in the viewfinder.");return;}
  if(Math.abs(animal.u-u)>.06){say(animal.name+" is out of range.");return;}
  if(photos.has(animal.id)&&foundThisRun.has(animal.id)){say(animal.name+" is already in the journal.");return;}
  photos.add(animal.id);foundThisRun.add(animal.id);
  SAVE.journal=[...photos];
  if(journalComplete(photos))SAVE.hatUnlocked=true;
  writeDemoSave(SAVE);
  say("Photographed "+animal.name+"!");
  hudSet("photos",String(foundThisRun.size));
 }

 function openJoke(stop){
  activeJoke={stop,picked:false};phase="joke";jokePanel.hidden=false;controls.hidden=true;
  $("[data-joke=title]").textContent=stop.title;
  const cards=$("[data-joke=cards]");cards.replaceChildren();
  $("[data-joke=meter]").hidden=true;
  stop.cards.forEach((card,i)=>{
   const b=document.createElement("button");b.type="button";b.className="joke-card";b.innerHTML="<small>PUN "+(i+1)+"</small><span>"+card.text+"</span>";
   b.onclick=()=>chooseJoke(card);cards.append(b);
  });
 }

 function chooseJoke(card){
  if(!activeJoke||activeJoke.picked)return;activeJoke.picked=true;
  const laugh=clamp(card.laugh+(Math.random()-.5)*.08,0.15,1);
  const tip=tipForLaugh(laugh);tips+=tip;
  const meter=$("[data-joke=meter]");meter.hidden=false;meter.querySelector("i").style.width=(laugh*100)+"%";
  $("[data-joke=laugh]").textContent=laughLabel(laugh)+" · +"+tip+" tip";
  say("Passengers tip "+tip+".");
  setTimeout(()=>{jokePanel.hidden=true;activeJoke=null;phase="cruise";controls.hidden=false;},1400);
 }

 function startHippo(actor){
  activeHippo=actor;actor.phase="up";actor.rise=0;actor.timer=0;actor.root.setEnabled(true);
  const f=pathFrame(Math.min(.99,u+.014));actor.root.position.set(f.x+f.nx*actor.win.side*1.5,-.35,f.z+f.nz*actor.win.side*1.5);
  hippoBanner.hidden=false;say("Hippo surfacing! Horn!");
 }

 function resolveHippo(success){
  if(!activeHippo)return;
  if(success){say("Horn blast! The hippo dives.");activeHippo.phase="dive";}
  else{hits++;rock=1.3;say("The hippo rocks the boat!");activeHippo.phase="hit";}
  hippoBanner.hidden=true;
  const actor=activeHippo;activeHippo=null;
  setTimeout(()=>{actor.root.setEnabled(false);actor.phase="done";},700);
 }

 function blastHorn(){
  hornSound();
  if(activeHippo&&activeHippo.phase==="up")resolveHippo(true);
  else say("HOOO-rnk!");
 }

 function finishCruise(){
  phase="end";controls.hidden=true;hud.hidden=true;hippoBanner.hidden=true;
  const complete=journalComplete(photos);
  if(complete)SAVE.hatUnlocked=true;
  const first=SAVE.lastCruiseDate!==todayStamp();
  const result=scoreCruise({finished:true,hits,photos:foundThisRun.size,journalComplete:complete,tips,firstOfDay:first});
  SAVE.lastCruiseDate=todayStamp();SAVE.cruises=(SAVE.cruises||0)+1;SAVE.journal=[...photos];writeDemoSave(SAVE);
  const list=$("[data-end=lines]");list.replaceChildren();
  result.lines.forEach(line=>{const li=document.createElement("li");li.textContent=line.label+" · "+line.amount;list.append(li);});
  $("[data-end=total]").textContent="Demo payout: "+result.total+" "+result.currencyName+" (not added to the live wallet)";
  $("[data-end=hat]").textContent=SAVE.hatUnlocked?"Skipper Hat stub unlocked from the journal. "+REWARD_CONFIG.skipperHat.purchaseNote:"Photograph every journal animal to stub-unlock the Skipper Hat.";
  endPanel.hidden=false;
 }

 function tick(now){
  raf=requestAnimationFrame(tick);
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(phase==="menu"||phase==="end"){
   u=(u+dt*.012)%1;lat=Math.sin(now/1400)*.6;placeBoat();
  }else if(!paused&&(phase==="cruise"||phase==="joke"||phase==="hippo")){
   if(phase==="cruise"){
    elapsed+=dt;u=clamp(elapsed/tripSeconds,0,1);
    const left=keys.has("ArrowLeft")||keys.has("a")||keys.has("A")||steerHold<0;
    const right=keys.has("ArrowRight")||keys.has("d")||keys.has("D")||steerHold>0;
    const steer=(right?1:0)-(left?1:0);
    latVel+=steer*7.2*dt;latVel*=Math.pow(.08,dt);lat=clamp(lat+latVel*dt,-STEER_LIMIT,STEER_LIMIT);
    if(Math.abs(lat)>CHANNEL_HALF-.4){lat=Math.sign(lat)*(CHANNEL_HALF-.4);latVel*=-.2;}
    for(const o of world.obstacleMeshes){
     if(o.hit)continue;if(Math.abs(o.def.u-u)<.012&&Math.abs(o.def.lat-lat)<o.def.r+.55){o.hit=true;collide();}
    }
    const stop=JOKE_STOPS[jokeIndex];
    if(stop&&u>=stop.u){jokeIndex++;openJoke(stop);}
    world.hippoActors.forEach(actor=>{
     if(actor.phase!=="idle")return;
     if(u>=actor.win.u)startHippo(actor);
    });
    if(u>=1)finishCruise();
   }
   if(activeHippo&&phase==="cruise"){
    activeHippo.timer+=dt;activeHippo.rise=clamp(activeHippo.timer/0.7,0,1);
    if(activeHippo.timer>2.8)resolveHippo(false);
   }
  }
  rock=Math.max(0,rock-dt*1.8);
  world.update(dt,{boat,rock:rock*.18,steerVisual:latVel});
  placeBoat();world.followCamera(boat.root);
  const scene=sceneAt(u);hudSet("scene",scene.name);
  const remain=Math.max(0,Math.ceil(tripSeconds*(1-u)));hudSet("time",Math.floor(remain/60)+":"+String(remain%60).padStart(2,"0"));
  hudSet("photos",String(foundThisRun.size));hudSet("hits",String(hits));
  const bar=$("[data-hud=bar]");if(bar)bar.style.width=(u*100)+"%";
  world.render();
 }

 canvas.addEventListener("pointerdown",e=>{
  if(phase!=="cruise")return;
  const rect=canvas.getBoundingClientRect();
  const x=(e.clientX-rect.left)*(world.engine.getRenderWidth()/Math.max(1,rect.width));
  const y=(e.clientY-rect.top)*(world.engine.getRenderHeight()/Math.max(1,rect.height));
  const pick=world.scene.pick(x,y);
  const id=pick?.pickedMesh?.metadata?.wildlife;if(id)tryPhoto(id);
 });
 const steerButtons=[...host.querySelectorAll("[data-act=left],[data-act=right]")];
 const releaseSteer=()=>{steerHold=0;};
 steerButtons.forEach(btn=>{
  const dir=btn.dataset.act==="left"?-1:1;
  btn.addEventListener("pointerdown",e=>{
   e.preventDefault();
   btn.setPointerCapture?.(e.pointerId);
   steerHold=dir;
  });
  btn.addEventListener("pointerup",releaseSteer);
  btn.addEventListener("pointercancel",releaseSteer);
  btn.addEventListener("lostpointercapture",releaseSteer);
 });
 host.addEventListener("click",e=>{
  const jump=e.target.closest("[data-jump]")?.dataset.jump;if(jump){jumpTo(parseFloat(jump));return;}
  const act=e.target.closest("[data-act]")?.dataset.act;if(!act)return;
  if(act==="start")begin(TRIP_SECONDS,false);
  else if(act==="rehearse")begin(REHEARSAL_SECONDS,true);
  else if(act==="howto"){menu.querySelector("p").textContent="Hold the left and right buttons to steer. Tap HORN when a hippo surfaces. Tap wildlife or PHOTO to fill the journal. Joke stops pause the boat until you pick a pun.";}
  else if(act==="horn")blastHorn();else if(act==="photo")tryPhoto();
  else if(act==="journal"){renderJournal();journalPanel.hidden=false;}
  else if(act==="close-journal")journalPanel.hidden=true;
  else if(act==="pause"&&(phase==="cruise"||phase==="joke")){paused=true;pausePanel.hidden=false;}
  else if(act==="resume"){paused=false;pausePanel.hidden=true;}
  else if(act==="menu")showMenu();
  else if(act==="again")begin(rehearsal?REHEARSAL_SECONDS:TRIP_SECONDS,rehearsal);
  else if(act==="force-joke")openJoke(JOKE_STOPS[0]);
  else if(act==="force-hippo"){world.ensureHippos(hippoPlan);startHippo(world.hippoActors[0]);}
 });
 window.addEventListener("pointerup",releaseSteer);
 window.addEventListener("pointercancel",releaseSteer);
 window.addEventListener("keydown",e=>{
  keys.add(e.key);
  if([" ","Spacebar"].includes(e.key)){e.preventDefault();if(phase==="cruise")blastHorn();}
  if(e.key==="p"||e.key==="P")tryPhoto();
  if(e.key==="j"||e.key==="J"){renderJournal();journalPanel.hidden=!journalPanel.hidden;}
  if(e.key==="Escape"){if(!journalPanel.hidden)journalPanel.hidden=true;else if(phase==="cruise"){paused=true;pausePanel.hidden=false;}}
 });
 window.addEventListener("keyup",e=>keys.delete(e.key));
 window.addEventListener("resize",()=>world.resize());

 world.scene.onPointerObservable.add(()=>{});
 placeBoat();world.followCamera(boat.root);raf=requestAnimationFrame(tick);
 const forcedSeconds=Number(params.get("seconds"));
 if(params.get("autostart")==="1")begin(Number.isFinite(forcedSeconds)&&forcedSeconds>=8?forcedSeconds:(params.get("rehearse")==="1"?REHEARSAL_SECONDS:TRIP_SECONDS),params.get("rehearse")==="1");

 window.skipperDemo={
  start:()=>begin(Number.isFinite(forcedSeconds)&&forcedSeconds>=8?forcedSeconds:TRIP_SECONDS,false),
  rehearse:()=>begin(REHEARSAL_SECONDS,true),
  jump:value=>jumpTo(value),
  horn:blastHorn,photo:tryPhoto,steer:dir=>{steerHold=dir;},
  joke:()=>{const stop=JOKE_STOPS.find(item=>Math.abs(item.u-u)<.08)||JOKE_STOPS[Math.min(jokeIndex,JOKE_STOPS.length-1)];openJoke(stop);},
  pickJoke:i=>{const stop=activeJoke?.stop||JOKE_STOPS[0];chooseJoke(stop.cards[i]||stop.cards[0]);},
  journal:()=>{renderJournal();journalPanel.hidden=false;},
  hippo:()=>{world.ensureHippos(hippoPlan);startHippo(world.hippoActors[0]);},
  finish:finishCruise,
  state:()=>({phase,u,lat,hits,tips,photos:[...foundThisRun],journal:[...photos],scene:sceneAt(u).name,tripSeconds})
 };
 return window.skipperDemo;
}
