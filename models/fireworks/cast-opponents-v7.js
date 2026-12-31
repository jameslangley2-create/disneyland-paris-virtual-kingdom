// The cast are local display-only opponents. No player identities, reward
// tokens, RPCs or leaderboard records are created for these characters.
import {createScorer, ROUND_DURATION, ROUND_COUNTS, validSeed} from "./rules-v7.js?v=finale7";
import {guideLayout} from "../park-guides/layout.js";
import {caseysAttendant} from "../caseys/attendant.js";
const cast=[...guideLayout,caseysAttendant].map((g,i)=>Object.freeze({
  id:"npc-cast-"+g.id,nickname:g.name,role:g.role,
  look:Object.freeze({...g.look,...(i<6?{outfit:"#4c4f55"}:{})}),
  accuracy:[.38,.31,.51,.29,.24,.43,.35][i]??.34
}));
const rng=seed=>{let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};};
// Lock exactly the missing seats at the start using the authoritative
// roster. Later disconnections never spawn replacements mid-show.
export function makeCastField(seed,realCount){
  if(!validSeed(seed)||!Number.isInteger(realCount)||realCount<1||realCount>8)return [];
  const picks=[...cast],random=rng(seed^0x7a9b12);
  for(let i=picks.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[picks[i],picks[j]]=[picks[j],picks[i]];}
  return picks.slice(0,8-realCount).map(c=>{
    // Use the identical shell challenge, timing windows and multiplier as
    // human players. Accuracy differs by cast member and gets harder later.
    // Each member's random sequence is stable regardless of seat count.
    const key=[...c.id].reduce((h,x)=>(Math.imul(h,31)+x.charCodeAt(0))>>>0,0);
    const next=rng(seed^key),sim=createScorer(seed),actions=[];
    for(const sh of sim.challenge){
      if(sh.finale){
        // One real scoring action per volley, not eight perfect individual taps.
        if(sh.id!==sim.challenge.find(s=>s.round===sh.round&&s.finale).id||next()<.24)continue;
        const q=next(),offset=q<c.accuracy+.13?Math.round((next()-.5)*700):q<.75?-720:-1200;
        actions.push({kind:"finale",t:sh.target+offset,type:0});continue;
      }
      if(next()<.18+sh.level*.025)continue;
      const p=next(),a=Math.max(.12,c.accuracy-sh.level*.025);
      const offset=p<a?Math.round((next()-.5)*sh.flawlessWindow*1.6):p<a+.20?580:p<a+.42?-760:-950;
      actions.push({id:sh.id,kind:"hit",t:sh.target+offset,type:sh.type});
    }
    actions.sort((a,b)=>a.t-b.t||a.id-b.id);
    for(const action of actions)sim.apply(action);
    let total=0;
    const checkpointScores=Object.freeze(sim.snapshot().roundScores.map(n=>total+=n));
    return Object.freeze({id:c.id,nickname:c.nickname,look:c.look,role:c.role,isNPC:true,checkpointScores});
  });
}
// All guests see cast scores at the same latest verified human checkpoint;
// scores do not advance during polling, network delays or incomplete rounds.
export function verifiedCastRound(players,requiredRound){
  const eligible=(players||[]).filter(p=>!p.isNPC&&p.status!=="left"&&p.status!=="expired");
  if(!eligible.length)return -1;
  return Math.max(-1,Math.min(requiredRound,...eligible.map(p=>Number.isInteger(p.submittedRound)?p.submittedRound:-1)));
}
export function displayCast(field,checkpoint,{final=false}={}){
  return field.map(({checkpointScores,...c})=>({...c,score:checkpointScores[Math.min(ROUND_COUNTS.length-1,checkpoint)]||0,
    status:final?"finished":"joined",submittedRound:checkpoint,isSelf:false}));
}
