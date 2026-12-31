import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as j from '../models/jungle-cruise/rules-v2.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const summary=p=>({status:p.status,t:p.t,finishedAt:p.finishedAt,roomIndex:p.roomIndex,score:p.score,captured:p.captured,
 film:p.film,fuel:p.fuel,fuelPercent:p.fuelPercent,collisions:p.collisions,supplies:p.supplies,photosTaken:p.photosTaken,
 transitionCount:p.transitionCount});
function legalPlayer(seed,{shoot=true,steer=true,late=true,hold=false}={}){
 const run=j.createRun(seed),events=[];
 while(run.status==='running'){
  const s=j.snapshot(run);
  if(shoot&&s.canPhoto){
   for(const a of s.animals){
    if(!a.visible||a.captured||a.emerge<.8)continue;
    const pre=j.previewPhoto(run,a.u,a.v);
    if(pre.candidate?.grade==='Flawless'){
     const e={kind:'photo',t:run.t,u:a.u,v:a.v};j.applyAction(run,e);events.push(e);break;
    }
   }
  }
  if(steer&&run.t-run.lastDrive>=j.DRIVE_INTERVAL){
   const cur=s.boat,rc=j.riverCenter(s.scene,cur.x),lat=cur.z-rc,w=j.SCENE_LAYOUTS[s.scene].halfWidth;
   let desired=0;
   const supplies=s.props.filter(p=>!p.collected&&p.kind!=='rock'&&p.x>=cur.x-.6&&p.x<cur.x+9).sort((a,b)=>a.x-b.x);
   if(supplies.length)desired=supplies[0].z-j.riverCenter(s.scene,supplies[0].x);
   const hazards=s.props.filter(p=>p.kind==='rock'&&!p.hit&&p.x>=cur.x-.4&&p.x<cur.x+5).sort((a,b)=>a.x-b.x);
   if(hazards.length){
    const p=hazards[0],off=p.z-j.riverCenter(s.scene,p.x),safe=p.radius+.9;
    if(Math.abs(desired-off)<safe||Math.abs(lat-off)<safe&&p.x-cur.x<2.4)desired=off>=0?off-safe-.3:off+safe+.3;
   }
   desired=clamp(desired,-w+.85,w-.85);
   const input=clamp(Math.round((desired-lat)*65/10)*10,-100,100)||0;
   let throttle=0;
   // Slow near the exit for late wildlife on cruises two/three.
   if(late&&s.scene!=='dock'&&cur.x>26&&s.animals.some(a=>!a.captured&&a.ageMs<2100))
    throttle=cur.x>30.4?-68:cur.x>28.6?-45:-28;
   // Exercise wall-clock cap with legal repeated slow-downs, not time injection
   // or edits to the replay simulation state.
   if(hold&&[1,4,7,10,13,16].includes(s.roomIndex)&&cur.x>13.5&&cur.x<16&&s.sceneElapsedMs<76000)
    throttle=-67;
   if(input!==run.steer||throttle!==run.throttle){
    const e={kind:'drive',t:run.t,steer:input,throttle};j.applyAction(run,e);events.push(e);
   }
  }
  j.advanceRun(run,run.t+j.STEP_MS);
 }
 const final=j.replay(seed,events,run.t);
 assert.deepEqual(summary(final),summary(j.snapshot(run)),'exact incremental/replay parity');
 return {run,events,final};
}
function toFirstAnimal(seed=123){
 const r=j.createRun(seed);
 while(r.roomIndex===0&&r.status==='running')j.advanceRun(r,r.t+j.STEP_MS);
 assert.equal(j.snapshot(r).scene,'elephant');
 let a;
 while(r.status==='running'){
  let s=j.snapshot(r);a=s.animals.find(x=>x.visible&&x.emerge>=.85);
  if(a)break;
  j.advanceRun(r,r.t+j.STEP_MS);
 }
 assert(a);return {r,a};
}

