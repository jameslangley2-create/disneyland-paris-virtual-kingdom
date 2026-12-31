import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {readFile} from 'node:fs/promises';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const old=globalThis.fetch;globalThis.fetch=async u=>new Response(await readFile(u));const {createExplorer}=await import('../avatar.js?v=portrait7');const studio=await import('../models/guest/stylised.js?v=portrait7');globalThis.fetch=old;
const {applyCartoonPhoebe,phoebeCartoonLook}=await import('../models/park-guides/cartoon-wardrobe.js');
const engine=new B.NullEngine(),scene=new B.Scene(engine),node=new B.TransformNode('phoebe',scene),look=phoebeCartoonLook(),parts=createExplorer(scene,node,look,true,studio),head=parts.head.scaling.y,before=parts.root.scaling.y;
applyCartoonPhoebe(scene,parts);
assert(parts.cartoonPhoebe);assert(parts.root.scaling.y<before*.8&&parts.head.scaling.y>head*1.2);assert.equal(look.eyes,'blue');assert.equal(look.freckles,'light');
const pigtails=parts.meshes.filter(m=>m.name.includes('flowing-blonde-pigtail'));assert.equal(pigtails.length,2);
const tail=parts.meshes.filter(m=>m.name==='avatar-pony'||(m.metadata?.portraitHair==='ponytail'&&!m.metadata.crown));assert(tail.length>0);assert(tail.every(m=>!m.isEnabled()));
for(let i=0;i<24;i++){parts.updatePose(.08,0,false,false);parts.wave();assert(pigtails.every(m=>m.isEnabled()&&m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite)));assert(tail.every(m=>!m.isEnabled()));}
scene.dispose();engine.dispose();console.log('PASS actual cartoon child guide keeps exactly two original pigtails, proper child head proportion and hidden legacy/portrait ponytail throughout animation.');
