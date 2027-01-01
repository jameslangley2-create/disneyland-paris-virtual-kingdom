import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {clothing,kits,equip} from '../wardrobe.js';
import {FACE_PRESET_IDS,FACE_PRESET_LABELS,normalizeFacePreset} from '../models/guest/face-presets.js';
import {PORTRAIT_HAIR_STYLES,CHAMPION_HAIR_STYLES} from '../models/guest/portrait-hair.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const oldFetch=globalThis.fetch;globalThis.fetch=async u=>new Response(await readFile(u));
const {createExplorer}=await import('../avatar.js?v=portrait7');const studio=await import('../models/guest/stylised.js?v=portrait7');
globalThis.fetch=oldFetch;
const {applyGuestMeetPose,meetLocations}=await import('../models/meet-greets/meet-greets.js');
const {createCaseysEating}=await import('../models/caseys/food.js');
const ctx=new Proxy({measureText:()=>({width:40}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
assert.deepEqual(FACE_PRESET_IDS,['oval','round','angular','heart','adventurer','charming']);
assert.equal(new Set(Object.values(FACE_PRESET_LABELS)).size,6);
for(const f of FACE_PRESET_IDS)assert.equal(normalizeFacePreset(f),f);assert.equal(normalizeFacePreset('invalid'),'oval');
// Real skin pigment map must saturate highlights, not wrap Uint8
// channels to zero and introduce cyan pixels in bright frontal lighting.
for(const compact of [false,true])for(const freckles of [false,true]){const p=studio.skinPigmentPixels(freckles,compact),n=compact?256:512;assert.equal(p.length,n*n*4);for(let i=0;i<p.length;i+=4){assert(p[i]>=210&&p[i+1]>=210&&p[i+2]>=210,'skin pigment never wraps or saturates dark');assert.equal(p[i+3],255);}}
const P=B.VertexBuffer.PositionKind,N=B.VertexBuffer.NormalKind;
function hashPositions(m){return createHash('sha256').update(Buffer.from(new Float32Array(m.getVerticesData(P)).buffer)).digest('hex');}
const base={...studio.defaults,name:'QA Guest',gender:'male',face:'oval',hairStyle:'classic',skin:'#f1c7a5',hair:'#503a32',eyes:'brown',beard:'none',glasses:'none',earrings:'none',freckles:'none',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'none'};
const hats=['none',...Object.values(clothing).filter(x=>x[0]==='hat').map(x=>x[1])],hardHat=h=>h!=='none'&&!h.endsWith('ears')&&!h.endsWith('circlet')&&!h.endsWith('tiara');
const skins=['#ffdbbf','#f1c7a5','#d6a27e','#ba7959','#a96f4f','#865238','#70452f','#472b24'];
function spanAt(mesh,p){
 const v=mesh.getVerticesData(P),idx=mesh.getIndices();let left=-Infinity,right=Infinity;
 for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],vy=v[c+1]-v[a+1],vz=v[c+2]-v[a+2],det=uy*vz-uz*vy;if(Math.abs(det)<1e-10)continue;
 const dy=p.y-v[a+1],dz=p.z-v[a+2],s=(dy*vz-dz*vy)/det,t=(uy*dz-uz*dy)/det;if(s<-.0001||t<-.0001||s+t>1.0001)continue;const x=v[a]+(v[b]-v[a])*s+(v[c]-v[a])*t;if(x<p.x)left=Math.max(left,x);else if(x>p.x)right=Math.min(right,x);}
 return Math.min(p.x-left,right-p.x);
}
function localPoint(from,to,p){return B.Vector3.TransformCoordinates(B.Vector3.TransformCoordinates(p,from.computeWorldMatrix(true)),to.computeWorldMatrix(true).clone().invert());}
const counters={looks:0,hats:0,poses:0,baked:0};
const bakedStyles=['classic','curly','long','layered waves','long curls','bob','curly bob','taper fade','textured crop','slick back'];
for(const compact of [false,true]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){},devicePixelRatio:1};
 const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);const scene=new B.Scene(engine);
 const node=new B.TransformNode('guest',scene),p=createExplorer(scene,node,base,false,studio,{lanyard:true,lanyardVisible:true}),head=p.meshes.find(m=>m.name==='avatar-head'),neck=p.neck,torso=p.torso;
 const initial=hashPositions(head),neckTop=Math.max(...neck.getVerticesData(P).filter((_,i)=>i%3===1)),neckBottom=Math.min(...neck.getVerticesData(P).filter((_,i)=>i%3===1));
 function anchorTest(label){
  const hi=localPoint(neck,head,new B.Vector3(0,neckTop-.04,.005)),lo=localPoint(neck,torso,new B.Vector3(0,neckBottom+.025,.005)),a=spanAt(head,hi),b=spanAt(torso,lo);
  assert(Number.isFinite(a)&&a>.025,label+' neck/head '+a+' '+hi);assert(Number.isFinite(b)&&b>.025,label+' neck/torso '+b);
  assert(p.head.parent.rotation.equalsWithEpsilon(p.torsoRig.rotation,1e-6),label+' sync');counters.poses++;
 }
 for(const gender of ['male','female']){
  const seen=new Set();for(const face of FACE_PRESET_IDS){p.apply({...base,gender,face});seen.add(hashPositions(head));assert(head.metadata.authoredFacePresets);}
  assert.equal(seen.size,6,gender+' all six actual sculpts distinct');
 }
 p.apply(base);assert.equal(hashPositions(head),initial,'switching presets must be deterministic');
 // Taper-fade pigment is applied only to the existing scalp. It must
 // never stain the forehead/face, survive hat changes, or contaminate a
 // different saved hairstyle. Repeat for all eight complexion swatches.
 for(const skin of skins){
  const a={...base,skin,hair:'#a3a9b4'};p.apply(a);const old=new Float32Array(head.getVerticesData(B.VertexBuffer.ColorKind));
  p.apply({...a,hairStyle:'taper fade'});const fade=new Float32Array(head.getVerticesData(B.VertexBuffer.ColorKind));
  const v=head.getVerticesData(P);let changed=0,front=0;
  for(let i=0;i<v.length;i+=3){const j=i/3*4,amount=studio.taperFadeCoverage(v[i],v[i+1],v[i+2]);const diff=Math.abs(fade[j]-old[j])+Math.abs(fade[j+1]-old[j+1])+Math.abs(fade[j+2]-old[j+2]);
   if(amount<1e-8){assert(diff<1e-7,'clean face stays exact');if(v[i+2]>.25)front++;}else if(amount>.35&&diff>.025)changed++;
   assert(fade.slice(j,j+4).every(Number.isFinite));}
  assert(changed>45&&front>50,'real scalp pigment follows side/nape');
  p.apply({...a,hairStyle:'taper fade',hat:'pirate treasure hat'});assert.deepEqual(new Float32Array(head.getVerticesData(B.VertexBuffer.ColorKind)),fade,'hat switch cannot repaint scalp');
  p.apply(a);assert.deepEqual(new Float32Array(head.getVerticesData(B.VertexBuffer.ColorKind)),old,'other hair restores base skin exactly');
 }
 p.apply(base);
 // Warm all lazy portrait styles, then ensure repeating selections reuse
 // mesh/material buffers rather than appending duplicates.
 for(const hairStyle of Object.keys(p.groups))p.apply({...base,hairStyle});
 for(const hairStyle of bakedStyles){p.apply({...base,hairStyle,hat:'none'});const baked=p.meshes.find(m=>m.isEnabled()&&m.metadata?.portraitHair===hairStyle&&m.metadata?.bakedByBlender);assert(baked,hairStyle+' actual fused Blender asset');assert.equal(baked.metadata.lod,compact?'compact':'desktop');assert(baked.getTotalIndices()/3<=(compact?11200:18800));counters.baked++;}
 p.apply(base);let warm=p.meshes.length;
 const stableHairPairs=new Map(),nonPortrait=p.meshes.filter(m=>!m.metadata?.portraitHair).length;
 for(let i=0;i<3;i++)for(const hairStyle of PORTRAIT_HAIR_STYLES){p.apply({...base,hairStyle});if(compact){
   // Long Champion-compatible styles have two extra cap/temple meshes,
   // so a fixed warm+5 bound after two short sculpts is no longer valid.
   // Assert exact stability for each two-style cache combination instead.
   const ids=p.meshes.map(m=>m.metadata?.portraitHair).filter(Boolean),key=[...new Set(ids)].sort().join('/');
   assert(new Set(ids).size<=2);assert.equal(p.meshes.filter(m=>!m.metadata?.portraitHair).length,nonPortrait);
   assert(ids.length<=14,'at most two small portrait mesh sets');
   if(stableHairPairs.has(key))assert.equal(ids.length,stableHairPairs.get(key),'cache pair must not grow');else stableHairPairs.set(key,ids.length);
 }else assert.equal(p.meshes.length,warm);}
 const slots=['average','slim','athletic','muscular'];let index=0,maxTriangles=0;
 const meet=meetLocations.find(m=>m.id==='donald');
 for(const gender of ['male','female'])for(const face of FACE_PRESET_IDS)for(const build of slots){
  const hairStyle=PORTRAIT_HAIR_STYLES[index%PORTRAIT_HAIR_STYLES.length],skin=skins[index%skins.length];
  const k=kits[index%kits.length],a={...base,gender,face,build,hairStyle,skin,eyes:['brown','blue','green','grey'][index%4],nose:['classic','button','broad'][index%3],eyeSize:['medium','small','large'][index%3],freckles:index%2?'light':'none'};equip(a,k.items,{hat:'none'});
  p.apply(a);p.setLanyard(index%2===0);p.updatePose(.03,0,false,false);
  assert(head.getVerticesData(P).every(Number.isFinite));assert(head.getVerticesData(N).every(Number.isFinite));assert(head.morphTargetManager.getTarget(0).getPositions().every(Number.isFinite));
  for(const pose of [[.10,0,false,false,0,null],[.08,4,false,false,.15,null],[.1,8,true,false,.3,null],[.09,0,false,true,0,null],[.08,0,false,false,0,.78]]){
   p.updatePose(...pose);anchorTest(gender+' '+face+' '+build+' pose '+pose);
  }
  for(const mode of ['classic','wave','dance'])for(const t of [.15,.46,.91]){
   applyGuestMeetPose(p,meet,mode,t);anchorTest(gender+' '+face+' '+mode);
  }
  // No disabled obsolete style or non-active earlier hairstyle survives.
  const actual=p.meshes.filter(m=>m.metadata?.portraitHair&&m.isEnabled());assert(actual.every(m=>m.metadata.portraitHair===hairStyle));
  assert(!p.meshes.some(m=>m.name==='avatar-groom-layered-waves'&&m.isEnabled()));
  for(const m of actual){assert(m.getVerticesData(P).every(Number.isFinite)&&m.getVerticesData(N).every(Number.isFinite));assert(m.getIndices().every(j=>Number.isInteger(j)&&j>=0&&j<m.getTotalVertices()));assert(m.parent===p.head);
    if(m.metadata.lowerHairMotion){const base=m.getVerticesData(P),manager=m.morphTargetManager;assert.equal(manager.numTargets,2);let sum=0;for(let target=0;target<2;target++){const morph=manager.getTarget(target),positions=morph.getPositions();sum+=morph.influence;for(let i=0;i<base.length;i+=3){assert(Number.isFinite(positions[i])&&Number.isFinite(positions[i+1])&&Number.isFinite(positions[i+2]));assert(Math.hypot(positions[i]-base[i],positions[i+1]-base[i+1],positions[i+2]-base[i+2])<.052);if(base[i+1]>=-.13)assert(Math.hypot(positions[i]-base[i],positions[i+1]-base[i+1],positions[i+2]-base[i+2])<1e-6,'hairline fixed');}}assert(sum<=.897);}
  }
  maxTriangles=Math.max(maxTriangles,p.meshes.filter(m=>m.isEnabled()).reduce((n,m)=>n+m.getTotalIndices()/3,0));
  counters.looks++;index++;
 }
 for(const hairStyle of ['long','layered waves','long curls','ponytail','classic'])for(const hat of hats){
  p.apply({...base,gender:'female',face:'heart',hairStyle,hat});p.updatePose(.06,0,false,false);
  const selected=p.meshes.filter(m=>m.metadata?.portraitHair===hairStyle),hard=hardHat(hat),champion=hat==='fireworks champion hat'&&CHAMPION_HAIR_STYLES.includes(hairStyle);
  assert(selected.filter(m=>m.metadata.crown).every(m=>m.isEnabled()===!hard),hairStyle+' '+hat+' crown fit');
  assert(selected.filter(m=>m.metadata.hatOnly&&!m.metadata.championOnly).every(m=>m.isEnabled()===hard),hairStyle+' '+hat+' separate hat-safe strands');
  assert(selected.filter(m=>m.metadata.championOnly).every(m=>m.isEnabled()===champion),hairStyle+' '+hat+' dedicated champion hairline only');
  if(champion)assert(selected.some(m=>m.name.includes('champion-cap')&&m.isEnabled()),hairStyle+' fitted cap present');
  assert(selected.filter(m=>!m.metadata.crown&&!m.metadata.hatOnly).every(m=>m.isEnabled()));
  const cap=p.meshes.find(m=>m.name==='avatar-hair-cap');assert.equal(cap.isEnabled(),hard&&!champion);
  counters.hats++;
 }
 // Eating calls actual Casey animation over a seated guest's rig and syncs
 // the head and all garment joints; inspect exact overlap each frame.
 p.apply({...base,gender:'female',face:'charming',hairStyle:'long curls',hat:'rose ears'});
 const eating=createCaseysEating(scene,p,{B});for(let i=0;i<36;i++){p.updatePose(.1,0,false,false,0,.78);eating.update(.1);anchorTest('seated Casey eating');}eating.dispose();
 assert(maxTriangles<(compact?104000:123000),'active avatar triangles '+maxTriangles);
 console.log('PASS',compact?'mobile':'desktop','max ordinary active triangles',maxTriangles,'all 6 presets, hairstyles, hats and real poses');
 node.dispose(false,true);scene.dispose();engine.dispose();delete globalThis.window;
}
console.log('PASS complete portrait regression',counters);
