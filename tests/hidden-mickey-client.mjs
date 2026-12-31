import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {HIDDEN_MICKEY_TARGETS,HIDDEN_MICKEY_IDS,HIDDEN_MICKEY_TOTAL,HIDDEN_MICKEY_REWARDS} from '../models/hidden-mickey/targets.js';
import {PHOTO_FOV,photoDirection,evaluatePhoto,choosePhoto} from '../models/hidden-mickey/framing.js';
import {normalizeHiddenMickeyReply,createHiddenMickeyPractice} from '../models/hidden-mickey/protocol.js';
import {buildHiddenMickeyMarkers,hiddenMickeyMarkers,photoLineVisible,refreshHiddenMickeyMarkers} from '../models/hidden-mickey/markers.js';
import {atBoundary} from '../perimeter.js';
import {parkBoundaryBlocks} from '../models/main-street/park-boundary.js';
import {gardenBlocks,admissionBlocks,stationBlocks,stationPlazaBlocks,admissionLanes,gateLeafBlocks} from '../models/fantasia-gardens/layout.js';
import {townSquareBlocks} from '../models/town-square/layout.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
import {streetGroundBlocks} from '../models/main-street/street-ground.js';
import {castleApproachBlocks} from '../models/castle/plaza-layout.js';
import {fantasylandBlocks} from '../models/fantasyland/layout.js';
import {villageBlocks} from '../models/disney-village/layout.js';
import {gardenFootprints,gardenFixtures,promenadeBoxes,promenadeCircles,hubBenches,promenadeBenches,boxBlocks,circleBlocks} from '../park-collision.js';
import {amongFlowers} from '../models/esplanade/court.js';
assert.equal(HIDDEN_MICKEY_TOTAL,20);assert.equal(new Set(HIDDEN_MICKEY_IDS).size,20);assert.deepEqual(HIDDEN_MICKEY_IDS,Array.from({length:20},(_,i)=>'hm'+String(i+1).padStart(2,'0')));
assert.equal(HIDDEN_MICKEY_TARGETS.filter(t=>t.scope==='rear').length,3);
assert(HIDDEN_MICKEY_REWARDS[0].pinId==='hm-2019-barnyard-concert-pin'&&HIDDEN_MICKEY_REWARDS[1].pinId==='hm-2019-steamboat-willie-pin');
function zone(x,z){return x>40&&x<=124&&z>=113&&z<=129?'village':x>=-40&&x<=40&&z>54&&z<=145?'esplanade':'park';}
function blocked(x,z){
 return atBoundary(x,z,true)||parkBoundaryBlocks(x,z,.34,true)||gardenBlocks(x,z)||admissionBlocks(x,z)||stationBlocks(x,z)||stationPlazaBlocks(x,z)||admissionLanes.some(l=>gateLeafBlocks(l,x,z,Math.PI/2))||
  townSquareBlocks(x,z)||mainStreetFacadeBlocks(x,z)||arcadeBlocks(x,z)||streetGroundBlocks(x,z)||castleApproachBlocks(x,z,.34,true)||fantasylandBlocks(x,z)||villageBlocks(x,z)||
  Math.hypot(x,z-112)<7.35||amongFlowers(x,z)||boxBlocks({x:27,z:91,halfW:1.94,halfD:3.28},x,z)||
  (x>-32.9&&x<-21.05&&Math.abs(z-113)<8.45)||[...gardenFootprints,...promenadeBoxes,...hubBenches,...promenadeBenches].some(b=>boxBlocks(b,x,z))||
  [...gardenFixtures,...promenadeCircles.filter(b=>!(Math.abs(b.x)===12&&b.z===40)&&!(b.x>0&&b.z===30)&&!(Math.abs(b.x)>15&&b.z<25))].some(b=>circleBlocks(b,x,z));
}
for(const t of HIDDEN_MICKEY_TARGETS){
 const [x,,z]=t.anchor;assert.equal(zone(x,z),t.zone,t.id);assert(Math.hypot(t.surfaceAnchor[0]-x,t.surfaceAnchor[2]-z)<=.900001,'visual inlay must stay in server distance envelope');assert.equal(zone(t.surfaceAnchor[0],t.surfaceAnchor[2]),t.zone);
 const valid=[];
 for(const d of [2.0,2.6,3.4,4.2,5.0])for(let i=0;i<24;i++){
  const a=i*Math.PI/12,dx=Math.cos(a),dz=Math.sin(a),px=x+d*dx,pz=z+d*dz;
  if(zone(px,pz)!==t.zone||blocked(px,pz)||Math.abs(t.normal[1])<.5&&(t.normal[0]*dx+t.normal[2]*dz)<.4)continue;valid.push([px,pz]);
 }
 assert(valid.length>0,'no legal approach for '+t.id);
}
const mark={center:[0,2.47,3],normal:[0,0,-1],samples:[[0,2.42,3],[-.25,2.73,3],[.25,2.73,3],[-.4,2.73,3],[.4,2.73,3],[0,2.02,3]]},view={eye:[0,2.47,0],forward:[0,0,1],aspect:390/844,fov:PHOTO_FOV};
assert(evaluatePhoto(mark,view).valid);assert(evaluatePhoto(mark,{...view,aspect:16/9}).valid);
assert(!evaluatePhoto(mark,{...view,eye:[0,2.47,-4]}).valid);assert(!evaluatePhoto(mark,{...view,eye:[0,2.47,2.8]}).valid);
assert(!evaluatePhoto({...mark,normal:[0,0,1]},view).valid);
assert(!evaluatePhoto(mark,{...view,forward:photoDirection(.7,0)}).valid);
assert(!evaluatePhoto(mark,{...view,visible:(_eye,p)=>p[0]!==.25}).valid);
assert.equal(evaluatePhoto(mark,{...view,visible:(_eye,p)=>p[0]!==.4}).reason,'blocked','occluded contour must reject even if all three lobe centres are visible');
assert.equal(evaluatePhoto({...mark,normal:[Math.sqrt(.91),0,-.3]},view).reason,'angle','grazing silhouette must reject');
assert(!evaluatePhoto({...mark,samples:[...mark.samples,[1.8,3,3]]},view).valid);
assert.equal(choosePhoto([{...mark,normal:[0,0,1]},mark],view).mark,mark);
const valid={status:'progress',foundIds:[],count:0,total:20,newPins:[]};assert.deepEqual(normalizeHiddenMickeyReply(valid),valid);
assert.throws(()=>normalizeHiddenMickeyReply({...valid,foundIds:['hm21'],count:1}));
assert.throws(()=>normalizeHiddenMickeyReply({...valid,foundIds:['hm01','hm01'],count:2}));
assert.throws(()=>normalizeHiddenMickeyReply({...valid,newPins:[HIDDEN_MICKEY_REWARDS[0].pinId]}));
assert.throws(()=>normalizeHiddenMickeyReply({...valid,status:'found',foundIds:['hm01'],count:1,newPins:[HIDDEN_MICKEY_REWARDS[0].pinId]}));
assert.equal(normalizeHiddenMickeyReply({...valid,status:'disabled'}).status,'disabled');
const practice=createHiddenMickeyPractice();
assert.equal((await practice.record('hm21')).status,'invalid');
for(const id of HIDDEN_MICKEY_IDS){const r=await practice.record(id);assert.equal(r.status,'found');assert.deepEqual(r.newPins,[]);assert.equal((await practice.record(id)).status,'already_found');}
assert.equal((await practice.progress()).count,20);assert.equal((await createHiddenMickeyPractice().progress()).count,0);
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');const engine=new B.NullEngine(),scene=new B.Scene(engine),player=new B.TransformNode('player',scene);
const ground=B.MeshBuilder.CreateGround('actual-nonpickable-pavement',{width:100,height:100},scene);ground.position.set(0,.052,112);ground.isPickable=false;ground.material=new B.StandardMaterial('pavers',scene);
ground.computeWorldMatrix(true);const baselineMaterials=scene.materials.length;
const front=buildHiddenMickeyMarkers(scene,'front',{settle:false,player}),rearParent=new B.TransformNode('streamed-rear',scene),rear=buildHiddenMickeyMarkers(scene,'rear',{settle:false,parent:rearParent,player});
assert.equal(hiddenMickeyMarkers(scene).length,20);assert.equal(front.metadata.count,17);assert.equal(rear.metadata.count,3);assert.equal(front.metadata.textureCount+rear.metadata.textureCount,0);
assert(front.metadata.geometry+rear.metadata.geometry<5000);assert.equal(scene.textures.length,0);
const m=hiddenMickeyMarkers(scene).find(m=>m.metadata.id==='hm01');
assert.equal(m.metadata.host,'actual-nonpickable-pavement');assert(m.metadata.center[1]>.052&&m.metadata.center[1]<.10);assert(m.metadata.normal[1]>.9);
assert(!m.isPickable);assert(m.getTotalIndices()>300);
const target=m.metadata.samples[0],eye=[target[0],2.47,target[2]+3.4];
assert(photoLineVisible(scene,eye,target,player));
const wall=B.MeshBuilder.CreateBox('actual-nonpickable-wall',{width:2,height:3,depth:.2},scene);wall.position.set(target[0],1.1,target[2]+1.65);wall.isPickable=false;wall.material=ground.material;wall.computeWorldMatrix(true);
assert(!photoLineVisible(scene,eye,target,player),'non-pickable physical wall must block photograph');
wall.setEnabled(false);assert(photoLineVisible(scene,eye,target,player));
refreshHiddenMickeyMarkers(scene,{x:target[0],z:target[2]},player);
ground.position.y=-.15;ground.computeWorldMatrix(true);refreshHiddenMickeyMarkers(scene,{x:target[0],z:target[2]},player);assert(m.metadata.center[1]>.07,'underlying landscape cannot sink a ground inlay');
rearParent.dispose(false,true);assert.equal(hiddenMickeyMarkers(scene).length,17);front.dispose(false,true);assert.equal(hiddenMickeyMarkers(scene).length,0);
assert.equal(scene.materials.length,baselineMaterials);assert.equal(scene.textures.length,0);scene.dispose();engine.dispose();
console.log('PASS 20 unique outdoor photo approaches; real 3D inlays and non-pickable wall occlusion; exact streamed disposal; portrait/desktop framing, duplicate and invalid receipts; practice 20 finds without awarded pins.');
