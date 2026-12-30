import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {readFile} from 'node:fs/promises';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const oldFetch=globalThis.fetch;
globalThis.fetch=async(input,init)=>String(input).startsWith('file:')?new Response(await readFile(new URL(input))):oldFetch(input,init);
const {createExplorer}=await import('../avatar.js');
const studio=await import('../models/guest/stylised.js');
const {meetLocations,buildMeetGreets,applyGuestMeetPose}=await import('../models/meet-greets/meet-greets.js');
// Cast horizontal rays into the actual mesh triangle section in local space.
// With the connector endpoint at the center of the section, a solid
// attachment has a nonzero enclosing span on *both* sides, not merely
// touching AABBs. Ignore the connector's own first vertices for head shells.
function spanAt(mesh,p,skip=0){
 const v=mesh.getVerticesData(B.VertexBuffer.PositionKind),idx=mesh.getIndices();
 let left=-Infinity,right=Infinity;
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;if(Math.min(a,b,c)<skip*3)continue;
  const uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],vy=v[c+1]-v[a+1],vz=v[c+2]-v[a+2],det=uy*vz-uz*vy;
  if(Math.abs(det)<1e-10)continue;
  const dy=p.y-v[a+1],dz=p.z-v[a+2];
  const s=(dy*vz-dz*vy)/det,t=(uy*dz-uz*dy)/det;
  if(s<-.0001||t<-.0001||s+t>1.0001)continue;
  const x=v[a]+(v[b]-v[a])*s+(v[c]-v[a])*t;
  if(x<p.x)left=Math.max(left,x);else if(x>p.x)right=Math.min(right,x);
 }
 return Math.min(p.x-left,right-p.x);
}
function localPoint(from,to,point){const src=from.computeWorldMatrix(true),dst=to.computeWorldMatrix(true).clone().invert();return B.Vector3.TransformCoordinates(B.Vector3.TransformCoordinates(point,src),dst);}
function enclosing(mesh,p,skip=0){const s=spanAt(mesh,p,skip);return Number.isFinite(s)&&s>.025;}
const engine=new B.NullEngine(),scene=new B.Scene(engine);
const actors=buildMeetGreets(scene);let samples=0;
for(const compact of [false,true]){
 if(compact)globalThis.window={matchMedia:()=>({matches:true})};
 const actorList=compact?buildMeetGreets(scene):actors;
 let total=0;
 for(const g of actorList){
  const duck=g.id==='donald',neck=g.poseJoints.neck,torso=g.poseJoints.torso;
  const hood=g.meshes.find(m=>m.parent===neck&&m.material.name===(duck?'costume-white':'costume-plush'));
  const jacket=g.meshes.find(m=>m.parent===torso&&m.material.name===(duck?'costume-blue':g.id==='minnie'?'costume-red':'costume-black'));
  const sides=compact?Math.max(5,Math.round((g.id==='minnie'?24:20)*.62)):g.id==='minnie'?24:20;
  const count=3*(sides+1),v=hood.getVerticesData(B.VertexBuffer.PositionKind);
  // Confirm the original connector rings were merged into the animated hood
  // and actually occupy the expected lower/upper coordinates.
  const bottomY=duck?-.215:-.195,topY=duck?.145:.135;
  assert(Math.abs(v[1]-bottomY)<1e-5 && Math.abs(v[(count-1)*3+1]-topY)<1e-5);
  for(const mode of ['idle','classic','wave','dance'])for(const reduceMotion of [false,true])for(const capture of [false,true])for(let t=0;t<30;t++){
   g.updatePose(.06,{photo:mode!=='idle',mode,time:t/15,reduceMotion,capture,player:{x:g.x+2,z:g.z+1}});
   const a=localPoint(hood,jacket,new B.Vector3(0,bottomY+.025,.008)),b=new B.Vector3(0,topY-.025,.01);
   assert(enclosing(jacket,a),g.id+' neck lower ring detached from costume collar '+mode+' '+t+' '+JSON.stringify(a));
   assert(enclosing(hood,b,count),g.id+' neck upper ring detached from hood');
   samples++;
  }
  const tri=g.meshes.reduce((t,m)=>t+m.getTotalIndices()/3,0);assert(tri<(compact?33500:58000));total+=tri;
 }
 if(compact)assert(total<=63996,'No extra mobile triangles');
 if(compact)delete globalThis.window;
}
const base={...studio.defaults,gender:'male',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'brown',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'round ears',glasses:'none',beard:'none'};
for(const model of [studio,null]){
 const node=new B.TransformNode('guest',scene),guest=createExplorer(scene,node,base,false,model,{lanyard:true,lanyardVisible:true});
 const head=guest.meshes.find(m=>m.name==='avatar-head'),neck=guest.neck,torso=guest.torso;
 const top=neck.getVerticesData(B.VertexBuffer.PositionKind).reduce((y,v,i)=>i%3===1?Math.max(v,y):y,-Infinity);
 const bottom=neck.getVerticesData(B.VertexBuffer.PositionKind).reduce((y,v,i)=>i%3===1?Math.min(v,y):y,Infinity);
 for(const gender of ['male','female'])for(const build of ['average','slim','athletic','muscular'])for(const [face,skin,outfitStyle] of [['oval','#f1c7a5','varsity'],['round','#8d573d','hoodie'],['angular','#c79265','royal']]){
  guest.apply({...base,gender,build,face,skin,outfitStyle});guest.updatePose(.1,0,false,false);
  const scaling=guest.head.scaling.clone(),meet=meetLocations.find(x=>x.id==='donald');
  for(const mode of ['classic','wave','dance'])for(const t of [0,.15,.305,.46,.61,.765,.915,1.22]){
   applyGuestMeetPose(guest,meet,mode,t);
   assert(guest.head.parent.rotation.equalsWithEpsilon(guest.torsoRig.rotation,1e-6),'head follows torso transform');
   assert(guest.head.scaling.equalsWithEpsilon(scaling,1e-6),'head build scaling unchanged');
   let hi=localPoint(neck,head,new B.Vector3(0,top-.04,.005));
   let lo=localPoint(neck,torso,new B.Vector3(0,bottom+.025,.005));
   assert(enclosing(head,hi),gender+' '+build+' '+face+' jaw/neck detached at '+mode+' '+t+' '+JSON.stringify(hi));
   assert(enclosing(torso,lo),gender+' '+build+' '+face+' torso/neck detached at '+mode+' '+t);
   samples++;
  }
 }
}
scene.dispose();engine.dispose();globalThis.fetch=oldFetch;
console.log('PASS '+samples+' actual head/collar mesh-section overlap checks, all mascot poses and both guest rigs across body/complexion/wardrobe variants; same mobile triangle ceiling.');
