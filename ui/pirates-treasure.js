import {createTreasureRevealSounds} from "../audio/treasure-reveal-sfx.js?v=1";
const rom=["","I","II","III","IV","V"];
function bounded(promise,ms=20000){let timer;return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("request_timeout")),ms);})]).finally(()=>clearTimeout(timer));}
export function describePiratesReward(opening,pinLabel=id=>id,wearLabel=id=>id){
 if(!opening)return "";
 const bits=[];if(opening.coins>0)bits.push(opening.coins+" Park Coins");
 if(opening.pinId)bits.push(pinLabel(opening.pinId)||"A collectible pin");
 if(opening.wearId)bits.push(wearLabel(opening.wearId)||"Exclusive wearable");
 return bits.join(" + ")||"Treasure collected";
}
export function nextPiratesTime(nextAt){
 if(!nextAt)return "Resets daily at midnight (UK)";
 const d=new Date(nextAt);if(!Number.isFinite(+d))return "Resets daily at midnight (UK)";
 return "Daily reset: "+new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(d)+" UK";
}
// UI owns presentation only. No optimistic debit, random draw or grant.
export function createPiratesTreasureUI({host,onRead,onOpen,onAnimate,onLock=()=>{},onUnlock=()=>{},pinLabel,wearLabel,rewardArtwork=()=>null,soundVolume=()=>1,sounds=null}){
 const panel=document.createElement("section");panel.className="pirates-treasure-dialog hidden";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-labelledby","pirates-dialog-title");panel.tabIndex=-1;
 panel.innerHTML='<div class="pirates-treasure-card"><small>THE PIRATES TREASURE ROOM</small><h2 id="pirates-dialog-title">Choose your treasure</h2><p class="pirates-treasure-copy" role="status" aria-live="polite"></p><div class="pirates-reward-visual" hidden></div><div class="pirates-odds"><span><b>80%</b> · 100 coins</span><span><b>18%</b> · 250 coins + an unowned pin (if available)</span><span><b>2%</b> · Pirate Treasure Hat <small>(rare instead if already owned)</small></span></div><p class="pirates-treasure-balance"></p><button type="button" class="pirates-primary">Use one key</button><button type="button" class="pirates-secondary">Cancel</button></div><div class="pirates-reveal-item" hidden aria-live="polite"></div>';
 host.append(panel);const title=panel.querySelector("h2"),copy=panel.querySelector(".pirates-treasure-copy"),bal=panel.querySelector(".pirates-treasure-balance"),primary=panel.querySelector(".pirates-primary"),secondary=panel.querySelector(".pirates-secondary"),visual=panel.querySelector(".pirates-reward-visual"),floating=panel.querySelector(".pirates-reveal-item"),odds=panel.querySelector(".pirates-odds");
 const audio=sounds||createTreasureRevealSounds({volume:soundVolume});
 const hud=document.createElement("aside");hud.className="pirates-treasure-hud hidden";hud.setAttribute("aria-live","polite");host.append(hud);
 let progress=null,inside=false,selected=null,busy=false,visible=false,serial=0,mode="offer",lastFetch=0,pendingRead=null,unavailable=false,animatePhase=null,revealReward=null,readEpoch=0,attemptDay=null,shownReceipt=null,shownReceiptDay=null;
 const sourceNames={"fireworks":"Fireworks","safari":"Photo Safari","snow-white":"Snow White","small-world":"Small World"};
 const dailyStatus=()=>progress?.earnedToday?("Daily keys "+progress.dailyEarnedCount+"/4 · "+Object.entries(sourceNames).map(([k,name])=>(progress.earnedToday[k]?"✓ ":"○ ")+name).join("  •  ")):"";
 const opened=()=>progress?.openings??(progress?.opening?[progress.opening]:[]);
 const used=()=>progress?.dailyOpeningsUsed??opened().length;
 const limit=()=>progress?.dailyOpenLimit??1;
 const left=()=>progress?.dailyOpeningsRemaining??Math.max(0,limit()-used());
 const available=()=>progress?.availableOpenings??(progress?.available?1:0);
 const receipt=()=>shownReceipt??opened().find(r=>r.chestNumber===selected);
 const label=()=>progress?progress.keys+" treasure key"+(progress.keys===1?"":"s")+" · "+used()+"/"+limit()+" opened today · "+available()+" available":"Checking treasure keys…";
 function syncHud(){hud.classList.toggle("hidden",!inside);hud.textContent=unavailable?"Treasure service unavailable · tap a chest to retry":label();}
 function show(){visible=true;panel.classList.remove("hidden");host.classList.add("pirates-dialog-open");onLock();secondary.focus({preventScroll:true});}
 function hide(){if(busy)return;audio.stop?.();floating.hidden=true;floating.replaceChildren();visible=false;panel.classList.remove("pirates-revealing");panel.classList.add("hidden");host.classList.remove("pirates-dialog-open");onUnlock();}
 function statusText(){return progress?[label(),dailyStatus(),nextPiratesTime(progress.nextAt)].filter(Boolean).join("\n"):"Key balance currently unavailable.";}
 function render(){
   syncHud();if(!visible)return;panel.classList.toggle("pirates-revealing",busy&&mode==="animate");
   panel.setAttribute("aria-busy",String(busy));floating.hidden=true;floating.replaceChildren();
   visual.hidden=true;visual.replaceChildren();odds.hidden=false;title.textContent=selected?"Treasure Chest "+rom[selected]:"Pirates Treasure Room";
   bal.textContent=statusText();secondary.disabled=busy;primary.disabled=busy;
   secondary.textContent=busy?"Please wait…":"Close";primary.hidden=false;
   if(busy){
     title.textContent=mode==="animate"?({suspense:"The lock releases…",opening:"Golden light rises…",item:"Treasure revealed!"}[animatePhase]||"Opening chest…"):"Opening chest…";
     copy.textContent=mode==="animate"?(animatePhase==="item"?"Your reward is secured.":"Watch your chosen chest…"):"Checking your key and opening allowance. Do not close this window.";
     if(mode==="animate"&&animatePhase==="item"&&revealReward){
       floating.className="pirates-reveal-item "+revealReward.kind;
       const art=rewardArtwork(revealReward);
       if(art instanceof Node)floating.append(art);else{const coin=document.createElement("span");coin.className="pirates-reveal-coin";coin.setAttribute("aria-hidden","true");coin.textContent="✦";floating.append(coin);}
       const text=document.createElement("strong");text.textContent=describePiratesReward(revealReward,pinLabel,wearLabel);floating.append(text);floating.hidden=false;
     }
     primary.hidden=true;return;}
   if(mode==="error"){copy.textContent="Connection interrupted. No reward is calculated here. Retry safely: a completed opening restores the same result without consuming a second key.";primary.textContent="Retry safely";return;}
   const saved=receipt();
   if(saved){odds.hidden=true;title.textContent=(shownReceiptDay&&shownReceiptDay!==progress?.day?"Previous treasure":"Today's treasure")+" · Chest "+rom[saved.chestNumber];copy.textContent=describePiratesReward(saved,pinLabel,wearLabel)+". Your treasure is saved to your account."+(available()>0?" Close this panel and choose a different chest to use your remaining opening.":"");
     const rarity=document.createElement("strong");rarity.className="pirates-reward-rarity "+saved.kind;rarity.textContent=({normal:"NORMAL",rare:"RARE",ultra:"ULTRA RARE"})[saved.kind]||"TREASURE";
     visual.append(rarity);const art=rewardArtwork(saved);if(art instanceof Node)visual.append(art);visual.hidden=false;primary.hidden=true;return;}
   if(!progress){copy.textContent=unavailable?"Treasure service is temporarily unavailable. Please try again.":"Checking your account…";primary.textContent="Retry";primary.disabled=!!pendingRead;return;}
   if(mode==="day_changed"){copy.textContent="A new UK day has begun. Select a chest again to open it today. Your keys are safe.";primary.hidden=true;return;}
   if(!progress.available){copy.textContent=left()===0?"You have used all "+limit()+" chest openings today. Come back after the UK daily reset.":"Earn another daily key from Fireworks, Photo Safari, Snow White or Small World to use your remaining opening"+(left()===1?"":"s")+". All five chests use the same odds.";primary.hidden=true;return;}
   copy.textContent="Use one treasure key to open chest "+rom[selected]+". You can open up to "+limit()+" different chests per UK calendar day, one key each. Extra keys are saved for future visits. All five chests share identical odds.";primary.textContent="Use 1 key · Chest "+rom[selected];secondary.textContent="Cancel";
 }
 async function refresh(){
   if(pendingRead)return pendingRead;
   const at=serial,epoch=readEpoch;lastFetch=Date.now();
   const work=bounded(Promise.resolve().then(onRead)).then(value=>{if(inside&&at===serial&&epoch===readEpoch){progress=value;unavailable=!value;}}).catch(()=>{if(inside&&at===serial&&epoch===readEpoch)unavailable=true;}).finally(()=>{if(pendingRead===work)pendingRead=null;if(inside&&at===serial&&epoch===readEpoch)render();});
   pendingRead=work;return work;
 }
 async function confirm(){
   if(busy||!inside||!selected)return;
   if(!progress&&mode!=="error"){await refresh();return;}
   if(mode!=="error"&&(!progress?.available||receipt()))return;
   if(mode!=="error")attemptDay=progress.day??null;
   audio.unlock?.();readEpoch++;busy=true;mode="pending";animatePhase=null;revealReward=null;render();panel.focus({preventScroll:true});const at=serial,chest=selected;
   try{
     const r=await bounded(Promise.resolve().then(()=>onOpen(chest,attemptDay)));if(at!==serial||!inside)return;
     if(!r?.progress||!["opened","already_opened","no_key","daily_limit","day_changed"].includes(r.status))throw Error("unavailable");
     progress=r.progress;unavailable=false;
     if((r.status==="opened"||r.status==="already_opened")&&r.reward){
       selected=r.reward.chestNumber;shownReceipt=r.reward;shownReceiptDay=r.receiptDay??r.progress.day??null;mode="animate";animatePhase="suspense";revealReward=r.reward;render();
       // The RPC result is authoritative and has already been applied. Closing
       // or a failed animation cannot alter reward ownership.
       let lastPhase=null;
       const phase=next=>{if(at!==serial||!inside||!busy||mode!=="animate"||!["suspense","opening","item"].includes(next)||lastPhase===next)return;lastPhase=next;animatePhase=next;audio.play?.(next,r.reward.kind);render();};
       try{await onAnimate(r.reward,phase);}catch{}
       if(at!==serial||!inside)return;
     }
     busy=false;mode=r.status==="day_changed"?"day_changed":"offer";attemptDay=null;animatePhase=null;revealReward=null;render();secondary.focus({preventScroll:true});
   }catch{if(at===serial&&inside){busy=false;mode="error";unavailable=true;animatePhase=null;revealReward=null;render();secondary.focus({preventScroll:true});}}
 }
 primary.addEventListener("click",confirm);secondary.addEventListener("click",hide);
 panel.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();hide();}if(e.key==="Tab"){if(busy){e.preventDefault();e.stopPropagation();return;}const focusable=[primary,secondary].filter(b=>!b.hidden&&!b.disabled);if(focusable.length){e.preventDefault();focusable[(focusable.indexOf(document.activeElement)+(e.shiftKey?-1:1)+focusable.length)%focusable.length].focus();}}});
 return {
  enter(){inside=true;serial++;readEpoch++;progress=null;unavailable=false;mode="offer";busy=false;visible=false;pendingRead=null;animatePhase=null;revealReward=null;attemptDay=null;shownReceipt=null;shownReceiptDay=null;syncHud();refresh();},
  exit(){if(busy)return false;inside=false;serial++;readEpoch++;audio.stop?.();hide();hud.classList.add("hidden");progress=null;return true;},
  select(chest){if(!inside||busy||!Number.isInteger(chest)||chest<1||chest>5)return false;selected=chest;mode="offer";attemptDay=null;shownReceipt=null;shownReceiptDay=null;show();render();if(!progress||Date.now()-lastFetch>30000)refresh();return true;},
  tick(){if(inside&&!busy&&Date.now()-lastFetch>60000)refresh();},
  get isOpen(){return visible;},get isBusy(){return busy;},get progress(){return progress;},get selected(){return selected;}
 };
}
