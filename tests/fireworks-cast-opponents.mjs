import assert from "node:assert/strict";
import {makeCastField,displayCast,verifiedCastRound} from "../models/fireworks/cast-opponents.js";
import {FIREWORKS_MAX_SCORE} from "../models/fireworks/rules-v4.js";
import {guideLayout} from "../models/park-guides/layout.js";
import {caseysAttendant} from "../models/caseys/attendant.js";
const known=new Set([...guideLayout,caseysAttendant].map(g=>g.name));
let cases=0;
for(const seed of [1,9,3201,193288,2147483646,...Array.from({length:95},(_,i)=>i*8731+17)]){
 const full=makeCastField(seed,1);
 assert.equal(full.length,7);
 for(let count=1;count<=8;count++){
  const field=makeCastField(seed,count);
  assert.deepEqual(field,full.slice(0,8-count));
  assert.equal(new Set(field.map(c=>c.id)).size,field.length);
  assert(field.every(c=>known.has(c.nickname)&&c.isNPC===true));
  assert(field.every(c=>c.checkpointScores.length===10&&c.checkpointScores.every((n,i,a)=>n>=0&&n<=FIREWORKS_MAX_SCORE&&(!i||n>=a[i-1]))));
  const real=Array.from({length:count},(_,i)=>({id:"guest-"+i,status:"joined",submittedRound:i%2?1:2}));
  const cut=verifiedCastRound(real,2);assert.equal(cut,count===1?2:1);
  assert.equal(verifiedCastRound([...real].reverse(),2),cut);
  const projected=displayCast(field,cut);assert.equal(real.length+projected.length,8);
  assert(projected.every((p,i)=>p.isNPC&&!p.isSelf&&p.score===field[i].checkpointScores[cut]&&!p.checkpointScores&&!p.token&&!p.userId));
  assert(displayCast(field,-1).every(p=>p.score===0));
  assert(displayCast(field,9,{final:true}).every((p,i)=>p.score===field[i].checkpointScores[9]&&p.status==="finished"));
  // Departed guests remain seats; they don't delay other guests' standings.
  if(count>1){real[1].status="left";assert.equal(field.length,8-count);assert.equal(real.length+field.length,8);}
  cases++;
 }
}
assert.deepEqual(makeCastField(1,8),[]);
assert.equal(verifiedCastRound([{status:"left",submittedRound:0}],9),-1);
console.log("PASS "+cases+" cast roster/seed combinations, deterministic scores and waves, full real lobby, departures and no account IDs or tokens.");
