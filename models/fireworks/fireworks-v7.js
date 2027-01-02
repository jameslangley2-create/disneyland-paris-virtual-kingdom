import {FIREWORKS_MAGIC_SCORE} from "../pins/fireworks-magic.js?v=magic-authentic1";
import {isMickeyFinale,makeMickeyFinale,drawMickeyFinale,MICKEY_FINALE_LIFE} from "./mickey-finale.js?v=1";
import {createFireworksSounds,soundForAction} from "./sound-effects-v7.js?v=1";
import {championHatThumb} from "../guest/fireworks-champion-hat-art.js?v=1";
import {FIREWORKS_DURATION,FIREWORKS_MAX_SCORE,FIREWORKS_COUNT,FIREWORK_TYPES,FIREWORK_STAGES,ROUND_DURATION,ROUND_COUNTS,ROUNDS_PER_STAGE,FINALE_TARGET,FINALE_LEAD,FINALE_LATE,FINALE_FLAWLESS,BRONZE_SCORE,SILVER_SCORE,GOLD_SCORE,KEY_SCORE,HAT_SCORE,HAT_SHOWS,makeChallenge,validSeed,gradeHit,replayScore,rewardTier,stageAt,shellPosition,createScorer,paletteCount} from "./rules-v7.js?v=build0068";
import {FIREWORK_REWARDS as LEGACY_REWARDS,normalizeProgress} from "./progression.js?v=piratestreasure1";
import {makeCastField,displayCast,verifiedCastRound} from "./cast-opponents-v7.js?v=finale7";
import {makeFireworksPortrait} from "./portraits-v4.js?v=vmk4";
const FIREWORK_REWARDS=LEGACY_REWARDS.map(r=>r.score?{...r,score:({1300:BRONZE_SCORE,2250:SILVER_SCORE,3200:GOLD_SCORE})[r.score]||r.score}:r);
import {paintBackdrop,drawIcon,drawShell,makeBurst,drawBursts,drawAtmosphere,BURST_LIFE} from "./art-v7.js?v=vistas0045";
import {createFireworksShowScene,SHOW_VISTAS,preloadNightScenery} from "./show-scene-v4.js?v=vistas0045";
import {preloadCachedNightBackdrops,drawCachedNightBackdrop} from "./night-backdrops-v4.js?v=vistas0045";
import {showTimeline,SHOW_WALL_DURATION,ROUND_CUTS,roundWallEnd,breakDurationForRound,eventsForCheckpoint,matchClock,matchWallTime} from "./timeline-v4.js?v=vmk6slim";
export {FIREWORKS_DURATION,FIREWORKS_MAX_SCORE,FIREWORKS_COUNT,FIREWORK_TYPES,FIREWORK_STAGES,makeChallenge,gradeHit,replayScore,rewardTier} from "./rules-v7.js?v=build0068";
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n;};
const btn=(text,cls,action)=>{const n=node("button",cls,text);n.type="button";n.addEventListener("click",action);return n;};
const fmt=n=>Math.max(0,Math.round(Number.isFinite(Number(n))?Number(n):0)).toLocaleString();
const safeName=value=>{const n=typeof value==="string"?value.normalize("NFKC").trim().replace(/\s+/g," "):"";return n.length<=28&&/^\p{L}[\p{L}\p{N} '-]*$/u.test(n)?n:"Park Guest";};
const titleCase=s=>String(s||"complete")[0].toUpperCase()+String(s||"complete").slice(1);
function timeText(ms){const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
const guestSeed=()=>{const a=new Uint32Array(1);if(globalThis.crypto?.getRandomValues)crypto.getRandomValues(a);else a[0]=Math.random()*0xffffffff;return 1+(a[0]%2147483646);};

export function createCastleFireworksV4({
  host=document.getElementById("game-shell"),
  startRun,completeRun,abortRun,getLeaderboard,getGamesPlayedLeaderboard,getProgress,matchTransport=null,previewOnly=true,practiceRivals=true,localMatchTransport=false,getActualPortrait=null,preparePortraits=null,onOpen=()=>{},onClose=()=>{},reducedMotion=false,
  ranked=false,forceLiveVista=false,avatarFactory=null,avatarAppearance=null,canUseLobby=()=>true,blocksLobbyPeer=()=>false,now=()=>performance.now(),soundVolume=()=>1,soundEffects=null
}={}){
  if(!host)throw new Error("Fireworks requires a game host");
  if(!previewOnly&&(typeof startRun!=="function"||typeof completeRun!=="function"||typeof abortRun!=="function"||typeof getProgress!=="function"))throw new Error("Ranked Remixed Fireworks requires the versioned account transport.");
  // Private preview must not contact a live account or claim real rewards.
  if(previewOnly){startRun=null;completeRun=null;abortRun=null;getProgress=null;getLeaderboard=null;getGamesPlayedLeaderboard=null;ranked=false;if(!localMatchTransport||!["127.0.0.1","localhost","::1","[::1]"].includes(globalThis.location?.hostname))matchTransport=null;}
  const effects=soundEffects||createFireworksSounds({volume:soundVolume});
  const layer=node("section","vk-fireworks vk-fireworks-v4");layer.dataset.protocol="vmk-v7-finale";layer.hidden=true;layer.setAttribute("role","dialog");layer.setAttribute("aria-modal","true");layer.setAttribute("aria-label","Castle Fireworks");layer.tabIndex=-1;
  const titlebar=node("header","fw-titlebar"),brand=node("div","fw-brand");
  function logoHeading(cls){
    const heading=node("h2",cls),logo=node("img","fw-castle-logo");
    logo.src=new URL("./castle-fireworks-logo.webp?v=cutout2",import.meta.url).href;
    logo.alt="Castle Fireworks Remixed";logo.width=1440;logo.height=605;logo.decoding="async";
    heading.append(logo);return heading;
  }
  brand.append(logoHeading("fw-title"),node("span","fw-kicker",previewOnly?"PRIVATE PLAYTEST · NO LIVE REWARDS":"VIRTUAL KINGDOM  ·  CASTLE GAMES"));
  const closeButton=btn("×","fw-close",()=>requestClose());closeButton.setAttribute("aria-label","Close Castle Fireworks");
  titlebar.append(brand,closeButton);
  const stage=node("div","fw-stage fw-v7-full-stage");stage.hidden=true;
  const hud=node("div","fw-hud"),scoreBox=node("div","fw-score"),scoreValue=node("strong","","0"),scoreLabel=node("span","","TOTAL SCORE");
  const targetLabel=node("small","fw-score-target","PRACTICE");scoreLabel.textContent="SCORE";scoreValue.setAttribute("aria-label","Current score");scoreBox.append(scoreLabel,scoreValue,targetLabel);
  const multCard=node("section","fw-score fw-v4-multiplier"),multValue=node("strong","","×1.0"),multStreak=node("small","","0 flawless streak");
  multCard.append(node("span","","MULTIPLIER"),multValue,multStreak);
  const timerBox=node("div","fw-score fw-time"),timerValue=node("strong","","0:40"),timerLabel=node("span","","ROUND TIME");timerBox.append(timerLabel,timerValue);
  hud.append(scoreBox,multCard,timerBox);
  const timerTrack=node("div","fw-timer-track"),timerFill=node("i","fw-timer-fill");timerTrack.append(timerFill);timerTrack.setAttribute("role","progressbar");timerTrack.setAttribute("aria-label","Remaining round time");timerTrack.setAttribute("aria-valuemin","0");timerTrack.setAttribute("aria-valuemax","40");
  const rankPill=node("small","fw-v4-rank-pill","");rankPill.hidden=true;scoreBox.append(rankPill);
  const canvasWrap=node("div","fw-canvas-wrap"),vistaCanvas=node("canvas","fw-vista-canvas"),canvas=node("canvas","fw-canvas");vistaCanvas.hidden=true;vistaCanvas.setAttribute("aria-hidden","true");canvas.setAttribute("aria-label","Fireworks display. Select the matching shape then click or tap the shell at the apex star.");
  const roundIntro=node("div","fw-stage-intro");roundIntro.hidden=true;roundIntro.setAttribute("role","status");roundIntro.setAttribute("aria-live","polite");
  const introEmblem=node("span","fw-stage-intro-emblem"),introName=node("strong","fw-stage-intro-name"),introRound=node("span","fw-stage-intro-round");
  introEmblem.setAttribute("aria-hidden","true");roundIntro.append(introEmblem,introName,introRound);
  const areaThemes=[["fantasy","♜"],["adventure","❦"],["discovery","☼"],["frontier","✶"],["finale","✦"]];
  const renderModeBadge=node("span","fw-render-mode","LOW-GPU SCENERY");renderModeBadge.hidden=true;renderModeBadge.title="Authored 3D view cache · timing remains live";const playClose=btn("×","fw-v7-play-close",()=>requestClose());playClose.setAttribute("aria-label","Close Castle Fireworks");canvasWrap.append(vistaCanvas,canvas,renderModeBadge,roundIntro,playClose);
  const palette=node("div","fw-controls fw-v7-playbar"),paletteTitle=node("div","fw-palette-title");palette.setAttribute("aria-label","Fireworks controls");
  const selectedLabel=node("strong","","Star selected"),controlHint=node("span","","2 symbols unlocked");
  paletteTitle.append(selectedLabel,controlHint);
  const paletteButtons=node("div","fw-palette"),typeButtons=[];
  FIREWORK_TYPES.forEach(type=>{
    const button=btn("","fw-type",()=>{if(!clock.inBreak&&!paused&&phase==="playing")select(type.id);});button.setAttribute("aria-label","Select "+type.name);button.setAttribute("aria-pressed","false");button.title=type.name+" · "+(type.id+1);
    const icon=node("canvas","fw-icon");icon.width=60;icon.height=60;drawIcon(icon.getContext("2d"),type.id,30,30,23);
    button.append(icon,node("span","",type.name),node("small","",String(type.id+1)));button.style.setProperty("--firework-color",type.color);paletteButtons.append(button);typeButtons.push(button);
  });
  const explodeButton=btn("","fw-v4-explode",()=>explodeAll()),explodeTitle=node("strong","","✦ EXPLODE ALL"),explodeState=node("small","","Available during a finale volley");explodeButton.hidden=true;
  explodeButton.append(explodeTitle,explodeState);explodeButton.setAttribute("aria-label","Explode All finale fireworks");
  const hint=node("div","fw-live-hint","Match the shape. Wait for the white flash. Tap!");
  hint.setAttribute("role","status");hint.setAttribute("aria-live","polite");
  const barLogo=logoHeading("fw-v7-bar-logo");
  // The timer, multiplier and streak continue to update in the same scorer;
  // only the redundant visual cards have been removed from gameplay.
  palette.append(barLogo,paletteButtons,explodeButton,scoreBox,paletteTitle,hint);stage.append(canvasWrap,palette);
  // Fixed-camera bespoke rooftop room, with its UI separated from the
  // existing scoring and round controller. The gallery door opens here.
  const menu=node("div","fw-menu fw-rooftop-menu"),lobbyView=node("div","fw-lobby-view"),lobbyCanvas=node("canvas","fw-lobby-canvas"),lobbyFallback=node("canvas","fw-lobby-fallback");
  lobbyCanvas.setAttribute("aria-label","Walkable three-dimensional castle rooftop. Tap the floor or use arrow keys to move.");lobbyCanvas.tabIndex=0;lobbyFallback.hidden=true;lobbyView.append(lobbyCanvas,lobbyFallback);
  const banner=node("section","fw-lobby-banner"),crest=node("div","fw-lobby-crest");
  crest.append(logoHeading("fw-lobby-name"),node("span","fw-lobby-edition",previewOnly?"PRIVATE PLAYTEST · NO REWARDS":"VIRTUAL KINGDOM"));
  const panels=node("div","fw-lobby-panels"),buttons=node("div","fw-lobby-buttons"),status=node("div","fw-lobby-ready");
  const primaryPlayLabel=previewOnly&&!matchTransport?"SOLO WITH CAST":"PLAY MULTIPLAYER";
  const startButton=btn(primaryPlayLabel,"fw-lobby-button fw-start",()=>begin());const soloButton=btn("SOLO WITH CAST","fw-lobby-button fw-solo",()=>begin(false,true));soloButton.hidden=!matchTransport;
  const instructionsButton=btn("INSTRUCTIONS","fw-lobby-button",()=>showDetails("instructions"));
  const highScoresButton=btn("HIGH SCORES","fw-lobby-button",()=>showDetails("scores"));
  highScoresButton.hidden=false;buttons.append(startButton,soloButton,instructionsButton,highScoresButton);
  const lobbyCount=node("strong","","1"),lobbyCountLabel=node("span","","player on rooftop");status.append(node("span","","On the rooftop"),lobbyCount,lobbyCountLabel);
  const previewMode=node("p","fw-v4-preview-mode",previewOnly&&!matchTransport&&practiceRivals?"SOLO WITH CAST: seven familiar park Cast Member NPCs · no live rewards":"");previewMode.hidden=!previewOnly||!!matchTransport||!practiceRivals;
  panels.append(buttons,status);const menuStatus=node("p","fw-menu-status","");menuStatus.setAttribute("role","status");
  const rewardButton=btn("✦ REWARDS & KEYS","fw-rewards-link",()=>showDetails("rewards"));
  rewardButton.hidden=!getProgress;
  const walkTip=node("p","fw-lobby-walk-tip","Loading rooftop…");walkTip.setAttribute("role","status");
  const doorAction=btn("PLAY AT DOOR","fw-lobby-door-action",()=>begin());doorAction.hidden=true;
  const cancelQueue=btn("Leave match queue","fw-secondary fw-cancel-queue",()=>cancelMatchQueue());cancelQueue.hidden=true;banner.append(crest,panels,previewMode,rewardButton,walkTip,menuStatus,cancelQueue);
  const details=node("div","fw-lobby-details");details.hidden=true;const detailsCard=node("section","fw-lobby-details-card"),detailBack=btn("‹ Back to rooftop","fw-secondary fw-lobby-back",()=>hideDetails());
  const how=node("section","fw-card"),leader=node("section","fw-card fw-board"),rewards=node("section","fw-card fw-rewards");
  how.append(node("span","fw-kicker","HOW TO PLAY"),node("h3","","Aim for flawless"));
  const steps=node("ol","fw-steps");
  [["1","Select a shape","Two shapes to begin; seven by the finale. Tap the symbol or use left/right arrows (keys 1–7). Matching shells have a larger touch area."],["2","Watch the sky","Follow the brilliant trail. A bright white halo marks the generous flawless window; timing tightens gradually with each new stage."],["3","Keep the multiplier","Flawless: 8 × the current multiplier. Each flawless raises it by 0.5 to ×3. A non-flawless attempt resets it; letting a shell pass is safe."],["4","Grand Finale","At the end of each second round, a volley rises together. Wait for the bright flash and tap EXPLODE ALL (or SPACE) once. The selected shape does not matter. You may explode the group as soon as it launches; wait for the bright flash to burst every shell flawlessly!"]].forEach(([n,heading,desc])=>{
    const item=node("li","fw-step");item.append(node("span","fw-step-num",n));const txt=node("div","");txt.append(node("strong","",heading),node("small","",desc));item.append(txt);steps.append(item);
  });how.append(steps);
  const prizes=node("div","fw-prizes");
  const rewardLabels=[];
  [["Gold",fmt(GOLD_SCORE)+"+",rewardTier(GOLD_SCORE).coins,200],["Silver",fmt(SILVER_SCORE)+"+",rewardTier(SILVER_SCORE).coins,150],["Bronze",fmt(BRONZE_SCORE)+"+",rewardTier(BRONZE_SCORE).coins,100],["Complete","Below Bronze",rewardTier(0).coins,50]].forEach(([name,points,coins,oldCoins])=>{
    const a=node("div","fw-prize "+name.toLowerCase()),label=node("b","",previewOnly?"Practice tier":"Checking…");a.append(node("strong","",name),node("small","",points),label);prizes.append(a);rewardLabels.push({label,coins,oldCoins});
  });
  function updateRewardLabels(rate){for(const {label,coins,oldCoins} of rewardLabels)label.textContent=previewOnly?"Practice tier":rate===2?coins+" coins":rate===1?oldCoins+" coins":"Checking…";}
  how.append(prizes,node("p","fw-pin-note",(previewOnly?"ISOLATED PRACTICE · No live accounts, coins, pins, keys or ranked scores. ":"Ranked solo and multiplayer shows use the same score-tier rewards. No extra coins for multiplayer placement. Park cast members fill empty seats for a full eight-place show; they earn no prizes or public rankings. ")+"Five stages, two 40-second rounds each. Five synchronized finale volleys, short round announcements and 8-second stage standings. Full show: 7m 22s. "+FIREWORKS_COUNT+" fireworks."),node("p","fw-pin-note","Champion Hat target: score "+fmt(HAT_SCORE)+"+ in "+HAT_SHOWS+" completed ranked shows, not necessarily consecutive. "+(previewOnly?"Practice tracks the target locally but never awards the real hat.":"Your permanent hat appears in Character → Wardrobe.")));
  leader.append(node("span","fw-kicker","KINGDOM LEADERBOARD"));
  const rankTabs=node("div","fw-ranking-tabs"),bestTab=btn("Best single show","fw-secondary",()=>selectRanking(false)),playedTab=btn("Games played","fw-secondary",()=>selectRanking(true));
  rankTabs.style.cssText="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px";bestTab.style.flex="1 1 auto";playedTab.style.flex="1 1 auto";rankTabs.setAttribute("aria-label","Fireworks ranking type");rankTabs.append(bestTab,playedTab);leader.append(rankTabs);
  const bestPanel=node("section",""),playedPanel=node("section","");
  const boardLabel=node("p","fw-board-label","Loading scores…"),boardRows=node("div","fw-board-rows");bestPanel.append(node("h3","","Best single show"),boardLabel,boardRows);
  const playedLabel=node("p","fw-board-label","Loading games played…"),playedRows=node("div","fw-board-rows");playedPanel.append(node("h3","","Games played"),playedLabel,playedRows);
  playedRows.setAttribute("aria-label","Completed shows");leader.append(bestPanel,playedPanel);
  function selectRanking(which){const pick=which?"played":"best";for(const [k,panel,tab] of [["best",bestPanel,bestTab],["played",playedPanel,playedTab]]){panel.hidden=k!==pick;tab.setAttribute("aria-pressed",String(k===pick));tab.style.borderColor=k===pick?"#e8c77b":"";}}
  selectRanking(false);
  const refreshBoard=btn("Refresh scores","fw-secondary fw-refresh",()=>loadLeaderboard());leader.append(refreshBoard);
  rewards.append(node("span","fw-kicker","CASTLE GAMES COLLECTION"),node("h3","","Medals & Castle Keys"));
  const progressSummary=node("div","fw-progress-summary"),medalList=node("div","fw-medal-list");
  const hatCard=node("section","fw-champion-hat-card"),hatIcon=node("div","fw-champion-hat-icon"),hatText=node("div","fw-champion-hat-copy"),hatName=node("strong","","Fireworks Champion Hat"),hatStatus=node("small","",HAT_SHOWS+" ranked shows at "+fmt(HAT_SCORE)+"+ points"),hatSteps=node("div","fw-champion-hat-steps");
  hatIcon.append(championHatThumb(document));hatText.append(hatName,hatStatus,hatSteps);hatCard.append(hatIcon,hatText);
  const chestCard=node("section","fw-chest-card"),chestSymbol=node("span","fw-chest-symbol","🗝"),chestText=node("div","fw-chest-copy"),chestTitle=node("strong","","Daily Castle Key"),chestHint=node("small","","Earn one key per day with a ranked "+fmt(KEY_SCORE)+"+ score.");
  chestText.append(chestTitle,chestHint);
  const keyDestination=node("p","fw-chest-message","Castle Keys are saved in Pinbook · Items. Redeem at the Pirates Treasure Room.");
  chestCard.append(chestSymbol,chestText,keyDestination);
  const chestMessage=node("p","fw-chest-message","");chestMessage.setAttribute("role","status");chestCard.append(chestMessage);
  rewards.append(progressSummary,hatCard,medalList,chestCard);
  detailsCard.append(detailBack,how,leader,rewards);details.append(detailsCard);menu.append(lobbyView,banner,doorAction,details);
  function showDetails(which){if(!opened||phase!=="menu")return;lobbyWalker?.stop();details.hidden=false;doorAction.hidden=true;how.hidden=which!=="instructions";if(which==="instructions")refreshProgress();leader.hidden=which!=="scores";rewards.hidden=which!=="rewards";if(which==="scores")loadLeaderboard();if(which==="rewards"){renderProgress();refreshProgress();}detailBack.focus({preventScroll:true});}
  function hideDetails(){details.hidden=true;doorAction.hidden=!lobbyDoor;startButton.focus({preventScroll:true});}
  const result=node("section","fw-results");result.hidden=true;
  const resultCard=node("div","fw-result-card"),resultKicker=node("span","fw-kicker","FIREWORKS RESULTS"),resultHeading=node("h3","","Show complete"),resultScore=node("strong","fw-big-score","0"),resultMedal=node("div","fw-medal","✦"),resultStats=node("div","fw-result-stats"),resultReward=node("div","fw-result-reward","Checking your reward…"),resultPin=node("div","fw-result-pin","");
  resultReward.setAttribute("role","status");resultPin.hidden=true;const resultActions=node("div","fw-result-actions");
  const retryButton=btn("Try verifying again","fw-primary",()=>submit());retryButton.hidden=true;
  const againButton=btn("Play again","fw-primary",()=>begin(true));againButton.hidden=true;
  const resultProgress=node("div","fw-result-progress");resultProgress.hidden=true;
  const replayStatus=node("p","fw-replay-status","");
  const lobbyButton=btn("Back to rooftop","fw-secondary",async()=>{if(phase==="starting")await cancelMatchQueue();if(opened)showMenu();});lobbyButton.hidden=true;
  const doneButton=btn("Return to castle","fw-secondary",()=>close()),replayCancel=btn("Leave match queue","fw-secondary",()=>cancelMatchQueue());replayCancel.hidden=true;resultActions.append(retryButton,againButton,replayCancel,lobbyButton,doneButton);
  resultCard.append(resultKicker,resultHeading,resultMedal,resultScore,node("span","fw-result-score-label","FINAL SCORE"),resultStats,resultReward,resultPin,resultProgress,replayStatus,resultActions);
  result.append(resultCard);
  const confirmBox=node("div","fw-confirm");confirmBox.hidden=true;
  const confirmCard=node("div","fw-confirm-card");confirmCard.append(node("h3","","Leave the show?"),node("p","","Ending before the finale means this round earns no reward."));
  const confirmActions=node("div","fw-result-actions");confirmActions.append(btn("Keep playing","fw-primary",()=>{confirmBox.hidden=true;resumeClock();}),btn("Leave","fw-secondary",()=>close()));confirmCard.append(confirmActions);confirmBox.append(confirmCard);
  const pauseBox=node("div","fw-confirm fw-pause");pauseBox.hidden=true;
  const pauseCard=node("div","fw-confirm-card");pauseCard.append(node("h3","","Show paused"),node("p","","Your place is safe. Resume when you're ready."),btn("Resume show","fw-primary",()=>{pauseBox.hidden=true;resumeClock();}));pauseBox.append(pauseCard);
  const intermission=node("div","fw-intermission");intermission.hidden=true;intermission.setAttribute("role","status");
  const breakCard=node("section","fw-intermission-card"),breakTitle=node("h2","","Round complete"),clearBadge=node("span","fw-v4-clear-badge","● ALL FIREWORKS CLEARED"),breakRoundScore=node("strong","fw-round-score","0"),breakRoundLabel=node("small","","ROUND SCORE"),breakTotal=node("p","fw-v4-break-total","Total: 0"),breakCountdown=node("p","fw-break-countdown","Next round in 2…"),breakStandings=node("div","fw-match-standings"),waveSelf=node("div","fw-v4-wave-self"),breakNext=node("p","fw-v4-break-next",""),breakBar=node("div","fw-v4-break-track"),breakBarFill=node("i","");
  breakBar.append(breakBarFill);
  breakCard.append(clearBadge,breakTitle,breakRoundLabel,breakRoundScore,breakTotal,waveSelf,breakStandings,breakNext,breakCountdown,breakBar);intermission.append(breakCard);
  const matchResults=node("div","fw-match-standings");matchResults.hidden=true;resultCard.insertBefore(matchResults,resultActions);
  layer.append(titlebar,menu,stage,result,intermission,confirmBox,pauseBox);host.append(layer);

  let progress=null,progressRevision=0,cooldownTimer=0,cooldownUntil=0;
  let opened=false,phase="closed",queueReturnPhase="menu",revision=0,boardRevision=0,raf=0,observer=null,previousFocus=null;
  let softwareGraphics=false,lobbyScene=null,lobbyWalker=null,lobbyPosition=null,lobbyDoor=null,lobbyLoading=false,lobbyTried=false,lobbySerial=0,lobbyPlayers=1;
  let challenge=null,challengeWaves=[],scorer=null,scoreState=null,events=[],attempted=new Set(),elapsed=0,last=0,score=0,hits=0,flawless=0,selected=0,stageIndex=-1,waveIndex=-1,bursts=[],pointer=null,lastPalette=-1;
  let castField=[],soloCastSelf=null;
  let demo=false,demoBots=[],demoName="ParkGuest",practicePlayedWithRivals=false,matchClosedRounds=new Set(),lastRankSignature="";
  const DEMOS=[{id:"demo-pixie",nickname:"PixieBelle",demoKey:"pixie",accuracy:.91},{id:"demo-keeper",nickname:"CastleKeeper",demoKey:"keeper",accuracy:.83},{id:"demo-starlight",nickname:"Starlight",demoKey:"starlight",accuracy:.74},{id:"demo-blue",nickname:"BlueSkies",demoKey:"blue",accuracy:.62},{id:"demo-mickey",nickname:"MickeyFan",demoKey:"mickey",accuracy:.51}];
  const practiceKey="vk.fireworks.grand-finale.practice.v7";
  const practiceNames={self:"You"};
  let practiceStats={};
  try{const current=localStorage.getItem(practiceKey),saved=JSON.parse(current||"{}");for(const id of Object.keys(practiceNames)){const p=saved[id];if(p&&Number.isInteger(p.games)&&p.games>0){practiceStats[id]={games:Math.min(100000,p.games),best:current?Math.max(0,Math.min(FIREWORKS_MAX_SCORE,Math.floor(Number(p.best)||0))):0,hatShows:current?Math.max(0,Math.min(HAT_SHOWS,Math.floor(Number(p.hatShows)||0))):0};}}}catch{}
  function recordPractice(result){
    const add=(id,points)=>{const p=practiceStats[id]??={games:0,best:0,hatShows:0};p.games++;p.best=Math.max(p.best,points);if(points>=HAT_SCORE)p.hatShows=Math.min(HAT_SHOWS,p.hatShows+1);};
    add("self",result.score);
    try{localStorage.setItem(practiceKey,JSON.stringify(practiceStats));}catch{}
  }
  function practiceLeaderboard(played){
    return Object.entries(practiceStats).map(([id,p])=>({id,nickname:practiceNames[id],score:p.best,gamesPlayed:p.games})).sort((a,b)=>(played?b.gamesPlayed-a.gamesPlayed:b.score-a.score)||b.score-a.score||a.nickname.localeCompare(b.nickname)).map(p=>({...p,rank:1+Object.values(practiceStats).filter(other=>played?other.games>p.gamesPlayed:other.best>p.score).length}));
  }
  function makeBots(){
    if(!demo)return [];
    // A synthetic practice roster uses the real deterministic scorer on
    // the same challenge: no random fake score updates and no live players.
    return DEMOS.map((bot,i)=>{
      let state=(seed+i*7117+93)>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
      const sim=createScorer(seed),actions=[];const candidates=[];
      for(const shell of challenge){if(shell.finale){if(shell!==challenge.find(s=>s.round===shell.round&&s.finale)||random()>.78)continue;candidates.push({kind:"finale",t:shell.target+Math.round((random()-.5)*1300),type:0});continue;}if(random()>.80)continue;
        const q=random(),offset=q<bot.accuracy?Math.round((random()-.5)*150):q<bot.accuracy+.05?170:q<bot.accuracy+.09?-325:530;
        const t=Math.max(shell.launch,Math.min(shell.expires,shell.target+offset));
        candidates.push({kind:"hit",id:shell.id,t,type:shell.type});
      }
      candidates.sort((a,b)=>a.t-b.t||a.id-b.id);
      for(const event of candidates){try{sim.apply(event);actions.push({t:event.t,score:sim.snapshot().score});}catch{}}
      return {...bot,actions};
    });
  }
  function botScore(bot,t){let lo=0,hi=bot.actions.length;while(lo<hi){const m=(lo+hi)>>1;if(bot.actions[m].t<=t)lo=m+1;else hi=m;}return lo?bot.actions[lo-1].score:0;}
  function currentRoster(final=false){
    if(demo){return [{id:"demo-self",nickname:demoName,demoKey:"self",isSelf:true,score,status:final?"finished":"joined"},...demoBots.map(b=>({id:b.id,nickname:b.nickname,demoKey:b.demoKey,score:botScore(b,elapsed),status:final?"finished":"joined"}))];}
    // All places in live multiplayer are calculated from the same most
    // recent server-verified checkpoint, never compare an unverified local
    // score against other players' older verified totals.
    if(activeMatch){return activeMatch.players||[];}
    if(soloCastSelf){const checkpoint=final?ROUND_COUNTS.length-1:clock.inBreak?clock.round:clock.round-1;const subtotal=(scoreState?.roundScores||[]).slice(0,checkpoint+1).reduce((a,b)=>a+b,0);return [{...soloCastSelf,score:subtotal,status:final?"finished":"joined"}];}
    return [];
  }
  function displayRoster(realRows,requiredRound,final=false){
    const real=Array.isArray(realRows)?realRows:[];
    if(!castField.length)return real;
    const checkpoint=activeMatch?verifiedCastRound(real,requiredRound):requiredRound;
    return [...real,...displayCast(castField,checkpoint,{final})];
  }
  function rankedRows(players){const rows=[...players].sort((a,b)=>(Number(b.score)||0)-(Number(a.score)||0)||Number(!!a.isNPC)-Number(!!b.isNPC)||String(a.id).localeCompare(String(b.id))).slice(0,8);return rows.map((p,index)=>({...p,rank:index+1}));}
  function matchRankPending(players,requiredRound){
    if(!activeMatch)return false;
    const active=(players||[]).filter(p=>p.status!=="left"&&p.status!=="expired");
    if(!active.length)return true;
    const submitted=active.map(p=>Number.isInteger(p.submittedRound)?p.submittedRound:-1);
    // Until all active guests have reached the same verified checkpoint,
    // neither partial totals nor a mixture of different rounds define a rank.
    return submitted.some(n=>n<requiredRound)||Math.min(...submitted)!==Math.max(...submitted);
  }
  let token=null,seed=null,practice=false,paused=false,submitting=false,completedLocal=false,resultValue=null;
  let vista=null,vistaFailed=false,wallElapsed=0,clock=showTimeline(0),roundStartScores=[0],activeMatch=null,matchAnchor=null,matchPollAt=0,matchPollPending=false,matchEpoch=0,matchConfirmed=[],matchSubmitted=-1,shownBreak=-1,checkpointPending=false,checkpointRetryAt=0,resultsPollTimer=0,matchStatusText="",matchFailure=false,queueGeneration=0;
  let mickeyFinale=null;
  let w=0,h=0,dpr=1,backdrop=null,backdropStage=-1,reduced=typeof reducedMotion==="function"?!!reducedMotion():!!reducedMotion;
  function isRanked(){return typeof ranked==="function"?!!ranked():!!ranked;}
  function setProgress(p){progress={...normalizeProgress(p),medalRateVersion:p?.medalRateVersion??1,hasPlayed:p?.hasPlayed===true,best:Math.min(FIREWORKS_MAX_SCORE,Math.max(0,p?.best||0)),legacyBest:p?.legacyBest||0,gamesPlayed:p?.gamesPlayed||0,hatQualifyingShows:Math.min(HAT_SHOWS,Math.max(0,p?.hatQualifyingShows||0)),magicEnabled:p?.magicEnabled===true,magicGoldStreak:Math.max(0,Math.min(5,p?.magicGoldStreak||0)),fireworksMagicOwned:p?.fireworksMagicOwned===true};renderProgress();}
  function renderProgress(){
    updateRewardLabels(progress?.medalRateVersion);
    rewardButton.textContent=progress?"✦ REWARDS · "+progress.keys+" KEY"+(progress.keys===1?"":"S"):"✦ REWARDS & KEYS";rewardButton.title=progress?"Personal best: "+fmt(progress.best):"View medal and key rewards";
    progressSummary.replaceChildren();medalList.replaceChildren();
    const p=progress;
    for(const [label,value] of [["Personal best",p?.hasPlayed?fmt(p.best):"—"],["Games played",p?fmt(p.gamesPlayed):"—"],["Castle Keys",p?fmt(p.keys):"—"]]){
      const d=node("div","");d.append(node("strong","",value),node("small","",label));progressSummary.append(d);
    }
    for(const reward of FIREWORK_REWARDS){
      if(reward.retired&&!p?.pins.includes(reward.id))continue;
      const earned=!!p?.pins.includes(reward.id),tile=node("div","fw-medal-tile"+(earned?" earned":"")),icon=node("span","fw-medal-icon",reward.glyph),copy=node("div","");
      icon.style.setProperty("--medal-color",reward.color);copy.append(node("strong","",reward.label),node("small","",reward.score?fmt(reward.score)+" score":reward.golds?(p?Math.min(p.goldShows,reward.golds):0)+" / "+reward.golds+" gold shows":"Legacy Castle Treasure pin · Retired"));
      tile.append(icon,copy,node("span","fw-medal-status",earned?"Owned":"Locked"));medalList.append(tile);
    }
    if(isRanked()&&p?.magicEnabled){const earned=p.fireworksMagicOwned,tile=node("div","fw-medal-tile"+(earned?" earned":"")),icon=node("span","fw-medal-icon","✦"),copy=node("div","");icon.style.setProperty("--medal-color","#d8a8ff");copy.append(node("strong","","Fireworks Magic"),node("small","",earned?"Equip in your Lanyard":p.magicGoldStreak+" / 5 consecutive ranked shows ("+fmt(FIREWORKS_MAGIC_SCORE)+"+)"));tile.append(icon,copy,node("span","fw-medal-status",earned?"Owned":"Locked"));medalList.append(tile);}
    const hatWon=isRanked()&&p?.championHatOwned===true,hatCount=previewOnly?(practiceStats.self?.hatShows||0):(p?.hatQualifyingShows??0);
    hatCard.classList.toggle("earned",hatWon);
    hatStatus.textContent=hatWon?"Unlocked permanently · Find it in Character → Wardrobe":isRanked()?hatCount+" / "+HAT_SHOWS+" qualifying ranked shows":"Ranked exclusive · Practice does not count";
    hatSteps.replaceChildren();
    for(let i=0;i<HAT_SHOWS;i++){const star=node("span",(hatWon||i<hatCount)?"earned":"", "✦");hatSteps.append(star);}
    hatSteps.setAttribute("aria-label",hatWon?"Hat unlocked":hatCount+" of "+HAT_SHOWS+" qualifying shows");
    chestHint.textContent=!isRanked()?"Ranked shows only · Practice cannot earn Castle Keys.":p?.keyEarnedToday?"Today's Castle Key earned · Next available at midnight UK time.":"Earn today's Castle Key on your first ranked show scoring "+fmt(KEY_SCORE)+"+.";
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
    const unlocked=clock?.unlocked??paletteCount(clock?.round??0);
    selected=((id%unlocked)+unlocked)%unlocked;
    for(let i=0;i<typeButtons.length;i++){const b=typeButtons[i];b.hidden=i>=unlocked;b.disabled=i>=unlocked;b.setAttribute("aria-pressed",String(i===selected));}
    if(lastPalette!==unlocked){lastPalette=unlocked;paletteButtons.style.setProperty("--fw-v4-unlocked",String(unlocked));paletteButtons.dataset.unlocked=String(unlocked);controlHint.textContent=unlocked+" symbols unlocked";}
    selectedLabel.textContent=FIREWORK_TYPES[selected].name+" selected";selectedLabel.style.color=FIREWORK_TYPES[selected].color;
  }
  function resize(){
    if(!opened)return;const rect=canvasWrap.getBoundingClientRect(),nextW=Math.round(rect.width),nextH=Math.round(rect.height);
    if(nextW<1||nextH<1)return;
    const nextDpr=Math.max(1,Math.min(1.6,window.devicePixelRatio||1));
    if(w===nextW&&h===nextH&&dpr===nextDpr)return;
    w=nextW;h=nextH;dpr=nextDpr;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);backdrop=null;backdropStage=-1;pointer=null;bursts=[];vista?.resize(w,h);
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
      const {createFireworksLobbyScene}=await import("./lobby-scene.js?v=rooftop0065");
      if(serial!==lobbySerial||!opened||menu.hidden)return;
      lobbyScene=createFireworksLobbyScene(lobbyCanvas);
      softwareGraphics=/swiftshader|llvmpipe|software/i.test(lobbyScene?.engine?.getGlInfo?.().renderer||"");if(softwareGraphics)preloadCachedNightBackdrops(window.innerWidth,window.innerHeight);
      if(!lobbyScene)drawLobbyFallback();else{
        lobbyFallback.hidden=true;lobbyCanvas.hidden=false;lobbyScene.resize?.();
        const built=lobbyScene;
        const ready=built.ready?await built.ready:true;
        if(serial!==lobbySerial||!opened||menu.hidden)return;
        if(!ready){built.dispose?.();lobbyScene=null;drawLobbyFallback();return;}
        const {createRooftopWalker}=await import("./lobby-walk.js?v=arrival-hotel-0051");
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
    lobbyPlayers=1;lobbyCount.textContent="1";lobbyCountLabel.textContent="player on rooftop";
    lobbySerial++;lobbyLoading=false;lobbyTried=false;
    if(lobbyWalker){lobbyPosition=lobbyWalker.position();lobbyWalker.dispose();lobbyWalker=null;}
    lobbyScene?.dispose?.();lobbyScene=null;lobbyDoor=null;doorAction.hidden=true;
    delete lobbyView.dataset.walkable;lobbyCanvas.hidden=false;lobbyFallback.hidden=true;
  }
  function background(index){
    if(backdrop&&backdropStage===index)return;
    backdrop=document.createElement("canvas");backdrop.width=canvas.width;backdrop.height=canvas.height;const c=backdrop.getContext("2d");c.scale(dpr,dpr);paintBackdrop(c,w,h,index);backdropStage=index;
  }
  function syncScoreState(){
    scoreState=scorer?.snapshot()||null;score=scoreState?.score||0;hits=scoreState?.hits||0;flawless=scoreState?.flawless||0;
    attempted=new Set(scoreState?.attemptedIds||[]);
  }
  function updateHud(){
    scoreValue.textContent=fmt(score);const isLocal=!isRanked()||previewOnly;
    targetLabel.textContent=isLocal?(demo?"SIMULATED MATCH":"PRACTICE"):progress?.keyEarnedToday?"TODAY’S KEY EARNED":score>=KEY_SCORE?"KEY TARGET MET":fmt(KEY_SCORE-score)+" TO KEY";
    const remain=clock.inBreak?0:Math.max(0,clock.roundRemaining);
    timerValue.textContent=timeText(remain);timerFill.style.width=(100*Math.max(0,remain/ROUND_DURATION))+"%";
    // The displayed active game milliseconds also allow accessibility
    // tools to read one continuously timed wave, rather than a stale frame.
    timerTrack.setAttribute("aria-valuenow",String(Math.ceil(remain/1000)));
    stage.dataset.activeMs=String(Math.max(0,Math.floor(elapsed)));stage.dataset.wave=String(clock.round);stage.dataset.level=String(clock.level);
    const index=clock.level,unlocked=clock.unlocked??paletteCount(clock.round);
    if(stageIndex!==index||waveIndex!==clock.round){
      const changedLevel=stageIndex!==index;stageIndex=index;waveIndex=clock.round;
      const [theme,emblem]=areaThemes[index]||areaThemes[0];roundIntro.dataset.theme=theme;introEmblem.textContent=emblem;
      introName.textContent=FIREWORK_STAGES[index].name;introRound.textContent="ROUND "+(clock.waveInLevel+1)+" OF "+ROUNDS_PER_STAGE;

      hint.textContent=index===0?"Match the shape. Wait for the white flash. Tap!":changedLevel?"Level "+(index+1)+" · "+unlocked+" symbols unlocked":"Watch for overlapping shells. A missed shell keeps your multiplier.";
      if(selected>=unlocked)selected=0;select(selected);
    }
    multValue.textContent="×"+(scoreState?.multiplier||1).toFixed(1);
    multStreak.textContent=(scoreState?.streak||0)+" flawless streak";
    multCard.classList.toggle("maximum",scoreState?.multiplier===3);
    // One short themed location title at the opening of each round.
    // It fades before the first shell reaches its scoring window at ~2.6s.
    const introAge=clock.roundElapsed;
    roundIntro.hidden=clock.level===4||clock.inBreak||clock.complete||introAge>=1800;
    if(!roundIntro.hidden)roundIntro.style.opacity=String(Math.max(0,Math.min(1,(1800-introAge)/600)));
    const finale=finaleState();
    const blocked=clock.inBreak||clock.complete||paused||!confirmBox.hidden;
    const canExplode=!blocked&&finale.visible&&!finale.used;
    explodeButton.disabled=!canExplode;explodeButton.hidden=!canExplode;
    palette.dataset.finale=String(canExplode);
    explodeButton.dataset.finale=finale.flash?"flash":"rising";
    explodeTitle.textContent="✦ EXPLODE ALL";
    explodeState.textContent=finale.flash?"Flawless timing window":"Tap when the rising fireworks flash";
    explodeButton.style.setProperty("--fw-v4-cooldown","0");
    const roster=currentRoster(),required=clock.inBreak?clock.round:clock.round-1;const shown=displayRoster(roster,required),self=rankedRows(shown).find(p=>p.isSelf);
    rankPill.hidden=!self;
    const pendingRank=matchRankPending(roster,clock.inBreak?clock.round:clock.round-1);
    const rSig=self?(pendingRank?"pending":self.rank+"/"+shown.length):"";
    if(rSig!==lastRankSignature){lastRankSignature=rSig;rankPill.textContent=self?(pendingRank?"RANK PENDING":"PLACE "+self.rank+" / "+shown.length):"";rankPill.title=activeMatch?(pendingRank?"Waiting for the same verified checkpoint for every player":"Place at the last verified wave checkpoint"):demo?"Current simulated-match place":soloCastSelf?"Place against park cast members":"";}
  }
  function useCachedVista(){vistaFailed=true;vistaCanvas.hidden=true;canvasWrap.dataset.vistaMode="cached";renderModeBadge.hidden=false;preloadCachedNightBackdrops(w||window.innerWidth,h||window.innerHeight);}
  function createVista(){
    if(vista||vistaFailed)return;
    let recovered=false;try{recovered=sessionStorage.getItem("vk-webgl-recovered")==="1";}catch{}
    const existingSoftware=globalThis.BABYLON?.EngineStore?.Instances?.some(engine=>/swiftshader|llvmpipe|software/i.test(engine?.getGlInfo?.().renderer||""))||false;
    if(!globalThis.BABYLON||(!forceLiveVista&&(softwareGraphics||existingSoftware||recovered))){useCachedVista();return;}
    try{const compact=w<560||!!window.matchMedia?.('(pointer: coarse)')?.matches;vista=createFireworksShowScene(vistaCanvas,{compact,reducedMotion:reduced,softwareHint:softwareGraphics||existingSoftware});if(!forceLiveVista&&vista.getStats?.().software){disposeVista();useCachedVista();return;}vistaCanvas.hidden=false;canvasWrap.dataset.vistaMode="live";renderModeBadge.hidden=true;vista.resize(w,h);}
    catch(error){disposeVista();useCachedVista();console.warn("Night scene fallback",error);}
  }
  function disposeVista(){try{vista?.dispose();}catch{}vista=null;vistaFailed=false;vistaCanvas.hidden=true;renderModeBadge.hidden=true;delete canvasWrap.dataset.vistaMode;}
  vistaCanvas.addEventListener("webglcontextlost",event=>{if(!vista||!opened||phase!=="playing")return;event.preventDefault();disposeVista();useCachedVista();console.warn("Night backdrop GPU context lost; keeping playable authored scenery");requestAnimationFrame(()=>{if(opened&&phase==="playing")draw();});});
  function draw(){
    if(w<1||h<1)resize();if(w<1||h<1)return;
    const c=canvas.getContext("2d");let index=clock.level;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
    if(vista){try{vista.render(index,wallElapsed,clock.inBreak?[]:bursts.map(b=>({...b,now:b.wallNow??b.now})));}catch(error){disposeVista();useCachedVista();console.warn("Night vista stopped",error);}}
    // WebGL background work can take a while on a slow GPU. Sample the
    // actual shared/solo clock again AFTER it, before painting target poses
    // and the matching timer. A visible apex must never be stale because
    // the decorative landscape was expensive. Replay grading is unchanged.
    if(phase==="playing"&&(!paused||activeMatch)){advance();updateHud();updateBreak();index=clock.level;}
    c.setTransform(dpr,0,0,dpr,0,0);let cachedDrawn=false;
    if(!vista){cachedDrawn=drawCachedNightBackdrop(c,w,h,index,wallElapsed,clock.inBreak?[]:bursts,reduced);if(!cachedDrawn){c.setTransform(1,0,0,1,0,0);background(index);c.drawImage(backdrop,0,0);c.setTransform(dpr,0,0,dpr,0,0);}}
    if(vista||cachedDrawn)drawAtmosphere(c,w,h,wallElapsed,reduced,index,vista?.glows?.(w,h)||[]);
    bursts=clock.inBreak?[]:bursts.filter(b=>wallElapsed-(b.wallNow??b.now)<BURST_LIFE);drawBursts(c,bursts.map(b=>({...b,now:b.wallNow??b.now})),wallElapsed);
    if(mickeyFinale&&wallElapsed-mickeyFinale.wallNow>=MICKEY_FINALE_LIFE)mickeyFinale=null;
    const mickeyVisible=clock.round===ROUND_COUNTS.length-1&&!clock.inBreak&&drawMickeyFinale(c,w,h,mickeyFinale,wallElapsed);
    stage.dataset.mickeyFinale=String(!!mickeyVisible);
    // Input targets remain above every decorative glow or trail.
    let liveCount=0;if(!clock.inBreak&&!clock.complete)for(const shell of challengeWaves[clock.round]||[]){if(attempted.has(shell.id))continue;const pose=shellPosition(shell,elapsed,w,h);if(pose.visible){liveCount++;drawShell(c,shell,pose,elapsed,w,h,reduced);}}
    stage.dataset.liveShells=String(liveCount);stage.dataset.bursts=String(bursts.length);
    if(pointer&&!clock.inBreak){c.save();c.globalAlpha=.9;drawIcon(c,selected,pointer.x+15,pointer.y+17,10);c.beginPath();c.arc(pointer.x,pointer.y,7,0,Math.PI*2);c.strokeStyle="#fff1cc";c.lineWidth=1;c.stroke();c.restore();}
  }
  function syncLocalScore(){
    if(!validSeed(seed))return;
    const next=createScorer(seed),kept=[];
    for(const e of events){try{next.apply(e);kept.push(e);}catch{}}
    events=kept;scorer=next;syncScoreState();
  }
  function paintStandings(target,players,{final=false}={}){
    const roster=Array.isArray(players)?players:[],pending=matchRankPending(roster,final?ROUND_COUNTS.length-1:clock.round);
    const rows=rankedRows(displayRoster(roster,final?ROUND_COUNTS.length-1:clock.round,final));
    if(pending)rows.sort((a,b)=>Number(!!b.isSelf)-Number(!!a.isSelf)||safeName(a.nickname).localeCompare(safeName(b.nickname)));
    const signature=JSON.stringify([rows,final,demo,previewOnly,pending]);
    if(target.dataset.signature===signature)return;target.dataset.signature=signature;target.replaceChildren();if(!rows.length)return;
    const label=demo?"SIMULATED GUESTS · PRACTICE ONLY":previewOnly?"PRACTICE · CAST NPCS · NO REWARDS":castField.length?"MATCH STANDINGS · CAST NPCS FILL EMPTY SEATS":"MATCH STANDINGS";
    target.append(node("small","fw-match-label",label));
    const self=rows.find(p=>p.isSelf),leader=rows[0];
    if(pending)target.append(node("div","fw-v4-place","VERIFYING SCORES · RANKINGS PENDING"));
    else if(self){const gap=Math.max(0,(Number(leader.score)||0)-(Number(self.score)||0));target.append(node("div","fw-v4-place",gap?"YOU ARE "+ordinal(self.rank)+" · "+fmt(gap)+" POINTS BEHIND":"YOU ARE "+ordinal(self.rank)+" · "+(self.rank===1?"LEADING THE SHOW":"")));}
    const header=node("div","fw-v4-standings-head");header.append(node("span","","PLACE"),node("span","","PLAYER"),node("span","","TOTAL SCORE"));target.append(header);
    for(const p of rows){
      const row=node("div","fw-match-row"+(p.isSelf?" own":"")+(p.isNPC?" npc":"")),name=node("div","fw-v4-standing-name"),strong=node("strong","",safeName(p.nickname)),sub=node("small","fw-v4-standing-state",p.isSelf?"YOU":p.isNPC?"Cast Member · NPC":p.status==="left"?"Left":p.status==="expired"?"Expired":p.status==="finished"?"Finished":!pending&&p.rank===1?"Leading":demo?"Simulated guest":"");
      if(p.isNPC){row.dataset.npc="true";row.setAttribute("aria-label",safeName(p.nickname)+", Cast Member NPC, "+p.role); }
      name.append(strong,sub);
      row.append(node("span","fw-v4-standing-rank",pending?"—":p.rank),makeFireworksPortrait(p,{allowDemo:demo,getActualPortrait}),name,node("b","",fmt(p.score||0)));target.append(row);
    }
  }
  function ordinal(n){return n===1?"1ST":n===2?"2ND":n===3?"3RD":n+"TH";}
  function mergeConfirmed(){
    if(!scorer||matchSubmitted<0)return;
    const cut=(matchSubmitted+1)*ROUND_DURATION;
    // Accepted prefix is immutable, but do not discard local touches from
    // the next wave just because the network replied a moment late.
    events=[...matchConfirmed.map(e=>({...e})),...events.filter(e=>e.t>=cut)];syncLocalScore();
  }
  function applyMatchState(data,requestAt=now()){
    if(!data?.matchId||activeMatch&&data.matchId!==activeMatch.matchId)return false;
    // A V1 server must never accidentally be used with this new ruleset.
    if((!previewOnly&&data.protocolVersion!==7)||data.durationMs!=null&&Number(data.durationMs)!==FIREWORKS_DURATION)return false;
    activeMatch={...activeMatch,...data};if(phase==="starting"&&Array.isArray(data.players))preparePortraits?.(data.players.map(p=>p.look));const anchor=matchClock(data,now(),requestAt);if(anchor)matchAnchor=anchor;
    if(Array.isArray(data.ownEvents)&&Number.isInteger(data.submittedRound)&&data.submittedRound>=matchSubmitted){
      const changed=data.submittedRound>matchSubmitted||JSON.stringify(data.ownEvents)!==JSON.stringify(matchConfirmed);
      matchConfirmed=data.ownEvents.map(e=>({...e}));matchSubmitted=data.submittedRound;if(changed&&phase==="playing")mergeConfirmed();
    }
    return true;
  }
  async function pollMatch(){
    if(!activeMatch||matchPollPending||!matchTransport||phase!=="playing")return;const epoch=matchEpoch,at=now();matchPollPending=true;
    try{const d=await matchTransport.status(activeMatch.matchId);if(epoch!==matchEpoch||!opened||phase!=="playing")return;if(["left","expired"].includes(d.status)){matchFailure=true;matchStatusText="Match membership ended · no ranked reward";return;}if(!applyMatchState(d,at)){matchStatusText="Match connection unavailable · retrying";return;}matchStatusText="";}
    catch{if(epoch===matchEpoch)matchStatusText="Connection interrupted · score verification pending";}
    finally{if(epoch===matchEpoch)matchPollPending=false;}
  }
  function discardUnverifiedWave(round){
    if(matchSubmitted>=round)return;matchClosedRounds.add(round);const min=round*ROUND_DURATION,max=min+ROUND_DURATION;
    events=events.filter(e=>e.t<min||e.t>=max);syncLocalScore();matchStatusText="A delayed round could not be verified";
  }
  async function checkpoint(round){
    if(!activeMatch||!matchTransport||checkpointPending||matchSubmitted>=round||matchClosedRounds.has(round)||now()<checkpointRetryAt)return;
    const epoch=matchEpoch,at=now();checkpointPending=true;checkpointRetryAt=at+300;
    const replay=eventsForCheckpoint(matchConfirmed,events,round);
    try{
      const d=await matchTransport.checkpoint(activeMatch.matchId,activeMatch.token,round,replay);
      if(epoch!==matchEpoch||!opened)return;
      const applied=applyMatchState(d,at);
      if(applied&&["accepted","already_submitted"].includes(d.checkpointStatus)){matchStatusText="";mergeConfirmed();}
      else if(["closed","invalid"].includes(d?.checkpointStatus)){discardUnverifiedWave(round);}
      else matchStatusText="Round score pending · reconnecting";
    }catch{if(epoch===matchEpoch)matchStatusText="Round score pending · reconnecting";}
    finally{if(epoch===matchEpoch)checkpointPending=false;}
  }
  function queueCheckpoint(){
    if(!activeMatch||matchFailure||checkpointPending)return;
    // Retrying at the start of the next wave is allowed by the server's
    // bounded 3s grace; never send an earlier, expired wave as fresh input.
    const latest=Math.min(ROUND_COUNTS.length-2,clock.inBreak?clock.round:clock.round-1);
    if(latest<0||matchSubmitted>=latest)return;
    for(let r=matchSubmitted+1;r<=latest;r++){
      if(matchClosedRounds.has(r))continue;
      const grace=roundWallEnd(r)+breakDurationForRound(r)+3500;
      if(wallElapsed>grace){discardUnverifiedWave(r);continue;}
      checkpoint(r);return;
    }
  }
  function updateBreak(){
    if(!clock.inBreak){intermission.hidden=true;return;}
    if(shownBreak!==clock.round){shownBreak=clock.round;pointer=null;bursts=[];}
    intermission.hidden=false;const levelBreak=clock.breakKind==="level";
    intermission.classList.toggle("fw-v4-wave-break",!levelBreak);
    intermission.classList.toggle("fw-v4-level-break",levelBreak);
    breakTitle.textContent=levelBreak?"Level "+(clock.level+1)+" complete":"Round "+(clock.waveInLevel+1)+" complete";
    const waveScores=scoreState?.roundScores||[];
    const subtotal=levelBreak?waveScores.slice(clock.level*ROUNDS_PER_STAGE,(clock.level+1)*ROUNDS_PER_STAGE).reduce((a,b)=>a+(Number(b)||0),0):Number(waveScores[clock.round])||0;
    breakRoundLabel.textContent=levelBreak?"LEVEL SCORE":"ROUND SCORE";breakRoundScore.textContent=fmt(subtotal);
    breakTotal.textContent="Total: "+fmt(score)+(activeMatch&&matchSubmitted<clock.round?" · verifying":"");
    breakStandings.hidden=!levelBreak;
    waveSelf.hidden=levelBreak||(!demo&&!activeMatch&&!soloCastSelf);
    if(!waveSelf.hidden){
      const real=currentRoster(),rows=rankedRows(displayRoster(real,clock.round)),self=rows.find(p=>p.isSelf),pending=matchRankPending(real,clock.round);
      if(self){
        const sig=JSON.stringify([self,pending,score,rows.length]);
        if(waveSelf.dataset.signature!==sig){
          waveSelf.dataset.signature=sig;
          const who=node("div","fw-v4-wave-self-name");
          who.append(node("strong","",safeName(self.nickname)),node("small","",pending?"Rank verification pending":"Place "+self.rank+" / "+rows.length));
          waveSelf.replaceChildren(makeFireworksPortrait(self,{allowDemo:demo,getActualPortrait}),who,node("b","",fmt(pending?score:self.score||0)));
        }
      }else{waveSelf.hidden=true;waveSelf.dataset.signature="";waveSelf.replaceChildren();}
    }
    breakNext.textContent=levelBreak?("NEXT · "+(SHOW_VISTAS[clock.level+1]?.name||"Level "+(clock.level+2))+" · "+paletteCount(clock.round+1)+" symbols"):"Next wave · same multiplier";
    breakCountdown.textContent=matchStatusText||"Next "+(levelBreak?"level":"round")+" in "+Math.max(1,Math.ceil(clock.breakRemaining/1000))+"…";
    breakBarFill.style.width=100*Math.max(0,clock.breakRemaining/Math.max(1,clock.breakDuration))+"%";
    if(levelBreak)paintStandings(breakStandings,currentRoster());
  }
  function advance(){
    if(phase!=="playing")return;const t=now();if(!Number.isFinite(t))return;
    const dt=Math.max(0,t-last);last=t;
    if(activeMatch){wallElapsed=Math.max(wallElapsed,matchWallTime(matchAnchor,t));if(t>=matchPollAt){matchPollAt=t+1000;pollMatch();}}
    else if(!paused&&!document.hidden)wallElapsed=Math.min(SHOW_WALL_DURATION,wallElapsed+dt);
    const prior=clock;clock=showTimeline(wallElapsed);elapsed=clock.elapsed;
    if(prior.round!==clock.round||clock.inBreak&&!prior.inBreak){bursts=[];pointer=null;}
    queueCheckpoint();
  }
  function tick(){
    if(!opened||phase!=="playing")return;
    if(!paused||activeMatch){advance();draw();if(clock.finished){finish();return;}}
    raf=requestAnimationFrame(tick);
  }
  function pauseClock(){paused=!activeMatch;last=now();}
  function resumeClock(){paused=false;last=now();}
  function stopLoop(){cancelAnimationFrame(raf);raf=0;}
  function gameInputAvailable(){return phase==="playing"&&!paused&&!!scorer&&!clock.inBreak&&!clock.complete&&confirmBox.hidden;}
  function actionTime(){return Math.max(events.at(-1)?.t||0,Math.min(FIREWORKS_DURATION-1,Math.floor(elapsed)));}
  function applyPlayerAction(action){
    let result;try{result=scorer.apply(action);}catch(error){if(action.kind==="finale")hint.textContent="Grand Finale opens when the group launches. One burst per stage.";return false;}
    events.push({...action});syncScoreState();
    const special=isMickeyFinale(action,result,clock.round===ROUND_COUNTS.length-1);
    if(special)mickeyFinale=makeMickeyFinale(wallElapsed,reduced,w<560);
    for(const hit of special?[]:result.hits||[]){
      const shell=challenge[hit.id];if(!shell)continue;
      const pose=shellPosition(shell,action.t,w,h),grade={points:hit.points,quality:hit.quality,label:hit.label};
      let burst=makeBurst(shell,pose.x,pose.y,elapsed,grade,reduced,w<560,Math.min(w,h)/520);
      bursts.push({...burst,wallNow:wallElapsed});
    }
    // Avoid huge transient arrays when several volleys are fired at once.
    if(bursts.length>32)bursts=bursts.slice(-32);
    const hit=result.hits?.at(-1),total=Number(result.points)||0;
    const effect=soundForAction(action,result);if(effect)effects.play(effect);
    if(action.kind==="finale")hint.textContent=(result.hits.every(h=>h.quality==="flawless")?"FLAWLESS GRAND FINALE!":"GRAND FINALE")+" · "+result.hits.length+" shells · +"+fmt(total);
    else hint.textContent=hit?(hit.label+(total?" · +"+fmt(total)+" points":" · multiplier reset")):"Miss";
    updateHud();return true;
  }
  function fire(event){
    if(!gameInputAvailable())return;
    advance();if(!gameInputAvailable())return;
    if(elapsed>=FIREWORKS_DURATION){finish();return;}
    const bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
    const x=(event.clientX-bounds.left)*w/bounds.width,y=(event.clientY-bounds.top)*h/bounds.height;
    const radius=Math.max(36,Math.min(61,w*.095+8))-(Math.min(4,clock.level)*2),available=[];
    for(const shell of challengeWaves[clock.round]||[]){
      if(shell.finale||attempted.has(shell.id))continue;const p=shellPosition(shell,elapsed,w,h);
      if(!p.visible)continue;const distance=Math.hypot(p.x-x,p.y-y);if(distance<=radius)available.push({shell,p,distance});
    }
    if(!available.length)return;
    available.sort((a,b)=>a.distance-b.distance);
    const best=available.find(a=>a.shell.type===selected&&a.distance<=available[0].distance+radius*.28)||available[0];
    applyPlayerAction({kind:"hit",id:best.shell.id,t:actionTime(),type:selected});
  }
  function finaleState(){
    const volley=(challengeWaves[clock.round]||[]).filter(s=>s.finale),first=volley[0];
    if(!first)return {visible:false,flash:false,used:false,ended:false};
    return {visible:!clock.inBreak&&elapsed>=first.launch&&elapsed<=first.expires,flash:!clock.inBreak&&Math.abs(elapsed-first.target)<=FINALE_FLAWLESS,used:volley.some(s=>attempted.has(s.id)),ended:elapsed>first.expires};
  }
  function explodeAll(){
    if(!gameInputAvailable())return;
    advance();if(!gameInputAvailable())return;
    const f=finaleState();if(!f.visible||f.used)return;
    applyPlayerAction({kind:"finale",t:actionTime(),type:0});
  }
  canvas.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();fire(e);});
  canvas.addEventListener("pointermove",e=>{if(e.pointerType==="touch"){pointer=null;return;}const b=canvas.getBoundingClientRect();pointer={x:(e.clientX-b.left)*w/b.width,y:(e.clientY-b.top)*h/b.height};});
  canvas.addEventListener("pointerleave",()=>{pointer=null;});
  async function loadLeaderboard(){
    const r=++boardRevision;boardRows.replaceChildren();playedRows.replaceChildren();boardLabel.textContent="Loading scores…";playedLabel.textContent="Loading games played…";refreshBoard.disabled=true;
    const paint=async(fetch,rows,label,played)=>{
      try{
        const data=previewOnly?practiceLeaderboard(played):await fetch?.();if(r!==boardRevision||!opened)return;
        const entries=Array.isArray(data)?data:data?.entries;
        label.textContent=previewOnly?"This device only · your completed practice shows; NPCs are not ranked.":played?"Completed verified shows · practice and aborted runs excluded":"Best verified Grand Finale shows · maximum "+fmt(FIREWORKS_MAX_SCORE);
        if(!Array.isArray(entries)){label.textContent="Ranking unavailable right now.";return;}
        if(!entries.length){rows.append(node("div","fw-board-empty",played?"Complete a show to record your first game.":"Finish a show to set your personal best."));return;}
        entries.slice(0,10).forEach((entry,index)=>{
          const row=node("div","fw-board-row"),name=previewOnly?String(entry.nickname):safeName(entry.nickname||entry.name);
          row.append(node("span","fw-rank",String(Number.isInteger(entry.rank)&&entry.rank>0?entry.rank:index+1)),node("strong","fw-player",name),node("b","",played?fmt(entry.gamesPlayed)+" played":fmt(entry.score)));rows.append(row);
        });
      }catch{if(r===boardRevision&&opened)label.textContent="Could not load scores. Try again.";}
    };
    await Promise.all([paint(getLeaderboard,boardRows,boardLabel,false),paint(getGamesPlayedLeaderboard,playedRows,playedLabel,true)]);
    if(r===boardRevision)refreshBoard.disabled=false;
  }
  function showMenu(){
    if(!opened)return;stopLoop();disposeVista();clearMatch();scorer=null;scoreState=null;challenge=null;challengeWaves=[];events=[];attempted.clear();bursts=[];mickeyFinale=null;demoBots=[];demo=false;phase="menu";layer.classList.remove("fw-v7-playing");menu.hidden=false;stage.hidden=true;result.hidden=true;confirmBox.hidden=true;pauseBox.hidden=true;intermission.hidden=true;cancelQueue.hidden=true;replayCancel.hidden=true;soloButton.hidden=!matchTransport;soloButton.disabled=false;
    preloadNightScenery().catch(()=>{});menuStatus.textContent="";startButton.disabled=false;startButton.textContent=primaryPlayLabel;walkTip.textContent="Loading rooftop…";previewMode.hidden=!previewOnly||!!matchTransport||!practiceRivals;doorAction.hidden=true;details.hidden=true;layer.classList.add("fw-lobby-open");renderProgress();requestAnimationFrame(drawLobby);
  }
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function clearMatch(){clearTimeout(resultsPollTimer);resultsPollTimer=0;activeMatch=null;castField=[];soloCastSelf=null;matchAnchor=null;matchConfirmed=[];matchSubmitted=-1;matchEpoch++;matchPollPending=false;checkpointPending=false;checkpointRetryAt=0;matchStatusText="";matchFailure=false;matchClosedRounds.clear();}
  async function cancelMatchQueue(){
    queueGeneration++;const m=activeMatch;clearMatch();cancelQueue.hidden=true;replayCancel.hidden=true;startButton.disabled=false;startButton.textContent=primaryPlayLabel;soloButton.disabled=false;againButton.disabled=false;const message="Left the multiplayer queue. No show reward or key was earned.";phase=queueReturnPhase;menuStatus.textContent=message;replayStatus.textContent=phase==="results"?message:"";lobbyCount.textContent=String(lobbyPlayers);lobbyCountLabel.textContent=lobbyPlayers===1?"player on rooftop":"players on rooftop";
    if(m?.matchId)try{await matchTransport.leave(m.matchId,m.token);}catch{}
  }
  async function waitForMatch(initial,gen,fromResult=false){
    let d=initial;const stateText=msg=>{menuStatus.textContent=msg;if(fromResult)replayStatus.textContent=msg;};
    while(opened&&gen===queueGeneration){
      if(d?.matchId&&!applyMatchState(d)){clearMatch();return {status:"invalid"};}
      if(d?.status==="solo_fallback"){clearMatch();stateText("No other guests joined. The Cast Members are joining your show…");return null;}
      if(["playing","break","finished"].includes(d?.status)&&d.token&&validSeed(d.seed))return d;
      if(!["waiting","scheduled"].includes(d?.status)||!d.matchId){clearMatch();return {status:d?.status||"invalid",remainingSeconds:d?.remainingSeconds};}
      const n=Array.isArray(d.players)?d.players.filter(p=>p.status!=="left").length:1;
      const left=d.status==="scheduled"?Math.max(0,Math.ceil((Date.parse(d.startsAt)-Date.parse(d.serverNow))/1000)):Math.max(0,Math.ceil((Date.parse(d.joinDeadline)-Date.parse(d.serverNow))/1000));
      stateText(d.status==="scheduled"?"Match starts in "+(Number.isFinite(left)?left:5)+"s · "+n+" guests; cast fills empty seats":"Waiting for players · "+n+" / 8 · cast fills empty seats in "+(Number.isFinite(left)?left:20)+"s");
      lobbyCount.textContent=String(n);lobbyCountLabel.textContent="players queued";cancelQueue.hidden=fromResult;replayCancel.hidden=!fromResult;
      await delay(650);if(!opened||gen!==queueGeneration)break;
      const at=now();d=await matchTransport.status(d.matchId);if(d?.matchId)applyMatchState(d,at);
    }
    if(d?.matchId)try{await matchTransport.leave(d.matchId,d.token);}catch{}return {status:"cancelled"};
  }
  async function begin(fromResult=false,forceSolo=false){
    if(!opened||phase!==(fromResult?"results":"menu")||(fromResult&&againButton.disabled))return;
    const priorPhase=phase,r=revision,gen=++queueGeneration;queueReturnPhase=priorPhase;lobbyWalker?.stop();phase="starting";startButton.disabled=true;soloButton.disabled=true;startButton.textContent="PREPARING…";againButton.disabled=true;menuStatus.textContent="";replayStatus.textContent="";clearMatch();
    try{
      practice=previewOnly||!startRun;let data=null;demo=false;practicePlayedWithRivals=false;
      if(matchTransport&&!forceSolo&&(isRanked()||previewOnly)){
        const at=now();const id=globalThis.crypto?.randomUUID?.()||"00000000-0000-4000-8000-"+String(Math.floor(Math.random()*1e12)).padStart(12,"0");
        const first=await matchTransport.join(id);if(first?.matchId)applyMatchState(first,at);
        if(!opened||gen!==queueGeneration){if(first?.matchId)try{await matchTransport.leave(first.matchId,first.token);}catch{}return;}
        if(first?.status==="unavailable"||first?.status==="disabled"){clearMatch();data=null;}else data=await waitForMatch(first,gen,fromResult);
      }
      if(!opened||gen!==queueGeneration||r!==revision)return;
      if(!data){data=startRun?await startRun():{status:"started",seed:guestSeed(),token:null};if(previewOnly&&matchTransport)demo=false;}
      if(data?.status==="active_multiplayer"&&data.match&&matchTransport)data=await waitForMatch(data.match,gen,fromResult);
      if(r!==revision||!opened||gen!==queueGeneration){if(activeMatch?.matchId)try{await matchTransport.leave(activeMatch.matchId,activeMatch.token);}catch{}else if(data?.token&&abortRun)try{await abortRun(data.token);}catch{}return;}
      const joined=!!activeMatch&&["playing","break","finished"].includes(data?.status)&&(!data.durationMs||Number(data.durationMs)===FIREWORKS_DURATION);
      if((!joined&&!["started","active"].includes(data?.status))||!validSeed(data.seed)){
        phase=priorPhase;const message=data?.status==="busy"||data?.status==="active_solo"?"Another show is already running. Finish or close it first.":data?.status==="cooldown"?"The next show starts soon. Try again in "+Math.max(1,Number(data.remainingSeconds)||15)+" seconds.":data?.status==="cancelled"?"Multiplayer queue cancelled.":data?.status==="active_other_version"||data?.status==="active_legacy"?"An older show may be running, or the park was updated. Finish it in your original tab, then refresh the park.":"Could not start a show. Refresh the park or try again; existing shows can still finish.";if(fromResult){replayStatus.textContent=message;if(data?.status==="cooldown")cooldown(Math.max(1,Number(data.remainingSeconds)||15));}else menuStatus.textContent=message;refreshProgress();return;
      }
      token=data.token??null;seed=data.seed;scorer=createScorer(seed);challenge=scorer.challenge||makeChallenge(seed);
      challengeWaves=Array.from({length:ROUND_COUNTS.length},(_,i)=>challenge.filter(sh=>sh.round===i));
      events=joined?matchConfirmed.map(e=>({...e})):[];attempted=new Set();elapsed=0;wallElapsed=joined?matchWallTime(matchAnchor,now()):0;clock=showTimeline(wallElapsed);elapsed=clock.elapsed;
      score=0;hits=0;flawless=0;bursts=[];mickeyFinale=null;pointer=null;stageIndex=-1;waveIndex=-1;lastPalette=-1;lastRankSignature="";shownBreak=-1;roundStartScores=[0];completedLocal=false;resultValue=null;matchClosedRounds.clear();syncLocalScore();
      demoName=previewOnly?"ParkGuest":safeName(typeof avatarAppearance==="function"?avatarAppearance()?.name:avatarAppearance?.name);
      demoBots=makeBots();
      // Only build the field once the queue locks and the server returns a
      // valid show seed. Never insert cast members into its player payload.
      if(!demo&&(!previewOnly||joined||practiceRivals)){
        if(joined){castField=makeCastField(seed,(activeMatch.players||[]).length);}
        else {const look=typeof avatarAppearance==="function"?avatarAppearance():avatarAppearance;soloCastSelf={id:"solo-self",nickname:safeName(look?.name),look,isSelf:true};castField=makeCastField(seed,1);}
      }
      clearInterval(cooldownTimer);cooldownTimer=0;disposeLobby();layer.classList.remove("fw-lobby-open");layer.classList.add("fw-v7-playing");menu.hidden=true;result.hidden=true;stage.hidden=false;phase="playing";reduced=typeof reducedMotion==="function"?!!reducedMotion():reduced;intermission.hidden=true;cancelQueue.hidden=true;matchResults.hidden=true;matchPollAt=0;
      select(0);layer.dataset.mode=demo?"demo":joined?"match":soloCastSelf?"cast-solo":"solo";brand.querySelector(".fw-kicker").textContent=previewOnly?(demo?"PRIVATE PLAYTEST · SIMULATED MATCH":"PRIVATE PLAYTEST · NO LIVE REWARDS"):"VIRTUAL KINGDOM · CASTLE GAMES";layer.focus({preventScroll:true});resize();createVista();last=now();paused=false;updateHud();updateBreak();draw();
      if(document.hidden&&!activeMatch){pauseClock();pauseBox.hidden=false;}raf=requestAnimationFrame(tick);
    }catch(error){if(opened&&r===revision&&gen===queueGeneration){phase=priorPhase;const msg=previewOnly&&!matchTransport?"Could not start practice. Please retry.":"Could not start multiplayer. Try Solo with Cast or retry.";if(fromResult)replayStatus.textContent=msg;else menuStatus.textContent=msg;if(activeMatch?.matchId)try{await matchTransport?.leave(activeMatch.matchId,activeMatch.token);}catch{}clearMatch();}}
    finally{if(opened&&r===revision&&gen===queueGeneration){startButton.disabled=false;soloButton.disabled=false;startButton.textContent=primaryPlayLabel;againButton.disabled=false;cancelQueue.hidden=true;replayCancel.hidden=true;}}
  }
  function refreshFinalStandings(){
    clearTimeout(resultsPollTimer);resultsPollTimer=0;
    if(!activeMatch||!opened||phase!=="results"||!matchTransport)return;
    if((activeMatch.players||[]).every(p=>p.status!=="joined"))return;
    const epoch=matchEpoch,id=activeMatch.matchId;
    resultsPollTimer=setTimeout(async()=>{
      if(epoch!==matchEpoch||!opened||phase!=="results")return;
      try{const d=await matchTransport.status(id);if(epoch!==matchEpoch||!opened||phase!=="results")return;if(applyMatchState(d)){paintStandings(matchResults,d.players,{final:true});matchResults.hidden=false;}}catch{}
      if(epoch===matchEpoch&&opened&&phase==="results")refreshFinalStandings();
    },1500);
  }
  function resultSummary(data){
    const local=resultValue,validScore=Number.isFinite(data?.score)?data.score:local.score;
    const tier=["gold","silver","bronze","complete"].includes(data?.tier)?data.tier:local.tier;resultHeading.textContent=tier==="gold"?"Golden performance!":tier==="silver"?"Silver spectacular!":tier==="bronze"?"Bronze brilliance!":"Show complete!";
    resultMedal.className="fw-medal "+tier;resultScore.textContent=fmt(validScore);
    resultStats.replaceChildren();
    for(const [label,v] of [["Successful hits",local.hits+" / "+FIREWORKS_COUNT],["Flawless",local.flawless],["Best streak",local.maxStreak],["Tier",titleCase(tier)]] ){
      const card=node("div","");card.append(node("strong","",v),node("small","",label));resultStats.append(card);
    }
  }
  function finish(){
    if(phase!=="playing"||completedLocal)return;
    completedLocal=true;elapsed=FIREWORKS_DURATION;stopLoop();disposeVista();phase="results";layer.classList.remove("fw-v7-playing");confirmBox.hidden=true;pauseBox.hidden=true;intermission.hidden=true;stage.hidden=true;result.hidden=false;if(activeMatch){events=eventsForCheckpoint(matchConfirmed,events,ROUND_COUNTS.length-1);syncLocalScore();}
    resultValue=replayScore(seed,events);if(previewOnly&&!activeMatch)recordPractice(resultValue);resultSummary(resultValue);if(demo||previewOnly&&soloCastSelf){matchResults.hidden=false;paintStandings(matchResults,currentRoster(true),{final:true});}resultPin.hidden=true;resultProgress.hidden=true;retryButton.hidden=true;againButton.hidden=true;lobbyButton.hidden=true;replayStatus.textContent="";
    resultReward.textContent=matchFailure?"Match membership ended · no ranked reward":practice&&!activeMatch?(soloCastSelf?"Practice with park cast · no ranked reward":"Practice show · no ranked reward"):"Verifying your performance…";
    if(previewOnly&&!activeMatch){resultProgress.hidden=false;resultProgress.replaceChildren(node("strong","",resultValue.score>=HAT_SCORE?"Hat target reached!":"Champion Hat target: "+fmt(HAT_SCORE)+"+"),node("small","",(practiceStats.self?.hatShows||0)+" / "+HAT_SHOWS+" qualifying practice shows · no live prize"));}if(matchFailure||practice&&!activeMatch){againButton.hidden=false;lobbyButton.hidden=false;cooldown(0);return;}
    submit();
  }
  async function submit(){
    if(!opened||phase!=="results"||!completedLocal||submitting||(practice&&!activeMatch))return;
    const r=revision;submitting=true;retryButton.hidden=true;resultReward.textContent=previewOnly?"Verifying your local test score…":"Verifying your performance…";
    try{
      const data=activeMatch?await matchTransport.finish(activeMatch.matchId,activeMatch.token,events.map(e=>({...e}))):await completeRun?.({token,events:events.map(e=>({...e}))});
      if(!opened||r!==revision)return;
      if(!["completed","already_completed"].includes(data?.status)){
        resultReward.textContent=data?.status==="expired"?"This show has expired. No prize was issued.":data?.status==="too_early"?"Please wait "+Math.max(1,Number(data.remainingSeconds)||1)+" seconds before verifying your reward.":"The result could not be verified. You can try again.";
        retryButton.hidden=data?.status==="expired";againButton.hidden=data?.status!=="expired";lobbyButton.hidden=data?.status!=="expired";if(data?.status==="expired"){token=null;cooldown(0);refreshProgress();}return;
      }
      resultSummary(data);if(activeMatch){if(data.match)applyMatchState(data.match);matchResults.hidden=false;paintStandings(matchResults,data.standings||data.match?.players||activeMatch.players||[],{final:true});refreshFinalStandings();}else if(soloCastSelf){matchResults.hidden=false;paintStandings(matchResults,[{...soloCastSelf,score:data.score,status:"finished"}],{final:true});}const earnedCoins=data.coinsAwarded??data.reward??0;resultReward.textContent=earnedCoins===0?"0 Park Coins earned · Reach Bronze to earn coins.":fmt(earnedCoins)+" Park Coins earned";
      const earned=[...((data.firstPin??data.firstPinAwarded)?["Castle Fireworks pin"]:[]),...(data.newPins||[]).map(id=>FIREWORK_REWARDS.find(x=>x.id===id)?.label).filter(Boolean),...(data.magicPinAwarded?["Fireworks Magic · Equip in Lanyard"]:[]),...(data.championHatAwarded?["Fireworks Champion Hat · Equip in Character Wardrobe"]:[])];
      if(previewOnly){resultReward.textContent="Local test match · no ranked reward, pin or credits";resultPin.hidden=true;}else if(earned.length){resultPin.hidden=false;resultPin.textContent="✦ New: "+earned.join(" · ");}
      if(data.progress){
        progressRevision++;setProgress(data.progress);resultProgress.hidden=false;resultProgress.replaceChildren();
        const best=node("strong","",data.newBest?"NEW PERSONAL BEST!":"Personal best: "+fmt(progress.best));
        const key=node("span","",data.keyAwarded?"🗝 Castle Key added to Pinbook · Items!":!isRanked()?"Ranked shows only · No key in practice.":progress.keyEarnedToday?"Today’s Castle Key already earned · Next at midnight UK time.":"Next key: "+fmt(Math.max(0,KEY_SCORE-data.score))+" more points in one ranked show");
        resultProgress.append(best,key,node("small","",progress.keys+" key"+(progress.keys===1?"":"s")+" available · "+Math.min(progress.goldShows,10)+"/10 gold shows"));
        if(isRanked())resultProgress.append(node("small","fw-streak-result",progress.championHatOwned?"Fireworks Champion Hat · Unlocked":(progress.hatQualifyingShows||0)+" / "+HAT_SHOWS+" qualifying ranked shows"));
      }
      token=null;againButton.hidden=false;lobbyButton.hidden=false;cooldown(isRanked()?15:0);
    }catch{if(opened&&r===revision){resultReward.textContent=previewOnly?"Unable to verify the local test result. Try again.":"Unable to verify the result. Try again to claim your earned reward.";retryButton.hidden=false;againButton.hidden=true;lobbyButton.hidden=true;}}
    finally{if(r===revision)submitting=false;}
  }
  function requestClose(){
    if(phase==="playing"&&!completedLocal){pauseClock();confirmCard.querySelector("p").textContent=activeMatch?"The match clock keeps running while you decide. Leaving before the finale earns no reward.":"Ending before the finale means this show earns no reward.";confirmBox.hidden=false;pauseBox.hidden=true;return;}
    close();
  }
  function open(options={}){
    if(opened)return false;opened=true;revision++;previousFocus=document.activeElement;
    if(Object.hasOwn(options,"reducedMotion"))reduced=!!options.reducedMotion;
    layer.hidden=false;onOpen();effects.prepare();layer.focus({preventScroll:true});progress=null;chestMessage.textContent="";showMenu();refreshProgress();return true;
  }
  function close(){
    if(!opened)return;
    effects.stop();
    const old=token,oldMatch=activeMatch,shouldAbort=!!old&&!completedLocal,shouldLeave=!!oldMatch&&(!completedLocal||phase==="starting");queueGeneration++;clearMatch();disposeVista();intermission.hidden=true;
    opened=false;revision++;boardRevision++;progressRevision++;clearInterval(cooldownTimer);cooldownTimer=0;stopLoop();disposeLobby();lobbyPosition=null;layer.classList.remove("fw-lobby-open","fw-v7-playing");phase="closed";layer.hidden=true;token=null;challenge=null;challengeWaves=[];scorer=null;scoreState=null;demoBots=[];demo=false;events=[];attempted.clear();bursts=[];mickeyFinale=null;pointer=null;paused=false;completedLocal=false;submitting=false;
    if(oldMatch?.matchId&&shouldLeave)Promise.resolve().then(()=>matchTransport?.leave(oldMatch.matchId,oldMatch.token)).catch(()=>{});else if(!oldMatch&&shouldAbort&&abortRun)Promise.resolve().then(()=>abortRun(old)).catch(()=>{});
    onClose();if(previousFocus?.isConnected)previousFocus.focus?.({preventScroll:true});previousFocus=null;
  }
  function visibility(){
    if(document.hidden)effects.stop();
    if(!opened||phase!=="playing")return;
    if(document.hidden&&!activeMatch){pauseClock();if(confirmBox.hidden)pauseBox.hidden=false;}else if(!document.hidden&&activeMatch){advance();updateBreak();}
  }
  function keydown(e){
    if(!opened||e.target?.closest?.(".vk-social,.vkcp-public"))return;
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(phase==="menu"&&!details.hidden)hideDetails();else requestClose();return;}
    if(phase!=="playing"||paused||!confirmBox.hidden||clock.inBreak)return;
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();e.stopPropagation();select(selected+(e.key==="ArrowLeft"?-1:1));}
    else if(/^[1-7]$/.test(e.key)){e.preventDefault();e.stopPropagation();const id=Number(e.key)-1;if(id<(clock.unlocked??paletteCount(clock.round)))select(id);}
    else if(e.code==="Space"||e.key===" "){e.preventDefault();e.stopPropagation();if(!e.repeat)explodeAll();}
  }
  document.addEventListener("visibilitychange",visibility);
  document.addEventListener("keydown",keydown,true);
  for(const type of ["pointerdown","pointerup","click","touchstart","touchmove","wheel"]){layer.addEventListener(type,e=>e.stopPropagation(),{passive:true});}
  if(globalThis.ResizeObserver){observer=new ResizeObserver(()=>{if(phase==="playing"){resize();draw();}else if(phase==="menu")drawLobby();});observer.observe(layer);observer.observe(canvasWrap);}
  function destroy(){close();effects.dispose();observer?.disconnect();document.removeEventListener("visibilitychange",visibility);document.removeEventListener("keydown",keydown,true);layer.remove();}
  return {open,close,destroy,isOpen:()=>opened,setReducedMotion(value){reduced=!!value;},getPhase:()=>phase,
    isSocialLobby:()=>opened&&phase==="menu"&&!!lobbyWalker&&details.hidden,
    getSocialHost:()=>layer,
    focusLobby:()=>lobbyCanvas.focus({preventScroll:true}),
    getLobbySocialFrame:()=>opened&&phase==="menu"&&lobbyWalker&&lobbyScene?{scene:lobbyScene.scene,moveArrival:lobbyWalker.moveArrival,blocksArrival:lobbyWalker.blocksArrival,position:{x:lobbyWalker.actor.position.x,y:lobbyWalker.actor.position.y,z:lobbyWalker.actor.position.z},yaw:lobbyWalker.actor.rotation.y}:null,
    setLobbyPlayers(count){
      const n=Math.max(1,Math.min(25,Number(count)||1)),changed=n!==lobbyPlayers,hadPeers=lobbyPlayers>1;
      if(changed){lobbyPlayers=n;if(phase==="menu"){lobbyCount.textContent=String(n);lobbyCountLabel.textContent=n===1?"player on rooftop":"players on rooftop";}}
      if(lobbyWalker&&(n>1||hadPeers||changed))lobbyWalker.renderPeers?.(changed);
    }
  };
}

export const createCastleFireworks=createCastleFireworksV4;
