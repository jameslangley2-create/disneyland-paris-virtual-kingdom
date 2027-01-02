// V4 deterministic fixed-step sailing. This is mirrored by the server replay.
// No countdown: fuel is the sole normal ending condition.
import {clamp,STEER_LIMIT,pathFrame} from "./route.js?v=build0074";
export const CRUISE=Object.freeze({dt:.05,startFuel:90,maxFuel:100,startFilm:10,impactFuel:10,stunTicks:14,recoveryTicks:12,drift:.0118,accelerate:.018,reverse:-.009,driftDrain:.50,accelDrain:.95,reverseDrain:.65,steerSpeed:3.4,recoverySpeed:4.5,filmPickup:5});
// Version 1 remains exact for any previously issued V4 token. Rate 2 changes moving fuel only.
export const FUEL_RATES=Object.freeze({1:Object.freeze({driftDrain:.50,accelDrain:.95,reverseDrain:.65}),2:Object.freeze({driftDrain:.56,accelDrain:1.064,reverseDrain:.728})});
export const fuelPickupForCircuit=rd=>rd===0?12:rd===1?6:0;
export const point=(u,lat)=>{const f=pathFrame(u);return {x:f.x+f.nx*lat,z:f.z+f.nz*lat};};
export function resetSailing(s){s.stun=0;s.recovery=0;s.recoveryDir=0;s.bankLatch=0;s.impactSerial=0;s.speed=0;}
export function sailingTick(s,steer,pace,rocks,pickups){
 const c=CRUISE;let impact=null,collected=[];
 if(s.bankLatch&&steer!==-s.bankLatch)s.bankLatch=0;
 if(s.stun>0){s.stun--;s.speed=0;return {impact,collected};}
 const recovering=s.recovery>0;
 const rawLat=s.lat-steer*c.dt*c.steerSpeed+(recovering?s.recoveryDir*c.dt*c.recoverySpeed:0);
 const lat=clamp(rawLat,-STEER_LIMIT,STEER_LIMIT);
 const bank=rawLat<-STEER_LIMIT||rawLat>STEER_LIMIT;
 if(!bank)s.bankLatch=0;
 const actualPace=pace<0&&s.u<=.00001?0:pace;
 const velocity=actualPace<0?c.reverse:actualPace>0?c.accelerate:c.drift;
 const rate=FUEL_RATES[s.fuelRateVersion===2?2:1];
 const drain=actualPace<0?rate.reverseDrain:actualPace>0?rate.accelDrain:rate.driftDrain;
 const u=clamp(s.u+velocity*c.dt,0,1.001);
 s.fuel=Math.max(0,s.fuel-drain*c.dt);
 const p=point(u,lat);
 let rock=null;
 if(bank&&!s.bankLatch&&!recovering){s.bankLatch=rawLat>0?1:-1;impact="bank";}
 else {
  rock=rocks.find(r=>!r.hit&&Math.hypot(p.x-r.x,p.z-r.z)<r.r+.72);
  if(rock){impact="rock";rock.hit=true;let dir=lat>=rock.lat?1:-1;
    if(Math.abs(lat+dir*2.7)>STEER_LIMIT)dir=-dir;
    s.recoveryDir=dir;s.recovery=c.recoveryTicks;}
 }
 if(impact){
  s.fuel=Math.max(0,s.fuel-c.impactFuel);s.stun=c.stunTicks;s.speed=0;s.impactSerial++;
  return {impact,collected};
 }
 s.u=u;s.lat=lat;s.speed=velocity;
 if(recovering)s.recovery--;
 for(const item of pickups){
  if(item.taken||Math.hypot(p.x-item.x,p.z-item.z)>=1.25)continue;
  if(item.kind==="fuel"&&fuelPickupForCircuit(s.round)===0)continue;
  item.taken=true;collected.push(item);
  if(item.kind==="fuel")s.fuel=Math.min(c.maxFuel,s.fuel+fuelPickupForCircuit(s.round));
  else s.film+=c.filmPickup;
 }
 return {impact,collected};
}
