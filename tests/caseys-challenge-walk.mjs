import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planCaseysWalk,stepCaseysWalk,clearCaseysSegment,caseysTerraceRoutes} from '../models/caseys/challenge-walk.js';
import {caseysRoom,caseysReturn,caseysBlocks,nearCaseysExit,nearCaseysEntry,caseysExitGoals,caseysWalkBounds,facingCaseysExit} from '../models/caseys/layout.js';
import {terraceSeats,terraceBlocks,peerAtTerraceSeat} from '../models/caseys/terrace-layout.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {streetGroundBlocks} from '../models/main-street/street-ground.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {standPosition,seatPosition,nearestSeat,boxBlocks,circleBlocks,promenadeBoxes,promenadeCircles} from '../park-collision.js';
const outdoor=(x,z)=>parkBoundaryBlocks(x,z,.34,true)||mainStreetFacadeBlocks(x,z)||streetGroundBlocks(x,z)||arcadeBlocks(x,z)||castleApproachBlocks(x,z,.34,true)||terraceBlocks(x,z)||terraceSeats.some(b=>boxBlocks(b,x,z))||promenadeCircles.some(b=>circleBlocks(b,x,z))||promenadeBoxes.some(b=>boxBlocks(b,x,z));
const bounds={minX:5,maxX:32,minZ:-65,maxZ:-38};
for(const bench of terraceSeats){
 const g={...standPosition(bench,0),bench,slot:0};
 assert(!outdoor(g.x,g.z));
 assert(clearCaseysSegment(g,seatPosition(bench,0),terraceBlocks));
 const plan=planCaseysWalk(caseysReturn,[g],outdoor,bounds,{maxPath:36,preferred:caseysTerraceRoutes});
 assert(plan,bench.id);
 let pos={...caseysReturn},route=plan.route.slice(),i=0;
 while(route.length&&i++<500){const next=stepCaseysWalk(pos,route,.05,3.5,outdoor);assert.notEqual(next.status,'blocked',bench.id);pos={x:next.x,z:next.z};if(next.status==='waypoint')route.shift();}
 assert.equal(route.length,0);assert.equal(nearestSeat(terraceSeats,pos.x,pos.z,outdoor)?.bench.id,bench.id);
}
let checked=0;
for(let x=205;x<=215;x+=.5)for(let z=-.9;z<=.2;z+=.2){
 if(caseysBlocks(x,z)||Math.hypot(x-210,z+4)>4.1)continue;
 const plan=planCaseysWalk({x,z},caseysExitGoals,caseysBlocks,caseysWalkBounds,{maxPath:24});
 assert(plan);assert(nearCaseysExit(plan.goal.x,plan.goal.z));checked++;
}
assert.equal(planCaseysWalk(caseysReturn,[],outdoor,bounds),null);
assert.equal(stepCaseysWalk(caseysReturn,[{x:12.5,z:-46}],.05,3.5,outdoor,()=>true).status,'blocked');
// Run the real extracted game controller and normal Casey room transition;
// only WebGL rendering, backend RPCs and DOM focus are mocked.
const source=readFileSync(new URL('../game.js',import.meta.url),'utf8');
const controller=source.slice(source.indexOf('var caseysChallengeUI=null'),source.indexOf('const replyAvailable='));
const door=source.slice(source.indexOf('function toggleCaseys('),source.indexOf('caseysButton?.addEventListener'));
const run=new Function('assert','planCaseysWalk','stepCaseysWalk','clearCaseysSegment','caseysTerraceRoutes','caseysRoom','caseysReturn','caseysBlocks','nearCaseysExit','nearCaseysEntry','caseysExitGoals','caseysWalkBounds','facingCaseysExit','terraceSeats','terraceBlocks','peerAtTerraceSeat','standPosition','seatPosition','nearestSeat','outdoor',`
let data={peers:[]},peersBlock=false,charged=0,exits=0,controls=0,toast='',panelOpens=0,callback=null;
let seated=null,interaction=null,heading=null,verticalVelocity=0,jumpQueued=false,caseysFoodPending=false,onlineMode=true,prefs={motion:true},onlineUserId='fixture';
const state={coins:1000,gateOpened:true},player={position:{x:210,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}},rotation:{y:0}},camera={target:{set(){}},getViewMatrix(){}};
const world={player,camera,caseys:{inside:true,root:{setEnabled(){}},cameraBackup:{radius:4,alpha:1,beta:1,lower:1,upper:10,lowerBeta:1,upperBeta:2,fogMode:2,rotation:0}},caseysTerrace:{},avatarParts:{canSit:true},parkGuides:[],scene:{}};
const multiplayer={blocksMove(){return peersBlock},getState(){return {data}}},worldControlsAvailable=()=>!caseysChallengeActive()&&!interaction;
const blocksWalking=(x,z)=>world.caseys.inside?caseysBlocks(x,z):outdoor(x,z);
const roomForWorld=()=>world.caseys.inside?'caseys':null;
const nearbySeat=()=>nearestSeat(terraceSeats.filter(b=>freeCaseysChair(b)),player.position.x,player.position.z,blocksWalking);
const releaseAllControls=()=>{controls++},showToast=t=>{toast=t},canvas={focus(){}},el=()=>({}),caseysButton={classList:{add(){}}};
const leaveInteraction=()=>{interaction=null},guideInRange=()=>true,standUp=()=>{seated=null;return true};
const endShopFollow=()=>{},finishShopExit=()=>{exits++},coveredCamera=null;
const onlineCall=fn=>fn(),acceptProfile=()=>true,account={caseysChallengeStart(){charged++;return {status:'started'}},caseysChallengeFinish(){},caseysChallengeAbort(){},caseysChallengeProgress(){}};
const createCaseysChallenge=opts=>{callback=opts;let open=false;return {isOpen:()=>open,open:()=>{open=true;panelOpens++;return Promise.resolve()},close(){open=false},dispose(){open=false}}};
const createCaseysEating=()=>null;
${door}
${controller}
function reset(){world.caseys.inside=true;player.position.set(210,0,0);interaction={ready:true,closing:false,guide:{caseys:true}};seated=null;caseysAutoWalk=null;caseysChallengeQueued=false;caseysChallengeUI?.dispose();peersBlock=false;data={peers:[]};}
function ticks(){for(let i=0;i<500&&caseysChallengeActive()&&!caseysChallengeUI?.isOpen();i++){advanceCaseysChallengeWalk(.05);updateCaseysChallenge(.05);}}
reset();launchCaseysChallenge();assert(caseysAutoWalk);assert.equal(charged,0);ticks();assert.equal(exits,1);assert(!world.caseys.inside);assert(seated.bench.terrace);assert.equal(player.position.x,seated.bench.x);assert.equal(player.position.z,seated.bench.z);assert.equal(player.rotation.y,seated.bench.yaw);assert.equal(panelOpens,1);assert.equal(charged,0);callback.start('fixture');assert.equal(charged,1);caseysChallengeUI.close();
reset();launchCaseysChallenge();peersBlock=true;ticks();assert(!caseysAutoWalk);assert(world.caseys.inside);assert.equal(charged,1);assert.match(toast,/blocked/);
reset();data={peers:terraceSeats.map((b,i)=>({id:'peer'+i,position:{x:b.x,y:0,z:b.z},yaw:b.yaw}))};launchCaseysChallenge();ticks();assert(!caseysAutoWalk);assert(!world.caseys.inside);assert.equal(charged,1);assert.match(toast,/No accessible terrace chair/);
reset();launchCaseysChallenge();abortCaseysAutoWalk('Walk cancelled.');assert(!caseysChallengeActive());assert.equal(charged,1);assert.match(toast,/No hot dog was charged/);
return true;
`);
assert(run(assert,planCaseysWalk,stepCaseysWalk,clearCaseysSegment,caseysTerraceRoutes,caseysRoom,caseysReturn,caseysBlocks,nearCaseysExit,nearCaseysEntry,caseysExitGoals,caseysWalkBounds,facingCaseysExit,terraceSeats,terraceBlocks,peerAtTerraceSeat,standPosition,seatPosition,nearestSeat,outdoor));
console.log('PASS all eight real terrace chairs, '+checked+' interior starting points, actual controller and door transition, peer collision, all chairs taken, cancel and no charge before explicit start.');
