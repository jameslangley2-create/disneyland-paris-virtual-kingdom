import {championHatThumb} from "../guest/fireworks-champion-hat-art.js?v=1";
import {FIREWORKS_DURATION,FIREWORKS_MAX_SCORE,FIREWORK_TYPES,FIREWORK_STAGES,makeChallenge,validSeed,gradeHit,replayScore,rewardTier,stageAt,shellPosition} from "./rules.js?v=reward2";
import {KEY_SCORE,FIREWORK_REWARDS,normalizeProgress,CHAMPION_HAT_STREAK} from "./progression.js?v=piratestreasure1";
import {paintBackdrop,drawIcon,drawShell,makeBurst,drawBursts} from "./art.js";
export {FIREWORKS_DURATION,FIREWORKS_MAX_SCORE,FIREWORK_TYPES,FIREWORK_STAGES,makeChallenge,gradeHit,replayScore,rewardTier} from "./rules.js?v=reward2";
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n;};
const btn=(text,cls,action)=>{const n=node("button",cls,text);n.type="button";n.addEventListener("click",action);return n;};
const fmt=n=>Math.max(0,Math.round(Number.isFinite(Number(n))?Number(n):0)).toLocaleString();
const safeName=value=>{const n=typeof value==="string"?value.normalize("NFKC").trim().replace(/\s+/g," "):"";return n.length<=28&&/^\p{L}[\p{L}\p{N} '-]*$/u.test(n)?n:"Park Guest";};
const titleCase=s=>String(s||"complete")[0].toUpperCase()+String(s||"complete").slice(1);
function timeText(ms){const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
const guestSeed=()=>{const a=new Uint32Array(1);if(globalThis.crypto?.getRandomValues)crypto.getRandomValues(a);else a[0]=Math.random()*0xffffffff;return 1+(a[0]%2147483646);};

export function createCastleFireworks({
  host=document.getElementById("game-shell"),
  startRun,completeRun,abortRun,getLeaderboard,getPerfectLeaderboard,getProgress,onOpen=()=>{},onClose=()=>{},reducedMotion=false,
  ranked=true,avatarFactory=null,avatarAppearance=null,canUseLobby=()=>true,blocksLobbyPeer=()=>false,now=()=>performance.now()
}={}){
  if(!host)throw new Error("Fireworks requires a game host");
  const layer=node("section","vk-fireworks");layer.hidden=true;layer.setAttribute("role","dialog");layer.setAttribute("aria-modal","true");layer.setAttribute("aria-label","Castle Fireworks");layer.tabIndex=-1;
  const titlebar=node("header","fw-titlebar"),brand=node("div","fw-brand");
  brand.append(node("span","fw-kicker","VIRTUAL KINGDOM  ·  CASTLE GAMES"),node("h2","fw-title","Castle Fireworks"));
  const closeButton=btn("×","fw-close",()=>requestClose());closeButton.setAttribute("aria-label","Close Castle Fireworks");
  titlebar.append(brand,closeButton);
  const stage=node("div","fw-stage");stage.hidden=true;
  const hud=node("div","fw-hud"),scoreBox=node("div","fw-score"),scoreValue=node("strong","","0"),scoreLabel=node("span","","SCORE");
  const targetLabel=node("small","fw-score-target","KEY: 30,000");scoreBox.append(scoreLabel,scoreValue,targetLabel);
  const stageBox=node("div","fw-round"),stageNumber=node("span","","ROUND 1 / 5"),stageName=node("strong","","Fantasyland"),progressDots=node("div","fw-dots");
  const dots=[];for(let i=0;i<5;i++){const d=node("span","fw-dot");dots.push(d);progressDots.append(d);}
  stageBox.append(stageNumber,stageName,progressDots);
  const timerBox=node("div","fw-score fw-time"),timerValue=node("strong","","1:15"),timerLabel=node("span","","TIME LEFT");timerBox.append(timerLabel,timerValue);
  hud.append(scoreBox,stageBox,timerBox);
  const timerTrack=node("div","fw-timer-track"),timerFill=node("i","fw-timer-fill");timerTrack.append(timerFill);
  const canvasWrap=node("div","fw-canvas-wrap"),canvas=node("canvas","fw-canvas");canvas.setAttribute("aria-label","Fireworks display. Select the matching shape then click or tap the shell at the apex star.");
  canvasWrap.append(canvas);
  const palette=node("div","fw-controls"),paletteTitle=node("div","fw-palette-title");
  const selectedLabel=node("strong","","Star selected"),controlHint=node("span","","Tap a matching symbol or use ← / →");
  paletteTitle.append(selectedLabel,controlHint);
  const paletteButtons=node("div","fw-palette"),typeButtons=[];
  FIREWORK_TYPES.forEach(type=>{
    const button=btn("","fw-type",()=>select(type.id));button.setAttribute("aria-label","Select "+type.name);button.setAttribute("aria-pressed","false");
    const icon=node("canvas","fw-icon");icon.width=60;icon.height=60;drawIcon(icon.getContext("2d"),type.id,30,30,23);
    button.append(icon,node("span","",type.name),node("small","",String(type.id+1)));button.style.setProperty("--firework-color",type.color);paletteButtons.append(button);typeButtons.push(button);
  });
  const hint=node("div","fw-live-hint","Match the shape. Wait for the bright white star. Tap!");
  hint.setAttribute("role","status");hint.setAttribute("aria-live","polite");
  palette.append(paletteTitle,paletteButtons,hint);stage.append(hud,timerTrack,canvasWrap,palette);
  // Fixed-camera bespoke rooftop room, with its UI separated from the
  // existing scoring and round controller. The gallery door opens here.
  const menu=node("div","fw-menu fw-rooftop-menu"),lobbyView=node("div","fw-lobby-view"),lobbyCanvas=node("canvas","fw-lobby-canvas"),lobbyFallback=node("canvas","fw-lobby-fallback");
  lobbyCanvas.setAttribute("aria-label","Walkable three-dimensional castle rooftop. Tap the floor or use arrow keys to move.");lobbyCanvas.tabIndex=0;lobbyFallback.hidden=true;lobbyView.append(lobbyCanvas,lobbyFallback);
  const banner=node("section","fw-lobby-banner"),crest=node("div","fw-lobby-crest");
  crest.append(node("div","fw-lobby-stars","✦ ✧ ✦"),node("h2","fw-lobby-name","Castle Fireworks"),node("span","fw-lobby-edition","VIRTUAL KINGDOM"));
  const panels=node("div","fw-lobby-panels"),buttons=node("div","fw-lobby-buttons"),status=node("div","fw-lobby-ready");
  const startButton=btn("PLAY","fw-lobby-button fw-start",()=>begin());
  const instructionsButton=btn("INSTRUCTIONS","fw-lobby-button",()=>showDetails("instructions"));
  const highScoresButton=btn("HIGH SCORES","fw-lobby-button",()=>showDetails("scores"));
  buttons.append(startButton,instructionsButton,highScoresButton);
  const lobbyCount=node("strong","","1"),lobbyCountLabel=node("span","","player · solo show");status.append(node("span","","On the rooftop"),lobbyCount,lobbyCountLabel);
  panels.append(buttons,status);const menuStatus=node("p","fw-menu-status","");menuStatus.setAttribute("role","status");
  const rewardButton=btn("✦ REWARDS & KEYS","fw-rewards-link",()=>showDetails("rewards"));
  rewardButton.hidden=!getProgress;
  const walkTip=node("p","fw-lobby-walk-tip","Loading rooftop…");walkTip.setAttribute("role","status");
  const doorAction=btn("PLAY AT DOOR","fw-lobby-door-action",()=>begin());doorAction.hidden=true;
  banner.append(crest,panels,rewardButton,walkTip,menuStatus);
  const details=node("div","fw-lobby-details");details.hidden=true;const detailsCard=node("section","fw-lobby-details-card"),detailBack=btn("‹ Back to rooftop","fw-secondary fw-lobby-back",()=>hideDetails());
  const how=node("section","fw-card"),leader=node("section","fw-card fw-board"),rewards=node("section","fw-card fw-rewards");
  how.append(node("span","fw-kicker","HOW TO PLAY"),node("h3","","Aim for flawless"));
  const steps=node("ol","fw-steps");
  [["1","Select a shape","Use the five symbol buttons or left/right arrow keys (1–5)."],["2","Watch the sky","Follow a rising shell until its icon shines as a white star."],["3","Burst at the apex","Click or tap the matching firework. Better timing means more points."]].forEach(([n,heading,desc])=>{
    const item=node("li","fw-step");item.append(node("span","fw-step-num",n));const txt=node("div","");txt.append(node("strong","",heading),node("small","",desc));item.append(txt);steps.append(item);
  });how.append(steps);
  const prizes=node("div","fw-prizes");
  [["Gold","27,000+",100],["Silver","19,000+",75],["Bronze","11,000+",50],["Complete","200+ points",25]].forEach(([name,points,coins])=>{
    const a=node("div","fw-prize "+name.toLowerCase());a.append(node("strong","",name),node("small","",points),node("b","",coins+" coins"));prizes.append(a);
  });
  how.append(prizes,node("p","fw-pin-note","Successfully burst at least one firework to earn credits. A completed zero-score show earns 0 coins. ✦ Complete your first show to earn the Castle Fireworks pin. Earn medal pins at 11,000 / 19,000 / 27,000 points. Five consecutive perfect ranked shows (36,000 points each) unlock the Fireworks Champion Hat. Nonperfect, abandoned or expired ranked shows reset the streak; practice does not count. Earn a Castle Key on your first qualifying ranked 30,000+ show of each UK calendar day. Keys are stored in the Pinbook Items tab. Choose one chest per day at the Pirates Treasure Room; both limits reset at midnight UK time."));
  leader.append(node("span","fw-kicker","KINGDOM LEADERBOARD"));
  const rankTabs=node("div","fw-ranking-tabs"),bestTab=btn("Best single show","fw-secondary",()=>selectRanking(false)),perfectTab=btn("Lifetime perfect shows","fw-secondary",()=>selectRanking(true));
  rankTabs.style.cssText="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px";bestTab.style.flex="1 1 auto";perfectTab.style.flex="1 1 auto";rankTabs.setAttribute("aria-label","Fireworks ranking type");rankTabs.append(bestTab,perfectTab);leader.append(rankTabs);
  const bestPanel=node("section",""),perfectPanel=node("section","");
  const boardLabel=node("p","fw-board-label","Loading scores…"),boardRows=node("div","fw-board-rows");bestPanel.append(node("h3","","Best single show"),boardLabel,boardRows);
  const perfectLabel=node("p","fw-board-label","Loading perfect shows…"),perfectRows=node("div","fw-board-rows");perfectPanel.append(node("h3","","Lifetime perfect shows"),perfectLabel,perfectRows);
  perfectRows.setAttribute("aria-label","Lifetime perfect ranked shows");leader.append(bestPanel,perfectPanel);
  function selectRanking(perfect){bestPanel.hidden=perfect;perfectPanel.hidden=!perfect;bestTab.setAttribute("aria-pressed",String(!perfect));perfectTab.setAttribute("aria-pressed",String(perfect));bestTab.style.borderColor=perfect?"":"#e8c77b";perfectTab.style.borderColor=perfect?"#e8c77b":"";}
  selectRanking(false);
  const refreshBoard=btn("Refresh scores","fw-secondary fw-refresh",()=>loadLeaderboard());leader.append(refreshBoard);
  rewards.append(node("span","fw-kicker","CASTLE GAMES COLLECTION"),node("h3","","Medals & Castle Keys"));
  const progressSummary=node("div","fw-progress-summary"),medalList=node("div","fw-medal-list");
  const hatCard=node("section","fw-champion-hat-card"),hatIcon=node("div","fw-champion-hat-icon"),hatText=node("div","fw-champion-hat-copy"),hatName=node("strong","","Fireworks Champion Hat"),hatStatus=node("small","","5 perfect ranked shows in a row"),hatSteps=node("div","fw-champion-hat-steps");
  hatIcon.append(championHatThumb(document));hatText.append(hatName,hatStatus,hatSteps);hatCard.append(hatIcon,hatText);
  const chestCard=node("section","fw-chest-card"),chestSymbol=node("span","fw-chest-symbol","🗝"),chestText=node("div","fw-chest-copy"),chestTitle=node("strong","","Daily Castle Key"),chestHint=node("small","","Earn one key per day with a ranked 30,000+ score.");
  chestText.append(chestTitle,chestHint);
  const keyDestination=node("p","fw-chest-message","Castle Keys are saved in Pinbook · Items. Redeem at the Pirates Treasure Room.");
  chestCard.append(chestSymbol,chestText,keyDestination);
  const chestMessage=node("p","fw-chest-message","");chestMessage.setAttribute("role","status");chestCard.append(chestMessage);
  rewards.append(progressSummary,hatCard,medalList,chestCard);
  detailsCard.append(detailBack,how,leader,rewards);details.append(detailsCard);menu.append(lobbyView,banner,doorAction,details);
  function showDetails(which){if(!opened||phase!=="menu")return;lobbyWalker?.stop();details.hidden=false;doorAction.hidden=true;how.hidden=which!=="instructions";leader.hidden=which!=="scores";rewards.hidden=which!=="rewards";if(which==="scores")loadLeaderboard();if(which==="rewards"){renderProgress();refreshProgress();}detailBack.focus({preventScroll:true});}
  function hideDetails(){details.hidden=true;doorAction.hidden=!lobbyDoor;startButton.focus({preventScroll:true});}
  const result=node("section","fw-results");result.hidden=true;
  const resultCard=node("div","fw-result-card"),resultKicker=node("span","fw-kicker","FIREWORKS RESULTS"),resultHeading=node("h3","","Show complete"),resultScore=node("strong","fw-big-score","0"),resultMedal=node("div","fw-medal","✦"),resultStats=node("div","fw-result-stats"),resultReward=node("div","fw-result-reward","Checking your reward…"),resultPin=node("div","fw-result-pin","");
  resultReward.setAttribute("role","status");resultPin.hidden=true;const resultActions=node("div","fw-result-actions");
  const retryButton=btn("Try verifying again","fw-primary",()=>submit());retryButton.hidden=true;
  const againButton=btn("Play again","fw-primary",()=>begin(true));againButton.hidden=true;
  const resultProgress=node("div","fw-result-progress");resultProgress.hidden=true;
  const replayStatus=node("p","fw-replay-status","");
  const lobbyButton=btn("Back to rooftop","fw-secondary",()=>showMenu());lobbyButton.hidden=true;
  const doneButton=btn("Return to castle","fw-secondary",()=>close());resultActions.append(retryButton,againButton,lobbyButton,doneButton);
  resultCard.append(resultKicker,resultHeading,resultMedal,resultScore,node("span","fw-result-score-label","FINAL SCORE"),resultStats,resultReward,resultPin,resultProgress,replayStatus,resultActions);
  result.append(resultCard);
  const confirmBox=node("div","fw-confirm");confirmBox.hidden=true;
  const confirmCard=node("div","fw-confirm-card");confirmCard.append(node("h3","","Leave the show?"),node("p","","Ending before the finale means this round earns no reward."));
  const confirmActions=node("div","fw-result-actions");confirmActions.append(btn("Keep playing","fw-primary",()=>{confirmBox.hidden=true;resumeClock();}),btn("Leave","fw-secondary",()=>close()));confirmCard.append(confirmActions);confirmBox.append(confirmCard);
  const pauseBox=node("div","fw-confirm fw-pause");pauseBox.hidden=true;
  const pauseCard=node("div","fw-confirm-card");pauseCard.append(node("h3","","Show paused"),node("p","","Your place is safe. Resume when you're ready."),btn("Resume show","fw-primary",()=>{pauseBox.hidden=true;resumeClock();}));pauseBox.append(pauseCard);
  layer.append(titlebar,menu,stage,result,confirmBox,pauseBox);host.append(layer);

  let progress=null,progressRevision=0,cooldownTimer=0,cooldownUntil=0;
  let opened=false,phase="closed",revision=0,boardRevision=0,raf=0,observer=null,previousFocus=null;
  let lobbyScene=null,lobbyWalker=null,lobbyPosition=null,lobbyDoor=null,lobbyLoading=false,lobbyTried=false,lobbySerial=0,lobbyPlayers=1;
  let challenge=null,events=[],attempted=new Set(),elapsed=0,last=0,score=0,hits=0,flawless=0,selected=0,stageIndex=-1,bursts=[],pointer=null;
  let token=null,seed=null,practice=false,paused=false,submitting=false,completedLocal=false,resultValue=null;
  let w=0,h=0,dpr=1,backdrop=null,backdropStage=-1,reduced=typeof reducedMotion==="function"?!!reducedMotion():!!reducedMotion;
  function isRanked(){return typeof ranked==="function"?!!ranked():!!ranked;}
  function setProgress(p){progress=normalizeProgress(p);renderProgress();}
  function renderProgress(){
    rewardButton.textContent=progress?"✦ REWARDS · "+progress.keys+" KEY"+(progress.keys===1?"":"S"):"✦ REWARDS & KEYS";rewardButton.title=progress?"Personal best: "+fmt(progress.best):"View medal and key rewards";
    progressSummary.replaceChildren();medalList.replaceChildren();
    const p=progress;
    for(const [label,value] of [["Personal best",p?.hasPlayed?fmt(p.best):"—"],["Shows",p?fmt(p.shows):"—"],["Castle Keys",p?fmt(p.keys):"—"]]){
      const d=node("div","");d.append(node("strong","",value),node("small","",label));progressSummary.append(d);
    }
    for(const reward of FIREWORK_REWARDS){
      if(reward.retired&&!p?.pins.includes(reward.id))continue;
      const earned=!!p?.pins.includes(reward.id),tile=node("div","fw-medal-tile"+(earned?" earned":"")),icon=node("span","fw-medal-icon",reward.glyph),copy=node("div","");
      icon.style.setProperty("--medal-color",reward.color);copy.append(node("strong","",reward.label),node("small","",reward.score?fmt(reward.score)+" score":reward.golds?(p?Math.min(p.goldShows,reward.golds):0)+" / "+reward.golds+" gold shows":"Legacy Castle Treasure pin · Retired"));
      tile.append(icon,copy,node("span","fw-medal-status",earned?"Owned":"Locked"));medalList.append(tile);
    }
    const hatWon=isRanked()&&p?.championHatOwned===true,hatCount=isRanked()?(p?.perfectStreak??0):0;
    hatCard.classList.toggle("earned",hatWon);
    hatStatus.textContent=hatWon?"Unlocked permanently · Find it in Character → Wardrobe":isRanked()?hatCount+" / "+CHAMPION_HAT_STREAK+" perfect ranked shows in a row":"Ranked exclusive · Practice does not count";
    hatSteps.replaceChildren();
    for(let i=0;i<CHAMPION_HAT_STREAK;i++){const star=node("span",(hatWon||i<hatCount)?"earned":"", "✦");hatSteps.append(star);}
    hatSteps.setAttribute("aria-label",hatWon?"Hat unlocked":hatCount+" of "+CHAMPION_HAT_STREAK+" perfect shows");
    chestHint.textContent=!isRanked()?"Ranked shows only · Practice cannot earn Castle Keys.":p?.keyEarnedToday?"Today's Castle Key earned · Next available at midnight UK time.":"Earn today's Castle Key on your first ranked show scoring 30,000+.";
  }
  async function refreshProgress(){
    if(!getProgress)return;const r=++progressRevision,session=revision;
    try{const data=await getProgress();if(opened&&r===progressRevision&&revision===session&&data)setProgress(data);}
    catch{if(opened&&r===progressRevision&&revision===session&&!progress){chestMessage.textContent="Progress unavailable. Return to the rooftop and try again.";}}
  }
  function cooldown(seconds){
    clearInterval(cooldownTimer);cooldownUntil=performance.now()+Math.max(0,seconds)*1000;
    const update=()=>{const left=Math.max(0,Math.ceil((cooldownUntil-performance.now())/1000));againButton.disabled=left>0;againButton.textContent=left?"Play again in "+left+"s":"Play again";replayStatus.textContent=left?"Next ranked show is preparing.":"";if(!left){clearInterval(cooldownTimer);cooldownTimer=0;}};
    update();if(seconds>0)cooldownTimer=setInterval(update,250);
  }
  function select(id){
    selected=(id+FIREWORK_TYPES.length)%FIREWORK_TYPES.length;
    typeButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===selected)));selectedLabel.textContent=FIREWORK_TYPES[selected].name+" selected";
    selectedLabel.style.color=FIREWORK_TYPES[selected].color;
  }
  function resize(){
    if(!opened)return;const rect=canvasWrap.getBoundingClientRect(),nextW=Math.round(rect.width),nextH=Math.round(rect.height);
    if(nextW<1||nextH<1)return;
    const nextDpr=Math.max(1,Math.min(1.6,window.devicePixelRatio||1));
    if(w===nextW&&h===nextH&&dpr===nextDpr)return;
    w=nextW;h=nextH;dpr=nextDpr;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);backdrop=null;backdropStage=-1;pointer=null;bursts=[];
  }
  function drawLobbyFallback(){
    const r=lobbyView.getBoundingClientRect();lobbyFallback.width=Math.max(1,Math.round(r.width));lobbyFallback.height=Math.max(1,Math.round(r.height));
    lobbyFallback.hidden=false;lobbyCanvas.hidden=true;walkTip.textContent="Rooftop movement requires 3D support.";paintBackdrop(lobbyFallback.getContext("2d"),lobbyFallback.width,lobbyFallback.height,4);
  }
  async function drawLobby(){
    if(!opened||menu.hidden)return;
    if(lobbyScene){lobbyScene.resize?.();return;}
    if(lobbyLoading)return;
    if(lobbyTried){drawLobbyFallback();return;}
    lobbyTried=true;lobbyLoading=true;const serial=++lobbySerial;
    try{
      const {createFireworksLobbyScene}=await import("./lobby-scene.js?v=walk1");
      if(serial!==lobbySerial||!opened||menu.hidden)return;
      lobbyScene=createFireworksLobbyScene(lobbyCanvas);
      if(!lobbyScene)drawLobbyFallback();else{
        lobbyFallback.hidden=true;lobbyCanvas.hidden=false;lobbyScene.resize?.();
        const built=lobbyScene;
        const ready=built.ready?await built.ready:true;
        if(serial!==lobbySerial||!opened||menu.hidden)return;
        if(!ready){built.dispose?.();lobbyScene=null;drawLobbyFallback();return;}
        const {createRooftopWalker}=await import("./lobby-walk.js?v=portrait-quality-0051");
        if(serial!==lobbySerial||!opened||menu.hidden)return;
        lobbyWalker=createRooftopWalker({scene:built.scene,engine:built.engine,camera:built.camera||built.scene.activeCamera,canvas:lobbyCanvas,avatarFactory,
          appearance:typeof avatarAppearance==="function"?avatarAppearance():avatarAppearance,start:lobbyPosition,
          canWalk:()=>opened&&phase==="menu"&&details.hidden&&canUseLobby(),
          blocksPeer:(from,to)=>blocksLobbyPeer(from,to,built.scene),
          onDoor:d=>{lobbyDoor=d;doorAction.hidden=!d||!details.hidden;if(d)doorAction.textContent="PLAY AT DOOR "+d.id;},
          onMoving:m=>{lobbyView.classList.toggle("walking",m);}
        });
        walkTip.textContent=window.matchMedia?.("(pointer: coarse)")?.matches?"Tap the terrace to walk":"Click to walk · WASD / arrows";
        lobbyView.dataset.walkable="true";
      }
    }catch(error){if(serial===lobbySerial&&opened&&!menu.hidden){console.warn("Rooftop rendering fallback",error);lobbyWalker?.dispose?.();lobbyWalker=null;lobbyScene?.dispose?.();lobbyScene=null;drawLobbyFallback();}}
    finally{if(serial===lobbySerial)lobbyLoading=false;}
  }
  function disposeLobby(){
    lobbyPlayers=1;lobbyCount.textContent="1";lobbyCountLabel.textContent="player · solo show";
    lobbySerial++;lobbyLoading=false;lobbyTried=false;
    if(lobbyWalker){lobbyPosition=lobbyWalker.position();lobbyWalker.dispose();lobbyWalker=null;}
    lobbyScene?.dispose?.();lobbyScene=null;lobbyDoor=null;doorAction.hidden=true;
    delete lobbyView.dataset.walkable;lobbyCanvas.hidden=false;lobbyFallback.hidden=true;
  }
  function background(index){
    if(backdrop&&backdropStage===index)return;
    backdrop=document.createElement("canvas");backdrop.width=canvas.width;backdrop.height=canvas.height;const c=backdrop.getContext("2d");c.scale(dpr,dpr);paintBackdrop(c,w,h,index);backdropStage=index;
  }
  function updateHud(){
    scoreValue.textContent=fmt(score);targetLabel.textContent=!isRanked()?"PRACTICE":progress?.keyEarnedToday?"TODAY’S KEY EARNED":score>=KEY_SCORE?"KEY TARGET MET":fmt(KEY_SCORE-score)+" TO KEY";timerValue.textContent=timeText(FIREWORKS_DURATION-elapsed);
    timerFill.style.width=(100*Math.max(0,1-elapsed/FIREWORKS_DURATION))+"%";
    const index=stageAt(elapsed);
    if(stageIndex!==index){
      stageIndex=index;stageNumber.textContent="ROUND "+(index+1)+" / 5";stageName.textContent=FIREWORK_STAGES[index].name;
      dots.forEach((d,i)=>d.classList.toggle("active",i<=index));
      hint.textContent=index===0?"Match the shape. Wait for the bright white star. Tap!":"Round "+(index+1)+" · Watch for overlapping shells";
    }
  }
  function draw(){
    if(w<1||h<1)resize();if(w<1||h<1)return;
    const c=canvas.getContext("2d");background(stageAt(elapsed));c.setTransform(1,0,0,1,0,0);c.drawImage(backdrop,0,0);c.setTransform(dpr,0,0,dpr,0,0);
    for(const shell of challenge||[]){
      if(attempted.has(shell.id))continue;const pose=shellPosition(shell,elapsed,w,h);if(pose.visible)drawShell(c,shell,pose,elapsed,w,h,reduced);
    }
    bursts=bursts.filter(b=>elapsed-b.now<1550);drawBursts(c,bursts,elapsed);
    if(pointer){c.save();c.globalAlpha=.9;drawIcon(c,selected,pointer.x+15,pointer.y+17,10);c.beginPath();c.arc(pointer.x,pointer.y,7,0,Math.PI*2);c.strokeStyle="#fff1cc";c.lineWidth=1;c.stroke();c.restore();}
  }
  function advance(){
    if(phase!=="playing"||paused||document.hidden)return;
    const t=now();if(!Number.isFinite(t))return;
    // The game clock only accumulates visible, active play. Clamping an
    // unusually long frame prevents a hidden or sleeping tab skipping play.
    const dt=Math.max(0,Math.min(t-last,100));last=t;elapsed=Math.min(FIREWORKS_DURATION,elapsed+dt);
  }
  function tick(){
    if(!opened||phase!=="playing")return;
    if(!paused){advance();updateHud();draw();if(elapsed>=FIREWORKS_DURATION){finish();return;}}
    raf=requestAnimationFrame(tick);
  }
  function pauseClock(){paused=true;last=now();}
  function resumeClock(){paused=false;last=now();}
  function stopLoop(){cancelAnimationFrame(raf);raf=0;}
  function fire(event){
    if(phase!=="playing"||paused||!challenge)return;
    advance();
    if(elapsed>=FIREWORKS_DURATION){finish();return;}
    const bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
    const x=(event.clientX-bounds.left)*w/bounds.width,y=(event.clientY-bounds.top)*h/bounds.height;
    const radius=Math.max(27,Math.min(42,w*.065)),available=[];
    for(const shell of challenge){
      if(attempted.has(shell.id))continue;const p=shellPosition(shell,elapsed,w,h);
      if(!p.visible)continue;const distance=Math.hypot(p.x-x,p.y-y);if(distance<=radius)available.push({shell,p,distance});
    }
    if(!available.length)return;
    // Nearest touch target wins, with matching shape favored if both
    // silhouettes overlap within a small tolerance.
    available.sort((a,b)=>a.distance-b.distance);
    const best=available.find(a=>a.shell.type===selected&&a.distance<=available[0].distance+radius*.28)||available[0];
    const shell=best.shell,t=Math.max(events.at(-1)?.t||0,Math.min(FIREWORKS_DURATION,Math.round(elapsed)));
    const grade=gradeHit(shell,t,selected);attempted.add(shell.id);events.push({id:shell.id,t,type:selected});
    score+=grade.points;hits+=Number(grade.points>0);flawless+=Number(grade.quality==="flawless");bursts.push(makeBurst(shell,best.p.x,best.p.y,elapsed,grade,reduced));
    hint.textContent=grade.label+(grade.points?" · +"+fmt(grade.points)+" points":selected!==shell.type?" · Match the firework symbol":" · Wait for the white star");
    updateHud();draw();
  }
  canvas.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();fire(e);});
  canvas.addEventListener("pointermove",e=>{if(e.pointerType==="touch"){pointer=null;return;}const b=canvas.getBoundingClientRect();pointer={x:(e.clientX-b.left)*w/b.width,y:(e.clientY-b.top)*h/b.height};});
  canvas.addEventListener("pointerleave",()=>{pointer=null;});
  async function loadLeaderboard(){
    const r=++boardRevision;boardRows.replaceChildren();perfectRows.replaceChildren();boardLabel.textContent="Loading scores…";perfectLabel.textContent="Loading perfect shows…";refreshBoard.disabled=true;
    const paint=async(fetch,rows,label,perfect)=>{
      if(!fetch||perfect&&!isRanked()){label.textContent=perfect?"Sign in for lifetime ranked perfect-show counts. Practice does not count.":"Leaderboard available to signed-in guests.";return;}
      try{
        const data=await fetch();if(r!==boardRevision||!opened)return;
        const entries=Array.isArray(data)?data:data?.entries;
        if(!Array.isArray(entries)){label.textContent="Scores are unavailable right now.";return;}
        label.textContent=perfect?"Total verified ranked shows scoring exactly 36,000 · not a streak":isRanked()?"Top completed ranked shows":"Your local best score · not shared";
        if(!entries.length){rows.append(node("div","fw-board-empty",perfect?"No perfect ranked shows yet.":isRanked()?"Be the first to light up the leaderboard.":"Finish a show to set your personal best."));return;}
        entries.slice(0,10).forEach((entry,index)=>{
          const row=node("div","fw-board-row");row.append(node("span","fw-rank",String(Number.isInteger(entry.rank)&&entry.rank>0?entry.rank:index+1)),node("strong","fw-player",safeName(entry.nickname||entry.name)),node("b","",perfect?fmt(entry.perfectShows)+" perfect":fmt(entry.score)));rows.append(row);
        });
      }catch{if(r===boardRevision&&opened)label.textContent="Could not load scores. Try again.";}
    };
    await Promise.all([paint(getLeaderboard,boardRows,boardLabel,false),paint(getPerfectLeaderboard,perfectRows,perfectLabel,true)]);
    if(r===boardRevision)refreshBoard.disabled=false;
  }
  function showMenu(){
    if(!opened)return;stopLoop();phase="menu";menu.hidden=false;stage.hidden=true;result.hidden=true;confirmBox.hidden=true;pauseBox.hidden=true;
    menuStatus.textContent="";startButton.disabled=false;startButton.textContent="PLAY";walkTip.textContent="Loading rooftop…";doorAction.hidden=true;details.hidden=true;layer.classList.add("fw-lobby-open");renderProgress();requestAnimationFrame(drawLobby);
  }
  async function begin(fromResult=false){
    if(!opened||phase!==(fromResult?"results":"menu")||(fromResult&&againButton.disabled))return;
    const priorPhase=phase,r=revision;lobbyWalker?.stop();phase="starting";startButton.disabled=true;startButton.textContent="PREPARING…";againButton.disabled=true;menuStatus.textContent="";replayStatus.textContent="";
    try{
      practice=!startRun;
      const data=startRun?await startRun():{status:"started",seed:guestSeed(),token:null};
      if(r!==revision||!opened){
        if(data?.token&&abortRun)try{await abortRun(data.token);}catch{}return;
      }
      if(!["started","active"].includes(data?.status)||!validSeed(data.seed)){
        phase=priorPhase;const message=data?.status==="busy"?"Another show is already running. Finish or close it first.":data?.status==="cooldown"?"The next show starts soon. Try again in "+Math.max(1,Number(data.remainingSeconds)||15)+" seconds.":"Could not start a show. Please try again.";if(fromResult){replayStatus.textContent=message;if(data?.status==="cooldown"){cooldown(Math.max(1,Number(data.remainingSeconds)||15));}}else menuStatus.textContent=message;refreshProgress();return;
      }
      token=data.token??null;seed=data.seed;challenge=makeChallenge(seed);events=[];attempted.clear();elapsed=0;score=0;hits=0;flawless=0;bursts=[];pointer=null;stageIndex=-1;completedLocal=false;resultValue=null;
      clearInterval(cooldownTimer);cooldownTimer=0;disposeLobby();layer.classList.remove("fw-lobby-open");menu.hidden=true;result.hidden=true;stage.hidden=false;phase="playing";reduced=typeof reducedMotion==="function"?!!reducedMotion():reduced;
      select(0);layer.focus({preventScroll:true});resize();updateHud();draw();last=now();paused=false;
      if(document.hidden){pauseClock();pauseBox.hidden=false;}
      raf=requestAnimationFrame(tick);
    }catch{if(opened&&r===revision){phase=priorPhase;if(fromResult)replayStatus.textContent="Could not prepare the next show. Please try again.";else menuStatus.textContent="Could not prepare the show. Please try again.";}}
    finally{if(opened&&r===revision&&phase==="menu"){startButton.disabled=false;startButton.textContent="PLAY";}if(opened&&r===revision&&phase==="results"&&!cooldownTimer){againButton.disabled=false;againButton.textContent="Play again";}}
  }
  function resultSummary(data){
    const local=resultValue,validScore=Number.isFinite(data?.score)?data.score:local.score;
    const tier=["gold","silver","bronze","complete"].includes(data?.tier)?data.tier:local.tier;resultHeading.textContent=tier==="gold"?"Golden performance!":tier==="silver"?"Silver spectacular!":tier==="bronze"?"Bronze brilliance!":"Show complete!";
    resultMedal.className="fw-medal "+tier;resultScore.textContent=fmt(validScore);
    resultStats.replaceChildren();
    for(const [label,v] of [["Successful hits",local.hits+" / 36"],["Flawless",local.flawless],["Tier",titleCase(tier)]]){
      const card=node("div","");card.append(node("strong","",v),node("small","",label));resultStats.append(card);
    }
  }
  function finish(){
    if(phase!=="playing"||completedLocal)return;
    completedLocal=true;elapsed=FIREWORKS_DURATION;stopLoop();phase="results";confirmBox.hidden=true;pauseBox.hidden=true;stage.hidden=true;result.hidden=false;
    resultValue=replayScore(seed,events);resultSummary(resultValue);resultPin.hidden=true;resultProgress.hidden=true;retryButton.hidden=true;againButton.hidden=true;lobbyButton.hidden=true;replayStatus.textContent="";
    resultReward.textContent=practice?"Practice show · no ranked reward":"Verifying your performance…";
    if(practice){againButton.hidden=false;lobbyButton.hidden=false;cooldown(0);return;}
    submit();
  }
  async function submit(){
    if(!opened||phase!=="results"||!completedLocal||submitting||practice)return;
    const r=revision;submitting=true;retryButton.hidden=true;resultReward.textContent="Verifying your performance…";
    try{
      const data=await completeRun?.({token,events:events.map(e=>({...e}))});
      if(!opened||r!==revision)return;
      if(!["completed","already_completed"].includes(data?.status)){
        resultReward.textContent=data?.status==="expired"?"This show has expired. No prize was issued.":data?.status==="too_early"?"Please wait "+Math.max(1,Number(data.remainingSeconds)||1)+" seconds before verifying your reward.":"The result could not be verified. You can try again.";
        retryButton.hidden=data?.status==="expired";againButton.hidden=data?.status!=="expired";lobbyButton.hidden=data?.status!=="expired";if(data?.status==="expired"){token=null;cooldown(0);refreshProgress();}return;
      }
      resultSummary(data);const earnedCoins=data.reward??data.coinsAwarded??0;resultReward.textContent=earnedCoins===0?"0 Park Coins earned · Burst at least one firework to earn credits.":fmt(earnedCoins)+" Park Coins earned";
      const earned=[...((data.firstPin??data.firstPinAwarded)?["Castle Fireworks pin"]:[]),...(data.newPins||[]).map(id=>FIREWORK_REWARDS.find(x=>x.id===id)?.label).filter(Boolean),...(data.championHatAwarded?["Fireworks Champion Hat · Equip in Character Wardrobe"]:[])];
      if(earned.length){resultPin.hidden=false;resultPin.textContent="✦ New: "+earned.join(" · ");}
      if(data.progress){
        progressRevision++;setProgress(data.progress);resultProgress.hidden=false;resultProgress.replaceChildren();
        const best=node("strong","",data.newBest?"NEW PERSONAL BEST!":"Personal best: "+fmt(progress.best));
        const key=node("span","",data.keyAwarded?"🗝 Castle Key added to Pinbook · Items!":!isRanked()?"Ranked shows only · No key in practice.":progress.keyEarnedToday?"Today’s Castle Key already earned · Next at midnight UK time.":"Next key: "+fmt(Math.max(0,KEY_SCORE-data.score))+" more points in one ranked show");
        resultProgress.append(best,key,node("small","",progress.keys+" key"+(progress.keys===1?"":"s")+" available · "+Math.min(progress.goldShows,10)+"/10 gold shows"));
        if(isRanked())resultProgress.append(node("small","fw-streak-result",progress.championHatOwned?"Fireworks Champion Hat · Unlocked":progress.perfectStreak+" / "+CHAMPION_HAT_STREAK+" consecutive perfect ranked shows"));
      }
      token=null;againButton.hidden=false;lobbyButton.hidden=false;cooldown(isRanked()?15:0);
    }catch{if(opened&&r===revision){resultReward.textContent="Unable to verify the result. Try again to claim your earned reward.";retryButton.hidden=false;againButton.hidden=true;lobbyButton.hidden=true;}}
    finally{if(r===revision)submitting=false;}
  }
  function requestClose(){
    if(phase==="playing"&&!completedLocal){pauseClock();confirmBox.hidden=false;pauseBox.hidden=true;return;}
    close();
  }
  function open(options={}){
    if(opened)return false;opened=true;revision++;previousFocus=document.activeElement;
    if(Object.hasOwn(options,"reducedMotion"))reduced=!!options.reducedMotion;
    layer.hidden=false;onOpen();layer.focus({preventScroll:true});progress=null;chestMessage.textContent="";showMenu();refreshProgress();return true;
  }
  function close(){
    if(!opened)return;
    const old=token,shouldAbort=!!old&&!completedLocal;
    opened=false;revision++;boardRevision++;progressRevision++;clearInterval(cooldownTimer);cooldownTimer=0;stopLoop();disposeLobby();lobbyPosition=null;layer.classList.remove("fw-lobby-open");phase="closed";layer.hidden=true;token=null;challenge=null;events=[];attempted.clear();bursts=[];pointer=null;paused=false;completedLocal=false;submitting=false;
    if(shouldAbort&&abortRun)Promise.resolve().then(()=>abortRun(old)).catch(()=>{});
    onClose();if(previousFocus?.isConnected)previousFocus.focus?.({preventScroll:true});previousFocus=null;
  }
  function visibility(){
    if(!opened||phase!=="playing")return;
    if(document.hidden){pauseClock();if(confirmBox.hidden)pauseBox.hidden=false;}
  }
  function keydown(e){
    if(!opened||e.target?.closest?.(".vk-social,.vkcp-public"))return;
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(phase==="menu"&&!details.hidden)hideDetails();else requestClose();return;}
    if(phase!=="playing"||paused)return;
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();e.stopPropagation();select(selected+(e.key==="ArrowLeft"?-1:1));}
    else if(/^[1-5]$/.test(e.key)){e.preventDefault();e.stopPropagation();select(Number(e.key)-1);}
  }
  document.addEventListener("visibilitychange",visibility);
  document.addEventListener("keydown",keydown,true);
  for(const type of ["pointerdown","pointerup","click","touchstart","touchmove","wheel"]){layer.addEventListener(type,e=>e.stopPropagation(),{passive:true});}
  if(globalThis.ResizeObserver){observer=new ResizeObserver(()=>{if(phase==="playing"){resize();draw();}else if(phase==="menu")drawLobby();});observer.observe(layer);observer.observe(canvasWrap);}
  function destroy(){close();observer?.disconnect();document.removeEventListener("visibilitychange",visibility);document.removeEventListener("keydown",keydown,true);layer.remove();}
  return {open,close,destroy,isOpen:()=>opened,setReducedMotion(value){reduced=!!value;},getPhase:()=>phase,
    isSocialLobby:()=>opened&&phase==="menu"&&!!lobbyWalker&&details.hidden,
    getSocialHost:()=>layer,
    focusLobby:()=>lobbyCanvas.focus({preventScroll:true}),
    getLobbySocialFrame:()=>opened&&phase==="menu"&&lobbyWalker&&lobbyScene?{scene:lobbyScene.scene,position:{x:lobbyWalker.actor.position.x,y:lobbyWalker.actor.position.y,z:lobbyWalker.actor.position.z},yaw:lobbyWalker.actor.rotation.y}:null,
    setLobbyPlayers(count){
      const n=Math.max(1,Math.min(25,Number(count)||1)),changed=n!==lobbyPlayers,hadPeers=lobbyPlayers>1;
      if(changed){lobbyPlayers=n;lobbyCount.textContent=String(n);lobbyCountLabel.textContent=n===1?"player · solo show":"players · solo shows";}
      if(lobbyWalker&&(n>1||hadPeers||changed))lobbyWalker.renderPeers?.(changed);
    }
  };
}
