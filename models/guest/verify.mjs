// Run in Node 20+ with BABYLON_LOCAL_JS set to the Babylon UMD script.
// No browser, network requests, save data or third-party test plugins.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {resolve} from "node:path";
import {kits,equip} from "../../wardrobe.js";

const require=createRequire(import.meta.url);
const B=globalThis.BABYLON=require(process.env.BABYLON_LOCAL_JS?
  resolve(process.env.BABYLON_LOCAL_JS):"babylonjs");
const network=globalThis.fetch;
globalThis.fetch=async url=>{
  assert.equal(url.protocol,"file:");
  return new Response(await readFile(url));
};
const {createExplorer,prepareClassic}=await import("../../avatar.js?v=etoile1");
const studio=await import("./stylised.js");
await prepareClassic();
globalThis.fetch=network;

const engine=new B.NullEngine(),scene=new B.Scene(engine);
const make=(name,style)=>createExplorer(scene,new B.TransformNode(name,scene),a,false,style);
const a={...studio.defaults,gender:"male",face:"oval",glasses:"none",beard:"none"};
equip(a,kits[0].items);
const p=make("studio",studio),normal=make("normal",null);
assert(!normal.meshes.some(m=>m.name.startsWith("stylised-")));
assert(!normal.root.metadata?.stylised);
assert.equal(p.root.metadata.stylised,true);
const find=name=>p.meshes.filter(m=>m.name===name);
const head=find("avatar-head")[0],eyes=find("stylised-eye");
assert.equal(find("avatar-head").length,1);
assert.equal(eyes.length,2);
assert.equal(find("avatar-ear-stud").length,2);
assert.equal(find("avatar-hoop").length,2);
assert.equal(find("avatar-jacket-embroidery").length,1);
assert.equal(find("avatar-varsity-undershirt").length,1);
assert.equal(find("avatar-varsity-open-edge").length,2);
assert.equal(head.material.bumpTexture.name,"guest-skin-pore-normal");
assert.equal(p.materials.coat.diffuseTexture.name,"guest-wool-weave");
p.apply({...a,bottoms:"jeans"});assert.equal(p.materials.pants.diffuseTexture.name,"guest-denim-weave");
p.apply({...a,bottoms:"chinos"});assert.equal(p.materials.pants.diffuseTexture.name,"guest-wool-weave");p.apply(a);
assert.equal(studio.defaults.skin,"#f1c7a5");
assert.equal(studio.defaults.earrings,"none");
const lanyard=p.meshes.filter(m=>m.name.startsWith("avatar-lanyard-"));
assert(lanyard.length>=15&&lanyard.every(m=>m.isEnabled()));
p.apply({...a,lanyard:"hide"});assert(lanyard.every(m=>!m.isEnabled()));
p.apply({...a,lanyard:"show"});assert(lanyard.every(m=>m.isEnabled()));
assert(find("avatar-ear-stud").every(m=>!m.isEnabled()));
assert(find("avatar-hoop").every(m=>!m.isEnabled()));
const position=B.VertexBuffer.PositionKind;
const weights=B.VertexBuffer.MatricesWeightsKind;
const vertices=m=>m.getVerticesData(position);
const initial=vertices(head).slice();
const cut=vertices(p.torso).slice();
const print=vertices(find("avatar-jacket-embroidery")[0]).slice();
p.apply({...a,gender:"female"});
assert.notDeepEqual(vertices(head),initial);
assert.notDeepEqual(vertices(p.torso),cut);
assert.notDeepEqual(vertices(find("avatar-jacket-embroidery")[0]),print);
p.apply(a);
assert.deepEqual(vertices(p.torso),cut);
assert.deepEqual(vertices(find("avatar-jacket-embroidery")[0]),print);
const counts=()=>[scene.meshes.length,scene.skeletons.length,scene.textures.length,scene.materials.length];
const before=counts();
const bodyParts=["avatar-thigh","avatar-shorts","avatar-bare-arm","avatar-upper-arm"];
for(const name of bodyParts){
  assert.equal(find(name).length,2);
  for(const mesh of find(name)){
    const w=mesh.getVerticesData(weights);
    assert.equal(w.length,mesh.getTotalVertices()*4);
    for(let i=0;i<w.length;i+=4){
      const sum=w[i]+w[i+1]+w[i+2]+w[i+3];
      assert(Math.abs(sum-1)<.00001 && Math.min(...w.slice(i,i+4))>=0,name+" skinning weights");
    }
  }
}
const open=vertices(find("stylised-upper-lid")[0]).slice();
for(let i=0;i<140;i++)p.updatePose(1/60);
assert(eyes.every(m=>!m.isEnabled()));
assert.notDeepEqual(open,vertices(find("stylised-upper-lid")[0]));
for(let i=0;i<18;i++)p.updatePose(1/60);
assert(eyes.every(m=>m.isEnabled()));
assert.deepEqual(open,vertices(find("stylised-upper-lid")[0]));
const choices=studio.options;
const skins=["#ffdbbf","#f1c7a5","#d6a27e","#ba7959","#a96f4f","#865238","#70452f","#472b24"];
const styles=Object.keys(p.groups);
for(const style of studio.hairChoices){assert(styles.includes(style));p.apply({...a,hairStyle:style});assert.equal(find("avatar-hair-cap")[0].isEnabled(),style!=="bald");}
const beardMesh=find("avatar-facial-hair-strands")[0];
for(const beard of ["none","full beard","goatee","moustache","stubble",...studio.beardChoices]){
 p.apply({...a,beard});assert.equal(beardMesh.isEnabled(),beard!=="none");
 if(beard!=="none")assert(beardMesh.getTotalVertices()>20&&vertices(beardMesh).every(Number.isFinite),beard);
}
p.apply({...a,beard:"short boxed beard",hat:"navy cap"});assert(beardMesh.isEnabled(),"headwear does not hide facial hair");
p.apply(a);

