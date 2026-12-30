import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {readFile} from 'node:fs/promises';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const oldFetch=globalThis.fetch;globalThis.fetch=async(input,init)=>String(input).startsWith('file:')?new Response(await readFile(new URL(input))):oldFetch(input,init);
const {createExplorer}=await import('../avatar.js');const studio=await import('../models/guest/stylised.js');
const {MOTORS_TOPS,MOTORS_BOTTOMS,MOTORS_HATS,MOTORS_OUTFITS}=await import('../models/guest/main-street-collection.js');
const base={...studio.defaults,gender:'male',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'brown',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'round ears',glasses:'none',beard:'none'};
const engine=new B.NullEngine(),scene=new B.Scene(engine);let looks=0;
for(const [simple,model] of [[false,studio],[true,studio],[false,null],[true,null]]){
 const node=new B.TransformNode("guest",scene),p=createExplorer(scene,node,base,simple,model);
 const norm=p.meshes.filter(m=>m.isEnabled()),baseTri=norm.reduce((n,m)=>n+m.getTotalIndices()/3,0);
 const origBody=p.torso.material;const arms=p.meshes.filter(m=>m.name==='avatar-upper-arm');
 const sleeveMats=arms.map(m=>m.material),leg=p.meshes.find(m=>m.name==='avatar-thigh'),origLeg=leg.material;
 const originalHeadScale=p.head.scaling.clone();
 assert(!p.meshes.some(m=>m.metadata?.motorsStyle),'collection is lazy');
 for(const gender of ['male','female'])for(const build of ['average','slim','athletic','muscular'])for(let i=0;i<MOTORS_OUTFITS.length;i++){
  const o=MOTORS_OUTFITS[i],a={...base,gender,build,skin:gender==='male'?'#d19a77':'#76503d',face:i%2?'round':'angular',outfitStyle:o.top,bottoms:o.bottom,hat:o.hat,shoes:o.shoes};
  p.apply(a);p.updatePose(.013,0,false,false);
  const active=p.meshes.filter(m=>m.isEnabled()),extra=active.filter(m=>m.metadata?.motorsStyle);
  const styles=new Set(extra.map(m=>m.metadata?.motorsStyle));
  for(const style of styles)assert([('top:'+o.top),('bottom:'+o.bottom),('hat:'+o.hat)].includes(style),'only equipped slot pieces should show');
  if(i<5){assert(styles.has('top:'+o.top));assert(styles.has('hat:'+o.hat));assert(p.torso.material!==origBody);}
  else assert(p.torso.material===origBody&&styles.size===0);
  for(const m of extra){
   const v=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind);assert(v.every(Number.isFinite)&&n.every(Number.isFinite),m.name);
   assert(m.getIndices().every(v=>Number.isInteger(v)&&v>=0&&v<m.getTotalVertices()));
  }
  const newTri=extra.reduce((n,m)=>n+m.getTotalIndices()/3,0);
  assert(newTri<28000,'garment extra geometry budget '+newTri);
  assert(extra.length<38,'garment batch count '+extra.length);
  for(const [speed,run,air,seat] of [[0,false,false,null],[3,false,false,null],[6,true,false,null],[0,false,true,null],[0,false,false,.65]]){
   p.updatePose(.08,speed,run,air,0,seat);
   for(const m of extra)assert(m.computeWorldMatrix(true).m.every(Number.isFinite));
  }
  if(i===2&&gender==='male'&&build==='average')console.log(simple,!!model,'dapper batches',extra.length,'tris',newTri,'baseline',baseTri);
  looks++;
 }
 // Explicit mix-and-match: Casey top, Victorian skirt and engineer cap.
 p.apply({...base,outfitStyle:MOTORS_TOPS[4],bottoms:MOTORS_BOTTOMS[1],hat:MOTORS_HATS[3]});
 const mixStyles=new Set(p.meshes.filter(m=>m.isEnabled()&&m.metadata?.motorsStyle).map(m=>m.metadata.motorsStyle));
 for(const key of ['top:'+MOTORS_TOPS[4],'bottom:'+MOTORS_BOTTOMS[1],'hat:'+MOTORS_HATS[3]])assert(mixStyles.has(key));
 p.apply(base);
 assert(p.torso.material===origBody);assert(leg.material===origLeg);assert(arms.every((m,i)=>m.material===sleeveMats[i]&&m.isEnabled()));
 assert(p.meshes.filter(m=>m.metadata?.motorsStyle).every(m=>!m.isEnabled()));
 assert(p.head.scaling.equalsWithEpsilon(originalHeadScale,1e-6));
 node.dispose(false,true);
}
scene.dispose();engine.dispose();globalThis.fetch=oldFetch;
console.log('PASS '+looks+' themed outfit/body/skin variants, mixed slots, wardrobe restoration, finite geometry, joint poses, lazy geometry and budget.');
