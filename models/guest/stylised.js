import {loadExplorer} from "../../avatar.js?v=avatar-prototype2";
export {fittingRoom,lightRoom,contactShadow} from "./fitting.js?v=avatar-prototype2";
export {backCrest} from "./tailoring.js";
import {tailor} from "./tailoring.js";
export {curls,puff,hairChoices,groomedStyles} from "./hair.js?v=avatar-prototype2";
import {makeEyes} from "./eyes.js?v=avatar-prototype2";

export const model=await loadExplorer(new URL("./stylised.glb?v=avatar-prototype2",import.meta.url));
for(const name of ["head","torso","arm","sleeve","leg"]){
  if(!model[name]?.positions.length || !model[name].indices.length)throw Error("Missing avatar geometry: "+name);
}

const clamp=x=>Math.max(0,Math.min(1,x));
const g=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));
const mouthLine=x=>{
  const t=Math.min(1,Math.abs(x)/.129);
  return -.18+.012*t*t+.001*Math.sin(5*t)**2-.004*x/.129*t;
};

// Additional fields have defaults for saves created before this model shipped.
export const options={
  build:["average","slim","athletic","muscular"],
  eyeShape:["almond","soft","lifted"],eyeSize:["medium","small","large"],
  brows:["natural","bold","arched","fine"],nose:["classic","button","broad"],
  earrings:["none","studs","hoops"],freckles:["light","none"],lanyard:["show","hide"]
};
export const beardChoices=["heavy stubble","short boxed beard","circle beard","van dyke","handlebar moustache"];
export const labels={build:"Build",eyeShape:"Eye shape",eyeSize:"Eye size",brows:"Eyebrows",nose:"Nose",earrings:"Earrings",freckles:"Freckles",lanyard:"Pin lanyard"};
export const defaults={build:"athletic",skin:"#f1c7a5",hair:"#503a32",hairStyle:"curly",eyes:"brown",earrings:"none",lanyard:"show"};

// Body variants use the same bind space. Scale clothing together with its
// wearer, keeping wrists, shoes and headwear attached to their original joints.
// Player-only colour and cloth shading. The saved wardrobe RGB values stay
// untouched; calibrated fabric colours and restrained bounce work in both
// the fitting room and the warm ACES park daylight.
function finishPlayerClothing(p,a){
  if(p.simple)return;
  const B=BABYLON,C=B.Color3,m=p.materials;
  function fabric(hex,soft=.10){
    const c=C.FromHexString(hex),l=.2126*c.r+.7152*c.g+.0722*c.b,
      vivid=Math.max(c.r,c.g,c.b)-Math.min(c.r,c.g,c.b),gain=.96-.145*vivid,
      lift=Math.max(0,.19-Math.max(c.r,c.g,c.b))*.09;
    return new C((c.r*(1-soft)+l*soft)*gain+lift,(c.g*(1-soft)+l*soft)*gain+lift,(c.b*(1-soft)+l*soft)*gain+lift);
  }
  m.coat.diffuseColor=fabric(a.outfit,.12);
  m.coatEdge.diffuseColor=m.coat.diffuseColor.multiply(new C(.82,.86,.88));
  m.pants.diffuseColor=fabric(a.trousers,.075);
  m.pantsEdge.diffuseColor=m.pants.diffuseColor.multiply(new C(.78,.82,.84));
  // Subtle sewn seam/occlusion pigment on the existing authored cloth
  // geometry. It follows the jacket and sleeves without additional meshes,
  // materials, or expensive fragment effects.
  if(!p.fabricTones){
    p.fabricTones=true;
    for(const mesh of p.meshes){
      const body=mesh.name==="avatar-tailored-jacket",sleeve=mesh.name==="avatar-upper-arm";
      if(!body&&!sleeve)continue;
      const v=mesh.getVerticesData(B.VertexBuffer.PositionKind),colours=new Float32Array(v.length/3*4);
      for(let i=0;i<v.length;i+=3){
        const x=v[i],y=v[i+1],z=v[i+2],u=Math.abs(x);
        const fold=body? .014*Math.sin(y*53+x*17)*g(x,y-1.46,.32,.17):.022*Math.sin(54*y+13*z)*g(x,y+.53,.19,.19);
        const shade=body?1-.068*g(u-.39,y-1.94,.12,.23)-.047*g(u-.28,y-1.38,.12,.13)-.022*g(u-.23,y-2.23,.17,.11)+fold
          :1-.046*g(x,y+.39,.19,.18)-.028*g(x,y+.79,.17,.11)+fold;
        const j=i/3*4;colours[j]=shade;colours[j+1]=shade*.997;colours[j+2]=shade*.992;colours[j+3]=1;
      }
      mesh.setVerticesData(B.VertexBuffer.ColorKind,colours);
    }
  }
  // Footwear retains the exact sole contact envelope; only the rubber and
  // leather finish is muted, never the saved shoe choice.
  for(const mesh of p.meshes){
    const material=mesh.material,name=material?.name||"";
    if(name==="explorer-high-top-canvas")material.diffuseColor=C.FromHexString("#943041");
    if(name==="explorer-trainer-canvas")material.diffuseColor=C.FromHexString("#ced2d1");
    if(name==="explorer-rubber-toecap")material.diffuseColor=C.FromHexString("#c5c1b6");
  }
}

