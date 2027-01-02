// Deterministic native mesh budget for scenery only. Run with VK_BABYLON
// pointing at Babylon UMD package, or install Babylon in the test environment.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url),B=require(process.env.VK_BABYLON||'babylonjs');globalThis.BABYLON=B;
import {dressRiverBanks} from '../models/jungle-cruise-skipper-v4/river-banks.js';import {CHANNEL_HALF,pathFrame,SCENES} from '../models/jungle-cruise-skipper-v4/route.js';
const placeAt=(u,lat)=>{const f=pathFrame(u),d=Math.abs(lat)-CHANNEL_HALF;return{x:f.x+f.nx*lat,z:f.z+f.nz*lat,y:d<=0?-.02:.05+Math.min(1,d/1.15)*.2+Math.min(.7,Math.max(0,d-1.15)*.028)}};
assert.deepEqual(SCENES.map(s=>s.id),['tiki','temple','hippo','falls','savanna']);
const worldText=readFileSync(new URL('../models/jungle-cruise-skipper-v4/world.js',import.meta.url),'utf8');
assert(worldText.includes('vkSafariV4ScenicWaterVertexShader')&&worldText.includes('vkSafariV4ScenicFallsFragmentShader'));assert(!worldText.includes('vkJungleV2WaterVertexShader'));assert(worldText.includes('sky.metadata={noPhotoOcclusion:true,noShadow:true}'));assert(worldText.includes('skyMaterial.disableDepthWrite=true'));
for(const coarse of [true,false]){
 const scene=new B.Scene(new B.NullEngine()),root=new B.TransformNode('root',scene);let seed=41;
 const kit={root,mat:{},own:x=>x,material:(n,h)=>{const m=new B.StandardMaterial(n,scene);m.diffuseColor=B.Color3.FromHexString(h);return m;},custom:(name,p,i,m,root,uv,colors)=>{const mesh=new B.Mesh(name,scene),normals=[];B.VertexData.ComputeNormals(p,i,normals);const d=new B.VertexData();d.positions=p;d.indices=i;d.normals=normals;d.colors=colors;d.uvs=uv;d.applyToMesh(mesh);mesh.material=m;mesh.parent=root;return mesh;}};
 const metrics=dressRiverBanks(kit,placeAt,{coarse,rng:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
 assert(metrics.vertices<=(coarse?307704:624816),'do not exceed Build0073 bank vertex budget');assert(metrics.triangles<=(coarse?347708:735922),'do not exceed Build0073 bank triangle budget');assert(metrics.sections<132);
 for(const m of scene.meshes){assert(m.isPickable===false);const p=m.getVerticesData(B.VertexBuffer.PositionKind),i=m.getIndices();assert(p.every(Number.isFinite));assert(i.every(v=>v>=0&&v<p.length/3));assert(m.getTotalVertices()<=65535,'budget WebGL1-safe spatial batches');}
 console.log('V4 scenic bank pass',coarse?'mobile':'desktop',metrics);scene.getEngine().dispose();
}
