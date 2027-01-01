import assert from 'node:assert/strict';
import {TRACK_LENGTH,trackAt,CHECKPOINTS,BOOSTS,signedTrackDelta,HALF_WIDTH} from './track.mjs';
import {newRace,addRacer,startRace,setReady,setConnection,inputRace,stepRace,snapshot,TICK} from './race-core.mjs';
assert(TRACK_LENGTH>500&&TRACK_LENGTH<1000,TRACK_LENGTH);
assert.equal(CHECKPOINTS.length,4);assert.equal(BOOSTS.length,4);
for(let s=0;s<TRACK_LENGTH;s+=1){const t=trackAt(s,2);assert(Object.values(t).every(Number.isFinite));assert(Math.abs(t.bank)<=.2);}
assert(Math.abs(signedTrackDelta(1,TRACK_LENGTH-1)-2)<1e-7);
let r=newRace();assert(addRacer(r,{id:'a',name:'Alice'}));assert(!startRace(r));assert(addRacer(r,{id:'b',name:'Bob'}));setReady(r,'a',true);assert(!startRace(r));setReady(r,'b',true);assert(startRace(r));assert.equal(r.phase,'countdown');
for(let i=0;i<91;i++)stepRace(r);assert.equal(r.phase,'racing');
assert(inputRace(r,'a',0,{steer:NaN,throttle:45,brake:-1,distance:1e12}));assert.equal(r.racers[0].input.throttle,1);assert.equal(r.racers[0].input.steer,0);assert(!inputRace(r,'a',0,{}));assert(!inputRace(r,'a',1e12,{}));assert(!('input' in snapshot(r).racers[0]));
for(let k=0;k<9000&&r.phase==='racing';k++){
 for(const p of r.racers){const c=trackAt(p.distance).curvature, lane=p.id==='a'?-1.4:1.4;
  inputRace(r,p.id,k+1,{steer:(lane-p.lane)*.8+c*p.speed*p.speed*.014,throttle:1,brake:Math.abs(c)>.09&&p.speed>19?.15:0});
 }
 stepRace(r);
 for(const p of r.racers){assert(Math.abs(p.lane)<=HALF_WIDTH-1.03+1e-8);assert(p.speed>=0&&p.speed<=36);assert(p.checkpoint<=12);}
}
assert.equal(r.phase,'finished');assert(r.winner);assert(r.racers.every(p=>p.lap===3&&p.checkpoint===12&&p.finishTime>0));assert.equal(new Set(r.racers.map(p=>p.place)).size,2);
const p=newRace('practice');addRacer(p,{id:'human',name:'Human'});addRacer(p,{id:'cast1',name:'Prospector',cast:true});setReady(p,'human',true);assert(startRace(p));for(let i=0;i<120;i++)stepRace(p);setConnection(p,'human',false);assert(!inputRace(p,'human',1,{throttle:1}));setConnection(p,'human',true);assert(inputRace(p,'human',1,{throttle:1}));
console.log('PASS', {trackMetres:Math.round(TRACK_LENGTH),winner:r.winner,finish:r.racers.map(p=>({name:p.name,time:+p.finishTime.toFixed(2),place:p.place}))});
// Arcade tune must accelerate quickly but stop within the authoritative
// speed cap; a correctly lined-up boost has visible effect and expires.
const arcade=newRace('practice');addRacer(arcade,{id:'arcade',name:'Arcade tester'});setReady(arcade,'arcade',true);startRace(arcade);
for(let i=0;i<91;i++)stepRace(arcade);const ar=arcade.racers[0];
for(let i=0;i<90;i++){inputRace(arcade,ar.id,i,{throttle:1});stepRace(arcade);}
assert(ar.speed>23&&ar.speed<=29.5,'responsive arcade acceleration');
ar.distance=BOOSTS[0].s-3;ar.lane=BOOSTS[0].lane;ar.lateral=0;ar.speed=29;
for(let i=90;i<110;i++){inputRace(arcade,ar.id,i,{throttle:1,steer:.05});stepRace(arcade);}
assert(ar.boost>0&&ar.speed>29.5&&ar.speed<=36,'boost lane grants speed');
for(let i=110;i<210;i++){inputRace(arcade,ar.id,i,{throttle:0,brake:1});stepRace(arcade);}
assert(ar.speed<1&&ar.boost===0,'braking overrides and boost expires');
console.log('PASS arcade acceleration, optional boost and braking');
