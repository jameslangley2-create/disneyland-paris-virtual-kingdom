import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createFrontStaticLifecycle} from '../models/railroad/front-static-runtime.js';
import {captureFrontScenery,createFantasylandStreaming} from '../models/fantasyland/zone-runtime.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const engine=new B.NullEngine(),scene=new B.Scene(engine),player=new B.TransformNode('player',scene);
const light=new B.DirectionalLight('sun',new B.Vector3(0,-1,0),scene),shadows=new B.ShadowGenerator(64,light);
const shared=new B.StandardMaterial('shared',scene);
const owned=createFrontStaticLifecycle(scene),roots={},count=()=>[scene.meshes.length,scene.materials.length,scene.geometries.length,scene.transformNodes.length];
let fail=false,readyCalls=0,late;
const create=(id,z)=>{const root=new B.TransformNode(id,scene),m=B.MeshBuilder.CreateBox(id+'-mesh',{size:2},scene);m.parent=root;m.position.z=z;m.material=new B.StandardMaterial(id+'-material',scene);shadows.addShadowCaster(m);return root;};
function lateMesh(root){late=B.MeshBuilder.CreateBox('late-shared',{},scene);late.parent=root;late.position.z=10;late.material=shared;shadows.addShadowCaster(late);}
roots.hidden=owned.add('hidden',()=>create('hidden',10),{onlyIfHidden:true,ready:async root=>{readyCalls++;lateMesh(root);if(fail)throw Error('injected async failure');}});lateMesh(roots.hidden);
roots.visible=owned.add('visible',()=>create('visible',-70),{onlyIfHidden:true});
const full=count();let captured;
const front={suspend(){captured=captureFrontScenery(scene,player);owned.suspend();captured.suspend();},releaseOwned(){owned.releaseOwned();captured.pruneDisposed();},needsRestore:()=>owned.needsRestore(),prepareResume:a=>owned.prepareResume(a),rollbackPrepared:()=>owned.rollbackPrepared(),resume(){captured.resume();owned.resume((id,root)=>roots[id]=root);}};
const rear={root:null,build:()=>create('rear',-100)};const stream=createFantasylandStreaming(scene,rear,front);
for(let i=0;i<2;i++){
 const original=roots.hidden,lateOriginal=late,keep=roots.visible;
 assert(await stream.transitionTo(true));assert(original.isDisposed());assert(lateOriginal.isDisposed());assert(!shadows.getShadowMap().renderList.includes(lateOriginal));assert(!keep.isDisposed()&&keep.getChildMeshes()[0].isEnabled());assert(scene.materials.includes(shared));const back=count();
 fail=true;assert.equal(await stream.transitionTo(false),false);assert(stream.loaded);assert.deepEqual(count(),back);assert(scene.materials.includes(shared));assert(late.isDisposed());assert(!shadows.getShadowMap().renderList.includes(late));
 fail=false;assert(await stream.transitionTo(false));assert(!stream.loaded);assert.deepEqual(count(),full);assert(roots.hidden.getChildMeshes().every(m=>m.isEnabled()));assert.equal(roots.visible,keep);assert(!late.isDisposed());
}
assert.equal(readyCalls,4);console.log('PASS exact hidden scope, visible scope retained, late shadow cleanup, shared material, async rollback and two round trips');
scene.dispose();engine.dispose();
