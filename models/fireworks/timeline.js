// The replay clock remains exactly 75,000 active milliseconds. The four
// score breaks are wall-clock gaps only; no target, grade or reward changes.
import {FIREWORKS_DURATION,stageAt} from './rules.js';
export const ROUND_CUTS=Object.freeze([15000,29000,43000,57000]);
export const INTERMISSION_MS=4000;
export const SHOW_WALL_DURATION=FIREWORKS_DURATION+ROUND_CUTS.length*INTERMISSION_MS;
export function showTimeline(wallMs){
 let wall=Math.max(0,Math.min(SHOW_WALL_DURATION,Number(wallMs)||0));
 for(let i=0;i<ROUND_CUTS.length;i++){const start=ROUND_CUTS[i]+i*INTERMISSION_MS,end=start+INTERMISSION_MS;if(wall<start){const elapsed=wall-i*INTERMISSION_MS;return {wall,elapsed,round:i,inBreak:false,remaining:0,finished:false};}if(wall<end)return {wall,elapsed:ROUND_CUTS[i],round:i,inBreak:true,remaining:end-wall,finished:false};}
 const elapsed=Math.max(0,Math.min(FIREWORKS_DURATION,wall-ROUND_CUTS.length*INTERMISSION_MS));return {wall,elapsed,round:stageAt(elapsed),inBreak:false,remaining:0,finished:elapsed>=FIREWORKS_DURATION};
}
export function roundForEvent(event){return stageAt(event?.t??0);}
export function eventsForCheckpoint(confirmed,local,round){
 const base=(Array.isArray(confirmed)?confirmed:[]).map(e=>({...e})),used=new Set(base.map(e=>e.id));
 const next=(Array.isArray(local)?local:[]).filter(e=>roundForEvent(e)===round&&!used.has(e.id)).map(e=>({...e}));
 return [...base,...next].sort((a,b)=>a.t-b.t||a.id-b.id);
}
export function matchClock({startsAt,serverNow},receivedAt,requestAt=receivedAt){const start=Date.parse(startsAt),server=Date.parse(serverNow);if(!Number.isFinite(start)||!Number.isFinite(server))return null;return {start,server,local:(receivedAt+requestAt)/2};}
export function matchWallTime(anchor,now){return anchor?Math.max(0,anchor.server+(now-anchor.local)-anchor.start):0;}
