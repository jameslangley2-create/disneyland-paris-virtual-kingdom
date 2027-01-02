import {buildLandmarks,prepareLandmarks} from "./models/resort-landmarks/landmarks.js?v=arrival-hotel-0051";
import {closedTeaserLandmarks,closedTeaserCafe} from './models/disney-village/teaser-layout.js?v=1';
import {disneyVillageOpen} from "./models/disney-village/closure.js?v=teasers1";
import {villageRock,villageGate} from "./models/disney-village/layout.js?v=1";
// The restored pre-road skyline is decorative only, so preload its original combined authored asset.
// Never load Village road/buildings here; those remain controlled by disneyVillageOpen.
if(!disneyVillageOpen)prepareLandmarks(true);
// Scenic silhouettes beyond the walkable courtyard. No portals or map markers.
export function resortBackdrop(scene,villageOpen=false,villageClosed=false){
  const B=BABYLON,M=B.MeshBuilder,V=B.Vector3;
  const batches=new Map(),fallbackSigns=[];
  function flush(label){
    const out=[];for(const [finish,parts] of batches){const batch=B.Mesh.MergeMeshes(parts,true,true);batch.name=finish.name+"-"+label;batch.isPickable=false;out.push(batch);}
    batches.clear();return out;
  }
  function paint(name,hex){
    const m=new B.StandardMaterial("resort-"+name,scene);
    m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.08,.08,.08);
    return m;
  }
  const ivory=paint("ivory","#fff0c9"),gold=paint("gold","#edb348"),rose=paint("rose","#dc7169");
  const blue=paint("blue","#284783"),teal=paint("turquoise","#238284"),ink=paint("ink","#223955");
  const pine=paint("pine","#24624d"),lime=paint("leaf","#63964e"),mist=paint("hills","#68999a");
  const lamps=paint("windows","#ffda8c");lamps.emissiveColor.set(.35,.24,.09);
  function add(mesh,material,x,y,z){
    mesh.position.set(x,y,z);mesh.material=material;
    if(!batches.has(material))batches.set(material,[]);
    batches.get(material).push(mesh);return mesh;
  }
  const block=(m,x,y,z,w,h,d)=>add(M.CreateBox("block",{width:w,height:h,depth:d},scene),m,x,y,z);
  const tower=(m,x,y,z,h,b,t,n=16)=>add(M.CreateCylinder("tower",{height:h,diameterBottom:b,diameterTop:t,tessellation:n},scene),m,x,y,z);
  function oval(m,x,y,z,w,h,d){
    const mesh=add(M.CreateSphere("crown",{diameter:1,segments:6},scene),m,x,y,z);
    mesh.scaling.set(w,h,d);return mesh;
  }
  function line(m,a,b,r){
    const p=new V(...a),q=new V(...b),mid=V.Center(p,q);
    const mesh=tower(m,mid.x,mid.y,mid.z,V.Distance(p,q),r,r,6);
    mesh.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),q.subtract(p).normalize(),new B.Quaternion());
  }
  function marquee(name,text,x,y,z,width,height,angle){
    const tex=new B.DynamicTexture(name+"-type",{width:1024,height:128},scene,true);
    const ctx=tex.getContext();
    ctx.fillStyle="#192e60";ctx.fillRect(0,0,1024,128);
    ctx.strokeStyle="#ffd272";ctx.lineWidth=6;ctx.strokeRect(5,5,1014,118);
    ctx.fillStyle="#fff1bd";ctx.textAlign="center";ctx.font="bold 79px Georgia";
    ctx.fillText(text,512,92,962);tex.update();
    const face=M.CreatePlane(name,{width,height},scene);
    face.position.set(x,y,z);face.rotation.y=angle;face.isPickable=false;
    const sign=new B.StandardMaterial(name+"-enamel",scene);
    sign.disableLighting=true;sign.emissiveTexture=tex;face.material=sign;fallbackSigns.push(face);
  }
  // A continuous horizon, with near groups kept low in front of the signs.
  block(lime,0,-.32,116,245,.5,172);
  for(let i=0;i<25;i++){
    const a=(i-12)*.102;
    if(villageOpen&&Math.sin(a)*118>42)continue; // old horizon hill would intrude into the Village skyline
    oval(mist,Math.sin(a)*118,-3,107+Math.cos(a)*94,49,26+13*Math.sin(4*i),38);
  }
  for(const s of [-1,1]){
    for(let i=0;i<27;i++){
      const z=44+4.65*i;
      if(villageOpen&&s===1&&z>=70)continue; // keep the walkable village free of old horizon trees/hills
      const nearTeaser=villageClosed&&z>85&&z<148;
      oval(mist,s*((nearTeaser?105:86)+6*Math.cos(i)),0,z,44,18+11*Math.cos(i*1.7),29);
      // Keep a sightline through the exterior tree belt to the closed café.
      // The actual Esplanade wall, gardens and collision footprint are unchanged.
      if((villageClosed&&z>87&&z<148)||(s===1&&!villageClosed&&Math.abs(z-104)<12))continue;
      const h=6+2*Math.sin(i*4.3+s);
      oval(i%3?pine:lime,s*(47+Math.sin(i)*2),1.5,z,10,h,10);
      tower(i%2?pine:lime,s*52,5,z,h*1.85,4.5,.08,9);
    }
  }
  for(let i=-12;i<=12;i++){
    oval(i%2?lime:pine,i*4.1,1.7,151+Math.cos(i)*2,9,6+Math.cos(i*1.35)*3,9);
    if(Math.abs(i)<4||Math.abs(i)>9)tower(pine,i*4,6,158,13+Math.sin(i)*4,6,.1);
  }
  flush("landscape");
  // Lightweight fallback façades remain while the authored geometry loads.
  // Disney Adventure World: a stepped cinema entrance and a cross-braced studio tank.
  const sx=-34;
  block(rose,sx,5,164,26,10,8);
  for(let i=-3;i<=3;i++){
    const x=sx+i*3.5,h=15-Math.abs(i)*1.6;
    block(ivory,x,h/2,160,3.48,h,2);
    block(gold,x,h,160,3.58,.32,2.28);
    block(teal,x,h-1.75,158.9,2.42,2.6,.27);
    for(const dx of [-1,0,1])block(ink,x+dx,5.7,158.8,.72,5.7,.32);
  }
  block(blue,sx,9.66,158,25,2.9,2);
  marquee("adventure-world","DISNEY ADVENTURE WORLD",sx,9.66,156.93,24.8,2.8,0);
  for(const s of [-1,1]){
    const x=sx+s*12.3;
    tower(rose,x,7.8,160,15.6,4,3.8,8);
    tower(gold,x,15.7,160,.57,4.6,4.6,8);
    tower(blue,x,17.4,160,3,4.4,.24,8);
    tower(gold,x,19.5,160,1.8,.2,.1);
    for(let i=0;i<3;i++)block(lamps,x+(i-1)*.69,13,158.03,.28,3,.28);
  }
  const wx=-39,wz=178;
  for(const s of [-1,1])for(const t of [-1,1]){
    line(ink,[wx+s*3,0,wz+t*3],[wx+s*2,19,wz+t*2],.37);
    for(let j=0;j<3;j++)line(ink,[wx+s*2.6,j*6,wz+t*2.5],[wx-s*2.4,j*6+6,wz+t*2.5],.17);
  }
  tower(ivory,wx,21.4,wz,6.3,8,8,32);
  for(const y of [18.35,24.45])tower(blue,wx,y,wz,.49,8.52,8.52,32);
  tower(rose,wx,25.4,wz,1.65,8.75,.15,32);
  tower(gold,wx,26.65,wz,1.25,.19,.14);
  const dawFallback=flush("fallback-daw"),dawSigns=fallbackSigns.slice();
  function relocate(parts,oldX,oldZ,p){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    for(const mesh of parts){const x=mesh.position.x-oldX,z=mesh.position.z-oldZ;mesh.position.x=p.x+c*x+s*z;mesh.position.z=p.z-s*x+c*z;mesh.rotation.y+=p.yaw;}
  }
  // Show the exact original scenic Village composition behind the retained closure.
  // This is not the separately playable Village street and has no access.
  if(!villageOpen){
  for(let i=0;i<7;i++){
    const x=14+i*5.8,h=8+3.6*Math.sin(i*1.42)**2;
    block([teal,rose,blue][i%3],x,h/2,166,5.9,h,9);
    block(ivory,x,h,166,6,.49,9.5);
    for(const dx of [-1.8,0,1.8])block(lamps,x+dx,h-1.8,161.42,1.14,2.1,.24);
    tower([blue,teal,rose][i%3],x,h+1.6,166,3.1,7.6,.45,8);
  }
  tower(teal,33,8,171,16,11,10,24);
  oval(blue,33,15.6,171,10.6,8,10.6);
  tower(gold,33,19.8,171,2.3,.22,.12);
  block(rose,34,10.05,160,20,3,1.5);
  marquee("disney-village","DISNEY VILLAGE",34,10.06,159.2,19.5,2.53,0);
  }
  const villageFallback=flush("fallback-village");
  if(villageClosed){
    relocate([...dawFallback,...dawSigns],-34,160,closedTeaserLandmarks.daw);
    relocate([...villageFallback,...fallbackSigns.slice(dawSigns.length)],34,166,closedTeaserLandmarks.village);
  }
  const fallback=[...dawFallback,...villageFallback];
  const bx=46,bz=184;
  const globe=add(M.CreateSphere("aerostat",{diameter:12,segments:24},scene),ivory,bx,23,bz);
  globe.scaling.y=1.06;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const path=Array.from({length:19},(_,k)=>{
      const v=(k-9)*Math.PI/18;
      return new V(6*Math.cos(v)*Math.cos(a),6.36*Math.sin(v),6*Math.cos(v)*Math.sin(a));
    });
    add(M.CreateTube("seam",{path,radius:.105,tessellation:5},scene),i%2?gold:rose,bx,23,bz);
  }
  tower(rose,bx,23,bz,1.45,12.19,12.19,40);
  tower(gold,bx,17,bz,1.7,2.5,6,24);
  for(const s of [-1,1])line(ink,[bx+1.3*s,16.5,bz],[bx+1.75*s,14.8,bz],.085);
  tower(blue,bx,14.45,bz,1,3.8,3.8,16);
  tower(gold,bx,14.99,bz,.18,4,4,16);
  line(ink,[bx,14,bz],[bx,0,bz],.075);
  flush("balloon");
  // Closed future restaurant on the eastern resort skyline; no shop/portal.
  import("./models/rock-cafe/cafe.js?v=village0066").then(({buildRockCafe,scenicPlacement})=>{if(!scene.isDisposed)buildRockCafe(scene,null,villageOpen?villageRock:villageClosed?closedTeaserCafe:scenicPlacement);}).catch(error=>console.warn("Scenic café unavailable",error));
  buildLandmarks(scene,villageClosed?closedTeaserLandmarks:undefined,{includeVillage:!villageOpen}).then(root=>{
    if(!root||scene.isDisposed)return;
    for(const mesh of fallback)mesh.dispose(false,false);
    for(const sign of fallbackSigns)sign.dispose(false,true);
  });
}
