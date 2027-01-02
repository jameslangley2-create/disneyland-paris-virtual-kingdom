import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);const B=req(process.env.VK_BABYLON||'babylonjs');globalThis.BABYLON=B;
import {buildDockBanksRefined} from '../models/jungle-cruise/dock-banks-refined.js';
import {jungleDockWalks,jungleDockRoom,jungleBoarding,jungleDockSpawn} from '../models/jungle-cruise/dock-layout.js';
for(const compact of [true,false]){
 const engine=new B.NullEngine(),scene=new B.Scene(engine),root=new B.TransformNode('scenery',scene),t={B,mat:(n,h,e,s)=>{const m=new B.StandardMaterial(n,scene);m.diffuseColor=B.Color3.FromHexString(h);m.specularColor.set(s,s,s);m.emissiveColor=m.diffuseColor.scale(e);return m;}};
 const metrics=buildDockBanksRefined(t,root,{compact});assert(metrics.meshes<=35);assert(metrics.vertices<(compact?100000:170000));assert(metrics.triangles<(compact?160000:250000));for(const p of metrics.anchors){assert(!jungleDockWalks(p.x+jungleDockRoom.x,p.z,0),`scenic anchor on deck ${JSON.stringify(p)}`);assert(Math.hypot(p.x+jungleDockRoom.x-jungleDockSpawn.x,p.z-jungleDockSpawn.z)>1.5,'clear arrival spawn');assert(Math.hypot(p.x+jungleDockRoom.x-jungleBoarding.x,p.z-jungleBoarding.z)>2,'clear boarding approach');}
 for(const mesh of root.getChildMeshes()){assert(!mesh.isPickable);assert(mesh.parent===root);const vs=mesh.getVerticesData(B.VertexBuffer.PositionKind),ix=mesh.getIndices();assert(vs.every(Number.isFinite));assert(ix.every(i=>i>=0&&i<vs.length/3));}
 console.log(JSON.stringify({compact,...metrics,anchors:metrics.anchors.length}));scene.dispose();engine.dispose();
}
