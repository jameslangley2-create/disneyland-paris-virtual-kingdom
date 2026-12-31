import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const B=require(process.env.VKBABYLON||'babylonjs');globalThis.BABYLON=B;
(async()=>{
 const {buildSceneA}=await import('../models/jungle-cruise/scenery-v2-a.js');
 const {createWildlifeA,createPropA}=await import('../models/jungle-cruise/wildlife-v2-a.js');
 const assert=require('assert');
 for(const quality of [.65,1])for(const id of ['dock','elephant','tiki']){
  const eng=new B.NullEngine(),s=new B.Scene(eng);const before={meshes:s.meshes.length,materials:s.materials.length,textures:s.textures.length,transformNodes:s.transformNodes.length};
  const build=buildSceneA(s,id,{quality});let q=build.metrics;assert(quality===1||q.vertices<150000,"compact scene exceeds vertex budget");console.log(JSON.stringify({id,quality,...q,sceneMaterials:s.materials.length,sceneTextures:s.textures.length}));
  const a=[];
  for(const species of ['elephant','elephant','hippo','crocodile']){let actor=createWildlifeA(s,species,{quality,id:species+a.length,variant:species==='elephant'&&a.length===1?'calf':'adult',kit:build.kit});
    assert(actor);a.push(actor);actor.root.position.set(3+a.length*.9,0,2);
    for(let i=0;i<5;i++)actor.update(i*333,{emerge:Math.min(1,.1+i*.28),ageMs:i*333,water:species!=='elephant'||a.length===1});for(const m of actor.root.getChildMeshes()){m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;assert([b.minimumWorld,b.maximumWorld].every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)),'NaN bounding box '+m.name);}
  }
  for(const kind of ['rock','fuel','film']){const v=createPropA(s,kind,{quality,kit:build.kit,id:kind,radius:.51});assert(v);a.push(v);v.update(777);}
  build.update(1655);console.log(JSON.stringify({id,quality,actorMeshes:a.reduce((n,p)=>n+p.root.getChildMeshes().length,0),actorVertices:a.reduce((n,p)=>n+p.root.getChildMeshes().reduce((q,m)=>q+m.getTotalVertices(),0),0)}));
  a.forEach(v=>v.dispose());build.dispose();
  const after={meshes:s.meshes.length,materials:s.materials.length,textures:s.textures.length,transformNodes:s.transformNodes.length};console.log('disposed',JSON.stringify(before),JSON.stringify(after));assert(after.meshes===before.meshes&&after.textures===before.textures&&after.materials===before.materials&&after.transformNodes===before.transformNodes,'resource retained');
  s.dispose();eng.dispose();
 }
 console.log('PASS all A scenes + actors finite bounds and exact texture/mesh teardown');
})().catch(e=>{console.error(e);process.exit(1)});
