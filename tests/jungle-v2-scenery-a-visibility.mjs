import {createRequire} from 'node:module';const require=createRequire(import.meta.url);globalThis.BABYLON=require(process.env.VKBABYLON||'babylonjs');const B=globalThis.BABYLON;
import {buildSceneA} from '../models/jungle-cruise/scenery-v2-a.js';import {HABITATS,SPECIES,SCENE_LAYOUTS,riverCenter,bankY,cameraForScene} from '../models/jungle-cruise/rules-v2.js';
const eng=new B.NullEngine(),s=new B.Scene(eng),cam=new B.FreeCamera('camera',new B.Vector3(-15,30,-20),s);cam.setTarget(B.Vector3.Zero());const offset=new B.Vector3(-9,20.8125,-26.25),dir=offset.normalizeToNew().negate(),right=new B.Vector3(35/37,0,-12/37),up=new B.Vector3(36/185,4/5,105/185);
let blocked=0;
for(let quality of [.65,1])for(let name of ['elephant','tiki']){const a=buildSceneA(s,name,{quality});const L=a.layout;a.root.computeWorldMatrix(true);for(let m of a.root.getChildMeshes())m.computeWorldMatrix(true);
 for(let h of HABITATS[name]){let z=riverCenter(name,h.x)+h.offset,y=h.perchY??(h.water?0:bankY(name,h.x,z));const spec=SPECIES[h.species],target=new B.Vector3(h.x,y+spec.aimY,z);let hits=[];
  for(let [ux,uy] of [[0,0],[-.32,0],[.32,0],[0,-.2],[0,.2]]){let t=target.add(right.scale(ux)).add(up.scale(uy)),origin=t.add(offset),r=new B.Ray(origin,dir,offset.length()-.045);let p=s.pickWithRay(r,m=>m.getTotalVertices()>0&&!m.metadata?.noShadow&&(!m.material||!Number.isFinite(m.material.alpha)||m.material.alpha>=.89));hits.push(p.hit?{m:p.pickedMesh?.name,dist:(offset.length()-p.distance).toFixed(2),point:p.pickedPoint?.asArray().map(x=>x.toFixed(1))}:null);}
  blocked+=hits.filter(Boolean).length;console.log(name,quality,h.x,h.species,'LOS',hits.filter(Boolean).length+'/5',JSON.stringify(hits));
 }
 a.dispose();}
eng.dispose();console.log('Blocked rays:',blocked);if(blocked)process.exitCode=1
