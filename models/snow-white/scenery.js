// Procedural, original theatrical scenery and painted animatronic figures.
// Scene geometry is built once; pieces are batched by material per scene,
// with a handful of moving figures and effects retained as local nodes.
import {createRideCharacterFactory} from "./characters.js?v=parisactor4";
import {createSnowWhiteDetails} from "./details.js?v=overnight3";
import {sections,laneX} from "./layout.js";
export function buildSnowWhiteScenery(scene,root,{defer=false}={}){
  const B=BABYLON,V=B.Vector3,C=B.Color3,TAU=Math.PI*2,compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
  const mats={},createdMaterials=[],createdTextures=[],lights=[],stages=[],effects=[];
  function mat(name,color,emit=.12,spec=.07){
    if(mats[name])return mats[name];
    const m=new B.StandardMaterial("snow-"+name,scene);m.diffuseColor=C.FromHexString(color);m.emissiveColor=m.diffuseColor.scale(emit);m.specularColor=new C(spec,spec,spec);m.specularPower=42;m.maxSimultaneousLights=6;createdMaterials.push(m);return mats[name]=m;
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
  // Procedural multiscale pigment noise instead of visible repetitive
  // sine banding. All surfaces remain original lightweight textures.
  function surface(kind){
    const size=compact?128:192,pixels=new Uint8Array(size*size*4);
    const hash=(x,y)=>{const a=Math.sin(x*127.1+y*311.7+17.73)*43758.5453;return a-Math.floor(a);};
    const value=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;};
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=x/size,v=y/size,n=value(u*8,v*8)*.57+value(u*22+6,v*21+8)*.27+value(u*63+8,v*58+3)*.16;
      let tone=.89+.14*(n-.5);
      if(kind==='wood'){const k=value(u*8,v*2.5),grain=value(u*61+k*4.5,v*4);tone=.83+.19*grain+.08*(n-.5);}
      if(kind==='stone'){const q=value(u*15,v*15);tone=.82+.17*n+.06*(q-.5);}
      if(kind==='rock'){tone=.72+.27*n+.055*value(u*11+v*1.4,v*3.1);}
      if(kind==='ore'){
        // Hand-painted mineral striations. Branching dark fault lines
        // and angular strata replace the formerly smooth glossy pigment.
        const warp=value(u*5.2+2.3,v*4.7+3.1),strata=value(u*8.4+v*2.2+warp*2.6,v*19.7),
          fault=Math.abs(Math.sin(TAU*(u*3.9+v*.83+warp*.68))),fine=value(u*44,v*47);
        const cleft=Math.max(0,1-fault/.095),ridge=Math.max(0,1-Math.abs(fault-.16)/.09);
        tone=.48+.28*n+.21*strata+.08*fine-.22*cleft+.10*ridge;
      }
      if(kind==='plaster'){tone=.91+.055*(n-.5)+.022*(hash(x,y)-.5);}
      if(kind==='foliage')tone=.79+.22*n+.06*(value(u*24,v*26)-.5);
      if(kind==='water'){const flow=value(u*3,v*7);tone=.78+.13*Math.sin(v*44+flow*10)+.085*Math.sin(v*89+u*7+flow*5)+.065*n;}
      const i=4*(y*size+x),p=Math.max(0,Math.min(255,Math.round(tone*255)));pixels.set([p,p,p,255],i);
    }
    const t=B.RawTexture.CreateRGBATexture(pixels,size,size,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);t.name='snow-painted-'+kind;t.uScale=kind==='wood'?1.5:2.2;t.vScale=kind==='wood'?1.5:2.2;createdTextures.push(t);return t;
  }
  const grain=surface('wood'),masonry=surface('stone'),rough=surface('rock'),plaster=surface('plaster'),leafTexture=surface('foliage'),waterColor=surface('water');
  for(const m of [M.wood,M.darkWood,M.plank])m.diffuseTexture=grain;
  for(const m of [M.stone,M.stone2,M.warmStone])m.diffuseTexture=masonry;
  for(const m of [M.stone3,M.mortar])m.diffuseTexture=rough;
  for(const m of [M.cream,M.pink])m.diffuseTexture=plaster;
  for(const m of [M.green,M.darkGreen,M.leaf,M.lichen])m.diffuseTexture=leafTexture;M.water.diffuseTexture=waterColor;
  // Soft, baked-style grounding under cast sculptures. No expensive shadow
  // map on low-power WebGL; a tiny shared radial opacity map does the work.
  const N=64,shadowData=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=Math.hypot((x+.5-N/2)/(N/2),(y+.5-N/2)/(N/2)),a=Math.round(130*Math.max(0,1-d)**1.65);shadowData.set([10,9,16,a],4*(y*N+x));}
  const st=B.RawTexture.CreateRGBATexture(shadowData,N,N,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);st.hasAlpha=true;createdTextures.push(st);
  const shadowMat=mat('scenic-contact-shadow','#191520',.02,.01);shadowMat.diffuseTexture=st;shadowMat.useAlphaFromDiffuseTexture=true;shadowMat.transparencyMode=B.Material.MATERIAL_ALPHABLEND;shadowMat.disableLighting=true;shadowMat.backFaceCulling=false;
  let seed=62821;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  const pick=xs=>xs[Math.floor(rand()*xs.length)];
  function node(name,parent,x=0,y=0,z=0){const n=new B.TransformNode("snow-"+name,scene);n.parent=parent;n.position.set(x,y,z);return n;}
  function mesh(parent,m,x,y,z,o){o.parent=parent;o.material=m;o.position.set(x,y,z);o.isPickable=false;return o;}
  function box(g,m,x,y,z,w,h,d,ry=0,rz=0){
    const o=mesh(g,m,x,y,z,B.MeshBuilder.CreateBox("snow-box",{width:w,height:h,depth:d},scene));o.rotation.set(0,ry,rz);return o;
  }
  function ell(g,m,x,y,z,w,h,d,rz=0,seg=7){
    const o=mesh(g,m,x,y,z,B.MeshBuilder.CreateSphere("snow-ell",{diameter:1,segments:Math.max(5,Math.floor(seg*(compact?.68:.85)))},scene));o.scaling.set(w,h,d);o.rotation.z=rz;return o;
  }
  function cylinder(g,m,x,y,z,r1,r2,h,rx=0,rz=0,tess=10){
    const o=mesh(g,m,x,y,z,B.MeshBuilder.CreateCylinder("snow-cylinder",{diameterTop:r1*2,diameterBottom:r2*2,height:h,tessellation:compact?Math.max(6,Math.round(tess*.86)):tess},scene));o.rotation.set(rx,0,rz);return o;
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
    detail.portalArch(g,x,z,w,h,m);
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
    const n=node('show-forged-lantern',g,x,y,z);
    box(n,c,0,0,0,.185,.305,.185);
    box(n,M.iron,0,.172,0,.281,.043,.281);box(n,M.iron,0,-.170,0,.275,.047,.275);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      box(n,M.iron,sx*.119,0,sz*.119,.037,.333,.037);
      if(!compact)box(n,M.brass,sx*.119,-.153,sz*.119,.043,.038,.043);
    }
    cylinder(n,M.iron,0,.223,0,.072,.214,.102,0,0,8);
    cylinder(n,M.iron,0,-.220,0,.197,.081,.105,0,0,8);
    cylinder(n,M.brass,0,.300,0,.038,.070,.054,0,0,compact?6:9);
    if(!compact)ell(n,M.brass,0,.342,0,.065,.075,.065,0,7);
    for(const s of [-1,1]){
      if(!compact)box(n,M.iron,s*.134,.034,0,.021,.028,.247);
      box(n,M.iron,0,.034,s*.134,.247,.028,.021);
    }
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
  const characterFactory=createRideCharacterFactory(scene,{mat,textures:createdTextures});
  function figure(g,role,x,y,z,sy=.9,yaw=0){
    let parent=g;while(parent.parent&&parent.parent!==root)parent=parent.parent;
    const stage=parent.name.replace(/^snow-/,"");
    const pose=stage==="cottage"?(role==="snow"?"cottage":"music"):stage==="mine"?"work":stage==="cliff"?"cliff":stage==="finale"?(role==="snow"?"finale":"garden"):"default";
    const actor=characterFactory.build(g,role,{x,y,z,scale:sy*(role.startsWith("dwarf")?.83:.90),yaw,pose});
    if(['cottage','mine','mirror','cauldron','cliff','finale','apple'].includes(stage)&&!(stage==='mirror'&&role==='hag')){const shadow=mesh(g,shadowMat,x,y+.003,z,B.MeshBuilder.CreateGround('snow-contact-shadow',{width:role.startsWith('dwarf')?1.04:1.30,height:role.startsWith('dwarf')?.84:1.05},scene));shadow.rotation.y=yaw;}
    effects.push({stage:null,node:actor.root,run:actor.run});return actor.root;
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
  function stageWing(back,id){if(id==="finale")return M.darkGreen;if(["boarding","unload","cottage"].includes(id))return back;if(["forest","apple","queen-window"].includes(id))return M.night;return M.stone3;}
  function setup(section){
    const count=effects.length,L=Math.abs(section.to-section.from),g=node(section.id,root,laneX(section.lane),0,(section.to+section.from)/2);g.rotation.y=section.direction===1?0:Math.PI;
    // Scenery side walls and floor trim. Track corridor stays 3.0m clear.
    const [back,floor,tint]=sceneColors[section.id];
    box(g,floor,0,-.075,0,12.25,.15,L+.035);
    for(const s of [-1,1]){box(g,back,s*6.03,2.65,0,.20,5.3,L+.06);box(g,back,s*4.9,.18,0,2.25,.36,L-.14);}
    box(g,M.black,0,5.40,0,12.4,.25,L+.05);
    // End wings mask the next scene's set but leave the vehicle and
    // its sightline open through the center.
    for(const z of [-L/2+.14,L/2-.14])for(const s of [-1,1])box(g,stageWing(back,section.id),s*4.02,2.48,z,4.58,4.96,.25);
    const light=new B.PointLight("snow-scene-light-"+section.id,new V(laneX(section.lane),3.4,(section.to+section.from)/2),scene);
    const mid=(section.to+section.from)/2,dir=section.direction===1?1:-1;
    light.diffuse=C.FromHexString(tint);const generalFill={boarding:.64,unload:.59,cottage:.24,'queen-window':.34,mine:.21,vultures:.39,mirror:.28,dungeon:.42,cauldron:.32,boat:.41,forest:.26,apple:.31,cliff:.39,finale:.33};light.intensity=generalFill[section.id];light.range=11.2;light.position.y=3.10;lights.push(light);
    const photometry={
      boarding:["#ffdfab","#b8b9e9"],unload:["#ffdfab","#b8b9e9"],cottage:["#ffc875","#9774da"],"queen-window":["#edc5d7","#4b82d9"],
      mine:["#5496ff","#39c695"],vultures:["#92b4d7","#784aca"],mirror:["#f2d0bc","#8669db"],dungeon:["#697bc8","#7e5bbc"],
      cauldron:["#b8ed8d","#f3a170"],boat:["#64aace","#5768c5"],forest:["#5e8ce6","#9555db"],apple:["#ffd0a0","#697ede"],
      cliff:["#9cbce7","#7e79cf"],finale:["#fff0c7","#4d6fff"]
    };
    const [key,fill]=photometry[section.id],localLights=[light];
    const id=section.id,right=["queen-window","vultures","boat","cliff"].includes(id)?1:-1;
    const heroZ=({finale:3.2,cauldron:2.5,cottage:2.5,'queen-window':1.28,vultures:-.60,boat:.65,cliff:2.4})[id]??.8;
    const heroX=id==='finale'?-.40:id==='vultures'?-.1:id==='boat'?3.74:right*3.58,
      heroY=({finale:4.03,'queen-window':2.85,vultures:3.48,boat:1.30,cliff:2.76,dungeon:1.44})[id]??1.53;
    function point([x,y,z]){return new V(laneX(section.lane)+x*dir,y,mid+z*dir);}
    function spot(name,p,target,colour,intensity,angle=.52,range=9){
      const source=point(p),targetV=point(target),l=new B.SpotLight("snow-"+name+"-"+id,source,targetV.subtract(source).normalize(),Math.PI*angle,4,scene);
      l.diffuse=C.FromHexString(colour);l.intensity=intensity;l.range=range;localLights.push(l);lights.push(l);return l;
    }
    const keyLight=spot("key",[-right*.35,id==="finale"?4.95:3.70,heroZ-(id==="finale"?5.5:4.2)],[heroX,heroY,heroZ],key,({finale:2.45,cottage:1.86,mirror:2.04,'queen-window':2.18,vultures:2.25,cliff:2.35,dungeon:2.05,boat:2.18,forest:2.02,apple:2.15,boarding:2.04,unload:2.04})[id]??1.76,id==='finale'?.43:id==='cottage'?.58:.70,12.4);
    const flood=new B.PointLight("snow-fill-"+id,point([-right*2.1,id==='finale'?3.70:2.65,heroZ+2.1]),scene);flood.diffuse=C.FromHexString(fill);flood.intensity=({cottage:.56,finale:1.05,boarding:.76,unload:.71,'queen-window':.67,vultures:.73,mirror:.68,dungeon:.73,cauldron:.68,boat:.81,forest:.67,apple:.64,cliff:.76})[id]??.55;flood.range=11.0;localLights.push(flood);lights.push(flood);
    // Focus the cottage's elevated heroine separately from the musicians.
    // The amber light grazes the plaster and illuminates her face; a cobalt
    // rim preserves contrast with the blue woodland window behind her.
    let cue=null;
    if(id==="cottage"){
      const heroine=spot("heroine",[-.85,4.95,-6.15],[-4.0,3.28,-2.45],"#fff0be",2.03,.40,8.9);
      spot("cottage-wood-rim",[-5.35,4.70,-4.7],[-3.8,2.85,2.8],"#b178ec",.76,.52,9.4);
      cue=(local,reduce)=>{heroine.intensity=2.03;};
    }
    if(id==="mine"){
      // Contrast the cold blacklight mineral seams with a soft warm key
      // on the two sculpted workers, so their faces remain readable.
      spot("miner-face",[-.35,3.38,-2.1],[-2.64,1.25,1.48],"#ffdfb4",1.44,.37,6.9);
      // A restrained grazing pool reveals the actual fractured rock face
      // and embedded jewels, not the ride car or an artificial sky.
      spot("mineral-strata-graze",[2.55,4.23,-2.65],[4.15,2.25,2.80],"#b1cced",.78,.39,9.6);
    }
    if(id==="finale"){
      spot("painted-valley",[-1.85,4.70,-5.5],[-5.45,2.55,-.60],"#5c7dff",1.10,.62,10);
      spot("bridge-amber-rim",[4.30,4.85,1.2],[2.20,3.40,3.20],"#ffcba0",1.08,.42,8.15);
      spot("bridge-masonry-graze",[3.4,.92,-3.8],[3.2,1.68,3.2],"#9bc1e8",.62,.53,9.2);
    }
    if(id==="mirror"){
      // A smooth change from violet to green complements the existing
      // Queen-to-hag reveal. All cues are local and never flash/strobe.
      const before=C.FromHexString("#f2d0bc"),after=C.FromHexString("#a8e8b7"),a=C.FromHexString("#8669db"),b=C.FromHexString("#77bc9e");
      cue=(local,reduce)=>{const x=Math.max(0,Math.min(1,(local-.225)/.255)),f=x*x*(3-2*x);keyLight.diffuse.copyFromFloats(before.r+(after.r-before.r)*f,before.g+(after.g-before.g)*f,before.b+(after.b-before.b)*f);flood.diffuse.copyFromFloats(a.r+(b.r-a.r)*f,a.g+(b.g-a.g)*f,a.b+(b.b-a.b)*f);};
    }
    if(id==="forest")spot("forest-bark-graze",[-.55,4.40,-4.50],[-3.65,2.20,-2.55],"#7997cc",1.48,.65,10.2);
    if(["forest","mine"].includes(section.id)){const color=section.id==="mine"?"#32f1b5":"#986bdc";const glow=new B.PointLight("snow-blacklight-"+section.id,new V(laneX(section.lane)+right*1.7*dir,1.7,mid+2.7*dir),scene);glow.diffuse=C.FromHexString(color);glow.intensity=section.id==="mine"?.94:.60;glow.range=8.6;localLights.push(glow);lights.push(glow);}
    // Small selective pools of coloured reflected light on the authentic
    // story beats; they only illuminate this stage, never the park.
    if(section.id==="cottage"||section.id==="cauldron"){
      const cottage=section.id==="cottage",colour=cottage?"#477fff":"#a6f991",xx=cottage?-4.65:-3.35,yy=cottage?2.67:1.42,zz=cottage?1.4:2.25;
      const l=new B.PointLight("snow-reflected-glow-"+section.id,new V(laneX(section.lane)+xx*dir,yy,mid+zz*dir),scene);l.diffuse=C.FromHexString(colour);l.intensity=cottage?.55:.82;l.range=cottage?4.1:3.6;localLights.push(l);lights.push(l);
    }

    const stage={...section,g,light,lights:localLights,L,effects:[],staticMeshes:[],cue};stages.push(stage);
    // No unfinished backstage scenery or lights can appear while async
    // preparation yields to the live park between show rooms.
    g.setEnabled(false);for(const l of localLights)l.setEnabled(false);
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
    for(const l of stage.lights)l.includedOnlyMeshes=g.getChildMeshes();
  }

  const detail=createSnowWhiteDetails(scene,{mat,M,mesh,box,ell,cylinder,poly,tube,beam,node,rock,rand,pick,textures:createdTextures,effects,lantern,shadowMat});
  function buildStage(section){
    const context=setup(section),{g,L}=context;
    switch(section.id){
      case "boarding":
      case "unload":{
        const unload=section.id==="unload";
        detail.stationArchitecture(g,L,unload);
        detail.stationMural(g,L);
        const title=node("station-facing-sign",g,0,3.75,L/2-.75);title.rotation.y=Math.PI;const label=sign(title,unload?"SORTIE\nFantasyland":"BLANCHE-NEIGE\nET LES SEPT NAINS",0,0,0,2.60,.68);if(label)label.rotation.y=Math.PI;
        break;
      }
      case "cottage":{
        detail.cottageSet(g,L,figure);
        break;
      }
      case "queen-window":{
        detail.queenWindowSet(g,L,figure,arch);
        break;
      }
      case "mine":{
        detail.mineSet(g,L,figure);
        break;
      }
      case "vultures":{
        detail.vulturesSet(g,L,arch);
        break;
      }
      case "mirror":{
        detail.mirrorSet(g,L,figure);arch(g,0,L/2-.35,3.4,3.9,M.stone2);
        break;
      }
      case "dungeon":{
        detail.dungeonSet(g,L,arch);
        break;
      }
      case "cauldron":{
        detail.cauldronSet(g,L,figure,detail.sculptBird);arch(g,0,L/2-.4,3.4,3.85);
        break;
      }
      case "boat":{
        detail.boatSet(g,L,figure,arch);
        break;
      }
      case "forest":{
        detail.forestSet(g,L);
        break;
      }
      case "apple":{
        detail.appleSet(g,L,figure);
        break;
      }
      case "cliff":{
        detail.cliffSet(g,L,figure,arch);
        break;
      }
      case "finale":{
        detail.finaleSet(g,L,figure,arch);
        break;
      }
    }
    detail.groundSet(g,L,section.id);
    detail.transition(g,L,section.id);
    finish(context);
  }
  let built=0;
  function buildNext(){
    if(built>=sections.length)return null;
    const section=sections[built];buildStage(section);built++;return section;
  }
  if(!defer)while(buildNext()){}
  return {vehicleSurface:detail.vehicleSurface,stages,effects,materials:createdMaterials,textures:createdTextures,lights,extraLights:[],get built(){return built;},buildNext,mat,M,box,ell,cylinder,poly,tube,beam,node,sign};
}