const take=(list,i)=>list[i%list.length];
let n=0;
for(const gender of ["male","female"])for(const build of choices.build)
for(const face of ["oval","angular","round"])for(const kit of kits)for(const skin of skins){
  equip(a,kit.items);
  Object.assign(a,{gender,build,face,skin,hairStyle:take(styles,n),beard:take(["none","full beard","goatee","moustache","stubble",...studio.beardChoices],n),
    eyes:take(["blue","green","brown","grey","hazel"],n),eyeSize:take(choices.eyeSize,n),
    eyeShape:take(choices.eyeShape,Math.floor(n/3)),brows:take(choices.brows,Math.floor(n/5)),
    nose:take(choices.nose,Math.floor(n/7)),glasses:take(["none","round","square","sunglasses"],n),
    earrings:take(choices.earrings,n),freckles:take(choices.freckles,Math.floor(n/2))});
  p.apply(a);
  p.updatePose(1/60,take([0,6,10,10],n),n%4>=2,n%4===3);
  assert(head.isEnabled()&&head.metadata.model==="stylised");
  assert(find("avatar-ear-stud").every(m=>m.isEnabled()===(a.earrings==="studs")));
  assert(find("avatar-hoop").every(m=>m.isEnabled()===(a.earrings==="hoops")));
  assert.equal(find("avatar-jacket-embroidery")[0].isEnabled(),kit.id==="park");
  assert.equal(find("avatar-high-curls")[0].isEnabled(),a.hairStyle==="high curls"&&kit.id==="park");
  assert.equal(head.material.diffuseTexture.name,a.freckles==="light"?"guest-skin-freckles":"guest-skin-plain");
  assert.equal(head.material.diffuseColor.toHexString(),B.Color3.FromHexString(skin).scale(.80).toHexString());
  assert(vertices(head).every(Number.isFinite));
  assert(head.morphTargetManager.getTarget(0).getPositions().every(Number.isFinite));
  assert(eyes.every(m=>vertices(m).every(Number.isFinite)));
  for(const leg of find("avatar-thigh")){
    assert(leg.isEnabled());leg.skeleton.prepare(true);
    assert(leg.skeleton.getTransformMatrices(leg).every(Number.isFinite));
  }
  assert(find("avatar-shorts").every(m=>m.isEnabled()===(kit.id==="classic")));
  assert(find("avatar-varsity-snap").every(m=>m.isEnabled()===(kit.id==="park")));
  assert(p.root.position.asArray().every(Number.isFinite));
  n++;
}
p.apply({...a,gender:"male",face:"oval",nose:"classic"});
assert.deepEqual(vertices(head),initial);
assert.deepEqual(vertices(p.torso),cut);
assert.deepEqual(vertices(find("avatar-jacket-embroidery")[0]),print);
assert.deepEqual(counts(),before,"appearance changes must reuse meshes and materials");
for(const gender of ["male","female"]){
  p.apply({...a,gender});
  for(let i=0;i<60;i++)p.updatePose(1/60);
  const height=()=>p.wrists[1].computeWorldMatrix(true).getTranslation().y;
  const low=height();
  p.wave();
  const wrist=[];
  for(let i=0;i<144;i++){
    p.updatePose(1/60);
    wrist.push(p.wrists[1].rotation.z);
    if(i===43)assert(height()>low+.79,gender+" greeting raises the hand");
  }
  assert(Math.max(...wrist)-Math.min(...wrist)>.68,"wrist sweeps both ways");
  assert(Math.abs(height()-low)<.075,"hand returns to idle");
}
console.log(n,"looks, greetings, both rigs, weight sums, eyelids, morphs, kits and resource counts passed");
engine.dispose();
