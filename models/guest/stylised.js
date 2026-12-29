import {loadExplorer} from "../../avatar.js?v=seats1";
export {fittingRoom,lightRoom,contactShadow} from "./fitting.js";
export {backCrest} from "./tailoring.js";
import {tailor} from "./tailoring.js";
export {curls,puff} from "./hair.js?v=guest2";
import {makeEyes} from "./eyes.js?v=guest2";

export const model=await loadExplorer(new URL("./stylised.glb",import.meta.url));
for(const name of ["head","torso","arm","sleeve","leg"]){
  if(!model[name]?.positions.length || !model[name].indices.length)throw Error("Missing avatar geometry: "+name);
}

const clamp=x=>Math.max(0,Math.min(1,x));
const g=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));
const mouthLine=x=>{
  const t=Math.min(1,Math.abs(x)/.129);
  return -.18+.024*t*t+.002*Math.sin(5*t)**2-.009*x/.129*t;
};

// Additional fields have defaults for saves created before this model shipped.
export const options={
  build:["average","slim","athletic","muscular"],
  eyeShape:["almond","soft","lifted"],eyeSize:["medium","small","large"],
  brows:["natural","bold","arched","fine"],nose:["classic","button","broad"],
  earrings:["none","studs","hoops"],freckles:["light","none"]
};
export const labels={build:"Build",eyeShape:"Eye shape",eyeSize:"Eye size",brows:"Eyebrows",nose:"Nose",earrings:"Earrings",freckles:"Freckles"};
export const defaults={build:"athletic",skin:"#f1c7a5",hair:"#241b18",hairStyle:"curly",eyes:"brown",earrings:"none"};

