import {fallbackCourse,DEFAULT_HANDLING} from './course-config.mjs';
export const TICK=1/30, COUNTDOWN=3, MAX_RACERS=8, MIN_RACERS=2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const neutral=()=>({steer:0,throttle:0,brake:0});
export function normalizeInput(v={}){const f=(n,a,b)=>Number.isFinite(n)?clamp(n,a,b):0;return {steer:f(v.steer,-1,1),throttle:f(v.throttle,0,1),brake:f(v.brake,0,1)};}
export function newRace(mode='multi',course=fallbackCourse){
 if(!['multi','practice'].includes(mode))throw Error('Invalid mode');
 if(!course?.id||typeof course.trackAt!=='function'||!(course.trackLength>0)||!(course.halfWidth>1.9)||!course.checkpoints?.length||!course.fingerprint)throw Error('Validated course required');
 return {course,mode,phase:'lobby',time:0,raceTime:0,countdown:COUNTDOWN,racers:[],winner:null,sequence:0};
}
export function addRacer(race,{id,name,appearance=null,cast=false}){
 if(race.phase!=='lobby'||race.racers.length>=MAX_RACERS||!id||race.racers.some(r=>r.id===id))return false;
 race.racers.push({id,name,appearance,cast,ready:cast,online:true,input:neutral(),inputSeq:-1,lastInput:0,distance:0,lane:0,lateral:0,speed:0,checkpoint:0,lap:0,finishTime:null,boost:0,boostZone:-1,scrape:0,collision:0,wallContacts:0,boostHits:0,place:race.racers.length+1});
 return true;
}
export function setReady(race,id,ready){const r=race.racers.find(p=>p.id===id);if(race.phase!=='lobby'||!r||r.cast)return false;r.ready=!!ready;return true;}
export function setConnection(race,id,online){const r=race.racers.find(p=>p.id===id);if(!r||r.cast)return false;r.online=!!online;if(!online){r.input=neutral();r.ready=false;}return true;}
export function inputRace(race,id,seq,input){const p=race.racers.find(r=>r.id===id);if(!p||p.cast||!p.online||!Number.isSafeInteger(seq)||seq<=p.inputSeq||seq>p.inputSeq+5000)return false;p.input=normalizeInput(input);p.inputSeq=seq;p.lastInput=race.time;return true;}
export function startRace(race){
 if(race.phase!=='lobby')return false;
 const humans=race.racers.filter(r=>!r.cast);
 if(humans.length<(race.mode==='multi'?MIN_RACERS:1)||humans.some(r=>!r.online||!r.ready))return false;
 for(let i=0;i<race.racers.length;i++){let r=race.racers[i];r.distance=-(Math.floor(i/2)+1)*3.2;r.lane=(i%2?1:-1)*Math.min(1.55,race.course.halfWidth-1.03);r.lateral=0;r.speed=0;r.lap=0;r.checkpoint=0;r.finishTime=null;r.boost=0;r.boostZone=-1;r.scrape=0;r.collision=0;r.wallContacts=0;r.boostHits=0;r.input=neutral();r.lastInput=race.time;}
 race.phase='countdown';race.countdown=COUNTDOWN;race.raceTime=0;return true;
}
// The course centreline is a progress coordinate, not an autopilot.
// Curvature physically pushes the cart toward the outside of a bend; the
// driver must countersteer, pick a line and brake for tight turns.
// Cast uses only track geometry and fixed individual pace, never player rank.
export const HANDLING=DEFAULT_HANDLING;
export function drivingLineInput(course,r,{pace=1,targetLane=0,preferBoost=true}={}){
 const h=course.handling||HANDLING,t=course.trackAt(r.distance),a=course.trackAt(r.distance+8),b=course.trackAt(r.distance+17),curve=Math.max(Math.abs(t.curvature),Math.abs(a.curvature),Math.abs(b.curvature));
 let target=targetLane;
 if(preferBoost)for(const z of course.boosts){const d=course.signedTrackDelta(z.s,r.distance);if(d>=-2&&d<30){target=z.lane;break;}}
 const turnLimit=Math.sqrt(4.45/Math.max(.002,curve*h.centrifugal)),desired=Math.max(12.5,Math.min(h.topSpeed,turnLimit))*pace;
 const grip=1-Math.min(.34,Math.abs(t.curvature)*r.speed*.13);
 const feed=t.curvature*r.speed*r.speed*h.centrifugal+Math.sin(t.bank)*.85;
 const steer=clamp(((target-r.lane)*1.22+feed)/(h.steering*grip),-1,1);
 const brake=r.speed>desired+1.2?clamp((r.speed-desired)*.21,.22,1):0,throttle=brake>0?0:r.speed<desired?.99:.35;
 return {steer,throttle,brake};
}
function castInput(race,r){
 const c=race.course;
 let target=0;for(const p of race.racers)if(p!==r&&Math.abs(c.signedTrackDelta(p.distance,r.distance))<5&&Math.abs(p.lane-r.lane)<1.5)target=r.lane<=0?Math.min(2.2,c.halfWidth-1.2):-Math.min(2.2,c.halfWidth-1.2);
 const code=Array.from(r.id).reduce((n,x)=>(Math.imul(n,31)+x.charCodeAt(0))>>>0,7),pace=.88+(code%9)*.009;
 return drivingLineInput(c,r,{pace,targetLane:target,preferBoost:true});
}
function integrate(race,r,dt){
 if(r.finishTime!==null)return;
 const c=race.course,handling=c.handling||HANDLING,input=r.cast?castInput(race,r):r.online&&race.time-r.lastInput<.55?r.input:neutral();
 const t=c.trackAt(r.distance),v=r.speed,curve=t.curvature,lim=c.halfWidth-1.03;
 const wasScraping=r.scrape>0;r.boost=Math.max(0,r.boost-dt);r.scrape=Math.max(0,r.scrape-dt);r.collision=Math.max(0,r.collision-dt);
 const grip=1-Math.min(.34,Math.abs(curve)*v*.13),assist=(Math.abs(input.steer)<.1?handling.slowAssist*(1-Math.min(.7,v/36)):0);
 const turn=handling.steering*input.steer*grip-r.lane*assist;
 r.lateral+=(turn-r.lateral)*Math.min(1,dt*8.4);
 const centrifugal=-curve*v*v*handling.centrifugal-Math.sin(t.bank)*.85;
 r.lane+=(r.lateral+centrifugal)*dt;
 let edge=false;
 if(Math.abs(r.lane)>lim){r.lane=Math.sign(r.lane)*lim;r.lateral*=.36;r.scrape=.24;edge=true;if(!wasScraping)r.wallContacts++;}
 let acceleration=11.3*input.throttle-18.4*input.brake-1.15-v*.034-Math.sin(-t.pitch)*3.8;
 if(!r.online&&!r.cast)acceleration-=7;
 if(r.boost>0)acceleration+=11;
 // Sustained barrier contact costs speed, rather than allowing the
 // accelerator to win automatically around the entire circuit.
 if(edge)acceleration-=handling.edgeScrub+Math.max(0,Math.abs(centrifugal)-3)*1.35;
 r.speed=clamp(v+acceleration*dt,0,r.boost>0?handling.boostSpeed:handling.topSpeed);
 if(edge&&v>handling.edgeCap)r.speed=Math.max(handling.edgeCap,Math.min(r.speed,v-12*dt));
 const previous=r.distance;r.distance+=r.speed*dt;
 for(let i=0;i<c.boosts.length;i++){const z=c.boosts[i];if(c.signedTrackDelta(previous,z.s)<0&&c.signedTrackDelta(r.distance,z.s)>=0&&Math.abs(r.lane-z.lane)<1.18&&r.boostZone!==i){r.boost=2.0;r.boostZone=i;r.boostHits++;break;}}
 if(r.boostZone>=0&&Math.abs(c.signedTrackDelta(r.distance,c.boosts[r.boostZone].s))>12)r.boostZone=-1;
 while(r.checkpoint<c.laps*c.checkpoints.length){
  const target=Math.floor(r.checkpoint/c.checkpoints.length)*c.trackLength+c.checkpoints[r.checkpoint%c.checkpoints.length];
  if(r.distance+1e-7<target)break;
  r.checkpoint++;r.lap=Math.floor(r.checkpoint/c.checkpoints.length);
  if(r.checkpoint===c.laps*c.checkpoints.length){r.finishTime=race.raceTime-dt+(target-previous)/Math.max(.001,r.speed);r.distance=target;r.speed=0;r.input=neutral();break;}
 }
}
function contact(race,a,b){
 const c=race.course;
 if(a.finishTime!==null||b.finishTime!==null)return;
 const ds=c.signedTrackDelta(a.distance,b.distance),dl=a.lane-b.lane;
 if(Math.abs(ds)>=2.45||Math.abs(dl)>=1.65)return;
 // Symmetric separation in the track frame prevents tunnelling without
 // teleporting a racer across a checkpoint. Never advance either distance.
 const push=(1.66-Math.abs(dl))/2,dir=dl===0?(a.id<b.id?-1:1):Math.sign(dl),lim=c.halfWidth-1.03;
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
 for(let i=0;i<race.racers.length;i++)for(let j=i+1;j<race.racers.length;j++)contact(race,race.racers[i],race.racers[j]);
 const sorted=[...race.racers].sort((a,b)=>(a.finishTime!==null?0:1)-(b.finishTime!==null?0:1)||(a.finishTime!==null&&b.finishTime!==null?a.finishTime-b.finishTime:b.distance-a.distance)||a.id.localeCompare(b.id));
 sorted.forEach((r,i)=>r.place=i+1);if(!race.winner&&sorted[0]?.finishTime!==null&&sorted[0])race.winner=sorted[0].id;
 if(race.racers.every(r=>r.finishTime!==null)||race.raceTime>Math.max(240,race.course.trackLength*race.course.laps/8+30))race.phase='finished';
}
export function snapshot(race){
 return {mode:race.mode,phase:race.phase,time:race.time,raceTime:race.raceTime,countdown:race.countdown,sequence:race.sequence,winner:race.winner,courseId:race.course.id,courseFingerprint:race.course.fingerprint,trackLength:race.course.trackLength,laps:race.course.laps,racers:race.racers.map(({id,name,appearance,cast,ready,online,distance,lane,speed,checkpoint,lap,finishTime,boost,scrape,collision,wallContacts,boostHits,place,inputSeq})=>({id,name,appearance,cast,ready,online,distance,lane,speed,checkpoint,lap,finishTime,boost,scrape,collision,wallContacts,boostHits,place,inputSeq}))};
}
