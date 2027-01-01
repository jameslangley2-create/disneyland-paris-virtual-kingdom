import {loadExplorer} from "../../avatar.js?v=premium-avatar-0053";
export {fittingRoom,lightRoom,contactShadow} from "./fitting.js?v=premium-avatar-0053";
export {backCrest} from "./tailoring.js";
import {tailor} from "./tailoring.js";
export {curls,puff,hairChoices,groomedStyles} from "./hair.js?v=portrait7";
import {makeEyes} from "./eyes.js?v=premium-avatar-0053";
import {facePreset,normalizeFacePreset} from "./face-presets.js?v=premium-avatar-0053";
import {headTopology,sculptPresetPositions,sculptMouthLine} from "./sculpted-head.js?v=premium-avatar-0053";
import {prepareBakedPortraits} from "./portrait-baked.js?v=premium-avatar-0053";
import {portraitSkinColor,skinSurface} from "./portrait-materials.js?v=premium-avatar-0053";
export {portraitSkinColor} from "./portrait-materials.js?v=premium-avatar-0053";

const compactPortrait=!!globalThis.window?.matchMedia?.("(pointer:coarse)")?.matches;
export const [model]=await Promise.all([loadExplorer(new URL("./stylised.glb?v=premium-avatar-0053",import.meta.url)),prepareBakedPortraits({compact:compactPortrait})]);
for(const name of ["head","torso","arm","sleeve","leg"]){
  if(!model[name]?.positions.length || !model[name].indices.length)throw Error("Missing avatar geometry: "+name);
}

