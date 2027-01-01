// Exact resource-scope proof using the three actual original park builders.
// Front-only assets are released; stateful/async/shared assets and the
// surviving Hidden Mickey marker root are not part of these scopes.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';
import {createFrontStaticLifecycle} from '../models/railroad/front-static-runtime.js';
import {captureFrontScenery,createFantasylandStreaming} from '../models/fantasyland/zone-runtime.js';
import {buildRailwayDetail} from '../models/admission/railway-detail.js';
import {buildTownSquareStreetscape,prepareTownSquareStreetscapeShared} from '../models/town-square/streetscape.js';
import {buildMainStreetArcades} from '../models/main-street/arcades.js';
import {buildHiddenMickeyMarkers,refreshHiddenMickeyMarkers,photoLineVisible,hiddenMickeyMarkers} from '../models/hidden-mickey/markers.js';
import {evaluatePhoto} from '../models/hidden-mickey/framing.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {buildFantasylandRailroadStation} from '../models/railroad/stations.js';
import {createRailroadJourney} from '../models/railroad/journey.js';
import {railroadStation} from '../models/railroad/routes.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const g={addColorStop(){}};const ctx=new Proxy({}, {get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>g:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
globalThis.window={matchMedia:()=>({matches:true}),addEventListener(){},removeEventListener(){}};
const eng=new B.NullEngine(),scene=new B.Scene(eng);scene.metadata={vkLowMemory:true};
const shared=new B.TransformNode('castle-shared',scene),keep=B.MeshBuilder.CreateBox('shared-castle-stone',{},scene);keep.parent=shared;keep.position.z=-83;const common=new B.StandardMaterial('shared-castle-material',scene);keep.material=common;
const commonTex=new B.DynamicTexture('shared-castle-texture',64,scene,false);common.diffuseTexture=commonTex;
const player=new B.TransformNode('player',scene);B.MeshBuilder.CreateBox('player-body',{},scene).parent=player;
const sharedPlaque=prepareTownSquareStreetscapeShared(scene),sharedPlaqueTexture=sharedPlaque.diffuseTexture;const owned=createFrontStaticLifecycle(scene);let failArcade=false;
const roots={streetscape:owned.add('streetscape',()=>buildTownSquareStreetscape(scene,null)),arcades:owned.add('arcades',()=>{if(failArcade)throw Error('simulated arcade rebuild failure');return buildMainStreetArcades(scene,null);}),railway:owned.add('railway',()=>buildRailwayDetail(scene,null,{boarding:true}))};
const markers=buildHiddenMickeyMarkers(scene,'front',{player,settle:false}),originalMarkers=markers.getChildMeshes();assert.equal(originalMarkers.length,17);
const count=()=>Object.fromEntries(['meshes','materials','textures','geometries','transformNodes','lights'].map(k=>[k,scene[k].length]));
const full=count(),metrics=owned.metrics;
function findPhoto(id){
 const mark=hiddenMickeyMarkers(scene).find(m=>m.metadata.id===id);assert(mark);refreshHiddenMickeyMarkers(scene,new B.Vector3(...mark.metadata.target.anchor),player);
 const m=mark.metadata,c=m.center,aspect=390/844;
 for(const d of [4,3.4,2.8,2.3,4.8,5.6])for(let k=0;k<24;k++){
  const a=k*Math.PI/12,x=c[0]+Math.cos(a)*d,z=c[2]+Math.sin(a)*d;if(arcadeBlocks(x,z))continue;
  const eye=[x,2.47,z],v=c.map((n,i)=>n-eye[i]),l=Math.hypot(...v),forward=v.map(n=>n/l);
  const result=evaluatePhoto(m,{eye,forward,aspect,visible:(a,b)=>photoLineVisible(scene,a,b,player)});
  if(result.valid)return {id,eye,forward,center:m.center,host:m.host};
 }throw Error('No arcade photo sightline '+id);
}
const photos=['hm14','hm15'].map(findPhoto);
const captured=captureFrontScenery(scene,player,[shared]),front={suspend:()=>{owned.suspend();return captured.suspend();},get hiddenCount(){return captured.hiddenCount;},releaseOwned:()=>{owned.releaseOwned();captured.pruneDisposed();},needsRestore:()=>owned.needsRestore(),prepareResume:a=>owned.prepareResume(a),rollbackPrepared:()=>owned.rollbackPrepared(),resume(){captured.resume();owned.resume((id,root)=>roots[id]=root);}};
const rear={root:null,buildStages:()=>[{label:'rear',build:()=>new B.TransformNode('rear-root',scene)},{label:'station',build:r=>buildFantasylandRailroadStation(scene,r,{compact:true})}]};
const stream=createFantasylandStreaming(scene,rear,front,{paint:()=>Promise.resolve(),minimumMs:0});
const originalRoots={...roots};assert.equal(await stream.transitionTo(true,{via:'railroad'}),true);assert(stream.loaded&&owned.needsRestore());assert(Object.values(originalRoots).every(r=>r.isDisposed()));assert(Object.values(owned.metrics).every(m=>!m.loaded));const back=count();assert(back.meshes<full.meshes&&back.materials<full.materials&&back.textures<full.textures);
assert(!keep.isDisposed()&&scene.materials.includes(common)&&scene.textures.includes(commonTex));assert(scene.materials.includes(sharedPlaque)&&scene.textures.includes(sharedPlaqueTexture));assert(!markers.isDisposed());
failArcade=true;assert.equal(await stream.transitionTo(false,{via:'railroad'}),false);assert(stream.loaded&&owned.needsRestore());assert.deepEqual(count(),back);
failArcade=false;assert.equal(await stream.transitionTo(false,{via:'railroad'}),true);assert(!stream.loaded&&!owned.needsRestore());assert.deepEqual(count(),full);assert(Object.values(roots).every(r=>!r.isDisposed()));assert(originalMarkers.every(m=>!m.isDisposed()));
for(const before of photos){const mark=hiddenMickeyMarkers(scene).find(m=>m.metadata.id===before.id);refreshHiddenMickeyMarkers(scene,new B.Vector3(...mark.metadata.target.anchor),player);const p=mark.metadata;
 assert.deepEqual(p.center,before.center);assert.equal(p.host,before.host);assert(evaluatePhoto(p,{...before,aspect:390/844,visible:(a,b)=>photoLineVisible(scene,a,b,player)}).valid);
}
assert.equal(arcadeBlocks(27.5,-23),false);assert.equal(arcadeBlocks(-27.5,-23),false);
for(let cycle=0;cycle<2;cycle++){assert.equal(await stream.transitionTo(true,{via:'railroad'}),true);assert.deepEqual(count(),back);assert.equal(await stream.transitionTo(false,{via:'railroad'}),true);assert.deepEqual(count(),full);}
// Combine the transport controller and actual owned-zone adapter. Cancel
// after the destination has *already* built and the outgoing scopes are
// disposed, before committing player coordinates; rollback must rebuild.
const main=railroadStation('main-street'),fantasy=railroadStation('fantasyland');
let position={...main.arrival},releaseTransfer,arrivedButNotCommitted=false,receipt=null,rideDisposed=0;
const waitTask=()=>new Promise(resolve=>setTimeout(resolve,0));
const j=createRailroadJourney({
 getZone:()=>stream.loaded?'fantasyland':'main-street',canDepart:()=>true,snapshotOrigin:()=>({...position}),prepareRide:()=>({update(){},render(){},dispose(){rideDisposed++;}}),reduceMotion:()=>true,
 activateZone:async(zone,context)=>{const ok=await stream.transitionTo(zone==='fantasyland',{via:'railroad'});if(context.reason==='arrival'&&zone==='fantasyland'&&ok){arrivedButNotCommitted=true;await new Promise(r=>releaseTransfer=r);}return ok;},
 validateArrival:()=>true,placeArrival:station=>{position={...station.arrival};},restoreOrigin:(snapshot,zone)=>{position=zone==='main-street'?{...snapshot}:{...fantasy.arrival};},
 onFinish:r=>{receipt=r;}
});
assert(await j.start(main.id,fantasy.id));for(let i=0;i<30;i++)j.tick(.1);
for(let i=0;i<100&&!arrivedButNotCommitted;i++)await waitTask();assert(arrivedButNotCommitted&&stream.loaded&&owned.needsRestore());assert.equal(j.state.phase,'loading');assert.deepEqual(position,main.arrival);
assert(j.cancel());releaseTransfer();for(let i=0;i<100&&j.active;i++)await waitTask();
assert.equal(j.active,false);assert.equal(receipt.status,'cancelled');assert.equal(rideDisposed,1);assert(!stream.loaded&&!owned.needsRestore());assert.deepEqual(position,main.arrival);assert.deepEqual(count(),full);
console.log('PASS transport cancellation after actual rear activation/static release rebuilds original front before restoring unchanged position');
console.log('PASS actual three front static factories, exact resources over three return cycles, injected front rebuild failure retains rear, independent material/texture and both arcade Hidden Mickey sightlines preserved',JSON.stringify({full,rear:back,metrics,photos}));
scene.dispose();eng.dispose();
