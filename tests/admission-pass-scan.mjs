import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planAdmissionApproach,scanDuration,accessibleScanDuration} from '../models/admission/pass-scan.js';
import {admissionPosts,admissionLanes,admissionBlocks,gateLeafBlocks,atAdmission,hotel} from '../models/fantasia-gardens/layout.js';
import {guideLayout,guideBlocks} from '../models/park-guides/layout.js';
const staff=guideLayout.filter(g=>g.admissionStaff);
const blocked=(x,z)=>z<hotel.admissionZ+.5||admissionBlocks(x,z)||admissionLanes.some(l=>gateLeafBlocks(l,x,z,0))||guideBlocks(staff,x,z);
let tested=0;
for(let x=-6.5;x<=6.5;x+=.5)for(let z=49.8;z<56.7;z+=.35){
 if(!atAdmission(x,z)||blocked(x,z))continue;
 const plan=planAdmissionApproach({x,z},admissionPosts,blocked);
 assert(plan,JSON.stringify({x,z}));
 let prev={x,z};for(const point of plan.route){const d=Math.hypot(point.x-prev.x,point.z-prev.z);for(let t=0;t<1;t+=.01/Math.max(.01,d))assert(!blocked(prev.x+(point.x-prev.x)*t,prev.z+(point.z-prev.z)*t));prev=point;}
 assert(atAdmission(prev.x,prev.z));assert(prev.z>hotel.admissionZ+.5);tested++;
}
assert.equal(planAdmissionApproach({x:0,z:55},admissionPosts,()=>true),null);
const source=readFileSync(new URL('../game.js',import.meta.url),'utf8');
const controller=source.slice(source.indexOf('let admissionScan=null;'),source.indexOf('function showToast(message)'));
const run=new Function('assert','planAdmissionApproach','scanDuration','accessibleScanDuration','admissionPosts','atAdmission','blocked',`
const player={position:{x:0,y:0,z:55},rotation:{y:0}}, world={player,hasHotel:true,admission:{},camera:{attachControl(){},detachControl(){}},scene:{},avatarParts:{}};
let state={gateOpened:false},seated=null,interaction=null,heading=null,verticalVelocity=0,coins=250,created=0,disposed=0,frames=0,controls=true,indoor=false,peer=false,click;
const enterButton={addEventListener(_,f){click=f},classList:{add(){}}},canvas={focus(){}},el=()=>({classList:{add(){},remove(){}}}),prefs={motion:true},window={matchMedia:()=>({matches:false})};
const indoorRoom=()=>indoor,worldControlsAvailable=()=>controls&&!admissionScan,releaseAllControls=()=>{},showToast=()=>{},blocksWalking=blocked,roomForWorld=()=>'outdoor',multiplayer={blocksMove:()=>peer};
const createPassScan=()=>{created++;return {render(){frames++},dispose(){disposed++}}};
${controller}
function tick(n=1){for(let i=0;i<n;i++){advanceAdmissionScan(.05);renderAdmissionScan();}}
click();click();assert(admissionScan);assert(!state.gateOpened);tick(2);assert(!state.gateOpened);tick(200);assert(state.gateOpened);assert.equal(created,1);assert.equal(disposed,1);assert(frames>=8);assert.equal(coins,250);click();assert.equal(created,1);
state.gateOpened=false;player.position.z=95;click();assert.equal(admissionScan,null);player.position.z=55;indoor=true;click();assert.equal(admissionScan,null);indoor=false;player.position.y=1;click();assert.equal(admissionScan,null);player.position.y=0;
click();assert(admissionScan);peer=true;tick();assert.equal(admissionScan,null);assert(!state.gateOpened);peer=false;
interaction={guide:{admissionStaff:true},ready:true,closing:false};assert(requestAdmissionScan(true));tick(100);assert(!state.gateOpened);interaction=null;tick(200);assert(state.gateOpened);assert.equal(created,2);assert.equal(disposed,2);
return true;
`);assert(run(assert,planAdmissionApproach,scanDuration,accessibleScanDuration,admissionPosts,atAdmission,blocked));
console.log('PASS',tested,'valid admission-approach positions, no closed-gate crossing, real controller delayed completion, duplicate guards, collision abort, indoor/airborne/range guards and NPC request.');
