import assert from 'node:assert/strict';import fs from 'node:fs/promises';import {fallbackCourse,compileImportedCourse} from './course-config.mjs';import {newRace,addRacer,setReady,startRace,inputRace,stepRace,drivingLineInput,TICK} from './race-core.mjs';
const syn=await compileImportedCourse(await fs.readFile(new URL('./synthetic-course/route.json',import.meta.url)),await fs.readFile(new URL('./synthetic-course/course.glb',import.meta.url)));
const results=[];
for(const c of [fallbackCourse,syn])for(const strategy of ['gas-only','competent-digital']){
 const games=[];for(let seed=0;seed<12;seed++){
  let race=newRace('practice',c);addRacer(race,{id:'human-'+seed,name:'Human'});for(let i=0;i<3;i++)addRacer(race,{id:'cast-'+seed+'-'+i,name:'Cast '+i,cast:true});
  const h=race.racers[0];setReady(race,h.id,true);startRace(race);let intent={throttle:1},brakeTicks=0,steerTicks=0;
  for(let ticks=0;ticks<15000&&race.phase!=='finished';ticks++){
   if(strategy==='competent-digital'&&ticks%4===0){
    const q=drivingLineInput(c,h,{pace:1.07,preferBoost:true});intent={steer:q.steer>.16?1:q.steer<-.16?-1:0,throttle:q.throttle>.4?1:0,brake:q.brake>.3?1:0};
   }
   if(race.phase==='racing'&&h.finishTime===null){brakeTicks+=intent.brake?1:0;steerTicks+=intent.steer?1:0;}
   assert(inputRace(race,h.id,ticks,intent));stepRace(race,TICK);
   assert(race.racers.every(r=>Math.abs(r.lane)<=c.halfWidth-1.03+1e-7&&r.checkpoint<=c.laps*c.checkpoints.length));
  }
  assert.equal(race.phase,'finished');assert(h.finishTime&&h.lap===c.laps&&h.checkpoint===c.laps*c.checkpoints.length);assert(race.racers.every(r=>r.finishTime!==null));
  games.push({seed,place:h.place,time:+h.finishTime.toFixed(2),wallContacts:h.wallContacts,boostHits:h.boostHits,brakeTicks,steerTicks,cast:race.racers.slice(1).map(r=>({place:r.place,time:+r.finishTime.toFixed(2)}))});
 }
 const wins=games.filter(g=>g.place===1).length;results.push({course:c.id,strategy,wins,games});
 if(strategy==='gas-only'){assert.equal(wins,0);assert(games.every(g=>g.place>=3&&g.wallContacts>=5));}
 else{assert(wins>=8);assert(games.every(g=>g.brakeTicks>0&&g.steerTicks>0&&g.boostHits>0));}
 console.log(c.id,strategy,'wins',wins+'/12','places',games.map(g=>g.place).join(','),'finish range',Math.min(...games.map(g=>g.time)),Math.max(...games.map(g=>g.time)),'median wall/boost',games[6].wallContacts,games[6].boostHits);
}
if(process.env.BALANCE_EVIDENCE)await fs.writeFile(process.env.BALANCE_EVIDENCE,JSON.stringify({synthetic:true,description:'Deterministic local simulation, not live players; digital steering/brake sampled every 4 ticks, fixed Cast pace',results},null,2));
console.log('PASS gas-only consistently beaten; competent digital steering/braking and boost line wins plausibly on both routes');
