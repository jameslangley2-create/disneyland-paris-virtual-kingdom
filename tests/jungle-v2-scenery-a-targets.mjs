import {createRequire} from 'node:module';const require=createRequire(import.meta.url);globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');const B=globalThis.BABYLON;
import {createWildlifeA} from '../models/jungle-cruise/wildlife-v2-a.js';import {HABITATS,SPECIES,riverCenter,bankY} from '../models/jungle-cruise/rules-v2.js';
const eng=new B.NullEngine(),s=new B.Scene(eng),cam=new B.FreeCamera('cam',new B.Vector3(-15,30,-20),s);cam.setTarget(B.Vector3.Zero());const offset=new B.Vector3(-9,20.8125,-26.25),dir=offset.normalizeToNew().negate(),right=new B.Vector3(35/37,0,-12/37),up=new B.Vector3(36/185,4/5,105/185);
let missing=0,total=0;
for(let quality of [.65,1])for(let [species,water] of [['elephant',false],['elephant',true],['hippo',true],['crocodile',true]]){
 const a=createWildlifeA(s,species,{quality,id:species,variant:'adult'});a.root.rotation.y=Math.PI*.5;const sign=1;
 for(let emerge of [.45,.6,.8,1])for(let age of [600,1250,2900]){
  a.root.position.set(0,0,0);a.update(age,{emerge,water,ageMs:age,visible:true});a.root.computeWorldMatrix(true);a.root.getChildMeshes().forEach(m=>m.computeWorldMatrix(true));
  const y=SPECIES[species].aimY*(.5+emerge*.5),target=new B.Vector3(0,y,0);let hits=[];
  for(const [ux,uy] of [[0,0],[-.22,0],[.22,0],[0,-.15],[0,.15]]){const t=target.add(right.scale(ux)).add(up.scale(uy)),ray=new B.Ray(t.add(offset),dir,offset.length()+3);const p=s.pickWithRay(ray,m=>m.isEnabled()&&m.getTotalVertices()>0&&m.material?.alpha>=.89);hits.push(p.hit);}
  total++;if(!hits[0]){missing++;console.log('miss',quality,species,water,emerge,age,'adjacent',hits.slice(1).filter(Boolean).length);}
 }
 a.dispose();
}
eng.dispose();console.log('central ray misses',missing,'/',total);if(missing)process.exitCode=1
