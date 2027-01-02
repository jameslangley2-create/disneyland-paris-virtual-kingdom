// Native game overlay; only verified RPC rows become visible, never local score.
const periods=[["daily","Today"],["weekly","This week"],["all-time","All-time"]];
const fmt=new Intl.NumberFormat("en-GB");
const date=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",timeZone:"Europe/London"});
const medalNames={gold:"Gold",silver:"Silver",bronze:"Bronze",complete:"Finish"};
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function addStyle(){const href=new URL("./safari-leaderboard.css?v=build0074",import.meta.url).href;if(document.querySelector('link[data-safari-leaderboard]'))return;const l=document.createElement("link");l.rel="stylesheet";l.href=href;l.dataset.safariLeaderboard="1";document.head.append(l);}
export function installSafariLeaderboard(host,{load,signal}={}){
 if(typeof load!=="function")return null;
 addStyle();
 const ui=host.querySelector(".skipper-ui"),menu=host.querySelector(".skipper-menu"),end=host.querySelector(".end-panel");
 const panel=element("section","safari-scoreboard");panel.hidden=true;panel.setAttribute("role","dialog");panel.setAttribute("aria-labelledby","safari-score-title");
 panel.innerHTML='<header class="safari-score-header"><span class="safari-score-kicker">JUNGLE CRUISE · PHOTO SAFARI</span><h2 id="safari-score-title">High scores</h2><p>Best verified expedition per explorer</p></header><div class="safari-score-tabs" role="group" aria-label="Score period"></div><p class="safari-score-window"></p><div class="safari-score-personal" aria-live="polite"></div><div class="safari-score-list" aria-live="polite"></div><footer class="safari-score-footer"><button type="button" data-safari-scores-close>Back</button></footer>';
 ui.append(panel);
 const tabs=panel.querySelector(".safari-score-tabs"),windowNote=panel.querySelector(".safari-score-window"),personal=panel.querySelector(".safari-score-personal"),list=panel.querySelector(".safari-score-list"),closeButton=panel.querySelector("[data-safari-scores-close]");
 const triggerButtons=[];
 let from=null,trigger=null,current="daily",generation=0;
 function listen(node,name,fn){node.addEventListener(name,fn,signal?{signal}:undefined);}
 function openRow(r,cls=""){
  const line=element("div","safari-score-row"+(r.isSelf?" is-self":"")+(cls?" "+cls:""));
  line.append(element("span","safari-score-rank",fmt.format(r.rank)));
  const player=element("span","safari-score-player");player.append(element("strong","",r.nickname));if(r.isSelf)player.append(element("small","","You"));line.append(player);
  const pts=element("span","safari-score-points");pts.append(element("strong","",fmt.format(r.score)));pts.append(element("small","safari-medal-"+r.medal,medalNames[r.medal]||"Finish"));line.append(pts);return line;
 }
 function showMessage(message,retry=false){list.replaceChildren(element("p","safari-score-message",message));if(retry){const b=element("button","safari-score-retry","Try again");b.type="button";listen(b,"click",()=>refresh(current));list.append(b);}}
 async function refresh(period){
  current=period;const request=++generation;
  for(const b of tabs.children)b.setAttribute("aria-pressed",String(b.dataset.period===period));
  windowNote.textContent=period==="all-time"?"Continuous Safari scores only":period==="daily"?"Resets at midnight in the UK":"Week begins Monday in the UK";
  personal.replaceChildren();showMessage("Loading verified scores…");
  try{
   const a=await load(period);
   if(signal?.aborted||request!==generation||panel.hidden)return;
   if(a?.status!=="ok"){showMessage("High scores are not available right now.",true);return;}
   if(a.windowStart&&a.windowEnd)windowNote.textContent=period==="daily"?date.format(new Date(a.windowStart))+" · resets midnight UK":date.format(new Date(a.windowStart))+" – "+date.format(new Date(Date.parse(a.windowEnd)-1))+" · UK";
   personal.replaceChildren(element("span","safari-score-personal-label","YOUR BEST"));
   if(a.personalBest)personal.append(openRow(a.personalBest,"personal-row"));
   else personal.append(element("p","safari-score-empty-personal","No verified score in this period yet."));
   if(!a.entries.length){showMessage("No verified expedition scores yet. Be the first!");return;}
   const head=element("div","safari-score-heading");head.append(element("span","","RANK"),element("span","","EXPLORER"),element("span","","POINTS"));
   list.replaceChildren(head,...a.entries.map(r=>openRow(r)));
   list.scrollTop=0;
  }catch{if(!signal?.aborted&&request===generation&&!panel.hidden)showMessage("Unable to load verified scores. Please try again.",true);}
 }
 function open(event,source){if(!panel.hidden)return;from=source;trigger=event.currentTarget;source.hidden=true;panel.hidden=false;refresh(current);closeButton.focus({preventScroll:true});}
 function close(){generation++;panel.hidden=true;list.replaceChildren();if(from)from.hidden=false;trigger?.focus({preventScroll:true});from=null;trigger=null;}
 for(const [period,label] of periods){const b=element("button","",label);b.type="button";b.dataset.period=period;b.setAttribute("aria-pressed",String(period===current));listen(b,"click",()=>refresh(period));tabs.append(b);}
 for(const source of [menu,end]){
  const actions=source?.querySelector(":scope > .skipper-actions");if(!actions)continue;
  const b=element("button","safari-high-scores","High scores");b.type="button";b.dataset.safariScoresOpen="1";const park=actions.querySelector("[data-act=park]");actions.insertBefore(b,park||null);triggerButtons.push(b);listen(b,"click",event=>open(event,source));
 }
 listen(closeButton,"click",close);listen(panel,"keydown",e=>{if(e.key==="Escape"){e.preventDefault();close();}});
 return {close,refresh:()=>!panel.hidden&&refresh(current)};
}
