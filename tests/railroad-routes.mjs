import assert from 'node:assert/strict';
import {RAILROAD_STATIONS,RAILROAD_ROUTES,railroadStation,railroadRoute,railroadDestinations,nearRailroadStation,railroadPavilionBlocks,railroadCameraRadius} from '../models/railroad/routes.js';
import {createRailroadJourney,railroadTravelFrame} from '../models/railroad/journey.js';
import {stationBlocks,stationPlazaBlocks} from '../models/fantasia-gardens/layout.js';
import {townSquareBlocks} from '../models/town-square/layout.js';
import {townSquareStreetscapeBlocks} from '../models/town-square/streetscape.js';
import {smallWorldContains,smallWorldObstacleBlocks} from '../models/small-world/layout.js';
import {importsExteriorBoxes} from '../models/small-world-imports/layout.js';
import {boxBlocks} from '../park-collision.js';
import {socialZone} from '../online/social-presence.js';
import {arrivalCameraRadius} from '../models/admission/arrival-camera.js';
import {fantasylandCameraRadius} from '../models/fantasyland/layout.js';
import {HIDDEN_MICKEY_TARGETS} from '../models/hidden-mickey/targets.js';
import {railroadStationBlocks,railroadPlatformLevel} from '../models/railroad/station-layout.js';
const main=railroadStation('main-street'),rear=railroadStation('fantasyland');
assert.equal(RAILROAD_STATIONS.length,4);assert.equal(RAILROAD_ROUTES.length,2);assert(railroadRoute(main.id,rear.id)&&railroadRoute(rear.id,main.id));assert(!railroadRoute(main.id,'frontierland'));assert(!railroadDestinations(main.id).find(s=>s.id==='discoveryland').available);
for(const p of [main.board,main.arrival]){assert(!stationBlocks(p.x,p.z)&&!stationPlazaBlocks(p.x,p.z)&&!townSquareBlocks(p.x,p.z)&&!townSquareStreetscapeBlocks(p.x,p.z));assert.equal(socialZone(p,true),'park');assert.equal(nearRailroadStation(p,main.zone,true)?.id,p===main.board?main.id:undefined);assert(!nearRailroadStation(p,main.zone,false));}
for(const p of [rear.board,rear.arrival]){assert(smallWorldContains(p.x,p.z)&&!smallWorldObstacleBlocks(p.x,p.z)&&!railroadPavilionBlocks(p.x,p.z));assert(!importsExteriorBoxes.some(b=>boxBlocks(b,p.x,p.z)));assert.equal(socialZone(p,true),'park');assert.equal(nearRailroadStation(p,rear.zone,true)?.id,p===rear.board?rear.id:undefined);}
// New raised platforms use height-aware boom clearance. Ground-level
// prompts are intentionally absent; arrivals disembark on the platform.
for(const station of [main,rear])assert(railroadCameraRadius(station.board.x,station.board.z,1.5*Math.PI-station.board.yaw,1.358,10,station.id,station.floor+1.5)>=3);
for(const t of HIDDEN_MICKEY_TARGETS)assert(!railroadPavilionBlocks(t.surfaceAnchor[0],t.surfaceAnchor[2]),t.id+' must stay unobstructed');
assert(railroadPlatformLevel(rear,rear.board.x,rear.board.z));assert(!railroadPavilionBlocks(rear.board.x,rear.board.z));assert(!nearRailroadStation(rear.arrival,main.zone,true));
for(const route of RAILROAD_ROUTES){assert.equal(railroadTravelFrame(route,0).stage,'boarding');assert.equal(railroadTravelFrame(route,2).stage,'departing');assert.equal(railroadTravelFrame(route,7).stage,'tunnel');assert(railroadTravelFrame(route,route.travelSeconds).done);assert.equal(railroadTravelFrame(route,route.travelSeconds).fade,1);assert(railroadTravelFrame(route,2.3,true).done);}
const micro=()=>new Promise(r=>setTimeout(r,0));
let zone='main-street',pos=main.arrival,disposed=0,finished=[],states=[],activateCalls=[],paint=()=>Promise.resolve(),fail=false,defer=null,invalid=false,prepareFail=false;
const make=()=>createRailroadJourney({
 getZone:()=>zone,canDepart:()=>true,snapshotOrigin:()=>({...pos}),prepareRide:async()=>{if(prepareFail)throw Error('broken carriage');return{update(){},render(){},dispose(){disposed++;}};},
 activateZone:async(next,ctx)=>{activateCalls.push([next,ctx.reason]);if(defer)await defer;if(fail){fail=false;throw Error('rear failed');}zone=next;return true;},
 validateArrival:()=>!invalid,placeArrival:s=>{pos=s.arrival;},restoreOrigin:(snapshot,actual,origin)=>{pos=actual===origin.zone?snapshot:railroadStation(actual).arrival;},
 onState:s=>states.push(s.phase),onFinish:r=>finished.push(r),paint:()=>paint(),reduceMotion:()=>true
});
const drive=async j=>{for(let i=0;i<30;i++)j.tick(.1);for(let i=0;i<5;i++)await micro();};
let j=make();assert(await j.start(main.id,rear.id));assert(!await j.start(main.id,rear.id));assert.equal(zone,main.zone);await drive(j);assert.equal(j.active,false);assert.equal(zone,rear.zone);assert.deepEqual(pos,rear.arrival);assert.equal(disposed,1);assert.equal(finished.at(-1).status,'arrived');assert.deepEqual(activateCalls.at(-1),[rear.zone,'arrival']);
assert(await j.start(rear.id,main.id));await drive(j);assert.equal(zone,main.zone);assert.deepEqual(pos,main.arrival);assert.equal(disposed,2);
assert(!await j.start(main.id,'frontierland'));assert(!await j.start(rear.id,main.id));
assert(await j.start(main.id,rear.id));assert(j.cancel());await micro();assert.equal(zone,main.zone);assert.equal(finished.at(-1).status,'cancelled');assert.equal(disposed,3);
fail=true;assert(await j.start(main.id,rear.id));await drive(j);assert.equal(zone,main.zone);assert.equal(finished.at(-1).status,'failed');assert.equal(disposed,4);
invalid=true;assert(await j.start(main.id,rear.id));await drive(j);assert.equal(zone,main.zone);assert.equal(finished.at(-1).status,'failed');assert.deepEqual(activateCalls.slice(-2),[[rear.zone,'arrival'],[main.zone,'rollback']]);invalid=false;
let resolveLoad;defer=new Promise(r=>resolveLoad=r);assert(await j.start(main.id,rear.id));for(let i=0;i<30;i++)j.tick(.1);await micro();assert.equal(j.state.phase,'loading');assert(j.cancel());assert.equal(j.state.cancelRequested,true);defer=null;resolveLoad();for(let i=0;i<5;i++)await micro();assert.equal(zone,main.zone);assert.equal(finished.at(-1).status,'cancelled');
prepareFail=true;assert(!await j.start(main.id,rear.id));assert.equal(j.active,false);assert.equal(finished.at(-1).status,'failed');
console.log('PASS existing reachable boarding/arrival positions, closed future destinations, canonical park presence, two-way transport, duplicate lock, cancellation before/during loading, failed preparation/zone/arrival rollback, exact ride cleanup.');
