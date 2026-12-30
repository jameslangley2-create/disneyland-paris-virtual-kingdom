import {DURATION,FILM,WIDTH,HEIGHT,REGIONS,SPECIES,challenge,replay,laneX} from './rules.js?v=1';
import {paintRiver,drawAnimal,drawBoat,drawRocks,riverReady} from './art.js?v=1';

export function createJungleCruise({host,start,finish,abort,leaderboard,onOpen,onClose,ranked,pinArt,now=()=>performance.now()}){
 const root=document.createElement('section');root.className='jc-overlay';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Jungle Cruise Photo Safari');root.tabIndex=-1;
 root.innerHTML='<header class="jc-header"><div><small>VIRTUAL KINGDOM · ADVENTURELAND</small><h2>Jungle Cruise <i>Photo Safari</i></h2></div><button type="button" data-act="close" aria-label="Return to park">×</button></header><div class="jc-stage"><canvas width="720" height="760" aria-label="Jungle river. Tap wildlife to photograph; steer around rocks."></canvas><div class="jc-menu"><p class="jc-kicker">THE WORLD FAMOUS</p><h3>Jungle Cruise</h3><p class="jc-gold">PHOTO SAFARI</p><div class="jc-description">Skipper your expedition boat through three wild rivers. Capture the wildlife, avoid the rocks, and make every photograph count.</div><div class="jc-actions"><button data-act="play">Set Sail</button><button data-act="practice">Practice</button><button data-act="instructions">Instructions</button><button data-act="scores">High Scores</button></div><p class="jc-notice" role="status"></p></div><div class="jc-hud" hidden><div><small>SCORE</small><strong data-val="score">0</strong></div><div><small>FILM</small><strong data-val="film">21</strong></div><div><small>FUEL</small><strong data-val="fuel">100%</strong></div><div><small>TIME</small><strong data-val="time">1:12</strong></div></div><div class="jc-region" hidden></div><div class="jc-feedback" role="status"></div></div><footer class="jc-steer" hidden><button data-act="left" aria-label="Steer left">◀</button><div><b>Tap wildlife to take a photo</b><span>Steer clear of rocks · ← / → or A / D</span></div><button data-act="right" aria-label="Steer right">▶</button></footer><div class="jc-result" hidden><div class="jc-card"><h3></h3><div class="jc-result-body"></div><div class="jc-actions jc-result-actions"></div></div></div>';
 host.append(root);
 const $=s=>root.querySelector(s),cv=$('canvas'),ctx=cv.getContext('2d'),menu=$('.jc-menu'),hud=$('.jc-hud'),region=$('.jc-region'),steer=$('.jc-steer'),feedback=$('.jc-feedback'),result=$('.jc-result'),notice=$('.jc-notice');
 const fit=()=>{const stage=$('.jc-stage'),w=stage.clientWidth,h=stage.clientHeight;if(w&&h){const f=Math.min(w/WIDTH,h/HEIGHT);cv.style.width=WIDTH*f+'px';cv.style.height=HEIGHT*f+'px';}};
 new ResizeObserver(fit).observe($('.jc-stage'));
 let phase='closed' ,run=null,raf=0,startAt=0,log=[],world=null,prev=null,photoFlash=null,lastFlash=0,lastDraw=-1,lastDrawLog=-1,serial=0,leaderPending=false,inert=[];
 const elapsed=()=>Math.min(DURATION,Math.max(0,Math.round(now()-startAt)));
 const draw=(t,preview=false)=>{
  const n=Math.min(2,Math.floor(t/24000));paintRiver(ctx,t,n);
  if(preview){
   [{id:0,t:0,x:143,y:315,species:0},{id:1,t:0,x:580,y:470,species:1},{id:2,t:0,x:115,y:552,species:5}].forEach(a=>drawAnimal(ctx,a,0));
   drawBoat(ctx,laneX(1),655,t);return;
  }
  const p=prev||replay(run.seed,log,t),seen=new Set(p.photos.map(a=>a.id));
  drawRocks(ctx,world.rocks,t);for(const a of world.animals){if(!seen.has(a.id))drawAnimal(ctx,a,t,Math.abs(t-a.t)<=650);}
  drawBoat(ctx,laneX(p.lane),655,t);
  if(photoFlash&&now()-lastFlash<350){
   const {x,y,good}=photoFlash;ctx.save();ctx.globalAlpha=1-(now()-lastFlash)/350;ctx.strokeStyle=good?'#fff0a2':'#fff';ctx.lineWidth=5;ctx.strokeRect(x-37,y-37,74,74);ctx.fillStyle='rgba(255,248,220,.13)';ctx.fillRect(0,0,WIDTH,HEIGHT);ctx.restore();
  }
  $('[data-val="score"]').textContent=p.score.toLocaleString();$('[data-val="film"]').textContent=p.film;$('[data-val="fuel"]').textContent=p.fuel+'%';
  const left=Math.ceil((DURATION-t)/1000);$('[data-val="time"]').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  region.textContent=REGIONS[n]+' · '+(n+1)+'/3';
 };
 const seed=()=>1+(crypto.getRandomValues(new Uint32Array(1))[0]%2147483646);
 function open(){if(phase!=='closed')return;phase='menu';root.hidden=false;fit();menu.hidden=false;result.hidden=true;notice.textContent=ranked()?'Ranked expedition · earn up to 100 credits':'Practice expedition · no account rewards';root.querySelector('[data-act="play"]').hidden=!ranked();hud.hidden=region.hidden=steer.hidden=true;feedback.textContent='';draw(0,true);if(!riverReady()){let attempts=0;const timer=setInterval(()=>{if(phase!=='menu'||++attempts>30){clearInterval(timer);return;}if(riverReady()){draw(0,true);clearInterval(timer);}},100);}onOpen?.();inert=[...host.children].filter(n=>n!==root&&!n.inert);inert.forEach(n=>n.inert=true);root.focus({preventScroll:true});}
 function reset(){menu.hidden=false;result.hidden=true;hud.hidden=region.hidden=steer.hidden=true;feedback.textContent='';phase='menu';run=null;draw(0,true);}
 function close(){if(phase==='closed')return;if(phase==='starting'||phase==='finishing'){notice.textContent='Please wait for the expedition service.';return;}if(phase==='playing'){const old=run;cancelAnimationFrame(raf);run=null;phase='menu';if(old?.ranked)abort(old.token).catch(()=>{});}
  serial++;root.hidden=true;phase='closed';result.hidden=true;inert.forEach(n=>n.inert=false);inert=[];onClose?.();
 }
 async function begin(practice=false){if(phase!=='menu'&&phase!=='results')return;const id=++serial;phase='starting';result.hidden=true;menu.hidden=false;notice.textContent='Preparing your riverboat…';let r;
  try{r=practice||!ranked()?{status:'started',seed:seed(),ranked:false}:await start();
   if(r.status==='active'){await abort(r.token);throw Error('Your previous expedition was closed. Try again in a few seconds.');}
   if(r.status!=='started')throw Error(r.status==='cooldown'?'Please wait '+r.remainingSeconds+' seconds before sailing again.':'The expedition is unavailable.');
   if(id!==serial)return;run={...r,ranked:!practice&&ranked()};world=challenge(r.seed);log=[];prev=replay(r.seed,log,0);startAt=now();photoFlash=null;lastFlash=0;lastDraw=-1;lastDrawLog=-1;
   menu.hidden=true;hud.hidden=region.hidden=steer.hidden=false;feedback.textContent='Explore the river!';phase='playing';raf=requestAnimationFrame(frame);
  }catch(e){if(id===serial){phase='menu';notice.textContent=e?.message||'Could not start the expedition.';}}
 }
 function frame(){if(phase!=='playing')return;const t=elapsed(),p=replay(run.seed,log,t);if(!p){finishRun(true);return;}if(prev&&p.collisions.length>prev.collisions.length)feedback.textContent='Rock collision! Fuel lost.';
  prev=p;if(t-lastDraw>=30||lastDraw<0||log.length!==lastDrawLog||t>=DURATION){draw(t);lastDraw=t;lastDrawLog=log.length;}
  if(p.stalled){finishRun(true);return;}if(t>=DURATION){finishRun(false);return;}raf=requestAnimationFrame(frame);
 }
 function add(e){if(phase!=='playing'||document.hidden)return;const t=elapsed();if(t>=DURATION)return;const p=replay(run.seed,[...log,{...e,t}],t);if(!p)return;const old=prev;log.push({...e,t});prev=p;if(e.kind==='photo'){
   const gained=p.score-(old?.score||0);photoFlash={x:e.x,y:e.y,good:gained>0};lastFlash=now();
   feedback.textContent=gained?(gained===1000?'Flawless!':gained===750?'Great shot!':'Good shot!')+' +'+gained:'Missed! Keep that camera ready.';
  }else if(p.collisions.length>(old?.collisions.length||0))feedback.textContent='Rock collision! Fuel lost.';
 }
 const steerBy=d=>{if(phase!=='playing')return;const l=(prev?.lane??1)+d;if(l>=0&&l<=2)add({kind:'steer',lane:l});};
 cv.addEventListener('pointerdown',e=>{if(phase!=='playing')return;e.preventDefault();const r=cv.getBoundingClientRect();add({kind:'photo',x:Math.round((e.clientX-r.left)*WIDTH/r.width),y:Math.round((e.clientY-r.top)*HEIGHT/r.height)});});
 function showCard(title,content,actions){phase='results';result.hidden=false;$('.jc-card h3').textContent=title;const b=$('.jc-result-body');b.replaceChildren();for(const text of content){const p=document.createElement('p');p.textContent=text;b.append(p);}const a=$('.jc-result-actions');a.replaceChildren();for(const [label,fn] of actions){const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=fn;a.append(button);} }
 async function finishRun(stalled){if(phase!=='playing')return;phase='finishing';cancelAnimationFrame(raf);const r=run,p=prev;steer.hidden=true;hud.hidden=region.hidden=true;menu.hidden=false;notice.textContent=stalled?'Your boat has run out of fuel.':'Developing your film…';let earned=0,msg='',pinWon=false;
  try{if(stalled){if(r.ranked)await abort(r.token);msg='The boat ran out of fuel. Steer earlier to avoid rocks.';}else if(r.ranked){let out;for(let i=0;i<3;i++){try{out=await finish(r.token,log);}catch(error){if(i===2)throw error;await new Promise(resolve=>setTimeout(resolve,600*(i+1)));continue;}if(out.status!=='too_early')break;await new Promise(resolve=>setTimeout(resolve,Math.min(3000,Math.max(700,(out.remainingSeconds||1)*1000))));}
    if(!['completed','already_completed'].includes(out?.status))throw Error('This ranked result could not be confirmed.');
    earned=out.coinsAwarded;pinWon=!!out.firstPinAwarded;msg=earned?'+'+earned+' credits added to your account.':'No credits this time.';if(out.score!==p.score)msg+=' Server score: '+out.score.toLocaleString()+'.';
   }else msg='Practice complete. No credits awarded.';
  }catch(e){msg='Reward not confirmed. '+(e?.message||'Please try again later.');}
  run=null;showCard(stalled?'Expedition halted':'Expedition complete',[p.score.toLocaleString()+' points · '+p.photos.length+' wildlife photographs',msg,'Film remaining: '+p.film+' · Fuel: '+p.fuel+'%',...p.photos.slice(0,8).map(a=>SPECIES[a.species]+' — '+a.points+' pts')],[['Play again',()=>begin(!r.ranked)],['Return to dock',reset],['Exit to park',close]]);if(pinWon){const wrap=document.createElement('div');wrap.className='jc-pin-win';wrap.innerHTML=pinArt?.()||'';const label=document.createElement('strong');label.textContent='Exclusive Jungle Cruise pin unlocked!';wrap.append(label);$('.jc-result-body').prepend(wrap);}
 }
 async function showScores(){if(leaderPending)return;leaderPending=true;const id=serial;notice.textContent='Checking the chart…';try{const rows=ranked()?await leaderboard():[];if(phase==='menu'&&id===serial)showCard('Safari high scores',rows.length?rows.slice(0,10).map((r,i)=>(i+1)+'. '+r.nickname+' · '+r.score.toLocaleString()):['No ranked scores yet. Be the first skipper!'],[['Back',reset]]);}catch{notice.textContent='High scores unavailable. Try again.';}finally{leaderPending=false;}}
 root.addEventListener('click',e=>{const act=e.target.closest('[data-act]')?.dataset.act;
  if(act==='close')close();else if(act==='play')begin(false);else if(act==='practice')begin(true);else if(act==='left')steerBy(-1);else if(act==='right')steerBy(1);
  else if(act==='instructions')showCard('Skipper’s handbook',['Tap or click wildlife while it is on screen. Centre your photo when the gold viewfinder appears for a flawless 1,000 points.','Use the arrow buttons (or A/D or left/right) to steer the boat away from rocks. Each collision costs fuel.','Three river regions, 72 seconds, 21 photos. Use your film wisely!','Ranked safaris award 25–100 credits according to score. Finish your first successful ranked safari to earn the exclusive Jungle Cruise pin. Practice earns no rewards.'],[['Back',reset]]);
  else if(act==='scores')showScores();
 });
 window.addEventListener('keydown',e=>{if(phase==='closed')return;if(e.key==='Escape'){e.preventDefault();close();return;}if(phase==='playing'&&!e.repeat){if(['ArrowLeft','a','A'].includes(e.key)){e.preventDefault();steerBy(-1);}if(['ArrowRight','d','D'].includes(e.key)){e.preventDefault();steerBy(1);}}});
 return {open,close,isOpen:()=>phase!=='closed'};
}
