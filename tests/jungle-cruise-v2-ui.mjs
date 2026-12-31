import assert from "node:assert/strict";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
const {Window}=await import(process.env.HAPPY_DOM_MODULE?pathToFileURL(resolve(process.env.HAPPY_DOM_MODULE)).href:"happy-dom");
const win=new Window({url:"https://qa.example.test",width:390,height:844});
for(const k of ["document","navigator","localStorage","matchMedia","requestAnimationFrame","cancelAnimationFrame","PointerEvent","KeyboardEvent","Event","MouseEvent"]){
 const val=typeof win[k]==="function" && ['matchMedia','requestAnimationFrame','cancelAnimationFrame'].includes(k)?win[k].bind(win):win[k];
 Object.defineProperty(globalThis,k,{value:val,writable:true,configurable:true});
}
globalThis.window=win;
const {createSafariGame}=await import("../models/jungle-cruise/game-v2.js");
const {createJungleCruiseV2}=await import("../models/jungle-cruise/live-v2.js");
const {replay,buildPlan,riverCenter}=await import("../models/jungle-cruise/rules-v2.js");
const fixture=document.createElement('main');fixture.className='jcv2-app';document.body.append(fixture);
const look={gender:'female',hairStyle:'long curls',skin:'#865238',hair:'#241b18',outfitStyle:'fantasy royal coat',hat:'pirate tricorn',lanyardVisible:false};
let wall=100,worldState,worldUpdates=0,disposed=0,lastAppearance,starts=0,settles=0,aborts=0,exits=0,official=null;
const tick=()=>new Promise(r=>setTimeout(r,0));
function shim(canvas,opts){
 lastAppearance=opts.look;
 const crop={x:0,y:0,w:1600,h:900,zoom:1};
 canvas.getBoundingClientRect=()=>({left:0,top:0,width:800,height:450,right:800,bottom:450,x:0,y:0,toJSON(){}});
 return {compact:true,crop,update(s){worldState=s;worldUpdates++;},draw(){},setZoom(){},setInspection(){},skipperPortrait(){return null;},setLook(){},reset(){},dispose(){disposed++;},metrics(){return {worldUpdates};}};
}
const token='abc00000-0000-4000-8000-000000000001';
const game=await createSafariGame(fixture,{appearance:look,studio:null,quality:.65,seed:42,now:()=>wall,autoFrame:false,worldFactory:shim,parkSession:{
 start:async()=>{starts++;return {status:'started',token,seed:1,protocol:2,durationMs:720000};},
 finish:async(t,events,elapsed)=>{settles++;assert.equal(t,token);const r=replay(1,events,elapsed);assert.equal(r.status,'completed');official={status:'completed',score:r.score,elapsedMs:r.t,captured:r.captured,photosTaken:r.photosTaken,firstPinAwarded:true,coinsAwarded:r.score>=26000?100:25};return official;},
 abort:async t=>{assert.equal(t,token);aborts++;return {status:'aborted'};},
 leaderboard:async()=>[{nickname:"New skipper",score:83500}],legacyLeaderboard:async()=>[{nickname:"Classic skipper",score:45000}],exit:()=>{exits++;}
}});
assert.deepEqual(lastAppearance,look);
assert.equal(fixture.querySelector('[data-action="appearance"]'),null);
assert(fixture.querySelector('[data-action="practice"]'));assert(!fixture.querySelector('[data-action="shutter"]'));
fixture.querySelector('[data-action="scores"]').click();await tick();assert.match(fixture.textContent,/New skipper/);assert.match(fixture.textContent,/Classic skipper/);
fixture.querySelector('[data-action="menu"]').click();
fixture.querySelector('[data-action="start"]').click();await tick();assert.equal(starts,1);assert.equal(game.snapshot.seed,1);assert.equal(fixture.querySelector('.expedition-overlay').hidden,true);
const key=(name,type)=>win.dispatchEvent(new win.KeyboardEvent(type,{key:name,bubbles:true}));
let current=0,photoDone=false,plan=buildPlan(1);
const print=()=>console.log('UI state',game.snapshot.status,game.snapshot.t,game.snapshot.score,game.snapshot.captured,game.actions.length);
for(let i=0;i<14401&&game.snapshot.status==='running';i++){
 const s=game.snapshot,room=plan.rooms[s.roomIndex],x=s.boat.x*1000,lat=(s.boat.z-riverCenter(s.scene,s.boat.x))*1000;
 if(i%2===0){
  const ahead=room.props.filter(p=>x<=p.x+700&&x>=p.x-4700);
  let desired=0;const supply=ahead.find(p=>p.kind!=='rock'&&!s.props.find(q=>q.id===p.id)?.collected);
  const rock=ahead.find(p=>p.kind==='rock'&&Math.abs(p.offset)<2000&&p.x-x<3600&&!s.props.find(q=>q.id===p.id)?.hit);
  if(supply)desired=supply.offset;else if(rock)desired=(rock.offset>=0?-1:1)*2500;
  const error=desired-lat-s.boat.vz*250;const next=Math.abs(error)<150?0:error>0?100:-100;
  if(next!==current){if(current)key(current===100?'ArrowLeft':'ArrowRight','keyup');if(next)key(next===100?'ArrowLeft':'ArrowRight','keydown');current=next;}
 }
 if(s.canPhoto){
  const animal=s.animals.find(a=>!a.captured&&a.emerge>=.95&&a.ageMs<1350);
  if(animal){
   const c=fixture.querySelector('canvas'),p={pointerType:'touch',pointerId:55,button:0,clientX:animal.u/2,clientY:animal.v/2,bubbles:true,cancelable:true};
   const before=game.snapshot.photosTaken;c.dispatchEvent(new win.PointerEvent('pointerdown',p));assert.equal(game.snapshot.photosTaken,before);
   c.dispatchEvent(new win.PointerEvent('pointerup',p));assert.equal(game.snapshot.photosTaken,before+1);photoDone=true;
   c.dispatchEvent(new win.PointerEvent('pointerup',p));assert.equal(game.snapshot.photosTaken,before+1);
  }
 }
 wall+=50;game.frame(wall,false);
 if(i===10){fixture.querySelector('[data-action="pause"]').click();const pausedAt=game.snapshot.t;wall+=500;game.frame(wall,false);assert.equal(game.snapshot.t,pausedAt);fixture.querySelector('[data-action="resume"]').click();}
}
await tick();await tick();print();assert(photoDone);assert.equal(game.snapshot.status,'completed');assert.equal(settles,1);
assert.match(fixture.textContent,/verified and saved/);assert.match(fixture.textContent,/Safari pin unlocked/);assert.equal(official.score,game.snapshot.score);
assert.equal(game.snapshot.score>26000,true);
fixture.querySelector('[data-action="menu"]').click();fixture.querySelector('[data-action="practice"]').click();await tick();assert.equal(starts,1);assert.equal(game.snapshot.t,0);
fixture.querySelector('[data-action="exit"]').click();assert.match(fixture.textContent,/Return to the dock/);fixture.querySelector('[data-action="exit-confirm"]').click();assert.equal(exits,1);game.dispose();assert.equal(aborts,0);
fixture.remove();
let opened=0,closed=0;const host=document.createElement('main'),park=document.createElement('button');park.textContent='Park controls';host.append(park);document.body.append(host);
const adapter=createJungleCruiseV2({host,appearance:()=>look,studio:()=>null,quality:()=>.65,ranked:()=>true,start:async()=>({status:'started',token,seed:2}),finish:async()=>{},abort:async t=>{assert.equal(t,token);aborts++;return {status:'aborted'};},leaderboard:async()=>[],legacyLeaderboard:async()=>[],onOpen:()=>opened++,onClose:()=>closed++,worldFactory:shim});
adapter.open();await new Promise(r=>setTimeout(r,80));assert.equal(adapter.isOpen(),true);assert.equal(park.inert,true);assert.equal(host.querySelector('.jc-v2-overlay').hidden,false);
host.querySelector('[data-action="start"]').click();await tick();adapter.close();await tick();assert.equal(adapter.isOpen(),false);assert.equal(park.inert,false);assert.equal(host.querySelector('.jc-v2-overlay').hidden,true);assert.equal(aborts,1);assert.equal(opened,1);assert.equal(closed,1);assert.equal(disposed,2);
await win.happyDOM.close();
console.log("PASS live dock bridge, selected avatar, actual input/event log, touch-on-release and duplicate protection, pause, authenticated seed, completed replay and confirmed receipt, separate classic/V2 boards, no-practice reward, cancellation/inert restore");
