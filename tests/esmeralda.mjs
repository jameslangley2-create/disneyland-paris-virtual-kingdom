import {createRequire} from 'node:module';import assert from 'node:assert/strict';const require=createRequire(import.meta.url);const B=globalThis.BABYLON=require('babylonjs');
const {buildParkGuides,updateParkGuides}=await import('../models/park-guides/guides.js');
const engine=new B.NullEngine(),scene=new B.Scene(engine),placement={id:"esmeralda-fortune",fortune:true,emporium:true,x:440,z:-.75,yaw:0,inside:true};let talked=null;
const g=buildParkGuides(scene,()=>{throw Error("generic avatar must not be invoked");},guide=>talked=guide,{placements:[placement]});
assert.equal(g.length,1);assert.equal(g[0].root.position.x,440);assert.equal(g[0].root.position.z,-.75);let vertexCount=0,minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,minZ=Infinity,maxZ=-Infinity;
for(const mesh of g[0].meshes){assert.ok(mesh.getTotalVertices()>0);assert.ok(mesh.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite));vertexCount+=mesh.getTotalVertices();mesh.computeWorldMatrix(true);const b=mesh.getBoundingInfo().boundingBox;minX=Math.min(minX,b.minimumWorld.x-440);maxX=Math.max(maxX,b.maximumWorld.x-440);minY=Math.min(minY,b.minimumWorld.y);maxY=Math.max(maxY,b.maximumWorld.y);minZ=Math.min(minZ,b.minimumWorld.z+.75);maxZ=Math.max(maxZ,b.maximumWorld.z+.75);}
assert.ok(minX>=-.81&&maxX<=.81&&maxY<3.32&&maxZ<=.74&&minZ>=-.72, JSON.stringify({minX,maxX,minY,maxY,minZ,maxZ}));
assert.ok(g[0].meshes.length<60);console.log("budget",g[0].meshes.length,vertexCount);assert.ok(vertexCount<34000);
g[0].meshes[0].actionManager.processTrigger(B.ActionManager.OnPickTrigger,B.ActionEvent.CreateNew(g[0].meshes[0]));assert.equal(talked,g[0]);
for(let i=0;i<160;i++)updateParkGuides(g,{x:441,z:2},.016,{gateOpened:true,inEmporium:true});
assert.equal(g[0].root.rotation.y,0);assert.ok(Math.abs(g[0].clockwork.head.rotation.y)>0.0001);assert.equal(g[0].root.isEnabled(),true);
updateParkGuides(g,{x:441,z:2},.016,{gateOpened:true,inEmporium:true,reduceMotion:true});assert.equal(g[0].clockwork.head.rotation.y,0);
updateParkGuides(g,{x:441,z:2},.016,{gateOpened:true,inEmporium:false});assert.equal(g[0].root.isEnabled(),false);
console.log('Esmeralda custom guide passed cabinet bounds, pick, motion/reduced motion, zone visibility.',g[0].meshes.length,'batches',vertexCount,'vertices',JSON.stringify({minX,maxX,minY,maxY,minZ,maxZ}));engine.dispose();