// Layout/projection contract is consistent at every seam and habitat.
for(const scene of j.SCENE_IDS){
 const def=j.SCENE_LAYOUTS[scene],cam=j.cameraForScene(scene),cx=def.length/2;
 assert.equal(j.riverCenter(scene,0),0);assert.equal(j.riverCenter(scene,def.length),0);
 assert.equal(j.bankY(scene,def.length/2,j.riverCenter(scene,def.length/2)),0);
 assert.equal(cam.orthoWidth/cam.orthoHeight,16/9);
 assert.deepEqual(j.projectPhoto(scene,cx,1.1,0),{u:800,v:450});
 for(let x=0;x<=def.length;x+=1){
  const q=j.projectPhoto(scene,x,0,j.riverCenter(scene,x));
  assert(q.u>=0&&q.u<=1600&&q.v>=0&&q.v<=900);
  const z=j.riverCenter(scene,x);
  assert.equal(j.bankY(scene,x,z+def.halfWidth+2),.55);
 }
 for(const h of j.HABITATS[scene]){
  const z=j.riverCenter(scene,h.x)+h.offset,y=h.perchY??(h.water?0:j.bankY(scene,h.x,z));
  assert(h.water?Math.abs(h.offset)<def.halfWidth:Math.abs(h.offset)>def.halfWidth);
  const p=j.projectPhoto(scene,h.x,y+j.SPECIES[h.species].aimY,z);
  assert(p.u>45&&p.u<1555&&p.v>30&&p.v<870,scene+' habitat within viewfinder');
 }
}
// Optional actual Babylon matrix parity, used in the authoring environment.
if(process.env.BABYLON_JS){
 const B=createRequire(import.meta.url)(process.env.BABYLON_JS);
 const engine=new B.NullEngine({renderWidth:j.FRAME_WIDTH,renderHeight:j.FRAME_HEIGHT}),sc=new B.Scene(engine);
 try{
  for(const scene of j.SCENE_IDS){
   const c=j.cameraForScene(scene),cam=new B.FreeCamera('cam',new B.Vector3(c.position.x,c.position.y,c.position.z),sc);
   cam.setTarget(new B.Vector3(c.target.x,c.target.y,c.target.z));cam.mode=B.Camera.ORTHOGRAPHIC_CAMERA;
   for(const k of ['orthoLeft','orthoRight','orthoTop','orthoBottom'])cam[k]=c[k];
   sc.activeCamera=cam;cam.getViewMatrix(true);cam.getProjectionMatrix(true);
   const mat=cam.getTransformationMatrix(),vp=new B.Viewport(0,0,j.FRAME_WIDTH,j.FRAME_HEIGHT);
   for(let x=0;x<=j.SCENE_LAYOUTS[scene].length;x+=1)
    for(let z=-8;z<=8;z++)for(let y of [0,.55,1.3,3]){
     const q=B.Vector3.Project(new B.Vector3(x,y,z),B.Matrix.Identity(),mat,vp),p=j.projectPhoto(scene,x,y,z);
     assert(Math.abs(q.x-p.u)<=.51&&Math.abs(q.y-p.v)<=.51,'actual Babylon projection agreement');
    }
   cam.dispose();
  }
  console.log('PASS actual Babylon camera projection <0.51 logical pixels across all six rooms');
 }finally{engine.dispose();}
}

const seeds=[1,17,123,456,987654,20261231,2147483646];
for(let seed=1;seed<=64;seed++){
 const p=j.buildPlan(seed),ids=new Set();
 assert.equal(p.rooms.length,18);assert.equal(p.animalCount,75);assert.equal(p.maxScore,83500);
 assert.deepEqual(j.buildPlan(seed),p);
 for(const r of p.rooms){
  const l=j.SCENE_LAYOUTS[r.scene];
  assert.equal(r.scene,j.SCENE_IDS[r.roomIndex%6]);assert.equal(r.lap,Math.floor(r.roomIndex/6));
  assert.equal(r.animals.length,r.scene==='dock'?0:4+r.lap);
  for(const a of r.animals){
   assert(!ids.has(a.id));ids.add(a.id);
   assert(a.open%50===0&&a.close>a.open&&a.close<=30000);
  }
  for(const a of r.props){
   assert(!ids.has(a.id));ids.add(a.id);
   assert(Math.abs(a.offset)+a.radius+150<l.halfWidth*1000,'props in water');
  }
 }
}
console.log('PASS 64 seeded room/animal/prop plans, 75 animals and invariant 83,500 cap');

const fixtures={protocol:2,stepMs:50,scoreMax:83500,
 neutral:[],strong:[],mixed:[],invalid:[]};
