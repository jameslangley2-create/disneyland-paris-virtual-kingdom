// Exact photo-restored sign geometry and localized Emporium regressions.
// No browser/DOM or source photo is needed by this deterministic mesh test;
// actual device rendering of the bundled WebP is covered by visual playtests.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildMainStreetFacades} from '../models/main-street/facades.js';
import {mainStreetBuildings,mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const grad={addColorStop(){}},ctx=new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:100}):k==='createLinearGradient'||k==='createRadialGradient'?()=>grad:t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
for(const compact of [true,false]){
 globalThis.window={matchMedia:()=>({matches:compact}),addEventListener(){},removeEventListener(){}};
 const engine=new B.NullEngine(),scene=new B.Scene(engine),root=buildMainStreetFacades(scene,null,{enhancedArchitecture:true,richMaterials:true,architecturalLighting:true}),count=root.metadata.emporiumArt;
 assert.equal(root.metadata.facades,17);assert.equal(count.marquees,2);assert.equal(count.raisedLetters,32);assert.equal(count.verticalFaces,2);assert.equal(count.borderBulbs,176);assert.equal(count.stainedGlassBays,5);assert(count.verandahLacePanels>=24);
 const meshes=root.getChildMeshes(),letters=meshes.filter(m=>m.material?.name==='main-street-emporiumLetter'),marquees=meshes.filter(m=>m.material?.name==='main-street-emporiumMarquee');assert.equal(letters.length,1);assert.equal(marquees.length,1);
 // A single shared sign material atlas, safe UVs and both real depth faces.
 for(const m of [...letters,...marquees])assert(m.getVerticesData(B.VertexBuffer.UVKind).every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 assert(letters[0].getTotalVertices()>500,'letters must be dimensional silhouette faces, not generic font labels');
 let vertices=0,triangles=0;for(const m of meshes){const p=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind),world=m.computeWorldMatrix(true);for(let i=0;i<p.length;i+=3){const {x,y,z}=B.Vector3.TransformCoordinates(B.Vector3.FromArray(p,i),world);assert([x,y,z,...n.slice(i,i+3)].every(Number.isFinite));assert(mainStreetBuildings.some(b=>Math.abs(x-b.x)<b.halfW+.001&&Math.abs(z-b.z)<b.halfD+.001),m.name+' outside existing facade footprint '+[x,y,z]);}vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;}
 const entry=scene.getTransformNodeByName('open-shopfront-emporium');assert.equal(entry.metadata.openDoor,true);assert.equal(entry.metadata.doorDepth,1.82);assert.equal(entry.metadata.realWindowDisplays,2);assert(!mainStreetFacadeBlocks(12.5,7.85));assert(!mainStreetFacadeBlocks(0,-17));assert(vertices<=(compact?240000:375000));// Casey's separate authored facade replacement isolates its fallback and signs into their own batches.
 const caseyBatches=meshes.filter(m=>m.name.startsWith('main-street-caseys-hero-'));assert(caseyBatches.length<=14,'independent Casey fallback/sign budget exceeded');assert(meshes.length-caseyBatches.length<=101,'non-Casey facade batch budget exceeded');assert(scene.textures.length<=15);console.log(compact?'compact':'desktop',JSON.stringify({vertices,triangles,meshes:meshes.length,textures:scene.textures.length,counts:count}));scene.dispose();engine.dispose();
}
console.log('PASS exact four-panel Emporium sign relief, shared texture, original doorway, clear paths, facades and compact geometry budget');
