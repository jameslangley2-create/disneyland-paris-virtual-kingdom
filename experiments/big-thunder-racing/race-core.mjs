import {TRACK_LENGTH,HALF_WIDTH,LAPS,CHECKPOINTS,BOOSTS,trackAt,signedTrackDelta} from './track.mjs';
export const TICK=1/30, COUNTDOWN=3, MAX_RACERS=8, MIN_RACERS=2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const neutral=()=>({steer:0,throttle:0,brake:0});
export function normalizeInput(v={}){const f=(n,a,b)=>Number.isFinite(n)?clamp(n,a,b):0;return {steer:f(v.steer,-1,1),throttle:f(v.throttle,0,1),brake:f(v.brake,0,1)};}
export function newRace(mode='multi'){
 if(!['multi','practice'].includes(mode))throw Error('Invalid mode');
 return {mode,phase:'lobby',time:0,raceTime:0,countdown:COUNTDOWN,racers:[],winner:null,sequence:0};
}
export function addRacer(race,{id,name,appearance=null,cast=false}){
 if(race.phase!=='lobby'||race.racers.length>=MAX_RACERS||!id||race.racers.some(r=>r.id===id))return false;
 race.racers.push({id,name,appearance,cast,ready:cast,online:true,input:neutral(),inputSeq:-1,lastInput:0,distance:0,lane:0,lateral:0,speed:0,checkpoint:0,lap:0,finishTime:null,boost:0,boostZone:-1,scrape:0,collision:0,place:race.racers.length+1});
 return true;
}
export function setReady(race,id,ready){const r=race.racers.find(p=>p.id===id);if(race.phase!=='lobby'||!r||r.cast)return false;r.ready=!!ready;return true;}
export function setConnection(race,id,online){const r=race.racers.find(p=>p.id===id);if(!r||r.cast)return false;r.online=!!online;if(!online){r.input=neutral();r.ready=false;}return true;}
export function inputRace(race,id,seq,input){const p=race.racers.find(r=>r.id===id);if(!p||p.cast||!p.online||!Number.isSafeInteger(seq)||seq<=p.inputSeq||seq>p.inputSeq+5000)return false;p.input=normalizeInput(input);p.inputSeq=seq;p.lastInput=race.time;return true;}
export function startRace(race){
 if(race.phase!=='lobby')return false;
 const humans=race.racers.filter(r=>!r.cast);
 if(humans.length<(race.mode==='multi'?MIN_RACERS:1)||humans.some(r=>!r.online||!r.ready))return false;
 for(let i=0;i<race.racers.length;i++){let r=race.racers[i];r.distance=-(Math.floor(i/2)+1)*3.2;r.lane=i%2?1.55:-1.55;r.lateral=0;r.speed=0;r.lap=0;r.checkpoint=0;r.finishTime=null;r.boost=0;r.boostZone=-1;r.scrape=0;r.collision=0;r.input=neutral();r.lastInput=race.time;}
 race.phase='countdown';race.countdown=COUNTDOWN;race.raceTime=0;return true;
}
function castInput(race,r){
 const t=trackAt(r.distance),ahead=trackAt(r.distance+8);
 let target=0;for(const b of BOOSTS){const d=signedTrackDelta(b.s,r.distance);if(d>0&&d<23){target=b.lane;break;}}
 for(const p of race.racers)if(p!==r&&Math.abs(signedTrackDelta(p.distance,r.distance))<5&&Math.abs(p.lane-r.lane)<1.5)target=r.lane<=0?2.3:-2.3;
 const curve=Math.max(Math.abs(t.curvature),Math.abs(ahead.curvature)),desired=curve>.055?18.9:24.4+(r.id.charCodeAt(r.id.length-1)%5)*.45;
 return {steer:clamp((target-r.lane)*.65+t.curvature*r.speed*r.speed*.012,-1,1),throttle:r.speed<desired?1:.35,brake:r.speed>desired+2?.5:0};
}
function integrate(race,r,dt){
 if(r.finishTime!==null)return;
 const input=r.cast?castInput(race,r):r.online&&race.time-r.lastInput<.55?r.input:neutral();
 const t=trackAt(r.distance),v=r.speed,curve=t.curvature;
 r.boost=Math.max(0,r.boost-dt);r.scrape=Math.max(0,r.scrape-dt);r.collision=Math.max(0,r.collision-dt);
 const grip=1-Math.min(.38,Math.abs(curve)*v*.17),turn=5.6*input.steer*grip-(Math.abs(input.steer)<.1?r.lane*.48:0);
 r.lateral+=(turn-r.lateral)*Math.min(1,dt*7.6);
 const centrifugal=-curve*v*v*.044;
 r.lane+=(r.lateral+centrifugal)*dt;
 let edge=false;const lim=HALF_WIDTH-1.03;
 if(Math.abs(r.lane)>lim){r.lane=Math.sign(r.lane)*lim;r.lateral*=.30;r.scrape=.30;edge=true;}
 let acceleration=11.3*input.throttle-18.4*input.brake-1.15-v*.034+Math.sin(t.pitch)*3.8;
 if(!r.online&&!r.cast)acceleration-=7;
 if(r.boost>0)acceleration+=11;
 if(edge)acceleration-=8.5;
 r.speed=clamp(v+acceleration*dt,0,r.boost>0?36:29.5);
 const previous=r.distance;r.distance+=r.speed*dt;
 for(let i=0;i<BOOSTS.length;i++){const b=BOOSTS[i];if(signedTrackDelta(previous,b.s)<0&&signedTrackDelta(r.distance,b.s)>=0&&Math.abs(r.lane-b.lane)<1.30&&r.boostZone!==i){r.boost=2.0;r.boostZone=i;break;}}
 if(r.boostZone>=0&&Math.abs(signedTrackDelta(r.distance,BOOSTS[r.boostZone].s))>12)r.boostZone=-1;
 while(r.checkpoint<LAPS*CHECKPOINTS.length){
  const target=Math.floor(r.checkpoint/CHECKPOINTS.length)*TRACK_LENGTH+CHECKPOINTS[r.checkpoint%CHECKPOINTS.length];
  if(r.distance+1e-7<target)break;
  r.checkpoint++;r.lap=Math.floor(r.checkpoint/CHECKPOINTS.length);
  if(r.checkpoint===LAPS*CHECKPOINTS.length){r.finishTime=race.raceTime-dt+(target-previous)/Math.max(.001,r.speed);r.distance=target;r.speed=0;r.input=neutral();break;}
 }
}
function contact(a,b){
 if(a.finishTime!==null||b.finishTime!==null)return;
 const ds=signedTrackDelta(a.distance,b.distance),dl=a.lane-b.lane;
 if(Math.abs(ds)>=2.45||Math.abs(dl)>=1.65)return;
 // Symmetric separation in the track frame prevents tunnelling without
 // teleporting a racer across a checkpoint. Never advance either distance.
 const push=(1.66-Math.abs(dl))/2,dir=dl===0?(a.id<b.id?-1:1):Math.sign(dl),lim=HALF_WIDTH-1.03;
 a.lane=clamp(a.lane+dir*push,-lim,lim);b.lane=clamp(b.lane-dir*push,-lim,lim);
 const m=(a.speed+b.speed)/2;
 if(ds<0){a.speed=Math.min(a.speed,m*.72);b.speed=Math.min(b.speed,m*.91);}else{b.speed=Math.min(b.speed,m*.72);a.speed=Math.min(a.speed,m*.91);}
 a.collision=b.collision=.25;
}
export function stepRace(race,dt=TICK){
 if(!Number.isFinite(dt)||dt<=0||dt>.10)throw Error('Invalid fixed time step');
 race.time+=dt;race.sequence++;
 if(race.phase==='countdown'){race.countdown=Math.max(0,race.countdown-dt);if(race.countdown<=1e-8){race.phase='racing';for(const r of race.racers)r.lastInput=race.time;}return;}
 if(race.phase!=='racing')return;
 race.raceTime+=dt;
 for(const r of race.racers)integrate(race,r,dt);
 for(let i=0;i<race.racers.length;i++)for(let j=i+1;j<race.racers.length;j++)contact(race.racers[i],race.racers[j]);
 const sorted=[...race.racers].sort((a,b)=>(a.finishTime!==null?0:1)-(b.finishTime!==null?0:1)||(a.finishTime!==null&&b.finishTime!==null?a.finishTime-b.finishTime:b.distance-a.distance)||a.id.localeCompare(b.id));
 sorted.forEach((r,i)=>r.place=i+1);if(!race.winner&&sorted[0]?.finishTime!==null&&sorted[0])race.winner=sorted[0].id;
 if(race.racers.every(r=>r.finishTime!==null)||race.raceTime>240)race.phase='finished';
}
export function snapshot(race){
 return {mode:race.mode,phase:race.phase,time:race.time,raceTime:race.raceTime,countdown:race.countdown,sequence:race.sequence,winner:race.winner,trackLength:TRACK_LENGTH,laps:LAPS,racers:race.racers.map(({id,name,appearance,cast,ready,online,distance,lane,speed,checkpoint,lap,finishTime,boost,scrape,collision,place,inputSeq})=>({id,name,appearance,cast,ready,online,distance,lane,speed,checkpoint,lap,finishTime,boost,scrape,collision,place,inputSeq}))};
}