// Body variants use the same bind space. Scale clothing together with its
// wearer, keeping wrists, shoes and headwear attached to their original joints.
export function fitBody(p,a){
  const female=a.gender==="female";
  const [chest,limb,hips]=({slim:[.89,.90,.92],athletic:[1.04,1.045,.97],muscular:[1.135,1.14,1.045]})[a.build]||[1,1,1];
  tailor(p,female);
  const width=Math.max(hips*.994,chest*(female?.949:1));
  p.torsoRig.scaling.set(width,1,.97+(chest-1)*.64);
  p.hips.scaling.set(hips*(female?1.036:.971),1,female?1.046:.97);
  p.hips.position.y=.019;
  p.neck.scaling.set((female?.715:.800)/width,female?1.048:1.026,female?.733:.814);
  p.neck.position.y=-.028;
  // A smaller adult head-to-body ratio while preserving the joint-local
  // attachment spaces shared by hats, hair, eyes and glasses.
  p.head.scaling.set((female?.678:.694)*(a.face==="round"?1.04:a.face==="angular"?.97:1),female?.635:.639,.659);
  p.armPivots.forEach((arm,i)=>{
    arm.position.set((i?1:-1)*(female?.344:.386)*width,2.123,0);
    arm.scaling.set(limb*(female?.854:1),1,limb*(female?.898:1));
  });
  p.legPivots.forEach((leg,i)=>{
    leg.position.x=(i?1:-1)*.151*hips*(female?1.025:1);
    leg.scaling.x=hips*(female?1.04:1);
    p.ankles[i].scaling.x=(female?.931:1)/leg.scaling.x;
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
  p.root.metadata={stylised:true};
  const outdoors=p.root.getScene().imageProcessingConfiguration.toneMappingEnabled;
  p.fill.intensity=outdoors?.82:.29;
  if(outdoors){
    // The park uses ACES while the fitting room is display-referred.
    // Keep enough bounced light on the darker fabrics in the shade.
    p.fill.groundColor.set(.44,.40,.42);
    p.fill.direction.set(-.25,.47,1);
    const {coat,coatEdge,pants,pantsEdge,hair,skin,complexion}=p.materials;
    for(const m of [coat,coatEdge,pants,pantsEdge,hair,skin,complexion]){
      const c=m.diffuseColor;
      const gain=.06+.76*Math.max(0,1-Math.max(c.r,c.g,c.b));
      m.emissiveColor.set(Math.min(.198,c.r*gain),Math.min(.19,c.g*gain),Math.min(.18,c.b*gain));
    }
    p.fill.renderPriority=1;
  }
}

export function createFace(api){
  const {B,skinHead,skin,hair,complexion,material,ball,head,frontSampler,sweep}=api;
  const {PositionKind:P,NormalKind:N,ColorKind:C}=B.VertexBuffer;
  const base=head.getVerticesData(P).slice(),positions=base.slice(),normals=new Float32Array(base.length);
  const colours=new Float32Array(base.length/3*4);
  head.markVerticesDataAsUpdatable(P,true);head.markVerticesDataAsUpdatable(N,true);
  head.setVerticesData(C,colours,true);head.metadata={model:"stylised"};
  head.setVerticesData(B.VertexBuffer.UVKind,Array.from({length:base.length/3},(_,i)=>
    [.5+base[3*i],base[3*i+2]>.105?.5+base[3*i+1]:.018]).flat());
  const pores=skinTexture(B,api.scene,false),flecks=skinTexture(B,api.scene,true);
  hair.diffuseTexture=hairTexture(B,api.scene);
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
    const ear=ball("ear",s*.349,-.040,-.026,.131,.192,.099,skin,skinHead,18);
    ear.rotation.z=-s*.27;
    const well=ball("concha",s*.373,-.034,.011,.059,.102,.024,inner,skinHead,14);
    well.rotation.z=-s*.24;
    sweep("ear-fold",[[.35,-.07,.022,.009],[.364,-.043,.028,.014],[.383,-.014,.024,.009],
      [.373,.005,.026,.007],[.355,.002,.025,.002]].map(([x,y,z,r])=>[s*x,y,z,r]),skin,skinHead,8);
    ball("ear-stud",s*.349,-.111,.019,.029,.031,.026,accent,skinHead,12);
    const hoop=api.add(B.MeshBuilder.CreateTorus("avatar-hoop",{
      diameter:.124,thickness:.012,tessellation:24
    },api.scene),accent,skinHead);
    hoop.rotation.x=Math.PI*.5;
    const pivot=new B.TransformNode("earring-pivot",api.scene);
    pivot.parent=skinHead;pivot.position.set(s*.352,-.114,.021);
    hoop.parent=pivot;hoop.position.y=-.062;
    hoops.push([s,pivot]);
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
    alternate[i]=x*(1-.113*jaw-.081*chin+.053*cheek+.047*muzzle-.115*nose*front);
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
      positions[i]=x*(1+width+(a.gender==="male"?.045*jaw:0)
        +(a.nose==="broad"?.29:a.nose==="button"?-.14:0)*nose);
      positions[i+1]=y+nose*(a.nose==="button"?.013:0);
      positions[i+2]=z+nose*(a.nose==="button"?-.014:a.nose==="broad"?.008:0);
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
      const lipWidth=mouth>0?.026+.005*Math.sin(t*5)**2:.031;
      const lip=clamp((lipWidth*taper-Math.abs(mouth))/.006+.37)*clamp((.132-u)/.012)*front;
      const slit=g(0,mouth,1,.0027)*clamp((.133-u)/.012)*front;
      const pit=g(u-.042,y+.086,.014,.006)*front;
      const cheeks=g(u-.19,y+.038,.115,.072)*front;
      const socket=g(u-.151,y-.081,.106,.065)*front;
      const flush=cheeks+.88*g(x,y+.059,.062,.050)*front;
      const corners=g(u-.125,mouth,.013,.010)*front;
      const ao=1-.115*socket-.20*g(0,y-.289,1,.065)-.09*g(u-.32,y-.13,.054,.133)
        -.13*g(x,y+.224,.087,.023)*front-.08*g(x,y+.092,.063,.022)*front-.18*corners;
      let fuzz=0;
      if(beard&&beard!=="none"){
        const jaw=clamp((-.229+.17*(u/.326)**2+.036*g(u-.31,y,.07,.24)-y)/.045);
        const moustache=clamp(1-Math.abs(y+.126+.045*(u/.13)**2)/.024)*clamp((.137-u)/.024);
        const chin=g(x,y+.224,.05,.019);
        const mask=beard==="moustache"?moustache:beard==="goatee"?
          Math.max(moustache,clamp((.13-u)/.043)*(jaw+chin)):Math.max(jaw+chin,moustache);
        fuzz=clamp(mask)*clamp((z+.06)/.085)*(1-lip)*(beard==="stubble"?.34:.91)*(.99+.01*Math.sin(Math.sin(i*1245.64)*498));
      }
      const tone=ao*(1-.64*slit-.76*pit)*(1+.17*g(x,y+.085,.080,.027)*front);
      const j=i/3*4;
      const pigment=lip*(mouth>0?1:.78)*(a.gender==="female"?1.36:1);
      colours[j]=tone*(1+.069*flush-.096*pigment)*(1-fuzz)+hairTone[0]*fuzz;
      colours[j+1]=tone*(1-.069*flush-.086*socket-.250*pigment)*(1-fuzz)+hairTone[1]*fuzz;
      colours[j+2]=tone*(1-.046*flush-.075*socket-.177*pigment)*(1-fuzz)+hairTone[2]*fuzz;
      colours[j+3]=1;
    }
    head.updateVerticesData(C,colours);
  }
  function apply(a){
    const tint=B.Color3.FromHexString(a.skin);
    complexion.diffuseTexture=a.freckles==="light"?flecks:pores;
    complexion.diffuseColor=tint.scale(.828);complexion.emissiveColor=tint.scale(.19);
    complexion.specularColor.set(.029,.022,.019);complexion.specularPower=45;
    skin.diffuseColor=tint.scale(.842);skin.emissiveColor=tint.scale(.152);
    skin.specularColor.set(.041,.029,.022);
    inner.diffuseColor.set(tint.r*.83,tint.g*.59,tint.b*.54);
    hair.specularColor.set(.150,.132,.115);hair.specularPower=56;
    hair.diffuseColor.scaleInPlace(.91);
    const key=[a.face,a.gender,a.nose].join("/");
    if(last!==key){sculpt(a);last=key;}
    const tone=[a.beard,a.hair,a.skin,a.gender].join("/");
    if(lastTone!==tone){paint(a,tint);lastTone=tone;}
    eyes.apply(a,depth,key);
  }
  function pose(time,walk,flight,breath){
    eyes.pose(time,walk,flight);
    skinHead.position.y=2.605+.006*breath;
    skinHead.rotation.z=.021*Math.sin(time*.91)*(1-walk);
    skinHead.rotation.y+=.029*Math.tanh(3*Math.sin(time*1.42-.46))*(1-walk);
    skinHead.rotation.x+=.002;
    for(const [s,pivot] of hoops){
      pivot.rotation.set(-.046+.087*Math.sin(3*time+s)+walk*.21+.17*flight,s*.87,
        s*.137-skinHead.rotation.z+.046*Math.sin(time*2.7));
    }
    smile.influence=.025+.38*(.5-.5*Math.cos(1.345*time))*(1-walk)+.11*walk+.12*flight;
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

// Fine directional hair fibres within each transported ribbon UV. No
// extra hair cards, alpha sorting or high-resolution external assets.
let fibrePixels;
function hairTexture(B,scene){
  const n=256;
  if(!fibrePixels){
    fibrePixels=new Uint8Array(4*n*n);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=i/n,v=j/n,w=u+.004*Math.sin(v*Math.PI*2)+.002*Math.sin(v*9.42+u*17);
      const line=Math.cos(2*Math.PI*47*w),fine=Math.cos(2*Math.PI*81*w+v*2);
      const level=228+12*line+7*fine+4*Math.sin(u*29+v*10);
      fibrePixels.set([level,level,level,255],4*(j*n+i));
    }
  }
  const t=B.RawTexture.CreateRGBATexture(fibrePixels,n,n,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  t.name="guest-directional-hair";return t;
}

// Snap fasteners, ribbed edges and an embroidered three-spire silhouette
// are fitted in garment space, so all widths follow the same animation.
export function varsityDetail({loft,ball,surface,torsoRig,elbowPivots,frontAt,shirt,gold,coatEdge}){
  loft("collar-lining",[[2.304,.155,.135,0,0],[2.33,.149,.129,0,0],[2.338,.098,.082,0,0]],
    coatEdge,torsoRig,null,32,8);
  for(const h of [1.254,1.291]){
    loft("waist-trim",[[h,.369,.235,0,0],[h+.012,.369,.235,0,0]],shirt,torsoRig,null,30,2);
  }
  for(const [i,elbow] of elbowPivots.entries()){
    const side=i?1:-1;
    for(const y of [-.407,-.378]){
      loft("wrist-trim",[[y,.101,.098,side*.032,.015],[y+.012,.103,.1,side*.032,.015]],shirt,elbow,null,20,2);
    }
  }
  for(let i=0;i<6;i++){
    const y=1.395+i*.155;
    ball("varsity-snap",0,y,frontAt(0,y,.013),.03,.03,.015,gold,torsoRig,8);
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
