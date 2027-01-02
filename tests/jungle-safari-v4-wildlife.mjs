import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),B=require('babylonjs');
globalThis.BABYLON=B;
const {buildAnimal,animalPoseEnvelope}=await import('../models/jungle-cruise-skipper-v4/animals.js');
const engine=new B.NullEngine(),scene=new B.Scene(engine);
const speciesList=['hippo','crocodile','elephant','rhino','lion','hyena','flamingo','toucan','monkey','snake'];
for(const quality of [.65,1]){
 for(const species of speciesList){
  const a=buildAnimal(scene,species,{quality,id:'qa-'+species});
  a.root.position.set(4.2,.4,13);a.root.rotation.y=.7;
  const phases=[0,.04,.12,.36,.45,.68,.75,.86,.94,.995,1],nodes=a.root.getChildTransformNodes(false);
  const meshes=a.root.getChildMeshes(),count=meshes.length,vertices=meshes.reduce((n,m)=>n+m.getTotalVertices(),0),tris=meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),poses=[];
  for(const p of phases){
   a.setLife(p,2+p*4,.7);
   assert.deepEqual(a.root.position.asArray(),[4.2,.4,13]);assert.equal(a.root.rotation.y,.7);
   assert.equal(a.root.getChildMeshes().length,count);
   for(const node of nodes)assert.ok([...node.position.asArray(),...node.rotation.asArray(),...node.scaling.asArray()].every(Number.isFinite),species+': nonfinite pose');
   assert.equal(a.root.isEnabled(),p>0&&p<1&&(!['hippo','crocodile'].includes(species)||animalPoseEnvelope(species,p).emerge>.015));
   poses.push(nodes.map(n=>[...n.position.asArray(),...n.rotation.asArray(),...n.scaling.asArray()]));
  }
  assert.notDeepEqual(poses[3],poses[6]);
  console.log(quality,species,count,vertices,tris);
  a.dispose();assert.equal(scene.meshes.length,0);
 }
}
scene.dispose();engine.dispose();