export function fitBody(p,a){
  const female=a.gender==="female",real=!p.simple;
  const [chest,limb,hips]=({slim:[.89,.90,.92],athletic:[1.04,1.045,.97],muscular:[1.135,1.14,1.045]})[a.build]||[1,1,1];
  tailor(p,female);
  // A relaxed, human-looking silhouette: modestly closer shoulder seams,
  // slimmer sleeve/trouser volume and less wide square mannequin hips.
  // Never change bone lengths, seat solver or ankle contact in Y/Z.
  const width=Math.max(hips*.994,chest*(female?.949:1))*(real?.957:1);
  p.torsoRig.scaling.set(width,1,(.97+(chest-1)*.64)*(real?.965:1));
  p.hips.scaling.set(hips*(female?1.036:.971)*(real?.965:1),1,(female?1.046:.97)*(real?.976:1));
  p.hips.position.y=.019;
  p.neck.scaling.set((female?(real?.678:.693):(real?.735:.767))/width,female?1.048:1.026,female?(real?.688:.706):(real?.753:.790));
  p.neck.position.y=-.028;
  p.head.scaling.set((female?(real?.625:.652):(real?.605:.667))*(a.face==="round"?1.04:a.face==="angular"?.97:1),
    female?(real?.607:.626):(real?.617:.630),real?.625:.642);
  p.armPivots.forEach((arm,i)=>{
    arm.position.set((i?1:-1)*(female?(real?.35:.344):(real?.393:.386))*width,2.123,0);
    arm.scaling.set(limb*(female?.854:1)*(real?.975:1),1,limb*(female?.898:1)*(real?.968:1));
  });
  p.legPivots.forEach((leg,i)=>{
    leg.position.x=(i?1:-1)*(real?.145:.151)*hips*(female?1.025:1);
    leg.scaling.x=hips*(female?1.04:1)*(real?.937:1);
    p.ankles[i].scaling.x=(female?.931:1)*(real?.933:1)/leg.scaling.x;
  });
  for(const mesh of p.meshes){
    if(mesh.name==="avatar-headband")mesh.scaling.set(.937,.94,1);
    if(mesh.name==="avatar-ear-stud")mesh.setEnabled(a.earrings==="studs");
    if(mesh.name==="avatar-hoop")mesh.setEnabled(a.earrings==="hoops");
    if(mesh.name==="avatar-skirt")mesh.scaling.x=hips*(female?1.07:1);
    if(mesh.name==="avatar-round-ear")mesh.position.y=a.hairStyle==="high curls"?.492:.459;
    if(mesh.name==="avatar-bow-knot"||mesh.name==="avatar-bow-wing"){
      mesh.position.z=a.hairStyle==="curly"?.327:.206;
      mesh.position.y=a.hairStyle==="curly"?.54:.51;
    }
  }
  p.root.metadata={stylised:true,detailPass:real?6:4};
  finishPlayerClothing(p,a);
  const outdoors=p.root.getScene().imageProcessingConfiguration.toneMappingEnabled;
  p.fill.intensity=outdoors?(real?.66:.82):(real?.36:.29);
  if(outdoors){
    p.fill.groundColor.set(.44,.40,.42);
    p.fill.direction.set(-.25,.47,1);
    const {coat,coatEdge,pants,pantsEdge,hair,skin,complexion}=p.materials;
    for(const m of [coat,coatEdge,pants,pantsEdge,hair,skin,complexion]){
      const c=m.diffuseColor;
      const isSkin=m===skin||m===complexion,cap=real?(isSkin?.16:.112):.198;
      const gain=real?(isSkin?.135+.17*Math.max(0,1-Math.max(c.r,c.g,c.b)):.04+.31*Math.max(0,1-Math.max(c.r,c.g,c.b)))
        :.065+.66*Math.max(0,1-Math.max(c.r,c.g,c.b));
      m.emissiveColor.set(Math.min(cap,c.r*gain),Math.min(cap,c.g*gain),Math.min(cap,c.b*gain));
    }
    p.fill.renderPriority=1;
  }
}

