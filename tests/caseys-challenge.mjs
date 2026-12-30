import assert from 'node:assert/strict';
import {biteMarker,evaluateCaseysBites,CASEYS_TARGET,CASEYS_STRIKES,CASEYS_BITE_DELAY,CASEYS_LIMIT,CASEYS_GOAL,CASEYS_CHALLENGE_COST} from '../models/caseys/challenge.js';
assert.equal(CASEYS_GOAL,15);assert.equal(CASEYS_CHALLENGE_COST,100);
for(const seed of [1,7,42,111,1000000,999998]){
 const hit=(r,i,want)=>{let t=r.start;for(;t<=r.start+2500;t++){const {marker,center}=biteMarker(seed,i,r.perfect,t,r.start);if((Math.abs(marker-center)<=105)===want)return {t};}throw Error('no timing window');};
 let bites=[],round=evaluateCaseysBites(seed,bites);
 for(let i=0;i<CASEYS_TARGET;i++){bites.push(hit(round,i,true));round=evaluateCaseysBites(seed,bites);assert.equal(round.perfect,i+1);}
 assert.equal(round.status,'completed');assert.equal(evaluateCaseysBites(seed,[...bites,{t:bites.at(-1).t+CASEYS_BITE_DELAY}]),null);
 bites=[];round=evaluateCaseysBites(seed,bites);
 for(let i=0;i<CASEYS_STRIKES;i++){bites.push(hit(round,i,false));round=evaluateCaseysBites(seed,bites);assert.equal(round.strikes,i+1);}
 assert.equal(round.status,'failed');assert.equal(evaluateCaseysBites(seed,[...bites,{t:bites.at(-1).t+CASEYS_BITE_DELAY}]),null);
 bites=[];round=evaluateCaseysBites(seed,bites);
 for(const want of [false,true,true,false,true,true,true]){bites.push(hit(round,bites.length,want));round=evaluateCaseysBites(seed,bites);}
 assert.equal(round.status,'completed');assert.equal(round.strikes,2);assert.equal(round.perfect,5);
 assert.equal(evaluateCaseysBites(seed,[{t:0},{t:649}]),null);assert.equal(evaluateCaseysBites(seed,[{t:CASEYS_LIMIT+1}]),null);
 assert.equal(evaluateCaseysBites(seed,[{t:1.5}]),null);
}
console.log('PASS six seeds: five perfect bites, three misses, mixed round, cooldown, limit and terminal replay protection.');
