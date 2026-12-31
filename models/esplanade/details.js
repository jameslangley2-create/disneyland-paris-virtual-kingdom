import {parkNews} from "./park-news.js?v=graphics-0046-teaser";
import {beginVirtualTexture,isLowMemoryScene} from "../graphics/low-memory-textures.js?v=1";
// Painted lettering and the Paris clock are drawn locally, so a blocked font
// or artwork request cannot leave an empty panel in the courtyard.
const tau=Math.PI*2;
function art(scene,name,width,height,w,h,x,y,z,root,reverse,draw){
  const B=BABYLON;
  const compactArt=name==="gazette"&&isLowMemoryScene(scene)?beginVirtualTexture(scene,name+"-art",width,height,768):null;
  const tex=compactArt?.texture||new B.DynamicTexture(name+"-art",{width,height},scene,true);
  tex.anisotropicFilteringLevel=compactArt?1:4;
  if(reverse){tex.uScale=-1;tex.uOffset=1;}
  const paint=new B.StandardMaterial(name+"-paint",scene);
  paint.disableLighting=true;paint.emissiveTexture=tex;paint.backFaceCulling=false;
  const plane=B.MeshBuilder.CreatePlane(name,{width:w,height:h},scene);
  plane.parent=root;plane.position.set(x,y,z);plane.material=paint;plane.isPickable=false;
  draw(compactArt?.ctx||tex.getContext());if(compactArt)compactArt.finish();else tex.update();
  return {tex,plane};
}
function star(c,x,y,r,colour){
  c.save();c.translate(x,y);c.fillStyle=colour;c.beginPath();
  for(let i=0;i<16;i++){
    const a=i*tau/16,q=r*(i%2?.26:i%4?.63:1);
    c.lineTo(Math.sin(a)*q,Math.cos(a)*q);
  }
  c.closePath();c.fill();c.restore();
}
function disc(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function line(c,x,y,u,v,width,colour){
  c.lineWidth=width;c.strokeStyle=colour;
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}

export function pavilionClock(scene,root,kit){
  const {turned,trim,ornament,cream,gold,teal,glass,lamp}=kit;
  const B=BABYLON;
  function button(x,y,z,r,d,material){
    turned(x,y,z,d,2*r,2*r,material,48).rotation.x=Math.PI/2;
  }
  // Round-topped dormer and gilded haunches.
  trim(0,7.33,5,3.4,1.54,1.62);
  button(0,7.97,5,1.706,1.66,cream);
  button(0,7.97,5.87,1.544,.15,teal);
  button(0,7.97,5.963,1.341,.086,gold);
  for(const s of [-1,1]){
    trim(s*1.66,7.31,5.8,.22,1.57,.28,teal);
    trim(s*1.66,6.85,5.82,.34,.31,.4,gold);
    turned(s*1.66,8.17,5.81,.55,.246,.017,gold);
    const path=B.Curve3.CreateCubicBezier(
      new B.Vector3(s*1.36,8.86,5.41),new B.Vector3(s*2,8.62,5.41),
      new B.Vector3(s*1.94,6.98,5.41),new B.Vector3(s*3.66,6.94,5.41),20);
    ornament(B.MeshBuilder.CreateTube("volute",{path:path.getPoints(),radius:.104,tessellation:8},scene),0,0,0,gold);
    // Brass balustrade at the ridge and paired pilasters at the corners.
    trim(s*3.62,10,4.18,5,.074,.103,gold);
    for(let i=0;i<10;i++)turned(s*(1.46+i*.493),9.84,4.18,.39,.088,.066,gold,8);
    for(const x of [s*6.07,s*2.45]){
      turned(x,10.02,4.18,.72,.148,.077,teal);
      turned(x,10.45,4.18,.42,.221,.001,gold);
    }
    trim(s*7.24,3.23,5.045,.47,5.39,.22);
    for(let i=0;i<9;i++)trim(s*7.18,1.03+.59*i,5.15,i%2?.56:.8,.48,.121);
    trim(s*5.42,1.024,5.326,2.9,.456,.61,teal);
    trim(s*5.42,1.179,5.339,3.04,.056,.72,gold);
    trim(s*5.42,1.003,5.638,2.66,.17,.028,gold);
    // Timber filing shelves and a pair of opal reading lights inside the hatch.
    for(const h of [1.91,2.44,2.97,3.5]){
      trim(s*.91,h,2.29,.69,.044,.42,gold);
      for(let j=0;j<4;j++)trim(s*(.64+j*.15),h+.222,2.238,.132,j%2?.357:.406,.34,j%3?cream:glass);
    }
    turned(s*.96,3.94,3.74,.61,.046,.046,gold);
    turned(s*.96,3.66,3.74,.19,.36,.092,teal);
    ornament(B.MeshBuilder.CreateSphere("globe",{diameter:.203,segments:8},scene),s*.96,3.51,3.74,lamp);
  }
  for(let i=0;i<13;i++)button((i-6)*.842,4.183,6.973,.411,.09,i%2?cream:teal);
  const {plane,tex}=art(scene,"station-clock",512,512,2.57,2.57,0,7.97,6.026,root,true,()=>{});
  plane.material.emissiveTexture.hasAlpha=true;
  plane.material.opacityTexture=tex;
  const c=tex.getContext(),navy="#153347";
  const local=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Paris",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  let last=-1;
  function hands(){
    const now=Date.now(),minute=Math.floor(now/60000);
    if(minute===last)return;
    last=minute;
    const [hour,min]=local.format(now).split(":").map(Number);
    c.save();c.translate(256,256);
    disc(c,0,0,255,navy);disc(c,0,0,246,"#fff1c8");disc(c,0,0,157,"#ecd49e");disc(c,0,0,152,"#fff3d6");
    c.textAlign="center";c.textBaseline="middle";c.font="bold 44px Georgia,serif";
    for(let i=0;i<60;i++){
      line(c,0,-238,0,i%5?-228:-219,i%5?2:6,navy);
      if(i%5===0){
        c.fillStyle=navy;
        c.fillText(["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"][i/5],0,-190);
      }
      c.rotate(tau/60);
    }
    star(c,0,0,141,"#e5b969");
    for(const [angle,r,w] of [[(hour+min/60)*tau/12,132,18],[min*tau/60,211,10]]){
      c.save();c.rotate(angle);line(c,0,29,0,-r,w,navy);disc(c,0,-r*.69,w,navy);c.restore();
    }
    disc(c,0,0,23,navy);disc(c,0,0,14,"#dca945");c.restore();tex.update();
  }
  hands();scene.onBeforeRenderObservable.add(hands);
}

// The scene and the interactive reader use the same illustrated panel.
export function newsPoster(scene,root,frame,cream,gold,teal){
  const B=BABYLON;
  const {plane}=art(scene,"gazette",1024,560,9.3,4.9,0,5.55,.47,root,true,c=>{
    const sky=c.createLinearGradient(0,0,0,560);
    sky.addColorStop(0,"#123056");sky.addColorStop(.55,"#26667c");sky.addColorStop(1,"#78a2ac");
    c.fillStyle=sky;c.fillRect(0,0,1024,560);
    disc(c,802,306,201,"#f5c782");
    for(let i=0;i<15;i++){
      const x=601+(i*101)%391;
      disc(c,x,440+57*Math.cos(i*.55),50+29*Math.sin(i*4),"#ffddab");
    }
    // A scalloped sightseeing balloon above the roofs.
    for(const side of [-1,1])line(c,815+side*91,220,815+side*34,369,5,"#6c3b45");
    c.save();c.translate(815,188);
    for(const [w,col] of [[126,"#a92f43"],[97,"#fee3a5"],[61,"#cd4450"],[21,"#ffcc76"]]){
      c.fillStyle=col;c.beginPath();c.ellipse(0,0,w,128,0,0,tau);c.fill();
    }
    disc(c,0,0,69,"#f2b861");disc(c,0,0,61,"#1b4164");star(c,0,0,51,"#fff0c3");
    c.fillStyle="#263b4b";c.fillRect(-38,165,76,36);c.restore();
    for(let i=0;i<16;i++){
      const x=580+i*33,h=449+44*Math.cos(i*1.3);
      c.fillStyle="#193551";c.fillRect(x,h,35,560-h);
      c.beginPath();c.moveTo(x-4,h);c.lineTo(x+17,h-43);c.lineTo(x+39,h);c.fill();
      c.fillStyle="#ffd598";c.fillRect(x+9,h+12,8,16);
    }
    const shade=c.createLinearGradient(0,0,667,0);
    shade.addColorStop(0,"#102e48");shade.addColorStop(.73,"#123452");shade.addColorStop(1,"#12345200");
    c.fillStyle=shade;c.fillRect(0,0,667,560);
    for(const [x,y] of [[675,92],[964,217],[635,213],[927,54],[553,63]])star(c,x,y,16,"#ffdb86");
    c.lineWidth=4;c.strokeStyle="#edc77b";c.strokeRect(16,16,992,528);
    c.fillStyle="#f8d388";c.font="bold 30px Georgia,serif";c.fillText("VIRTUAL  KINGDOM",62,99);
    line(c,62,132,525,132,2,"#dfb070");
    c.fillStyle="#fff4dc";c.font="bold 91px Georgia,serif";c.fillText("Park News",56,235);
    c.font="bold 23px sans-serif";c.fillStyle="#e8c680";c.fillText(parkNews.edition,65,282);c.fillStyle="#fff4dc";c.font="34px Georgia,serif";c.fillText(parkNews.teaser[0],65,332,495);c.fillText(parkNews.teaser[1],65,376,495);
    c.font="bold 25px sans-serif";c.fillStyle="#f8d388";c.fillText("OPEN THE GAZETTE",66,482);
    star(c,365,472,18,"#ffdc80");
  });
  plane.name="news-board-screen";
  const parts=[];
  function trim(x,y,z,width,height,depth,material){
    const piece=B.MeshBuilder.CreateBox("gazette",{width,height,depth},scene);
    piece.position.set(x,y,z);piece.material=material;parts.push(piece);
  }
  trim(0,8.95,0,11.39,.19,1.38,teal);
  trim(0,9.14,0,11.56,.17,1.46,gold);
  trim(0,2.352,0,11.16,.26,1.03,teal);
  trim(0,2.172,0,10.98,.12,1,gold);
  for(const side of [-1,1]){
    trim(0,5.55+side*2.53,.468,9.74,.148,.15,cream);
    trim(side*4.78,5.56,.472,.139,5.11,.15,cream);
    trim(side*5.09,5.51,.47,.363,6.08,.26,teal);
    for(const y of [2.73,8.32])trim(side*5.08,y,.53,.572,.42,.34,gold);
    trim(side*4.8,.41,0,1.05,.82,1.07,cream);
    trim(side*4.8,.91,0,.936,.183,.936,frame);
    const ball=B.MeshBuilder.CreateSphere("finial",{diameter:.51,segments:8},scene);
    ball.position.set(side*5.08,9.46,0);ball.material=gold;parts.push(ball);
  }
  for(const finish of [frame,cream,gold,teal]){
    const batch=B.Mesh.MergeMeshes(parts.filter(p=>p.material===finish),true,true);
    batch.parent=root;batch.isPickable=false;batch.name="gazette-"+finish.name;
  }
  return plane;
}

export function kioskCrest(scene,root,rail,medallion,gold,teal,cream){
  for(const side of [-1,1]){
    for(let i=-2;i<=2;i++){
      // Front and back roof seams follow the slope of the four-sided canopy.
      rail(i*1.193,7.48,side*3.51,.055,.053,3.79,gold).rotation.x=side*.668;
    }
    for(let i=-2;i<=2;i++){
      rail(side*4.316,7.48,i*.897,4.392,.064,.067,gold).rotation.z=-side*.565;
    }
    rail(side*4.88,6.04,-5.26,.18,1.24,.28,gold);
    rail(0,6.04+side*.56,-5.32,9.97,.086,.11,gold);
    rail(0,8.97,side*1.96,5,.11,.105,cream);
    for(let j=0;j<3;j++)rail(side*(2.11+j*.621),7.1-j*.12,-4.53,1.43,.11,.14,gold).rotation.z=-side*.26;
  }
  rail(0,7.01,-4.1,2.31,1.32,1.08,teal);
  rail(0,6.63,-4.68,6.84,.14,.45,gold);
  medallion(0,7.376,-4.67,1.311,gold,40);
  medallion(0,7.376,-4.73,1.208,teal,40);
  const {tex,plane}=art(scene,"pin-crest",256,256,2.21,2.21,0,7.376,-4.79,root,false,c=>{
    disc(c,128,128,127,"#ecc175");disc(c,128,128,119,"#942940");star(c,128,128,112,"#ffe2a2");
    disc(c,128,128,37,"#143c51");star(c,128,128,33,"#ffeabb");
  });
  tex.hasAlpha=true;plane.material.opacityTexture=tex;
}

// Double-faced festival standards at the far flower beds frame the promenade.
export function standards(scene,shadows,iron,brass){
  const B=BABYLON,M=B.MeshBuilder;
  const poles=[],trim=[];
  function turn(x,y,z,height,bottom,top,metal){
    const mesh=M.CreateCylinder("pole",{height,diameterBottom:bottom,diameterTop:top,tessellation:12},scene);
    mesh.position.set(x,y,z);mesh.material=metal;
    (metal===iron?poles:trim).push(mesh);
    return mesh;
  }
  for(const side of [-1,1]){
    const x=11.52*side,z=102.02;
    turn(x,4.81,z,7.57,.205,.108,iron);
    turn(x,1.9,z,1.47,.47,.34,iron);
    for(const y of [2.62,2.77,7.71,8.36])turn(x,y,z,.105,.386,.314,brass);
    turn(x,8.215,z,.74,.337,.039,brass);
    turn(x,7.93,z,3.07,.107,.107,brass).rotation.z=Math.PI/2;
    const {tex,plane}=art(scene,"festival-silk",256,512,2.424,4.5,x,5.63,z+.114,null,false,c=>{
      c.beginPath();c.moveTo(0,0);c.lineTo(256,0);c.lineTo(256,400);c.lineTo(128,512);
      c.lineTo(0,400);c.closePath();c.clip();
      const silk=c.createLinearGradient(0,0,256,48);
      const colours=side<0?["#842138","#be3953","#862237","#c23f51","#7c2338"]:
        ["#143055","#215581","#103457","#305887","#122b50"];
      colours.forEach((colour,i)=>silk.addColorStop(i*.25,colour));
      c.fillStyle=silk;c.fillRect(0,0,256,512);
      for(const [inset,w] of [[8,7],[19,2]]){
        c.beginPath();c.moveTo(inset,inset);c.lineTo(256-inset,inset);c.lineTo(256-inset,400-inset*.5);
        c.lineTo(128,512-inset*1.33);c.lineTo(inset,400-inset*.5);c.closePath();
        c.lineWidth=w;c.strokeStyle="#ffc975";c.stroke();
      }
      disc(c,128,216,97,"#f7d481");disc(c,128,216,91,colours[0]);
      for(let i=0;i<24;i++){
        const a=i*tau/24;
        disc(c,128+84*Math.cos(a),216+84*Math.sin(a),2.9,"#f8d495");
      }
      star(c,128,216,109,"#ffe5a1");disc(c,128,216,32,colours[2]);star(c,128,216,32,"#ffeaad");
      for(const y of [63,373,416])star(c,128,y,17,"#ffc968");
    });
    tex.hasAlpha=true;plane.material.opacityTexture=tex;
    plane.material.transparencyMode=B.Material.MATERIAL_ALPHATEST;
  }
  for(const parts of [poles,trim]){
    const batch=B.Mesh.MergeMeshes(parts,true,true);batch.name="standard-"+batch.material.name;
    batch.isPickable=false;shadows.addShadowCaster(batch);
  }
}
