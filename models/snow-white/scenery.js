// Procedural, original theatrical scenery and painted animatronic figures.
// Scene geometry is built once; pieces are batched by material per scene,
// with a handful of moving figures and effects retained as local nodes.
import {sections,laneX} from "./layout.js";
export function buildSnowWhiteScenery(scene,root){
  const B=BABYLON,V=B.Vector3,C=B.Color3,TAU=Math.PI*2;
  const mats={},createdMaterials=[],createdTextures=[],lights=[],stages=[],effects=[];
  function mat(name,color,emit=.12,spec=.07){
    if(mats[name])return mats[name];
    const m=new B.StandardMaterial("snow-"+name,scene);m.diffuseColor=C.FromHexString(color);m.emissiveColor=m.diffuseColor.scale(emit);m.specularColor=new C(spec,spec,spec);m.specularPower=42;createdMaterials.push(m);return mats[name]=m;
  }
  const M={
    black:mat("backstage","#080912",.10,.01),stone:mat("stone","#4d5261",.16),stone2:mat("stone2","#697079",.12),stone3:mat("stone3","#343b49",.16),
    mortar:mat("mortar","#27313c",.10),warmStone:mat("warm-stone","#a18e71",.09),wood:mat("oak","#75502e",.12),darkWood:mat("dark-oak","#412d25",.15),
    plank:mat("planks","#987346",.09),cream:mat("plaster","#cbb78c",.12),chalk:mat("cream-linen","#f0dab1",.16),brass:mat("brass","#bc934b",.16,.22),
    iron:mat("iron","#333942",.06,.22),warm:mat("amber-glow","#e4a64b",.95),fire:mat("fire","#ff9439",.90),red:mat("red","#963848",.17),
    green:mat("forest","#2d5439",.25),leaf:mat("leaf","#477e4f",.25),darkGreen:mat("dark-leaf","#173b33",.22),lichen:mat("lichen","#697d49",.27),
    night:mat("night-blue","#151b39",.25),twilight:mat("violet-night","#383355",.26),purple:mat("velvet-purple","#58376c",.15),
    water:mat("water","#133e55",.48,.3),blueGlow:mat("blue-glow","#5d9dee",.8,.22),greenGlow:mat("green-glow","#73dd69",.8,.22),violetGlow:mat("violet-glow","#a888de",.78,.22),roseGlow:mat("rose-glow","#ef6c8d",.78,.20),
    skin:mat("skin","#e0ad83",.12),pale:mat("pale","#d2b3a5",.15),hair:mat("black-hair","#271d27",.14),grayHair:mat("gray-hair","#c6bab0",.18),
    white:mat("white","#f1e8d5",.22),eye:mat("eye","#302632",.12),yellow:mat("yellow","#e3b94b",.17),royalBlue:mat("royal-blue","#284e8a",.20),blackCloth:mat("black-cloth","#1c1928",.16),purpleCloth:mat("purple-cloth","#65417a",.18),
    bone:mat("bone","#c9bea1",.19),rust:mat("rust","#7b473c",.14),gold:mat("gold","#d5b25c",.18,.23),sky:mat("final-sky","#647d9c",.40),pink:mat("final-pink","#cc8b87",.22)
  };
  // Original tileable painted texture maps. Small neutral maps modulate
  // material colour: grain, lines and stone joints remain legible in low
  // theatrical light without loading external photographs or assets.
  function surface(kind){
    const size=128,pixels=new Uint8Array(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const n=Math.sin(x*38.928+y*19.173+Math.sin(y*.81)*2.5)*43758.5453,noise=n-Math.floor(n);let tone=1;
      if(kind==="wood")tone=.86+.065*Math.sin(x*.33+Math.sin(y*.10)*1.25)+.038*Math.sin(x*.91+Math.sin(y*.047)*2)+.06*(noise-.5);
      if(kind==="stone"){
        const row=Math.floor(y/32),xx=(x+(row%2)*21)%43,yy=y%32,joint=xx<1.8||yy<1.8;
        tone=joint?.65:.90+.055*Math.sin((row*7+Math.floor((x+(row%2)*21)/43))*4.2)+.055*(noise-.5)+.025*Math.sin(x*.19+y*.21);
      }
      if(kind==="rock")tone=.86+.055*Math.sin(x*.18+y*.13)+.045*Math.sin(x*.53-y*.37)+.07*(noise-.5);
      if(kind==="plaster")tone=.90+.045*Math.sin(x*.14+y*.07)+.035*Math.sin(x*.43-y*.22)+.07*(noise-.5);
      if(kind==="foliage")tone=.79+.11*Math.sin(x*.32+y*.40)+.07*Math.sin(x*.71-y*.43)+.06*(noise-.5);
      const i=4*(y*size+x),v=Math.max(0,Math.min(255,Math.round(255*tone)));pixels.set([v,v,v,255],i);
    }
    const t=B.RawTexture.CreateRGBATexture(pixels,size,size,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);t.name="snow-painted-"+kind;t.uScale=2;t.vScale=2;createdTextures.push(t);return t;
  }
  const grain=surface("wood"),masonry=surface("stone"),rough=surface("rock"),plaster=surface("plaster"),leafTexture=surface("foliage");
  for(const m of [M.wood,M.darkWood,M.plank])m.diffuseTexture=grain;
  for(const m of [M.stone,M.stone2,M.warmStone])m.diffuseTexture=masonry;
  for(const m of [M.stone3,M.mortar])m.diffuseTexture=rough;
  for(const m of [M.cream,M.pink])m.diffuseTexture=plaster;
  for(const m of [M.green,M.darkGreen,M.leaf,M.lichen])m.diffuseTexture=leafTexture;
  let seed=62821;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  const pick=xs=>xs[Math.floor(rand()*xs.length)];
  function node(name,parent,x=0,y=0,z=0){const n=new B.TransformNode("snow-"+name,scene);n.parent=parent;n.position.set(x,y,z);return n;}
  function mesh(parent,m,x,y,z,o){o.parent=parent;o.material=m;o.position.set(x,y,z);o.isPickable=false;return o;}
  function box(g,m,x,y,z,w,h,d,ry=0,rz=0){
    const o=mesh(g,m,x,y,z,B.MeshBuilder.CreateBox("snow-box",{width:w,height:h,depth:d},scene));o.rotation.set(0,ry,rz);return o;
  }
  function ell(g,m,x,y,z,w,h,d,rz=0,seg=7){
    const o=mesh(g,m,x,y,z,B.MeshBuilder.CreateSphere("snow-ell",{diameter:1,segments:Math.max(5,Math.floor(seg*.85))},scene));o.scaling.set(w,h,d);o.rotation.z=rz;return o;
  }
  function cylinder(g,m,x,y,z,r1,r2,h,rx=0,rz=0,tess=10){
    const o=mesh(g,m,x,y,z,B.MeshBuilder.CreateCylinder("snow-cylinder",{diameterTop:r1*2,diameterBottom:r2*2,height:h,tessellation:tess},scene));o.rotation.set(rx,0,rz);return o;
  }
  function tube(g,m,points,r=.06,tess=6){
    const p=points.map(a=>new V(...a));return mesh(g,m,0,0,0,B.MeshBuilder.CreateTube("snow-tube",{path:p,radius:r,tessellation:tess,cap:B.Mesh.CAP_ALL},scene));
  }
  function beam(g,m,a,b,w,d=w){
    const p=new V(...a),q=new V(...b),mid=p.add(q).scale(.5),delta=q.subtract(p),o=box(g,m,mid.x,mid.y,mid.z,w,delta.length(),d);
    o.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),delta.normalize(),new B.Quaternion());return o;
  }
  function poly(g,m,x,y,z,w,h,d,ry=0){
    const o=mesh(g,m,x,y,z,B.MeshBuilder.CreatePolyhedron("snow-crystal",{type:1,size:1},scene));o.scaling.set(w,h,d);o.rotation.y=ry;return o;
  }
  function roof(g,m,x,y,z,w,depth,h){
    // A gabled roof made of two broad pitched shingle panels.
    for(const s of [-1,1]){const angle=Math.atan2(h,w/2),len=Math.hypot(h,w/2);
      const o=box(g,m,x+s*w/4,y+h/2,z,len,.16,depth,0,s*-angle);
      for(let i=0;i<Math.floor(depth/.48);i++)box(g,M.darkWood,x+s*w/4,y+h/2+.08,z-depth/2+.24+i*.48,len,.035,.045,0,s*-angle);
    }
  }
  function arch(g,x,z,w=3.4,h=3.65,m=M.stone2){
    const r=w/2,th=.4,y=h-r;
    for(const s of [-1,1])for(let i=0;i<Math.ceil(y/.48);i++)box(g,i%3===0?M.stone:m,x+s*(r+.22),(i+.5)*y/Math.ceil(y/.48),z,.46,y/Math.ceil(y/.48)-.014,.65);
    for(let i=0;i<14;i++){const a=i*Math.PI/13;box(g,i%4===0?M.stone:m,x+(r+.22)*Math.cos(a),y+(r+.22)*Math.sin(a),z,.48,.39,.65,0,a-Math.PI/2);}
  }
  function wall(g,x,z,w,h,d,m=M.stone,rows=6){
    box(g,M.mortar,x,h/2,z,w,h,d);
    const cell=h/rows;
    for(let row=0;row<rows;row++)for(let j=0;j<Math.ceil(w/1.25);j++){
      const count=Math.ceil(w/1.25),ww=w/count;const xx=x-w/2+ww*(j+.5);
      box(g,pick([m,M.stone,M.stone2,M.stone3]),xx,(row+.5)*cell,z+d*.5,ww-.025,cell-.026,.045,0,(rand()-.5)*.01);
    }
  }
  function lantern(g,x,y,z,c=M.warm){
    box(g,M.iron,x,y,z,.28,.43,.27);box(g,c,x,y,z+.145,.19,.30,.02);box(g,c,x+.145,y,z,.02,.30,.19);
    cylinder(g,M.iron,x,y+.26,z,.08,.22,.14,0,0,8);cylinder(g,M.iron,x,y-.26,z,.19,.08,.12,0,0,8);
  }
  function glowGems(g,x,z,count=10,mixColor=[M.blueGlow,M.greenGlow,M.roseGlow,M.violetGlow]){
    for(let i=0;i<count;i++){const y=.24+rand()*.9;poly(g,pick(mixColor),x+(rand()-.5)*1.5,y,z+(rand()-.5)*1.6,.15+rand()*.24,.3+rand()*.55,.18+rand()*.27,rand()*TAU);}
  }
  function rock(g,x,y,z,w,h,d,m=M.stone3){
    const o=mesh(g,m,x,y,z,B.MeshBuilder.CreateIcoSphere("snow-rock",{radius:.58,subdivisions:2,flat:true},scene));
    const a=o.getVerticesData(B.VertexBuffer.PositionKind),normals=[];
    for(let i=0;i<a.length;i+=3){const v=.88+.15*Math.sin(a[i]*18.2+a[i+1]*13.3+a[i+2]*11.7);a[i]*=v;a[i+1]*=v;a[i+2]*=v;}
    o.setVerticesData(B.VertexBuffer.PositionKind,a);B.VertexData.ComputeNormals(a,o.getIndices(),normals);o.setVerticesData(B.VertexBuffer.NormalKind,normals);
    o.scaling.set(w,h,d);o.rotation.y=rand()*TAU;return o;
  }
  function tree(g,x,z,height=4.2,haunted=false){
    const m=haunted?M.darkWood:M.wood;
    function tapered(points,r){const path=B.Curve3.CreateCatmullRomSpline(points.map(v=>new V(...v)),4,false).getPoints();return mesh(g,m,0,0,0,B.MeshBuilder.CreateTube("snow-gnarl",{path,radiusFunction:(i)=>Math.max(.023,r*(1-i/(path.length-1)*.82)),tessellation:8,cap:B.Mesh.CAP_ALL},scene));}
    tapered([[x,0,z],[x-.12,height*.35,z+.10],[x+.18,height*.68,z],[x-.12,height*.92,z+.16],[x+.31,height,z+.28]],haunted?.36:.28);
    for(const s of [-1,1]){
      const end=[x+s*(haunted?1.34:1.03),height*.73,z+.15*s];
      tapered([[x,height*.39,z],[x+s*.48,height*.54,z+.13],[x+s*.72,height*.70,z-.08],[...end],[end[0]+s*.24,end[1]+.40,end[2]-.2]],haunted?.17:.13);
      tapered([[x+s*.52,height*.59,z+.12],[x+s*.78,height*.79,z+.20],[x+s*.89,height*.87,z+.42]],.10);
    }
    if(haunted){
      const front=z+.30;ell(g,M.black,x-.10,height*.50,front,.10,.16,.028);ell(g,M.black,x+.13,height*.52,front,.10,.16,.028);
      ell(g,M.greenGlow,x-.096,height*.50,front+.018,.048,.065,.024);ell(g,M.greenGlow,x+.135,height*.52,front+.018,.048,.065,.024);
      ell(g,M.black,x+.02,height*.40,front,.14,.18,.035);
      for(let i=0;i<3;i++)tube(g,m,[[x,height*.06,z],[x+(i-1)*.5,.08,z+.55],[x+(i-1)*.75,.04,z+.85]],.09,5);
    }else{
      for(let i=0;i<5;i++)ell(g,pick([M.green,M.leaf,M.darkGreen]),x+(rand()-.5)*1.2,height*.77+rand()*.8,z+(rand()-.5)*1.3,1.9,1.18,1.45,0,6);
    }
  }
  function sign(g,text,x,y,z,w,h,material=M.darkWood){
    box(g,material,x,y,z,w+.12,h+.12,.09);
    if(typeof document==="undefined"){box(g,M.chalk,x,y,z+.052,w,h,.005);return;}
    const tx=new B.DynamicTexture("snow-sign",{width:512,height:192},scene,false),ctx=tx.getContext();
    ctx.fillStyle="#634129";ctx.fillRect(0,0,512,192);ctx.strokeStyle="#d4af68";ctx.lineWidth=8;ctx.strokeRect(12,12,488,168);
    ctx.font="bold 38px Georgia";ctx.fillStyle="#f6e4b1";ctx.textAlign="center";ctx.textBaseline="middle";
    const words=text.split("\n");words.forEach((t,i)=>ctx.fillText(t,256,96+(i-(words.length-1)/2)*44,448));tx.update();createdTextures.push(tx);
    const sm=new B.StandardMaterial("snow-sign-material",scene);sm.diffuseTexture=tx;sm.emissiveTexture=tx;sm.emissiveColor.set(.28,.24,.18);sm.specularColor.set(0,0,0);createdMaterials.push(sm);
    const o=mesh(g,sm,x,y,z+.06,B.MeshBuilder.CreatePlane("snow-sign",{width:w,height:h,sideOrientation:B.Mesh.DOUBLESIDE},scene));return o;
  }
  function animal(g,x,z,kind="rabbit"){
    const n=node(kind,g,x,0,z),m=kind==="deer"?M.wood:M.chalk;const deer=kind==="deer";
    ell(n,m,0,deer?.42:.21,0,deer?.42:.25,deer?.43:.31,deer?.70:.29,0,7);
    ell(n,m,0,deer?.67:.40,.17,deer?.24:.22,deer?.26:.24,deer?.32:.22,0,7);
    for(const s of [-1,1]){
      ell(n,m,s*.07,deer?.87:.62,.15,.07,deer?.16:.31,.09,s*.16,6);
      ell(n,M.eye,s*.085,deer?.69:.41,.29,.025,.035,.018,0,5);
      if(deer)for(const dz of [-.19,.2])cylinder(n,m,s*.12,.19,dz,.035,.047,.35,0,0,6);
    }
    ell(n,M.hair,0,deer?.62:.35,.32,.06,.04,.04,0,5);return n;
  }
  function figure(g,role,x,y,z,sy=.9,yaw=0){
    const n=node(role,g,x,y,z);n.scaling.setAll(sy);n.rotation.y=yaw;
    const dwarf=role.startsWith("dwarf"),queen=role==="queen",hag=role==="hag",snow=role==="snow";
    const hat=dwarf?pick([M.purpleCloth,M.red,M.royalBlue,M.green,M.yellow]):queen?M.gold:M.blackCloth;
    const garment=dwarf?pick([M.wood,M.green,M.royalBlue,M.red,M.purpleCloth]):queen?M.purpleCloth:hag?M.blackCloth:M.royalBlue;
    const headY=dwarf?1.18:hag?1.67:1.82,headW=dwarf?.48:.43;
    if(dwarf){
      ell(n,garment,0,.59,0,.69,.76,.47,0,9);ell(n,M.darkWood,-.18,.11,.15,.30,.24,.36);ell(n,M.darkWood,.18,.11,.15,.30,.24,.36);
      box(n,M.darkWood,0,.49,.225,.53,.10,.08);box(n,M.gold,0,.49,.277,.13,.13,.036);
    }else{
      cylinder(n,snow?M.yellow:garment,0,.55,0,.24,.49,1.01,0,0,16);
      ell(n,garment,0,1.24,0,.52,.69,.36,0,9);
      if(queen||hag){const cape=ell(n,M.blackCloth,0,.96,-.14,.78,1.81,.25,0,9);}
    }
    const skin=hag?M.pale:M.skin;
    ell(n,skin,0,headY,.01,headW,dwarf?.49:.56,.40,0,10);
    ell(n,skin,0,headY-.03,.198,hag?.10:dwarf?.14:.09,hag?.16:.10,hag?.19:.13,0,7);
    if(hag)ell(n,skin,0,headY-.096,.261,.089,.106,.14,0,7);
    for(const s of [-1,1]){
      ell(n,M.white,s*.105,headY+.035,.192,.105,.072,.035,0,7);ell(n,M.eye,s*.104,headY+.039,.217,.040,.045,.021,0,6);
      ell(n,skin,s*headW*.49,headY-.025,0,.095,.13,.095,0,7);
      if(queen){ell(n,M.white,s*.09,1.57,.06,.23,.32,.15,s*.72,8);}
      if(dwarf)ell(n,M.grayHair,s*.14,headY-.16,.15,.18,.22,.12,s*.2,7);
    }
    ell(n,hag?M.eye:M.red,0,headY-.105,.20,.14,.028,.025,0,7);
    if(dwarf){
      ell(n,M.grayHair,0,headY-.23,.115,.31,.29,.20,0,8);
      const h=cylinder(n,hat,0,headY+.26,-.023,.055,.27,.40,0,.17,12);ell(n,hat,.05,headY+.39,-.03,.21,.23,.24,.3,8);
    }else if(queen){
      ell(n,M.blackCloth,0,headY+.025,-.069,.51,.63,.36,0,9);
      cylinder(n,M.gold,0,headY+.31,0,.19,.23,.14,0,0,12);for(let i=0;i<5;i++){const a=i*TAU/5;poly(n,M.gold,.16*Math.cos(a),headY+.436,.16*Math.sin(a),.10,.19,.10);}
    }else if(hag){
      ell(n,M.blackCloth,0,headY+.04,-.075,.62,.72,.45,0,10);ell(n,M.grayHair,-.19,headY-.12,.025,.13,.35,.15,-.18,7);ell(n,M.grayHair,.19,headY-.12,.025,.13,.35,.15,.18,7);
    }else{
      ell(n,M.hair,0,headY+.11,-.07,.53,.43,.41,0,10);for(const s of [-1,1])ell(n,M.hair,s*.195,headY-.06,-.01,.17,.36,.29,s*.12,8);
      ell(n,M.red,0,headY+.305,.02,.24,.055,.12,0,8);
    }
    const armNodes=[];
    for(const s of [-1,1]){
      const shoulderY=dwarf?.83:1.44,arm=node("arm",n,s*(dwarf?.27:.22),shoulderY,0);arm.rotation.z=s*.28;
      ell(arm,snow?M.royalBlue:garment,0,-.14,0,dwarf?.21:.19,.34,.23,0,7);
      ell(arm,skin,0,-.32,.025,.16,.18,.16,0,7);armNodes.push(arm);
    }
    if(hag){armNodes[1].rotation.x=-1.15;ell(armNodes[1],M.red,0,-.44,.02,.18,.18,.18,0,8);tube(armNodes[1],M.green,[[0,-.39,.02],[.03,-.34,.03]],.022,5);}
    if(snow)armNodes[0].rotation.z=.70;
    const phase=rand()*TAU;effects.push({stage:null,node:n,run(t,reduce){if(reduce)return;n.rotation.y=yaw+.045*Math.sin(t*.65+phase);if(!hag)armNodes.forEach((a,i)=>{a.rotation.x=.12*Math.sin(t*1.2+phase+i);});}});
    return n;
  }
  function bird(g,x,y,z,vulture=false){
    ell(g,vulture?M.blackCloth:M.royalBlue,x,y,z,.28,.37,.32,0,7);ell(g,vulture?M.pale:M.blueGlow,x,y+.24,z+.05,.19,.21,.19,0,7);poly(g,M.gold,x,y+.22,z+.18,.10,.07,.18);
    for(const s of [-1,1])ell(g,vulture?M.blackCloth:M.royalBlue,x+s*.15,y-.02,z,.16,.45,.12,s*.22,6);
  }
  function cottage(g,x,z,angle=0,doorHag=false){
    const n=node("cottage",g,x,0,z);n.rotation.y=angle;box(n,M.cream,0,1.46,0,4.15,2.9,3.2);
    for(const s of [-1,1]){box(n,M.darkWood,s*1.91,1.48,1.64,.19,2.85,.13);box(n,M.darkWood,s*.91,1.48,1.64,.13,2.85,.12);}
    for(const y of [.18,1.35,2.82])box(n,M.darkWood,0,y,1.65,4.2,.13,.15);
    roof(n,M.darkWood,0,2.95,0,4.65,3.68,1.05);box(n,M.stone2,1.28,3.30,-.55,.55,1.24,.62);
    box(n,M.darkWood,0,.91,1.67,1.12,1.82,.14);if(doorHag)figure(n,"hag",0,.05,1.80,1.0,0);else{box(n,M.wood,0,.91,1.75,.98,1.68,.045);ell(n,M.gold,.34,.9,1.8,.10,.10,.06);}
    for(const s of [-1,1]){box(n,M.darkWood,s*1.29,1.78,1.69,.75,.84,.13);box(n,M.warm,s*1.29,1.78,1.77,.58,.66,.04);box(n,M.darkWood,s*1.29,1.78,1.8,.055,.72,.045);box(n,M.darkWood,s*1.29,1.78,1.8,.67,.06,.04);}
    return n;
  }
  function castle(g,x,z,scale=1,palette=M.stone2){
    const n=node("castle",g,x,0,z);n.scaling.setAll(scale);
    box(n,palette,0,1.7,0,3.7,3.4,1.35);box(n,M.black,0,.99,.702,1.07,1.95,.045);arch(n,0,1.03,1.1,2.4,palette);
    for(const s of [-1,1]){cylinder(n,palette,s*1.8,2.1,0,.46,.48,4.2);cylinder(n,M.royalBlue,s*1.8,4.7,0,0,.62,1.2,0,0,10);for(let i=0;i<5;i++)box(n,palette,s*1.8+(i-2)*.18,4.18,.17,.14,.27,.18);}
    cylinder(n,palette,0,3.25,-.12,.65,.66,3.1);cylinder(n,M.royalBlue,0,5.35,-.12,0,.79,1.25,0,0,10);return n;
  }
  const sceneColors={
    boarding:[M.cream,M.wood,"#ffe2b2"],cottage:[M.cream,M.darkWood,"#ffe0a4"],"queen-window":[M.twilight,M.darkGreen,"#8aaad8"],
    mine:[M.stone3,M.darkWood,"#9b9fed"],vultures:[M.stone3,M.twilight,"#a8b6df"],mirror:[M.stone,M.purple,"#c5a3f4"],dungeon:[M.stone3,M.mortar,"#809ac4"],
    cauldron:[M.stone3,M.darkWood,"#a6de9b"],boat:[M.stone3,M.water,"#86bcdb"],forest:[M.night,M.darkWood,"#6e95bd"],apple:[M.night,M.darkWood,"#ecc68a"],
    cliff:[M.stone3,M.twilight,"#96a1d7"],finale:[M.sky,M.green,"#ffe0b4"],unload:[M.cream,M.wood,"#f3d2a1"]
  };
  function stageWing(back,id){return ["boarding","unload","cottage","finale"].includes(id)?back:M.black;}
  function setup(section){
    const count=effects.length,L=Math.abs(section.to-section.from),g=node(section.id,root,laneX(section.lane),0,(section.to+section.from)/2);g.rotation.y=section.direction===1?0:Math.PI;
    // Scenery side walls and floor trim. Track corridor stays 3.0m clear.
    const [back,floor,tint]=sceneColors[section.id];
    box(g,floor,0,-.075,0,12.25,.15,L+.035);
    for(const s of [-1,1]){box(g,back,s*6.03,2.65,0,.20,5.3,L+.06);box(g,back,s*4.9,.18,0,2.25,.36,L-.14);}
    box(g,M.black,0,5.40,0,12.4,.25,L+.05);
    // End wings mask the next scene's set but leave the vehicle and
    // its sightline open through the center.
    for(const z of [-L/2+.14,L/2-.14])for(const s of [-1,1])box(g,stageWing(back,section.id),s*4.15,2.48,z,3.48,4.96,.25);
    const light=new B.PointLight("snow-scene-light-"+section.id,new V(laneX(section.lane),3.4,(section.to+section.from)/2),scene);
    light.diffuse=C.FromHexString(tint);light.intensity=.95;light.range=12;lights.push(light);
    const stage={...section,g,light,L,effects:[],staticMeshes:[]};stages.push(stage);
    return {g,L,stage,count};
  }
  function finish({g,stage,count}){
    stage.effects=effects.slice(count);stage.effects.forEach(e=>e.stage=stage.id);
    const dynamic=new Set(stage.effects.flatMap(e=>[e.node,...e.node.getDescendants()]));
    // Stage-local batches: build at actual scene transforms, then convert
    // back into the stage bind space using the inverse parent matrix.
    g.computeWorldMatrix(true);const inverse=g.getWorldMatrix().clone().invert();
    const byMat=new Map();
    for(const m of g.getChildMeshes()){
      if(dynamic.has(m))continue;
      const key=m.material.uniqueId+":"+m.getVerticesDataKinds().sort().join(",");
      if(!byMat.has(key))byMat.set(key,[]);byMat.get(key).push(m);
    }
    for(const pieces of byMat.values()){
      if(pieces.length<2){stage.staticMeshes.push(...pieces);continue;}
      const material=pieces[0].material;
      for(const p of pieces)p.computeWorldMatrix(true);
      const merged=B.Mesh.MergeMeshes(pieces,true,true);
      if(!merged)continue;
      // Vertex data is now in world space. Bake the inverse original stage
      // transform before assigning its stage parent to avoid double-offset.
      merged.bakeTransformIntoVertices(inverse);merged.parent=g;merged.position.set(0,0,0);merged.rotation.set(0,0,0);merged.scaling.setAll(1);merged.material=material;merged.isPickable=false;stage.staticMeshes.push(merged);
    }
    // Batch dynamic figures' immediate mesh children by material, preserving
    // their individual transform nodes for arms, boat, and mirror reveal.
    const movingParents=new Set();
    for(const e of stage.effects){movingParents.add(e.node);for(const desc of e.node.getDescendants())if(desc instanceof B.TransformNode&&!(desc instanceof B.Mesh))movingParents.add(desc);}
    for(const parent of movingParents){
      parent.computeWorldMatrix(true);
      const parentInv=parent.getWorldMatrix().clone().invert(),byMaterial=new Map();
      for(const m of parent.getChildMeshes(true)){
        const key=m.material.uniqueId+":"+m.getVerticesDataKinds().sort().join(",");
        if(!byMaterial.has(key))byMaterial.set(key,[]);byMaterial.get(key).push(m);
      }
      for(const parts of byMaterial.values()){
        if(parts.length<2)continue;const material=parts[0].material;
        for(const m of parts)m.computeWorldMatrix(true);
        const batch=B.Mesh.MergeMeshes(parts,true,true);
        if(!batch)continue;batch.bakeTransformIntoVertices(parentInv);batch.parent=parent;batch.position.set(0,0,0);batch.rotation.set(0,0,0);batch.scaling.setAll(1);batch.material=material;batch.isPickable=false;
      }
    }
    stage.light.includedOnlyMeshes=g.getChildMeshes();
  }

  for(const section of sections){
    const context=setup(section),{g,L}=context;
    switch(section.id){
      case "boarding":
      case "unload":{
        const unload=section.id==="unload";
        for(const s of [-1,1]){
          for(let z=-L/2+1;z<L/2;z+=2.1){
            box(g,M.darkWood,s*2.8,.43,z,.15,.84,.15);box(g,M.brass,s*2.8,.86,z,.21,.10,.21);
            box(g,M.cream,s*5.65,1.4,z,1.1,2.65,1.9);
            box(g,M.darkWood,s*5.61,2.79,z,.20,.18,1.9);
            lantern(g,s*5.40,2.48,z);
          }
          box(g,M.wood,s*2.8,.85,0,.13,.12,L-.5);box(g,M.wood,s*2.8,.36,0,.12,.08,L-.5);
        }
        for(let z=-L/2+1;z<L/2;z+=3.7)box(g,M.darkWood,0,4.87,z,12,.25,.24);
        const mural=node("storybook-mural",g,-5.42,1.75,0);mural.rotation.y=Math.PI/2;
        box(mural,M.twilight,0,0,0,6.45,2.45,.10);box(mural,M.gold,0,1.28,.08,6.6,.08,.1);box(mural,M.gold,0,-1.28,.08,6.6,.08,.1);
        for(let i=0;i<8;i++){const x=-2.85+i*.83;poly(mural,i%2?M.gold:M.roseGlow,x,.77,.10,.11,.16,.04);}
        const sb=node("storybook",mural,0,-.8,.20);figure(sb,"snow",0,0,0,.58,0);for(let i=0;i<5;i++)figure(sb,"dwarf"+i,-2.05+i*.82,0,.08,.37,0);
        sign(g,unload?"SORTIE\nFantasyland":"BLANCHE-NEIGE\nET LES SEPT NAINS",0,3.75,L/2-.75,2.6,.68);
        break;
      }
      case "cottage":{
        // Open-sided timber dwelling: washing, little chairs, long table,
        // climbing staircase and the seven dancing figures.
        const side=-1;
        for(let z=-L/2+.8;z<L/2;z+=2.1){box(g,M.darkWood,-5.6,2.5,z,.23,4.75,.23);box(g,M.darkWood,0,4.72,z,12,.21,.23);box(g,M.cream,-5.62,2.3,z,.18,3.9,1.92);}
        for(let z=-L/2+1.7;z<L/2;z+=3.0){
          box(g,M.darkWood,-5.49,1.95,z,.09,.13,2.7);
          beam(g,M.darkWood,[-5.43,2.08,z-1.0],[-5.43,4.22,z+.90],.13);
          box(g,M.darkWood,-5.34,2.89,z,.15,1.18,1.05);
          box(g,M.warm,-5.24,2.89,z,.055,.97,.83);
          box(g,M.darkWood,-5.18,2.89,z,.035,.97,.055);box(g,M.darkWood,-5.18,2.89,z,.035,.05,.83);
        }
        box(g,M.red,-3.82,.378,3.43,2.8,.024,3.55);box(g,M.gold,-3.82,.393,3.43,2.58,.012,3.32);box(g,M.red,-3.82,.406,3.43,2.38,.012,3.12);
        for(let i=0;i<8;i++){const z=-5.0+i*.52,y=.24+i*.23;box(g,M.plank,-4.7,y,z,1.65,.23,.59);box(g,M.darkWood,-5.45,y+.70,z,.07,.88,.07);}
        figure(g,"snow",-4.4,1.36,-1.7,.95,1.65);
        box(g,M.wood,-3.75,.96,3.6,2.4,.15,1.36);
        for(const x of [-4.66,-2.86])for(const z of [3.10,4.10])box(g,M.darkWood,x,.48,z,.16,.96,.16);
        for(let i=0;i<7;i++){const x=-4.55+(i%3)*.94,z=1.9+Math.floor(i/3)*1.55;figure(g,"dwarf"+i,x,.36,z,.72,1.2+(i%3)*.28);}
        for(let i=0;i<5;i++){box(g,M.wood,3.85,.52,-4.9+i*.98,.72,.13,.72);box(g,M.darkWood,3.85,.85,-4.59+i*.98,.72,.60,.09);}
        box(g,M.stone2,4.95,1.2,3.8,1.4,2.4,2.25);box(g,M.black,4.18,.72,3.8,.08,1.05,1.13);ell(g,M.fire,4.07,.36,3.8,.23,.63,.70,0,7);
        for(let i=0;i<4;i++){ell(g,M.chalk,3.7,.55,-5+i*.55,.29,.11,.29,0,6);animal(g,4.1,-4.7+i*.6);}
        for(let z of [-5.5,0,5.8])lantern(g,-5.1,3.35,z);
        break;
      }
      case "queen-window":{
        cottage(g,4.2,-.4,-Math.PI/2,false);
        const n=node("queen-window",g,2.06,1.44,-.8);n.rotation.y=-Math.PI/2;figure(n,"queen",0,0,0,.72,0);
        for(let i=0;i<4;i++)tree(g,-4.6,-3.6+i*2.1,4.0,false);
        const n2=castle(g,-4.3,3.4,.66,M.stone2);n2.rotation.y=Math.PI/2;
        sign(g,"CHÂTEAU",2.8,1.38,3.8,1.0,.35);
        break;
      }
      case "mine":{
        for(let z=-L/2+.7;z<L/2;z+=2.9){
          box(g,M.wood,-2.05,1.65,z,.26,3.3,.30);box(g,M.wood,2.05,1.65,z,.26,3.3,.30);box(g,M.darkWood,0,3.36,z,4.4,.28,.32);
          for(const s of [-1,1]){for(let i=0;i<3;i++)rock(g,s*(4.2+rand()*1.1),.45+rand()*2.2,z+(rand()-.5)*2.3,1.2+rand(),1.1+rand()*1.3,1.0+rand());glowGems(g,s*3.5,z,8);}
        }
        figure(g,"dwarf-doc",-3.9,.36,-3.7,.82,1.4);figure(g,"dwarf-dopey",3.8,.36,2.3,.84,-1.4);
        const gemCart=node("runaway-gem-cart",g,-3.2,.16,4);
        box(gemCart,M.wood,0,.37,0,1.0,.62,.95);for(const s of [-1,1])for(const z of [-.3,.3])cylinder(gemCart,M.iron,s*.57,.12,z,.19,.19,.13,0,Math.PI/2,8);
        for(let i=0;i<12;i++)poly(gemCart,pick([M.blueGlow,M.greenGlow,M.roseGlow,M.violetGlow]),(rand()-.5)*.8,.72+rand()*.22,(rand()-.5)*.75,.22,.4,.25,rand()*TAU);
        effects.push({node:gemCart,run(t,reduce){gemCart.position.x=reduce?-3.2:-3.2+.48*(1+Math.sin(t*.70));}});
        break;
      }
      case "vultures":{
        for(const s of [-1,1]){tree(g,s*4.3,-3.0,4.5,true);for(let i=0;i<7;i++)rock(g,s*(3.5+rand()*1.5),.2+rand(),-L/2+rand()*L,1.4,1.3,1.4);}
        tube(g,M.darkWood,[[-4.9,3.35,-2.2],[-2.1,4.1,-1.4],[1.8,4.0,-1.0],[4.6,3.4,-.7]],.20,10);
        bird(g,-1.2,4.25,-1.2,true);bird(g,1.4,4.17,-1.05,true);
        box(g,M.wood,0,.05,2.5,3.3,.13,4.0);for(let z=.6;z<4.6;z+=.24)box(g,M.darkWood,0,.12,z,3.3,.025,.025);
        for(const s of [-1,1])tube(g,M.iron,[[s*1.55,.18,1.1],[s*2.0,2.6,4.3]],.035,6);
        arch(g,0,L/2-.65,3.4,4.35,M.stone2);
        break;
      }
      case "mirror":{
        for(let z=-L/2+1;z<L/2;z+=2.6){box(g,M.stone2,-5.5,2.5,z,.46,4.7,.75);box(g,M.stone2,5.5,2.5,z,.46,4.7,.75);}
        const mirror=node("magic-mirror",g,-3.52,0,1.10);mirror.rotation.y=Math.PI/2;
        ell(mirror,M.gold,0,2.07,-.12,2.63,3.42,.27,0,14);ell(mirror,M.twilight,0,2.08,.04,2.25,2.94,.11,0,15);
        ell(mirror,M.purple,0,2.12,.105,1.75,2.40,.055,0,14);
        for(let i=0;i<12;i++){const a=i*TAU/12;ell(mirror,M.gold,1.15*Math.cos(a),2.08+1.48*Math.sin(a),.12,.15,.15,.05,0,7);}
        ell(mirror,M.twilight,0,2.12,.16,1.1,1.6,.038,0,10);
        for(const s of [-1,1])ell(mirror,M.violetGlow,s*.23,2.23,.19,.24,.085,.025,0,8);
        ell(mirror,M.violetGlow,0,1.88,.19,.25,.048,.025,0,8);
        // Opposed figures rotate in a controlled theatrical reveal, no flashes.
        const queen=figure(g,"queen",-3.02,.36,.80,1.06,1.5),hag=figure(g,"hag",-3.02,.36,.80,1.06,1.5);
        hag.setEnabled(false);
        effects.push({node:queen,run(t,reduce,local){const transformed=local>.47;queen.setEnabled(!transformed);hag.setEnabled(transformed);}});
        for(const s of [-1,1]){cylinder(g,M.stone2,4.3,1.5,s*3.1,.25,.30,3.0);lantern(g,4.2,3.2,s*3.1,M.violetGlow);}
        box(g,M.darkWood,-4.8,.97,3.4,1.72,.14,1.1);bird(g,-4.55,1.26,3.4,true);
        arch(g,0,L/2-.35,3.4,3.9,M.stone2);
        break;
      }
      case "dungeon":{
        for(let z=-L/2+1;z<L/2;z+=2.35){
          for(const s of [-1,1]){
            box(g,M.stone2,s*4.7,2.25,z,.55,4.5,.55);box(g,M.mortar,s*5.5,1.3,z,.3,2.55,1.8);
            for(let i=-2;i<=2;i++)cylinder(g,M.iron,s*4.95,1.38,z+i*.28,.035,.035,2.55);
            lantern(g,s*4.45,2.95,z,M.violetGlow);
          }
          arch(g,0,z,3.35,3.8,M.stone3);
        }
        for(const s of [-1,1])for(let z of [-2.6,2.2]){
          const x=s*3.85;ell(g,M.bone,x,1.77,z,.31,.33,.30,0,8);ell(g,M.black,x+s*.09,1.79,z+.13,.08,.08,.035,0,6);ell(g,M.black,x+s*.09,1.67,z+.13,.065,.07,.033,0,6);
          tube(g,M.bone,[[x,1.52,z],[x,1.20,z],[x,.91,z]],.06,6);
          for(let i=0;i<5;i++){const y=1.48-i*.11;ell(g,M.bone,x,y,z,.38,.075,.22,0,7);}
          for(const q of [-1,1]){beam(g,M.bone,[x,1.45,z],[x+q*.25,1.07,z],.07);beam(g,M.bone,[x+q*.25,1.07,z],[x+q*.36,1.45,z],.06);beam(g,M.bone,[x,1.02,z],[x+q*.14,.40,z],.07);}
        }
        for(let i=0;i<6;i++)tube(g,M.chalk,[[4.7,3.5,-3.4],[4.7,2.9,-3.4+i*.30],[4.7,2.35,-2.5]],.007,5);
        break;
      }
      case "cauldron":{
        for(let z=-L/2+1;z<L/2;z+=2.9){box(g,M.darkWood,-5.6,2.7,z,.17,.16,2.7);box(g,M.darkWood,-5.6,1.65,z,.17,.16,2.7);
          for(let i=0;i<4;i++){const yy=1.76+(i%2)*1.06,zz=z-.85+i*.48;cylinder(g,pick([M.greenGlow,M.roseGlow,M.violetGlow,M.blueGlow]),-5.38,yy+.19,zz,.12,.17,.38);cylinder(g,M.iron,-5.38,yy+.42,zz,.08,.08,.11);}
        }
        const x=-3.9,z=.3;
        ell(g,M.iron,x,.74,z,1.43,1.16,1.34,0,13);cylinder(g,M.iron,x,1.18,z,.69,.69,.10,0,0,24);cylinder(g,M.greenGlow,x,1.25,z,.58,.58,.035,0,0,24);
        for(const s of [-1,1])for(let k=0;k<2;k++)box(g,M.wood,x+s*.50,.16,z+(k-.5)*.75,.86,.16,.16,s*.30);
        for(let k=0;k<5;k++)ell(g,M.fire,x+(k-2)*.17,.35,z,.2,.64,.22,0,6);
        figure(g,"hag",-3.85,.36,-1.65,1.08,1.05);
        for(let i=0;i<9;i++){const bubble=node("potion-bubble",g,x+(rand()-.5)*.9,1.35+rand()*.35,z+(rand()-.5)*.85);ell(bubble,M.greenGlow,0,0,0,.10,.10,.10,0,6);const offset=i*.21;effects.push({node:bubble,run(t,reduce){bubble.position.y=reduce?1.45:1.30+(t*.5+offset)%1*.48;}});}
        box(g,M.darkWood,4.3,.80,1.9,2.1,.15,1.1);box(g,M.chalk,4.3,.90,1.9,.70,.07,.54);bird(g,4.6,1.12,1.9,true);
        lantern(g,-4.9,3.25,2.8,M.greenGlow);arch(g,0,L/2-.4,3.4,3.85);
        break;
      }
      case "boat":{
        box(g,M.water,4.20,.04,0,3.0,.07,L-.3);
        for(let i=0;i<12;i++)box(g,M.blueGlow,4.2+(rand()-.5)*2.9,.079,-L/2+rand()*L,.15+rand()*.7,.008,.025+rand()*.07,rand()*TAU);
        const boat=node("witch-boat",g,3.8,.27,0);ell(boat,M.darkWood,0,.14,0,1.05,.38,2.35,0,10);box(boat,M.wood,0,.34,0,.9,.10,.33);
        figure(boat,"hag",0,.35,0,.86,-1.45);effects.push({node:boat,run(t,reduce){boat.position.z=reduce?0:Math.sin(t*.6)*.55;boat.rotation.y=.08*Math.sin(t*.6);}});
        for(let z=-L/2+.8;z<L/2;z+=2.0){rock(g,-4.5,.5,z,2.5,1.7,2.1);rock(g,5.35,1.5,z,1.6,3.3,2.1);}
        arch(g,0,L/2-.45,3.4,3.9);
        break;
      }
      case "forest":{
        for(let z=-L/2+.7;z<L/2;z+=2.3){
          for(const s of [-1,1]){
            tree(g,s*(3.75+rand()*.9),z,3.5+rand()*.9,true);
            rock(g,s*(2.7+rand()),.14,z+.4,1,.54,.9,M.darkGreen);
          }
          // Looming branches from the sides, well above the rider.
          tube(g,M.darkWood,[[-3.8,2.85,z],[-1.1,3.52,z+.3],[.2,3.65,z+.55]],.11,7);
        }
        for(const s of [-1,1]){
          const log=node("crocodile-log",g,s*2.55,.37,s*3.15);
          ell(log,M.darkWood,0,0,0,.43,.39,1.33,0,8);ell(log,M.darkWood,0,.14,.43,.41,.27,.54,0,8);
          for(const q of [-1,1])ell(log,M.greenGlow,q*.13,.27,.45,.063,.055,.08,0,6);
          effects.push({node:log,run(t,reduce){log.rotation.y=reduce?0:.25*Math.sin(t*1.25+s);}});
        }
        for(let i=0;i<8;i++){const x=(rand()-.5)*3.5,z=-L/2+rand()*L,y=3.75+rand()*.45;ell(g,M.black,x,y,z,.17,.17,.14);for(const s of [-1,1])poly(g,M.black,x+s*.18,y,z,.30,.12,.26);}
        break;
      }
      case "apple":{
        cottage(g,-4.05,.35,Math.PI/2,true);
        for(let i=0;i<4;i++){tree(g,4.0,-4.0+i*2.5,4.0,true);rock(g,3.4,.25,-3+i*1.55,1,.55,.85,M.darkGreen);}
        lantern(g,-2.6,2.8,-1.2);break;
      }
      case "cliff":{
        for(let z=-L/2+.7;z<L/2;z+=2.0)for(const s of [-1,1]){
          rock(g,s*(4.4+rand()),1.22+rand(),z,2.2+rand(),2.7+rand(),2.2);
        }
        for(let i=0;i<7;i++){const z=-3.8+i*1.05,y=.35+i*.28;rock(g,3.9,y,z,2.2,.70,1.44);figure(g,"dwarf"+i,3.25,y+.42,z,.50,-1.55);}
        figure(g,"hag",4.0,3.0,3.1,.74,-1.35);const boulder=node("witch-boulder",g,3.0,3.28,3.18);rock(boulder,0,0,0,1.48,1.43,1.21,M.stone2);
        effects.push({node:boulder,run(t,reduce,local){boulder.rotation.z=reduce?0:.20*Math.sin(t*1.5);boulder.position.y=local>.75?3.28-(local-.75)*.45:3.28;}});
        arch(g,0,L/2-.55,3.4,3.95,M.stone3);break;
      }
      case "finale":{
        for(let z=-L/2+1;z<L/2;z+=3.1){tree(g,-5.0,z,4.3,false);tree(g,5.0,z,4.0,false);for(let i=0;i<4;i++){const s=i%2?1:-1;ell(g,pick([M.pink,M.yellow,M.roseGlow]),s*(2.7+rand()),.14,z+(rand()-.5)*2,.20,.26,.20,0,6);}}
        const n=castle(g,-4.2,3.2,.88,M.pink);n.rotation.y=Math.PI/2;
        // July 2026 Paris finale: Snow White figure, Prince with white horse
        // as an original flat scenic silhouette on the restored backdrop.
        const bridge=node("finale-bridge",g,-3.65,0,-1.8);bridge.rotation.y=Math.PI/2;
        box(bridge,M.warmStone,0,.40,0,4.2,.8,1.2);for(const s of [-1,1]){box(bridge,M.warmStone,0,1.08,s*.53,4.2,.14,.13);for(let i=0;i<8;i++)box(bridge,M.warmStone,-1.9+i*.54,.79,s*.53,.10,.55,.10);}
        figure(bridge,"snow",.05,.85,.33,1.06,0);
        const painted=node("painted-prince-horse",bridge,.95,.85,-.48);box(painted,M.royalBlue,0,.84,0,.26,.85,.065);ell(painted,M.skin,0,1.44,.01,.26,.32,.08);ell(painted,M.white,.75,.45,.01,.92,.50,.075);
        ell(painted,M.white,1.15,.79,.01,.36,.43,.075);for(const i of [-.29,.29])box(painted,M.white,.75+i,.15,0,.11,.30,.055);tube(painted,M.gold,[[.31,1.0,.02],[.64,.83,.02],[1.14,.83,.02]],.023,5);
        for(let i=0;i<6;i++){animal(g,3.2+(i%2)*.9,-5+i*1.4,i===2?"deer":"rabbit");}
        for(let i=0;i<3;i++)figure(g,"dwarf"+i,3.8,.36,1+i*1.6,.70,-1.45);
        arch(g,0,L/2-.60,3.6,4.15,M.warmStone);break;
      }
    }
    finish(context);
  }
  return {stages,effects,materials:createdMaterials,textures:createdTextures,lights,mat,M,box,ell,cylinder,poly,tube,beam,node,sign};
}
