import {createExplorer} from "../../avatar.js";
import {kits,clothing,equip} from "../../wardrobe.js";
import {attachAnatomicalHead} from "./anatomical.js";
const B=BABYLON,canvas=document.getElementById("render"),status=document.getElementById("status");
const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true}),scene=new B.Scene(engine);
scene.clearColor=new B.Color4(.13,.19,.27,1);
const hemi=new B.HemisphericLight("preview-hemi",new B.Vector3(0,1,0),scene);hemi.intensity=.61;hemi.groundColor=new B.Color3(.30,.27,.25);
const key=new B.DirectionalLight("preview-key",new B.Vector3(-.45,-.8,-.7),scene);key.position.set(3,5,6);key.intensity=.58;
const rim=new B.DirectionalLight("preview-rim",new B.Vector3(.4,-.5,.8),scene);rim.intensity=.36;rim.diffuse=new B.Color3(.78,.87,1);
const look={face:"oval",eyes:"hazel",expression:"friendly",eyeModel:"authored",gender:"male",skinMaterial:"textured",skin:"#d6a27e",hair:"#503a32",outfit:"#385b78",trousers:"#303b4a",hairStyle:"classic",hairModel:"authored",outfitStyle:"varsity",hat:"none",glasses:"none",beard:"none",bottoms:"jeans",shoes:"trainers"};
const get=id=>document.getElementById(id), options={
 kit:kits.map(k=>[k.id,k.name]),expression:[["friendly","Friendly"],["neutral","Neutral"]],eyeModel:[["authored","Authored iris & sclera"],["simple","Simple sculpted eyes"]],hairModel:[["authored","Authored when fitted"],["sculpt","Existing sculpt"]],skinMaterial:[["textured","Authored skin detail"],["sculpt","Sculpt tint only"]],gender:["male","female"],face:["oval","angular","round"],
 skin:["#ffdbbf","#f1c7a5","#d6a27e","#ba7959","#a96f4f","#865238","#70452f","#472b24"].map((x,i)=>[x,["Porcelain","Ivory","Warm beige","Caramel","Golden tan","Chestnut","Deep brown","Espresso"][i]]),
 hair:["#241b18","#503a32","#a8753e","#d8c18a","#8b929c"].map((x,i)=>[x,["Black","Brown","Auburn","Blonde","Silver"][i]]),
 eyes:["hazel","blue","green","brown","grey"],hairStyle:["classic","long","bun","spiky","curly","crop","bob","ponytail","side part","twin buns","curly bob","long curls"],
 beard:["none","stubble","moustache","goatee","full beard"],
 hat:["none",...Object.values(clothing).filter(x=>x[0]==="hat").map(x=>x[1])],
 glasses:["none","round","square","sunglasses"]
};
for(const [id,values] of Object.entries(options)){
 for(const item of values){const [val,label]=Array.isArray(item)?item:[item,item];get(id).add(new Option(label,val))}
 if(look[id])get(id).value=look[id];
}
let activeLook={...look};
const roots={}, avatars={};
for(const name of ["current","anatomical"]){
 roots[name]=new B.TransformNode("preview-"+name,scene);avatars[name]=createExplorer(scene,roots[name],look);
}
const anatomical=attachAnatomicalHead(scene,avatars.anatomical);
const camera=new B.ArcRotateCamera("preview",Math.PI/2,1.53,1.48,new B.Vector3(0,2.54,0),scene);
camera.fov=.7;camera.minZ=.01;camera.lowerRadiusLimit=.65;camera.upperRadiusLimit=8;camera.attachControl(canvas,true);
scene.activeCamera=camera;
function apply(a){
 activeLook={...a};
 avatars.current.apply(a);anatomical.apply(a);
}
function chooseKit(){
 const selected=kits.find(k=>k.id===get("kit").value);
 equip(activeLook,selected.items);get("hat").value=activeLook.hat;get("glasses").value=activeLook.glasses;
}
function update(){
 const a={...activeLook};
 for(const id of Object.keys(options))if(id!=="kit")a[id]=get(id).value;
 apply(a);
}
function model(){
 for(const [name,root] of Object.entries(roots))root.setEnabled(name===get("model").value);
 status.textContent=get("model").selectedOptions[0].text+" · "+get("kit").selectedOptions[0].text;
}
function view(){
 camera.alpha=Math.PI/2;camera.beta=1.53;
 camera.radius=get("view").value==="portrait"?1.48:5.65;
 camera.target.set(0,get("view").value==="portrait"?2.54:1.45,0);
}
get("kit").addEventListener("change",()=>{chooseKit();update();model()});
for(const id of Object.keys(options))if(id!=="kit")get(id).addEventListener("change",update);
get("model").addEventListener("change",model);get("view").addEventListener("change",view);get("reset").addEventListener("click",view);
chooseKit();update();model();view();
window.addEventListener("resize",()=>engine.resize());
window.test={avatars,anatomical,apply,look,scene,camera,roots,model,view};
await scene.whenReadyAsync();scene.render();window.ready=true;
engine.runRenderLoop(()=>{
 const dt=Math.min(.045,engine.getDeltaTime()/1000),pose=get("pose").value;
 const parts=avatars[get("model").value];
 parts.updatePose(dt,pose==="walk"?4:pose==="run"?8:0,pose==="run",pose==="jump");
 if(parts===avatars.anatomical)anatomical.animateFace(dt,get("facemotion").value==="natural");
 scene.render();
});