const clamp=x=>Math.max(0,Math.min(1,x));
const g=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));
// Close-cropped temple and nape pigment on the actual sculpted scalp. A
// smooth transition into the longer baked crown avoids a hard cap edge or
// extra clipping meshes. The original skin and selected hair RGB remain.
export function taperFadeCoverage(x,y,z){
  const a=Math.abs(Math.atan2(x,z)),side=clamp((a-.78)/.48),gate=side*side*(3-2*side);
  const front=Math.max(0,Math.cos(a)),rear=Math.max(0,-Math.cos(a));
  const lower=-.104-.125*rear+.055*front,upper=.049-.095*rear+.224*front**.75;
  const t=clamp((y-lower)/Math.max(.052,upper-lower)),f=t*t*(3-2*t);
  return Math.min(.94,gate*f*.94);
}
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
export const beardChoices=["heavy stubble","short boxed beard","circle beard","van dyke","handlebar moustache"];
export const labels={build:"Build",eyeShape:"Eye shape",eyeSize:"Eye size",brows:"Eyebrows",nose:"Nose",earrings:"Earrings",freckles:"Freckles"};
export const defaults={build:"athletic",skin:"#f1c7a5",hair:"#503a32",hairStyle:"taper fade",eyes:"brown",earrings:"none"};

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
  if(m.shirt){m.shirt.diffuseColor=C.FromHexString(a.outfitStyle==='varsity'?'#eee8dd':'#f3e7d6');m.shirt.specularColor.set(.016,.016,.015);m.shirt.specularPower=25;}
  // Denim pigment follows the real knee/ankle compression and outer seam,
  // and is explicitly cleared when shorts/skirt expose the skin mesh.
  if(!p.denimTones)p.denimTones=new Map();
  for(const mesh of p.meshes)if(mesh.name==='avatar-thigh'){
    if(!p.denimTones.has(mesh)){const v=mesh.getVerticesData(B.VertexBuffer.PositionKind),tone=new Float32Array(v.length/3*4),plain=new Float32Array(v.length/3*4).fill(1);for(let i=0;i<v.length;i+=3){const x=v[i],y=v[i+1],z=v[i+2],front=clamp(z/.145),side=clamp(Math.abs(x)/.16);const fold=.021*Math.sin(33*y+4*x)*Math.exp(-(((y+.56)/.085)**2));const shade=1-.047*g(x,y+.57,.17,.075)*(.45+.55*front)-.035*g(x,y+.97,.17,.055)-.034*side**8*Math.exp(-((z/.075)**2))+fold;tone.set([shade,shade*.998,shade*.995,1],i/3*4);}p.denimTones.set(mesh,{tone,plain,painted:null});}
    const paint=p.denimTones.get(mesh),wants=mesh.material===m.pants;if(paint.painted!==wants){mesh.setVerticesData(B.VertexBuffer.ColorKind,wants?paint.tone:paint.plain);paint.painted=wants;}
  }
  // Subtle sewn seam/occlusion pigment on the existing authored cloth
  // geometry. It follows the jacket and sleeves without additional meshes,
  // materials, or expensive fragment effects.
  if(!p.fabricTones){
    p.fabricTones=true;
    for(const mesh of p.meshes){
      const body=mesh.name==="avatar-tailored-jacket",sleeve=mesh.name==="avatar-upper-arm";
      const hand=/^avatar-(palm|thenar|thumb|finger|knuckle|nail)$/.test(mesh.name);
      if(!body&&!sleeve&&!hand)continue;
      const v=mesh.getVerticesData(B.VertexBuffer.PositionKind),colours=new Float32Array(v.length/3*4);
      for(let i=0;i<v.length;i+=3){
        const x=v[i],y=v[i+1],z=v[i+2],u=Math.abs(x);
        // Art-directed broad cloth compression & gathered seams; use
        // skin pigment only on welded hand pieces. No extra draw calls.
        const fold=body?.018*Math.sin(y*43+x*15)*g(x,y-1.46,.32,.17):.021*Math.sin(49*y+13*z)*g(x,y+.53,.19,.19);
        const shade=hand?1-.035*g(z,y+.10,.055,.040)-.018*g(x,y+.01,.042,.022)+.012*g(x,y+.069,.045,.042)
          :body?1-.079*g(u-.39,y-1.94,.12,.23)-.055*g(u-.28,y-1.38,.12,.13)-.037*g(u-.23,y-2.23,.17,.11)-.024*g(u-.30,y-1.72,.068,.125)+fold
          :1-.059*g(x,y+.39,.19,.18)-.034*g(x,y+.79,.17,.11)-.017*g(z,y+.55,.105,.064)+fold;
        const j=i/3*4;colours[j]=shade;colours[j+1]=shade*(hand?.984:.997);colours[j+2]=shade*(hand?.979:.992);colours[j+3]=1;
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
  const width=Math.max(hips*.994,chest*(female?.949:1))*(real?.951:1);
  p.torsoRig.scaling.set(width,1,(.97+(chest-1)*.64)*(real?.965:1));
  p.hips.scaling.set(hips*(female?1.036:.971)*(real?.948:1),1,(female?1.046:.97)*(real?.976:1));
  p.hips.position.y=.019;
  p.neck.scaling.set((female?(real?.712:.693):(real?.778:.767))/width,female?1.048:1.026,female?(real?.706:.706):(real?.771:.790));
  p.neck.position.y=-.028;
  p.head.scaling.set(female?(real?.641:.652):(real?.652:.667),
    female?(real?.633:.626):(real?.641:.630),real?.626:.642);
  // Slightly more mature cartoon head-to-body proportion; all existing
  // hats, eyes, hair and earrings remain in the same common head rig.
  p.head.scaling.scaleInPlace(real?.965:.955);
  p.armPivots.forEach((arm,i)=>{
    arm.position.set((i?1:-1)*(female?(real?.337:.344):(real?.372:.386))*width,2.123,0);
    arm.scaling.set(limb*(female?.854:1)*(real?.902:1),1,limb*(female?.898:1)*(real?.930:1));
  });
  p.legPivots.forEach((leg,i)=>{
    leg.position.x=(i?1:-1)*(real?.145:.151)*hips*(female?1.025:1);
    leg.scaling.x=hips*(female?1.04:1)*(real?.937:1);
    p.ankles[i].scaling.x=(female?.931:1)*(real?.933:1)/leg.scaling.x;
  });
  for(const mesh of p.meshes){
    if(mesh.name==="avatar-headband"){mesh.scaling.set(.937,.94,1);mesh.position.y=a.hairStyle==="curly"?.042:0;}
    if(mesh.name==="avatar-ear-stud")mesh.setEnabled(a.earrings==="studs");
    if(mesh.name==="avatar-hoop")mesh.setEnabled(a.earrings==="hoops");
    if(mesh.name==="avatar-skirt")mesh.scaling.x=hips*(female?1.07:1);
    if(mesh.name==="avatar-round-ear")mesh.position.y=a.hairStyle==="curly"?.515:a.hairStyle==="high curls"?.492:.459;
    if(mesh.name==="avatar-bow-knot"||mesh.name==="avatar-bow-wing"){
      mesh.position.z=a.hairStyle==="curly"?.327:.206;
      mesh.position.y=a.hairStyle==="curly"?.565:.51;
    }
  }
  p.root.metadata={stylised:true,detailPass:real?5:4};
  finishPlayerClothing(p,a);
  const outdoors=p.root.getScene().imageProcessingConfiguration.toneMappingEnabled;
  const nailTone=skinSurface(BABYLON,BABYLON.Color3.FromHexString(a.skin),outdoors,true);
  p.materials.nails.diffuseColor=nailTone.diffuse.scale(1.055);p.materials.nails.emissiveColor=nailTone.emissive;
  const deepTone=clamp((.65-Math.max(nailTone.diffuse.r,nailTone.diffuse.g,nailTone.diffuse.b))/.48);
  p.fill.intensity=outdoors?(real?.525+.085*deepTone:.82):(real?.34+.055*deepTone:.31);
  if(!outdoors)p.fill.direction.set(.13,.25,.95);
  if(outdoors){
    p.fill.groundColor.set(.48,.46,.45);
    p.fill.direction.set(-.24,.38,.89);
    const {coat,coatEdge,pants,pantsEdge,hair,skin,complexion,nails}=p.materials;
    const swatch=BABYLON.Color3.FromHexString(a.skin),skinTone=skinSurface(BABYLON,swatch,true,true);
    nails.diffuseColor=skinTone.diffuse.scale(1.035);nails.emissiveColor=skinTone.emissive;
    for(const m of [coat,coatEdge,pants,pantsEdge,hair]){
      const c=m.diffuseColor;
      const cap=real?.112:.175;
      const gain=real?(.035+(m===hair?.31:.255)*Math.max(0,1-Math.max(c.r,c.g,c.b)))
        :.065+.66*Math.max(0,1-Math.max(c.r,c.g,c.b));
      m.emissiveColor.set(Math.min(cap,c.r*gain),Math.min(cap,c.g*gain),Math.min(cap,c.b*gain));
    }
    p.fill.renderPriority=1;
  }
}

export function createFace(api){
  const {B,skinHead,skin,hair,complexion,material,ball,head,frontSampler,sweep,add,scene}=api;
  const {PositionKind:P,NormalKind:N,ColorKind:C}=B.VertexBuffer;
  const topology=headTopology({face:"oval",gender:"male",nose:"classic"}),base=topology.positions.slice(),positions=base.slice(),normals=new Float32Array(base.length);
  // Winding is clockwise in Babylon's left-handed coordinates. The
  // authored topology is replacement geometry in the existing head rig.
  const ix=topology.indices;
  B.VertexData.ComputeNormals(positions,ix,normals);
  const vd=new B.VertexData();
  Object.assign(vd,{positions,indices:ix,normals,uvs:topology.uvs,colors:new Float32Array(base.length/3*4).fill(1)});
  vd.applyToMesh(head,true);
  // ComputeNormals accepts LH winding; invert forward-facing triangles if
  // necessary based on the centre of the forehead rather than assumption.
  let front=0;
  for(let i=0;i<positions.length;i+=3)if(Math.abs(positions[i])<.02&&positions[i+1]>.19&&positions[i+1]<.24&&positions[i+2]>.2)front+=normals[i+2];
  if(front<0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t;}B.VertexData.ComputeNormals(positions,ix,normals);head.setIndices(ix);head.updateVerticesData(N,normals);}
  const colours=new Float32Array(base.length/3*4);
  head.markVerticesDataAsUpdatable(P,true);head.markVerticesDataAsUpdatable(N,true);
  head.setVerticesData(C,colours,true);head.metadata={model:"stylised",authoredFacePresets:true};
  const compact=api.simple||!!globalThis.window?.matchMedia?.("(pointer:coarse)")?.matches;
  const pores=skinTexture(B,api.scene,false,compact),flecks=skinTexture(B,api.scene,true,compact);
  complexion.bumpTexture=skinRelief(B,api.scene);
  
  const eyes=makeEyes(api);
  // Tiny nostril shapes follow the exact sculpted alae. They are
  // flush with the continuous underlying mesh, not protruding balls.
  const nostrilMat=material("nostril-pigment","#774c38",.006,24);
  const nostrils=new B.Mesh("avatar-nostril-pigment",scene);add(nostrils,nostrilMat,skinHead);
  function fitNostrils(a,depth){
    const p=facePreset(a.face),pos=[],uvs=[],indices=[],normals=[],nw=p.noseWidth*(a.nose==="broad"?1.15:a.nose==="button"?.90:1),cy=-.055+p.noseLength+(a.nose==="button"?.009:0)-.037;
    for(const s of [-1,1]){
      const base=pos.length/3,cx=s*nw*.72;
      pos.push(cx,cy,depth(cx,cy)+.0015);uvs.push(.5,.5);
      for(let i=0;i<=16;i++){const t=i*Math.PI*2/16,x=cx+Math.cos(t)*.0082,y=cy+Math.sin(t)*.0025+s*Math.cos(t)*.0012;
        pos.push(x,y,depth(x,y)+.0014);uvs.push(.5+Math.cos(t)*.5,.5+Math.sin(t)*.5);if(i)indices.push(base,base+i+1,base+i);}
    }
    B.VertexData.ComputeNormals(pos,indices,normals);
    const v=new B.VertexData();Object.assign(v,{positions:pos,indices,uvs,normals});v.applyToMesh(nostrils,true);
  }
  const smile=new B.MorphTarget("smile",.5,api.scene);
  const blend=new B.MorphTargetManager(api.scene);
  blend.useTextureToStoreTargets=false;
  // Avatar/peer disposal must release the scene-owned smile buffers too.
  head.onDisposeObservable.addOnce(()=>blend.dispose());
  const smilePoints=base.slice(),smileNormals=new Float32Array(base.length);
  let fittedPreset=facePreset("oval");
  function softenFacialNormals(p,n){
    const recipe=fittedPreset;
    for(let i=0;i<p.length;i+=3){
      const x=p[i],y=p[i+1],z=p[i+2];if(z<.12)continue;
      const front=clamp((z-.12)/.125);
      const nose=g(x,y+.077-recipe.noseLength,.088,.058);
      const eye=g(Math.abs(x)-recipe.eyeCentre,y-recipe.eyeY,.095,.069);
      const lips=g(x,y-recipe.mouthY,.135,.051);
      // Edited shading normals are a traditional stylised character
      // technique: smooth nasal/ocular bounce, preserving real silhouette
      // and headwear/eyelid geometry rather than flattening the mesh.
      const w=front*(.16*nose+.115*eye+.12*lips);
      const X=n[i]*(1-w)+x*.58*w,Y=n[i+1]*(1-w)+.07*w,Z=n[i+2]*(1-w)+.98*w,L=Math.hypot(X,Y,Z)||1;
      n[i]=X/L;n[i+1]=Y/L;n[i+2]=Z/L;
    }
  }
  function setSmile(){
    // Bind smile offsets to each newly shaped jaw. Babylon interpolates
    // positions and normals on the GPU while the lip colour follows the skin.
    for(let i=0;i<positions.length;i+=3){
      const x=positions[i],y=positions[i+1],u=Math.abs(x),front=clamp(positions[i+2]/.18);
      const corner=g(u-.132,y+.173,.058,.055)*front;
      const cheek=g(u-.179,y+.070,.08,.054)*front;
      smilePoints[i]=positions[i]+Math.sign(x)*.006*corner;
      smilePoints[i+1]=positions[i+1]+.009*corner+.0028*cheek;
      smilePoints[i+2]=positions[i+2]-.004*corner+.006*cheek;
    }
    B.VertexData.ComputeNormals(smilePoints,head.getIndices(),smileNormals);softenFacialNormals(smilePoints,smileNormals);
    smile.setPositions(smilePoints);smile.setNormals(smileNormals);
    if(!blend.numTargets){blend.addTarget(smile);head.morphTargetManager=blend;}
  }
  const inner=material("ear-cavity","#8c402c",.02);
  const accent=material("ear-stud","#e6a84c",.6,100);
  const hoops=[];
  for(const s of [-1,1]){
    const ear=ball("ear",s*.334,-.041,-.028,.091,.155,.084,skin,skinHead,18);
    ear.rotation.z=-s*.27;
    const well=ball("concha",s*.352,-.035,.006,.036,.075,.014,inner,skinHead,14);
    well.rotation.z=-s*.24;
    // Original tapered helix/antihelix cartilage follows the ear shell
    // instead of a featureless sphere; the old stud/hoop anchors stay put.
    sweep("ear-fold",[[.336,-.089,.015,.005],[.356,-.071,.021,.008],[.368,-.045,.019,.009],[.371,-.018,.018,.008],
      [.360,.007,.023,.007],[.346,.015,.021,.005],[.338,.003,.019,.002]].map(([x,y,z,r])=>[s*x,y,z,r]),skin,skinHead,8);
    ball("ear-tragus",s*.334,-.040,.018,.018,.028,.016,skin,skinHead,8);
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
  // Each preset is an independent authored lower skull, nose, cheek
  // and lip geometry with fixed ear/hat bind anchors.
  function sculpt(a){
    fittedPreset=facePreset(a.face);const shaped=sculptPresetPositions(a);
    for(let i=0;i<positions.length;i++)positions[i]=shaped[i];
    B.VertexData.ComputeNormals(positions,head.getIndices(),normals);softenFacialNormals(positions,normals);
    head.updateVerticesData(P,positions,true);head.updateVerticesData(N,normals);
    depth=frontSampler(head);fitNostrils(a,depth);setSmile();
  }
  // Pigment and occlusion follow the rest mesh, including changes in jaw width
  // and nose shape. The mouth is part of the sculpt, with no floating lip cards.
  function paint(a,tint){
    const dark=B.Color3.FromHexString(a.hair),beard=a.beard,preset=facePreset(a.face);
    const hairTone=["r","g","b"].map(k=>Math.min(2.1,.8*dark[k]/Math.max(.04,tint[k])));
    for(let i=0;i<base.length;i+=3){
      const x=positions[i],y=positions[i+1],z=positions[i+2],u=Math.abs(x);
      const front=clamp(z/.18),mouth=y-sculptMouthLine(preset,x),t=clamp(u/preset.mouthWidth);
      const taper=(1-t*t)**.68;
      const lipWidth=mouth>0?(.015+.003*Math.sin(t*5)**2)*preset.upperLip:.020*preset.lowerLip;
      const lip=clamp((lipWidth*taper-Math.abs(mouth))/.006+.37)*clamp((preset.mouthWidth-u)/.012)*front;
      const slit=g(0,mouth,1,.0036)*clamp((preset.mouthWidth+.001-u)/.012)*front;
      const pit=g(u-preset.noseWidth*.73,y+.092-preset.noseLength,.011,.0045)*front;
      const cheeks=g(u-.193,y+.040+preset.cheekLift*.35,.116,.067)*front;
      const socket=g(u-preset.eyeCentre,y-preset.eyeY-.026,.097,.047)*front;
      const blush=cheeks*.82+.45*g(x,y+.052-preset.noseLength,.055,.037)*front;
      const coolUnderEye=.45*g(u-preset.eyeCentre,y-preset.eyeY+.044,.082,.035)*front;
      const corners=g(u-preset.mouthWidth,mouth,.012,.011)*front;
      const forehead=g(x,y-.215,.268,.108)*front,temple=g(u-.284,y-.14,.074,.127);
      const ao=1-.036*socket-.017*forehead-.025*temple-.032*g(u-.32,y-.13,.054,.133)
        -.029*g(x,y+.224,.087,.023)*front-.021*g(x,y+.092,.063,.022)*front-.045*corners;
      const beardMask=beardCoverage(beard,x,y);
      const fuzz=beardMask*clamp((z+.06)/.085)*(1-lip)*
        (beard==="stubble"?.20:beard==="heavy stubble"?.43:beard==="full beard"?.86:beard==="short boxed beard"?.79:beard?.includes("moustache")?.85:.73)*
        (.92+.08*Math.sin(Math.sin(i*1245.64)*498));
      const tipLight=(.005+.006*clamp((.68-Math.max(tint.r,tint.g,tint.b))/.44))*g(x,y+.053-preset.noseLength,.054,.042)*front;
      const tone=(ao+tipLight)*(1-(.31-.044*clamp((.68-Math.max(tint.r,tint.g,tint.b))/.44))*slit-.105*pit)*(1+.012*g(x,y+.055,.070,.040)*front);
      const j=i/3*4;
      const pigment=lip*(mouth>0?1:.80)*(a.gender==="female"?1.12:.88);
      colours[j]=tone*(1+.018*blush-.004*pigment-.009*coolUnderEye)*(1-fuzz)+hairTone[0]*fuzz;
      colours[j+1]=tone*(1-.021*blush-.018*socket-.123*pigment-.013*coolUnderEye)*(1-fuzz)+hairTone[1]*fuzz;
      colours[j+2]=tone*(1-.004*blush+.014*coolUnderEye-.013*socket-.097*pigment)*(1-fuzz)+hairTone[2]*fuzz;
      // Blend a neutral very-short stubble layer with the chosen hair
      // pigment only on the temple/back, never the forehead or eyes.
      // Vertex colour lives on the same rigged skin, including hats and
      // all face presets, and is removed when a different hairstyle is set.
      if(a.hairStyle==="taper fade"){
        const fade=taperFadeCoverage(x,y,z)*(.97+.03*Math.sin(i*79.13));
        for(let c=0;c<3;c++)colours[j+c]=colours[j+c]*(1-fade)+hairTone[c]*fade;
      }
      colours[j+3]=1;
    }
    head.updateVerticesData(C,colours);
  }
  function apply(a){
    const tint=B.Color3.FromHexString(a.skin);
    complexion.diffuseTexture=a.freckles==="light"?flecks:pores;
    const outdoors=scene.imageProcessingConfiguration.toneMappingEnabled,faceTone=skinSurface(B,tint,outdoors),neckTone=skinSurface(B,tint,outdoors,true);
    complexion.diffuseColor=faceTone.diffuse;complexion.emissiveColor=faceTone.emissive;
    complexion.specularColor.set(.008,.007,.006);complexion.specularPower=44;
    skin.diffuseColor=neckTone.diffuse;skin.emissiveColor=neckTone.emissive;
    skin.specularColor.set(.010,.009,.008);
    inner.diffuseColor.set(neckTone.diffuse.r*.86,neckTone.diffuse.g*.79,neckTone.diffuse.b*.75);inner.emissiveColor=neckTone.emissive.scale(.72);
    nostrilMat.diffuseColor=faceTone.diffuse.multiply(new B.Color3(.74,.66,.63));nostrilMat.emissiveColor=faceTone.emissive.scale(.28);nostrilMat.backFaceCulling=false;
    hair.specularColor.set(.255,.225,.192);hair.specularPower=46;
    const hairLow=clamp((.50-Math.max(hair.diffuseColor.r,hair.diffuseColor.g,hair.diffuseColor.b))/.36);
    hair.diffuseColor.scaleInPlace(.94+.065*hairLow);hair.emissiveColor=hair.diffuseColor.scale(.115+.035*hairLow);
    const key=[a.face,a.gender,a.nose].join("/");
    if(last!==key){sculpt(a);last=key;}
    const tone=[a.beard,a.hair,a.skin,a.hairStyle,a.gender,key].join("/");
    if(lastTone!==tone){paint(a,tint);lastTone=tone;}
    eyes.apply(a,depth,key);groom(a,key);
  }
  function pose(time,walk,flight,breath){
    eyes.pose(time,walk,flight);
    skinHead.position.y=2.596+.006*breath;
    skinHead.rotation.z=.021*Math.sin(time*.91)*(1-walk);
    skinHead.rotation.y+=.029*Math.tanh(3*Math.sin(time*1.42-.46))*(1-walk);
    skinHead.rotation.x+=.002;
    for(const [s,pivot] of hoops){
      pivot.rotation.set(-.046+.087*Math.sin(3*time+s)+walk*.21+.17*flight,s*.87,
        s*.137-skinHead.rotation.z+.046*Math.sin(time*2.7));
    }
    smile.influence= .012+.18*(.5-.5*Math.cos(1.345*time))*(1-walk)+.085*walk+.10*flight;
  }
  return {apply,pose};
}

// Fine, deterministic skin grain with scattered freckles across the cheeks.
const skinPixels=new Map();
// Restrained pore and pigment variation on the original sculpt. Both
// textures have skin grain; freckles remain an independent optional detail.
export function skinPigmentPixels(freckles,compact=false){
  const n=compact?256:512,key=(freckles?"freckles":"plain")+"-"+n;
  if(!skinPixels.has(key)){
    const pixels=new Uint8Array(4*n*n);
    let seed=11467;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<n*n;i++){
      const x=i%n/n-.5,y=Math.floor(i/n)/n-.5;
      const pore=random()<.035?2+random()*8:0;
      const grain=253+(random()-.5)*2.2-pore*.43;
      const islands=(Math.sin(x*61+y*38)*Math.sin(y*85-x*47))*.75;
      const cheekColour=2.7*g(Math.abs(x)-.187,y+.042,.105,.075),softPatch=1.5*Math.sin(x*23+y*17)*Math.cos(y*15-x*21);
      const spot=freckles&&random()<(compact?.018:.012)*g(Math.abs(x)-.148,y+.038,.142,.038)?6+random()*24:0;
      // Uint8Array wraps, it does not saturate: a bright 256 channel
      // used to become zero, causing visible cyan speckles on the face.
      const sat=v=>Math.round(Math.max(0,Math.min(255,v)));
      pixels.set([sat(grain+islands+cheekColour*.21+softPatch-spot*.58),sat(grain-islands*.4-cheekColour-softPatch*.25-spot),sat(grain-islands*.8-cheekColour*.28-softPatch*.33-spot*1.08),255],4*i);
    }
    skinPixels.set(key,pixels);
  }
  return skinPixels.get(key);
}
function skinTexture(B,scene,freckles,compact=false){
  const n=compact?256:512,pixels=skinPigmentPixels(freckles,compact);
  const t=B.RawTexture.CreateRGBATexture(pixels,n,n,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  t.name="guest-skin-"+(freckles?"freckles":"plain");t.wrapU=t.wrapV=B.Texture.CLAMP_ADDRESSMODE;return t;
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
  t.name="guest-skin-pore-normal";t.gammaSpace=false;t.level=.13;t.uScale=3;t.vScale=3;return t;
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
