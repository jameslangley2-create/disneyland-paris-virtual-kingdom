// The ten-round playtest keeps active replay timestamps independent of synchronized wall-clock
// intermissions: 10 waves at 40 seconds, five short 2s announcements and four
// 8s score breaks. No active shell or input spans a wave boundary.
import {FIREWORKS_DURATION,ROUND_DURATION,ROUND_COUNTS,ROUNDS_PER_STAGE,roundAt,paletteCount} from './rules-v4.js?v=vmk6slim';
export const WAVE_BREAK_MS=2000;
export const LEVEL_BREAK_MS=8000;
// Compatibility alias for callers which need the full scoreboard break.
export const INTERMISSION_MS=LEVEL_BREAK_MS;
export const WAVE_COUNT=ROUND_COUNTS.length;
export const ROUND_CUTS=Object.freeze(Array.from({length:WAVE_COUNT-1},(_,i)=>(i+1)*ROUND_DURATION));
export const LEVEL_CUTS=Object.freeze(ROUND_CUTS.filter(t=>t%(ROUND_DURATION*ROUNDS_PER_STAGE)===0));
export function breakDurationForRound(round){
 if(!Number.isInteger(round)||round<0||round>=WAVE_COUNT-1)return 0;
 return round%ROUNDS_PER_STAGE===ROUNDS_PER_STAGE-1?LEVEL_BREAK_MS:WAVE_BREAK_MS;
}
let cursor=0;
export const ROUND_WINDOWS=Object.freeze(Array.from({length:WAVE_COUNT},(_,r)=>{
 const activeStart=r*ROUND_DURATION,activeEnd=activeStart+ROUND_DURATION;
 const wallStart=cursor,wallEnd=cursor+ROUND_DURATION,breakDuration=breakDurationForRound(r);
 cursor=wallEnd+breakDuration;
 return Object.freeze({round:r,level:Math.floor(r/ROUNDS_PER_STAGE),waveInLevel:r%ROUNDS_PER_STAGE,activeStart,activeEnd,wallStart,wallEnd,breakDuration,breakEnd:cursor});
}));
export const SHOW_WALL_DURATION=cursor;
export function roundWallStart(r){return ROUND_WINDOWS[r]?.wallStart;}
export function roundWallEnd(r){return ROUND_WINDOWS[r]?.wallEnd;}
export function roundBreakEnd(r){return ROUND_WINDOWS[r]?.breakEnd;}
export function waveAt(time){return roundAt(time);}
export function showTimeline(wallMs){
 const wall=Math.max(0,Math.min(SHOW_WALL_DURATION,Number(wallMs)||0));
 const finished=wall>=SHOW_WALL_DURATION;
 let row=ROUND_WINDOWS.at(-1);
 for(const range of ROUND_WINDOWS){if(wall<range.breakEnd){row=range;break;}}
 const round=row.round,level=row.level,waveInLevel=row.waveInLevel;
 const inBreak=!finished&&wall>=row.wallEnd&&wall<row.breakEnd;
 const elapsed=inBreak?row.activeEnd:Math.min(row.activeEnd,row.activeStart+Math.max(0,wall-row.wallStart));
 const remaining=inBreak?row.breakEnd-wall:0;
 const roundElapsed=elapsed-row.activeStart,roundRemaining=Math.max(0,ROUND_DURATION-roundElapsed);
 return {wall,wallElapsed:wall,elapsed,activeElapsed:elapsed,round,wave:round,level,waveInLevel,roundElapsed,roundRemaining,
   unlocked:paletteCount(round),inBreak,breakKind:inBreak?(waveInLevel===ROUNDS_PER_STAGE-1?"level":"wave"):null,
   remaining,breakRemaining:remaining,breakDuration:inBreak?row.breakDuration:0,
   completedWaves:finished?WAVE_COUNT:round+Number(inBreak),finished,completed:finished,complete:finished};
}
export function roundForEvent(event){return roundAt(event?.t??0);}
const key=e=>e.kind==="hit"?"hit:"+e.id:"all:"+e.t+":"+e.type;
// Confirmed prefix is authoritative; unconfirmed actions from previous waves
// never reappear at a later checkpoint. Preserve input order at equal times:
// re-sorting by ID would change multiplier/combos and invalidate replay.
export function eventsForCheckpoint(confirmed,local,round){
 const base=(Array.isArray(confirmed)?confirmed:[]).map(e=>({...e}));
 if(!Number.isInteger(round)||round<0||round>=WAVE_COUNT)throw new Error("Invalid checkpoint wave");
 const used=new Set(base.map(key)),last=base.at(-1)?.t??-1;
 const next=[];
 if(Array.isArray(local)){for(const e of local){if(!e||!Number.isInteger(e.t)||e.t<last||e.t<round*ROUND_DURATION||e.t>=(round+1)*ROUND_DURATION||used.has(key(e)))continue;used.add(key(e));next.push({...e});}}
 return [...base,...next];
}
export function matchClock({startsAt,serverNow},receivedAt,requestAt=receivedAt){
 const start=Date.parse(startsAt),server=Date.parse(serverNow);
 if(!Number.isFinite(start)||!Number.isFinite(server))return null;
 return {start,server,local:(receivedAt+requestAt)/2};
}
export function matchWallTime(anchor,now){return anchor?Math.max(0,anchor.server+(now-anchor.local)-anchor.start):0;}
