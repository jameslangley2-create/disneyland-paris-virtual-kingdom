import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const B=globalThis.BABYLON=createRequire(import.meta.url)('babylonjs');
const oldFetch=globalThis.fetch;
globalThis.fetch=async(input,init)=>String(input).startsWith('file:')?new Response(await readFile(new URL(input))):oldFetch(input,init);
const {createPeerAvatar}=await import('../online/peer-avatar.js');
const {createSocialPresence}=await import('../online/social-presence.js');
const studio=await import('../models/guest/stylised.js');
const e=new B.NullEngine(),s=new B.Scene(e);
const counts=()=>['meshes','materials','textures','lights','skeletons','transformNodes','geometries'].map(k=>s[k].length),base=counts();
const looks=[
 {gender:'male',hairStyle:'classic',outfitStyle:'varsity',bottoms:'jeans',shoes:'trainers'},
 {gender:'female',face:'heart',hairStyle:'long curls',hat:'fireworks champion hat',outfitStyle:'fantasy sorcerer tunic',bottoms:'cargo trousers',shoes:'boots',freckles:'light'},
 {gender:'male',face:'angular',hairStyle:'high curls',hat:'stitch ears',outfitStyle:'letter',bottoms:'shorts',shoes:'high tops',beard:'short boxed beard'},
 {gender:'female',face:'round',hairStyle:'bun',hat:'pirate tricorn',outfitStyle:'breton',bottoms:'skirt',shoes:'trainers'}
];
const geometryDigest=m=>{
 const h=createHash('sha256');
 for(const k of m.getVerticesDataKinds()){const values=m.getVerticesData(k);if(values)h.update(Buffer.from(new Float32Array(values).buffer));}
 h.update(Buffer.from(new Uint32Array(m.getIndices()||[]).buffer));
 return h.digest('hex');
};
const active=rig=>rig.root.getChildMeshes().filter(m=>m.isEnabled()&&m.getTotalVertices()>0);
const structure=rig=>active(rig).map(m=>[m.name,m.material?.name,m.getTotalVertices(),geometryDigest(m)]);
const matrices=rig=>active(rig).map(m=>[m.name,...Array.from(m.computeWorldMatrix(true).m).map(n=>Math.round(n*1e6)/1e6)]);
const pose=(p,i)=>{p.root.position.z=i*.07;p.step(.016,i<100,i<25,i>160&&i<180?.5:null);if(i>=24&&i<100)p.magicPose((i-24)*16,false);};
const res=rig=>({meshes:rig.root.getChildMeshes().length,verts:rig.root.getChildMeshes().reduce((n,m)=>n+m.getTotalVertices(),0),materials:s.materials.length,textures:s.textures.length});
for(const highDetail of [true,false]){
 for(const look of looks){
  const full=createPeerAvatar(s,look,()=>{}, {studio,highDetail}),baseline=res(full),signature=structure(full),poses=[];
  for(let i=0;i<400;i++){pose(full,i);if([0,99,170,250,399].includes(i))poses.push(matrices(full));}
  const afterPose=structure(full);full.dispose();assert.deepEqual(counts(),base);
  const compact=createPeerAvatar(s,look,()=>{}, {studio,highDetail,fixedAppearance:true}),candidate=res(compact);
  assert.deepEqual(structure(compact),signature,'every visible vertex, index, material and mesh preserved');
  assert(candidate.meshes<baseline.meshes&&candidate.verts<baseline.verts&&candidate.materials<baseline.materials&&candidate.textures<baseline.textures);
  const actual=[];for(let i=0;i<400;i++){pose(compact,i);if([0,99,170,250,399].includes(i))actual.push(matrices(compact));}
  assert.deepEqual(actual,poses,'identical walk, wave, sit, idle, magic and blinking transforms');
  assert.deepEqual(structure(compact),afterPose,'identical rendered geometry after steps');
  const next=looks[(looks.indexOf(look)+1)%looks.length];const previous=compact.root.getChildMeshes().find(m=>m.isEnabled());compact.applyLook(next);
  assert(previous.isDisposed(),'appearance change replaces pruned wardrobe');compact.step(.016,false,false);compact.magicPose(480,false);compact.dispose();
  assert.deepEqual(counts(),base,'fixed wardrobe rebuilt and disposed without retaining scene resources');
  console.log('PASS',highDetail?'high':'compact',look.hairStyle,baseline,'→',candidate);
 }
}
// One real packet can change many peers' looks. Work is deferred to
// the normal frame budget; no crowd of rebuilds occurs in the RPC callback.
const id=i=>'12345678-1234-4123-8123-'+String(i).padStart(12,'0');
let t=0,updated=false,builds=0,changes=0,rigs=[];
const client={rpc:async()=>({data:{self:{id:id(0),nickname:'Self'},peers:[1,2,3,4].map(i=>({id:id(i),nickname:'Peer '+i,position:{x:i,y:0,z:110},yaw:0,look:{hairStyle:updated?'bun':'classic'}})),messages:[],friends:[]}})};
const p=createSocialPresence({client,user:{id:id(0)},world:{scene:{}},compact:true,autoHeartbeat:false,now:()=>t,rigFactory:(_s,_l,_pick,opt)=>{assert.equal(opt.fixedAppearance,true);builds++;const rig={highDetail:opt.highDetail,root:{position:{set(){}},rotation:{}},step(){},dispose(){},applyLook(){changes++;}};rigs.push(rig);return rig;}});
const frame={position:{x:0,y:0,z:110},visible:true,gateOpened:true,yaw:0,dt:.016};
const flush=()=>new Promise(r=>setImmediate(r));
p.update(frame);await flush();
for(let i=0;i<4;i++){t+=16;p.update(frame);}
assert.equal(builds,4);updated=true;t+=3000;p.update(frame);await flush();assert.equal(changes,0);
for(let i=1;i<=4;i++){t+=16;p.update(frame);assert.equal(changes,i);}
p.destroy();console.log('PASS one actual appearance rebuild per rendered frame');
s.dispose();e.dispose();