export function createFace(api){
  const {B,skinHead,skin,hair,complexion,material,ball,head,frontSampler,sweep,add,scene}=api;
  const {PositionKind:P,NormalKind:N,ColorKind:C}=B.VertexBuffer;
  const base=head.getVerticesData(P).slice(),positions=base.slice(),normals=new Float32Array(base.length);
  const colours=new Float32Array(base.length/3*4);
  head.markVerticesDataAsUpdatable(P,true);head.markVerticesDataAsUpdatable(N,true);
  head.setVerticesData(C,colours,true);head.metadata={model:"stylised"};
  head.setVerticesData(B.VertexBuffer.UVKind,Array.from({length:base.length/3},(_,i)=>
    [.5+base[3*i],base[3*i+2]>.105?.5+base[3*i+1]:.018]).flat());
  const pores=skinTexture(B,api.scene,false),flecks=skinTexture(B,api.scene,true);
  complexion.bumpTexture=skinRelief(B,api.scene);
  
  const eyes=makeEyes(api);
  const smile=new B.MorphTarget("smile",.5,api.scene);
  const blend=new B.MorphTargetManager(api.scene);
  blend.useTextureToStoreTargets=false;
  const smilePoints=base.slice(),smileNormals=new Float32Array(base.length);
  function setSmile(){
    // Bind smile offsets to each newly shaped jaw. Babylon interpolates
    // positions and normals on the GPU while the lip colour follows the skin.
    for(let i=0;i<positions.length;i+=3){
      const x=base[i],y=base[i+1],u=Math.abs(x),front=clamp(base[i+2]/.18);
      const corner=g(u-.123,y+.165,.058,.055)*front;
      const cheek=g(u-.179,y+.076,.076,.052)*front;
      smilePoints[i]=positions[i]+Math.sign(x)*.009*corner;
      smilePoints[i+1]=positions[i+1]+.011*corner+.003*cheek;
      smilePoints[i+2]=positions[i+2]-.004*corner+.006*cheek;
    }
    B.VertexData.ComputeNormals(smilePoints,head.getIndices(),smileNormals);
    smile.setPositions(smilePoints);smile.setNormals(smileNormals);
    if(!blend.numTargets){blend.addTarget(smile);head.morphTargetManager=blend;}
  }
  const inner=material("ear-cavity","#8c402c",.02);
  const accent=material("ear-stud","#e6a84c",.6,100);
  const hoops=[];
  for(const s of [-1,1]){
    const ear=ball("ear",s*.336,-.041,-.028,.106,.172,.090,skin,skinHead,18);
    ear.rotation.z=-s*.27;
    const well=ball("concha",s*.357,-.035,.007,.043,.083,.016,inner,skinHead,14);
    well.rotation.z=-s*.24;
    sweep("ear-fold",[[.339,-.068,.019,.007],[.350,-.043,.026,.010],[.365,-.018,.020,.007],
      [.357,.002,.022,.006],[.341,.002,.021,.002]].map(([x,y,z,r])=>[s*x,y,z,r]),skin,skinHead,8);
    ball("ear-stud",s*.337,-.104,.017,.024,.026,.022,accent,skinHead,12);
    const hoop=api.add(B.MeshBuilder.CreateTorus("avatar-hoop",{
      diameter:.124,thickness:.012,tessellation:24
    },api.scene),accent,skinHead);
    hoop.rotation.x=Math.PI*.5;
    const pivot=new B.TransformNode("earring-pivot",api.scene);
    pivot.parent=skinHead;pivot.position.set(s*.341,-.104,.018);
    hoop.parent=pivot;hoop.position.y=-.062;
    hoops.push([s,pivot]);
  }
  const beardMaterial=material("groom-facial-hair","#503a32",.10,48);
  beardMaterial.backFaceCulling=false;
  const beardMesh=add(new B.Mesh("avatar-facial-hair-strands",scene),beardMaterial,skinHead);
  beardMesh.setEnabled(false);
  // The underlying pigment and strand geometry use the same mask, so
  // stubble, moustaches and longer beards have genuinely different profiles.
  function beardCoverage(style,x,y){
    const u=Math.abs(x),jaw=clamp((-.231+.17*(u/.326)**2+.034*g(u-.31,y,.07,.24)-y)/.031),
      chin=g(x,y+.250,.108,.090),moustache=clamp(1-Math.abs(y+.125+.030*(u/.135)**2)/.025)*clamp((.148-u)/.028),
      connector=g(u-.103,y+.186,.031,.070),circle=Math.max(moustache,clamp((.14-u)/.035)*chin,connector*.92),
      goatee=clamp((.117-u)/.039)*chin,
      boxed=jaw*clamp((-.155+.115*(u/.32)**2-y)/.033);
    if(style==="none"||!style)return 0;
    if(style==="moustache")return moustache;
    if(style==="handlebar moustache"){
      const w=clamp((.211-u)/.030),tip=-.122-.032*Math.sin(Math.PI*clamp(u/.205));
      return Math.max(moustache,w*clamp(1-Math.abs(y-tip)/.021));
    }
    if(style==="goatee")return Math.max(moustache,goatee);
    if(style==="circle beard")return circle;
    if(style==="van dyke")return Math.max(moustache,goatee*clamp((-.17-y)/.028));
    if(style==="short boxed beard")return Math.max(boxed,moustache,connector*.84);
    return Math.max(jaw,chin*.65,moustache);
  }
  let groomKey="";
  function groom(a,shapeKey){
    const style=a.beard||"none",key=style+"/"+shapeKey;
    beardMesh.setEnabled(style!=="none");
    beardMaterial.diffuseColor=B.Color3.FromHexString(a.hair).scale(.82);
    beardMaterial.emissiveColor=B.Color3.FromHexString(a.hair).scale(.07);
    if(groomKey===key)return;groomKey=key;
    if(style==="none")return;
    const pos=[],indices=[],colors=[],normals=[];
    let seed=43211;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const short=style==="stubble"||style==="heavy stubble",moustache=style.includes("moustache");
    const length=style==="stubble"?.0045:style==="heavy stubble"?.010:style==="full beard"?.027:style==="short boxed beard"?.012:style==="van dyke"?.022:moustache?.013:.018;
    const step=short?.0095:.0058;
    for(let yy=-.34;yy<-.045;yy+=step)for(let xx=-.317;xx<=.317;xx+=step){
      const x=xx+(rand()-.5)*step*.75,y=yy+(rand()-.5)*step*.75,mask=beardCoverage(style,x,y);
      if(mask<.18||rand()>mask*.90)continue;
      if(Math.abs(y-mouthLine(x))<.028&&Math.abs(x)<.135)continue;
      const z=depth(x,y);if(z<.034)continue;
      const l=length*(.54+.64*rand()),dx=(moustache?Math.sign(x)*.65:(rand()-.5)*.55)*l,dy=-l*(moustache?.36:.78),w=short?.00085:.00125+.00055*rand();
      const tipX=x+dx,tipY=y+dy,tipZ=depth(tipX,tipY),end=Math.max(tipZ||z-.004,z-l*.19)+l*.39+.001;
      const i=pos.length/3,shade=.68+.34*rand();
      pos.push(x-w,y,z+.0018,x+w,y,z+.0018,tipX-w*.48,tipY,end,tipX+w*.48,tipY,end,tipX,tipY-l*.16,end+.001);
      for(let j=0;j<5;j++)colors.push(shade,shade,shade,1);
      indices.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4);
    }
    if(!pos.length){beardMesh.setEnabled(false);return;}
    B.VertexData.ComputeNormals(pos,indices,normals);
    const vd=new B.VertexData();Object.assign(vd,{positions:pos,indices,normals,colors});vd.applyToMesh(beardMesh,true);
  }
  let last="",lastTone="",depth;
  // A second, topology-compatible sculpt. Keep the skull above the brows
  // and ear roots fixed so every hair and accessory still fits both heads.
  const alternate=base.slice();
  for(let i=0;i<base.length;i+=3){
    const x=base[i],y=base[i+1],z=base[i+2],u=Math.abs(x);
    const front=clamp(z/.17),jaw=g(u-.199,y+.23,.17,.134);
    const chin=g(x,y+.332,.22,.097),cheek=g(u-.197,y+.061,.129,.079);
    const muzzle=g(x,y+.171,.119,.061),lip=g(x,y+.19,.106,.023);
    const nose=g(x,y+.058,.068,.059),bridge=g(x,y-.023,.044,.093);
    const socket=g(u-.142,y-.047,.103,.066);
    alternate[i]=x*(1-.165*jaw-.105*chin+.053*cheek+.047*muzzle-.115*nose*front);
    alternate[i+1]=y+.033*chin+.010*jaw+.008*muzzle*front+.007*nose*front;
    alternate[i+2]=z+front*(.012*cheek-.008*socket-.012*chin+.009*muzzle+.008*lip
      -.009*bridge-.006*nose-.006*g(u-.176,y-.126,.11,.05));
  }
  function sculpt(a){
    const shape=a.gender==="female"?alternate:base;
    for(let i=0;i<base.length;i+=3){
      const x=shape[i],y=shape[i+1],z=shape[i+2],u=Math.abs(x);
      const jaw=g(u-.202,y+.231,.16,.107),cheek=g(u-.207,y+.078,.109,.091);
      const nose=g(x,y+.057,.077,.070)*clamp(z/.22);
      const width=a.face==="round"?.083*jaw+.052*cheek:a.face==="angular"?.049*jaw-.034*cheek:0;
      positions[i]=x*(1+width+(a.gender==="male"?.026*jaw:0)
        +(a.nose==="broad"?.29:a.nose==="button"?-.14:0)*nose);
      const forward=clamp(z/.18),chin=g(x,y+.305,.11,.075);
      positions[i+1]=y+nose*(a.nose==="button"?.013:0)-.003*g(u-.119,y+.159,.049,.055)*forward-.004*chin*forward;
      positions[i+2]=z+nose*(a.nose==="button"?-.014:a.nose==="broad"?.008:0)+
        forward*(.013*g(x,y-.013,.040,.096)+.004*g(x,y+.054,.048,.050)+.003*cheek-.003*g(u-.046,y+.087,.016,.009)-.007*g(x,y+.112,.020,.021)-.001*g(u-.172,y+.143,.095,.052));
    }
    B.VertexData.ComputeNormals(positions,head.getIndices(),normals);
    head.updateVerticesData(P,positions,true);head.updateVerticesData(N,normals);
    depth=frontSampler(head);setSmile();
  }
  // Pigment and occlusion follow the rest mesh, including changes in jaw width
  // and nose shape. The mouth is part of the sculpt, with no floating lip cards.
  function paint(a,tint){
    const dark=B.Color3.FromHexString(a.hair),beard=a.beard;
    const hairTone=["r","g","b"].map(k=>Math.min(2.1,.8*dark[k]/Math.max(.04,tint[k])));
    for(let i=0;i<base.length;i+=3){
      const x=base[i],y=base[i+1],z=base[i+2],u=Math.abs(x);
      const front=clamp(z/.18),mouth=y-mouthLine(x),t=clamp(u/.130);
      const taper=(1-t*t)**.68;
      const lipWidth=mouth>0?.018+.005*Math.sin(t*5)**2:.024;
      const lip=clamp((lipWidth*taper-Math.abs(mouth))/.006+.37)*clamp((.132-u)/.012)*front;
      const slit=g(0,mouth,1,.0027)*clamp((.133-u)/.012)*front;
      const pit=g(u-.042,y+.086,.012,.005)*front;
      const cheeks=g(u-.19,y+.038,.115,.072)*front;
      const socket=g(u-.151,y-.081,.106,.065)*front;
      const flush=cheeks+.88*g(x,y+.059,.062,.050)*front;
      const corners=g(u-.125,mouth,.013,.010)*front;
      const ao=1-.065*socket-.12*g(0,y-.32,1,.060)-.09*g(u-.32,y-.13,.054,.133)
        -.13*g(x,y+.224,.087,.023)*front-.025*g(x,y+.092,.063,.022)*front-.12*corners;
      const beardMask=beardCoverage(beard,x,y);
      const fuzz=beardMask*clamp((z+.06)/.085)*(1-lip)*
        (beard==="stubble"?.20:beard==="heavy stubble"?.43:beard==="full beard"?.86:beard==="short boxed beard"?.79:beard?.includes("moustache")?.85:.73)*
        (.92+.08*Math.sin(Math.sin(i*1245.64)*498));
      const tone=ao*(1-.44*slit-.09*pit)*(1+.09*g(x,y+.085,.080,.027)*front);
      const j=i/3*4;
      const pigment=lip*(mouth>0?1.07:.68)*(a.gender==="female"?1.25:.88);
      colours[j]=tone*(1+.034*flush-.063*pigment)*(1-fuzz)+hairTone[0]*fuzz;
      colours[j+1]=tone*(1-.029*flush-.060*socket-.205*pigment)*(1-fuzz)+hairTone[1]*fuzz;
      colours[j+2]=tone*(1-.022*flush-.053*socket-.166*pigment)*(1-fuzz)+hairTone[2]*fuzz;
      colours[j+3]=1;
    }
    head.updateVerticesData(C,colours);
  }
  function apply(a){
    const tint=B.Color3.FromHexString(a.skin);
    complexion.diffuseTexture=a.freckles==="light"?flecks:pores;
    complexion.diffuseColor=tint.scale(.80);complexion.emissiveColor=tint.scale(.19);
    complexion.specularColor.set(.023,.020,.018);complexion.specularPower=52;
    skin.diffuseColor=tint.scale(.86);skin.emissiveColor=tint.scale(.085);
    skin.specularColor.set(.030,.024,.020);
    inner.diffuseColor.set(tint.r*.75,tint.g*.63,tint.b*.58);
    hair.specularColor.set(.12,.095,.075);hair.specularPower=42;
    hair.diffuseColor.scaleInPlace(.91);
    const key=[a.face,a.gender,a.nose].join("/");
    if(last!==key){sculpt(a);last=key;}
    const tone=[a.beard,a.hair,a.skin,a.gender].join("/");
    if(lastTone!==tone){paint(a,tint);lastTone=tone;}
    eyes.apply(a,depth,key);groom(a,key);
  }
  function pose(time,walk,flight,breath){
    eyes.pose(time,walk,flight);
    skinHead.position.y=2.590+.006*breath;
    skinHead.rotation.z=.021*Math.sin(time*.91)*(1-walk);
    skinHead.rotation.y+=.029*Math.tanh(3*Math.sin(time*1.42-.46))*(1-walk);
    skinHead.rotation.x+=.002;
    for(const [s,pivot] of hoops){
      pivot.rotation.set(-.046+.087*Math.sin(3*time+s)+walk*.21+.17*flight,s*.87,
        s*.137-skinHead.rotation.z+.046*Math.sin(time*2.7));
    }
    smile.influence= .006+.10*(.5-.5*Math.cos(1.345*time))*(1-walk)+.085*walk+.10*flight;
  }
  return {apply,pose};
}