for(const seed of seeds){
 const result=j.replay(seed,[],j.MAX_DURATION_MS);
 assert.equal(result.status,'completed');assert(result.t>=360000&&result.t<=420000);
 assert.equal(result.score,0);assert.equal(result.transitions.length,19);
 assert.deepEqual(result.transitions.slice(0,18).map(x=>x.scene),Array.from({length:18},(_,i)=>j.SCENE_IDS[i%6]));
 assert.equal(result.scene,'dock');assert.equal(result.cruise,3);
 assert(result.fuel>0&&result.fuel<=j.MAX_FUEL);
 fixtures.neutral.push({seed,elapsed:j.MAX_DURATION_MS,expected:summary(result)});
 const full=legalPlayer(seed);
 assert.equal(full.final.status,'completed');assert(full.final.t>=395000&&full.final.t<=455000);
 assert.equal(full.final.score,83500,'maximum achievable with legal aiming/boat input');
 assert.equal(full.final.captured,75);
 assert.equal(full.final.captureLog.filter(x=>x.grade==='Flawless').length,75);
 assert.equal(new Set(full.final.captureLog.map(x=>x.id)).size,75);
 assert(full.final.film>0&&full.final.fuel>0);
 assert(full.final.events===undefined);
 // Keep first two complete legal streams as cross-language fixtures.
 if(fixtures.strong.length<2)fixtures.strong.push({seed,elapsed:full.final.t,events:full.events,expected:summary(full.final),
  transitions:full.final.transitions,captureLog:full.final.captureLog,supplyLog:full.final.supplyLog,collisionLog:full.final.collisionLog});
 console.log('PASS seed',seed,'neutral',result.t,'ms, skilled replay',full.final.t,'ms',full.final.score,'points',full.events.length,'actions');
}
// Photographing skill alone is not enough without steering to film resources.
const limited=legalPlayer(123,{steer:false,shoot:true,late:false});
assert.equal(limited.final.status,'completed');assert(limited.final.score>=35000&&limited.final.score<60000);
assert.equal(limited.final.film,0);assert(limited.final.captured<75);
fixtures.mixed.push({seed:123,elapsed:limited.final.t,events:limited.events,expected:summary(limited.final)});
console.log('PASS fuel/film strategy distinction: unsteered centered photography',limited.final.score,'points');

const focused=toFirstAnimal();
const {r,a}=focused,dt=r.t;
const pre=j.previewPhoto(r,a.u,a.v);assert(pre.ready&&pre.focused&&pre.candidate?.grade==='Flawless');
const clean=j.applyAction(r,{kind:'photo',t:dt,u:a.u,v:a.v});
assert.equal(clean.points,1000);assert.equal(r.score,1000);assert.equal(r.film,20);
assert.throws(()=>j.applyAction(r,{kind:'photo',t:dt,u:a.u,v:a.v}),/invalid photograph/);
j.advanceRun(r,dt+400);
assert(!j.previewPhoto(r,a.u,a.v).candidate,'captured subject cannot reward twice');
const duplicate=j.applyAction(r,{kind:'photo',t:r.t,u:a.u,v:a.v});
assert.equal(duplicate.points,0);assert.equal(duplicate.grade,'Miss');assert.equal(r.film,19);assert.equal(r.score,1000);

const shifted=toFirstAnimal();
const p=shifted.a;const badly=j.previewPhoto(shifted.r,p.u+58,p.v+25);
assert(badly.candidate&&badly.candidate.points>0&&badly.candidate.points<1000&&!badly.focused);
const partial=j.applyAction(shifted.r,{kind:'photo',t:shifted.r.t,u:p.u+58,v:p.v+25});
assert(partial.points>0&&partial.points<1000);
const miss=toFirstAnimal(),missed=j.applyAction(miss.r,{kind:'photo',t:miss.r.t,u:0,v:0});
assert.equal(missed.points,0);assert.equal(miss.r.film,20);
console.log('PASS red centered aim, grading, missed/duplicate photo consumes film, cooldown');

