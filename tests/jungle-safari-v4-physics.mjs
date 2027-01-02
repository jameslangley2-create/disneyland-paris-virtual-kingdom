import assert from 'node:assert/strict';
import {CRUISE,resetSailing,sailingTick,point,fuelPickupForCircuit} from '../models/jungle-cruise-skipper-v4/cruise-physics.js';
import {PICKUPS,rockPattern,SPAWNS,ANIMALS,animalLife} from '../models/jungle-cruise-skipper-v4/route.js';
function start(){const state={round:0,u:0,lat:0,fuel:90,film:10};resetSailing(state);return state;}
let s=start(),r={u:.07,lat:0,r:1.05,...point(.07,0),hit:false};s.u=.066;
const prev=s.u,oldFuel=s.fuel;let impact=sailingTick(s,0,0,[r],[]);
assert.equal(impact.impact,"rock");assert.equal(s.u,prev);assert.equal(s.speed,0);assert.equal(s.stun,14);assert.equal(r.hit,true);assert.ok(Math.abs(s.fuel-(oldFuel-10-.025))<1e-9);
const hitFuel=s.fuel;
for(let i=0;i<14;i++){sailingTick(s,0,0,[r],[]);assert.equal(s.u,prev);assert.equal(s.fuel,hitFuel);assert.equal(s.speed,0);}
for(let i=0;i<12;i++){sailingTick(s,0,0,[r],[]);assert.equal(s.stun,0);}
assert.ok(s.u>prev&&s.lat>2.5);assert.equal(s.recovery,0);
s=start();s.lat=4.65;sailingTick(s,-1,0,[],[]);assert.equal(s.stun,14);const bankFuel=s.fuel;
for(let i=0;i<15;i++)sailingTick(s,-1,0,[],[]);
assert.ok(s.fuel>bankFuel-.1);assert.equal(s.stun,0);assert.equal(s.lat,4.7);
sailingTick(s,1,0,[],[]);assert.equal(s.bankLatch,0);
s=start();const item={kind:"fuel",...point(.00059,0),taken:false};sailingTick(s,0,0,[],[item]);assert.equal(s.fuel,100);const full=s.fuel;
sailingTick(s,0,0,[],[item]);assert.ok(s.fuel<full);assert.equal(item.taken,true);
assert.deepEqual([0,1,2,3].map(fuelPickupForCircuit),[12,6,0,0]);assert.equal(animalLife("hippo",1),ANIMALS.hippo.life*.8);
function run(policy,photoAllowed=()=>true,fuelRateVersion=1){
 let s=start();s.fuelRateVersion=fuelRateVersion;let rocks,pickups,actors,tick=0,impacts=0,fuels=0,films=0,appearances=0,score=0,shots=0;
 function spawn(){rocks=rockPattern(s.round%2,s.round%2).map(r=>({...r,...point(r.u,r.lat),hit:false}));pickups=PICKUPS.filter(p=>p.kind!=="fuel"||s.round<2).map(p=>({...p,...point(p.u,p.lat),taken:false}));actors=SPAWNS[s.round%2].map(a=>({...a,born:null,shot:false}));}spawn();
 for(;s.fuel>0&&tick<16000;tick++){
  const [steer,pace]=policy(s,rocks,pickups,tick);
  const {impact,collected}=sailingTick(s,steer,pace,rocks,pickups);if(impact)impacts++;for(const i of collected){if(i.kind==='fuel')fuels++;else films++;}
  for(const a of actors){
   if(a.born===null&&s.u>=a.u-.028&&s.u<=a.u+.05){a.born=tick;appearances++;}
   // Diagnostic ideal-shot potential only, not a claimed actual camera score.
   if(s.fuel>0&&s.u<1&&a.born!==null&&!a.shot&&s.film>0&&photoAllowed(a.species)&&(tick-a.born+1)*.05>=animalLife(a.species,s.round)*.4){a.shot=true;s.film--;shots++;score+=Math.round(ANIMALS[a.species].value*.82);}
  }
  if(s.fuel>0&&s.u>=1){s.u=0;s.lat=0;s.round++;resetSailing(s);spawn();}
 }
 assert.equal(s.fuel,0);assert.ok(tick<16000);assert.ok(fuels<=10);assert.ok(s.round<=4);
 return {seconds:tick*.05,circuits:s.round+1,impacts,fuels,films,shots,appearances,idealizedScore:score};
}
const neutral=()=>[0,0], accel=()=>[0,1], edge=()=>[1,0], reverse=()=>[0,-1];
const skilled=(s,rocks,pickups)=>{
 const targets=pickups.filter(p=>!p.taken&&(p.kind==="fuel"||p.kind==="film"&&s.film<8)&&p.u>s.u-.002&&p.u<s.u+.045).sort((a,b)=>a.u-b.u);
 let target=targets[0]?.lat??0;
 const hazard=rocks.filter(r=>!r.hit&&r.u>s.u-.006&&r.u<s.u+.025).sort((a,b)=>a.u-b.u)[0];
 if(hazard&&Math.abs(target-hazard.lat)<hazard.r+.95)target=hazard.lat>=0?-3:3;
 return [Math.abs(target-s.lat)>.13?target>s.lat?-1:1:0,0];
};
const moderate=(s,rocks,pickups)=>{
 const wanted=pickups.filter(p=>!p.taken&&((p.kind==="fuel"&&["fuel-tiki","fuel-hippo","fuel-savanna"].includes(p.id))||p.kind==="film"&&s.film<8)&&p.u>s.u-.002&&p.u<s.u+.045).sort((a,b)=>a.u-b.u);
 let target=wanted[0]?.lat??0;
 const hazard=rocks.filter(r=>!r.hit&&r.u>s.u-.006&&r.u<s.u+.025).sort((a,b)=>a.u-b.u)[0];
 if(hazard&&Math.abs(hazard.lat)<1&&Math.floor(hazard.u*100)%2===0)return [s.lat>.15?1:s.lat<-.15?-1:0,0];
 if(hazard&&Math.abs(target-hazard.lat)<hazard.r+.95)target=hazard.lat>=0?-3:3;
 return [Math.abs(target-s.lat)>.13?target>s.lat?-1:1:0,0];
};
const results=Object.fromEntries(Object.entries({neutral,accel,edge,reverse,skilled}).map(([name,policy])=>[name,run(policy)]));
results.moderate=run(moderate,species=>!["toucan","snake","hyena","lion"].includes(species));
assert.ok(results.moderate.seconds>=150&&results.moderate.seconds<=250);
assert.ok(results.accel.seconds<results.neutral.seconds);
assert.ok(results.skilled.seconds>=240&&results.skilled.seconds<=360&&results.skilled.circuits>=3);
assert.equal(results.reverse.shots,0);assert.equal(results.reverse.fuels,0);
const faster=Object.fromEntries(Object.entries({neutral,accel,edge,reverse,skilled}).map(([name,policy])=>[name,run(policy,()=>true,2)]));
for(const k of Object.keys(faster))assert.ok(faster[k].seconds<=results[k].seconds,k+" faster fuel");
assert.ok(faster.skilled.seconds>=240&&faster.skilled.seconds<=360,"skilled stays near previous target");
console.log(JSON.stringify({legacy:results,faster},null,2));
