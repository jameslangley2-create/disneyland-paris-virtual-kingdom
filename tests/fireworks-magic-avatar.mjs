import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
const require=createRequire(import.meta.url),B=globalThis.BABYLON=require('babylonjs');
const oldFetch=globalThis.fetch;globalThis.fetch=async(input,init)=>String(input).startsWith('file:')?new Response(await readFile(new URL(input))):oldFetch(input,init);
const {createExplorer}=await import('../avatar.js'),studio=await import('../models/guest/stylised.js'),{applyFireworksMagicPose}=await import('../models/magic/fireworks-magic.js'),{createPeerAvatar}=await import('../online/peer-avatar.js');
const engine=new B.NullEngine(),scene=new B.Scene(engine);
try{
 for(const compact of [false,true])for(const gender of ['male','female']){
  const actor=new B.TransformNode('actual-magic-avatar',scene),look={...studio.defaults,gender,face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'brown',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'round ears',glasses:'none',beard:'none'};
  const parts=createExplorer(scene,actor,look,compact,studio,{lanyard:true,lanyardVisible:true});
  const wrists=()=>parts.wrists.map(w=>{w.computeWorldMatrix(true);return w.getAbsolutePosition().clone();});
  parts.updatePose(.1,0,false,false);const idle=wrists();assert(applyFireworksMagicPose(parts,1350,compact));const raised=wrists();for(let i=0;i<2;i++){assert(raised[i].y>idle[i].y+1,'actual wrist raised');assert(raised[i].asArray().every(Number.isFinite));assert(raised[i].y>2.5);}assert(B.Vector3.Distance(raised[0],raised[1])>.9);
  for(let i=0;i<20;i++)parts.updatePose(.05,0,false,false);const restored=wrists();for(let i=0;i<2;i++)assert(Math.abs(restored[i].y-idle[i].y)<.1,'ordinary pose restored');
  const peer=createPeerAvatar(scene,look,()=>{},{studio,highDetail:!compact});peer.step(.1,false,false);peer.magicPose(1350,compact);assert(peer.root.getChildMeshes().some(m=>m.isEnabled()&&m.name.includes('avatar')));peer.dispose();actor.dispose(false,true);console.log('PASS',gender,compact?'compact':'desktop','actual wrists',idle.map(w=>w.y.toFixed(2)),raised.map(w=>w.y.toFixed(2)),'restored',restored.map(w=>w.y.toFixed(2)));
 }
}finally{scene.dispose();engine.dispose();globalThis.fetch=oldFetch;}