// Fine, deterministic skin grain with scattered freckles across the cheeks.
const skinPixels=new Map();
// Restrained pore and pigment variation on the original sculpt. Both
// textures have skin grain; freckles remain an independent optional detail.
function skinTexture(B,scene,freckles){
  const n=512,key=freckles?"freckles":"plain";
  if(!skinPixels.has(key)){
    const pixels=new Uint8Array(4*n*n);
    let seed=11467;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<n*n;i++){
      const x=i%n/n-.5,y=Math.floor(i/n)/n-.5;
      const pore=random()<.038?2+random()*11:0;
      const grain=252+(random()-.5)*5-pore;
      const islands=(Math.sin(x*97+y*59)*Math.sin(y*129-x*71))*.65;
      const spot=freckles&&random()<.026*g(Math.abs(x)-.148,y+.038,.142,.038)?7+random()*34:0;
      pixels.set([grain+islands-spot*.58,grain-islands*.4-spot,grain-islands*.8-spot*1.08,255],4*i);
    }
    skinPixels.set(key,pixels);
  }
  const t=B.RawTexture.CreateRGBATexture(skinPixels.get(key),n,n,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  t.name="guest-skin-"+key;t.wrapU=t.wrapV=B.Texture.CLAMP_ADDRESSMODE;return t;
}