// Reverse and speeds affect travel; no backwards crossing or repeated supplies.
let rev=j.createRun(77);j.advanceRun(rev,2500);const rx=j.snapshot(rev).boat.x;
j.applyAction(rev,{kind:'drive',t:2500,steer:0,throttle:-100});j.advanceRun(rev,6000);
assert(j.snapshot(rev).boat.x<rx);
j.advanceRun(rev,20000);assert.equal(j.snapshot(rev).roomIndex,0);assert.equal(j.snapshot(rev).boat.x,.25);
const fast=j.replay(77,[{kind:'drive',t:0,steer:0,throttle:100}],j.MAX_DURATION_MS);
const coast=j.replay(77,[],j.MAX_DURATION_MS);
assert(fast.t<coast.t&&fast.fuel<coast.fuel,'boost cuts sightseeing time and consumes more fuel per distance');
const shore=j.replay(77,[{kind:'drive',t:0,steer:100,throttle:-67}],j.MAX_DURATION_MS);
assert.equal(shore.status,'stalled');assert(shore.collisionLog.some(x=>x.kind==='shore'));
for(let i=1;i<shore.collisionLog.length;i++)assert(shore.collisionLog[i].t-shore.collisionLog[i-1].t>=1200);
fixtures.mixed.push({seed:77,elapsed:j.MAX_DURATION_MS,events:[{kind:'drive',t:0,steer:100,throttle:-67}],expected:summary(shore)});
fixtures.mixed.push({seed:77,elapsed:j.MAX_DURATION_MS,events:[{kind:'drive',t:0,steer:0,throttle:100}],expected:summary(fast)});
const timed=legalPlayer(1,{shoot:false,hold:true});
assert.equal(timed.final.status,'timeout');assert.equal(timed.final.t,j.MAX_DURATION_MS);assert(timed.final.fuel>0);
fixtures.mixed.push({seed:1,elapsed:timed.final.t,events:timed.events,expected:summary(timed.final)});
console.log('PASS actual reverse, neutral/boost economy, shore hits and hard 12m clock cap');

const noFilm=j.createRun(1);
for(let i=0;i<21;i++)j.applyAction(noFilm,{kind:'photo',t:400*i,u:0,v:0});
assert.equal(noFilm.film,0);
assert.throws(()=>j.applyAction(noFilm,{kind:'photo',t:8400,u:0,v:0}),/no film/);
const invalid=[
 {seed:0,elapsed:100,events:[]},{seed:2147483647,elapsed:100,events:[]},
 {seed:1,elapsed:100,events:[{kind:'drive',t:25,steer:0,throttle:0}]},
 {seed:1,elapsed:100,events:[{kind:'drive',t:0,steer:101,throttle:0}]},
 {seed:1,elapsed:100,events:[{kind:'drive',t:0,steer:0,throttle:0,score:99999}]},
 {seed:1,elapsed:100,events:[{kind:'drive',t:0,steer:0,throttle:0},{kind:'drive',t:50,steer:100,throttle:0}]},
 {seed:1,elapsed:100,events:[{kind:'photo',t:0,u:0,v:-1}]},
 {seed:1,elapsed:100,events:[{kind:'photo',t:0,u:800,v:450,id:3}]},
 {seed:1,elapsed:100,events:[{kind:'photo',t:0,u:800,v:450},{kind:'photo',t:100,u:800,v:450}]},
 {seed:1,elapsed:100,events:[{kind:'drive',t:150,steer:0,throttle:0}]},
 {seed:1,elapsed:500,events:[{kind:'drive',t:200,steer:0,throttle:0},{kind:'photo',t:100,u:0,v:0}]},
 {seed:1,elapsed:j.MAX_DURATION_MS,events:[{kind:'photo',t:700000,u:0,v:0}]},
 {seed:1,elapsed:125,events:[]},
 {seed:1,elapsed:j.MAX_DURATION_MS,events:Array.from({length:22},(_,i)=>({kind:'photo',t:400*i,u:0,v:0}))}
];
for(const c of invalid){assert.equal(j.tryReplay(c.seed,c.events,c.elapsed),null);fixtures.invalid.push(c);}
console.log('PASS',invalid.length,'malformed, out-of-bounds, time-travel, forged score/identity, no-film/post-completion rejections');
const fixtureURL=new URL('./fixtures/jungle-v2-protocol.json',import.meta.url);
if(process.env.UPDATE_FIXTURES==='1'){
 fs.mkdirSync(new URL('./fixtures/',import.meta.url),{recursive:true});
 fs.writeFileSync(fixtureURL,JSON.stringify(fixtures)+'\n');
}else{
 const expected=JSON.parse(fs.readFileSync(fixtureURL,'utf8'));
 assert.deepEqual(fixtures,expected,'durable exact protocol fixtures');
}
console.log('PASS all Jungle Cruise V2 deterministic tests');
