import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {readFile} from 'node:fs/promises';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const ctx=new Proxy({}, {get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const oldFetch=globalThis.fetch;globalThis.fetch=async(input,init)=>String(input).startsWith('file:')?new Response(await readFile(new URL(input))):oldFetch(input,init);
const {createExplorer}=await import('../avatar.js');const studio=await import('../models/guest/stylised.js');
const {SIR_MICKEYS_ITEMS,SIR_MICKEYS_SETS,sirMickeysCatalogue,FANTASY_TOPS,FANTASY_BOTTOMS,FANTASY_HATS}=await import('../models/sir-mickeys/catalogue.js');
const {clothing,buyClothing,owned,equip}=await import('../wardrobe.js');
const base={...studio.defaults,gender:'male',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'brown',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'round ears',glasses:'none',beard:'none',starter:'park'};
const state={avatar:{...base},coins:9999,pins:[],ownedItems:[],discoveries:new Set()};
assert.equal(Object.keys(SIR_MICKEYS_ITEMS).length,15);
assert.deepEqual(SIR_MICKEYS_SETS.map(s=>s.total),[485,830,455,385,515]);
const prices=new Map(sirMickeysCatalogue().map(i=>[i.id,i.price]));
for(const [id,def] of Object.entries(SIR_MICKEYS_ITEMS)){
 assert.deepEqual(clothing[id],def);assert.equal(prices.get(id),def[3]);assert(!owned(state).includes(id));
 const old=state.coins;assert(buyClothing(state,id));assert.equal(state.coins,old-def[3]);assert(owned(state).includes(id));assert(!buyClothing(state,id));assert.equal(state.coins,old-def[3]);
}
const broke={...state,coins:0,ownedItems:[]};assert(!buyClothing(broke,'sir-mickeys-royal-coat'));assert.equal(broke.coins,0);
const locked={...base};equip(locked,owned(broke),{outfitStyle:FANTASY_TOPS[0],bottoms:FANTASY_BOTTOMS[0],hat:FANTASY_HATS[0]});assert.notEqual(locked.outfitStyle,FANTASY_TOPS[0]);
const looks=SIR_MICKEYS_SETS.map(set=>{
 const [t,b,h]=set.items.map(id=>SIR_MICKEYS_ITEMS[id]);const a={...base,outfitStyle:t[1],outfit:t[4],bottoms:b[1],trousers:b[4],hat:h[1],shoes:'boots'};
 equip(state.avatar,owned(state),a);assert.equal(state.avatar.outfitStyle,t[1]);assert.equal(state.avatar.bottoms,b[1]);assert.equal(state.avatar.hat,h[1]);return a;
});
const engine=new B.NullEngine();engine.createCanvas=(w,h)=>new OffscreenCanvas(w,h);const scene=new B.Scene(engine);let tested=0;
for(const [simple,model] of [[false,studio],[true,studio],[false,null],[true,null]]){
 const player=new B.TransformNode('guest',scene),a=createExplorer(scene,player,base,simple,model);
 const origBody=a.torso.material,origLeg=a.meshes.find(m=>m.name==='avatar-thigh').material;
 const origSleeves=a.meshes.filter(m=>m.name==='avatar-upper-arm').map(m=>m.material);
 assert(!a.meshes.some(m=>m.metadata?.fantasyStyle),'fantasy clothing only builds lazily');
 let maxTri=0,maxBatches=0;
 for(const gender of ['male','female'])for(const build of ['slim','average','athletic','muscular'])for(let i=0;i<looks.length;i++){
  const look={...looks[i],gender,build,skin:gender==='female'?'#70452f':'#ba7959',face:i%2?'round':'angular',hairStyle:i%2?'long curls':'classic'};
  a.apply(look);a.updatePose(.04,0,false,false);
  const enabled=a.meshes.filter(m=>m.isEnabled()&&m.metadata?.fantasyStyle),expected=['top:'+look.outfitStyle,'bottom:'+look.bottoms,'hat:'+look.hat];
  assert(enabled.length>4&&enabled.every(m=>expected.includes(m.metadata.fantasyStyle)));
  assert(enabled.some(m=>m.metadata.fantasyStyle===expected[0])&&enabled.some(m=>m.metadata.fantasyStyle===expected[2]));
  const cuffs=enabled.filter(m=>m.metadata.fantasyStyle===expected[0]&&m.parent?.name==="avatar-elbow-pivot");assert.equal(cuffs.length,look.outfitStyle==='fantasy sorcerer tunic'?6:2,"both cuff embroideries anchored to moving forearms");
  const tris=enabled.reduce((sum,m)=>sum+m.getTotalIndices()/3,0);maxTri=Math.max(maxTri,tris);maxBatches=Math.max(maxBatches,enabled.length);
  assert(tris<48000&&enabled.length<48,'active premium garment budget '+tris+' '+enabled.length);
  for(const m of enabled){const v=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind);assert(v.every(Number.isFinite)&&n.every(Number.isFinite),m.name);assert(m.getIndices().every(i=>i>=0&&i<m.getTotalVertices()));}
  for(const [speed,run,air,seat] of [[0,false,false,null],[3,false,false,null],[6,true,false,null],[0,false,true,null],[0,false,false,.7]]){
   a.updatePose(.075,speed,run,air,0,seat);
   for(const m of enabled)assert(m.computeWorldMatrix(true).m.every(Number.isFinite),m.name);
   for(const m of cuffs){const bb=m.getBoundingInfo().boundingBox;assert(bb.minimum.y>-.45&&bb.maximum.y<(look.outfitStyle==='fantasy sorcerer tunic'?.05:-.30),"cuff trim covers the correct local cuff interval");}
  }
  tested++;
 }
 // Slots from the existing collection and new collection may mix freely.
 a.apply({...base,...looks[0],bottoms:'victorian teal skirt',trousers:'#28616a',hat:'stitch ears'});
 assert(a.meshes.some(m=>m.isEnabled()&&m.metadata?.motorsStyle==='bottom:victorian teal skirt'));
 assert(a.meshes.some(m=>m.isEnabled()&&m.metadata?.fantasyStyle==='top:fantasy royal coat'));
 a.apply({...base,outfitStyle:"caseys all-star",outfit:"#eadcc4",bottoms:"fantasy lavender skirt",trousers:"#b49ac5",hat:"fantasy pointed hat"});
 assert(a.meshes.some(m=>m.isEnabled()&&m.metadata?.motorsStyle==='top:caseys all-star'));
 assert(a.meshes.some(m=>m.isEnabled()&&m.metadata?.fantasyStyle==='bottom:fantasy lavender skirt'));
 a.apply({...base,outfitStyle:"sorcerer fleece",outfit:"#e6dfd1",bottoms:"fantasy charcoal trousers",trousers:"#454551",hat:"fantasy royal circlet"});
 assert(a.meshes.some(m=>m.isEnabled()&&m.metadata?.fantasyStyle==='hat:fantasy royal circlet'));
 a.apply(base);
 assert.equal(a.torso.material,origBody);assert.equal(a.meshes.find(m=>m.name==='avatar-thigh').material,origLeg);
 assert(a.meshes.filter(m=>m.name==='avatar-upper-arm').every((m,i)=>m.material===origSleeves[i]&&m.isEnabled()));
 assert(a.meshes.filter(m=>m.metadata?.fantasyStyle).every(m=>!m.isEnabled()));
 player.dispose(false,true);console.log('rig',simple,!!model,'max triangles',maxTri,'max batches',maxBatches);
}
scene.dispose();engine.dispose();globalThis.fetch=oldFetch;
console.log('PASS '+tested+' actual avatar wardrobe poses, five premium independent sets, old/new mixed slots, exact prices, guest ownership/duplicate/insufficient funds, lazy geometry and body/skin fits');