// Very fine original pore normal texture, neutral to all skin shades.
// Lower contrast than the diffuse freckles; the pores remain present on
// clean skin, while the main sculpt supplies the facial shape.
let reliefPixels;
function skinRelief(B,scene){
  const n=128;
  if(!reliefPixels){
    const heights=new Float32Array(n*n),pixels=new Uint8Array(4*n*n);
    let seed=17721;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<heights.length;i++)heights[i]=(random()-.5)*.025-(random()<.075?random()*.035:0);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const dx=heights[y*n+(x+1)%n]-heights[y*n+(x+n-1)%n],dy=heights[((y+1)%n)*n+x]-heights[((y+n-1)%n)*n+x],len=Math.sqrt(1+dx*dx+dy*dy);
      pixels.set([128-127*dx/len,128-127*dy/len,128+127/len,255],4*(y*n+x));
    }reliefPixels=pixels;
  }
  const t=B.RawTexture.CreateRGBATexture(reliefPixels,n,n,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  t.name="guest-skin-pore-normal";t.gammaSpace=false;t.level=.27;t.uScale=3;t.vScale=3;return t;
}

// Snap fasteners, ribbed edges and an embroidered three-spire silhouette
// are fitted in garment space, so all widths follow the same animation.
export function varsityDetail({loft,ball,surface,cord,material,torsoRig,elbowPivots,frontAt,shirt,gold,coatEdge}){
  // An open varsity silhouette: fitted cream cotton beneath the jacket
  // with independent plackets, folded collar and separated waistband.
  const cotton=material("varsity-cotton","#ece1cd",.025,35);
  const lining=material("varsity-placket-shadow","#28303b",.018,30);
  const edgeAt=y=>.103+.040*Math.sin(Math.PI*Math.max(0,Math.min(1,(y-1.26)/1.00)))+.034*Math.max(0,(y-2.09)/.22);
  surface("varsity-undershirt",44,20,(u,v)=>{
    const x=(v*2-1)*edgeAt(1.235+1.072*u);
    const y=1.235+1.063*u-.018*u**8*(1-(v*2-1)**2);
    const hem=.235*Math.sqrt(Math.max(.08,1-(x/.368)**2));
    const z=frontAt(x,Math.max(y,1.29),.011)+.002*Math.sin(24*y+8*x);
    return [x,y,y<1.411?Math.max(z,hem+.010):z];
  },cotton,torsoRig,false,true);
  for(const side of [-1,1]){
    surface("varsity-open-edge",40,10,(u,v)=>{
      const y=1.238+1.038*u,x=side*(edgeAt(y)+.030*v);
      const z=frontAt(x,y,.020+.009*Math.sin(Math.PI*v)),hem=.235*Math.sqrt(Math.max(.08,1-(x/.368)**2));
      return [x,y,y<1.411?Math.max(z,hem+.014):z];
    },coatEdge,torsoRig,false,true);
    cord("varsity-placket-piping",Array.from({length:27},(_,i)=>{
      const y=1.238+1.038*i/26,x=side*edgeAt(y);
      return [x,y,Math.max(frontAt(x,y,.024),y<1.411?.235*Math.sqrt(1-(x/.368)**2)+.018:0)];
    }),.004,lining,torsoRig);
    // Slanted fold runs from the shoulder into the centre placket.
    surface("varsity-collar-fold",14,10,(u,v)=>{
      const y=2.14+.140*u,x=side*(edgeAt(y)+.029*Math.sin(Math.PI*u)*(1-v)+.022*v);
      return [x,y,frontAt(x,y,.024+.004*Math.sin(Math.PI*v))];
    },coatEdge,torsoRig,false,true);
    for(let i=0;i<5;i++){
      const y=1.42+i*.165,x=side*(edgeAt(y)+.018);
      ball("varsity-snap",x,y,frontAt(x,y,.028),.024,.024,.011,side>0?gold:lining,torsoRig,10);
    }
  }
  for(const h of [1.264,1.294]){
    surface("waist-trim",3,44,(u,v)=>{
      const a=.43+(2*Math.PI-.86)*v+Math.PI/2;
      const y=h+.009*u;
      return [.369*Math.cos(a),y,.235*Math.sin(a)];
    },shirt,torsoRig,false,false);
  }
  for(const [i,elbow] of elbowPivots.entries()){
    const side=i?1:-1;
    for(const y of [-.407,-.378]){
      loft("wrist-trim",[[y,.101,.098,side*.032,.015],[y+.012,.103,.1,side*.032,.015]],shirt,elbow,null,20,2);
    }
  }
  for(let i=-1;i<=1;i++){
    const h=i===0?.106:.065;
    surface("crest-spire",12,8,(u,v)=>{
      const x=-.173+i*.032+.034*(v-.5)*(1-.98*Math.max(0,(u-.49)/.51));
      const y=1.963+h*u;
      return [x,y,frontAt(x,y,.006)];
    },gold,torsoRig,false,true);
  }
}

export function fitWaist(mesh,p){
  const B=BABYLON,normal=[];
  for(let i=0;i<p.length;i+=3){
    const high=clamp((p[i+1]+.19)/.17);
    p[i]*=1-.16*high;
    p[i+2]*=1-.24*high;
  }
  B.VertexData.ComputeNormals(p,mesh.getIndices(),normal);
  mesh.setVerticesData(B.VertexBuffer.PositionKind,p);
  mesh.setVerticesData(B.VertexBuffer.NormalKind,normal);
}
