import {VINTAGE_TEE_STYLE,buildVintageTeePrint} from "./models/guest/vintage-mickey-tee.js?v=1";
import {FANTASY_TOPS,FANTASY_BOTTOMS,isFantasyHat,isFantasyHardHat} from "./models/sir-mickeys/catalogue.js?v=outfit-knight-0049";
import {createFantasyCollection} from "./models/guest/fantasyland-collection.js?v=outfit-knight-0049";
import {PORTRAIT_HAIR_STYLES,CHAMPION_HAIR_STYLES,buildPortraitHair,attachHairMotion} from "./models/guest/portrait-hair.js?v=premium-avatar-0053";
import {MOTORS_TOPS,MOTORS_BOTTOMS,isMotorsHat,createMainStreetCollection} from "./models/guest/main-street-collection.js?v=1";
import {SORCERER_FLEECE_STYLE,buildSorcererFleece} from "./models/guest/sorcerer-fleece.js?v=1";
import {PIRATE_TREASURE_HAT_STYLE,buildPirateTreasureHat} from "./models/guest/pirate-treasure-hat.js?v=1";
import {FIREWORKS_CHAMPION_HAT_STYLE,buildFireworksChampionHat} from "./models/guest/fireworks-champion-hat.js?v=1";
// Original Blender meshes, exported in joint-local coordinates by models/explorer.py.
// Read only the tightly packed position/index streams used by this asset. Keep
// the procedural rig available for slow connections and older cached builds.
export async function loadExplorer(asset,timeoutMs=3000){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeoutMs);
  try{
    const response=await fetch(asset ?? new URL("./models/explorer.glb?v=3",import.meta.url),{signal:controller.signal});
    if(!response.ok)throw Error(response.status);
    const bytes=await response.arrayBuffer(),view=new DataView(bytes);
    if(view.getUint32(0,true)!==0x46546c67)throw Error("Missing GLB header");
    const length=view.getUint32(12,true),base=28+length;
    const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)));
    function stream(index,Type,width){
      const a=doc.accessors[index],b=doc.bufferViews[a.bufferView];
      if(b.byteStride||a.componentType!==(width===3?5126:5123))throw Error("Unexpected mesh format");
      return new Type(bytes,base+(b.byteOffset||0)+(a.byteOffset||0),a.count*width);
    }
    const parts={};
    for(const mesh of doc.meshes){
      const p=mesh.primitives[0];
      parts[mesh.name]={positions:stream(p.attributes.POSITION,Float32Array,3),indices:stream(p.indices,Uint16Array,1)};
    }
    return parts;
  }catch(error){
    if(asset)throw error;
    console.warn("Using local explorer fallback",error);return {};
  }
  finally{clearTimeout(timer);}
}
// Normal play only needs the guest GLB. Load the earlier sculpt on demand
// for the compatibility view. The procedural shapes also work without it.
let model={};
export async function prepareClassic(){model=await loadExplorer();}
const complexionMaps=new Map();
export function createExplorer(scene, player, appearance, simple = false, studio = null, options = {}) {
  const shapes=studio?.model ?? model;
  const B = BABYLON, V = B.Vector3, color = c => B.Color3.FromHexString(c);
  const root = new B.TransformNode("avatar-root", scene);
  root.parent = player;
  const createdMaterials = [];
  const groups = {classic:[], long:[], bun:[], spiky:[], curly:[]};
  const outfits = {adventurer:[], royal:[], classic:[]};
  const m = (name, hex, shine=.09, power=42) => {
    const material = new B.StandardMaterial("explorer-" + name, scene);
    material.diffuseColor = color(hex);
    material.specularColor = new B.Color3(shine,shine,shine);
    material.specularPower = power;
    createdMaterials.push(material);
    return material;
  };
  const skin=m("skin",appearance.skin,.12,64), inner=m("ear", "#b77c66",.035),
    hair=m("hair",appearance.hair,.055,78),
    coat=m("coat",appearance.outfit,.045), coatEdge=m("coat-edge",appearance.outfit,.065),
    pants=m("trousers",appearance.trousers,.035), pantsEdge=m("trouser-seam",appearance.trousers,.03),
    boot=m("boot-leather","#513c31",.14,48), sole=m("boot-sole","#27262a",.045),
    leather=m("leather","#79543d",.10), gold=m("brass","#d6ae69",.32,95),
    shirt=m("linen","#f3e7d6",.035), eye=m("eye-ivory","#d9d6d0",.06,70),
    iris=m("eye-iris","#477982",.24,92), pupil=m("eye-pupil","#161718",.12),
    brow=m("brow",appearance.hair,.022), mouth=m("mouth","#90594f",.025),
    lip=m("lip","#c88c77",.045), capeMat=m("cape","#833b4a",.05);
  const meshes=[], limbBones=[];
  const footwearParts={trainers:[],"high tops":[],boots:[]};
  const canvasWhite=m("trainer-canvas","#d9dad6",.035),rubber=m("rubber-toecap","#d1cec4",.055),
    trainerPanel=m("trainer-panel","#aeb6b9",.055),highCanvas=m("high-top-canvas","#a82d3b",.035),
    bootPanel=m("boot-panel","#47352d",.09),eyeletMat=m("shoe-eyelet","#514d45",.18,64),
    laceMat=m("lace-cotton","#e7e0cc",.025),bootLace=m("boot-lace-color","#c3a17e",.035);
  const add=(mesh, material,parent=root)=>{
    mesh.material=material; mesh.parent=parent; mesh.isPickable=false;
    meshes.push(mesh); return mesh;
  };
  const ball=(name,x,y,z,sx,sy,sz,material,parent=root,segments=24)=>{
    const maxSegments=studio?(Math.max(sx,sy,sz)<.06?5:14):24;
    const a=add(B.MeshBuilder.CreateSphere("avatar-"+name,{diameter:1,segments:simple?12:Math.min(segments,maxSegments)},scene),material,parent);
    a.position.set(x,y,z); a.scaling.set(sx,sy,sz); return a;
  };
  const node=(name,parent,x,y,z)=>{
    const n=new B.TransformNode("avatar-"+name,scene);n.parent=parent;n.position.set(x,y,z);return n;
  };
  const box=(name,x,y,z,w,h,d,material,parent=root)=>{
    const a=add(B.MeshBuilder.CreateBox("avatar-"+name,{width:w,height:h,depth:d},scene),material,parent);
    a.position.set(x,y,z);return a;
  };
  function bindLimb(mesh, joint, y) {
    const skeleton=new B.Skeleton(mesh.name+"-rig",mesh.name+"-rig",scene);
    const base=new B.Bone("base",skeleton,null,B.Matrix.Identity());
    const bend=new B.Bone("bend",skeleton,base,B.Matrix.Translation(joint.position.x,y,joint.position.z));
    // Keep the upper edge of the trousers tucked in as the thigh swings.
    const waist=studio&&joint.name==="avatar-knee-pivot"?
      new B.Bone("waist",skeleton,base,B.Matrix.Identity()):null;
    const positions=mesh.getVerticesData(B.VertexBuffer.PositionKind),indices=[],weights=[];
    if(waist)studio.fitWaist(mesh,positions);
    for(let i=0;i<positions.length;i+=3){
      const t=clamp((y+.10-positions[i+1])/.20,0,1),w=t*t*(3-2*t);
      const hip=waist?clamp((positions[i+1]+.27)/.22,0,1):0;
      const anchor=hip*hip*(3-2*hip);
      indices.push(0,1,waist?2:0,0);weights.push(1-w-anchor,w,anchor,0);
    }
    mesh.setVerticesData(B.VertexBuffer.MatricesIndicesKind,indices);
    mesh.setVerticesData(B.VertexBuffer.MatricesWeightsKind,weights);
    mesh.numBoneInfluencers=waist?3:2;mesh.skeleton=skeleton;
    limbBones.push({bend,joint,waist});return mesh;
  }
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  // Shape-controlled, smooth profile interpolation; each ring describes a cross-section.
  function sample(profile,t){
    let i=0;while(i<profile.length-2&&t>profile[i+1][0])i++;
    const a=profile[i],b=profile[i+1],p=profile[Math.max(0,i-1)],n=profile[Math.min(profile.length-1,i+2)];
    const h=b[0]-a[0],u=clamp((t-a[0])/h,0,1),u2=u*u,u3=u2*u;
    return a.slice(1).map((v,j)=>{
      j++;const d0=(b[j]-p[j])/(b[0]-p[0]||h)*h,d1=(n[j]-a[j])/(n[0]-a[0]||h)*h;
      return (2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*d0+(-2*u3+3*u2)*b[j]+(u3-u2)*d1;
    });
  }
  // Vertex normals remain continuous around the seam and each sculpted ring.
  function surface(name, rows, cols, point, material,parent=root, wrap=true, flip=false){
    const positions=[],indices=[],normals=[],uvs=[];
    const width=wrap?cols:cols+1;
    for(let j=0;j<=rows;j++)for(let i=0;i<width;i++){
      const p=point(j/rows,i/cols);positions.push(...p);uvs.push(i/cols,j/rows);
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=j*width+i,b=j*width+(wrap?(i+1)%cols:i+1),c=a+width,d=b+width;
      if(flip)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
    }
    B.VertexData.ComputeNormals(positions,indices,normals);
    const vd=new B.VertexData();vd.positions=positions;vd.indices=indices;vd.normals=normals;vd.uvs=uvs;
    const mesh=new B.Mesh("avatar-"+name,scene);vd.applyToMesh(mesh);
    return add(mesh,material,parent);
  }
  // Lofts are drawn bottom to top with anatomically continuous cross-sections.
  function loft(name,profile,material,parent=root,detail=null,cols=48,rows=42){
    const key=({"head":"head","tailored-jacket":"torso","upper-arm":"sleeve","bare-arm":"arm","thigh":"leg"})[name];
    if((!simple||studio)&&shapes[key]){
      const vd=new B.VertexData(),source=shapes[key];
      const mirror=profile?.[0]?.[3]<0;
      vd.positions=source.positions.slice();vd.indices=source.indices.slice();
      vd.uvs=[];vd.normals=[];
      for(let i=0;i<vd.positions.length;i+=3){
        if(mirror)vd.positions[i]*=-1;
        const x=vd.positions[i],y=vd.positions[i+1],z=vd.positions[i+2];
        vd.uvs.push(.5+Math.atan2(x,z)/(Math.PI*2),y);
      }
      // Babylon uses clockwise front faces. Mirroring already reverses winding.
      if(!mirror)for(let i=0;i<vd.indices.length;i+=3){
        const t=vd.indices[i];vd.indices[i]=vd.indices[i+1];vd.indices[i+1]=t;
      }
      B.VertexData.ComputeNormals(vd.positions,vd.indices,vd.normals);
      const mesh=new B.Mesh("avatar-"+name,scene);
      vd.applyToMesh(mesh);mesh.metadata={model:key};
      return add(mesh,material,parent);
    }
    if(studio&&name!=="shoe-sole"){
      rows=Math.min(rows,Math.max(6,profile.length*2));cols=Math.min(cols,30);
    }
    return surface(name,simple?18:rows,simple?20:cols,(u,v)=>{
      const y=mix(profile[0][0],profile.at(-1)[0],u),[rx,rz,cx=0,cz=0]=sample(profile,y),a=v*Math.PI*2;
      const x=Math.max(.001,rx)*Math.cos(a),z=Math.max(.001,rz)*Math.sin(a);
      return detail?detail(x+cx,y,z+cz,a,rx,rz):[x+cx,y,z+cz];
    },material,parent);
  }
  // A smoothly tapered strand or piping follows an explicitly sculpted 3D centreline.
  function sweep(name,knots,material,parent=root,radial=12,squash=1){
    const samples=knots.map((k,i)=>[i/(knots.length-1),...k]);
    const rings=studio?Math.max(10,knots.length*3):Math.max(16,knots.length*7);
    return surface(name,simple?12:rings,simple||studio?8:radial,(u,v)=>{
      const [x,y,z,r]=sample(samples,u),a=sample(samples,clamp(u-.003,0,1)),b=sample(samples,clamp(u+.003,0,1));
      const tangent=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      const reference=studio&&Math.abs(tangent.z)<.85?new V(0,0,1):
        Math.abs(tangent.y)>.94?new V(1,0,0):new V(0,1,0);
      const axis=V.Cross(reference,tangent).normalize(),other=V.Cross(tangent,axis).normalize();
      const angle=v*Math.PI*2, rr=Math.max(.001,r);
      return [x+rr*(axis.x*Math.cos(angle)+other.x*Math.sin(angle)*squash),y+rr*(axis.y*Math.cos(angle)+other.y*Math.sin(angle)*squash),z+rr*(axis.z*Math.cos(angle)+other.z*Math.sin(angle)*squash)];
    },material,parent, true, true);
  }
  const cord=(name,points,r,material,parent=root)=>sweep(name,points.map(p=>[...p,r]),material,parent,8);
  // Dye-neutral wool, denim twill and ribbing. Texture and height stay
  // low resolution and mipmapped; staff on the simple rig use diffuse only.
  function cloth(kind){
    const n=128,rgba=new Uint8Array(n*n*4),height=new Float32Array(n*n),normal=new Uint8Array(n*n*4);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=y*n+x,hash=((Math.imul(x+1,73856093)^Math.imul(y+1,19349663))>>>0);
      const grain=(hash%251)/250-.5,u=x/n,v=y/n;
      const warp=Math.sin(x*Math.PI/2),weft=Math.sin(y*Math.PI/2);
      const thread=kind==="denim"?Math.sin((x+y)*Math.PI/2)*.72+.28*warp:
        kind==="rib"?Math.cos(x*Math.PI/3)*.79+.21*weft:(warp*weft*.50+.23*Math.sin((x-y)*Math.PI/2)+.17*Math.sin(x*1.31+y*.82));
      const fleck=1.8*Math.sin(2*Math.PI*(u*3+v*2))*Math.sin(2*Math.PI*(v*4-u));
      const level=Math.max(0,Math.min(255,242+thread*(kind==="rib"?7:5)+grain*5.5+fleck+(kind==="denim"?2:0)));
      rgba.set([level,level,level,255],4*i);height[i]=thread*.021+grain*.005;
    }
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const dx=height[y*n+(x+1)%n]-height[y*n+(x+n-1)%n],dy=height[((y+1)%n)*n+x]-height[((y+n-1)%n)*n+x],len=Math.sqrt(1+dx*dx+dy*dy);
      normal.set([128-127*dx/len,128-127*dy/len,128+127/len,255],4*(y*n+x));
    }
    const diffuse=B.RawTexture.CreateRGBATexture(rgba,n,n,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
    diffuse.name="guest-"+kind+"-weave";diffuse.uScale=kind==="rib"?3:2;diffuse.vScale=kind==="rib"?1.6:2.4;diffuse.anisotropicFilteringLevel=4;
    let bump=null;
    if(studio&&!simple){bump=B.RawTexture.CreateRGBATexture(normal,n,n,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);bump.name="guest-"+kind+"-micro-normal";bump.gammaSpace=false;bump.level=.15;bump.uScale=diffuse.uScale;bump.vScale=diffuse.vScale;}
    return {diffuse,bump};
  }
  const wool=cloth("wool"),denim=cloth("denim"),rib=cloth("rib"),weave=wool.diffuse;
  function textile(mat,finish,shine=.022){
    mat.diffuseTexture=finish.diffuse;mat.bumpTexture=finish.bump;
    mat.specularColor.set(shine,shine,shine);mat.specularPower=27;
  }
  for(const material of [coat,shirt,capeMat,canvasWhite,highCanvas,trainerPanel])textile(material,wool);
  for(const material of [coatEdge,pantsEdge])textile(material,rib,.025);
  textile(pants,denim);
  const legScale=simple?1:1.105;
  const legs=node("lower-body",root,0,0,0);
  legs.scaling.set(1,legScale,1);
  const spine=node("spine",root,0,1.29*legScale,0);
  const upper=node("upper-body",spine,0,-1.29,0);
  const wrists=[],grips=[],ankles=[],soleRings=[];
  const nails=m("nails",appearance.skin,.16,66);
  const torsoRig=node("torso-rig",upper,0,0,0);
  // Keep the head and headwear attached to torso posing without inheriting
  // body-build width/depth scaling (which would distort the face/hats).
  const headFollow=node("head-torso-follow",upper,0,0,0);
  const skinHead=node("head-rig",headFollow,0,2.62,0);
  const armPivots=[],legPivots=[],elbowPivots=[],kneePivots=[];
  // Stylised human silhouette: taller limbs, natural waist, rounded jaw and softly sculpted face.
  const jacketProfile=[
    [1.24,.04,.06,0,-.012],[1.28,.305,.195,0,-.012],[1.39,.33,.205,0,-.012],[1.55,.302,.198,0,-.005],
    [1.77,.33,.225,0,0],[1.96,.407,.249,0,0],[2.13,.423,.213,0,0],[2.24,.318,.18,0,0],[2.30,.161,.145,0,0],[2.32,.01,.01,0,0]
  ];
  const torso=loft("tailored-jacket",jacketProfile,coat,torsoRig,(x,y,z,a)=>{
    const waist=Math.exp(-(((y-1.475)/.13)**2));
    const fold=.0025*Math.cos(a*7+y*14)+.009*waist*Math.sin(47*y+3*Math.cos(a));
    return [x+fold*Math.cos(a),y,z+fold*Math.sin(a)];
  });
  const garmentZ=frontSampler(torso);
  function frontAt(x,y,offset=.012){
    const [rx,rz,,cz]=sample(jacketProfile,clamp(y,1.29,2.30));
    const exact=garmentZ(x,y);
    return (exact>0?exact:cz+rz*Math.sqrt(Math.max(.03,1-(x/rx)**2)))+offset;
  }
  const hips=loft("trouser-hips",studio?
    [[1.15,.061,.024,0,0],[1.171,.195,.101,0,0],[1.208,.28,.148,0,0],[1.25,.321,.173,0,0],[1.35,.313,.166,0,0],[1.405,.2,.121,0,0]]:
    [[1.095,.015,.015,0,0],[1.145,.236,.126,0,0],[1.21,.300,.163,0,0],[1.29,.327,.181,0,0],[1.39,.312,.19,0,0],[1.46,.025,.025,0,0]],pants,legs);
  const neck=loft("neck",studio?[
    [2.19,.145,.12,0,.003],[2.26,.181,.145,0,.003],[2.30,.151,.127,0,-.003],
    [2.365,.124,.118,0,-.009],[2.42,.129,.118,0,-.008],[2.46,.142,.123,0,-.004],
    [2.50,.120,.110,0,.001],[2.555,.071,.068,0,.001]
  ]:[[2.19,.125,.108,0,.006],[2.27,.15,.124,0,.006],[2.43,.131,.12,0,.006],[2.50,.105,.099,0,.006],[2.555,.062,.061,0,.006]],skin,torsoRig,
    studio?(x,y,z,a)=>{
    const front=Math.max(0,Math.sin(a)),u=Math.abs(x),stern=.0048*Math.exp(-(((u-.073)/.031)**2+((y-2.367)/.075)**2))*front;
    const throat=.0028*Math.exp(-((x/.045)**2+((y-2.393)/.052)**2))*front;
    return[x,y,z+stern+throat-.0022*Math.cos(a*2)*Math.exp(-(((y-2.36)/.075)**2))];
  }:null,32,20);
  function frontSampler(mesh,sign=1){
    const triangles=mesh.getIndices(),positions=mesh.getVerticesData(B.VertexBuffer.PositionKind);
    const faceCell=.04,faceBuckets=new Map();
    const cellKey=(x,y)=>x+":"+y;
    for(let i=0;i<triangles.length;i+=3){
      const a=3*triangles[i],b=3*triangles[i+1],c=3*triangles[i+2],p=positions;
      if(Math.max(sign*p[a+2],sign*p[b+2],sign*p[c+2])<=0)continue;
      const x0=Math.floor(Math.min(p[a],p[b],p[c])/faceCell),x1=Math.floor(Math.max(p[a],p[b],p[c])/faceCell);
      const y0=Math.floor(Math.min(p[a+1],p[b+1],p[c+1])/faceCell),y1=Math.floor(Math.max(p[a+1],p[b+1],p[c+1])/faceCell);
      for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
        const k=cellKey(x,y);if(!faceBuckets.has(k))faceBuckets.set(k,[]);
        faceBuckets.get(k).push(a,b,c);
      }
    }
    return function(x,y){
      let front=0;
      const ids=faceBuckets.get(cellKey(Math.floor(x/faceCell),Math.floor(y/faceCell)))||[];
      for(let i=0;i<ids.length;i+=3){
        const a=ids[i],b=ids[i+1],c=ids[i+2],p=positions;
        const u=p[b]-p[a],v=p[c]-p[a],r=p[b+1]-p[a+1],s=p[c+1]-p[a+1];
        const det=u*s-v*r;
        if(Math.abs(det)<1e-10)continue;
        const l=((x-p[a])*s-(y-p[a+1])*v)/det,h=((y-p[a+1])*u-(x-p[a])*r)/det;
        if(l>=-.0001&&h>=-.0001&&l+h<=1.0001)front=Math.max(front,sign*(p[a+2]*(1-l-h)+p[b+2]*l+p[c+2]*h));
      }
      return front;
    };
  }

  const complexion=m("complexion",appearance.skin,.044,39);
  const lids=[];
  const face=studio?studio.createFace({
    B,scene,skinHead,material:m,add,ball,sweep,skin,hair,simple,
    complexion,frontSampler,head:add(new B.Mesh("avatar-head",scene),complexion,skinHead)
  }):originalFace();
  function originalFace(){
    const headProfile=[
      [-.355,.012,.016,0,.035],[-.325,.131,.12,0,.051],[-.268,.226,.214,0,.037],[-.182,.301,.274,0,.017],
      [-.08,.35,.32,0,0],[.035,.371,.335,0,-.006],[.155,.353,.34,0,-.012],[.27,.321,.302,0,-.018],
      [.355,.236,.224,0,-.023],[.405,.128,.135,0,-.026],[.425,.006,.012,0,-.026]];
    const gauss=(a,b,w,h)=>Math.exp(-((a/w)**2+(b/h)**2));
    const head=loft("head",headProfile,skin,skinHead,(x,y,z)=>{
      if(z>0){
        const front=Math.pow(clamp(z/.27,0,1),2);
        const nose=.061*gauss(x,y+.019,.072,.098)+.031*gauss(x,y-.08,.045,.105);
        const cheek=.026*gauss(Math.abs(x)-.205,y+.065,.095,.088);
        const socket=-.015*gauss(Math.abs(x)-.159,y-.106,.099,.065);
        const muzzle=.015*gauss(x,y+.176,.14,.065);
        z+=front*(nose+cheek+socket+muzzle);
      } return [x,y,z];
    },64,60);
    const facePositions=head.getVerticesData(B.VertexBuffer.PositionKind);
    // A single neutral complexion map works across all skin tones. Project
    // in local coordinates so landmarks follow the face shape during edits.
    const faceUV=[];
    for(let i=0;i<facePositions.length;i+=3){
      const x=facePositions[i],y=facePositions[i+1],z=facePositions[i+2];
      faceUV.push(.5+x,z>0?.5+y:.035);
    }
    head.setVerticesData(B.VertexBuffer.UVKind,faceUV);
    const size=simple?128:384;
    if(!complexionMaps.has(size)){
      const texels=new Uint8Array(size*size*4);
      let seed=7721;
      const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let j=0;j<size;j++)for(let i=0;i<size;i++){
        const x=i/size-.5,y=j/size-.5,u=Math.abs(x);
        const cheeks=gauss(u-.208,y+.021,.102,.081);
        const flush=cheeks+.76*gauss(x,y+.025,.068,.05);
        const shadow=.15*gauss(u-.142,y-.126,.094,.061)+.078*gauss(x,y+.207,.097,.029)+.114*gauss(u,y-.326,.35,.062);
        const freckles=(noise()<.016*cheeks?12:0);
        const l=247-150*shadow+(noise()-.5)*6-freckles;
        texels.set([Math.min(255,l+4*flush),l-12*flush,l-10*flush,255],4*(j*size+i));
      }
      complexionMaps.set(size,texels);
    }
    const texels=complexionMaps.get(size);
    complexion.diffuseTexture=B.RawTexture.CreateRGBATexture(texels,size,size,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
    head.material=complexion;
    head.markVerticesDataAsUpdatable(B.VertexBuffer.PositionKind,true);
    head.markVerticesDataAsUpdatable(B.VertexBuffer.NormalKind,true);
    function shapeFace(face,feminine){
      const vertices=facePositions.slice(),normals=[];
      for(let i=0;i<vertices.length;i+=3){
        const y=vertices[i+1];
        const jaw=gauss(0,y+.244,1,.084),cheek=gauss(0,y+.098,1,.105);
        vertices[i]*=1+(feminine?-.076:.033)*jaw+(face==="angular"?.046*jaw-.022*cheek:face==="round"?.051*jaw+.047*cheek:0);
      }
      B.VertexData.ComputeNormals(vertices,head.getIndices(),normals);
      head.updateVerticesData(B.VertexBuffer.PositionKind,vertices);
      head.updateVerticesData(B.VertexBuffer.NormalKind,normals);
    }
    // Sample the front triangles once at build time to seat the eyelids and
    // lips on either the Blender sculpt or the offline head.
    const triangles=head.getIndices();
    const faceZ=frontSampler(head);
    // Derive the beard from the current jaw, retaining the original head's
    // topology. Vertex coverage feathers the edges into the cheeks.
    const beardMat=m("facial-hair",appearance.hair,.035);
    beardMat.backFaceCulling=true;
    const beardMesh=add(new B.Mesh("avatar-facial-hair",scene),beardMat,skinHead);
    beardMesh.hasVertexAlpha=true;
    function groom(style){
      const visible=["stubble","goatee","full beard"].includes(style);
      beardMesh.setEnabled(visible);
      if(!visible)return;
      const short=style==="stubble",goatee=style==="goatee";
      const vd=new B.VertexData(),positions=head.getVerticesData(B.VertexBuffer.PositionKind);
      vd.positions=positions.slice();vd.normals=head.getVerticesData(B.VertexBuffer.NormalKind).slice();
      vd.indices=[];vd.colors=[];
      for(let i=0;i<positions.length;i+=3){
        const x=Math.abs(positions[i]),y=positions[i+1],z=positions[i+2];
        const boundary=-.2+.12*Math.pow(x/.313,2)+.064*gauss(x-.34,y+.055,.052,.15);
        const cheek=clamp((boundary-y)/.049,0,1);
        const patch=gauss(x,y+.201,.049,.026);
        const edge=clamp((z+.024)/.073,0,1)*(goatee?clamp((.147-x)/.051,0,1):1);
        const coverage=Math.min(1,cheek+.71*patch)*edge;
        const grain=.5+.5*Math.sin(i*43.715);
        const depth=.001+coverage*(short?.002:.012+.008*grain+.021*gauss(x,y+.332,.16,.075));
        for(let c=0;c<3;c++)vd.positions[i+c]+=depth*vd.normals[i+c];
        const tone=.64+.46*grain;
        vd.colors.push(tone,tone,tone,coverage*(short?.29+.34*grain:1));
      }
      for(let i=0;i<triangles.length;i+=3){
        const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
        if(vd.colors[4*a+3]+vd.colors[4*b+3]+vd.colors[4*c+3]>0)vd.indices.push(a,b,c);
      }
      vd.applyToMesh(beardMesh);
    }
    for(const side of [-1,1]){
      const ear=ball("ear",side*.342,-.035,-.029,.124,.192,.113,skin,skinHead,24);ear.rotation.z=-side*.12;
      const earInside=ball("ear-inner",side*.377,-.033,-.008,.045,.099,.029,inner,skinHead,18);earInside.rotation.z=-side*.12;
      // Seat a shallow curved eye opening in the orbital sculpt, rather than
      // floating a white panel and several spherical discs over the face.
      const eyeX=side*.141,eyeY=.095,half=.071;
      const lid=node("blink",skinHead,eyeX,eyeY,0);
      lids.push(lid);
      const eyeStart=meshes.length;
      const arc=Array.from({length:25},(_,i)=>{
        const t=i/12-1,x=eyeX+t*half,curve=Math.max(0,1-t*t);
        const y=eyeY+.004*side*t;
        const top=y+.030*curve**.62,bottom=y-.022*curve**.62;
        return [x,top,bottom,faceZ(x,top)+.0040,faceZ(x,bottom)+.0040,faceZ(x,y)+.003+.024*curve];
      });
      function eyeSurface(t,u){
        const j=clamp((t+1)*12,0,24),a=arc[Math.min(23,Math.floor(j))],b=arc[Math.min(24,Math.floor(j)+1)],f=j-Math.min(23,Math.floor(j));
        const p=a.map((v,k)=>mix(v,b[k],f)),[x,top,bottom,zt,zb,zc]=p;
        const y=mix(bottom,top,u),z=faceZ(x,y)+.0040+.020*Math.max(0,1-t*t)*Math.sin(Math.PI*u);
        return [x,y,z];
      }
      const white=surface("eye-white",12,24,(u,v)=>eyeSurface(2*v-1,u),eye,skinHead,false,true);
      white.material.backFaceCulling=false;
      const scleraColors=[];
      for(let j=0;j<=12;j++)for(let i=0;i<=24;i++){
        const u=j/12,t=i/12-1;
        const upper=.19*Math.pow(u,3),lower=.065*Math.pow(1-u,4);
        const corner=.09*Math.pow(Math.abs(t),2.4);
        const l=1-upper-lower-corner;
        scleraColors.push(Math.min(1,l+.026*corner),l*.98,l*.96,1);
      }
      white.setVerticesData(B.VertexBuffer.ColorKind,scleraColors);
      // Both iris and pupil follow the same eye curvature. Clip the lower
      // rim inside the almond-shaped aperture so no decal floats off the sclera.
      function eyeDisk(name,radius,height,material,offset){
        const mesh=surface(name,12,48,(r,v)=>{
          const ang=v*Math.PI*2,t=(radius*r*Math.cos(ang))/half;
          const u=clamp(.54+height*r*Math.sin(ang),.027,.974);
          const [x,y,z]=eyeSurface(t,u);
          return [x,y,z+offset];
        },material,skinHead,true,true);
        mesh.material.backFaceCulling=false;
        return mesh;
      }
      const irisMesh=eyeDisk("iris",.0255,.49,iris,.0012);
      const colors=[];
      for(let j=0;j<=12;j++)for(let k=0;k<48;k++){
        const r=j/12,ang=k*Math.PI*2/48;
        const grain=.91+.065*Math.sin(29*ang+6*r)+.04*Math.sin(41*ang-9*r);
        const edge=1-.45*clamp((r-.79)*5,0,1);
        const ray=1-.17*Math.max(0,Math.sin(ang))*r;
        const l=grain*edge*ray;colors.push(l,l,l,1);
      }
      irisMesh.setVerticesData(B.VertexBuffer.ColorKind,colors);
      eyeDisk("pupil",.0108,.215,pupil,.0024);
      const [cx,cy,cz]=eyeSurface(-.13,.70);
      ball("catchlight",cx,cy,cz+.0035,.005,.006,.003,eye,skinHead,10);
      // Tapered flesh-toned lids and a fine upper lash shadow, not a black
      // outline around the entire eye. The lid geometry is seated in skin.
      sweep("upper-lid",arc.map(([x,top,,zt],i)=>[x,top,zt-.001,.001+.0026*Math.sin(Math.PI*i/24)]),skin,skinHead,10,.6);
      sweep("lash-line",arc.map(([x,top,,zt],i)=>[x,top-.001,zt+.0006,.0005+.0015*Math.sin(Math.PI*i/24)]),brow,skinHead,8,.6);
      sweep("lower-lid",arc.map(([x,,bottom,,zb],i)=>[x,bottom,zb-.001,.0007+.0021*Math.sin(Math.PI*i/24)]),skin,skinHead,10,.65);
      sweep("lid-crease",arc.slice(2,-2).map(([x,top],i)=>[x,top+.007,faceZ(x,top+.007)+.0011,.001+.0005*Math.sin(Math.PI*i/20)]),lip,skinHead,8,.55);
      for(const piece of meshes.slice(eyeStart)){
        piece.parent=lid;piece.position.x-=eyeX;piece.position.y-=eyeY;
      }
      const eyebrow=surface("eyebrow",10,28,(u,v)=>{
        const t=v,x=side*(.063+t*.173),y=.151+.023*Math.sin(t*2.95)-.010*t;
        const h=.014*Math.sin(Math.PI*t)**.65;
        const yy=y+(u-.5)*h;
        return [x,yy,faceZ(x,yy)+.0015+.0018*Math.sin(Math.PI*u)*Math.sin(Math.PI*t)];
      },brow,skinHead,false,side<0);
      eyebrow.material.backFaceCulling=false;
    }
    for(const side of [-1,1]){
      const x=side*.043,y=-.057;
      ball("nostril",x,y,faceZ(x,y)-.001,.015,.008,.006,mouth,skinHead,12);
    }
    // Continuous thin lip patches follow the sculpt, with a quiet resting
    // mouth line. They share the skin surface instead of three raised tubes.
    const mouthWidth=.105;
    function lipBounds(t){
      const curve=Math.max(0,1-t*t),line=-.164+.006*t*t-.002*Math.cos(t*2*Math.PI)*curve;
      return [line,line+(.012+.004*Math.cos(t*2*Math.PI))*curve,line-.016*curve];
    }
    for(const [name,upperLip] of [["upper-lip",true],["lower-lip",false]]){
      const mesh=surface(name,7,32,(u,v)=>{
        const t=2*v-1,x=t*mouthWidth,[line,top,bottom]=lipBounds(t);
        const y=mix(line,upperLip?top:bottom,u);
        return [x,y,faceZ(x,y)+.0038+.004*Math.sin(Math.PI*u)*Math.max(0,1-t*t)];
      },lip,skinHead,false,upperLip);
      mesh.material.backFaceCulling=false;
    }
    sweep("smile-line",Array.from({length:31},(_,i)=>{
      const t=i/15-1,x=t*mouthWidth,y=lipBounds(t)[0];
      return [x,y,faceZ(x,y)+.0045,.00045+.0017*(1-t*t)];
    }),mouth,skinHead,8,.7);

    let lastFace;
    return {apply(a){
      const key=[a.face,a.gender,a.beard].join("/");
      if(key!==lastFace){
        shapeFace(a.face,a.gender==="female");
        groom(a.beard);
        lastFace=key;
      }
      beardMat.diffuseColor=color(a.hair);
    }};
  }

  // Fine longitudinal fibre variation is a texture, not repeated large
  // ridges in the hair silhouette. Keep the map neutral so all tints work.
  const fibres=new Uint8Array(128*128*4);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const u=x/128,v=y/128,flow=u+.013*Math.sin(v*2*Math.PI)+.005*Math.sin(v*6*Math.PI);
    const a=Math.sin(2*Math.PI*(flow*37+.11*Math.sin(flow*11)));
    const b=Math.sin(2*Math.PI*(flow*59+.35*Math.sin(v*2*Math.PI)));
    const c=Math.sin(2*Math.PI*(flow*17-.17*Math.cos(v*2*Math.PI)));
    const l=Math.round(237+6*a+3*b+5*c);
    fibres.set([l,l,l,255],4*(y*128+x));
  }
  const fibreMap=B.RawTexture.CreateRGBATexture(fibres,128,128,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  hair.diffuseTexture=fibreMap;
  if(studio&&!simple){
    // Original neutral strand relief follows each lock's longitudinal UV
    // flow. One tiny mipmapped normal map, no expensive shader or external
    // photographs. The larger sculpted volumes carry primary highlights.
    const n=128,h=new Float32Array(n*n),rgba=new Uint8Array(n*n*4);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,flow=u+.018*Math.sin(v*2*Math.PI)+.006*Math.sin(v*6*Math.PI);
      h[y*n+x]=.014*Math.sin(flow*(Math.PI*2)*23)+.010*Math.sin(flow*(Math.PI*2)*41+.6*Math.sin(v*5))+.004*Math.cos(flow*(Math.PI*2)*57-v*8);}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],dy=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x],r=Math.sqrt(1+dx*dx+dy*dy);rgba.set([128-127*dx/r,128-127*dy/r,128+127/r,255],4*(y*n+x));}
    const tex=B.RawTexture.CreateRGBATexture(rgba,n,n,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);tex.name="guest-hair-strand-relief";tex.gammaSpace=false;tex.level=.23;hair.bumpTexture=tex;
  }
  // A sculpted cap follows the head and the actual front/side/back hairline.
  const hairProfile=[[-.23,.301,.279,0,.012],[-.12,.369,.330,0,-.004],[.015,.404,.366,0,-.010],[.16,.390,.370,0,-.014],[.28,.35,.335,0,-.018],[.37,.29,.284,0,-.023],[.43,.19,.195,0,-.023],[.465,.07,.077,0,-.025],[.475,.003,.003,0,-.025]];
  const scalpPoint=(u,v)=>{
    const a=v*Math.PI*2,front=Math.sin(a);
    const hairline=studio?(front>0?
      -.039+.302*front**.53+.032*Math.cos(2*a)*front-.049*Math.exp(-(((front-.34)/.11)**2))
      :-.039-.19*(-front)**.72):front>0?-.047+.350*front**.39+.034*Math.cos(a)*front**.6:-.047-.16*(-front)**.70;
    const y=mix(hairline,.475,u);
    const [rx,rz,,cz]=sample(hairProfile,y);
    // A side-swept crest and fine, continuous striations are sculpted into the scalp itself.
    const wave=.0035*Math.cos(a*15+y*21+2.6*Math.sin(y*6+a*2))*Math.sin(Math.PI*u)**.8;
    const sweepLift=.025*Math.max(0,front)**2*Math.sin(Math.PI*u)**1.1;
    const fit=studio ? .97-.158*Math.exp(-u*24):1-.172*Math.exp(-u*34);
    return [(rx+wave)*fit*Math.cos(a)-.023*sweepLift/.025,y+sweepLift,cz+(rz+wave)*fit*Math.sin(a)];
  };
  const hairCap=surface("hair-cap",simple?22:48,simple?36:80,scalpPoint,hair,skinHead);
  // Hair ribbons use a transported frame so a strand can turn past the
  // shoulder without twisting its highlights. Batch each style into one mesh.
  function locks(name,paths){
    const vd=new B.VertexData(),pos=[],indices=[],colors=[],uv=[];
    const cols=simple?7:studio?10:14;
    paths.forEach((path,k)=>{
      const start=pos.length/3,rows=path.length*(simple||(studio&&path.length>8)?2:studio?3:4);
      const knots=path.map((point,i)=>[i/(path.length-1),...point]);
      let normal=new V(0,0,1);
      for(let j=0;j<=rows;j++){
        const t=j/rows,[x,y,z,r]=sample(knots,t);
        const a=sample(knots,Math.max(0,t-.002)),b=sample(knots,Math.min(1,t+.002));
        const dir=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
        if(Math.abs(V.Dot(normal,dir))>.995)normal=new V(1,0,0);
        const lateral=V.Cross(dir,normal).normalize();
        normal=V.Cross(lateral,dir).normalize();
        for(let i=0;i<cols;i++){
          const theta=i*2*Math.PI/cols,groove=Math.cos(5*theta+.71*k+.52*t);
          const width=Math.max(.001,r)*(1+(studio ? .033:.013)*groove);
          const offset=normal.scale(.76*width*Math.cos(theta)).add(lateral.scale(width*Math.sin(theta)));
          pos.push(x+offset.x,y+offset.y,z+offset.z);uv.push(i/cols,t);
          const light=studio ? .80+.11*groove+.115*Math.sin(k*5.3)+.157*Math.sin(t*Math.PI)
            :.94+.025*groove+.037*Math.sin(k*5.3)+.024*Math.sin(t*Math.PI);
          colors.push(light,light,light,1);
          if(j){
            const l=start+(j-1)*cols+i,h=start+(j-1)*cols+(i+1)%cols;
            indices.push(l,l+cols,h,h,l+cols,h+cols);
          }
        }
      }
    });
    vd.positions=pos;vd.indices=indices;vd.colors=colors;vd.uvs=uv;vd.normals=[];
    B.VertexData.ComputeNormals(pos,indices,vd.normals);
    const mesh=new B.Mesh("avatar-"+name,scene);vd.applyToMesh(mesh);
    return add(mesh,hair,skinHead);
  }
  const strands=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i/(n-1)));
  const sidesOf=fn=>[-1,1].flatMap(fn);
  const classicLocks=studio?[]:[locks("swept-lock",strands(10,(i,t)=>[
    [-.31,.21+.06*t,.144,.006],[-.238,.294+.080*t,.24-.1*t,.028],
    [-.083,.310+.132*t,.334-.17*t,.028],[.093,.286+.138*t,.348-.19*t,.029],
    [.22,.235+.126*t,.294-.17*t,.022],[.319,.148+.159*t,.141,.003]
  ]))];
  const part=locks("part",sidesOf(s=>strands(6,(i,t)=>[
    [.05,.32+.11*t,.305-.14*t,.015],[s*.118,.362+.088*t,.325-.142*t,.047],
    [s*.249,.279+.113*t,.281-.127*t,.049],[s*.341,.148+.138*t,.146-.11*t,.039],
    [s*.356,.016+.165*t,.05-.13*t,.002]
  ])));
  groups.classic.push(...classicLocks);
  if(!studio)groups.long.push(part);
  groups.bun.push(part);
  function cascade(name,length,curl){
    return locks(name,sidesOf(s=>strands(9,(i,t)=>{
      const a=t*1.94-.4;
      return strands(11,(j,u)=>{
        const phase=2.3*i+u*(curl?16:6);
        const radius=.334+.066*Math.sin(Math.PI*u)+(curl?.047:.019)*Math.sin(phase);
        const x=s*(radius*Math.cos(a)+.033*Math.sin(u*6));
        const y=.22-length*u+.043*Math.cos(i*7)*u;
        const z=-radius*Math.sin(a)-.045+.036*Math.cos(phase)+.068*u;
        return [x,y,z,j===10?.003:.074*(1-.36*u)];
      });
    })));
  }
  if(!studio)groups.long.push(cascade("long-lock",.941,false));
  const temples=studio?locks("temple",[-1,1].map(s=>[
    [s*.217,.238,.184,.009],[s*.295,.195,.183,.043],[s*.335,.125,.117,.041],
    [s*.349,.066,.080,.022],[s*.344,.007,.076,.004]
  ])):locks("temple",[-1,1].map(s=>[[s*.29,.237,.18,.019],[s*.35,.132,.12,.041],[s*.359,.015,.075,.027],[s*.342,-.072,.081,.002]]));
  for(const style of ["classic","long","bun","curly","spiky"])groups[style].push(temples);
  groups.bun.push(locks("hair-bun",strands(11,(i,t)=>strands(10,(j,u)=>{
    const a=t*2*Math.PI+u*2.9,r=.131*Math.sin(u*Math.PI);
    return [r*Math.cos(a),.292+r*Math.sin(a),-.303-u*.247,.051];
  }))));
  groups.spiky.push(locks("textured-tousle",strands(17,(i,t)=>{
    const a=t*5.96,x=.279*Math.cos(a),z=.247*Math.sin(a);
    return [[x,.226,z,.043],[x*.94,.346,z,.073],[x*.82+.035,.447,z*.83,.058],[x*.91+.094,.484+.064*Math.sin(4*i),z*.65-.071,.002]];
  })));
  const curls=studio?null:locks("soft-curl",strands(26,(i,t)=>{
    const a=2.4*i,r=.339*Math.sqrt(t);
    return strands(9,(j,u)=>{
      const twist=6.7*u+i;
      return [r*Math.cos(a)+.064*Math.sin(twist),.456-.208*t+.061*Math.cos(twist),r*Math.sin(a)+.047*Math.sin(twist+.8),j===8?.005:.058];
    });
  }));
  if(curls)groups.curly.push(curls);
  const puff=studio?.puff(locks);
  if(puff)groups["high curls"]=[temples,...puff.parts];
  // Shirt insert hugs the front surface; jacket edges and actual seam geometry.
  const jacketFront=surface("shirt-inset",30,18,(u,v)=>{
    const y=mix(1.49,2.282,u),w=mix(.028,.123,u**.7);
    const x=(2*v-1)*w;return [x,y,frontAt(x,y,.018)];
  },shirt,torsoRig,false,true);
  for(const side of [-1,1]){
    const collar=surface("linen-collar",16,12,(u,v)=>{
      const y=mix(2.20,2.318,u),x=side*(mix(.042,.11,u)+v*mix(.073,.024,u));
      return [x,y,frontAt(x,Math.min(y,2.29),.027)+.008*Math.sin(Math.PI*v)];
    },shirt,torsoRig,false,true);
    collar.material.backFaceCulling=false;
  }
  const collarP=[];
  for(const side of [-1,1]){
    // Folded lapel, sculpted as a softly rounded ribbon.
    const lapel=surface("folded-lapel",24,12,(u,v)=>{
      const y=mix(1.64,2.29,u),w=.064*Math.sin(Math.PI*u)**.55+.006,x=side*(mix(.056,.143,u)+(v-.50)*w);
      const z=frontAt(x,y,.020)+.013*Math.sin(v*Math.PI);
      return [x,y,z];
    },coatEdge,torsoRig,false, true);
    lapel.material.backFaceCulling=false;
    cord("lapel-piping",[[side*.058,1.66],[side*.084,1.85],[side*.112,2.05],[side*.139,2.22],[side*.143,2.29]].map(([x,y])=>[x,y,frontAt(x,y,.043)]),.0045,gold,torsoRig);
    collarP.push(lapel);
    cord("pocket-welt",[[side*.14,1.62,.201],[side*.216,1.635,.175],[side*.28,1.65,.128]],.013,coatEdge,torsoRig);
    cord("pocket-stitch",[[side*.142,1.60,.202],[side*.213,1.613,.174],[side*.271,1.63,.129]],.004,gold,torsoRig);
    cord("jacket-side-seam",[[side*.30,1.35,.034],[side*.309,1.56,.045],[side*.333,1.78,.045],[side*.393,2.02,.025]],.008,coatEdge,torsoRig);
  }
  for(let j=0;j<4;j++)ball("brass-button",.044,1.45+j*.105,frontAt(.044,1.45+j*.105,.019),.033,.033,.017,gold,torsoRig,14);
  const hem=loft("jacket-hem",[[1.225,studio ? .355:.308,studio ? .23:.19,0,0],[1.246,.357,.231,0,0],[1.332,.365,.23,0,0],[1.411,.332,.214,0,-.007]],coatEdge,torsoRig,null,48,12);
  // A light, independently wearable collector lanyard on the classic
  // cartoon model. Ribbon follows the chest surface and the torso joint;
  // decorative enamel dots are not an inventory/equipment claim.
  let lanyardRoot=null;
  if(options.lanyard){
    lanyardRoot=node("collector-lanyard",torsoRig,0,0,0);
    const ribbon=m("collector-lanyard-navy","#233e6c",.055,48),rim=m("collector-lanyard-gold","#d4ad63",.24,72);
    ribbon.backFaceCulling=false;
    const path=(side,t)=>[side*mix(.142,.026,t),mix(2.285,1.65,t)];
    for(const side of [-1,1]){
      surface("collector-lanyard-ribbon",20,6,(u,v)=>{
        const [x,y]=path(side,u),w=.062;
        const X=x+(v-.5)*w;
        return [X,y,frontAt(X,y,.059)+.003*Math.sin(Math.PI*v)];
      },ribbon,lanyardRoot,false,true);
      for(const e of [-1,1]){
        cord("collector-lanyard-edge",Array.from({length:14},(_,i)=>{
          const [x,y]=path(side,i/13),X=x+e*.027;return [X,y,frontAt(X,y,.065)];
        }),.0038,rim,lanyardRoot);
      }
      for(const [t,hex] of [[.32,"#5f8bc1"],[.57,side===1?"#c05e69":"#6ca688"],[.79,"#e6c88b"]]){
        const [x,y]=path(side,t),z=frontAt(x,y,.073),enamel=m("collector-pin-enamel",hex,.14,55);
        ball("collector-pin-rim",x,y,z,.048,.048,.018,rim,lanyardRoot,10);
        ball("collector-pin-inset",x,y,z+.010,.032,.032,.008,enamel,lanyardRoot,10);
      }
    }
    // Back portion of the ribbon wraps around the neck rather than floating.
    cord("collector-lanyard-neck",Array.from({length:17},(_,i)=>{
      const a=Math.PI*i/16;return [Math.cos(a)*.147,2.302,-Math.sin(a)*.147+.015];
    }),.018,ribbon,lanyardRoot);
    const z=frontAt(0,1.62,.079);
    ball("collector-lanyard-medallion",0,1.613,z,.094,.104,.027,rim,lanyardRoot,14);
    ball("collector-lanyard-medallion-inset",0,1.613,z+.016,.064,.071,.012,ribbon,lanyardRoot,14);
    lanyardRoot.setEnabled(options.lanyardVisible!==false);
  }
  // Believable leather accessories scaled to the character, not a billboard sash.
  const satchel=loft("satchel",[[1.20,.03,.03,.337,.02],[1.235,.145,.109,.36,.02],[1.33,.164,.115,.37,.02],[1.48,.148,.104,.36,.02],[1.53,.025,.03,.345,.02]],leather,torsoRig,null,32,22);
  outfits.adventurer.push(satchel);
  outfits.adventurer.push(ball("satchel-flap",.374,1.465,.105,.276,.145,.055,boot,torsoRig,20));
  outfits.adventurer.push(ball("satchel-clasp",.378,1.405,.141,.045,.045,.021,gold,torsoRig,16));
  const strap=surface("satchel-strap",36,8,(u,v)=>{
    const x=mix(-.27,.36,u)+(v-.5)*.054,y=mix(2.20,1.43,u),z=frontAt(x,y,.036)+.006*Math.sin(Math.PI*v);
    return [x,y,z];
  },leather,torsoRig,false,true);
  strap.material.backFaceCulling=false;outfits.adventurer.push(strap);
  // Small enamel pin on the lapel.
  const pin=ball("lapel-pin",-.209,2.04,.215,.075,.082,.024,gold,torsoRig,20);
  outfits.adventurer.push(pin,ball("lapel-pin-enamel",-.209,2.04,.23,.049,.055,.012,iris,torsoRig,16));
  const cape=surface("royal-cloak",32,32,(u,v)=>{
    const a=mix(-1.17,1.17,v),w=mix(.36,.53,u);
    return [w*Math.sin(a),mix(2.23,.78,u)+.09*Math.abs(a)*u,-(.18+.23*u)*Math.cos(a)-.035*Math.cos(v*7*Math.PI)*u];
  },capeMat,torsoRig,false,true);capeMat.backFaceCulling=false;outfits.royal.push(cape);
  outfits.royal.push(cord("cloak-clasp",[[ -.25,2.14,.178],[-.12,2.095,.221],[0,2.08,.245],[.12,2.095,.221],[.25,2.14,.178]],.013,gold,torsoRig));
  outfits.classic.push(cord("classic-pocket-trim",[[-.28,1.91,.174],[-.215,1.92,.211],[-.15,1.91,.23]],.018,shirt,torsoRig));

  for(const side of [-1,1]){
    const a=node("arm-pivot",upper,side*.407,2.105,0);armPivots.push(a);
    // Arms have two jointed sections, overlapped by rounded cloth at the elbow.
    const e=node("elbow-pivot",a,side*.095,-.453,0);elbowPivots.push(e);
    const sleeve=loft("upper-arm",[[-.89,.07,.067,side*.13,.012],[-.83,.095,.091,side*.125,.012],[-.67,.109,.101,side*.11,.007],[-.48,.129,.124,side*.095,0],[-.28,.151,.145,side*.065,0],[-.10,.174,.153,side*.028,0],[.025,.157,.143,0,0],[.10,.085,.09,-side*.015,0],[.13,.008,.008,0,0]],coat,a,(x,y,z,angle)=>{
      const crease=.003*Math.cos(59*y+2*Math.sin(angle))*Math.exp(-(((y+.52)/.19)**2));
      return [x+crease*Math.cos(angle),y,z+crease*Math.sin(angle)];
    },40,60);
    bindLimb(sleeve,e,-.453);
    loft("cuff",[[-.438,.075,.066,side*.035,.015],[-.418,.095,.092,side*.035,.015],[-.347,.10,.095,side*.029,.011],[-.328,.085,.083,side*.028,.011]],coatEdge,e,null,32,12);
    ball("cuff-button",side*.073,-.379,.094,.028,.030,.017,gold,e,14);
    // Thumb leads the hand, with the palm facing in toward the thigh.
    const wrist=node("wrist",e,side*.035,-.41,.014);
    wrists.push(wrist);
    loft("palm",studio?[[-.162,.026,.057,0,0],[-.144,.042,.082,0,0],[-.104,.049,.084,0,.003],[-.068,.046,.073,0,.002],[-.022,.043,.059,0,0],[.018,.05,.056,0,0]]:[[-.162,.022,.054,0,0],[-.144,.039,.082,0,0],[-.101,.048,.086,0,.003],[-.068,.046,.076,0,.002],[-.022,.044,.059,0,0],[.018,.05,.056,0,0]],skin,wrist,studio?(x,y,z,angle)=>{
      const fullness=.0035*Math.sin(angle*2)*Math.exp(-(((y+.089)/.054)**2));
      return[x+Math.cos(angle)*fullness,y,z+Math.sin(angle)*fullness];
    }:null,24,18);
    ball("thenar",-side*.022,-.080,.042,.064,.112,.084,skin,wrist,12);
    sweep("thumb",[[-side*.014,-.047,.046,.027],[-side*.038,-.076,.082,.031],[-side*.049,-.106,.101,.024],[-side*.056,-.138,.105,.022],[-side*.063,-.152,.098,.016],[-side*.065,-.16,.096,.003]],skin,wrist,12);
    const grip=node("grip",wrist,0,-.136,0);
    grips.push(grip);
    for(let f=0;f<4;f++){
      const z=.060-f*.04,r=(studio?.0223:.0215)-f*.00115,length=(studio?[.128,.139,.130,.104]:[.135,.147,.138,.108])[f];
      const bend=.041+f*.012;
      const finger=(u,c,w)=>[-side*bend*c,-length*u,z+(1.6-f)*.004*u,r*w];
      sweep("finger",[finger(-.19,0,.94),finger(.09,0,1.01),finger(.34,.09,.91),
        finger(.46,.17,.98),finger(.68,.46,.80),finger(.76,.58,.85),finger(.95,.93,.70),finger(1,1,.17)],skin,grip,12);
      ball("knuckle",side*.022,-.130,z,.035,.044,1.94*r,skin,wrist,10);
      const nail=ball("nail",side*(r*.69-bend*.79),-.866*length,z,.008,.031,.024,nails,grip,10);
      nail.rotation.z=-side*Math.atan2(1.52*bend,length);
    }
    const l=node("leg-pivot",legs,side*.163,1.29,0);legPivots.push(l);
    const k=node("knee-pivot",l,side*.028,-.548,0);kneePivots.push(k);
    const leg=loft("thigh",[[-1.07,.086,.091,side*.035,-.005],[-1.0,.105,.109,side*.033,-.008],[-.81,.117,.13,side*.032,-.016],[-.63,.13,.13,side*.028,0],[-.50,.143,.137,side*.026,0],[-.32,.16,.149,side*.012,0],[-.12,.172,.165,0,0],[.02,.166,.166,0,0],[.12,.080,.074,0,0],[.16,.005,.005,0,0]],pants,l,null,42,50);
    bindLimb(leg,k,-.548);
    cord("trouser-crease",[[side*.006,-.04,.139],[side*.008,-.23,.126],[side*.009,-.42,.108]],.006,pantsEdge,k);
    // All footwear uses the same sole contact envelope, so changing from
    // trainers to high-tops or boots cannot change the grounded gait solver.
    const ankle=node("ankle-pivot",k,0,-.54,0);
    ankles.push(ankle);
    const foot=node("shoe",ankle,0,.54,0);
    const outsole=loft("shoe-sole",[[-.744,.01,.01,0,.103],[-.738,.127,.213,0,.103],[-.722,.16,.26,0,.104],[-.693,.157,.256,0,.104],[-.68,.142,.24,0,.105]],sole,foot,null,40,14);
    if(!soleRings.length){
      const vertices=outsole.getVerticesData(B.VertexBuffer.PositionKind);
      const width=(simple?20:40)*3;
      for(let j=0;j<vertices.length;j+=width){
        soleRings.push([-.54-vertices[j+1],vertices[j+width/4+2],vertices[j+3*width/4+2]]);
      }
    }
    function shoeVariant(style,material,profile,laceColor){
      if(simple&&style!==(Object.hasOwn(footwearParts,appearance.shoes)?appearance.shoes:"trainers"))return;
      const start=meshes.length;
      const upper=loft("shoe-upper-"+style,profile,material,foot,null,40,38);
      const zAt=frontSampler(upper);
      const laceTop=style==="trainers"?-.524:style==="high tops"?-.449:-.440;
      const laceBottom=-.590, eyeletX=style==="boots"?.056:.052;
      // Each lace follows the actual curved front, clipped to stay attached.
      const z=(x,y,offset=.004)=>zAt(x,y)+offset;
      const n=style==="trainers"?4:5;
      for(let j=0;j<n;j++){
        const y=mix(laceBottom,laceTop,j/(n-1));
        const x=eyeletX*(1-.30*j/(n-1));
        if(zAt(x,y)>0.01){
          for(const s of [-1,1])ball("lace-eyelet",s*x,y,z(s*x,y,.003),.016,.016,.006,eyeletMat,foot,10);
          cord("lace-cross",[[ -x,y,z(-x,y,.007)],[0,y+.006,z(0,y+.006,.010)],[x,y+.012,z(x,y+.012,.007)]],.0045,laceColor,foot);
        }
      }
      const capPanel=surface("toe-panel",16,24,(u,v)=>{
        const y=mix(-.679,-.635,u),[rx,rz,,cz]=sample(profile,y);
        const a=mix(.31,Math.PI-.31,v);
        const x=rx*Math.cos(a);return [x,y,Math.max(cz+rz*Math.sin(a),zAt(x,y))+.004];
      },style==="boots"?bootPanel:rubber,foot,false,false);
      capPanel.material.backFaceCulling=false;
      const seamY=-.635,[sr,sd,,sc]=sample(profile,seamY);
      cord("toe-cap-stitch",Array.from({length:17},(_,i)=>{
        const a=mix(.31,Math.PI-.31,i/16);
        return [(sr+.004)*Math.cos(a),seamY,sc+(sd+.004)*Math.sin(a)];
      }),.0025,style==="boots"?bootLace:style==="high tops"?rubber:trainerPanel,foot);
      const collarY=style==="trainers"?-.484:style==="high tops"?-.402:-.388;
      const [cr,cd,,cc]=sample(profile,collarY);
      loft("shoe-collar",[[collarY-.009,cr+.006,cd+.006,0,cc],[collarY,cr+.008,cd+.008,0,cc],[collarY+.008,cr+.004,cd+.004,0,cc]],style==="boots"?bootPanel:style==="high tops"?highCanvas:trainerPanel,foot,null,36,8);
      // Thin side panels follow the shoe profile rather than floating in air.
      for(const sign of [-1,1]){
        const panel=surface("shoe-side-panel",12,16,(u,v)=>{
          const y=mix(-.663,style==="trainers"?-.51:-.445,u),[rx,rz,,cz]=sample(profile,y);
          const a=sign>0?mix(-.48,.56,v):mix(Math.PI-.56,Math.PI+.48,v);
          return [(rx+.003)*Math.cos(a),y,cz+(rz+.003)*Math.sin(a)];
        },style==="boots"?bootPanel:style==="high tops"?highCanvas:trainerPanel,foot,false,false);
        panel.material.backFaceCulling=false;
      }
      if(style==="boots"){
        // Dark molded tread detail remains above the existing contact plane.
        for(const ss of [-1,1])for(let j=0;j<6;j++){
          const zz=-.07+j*.058;
          box("boot-tread",ss*.124,-.707,zz,.021,.013,.018,bootPanel,foot);
        }
      }else{
        // Continuous rubber foxing seam, consistent with a classic canvas shoe.
        loft("rubber-foxing",[[ -.693,.159,.258,0,.104],[-.686,.156,.250,0,.105]],rubber,foot,null,40,6);
        if(style==="high tops"){
          const [rx,rz,,cz]=sample(profile,-.476);
          const patch=ball("high-top-ankle-patch",side*(rx+.005),-.476,cz,.012,.051,.051,rubber,foot,16);
          patch.rotation.x=.08;
        }else{
          const [rx,rz,,cz]=sample(profile,-.501);
          box("trainer-heel-tab",0,-.505,cz-rz-.002,.065,.037,.007,trainerPanel,foot);
        }
      }
      // Shoe pieces all share this ankle-local rigid transform. Batch by
      // material so the extra visual detail does not multiply mobile draw calls.
      const pieces=meshes.splice(start),byMaterial=new Map();
      for(const piece of pieces){
        if(!byMaterial.has(piece.material))byMaterial.set(piece.material,[]);
        byMaterial.get(piece.material).push(piece);
      }
      for(const [material,group] of byMaterial){
        if(group.length===1){meshes.push(group[0]);footwearParts[style].push(group[0]);continue;}
        for(const mesh of group){mesh.parent=null;mesh.computeWorldMatrix(true);}
        const merged=B.Mesh.MergeMeshes(group,true,true);
        if(merged){
          merged.name="avatar-shoe-"+style+"-"+material.name;
          merged.parent=foot;merged.isPickable=false;
          meshes.push(merged);footwearParts[style].push(merged);
        }else{
          for(const mesh of group){mesh.parent=foot;meshes.push(mesh);footwearParts[style].push(mesh);}
        }
      }
    }
    const footBase=[[-.737,.013,.018,0,.102],[-.726,.132,.220,0,.104],[-.695,.150,.249,0,.104],[-.666,.148,.244,0,.102],[-.628,.132,.224,0,.079]];
    shoeVariant("trainers",canvasWhite,[...footBase,[-.592,.115,.165,0,.038],[-.55,.109,.132,0,.004],[-.506,.109,.112,0,-.008],[-.476,.109,.109,0,-.009]],laceMat);
    shoeVariant("high tops",highCanvas,[...footBase,[-.585,.112,.158,0,.020],[-.539,.112,.132,0,-.003],[-.480,.119,.123,0,-.006],[-.420,.125,.124,0,-.007],[-.393,.126,.124,0,-.007]],laceMat);
    shoeVariant("boots",boot,[...footBase,[-.578,.117,.160,0,.019],[-.525,.119,.134,0,-.005],[-.46,.121,.128,0,-.008],[-.402,.126,.131,0,-.007],[-.379,.128,.130,0,-.006]],bootLace);

  }

  // Independently equipped slots share the existing head, torso and leg rigs.
  const ink=m("ebony","#191927"),cap=m("canvas","#213964");
  const slots=[];
  function variant(key,values,build){
    const start=meshes.length;
    build();
    slots.push({key,values,parts:meshes.slice(start)});
  }
  const sides=[-1,1];
  const straw=m("sand","#cba66b"),hatBand=m("band","#63402d");
  variant("hat",["safari"],()=>{
    loft("safari-brim",[[.225,.38,.38],[.235,.58,.56],[.249,.59,.57],[.263,.431,.422],[.48,.364,.35],[.54,.298,.29],[.55,.01,.01]].map(p=>[...p,0,0]),straw,skinHead,null,52,35);
    loft("safari-band",[[.268,.436,.426,0,0],[.297,.431,.42,0,0],[.332,.419,.41,0,0]],hatBand,skinHead);
    box("buckle",-.19,.301,.376,.092,.052,.022,gold,skinHead).rotation.y=-.48;
  });
  variant("hat",["backwards cap"],()=>{
    loft("reverse-crown",[[.25,.423,.417,0,0],[.32,.423,.417,0,0],[.465,.354,.35,0,0],[.56,.211,.21,0,0],[.599,.01,.01,0,0]],cap,skinHead,null,44,25);
    ball("rear-visor",0,.263,-.377,.73,.061,.56,cap,skinHead).rotation.x=-.15;
    ball("top-stud",0,.592,0,.068,.043,.068,shirt,skinHead);
    ball("opening",0,.316,.412,.244,.152,.024,hair,skinHead);
    box("adjuster",0,.267,.42,.245,.046,.02,cap,skinHead);
    for(const x of [-.08,-.04,0,.04,.08])ball("stud",x,.267,.434,.015,.015,.01,gold,skinHead);
  });
  // A pocket panel follows the curved jacket with a shallow raised seam.
  const pocketPanel=(name,cx,cy,w,h,material,relief=.009)=>surface(name,12,12,(u,v)=>{
    const y=cy+(u-.5)*h,x=cx+(v-.5)*w*(.91+.09*Math.sin(Math.PI*u));
    return [x,y,frontAt(x,y,.003+relief*Math.sin(Math.PI*u)*Math.sin(Math.PI*v))];
  },material,torsoRig,false,true);
  variant("outfitStyle",["field"],()=>{
    coatEdge.backFaceCulling=false;coat.backFaceCulling=false;
    for(const s of sides){
      const x=s*.228;
      pocketPanel("bellows",x,1.91,.155,.155,coatEdge,.012);
      pocketPanel("flap",x,1.984,.168,.057,coat,.013);
      cord("pocket-edge",[[x-.068,1.958],[x-.066,1.845],[x+.066,1.845],[x+.068,1.958]].map(([x,y])=>[x,y,frontAt(x,y,.006)]),.0028,coat,torsoRig);
      ball("snap",x,1.972,frontAt(x,1.972,.018),.022,.022,.011,gold,torsoRig);
    }
  });
  variant("outfitStyle",["letter",VINTAGE_TEE_STYLE],()=>{
    loft("shirt-tail",studio?[[1.217,.329,.210,0,-.009],[1.240,.337,.212,0,-.01],[1.29,.351,.213,0,-.012],[1.365,.339,.211,0,-.009],[1.438,.323,.205,0,-.005]]:
      [[1.209,.295,.19,0,0],[1.229,.362,.236,0,0],[1.365,.358,.232,0,-.005],[1.461,.319,.209,0,-.005]],coat,torsoRig,(x,y,z,a)=>{
      const fold=(studio?.003:.009)*Math.cos(45*y+1.7*Math.sin(3*a))*Math.exp(-(((y-1.36)/.076)**2));
      return [x+fold*Math.cos(a),y+(studio?.003:.008)*Math.sin(4*a),z+fold*Math.sin(a)];
    });
    loft("ringer",studio?[[2.276,.235,.165,0,0],[2.288,.206,.159,0,0],[2.301,.174,.148,0,0],[2.313,.124,.132,0,0]]:
      [[2.239,.255,.197,0,0],[2.271,.237,.189,0,0],[2.309,.152,.151,0,0]],shirt,torsoRig);
    for(const s of sides){
      const arm=armPivots[s<0?0:1];
      const bare=loft("bare-arm",[[-.884,.052,.049,s*.13,.016],[-.808,.065,.062,s*.123,.014],[-.624,.093,.086,s*.109,.007],[-.551,.1,.094,s*.101,0],[-.455,.091,.09,s*.095,0],[-.385,.109,.106,s*.086,0],[-.285,.117,.114,s*.065,0]],skin,arm,null,32,32);
      bindLimb(bare,elbowPivots[s<0?0:1],-.453);
      loft("tee-sleeve",studio?[
        [-.345,.134,.132,s*.076,0],[-.242,.145,.139,s*.055,0],[-.118,.152,.148,s*.031,0],
        [-.012,.16,.154,0,0],[.06,.15,.137,-s*.035,0],[.11,.114,.098,-s*.061,0],[.137,.043,.045,-s*.126,0]
      ]:[[-.34,.136,.133,s*.076,0],[-.16,.151,.148,s*.043,0],[.012,.148,.141,0,0],[.088,.083,.093,0,0],[.117,.004,.004,0,0]],coat,arm);
      loft("tee-trim",[[-.35,.137,.134,s*.076,0],[-.332,.140,.137,s*.075,0],[-.30,.142,.140,s*.069,0]],shirt,arm);
    }
  });
  variant("outfitStyle",["letter"],()=>{
    // Printed monogram: a thin conforming ribbon with the original paths,
    // sampled against the real garment mesh. No raised tubular strokes.
    const print=m("letter-print","#f4eadc",.012,40);
    print.backFaceCulling=false;print.emissiveColor=new B.Color3(.22,.21,.19);
    print.diffuseTexture=weave;
    const stroke=(points,r)=>{
      const curve=points.map((p,i)=>[i/(points.length-1),-p[0],p[1]]);
      return surface("monogram",Math.max(32,points.length*7),10,(u,v)=>{
        const [x,y]=sample(curve,u),a=sample(curve,clamp(u-.003,0,1)),b=sample(curve,clamp(u+.003,0,1));
        const len=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
        const taper=Math.max(.04,Math.min(1,u*30,(1-u)*30)),w=r*(2*v-1)*taper;
        const xx=x-w*(b[1]-a[1])/len,yy=y+w*(b[0]-a[0])/len;
        return [xx,yy,garmentZ(xx,yy)+.0035];
      },print,torsoRig,false,true);
    };
    stroke([[-.112,2.032],[-.136,1.91],[-.147,1.76],[-.15,1.67]],.027);
    stroke([[-.219,1.957],[-.23,2.019],[-.179,2.074],[-.069,2.091],[.045,2.058],[.147,1.991],[.202,1.907],[.211,1.826],[.167,1.753],[.075,1.711],[-.057,1.709],[-.176,1.751],[-.215,1.793],[-.18,1.832],[-.076,1.849],[.027,1.834],[.073,1.801],[.045,1.776]],.018);
  });
  variant("hat",["round ears","rose ears"],()=>{
    cord("headband",Array.from({length:21},(_,i)=>{
      const a=i*Math.PI/20;return [.414*Math.cos(a),.025+.472*Math.sin(a),-.045];
    }),.028,ink,skinHead);
    for(const s of sides)ball("round-ear",s*.367,.459,-.046,.398,.405,.109,ink,skinHead);
  });
  variant("hat",["stitch ears"],()=>{
    const blue=m("stitch-ear-blue","#417fc3",.18), inner=m("stitch-ear-pink","#e7a0c7",.19),edge=m("stitch-ear-edge","#295895",.16);
    cord("stitch-headband",Array.from({length:25},(_,i)=>{
      const a=i*Math.PI/24;return [.414*Math.cos(a),.025+.472*Math.sin(a),-.045];
    }),.043,blue,skinHead);
    for(const s of sides){
      const outer=ball("stitch-ear-outer",s*.575,.60,-.025,.235,.72,.145,edge,skinHead);outer.rotation.z=-s*1.04;
      const shell=ball("stitch-ear-shell",s*.575,.61,.005,.213,.684,.145,blue,skinHead);shell.rotation.z=-s*1.04;
      const lining=ball("stitch-ear-inner",s*.576,.61,.078,.145,.545,.036,inner,skinHead);lining.rotation.z=-s*1.04;
    }
  });
  variant("hat",["rose ears"],()=>{
    for(const s of sides)ball("bow-wing",s*.095,.505,.095,.166,.15,.083,capeMat,skinHead).rotation.z=s*.2;
    ball("bow-knot",0,.505,.115,.082,.09,.08,gold,skinHead);
  });
  variant("hat",["navy cap","red cap","green cap"],()=>{
    loft("cap-crown",[[.245,.415,.407,0,0],[.30,.412,.411,0,0],[.45,.321,.327,0,0],[.54,.19,.19,0,0],[.58,.002,.002,0,0]],cap,skinHead,null,36,20);
    ball("visor",0,.266,.354,.696,.047,.518,cap,skinHead).rotation.x=.12;
    for(let i=0;i<6;i++){
      const a=(i+.5)*Math.PI/3;
      cord("panel-stitch",[[.414,.264],[.409,.323],[.325,.45],[.194,.54],[.018,.58]].map(([r,y])=>[r*Math.sin(a),y,r*Math.cos(a)]),.004,coatEdge,skinHead);
    }
    cord("brim-stitch",Array.from({length:17},(_,i)=>{
      const a=(i-8)*.17;return [.314*Math.sin(a),.286-.027*Math.cos(a),.354+.235*Math.cos(a)];
    }),.004,shirt,skinHead);
    ball("button",0,.579,0,.072,.045,.072,cap,skinHead);
    ball("badge",0,.375,.39,.098,.1,.022,gold,skinHead).rotation.x=-.5;
  });
  for(const style of ["round","square","sunglasses"])variant("glasses",[style],()=>{
    const frame=style==="round"?gold:ink;
    if(studio){
      cord("bridge",[[-.041,.048,.356],[0,.068,.358],[.041,.048,.356]],.008,frame,skinHead);
      for(const s of sides){
        const curve=x=>style==="square"?Math.sign(x)*Math.sqrt(Math.abs(x)):x;
        cord("rim",Array.from({length:41},(_,i)=>{
          const a=i*Math.PI/20,v=curve(Math.cos(a));
          return [s*(.146+.111*v),.043+.091*curve(Math.sin(a)),.333-.022*v];
        }),.009,frame,skinHead);
        cord("temple-arm",[[s*.257,.053,.312],[s*.32,.052,.244],[s*.373,.04,.109],[s*.388,.01,-.023]],.008,frame,skinHead);
        if(style==="sunglasses")ball("lens",s*.146,.043,.333,.227,.185,.021,ink,skinHead).rotation.y=s*.196;
      }
      return;
    }
    cord("bridge",[[-.045,.115,.388],[0,.132,.395],[.045,.115,.388]],.009,frame,skinHead);
    for(const s of sides){
      const curve=x=>style==="square"?Math.sign(x)*Math.sqrt(Math.abs(x)):x;
      cord("rim",Array.from({length:33},(_,i)=>{
        const a=i*Math.PI/16;return [s*(.155+.118*curve(Math.cos(a))),.092+.096*curve(Math.sin(a)),.386-.012*Math.cos(a)];
      }),.011,frame,skinHead);
      cord("temple-arm",[[s*.272,.108,.374],[s*.354,.106,.21],[s*.391,.075,0]],.009,frame,skinHead);
      if(style==="sunglasses")ball("lens",s*.155,.092,.386,.24,.2,.024,ink,skinHead).rotation.y=s*.1;
    }
  });
  variant("bottoms",["skirt"],()=>{
    const skirt=loft("skirt",[[.855,.424,.32,0,0],[1.12,.376,.248,0,0],[1.305,.345,.207,0,0],[1.365,.32,.20,0,0]],pants,legs,(x,y,z,a)=>{
      const pleat=1+.035*Math.cos(16*a)*(1.37-y);
      return [x*pleat,y,z*pleat];
    });
    skirt.material.backFaceCulling=false;
  });
  for(const s of sides){
    variant("bottoms",["shorts"],()=>{
      const i=s<0?0:1;
      const shorts=loft("shorts",studio?[[-.476,.155,.159,s*.026,0],[-.466,.162,.166,s*.026,0],[-.444,.161,.165,s*.026,0],
        [-.433,.157,.161,s*.025,0],[-.28,.169,.171,s*.016,0],[0,.178,.175,0,0],[.089,.141,.142,0,0]]:
        [[-.476,.157,.16,s*.026,0],[-.44,.161,.165,s*.026,0],[-.28,.178,.178,s*.016,0],[0,.181,.175,0,0],[.089,.141,.142,0,0]],pants,legPivots[i]);
      if(studio){
        const v=shorts.getVerticesData(B.VertexBuffer.PositionKind),colors=new Float32Array(v.length/3*4);
        for(let k=0;k<v.length;k+=3){
          const x=v[k],y=v[k+1],z=v[k+2],seam=Math.max(0,s*x/.16);
          const cuff=.09*Math.exp(-(((y+.445)/.013)**2)),edge=.045*seam**8*Math.exp(-((z/.038)**2));
          const q=1-cuff-edge,off=k/3*4;colors.set([q,q*.998,q*.994,1],off);
        }
        shorts.setVerticesData(B.VertexBuffer.ColorKind,colors);
        bindLimb(shorts,kneePivots[i],-.548);
      }
    });
    if(!studio)variant("beard",["moustache","full beard","goatee"],()=>sweep("moustache",[[0,-.103,.352,.014],[s*.048,-.109,.343,.028],[s*.103,-.125,.302,.021],[s*.138,-.16,.268,.005]],hair,skinHead));
    variant("bottoms",["cargo trousers"],()=>{
      box("cargo-pocket",s*.144,-.29,0,.063,.219,.208,pantsEdge,legPivots[s<0?0:1]);
      box("cargo-flap",s*.154,-.221,0,.066,.075,.22,pants,legPivots[s<0?0:1]);
    });

    variant("outfitStyle",["hoodie"],()=>cord("drawstring",[[s*.093,2.245,.155],[s*.1,2.146,frontAt(.1,2.146,.02)],[s*.08,1.963,frontAt(.08,1.963,.02)]],.009,shirt,torsoRig));
  }
  variant("outfitStyle",["hoodie"],()=>ball("hood",0,2.177,-.147,.646,.337,.409,coatEdge,torsoRig));
  variant("outfitStyle",["varsity"],()=>{
    if(studio){
      studio.varsityDetail({loft,ball,surface,torsoRig,elbowPivots,frontAt,shirt,gold,coatEdge});
      studio.backCrest({B,scene,add,material:m,torso,torsoRig,frontSampler});
    }
    const zipper=m("zipper","#c7c8c0",.21,75),crest=m("crest","#e8c67d",.02,35);
    const collar=loft("varsity-collar",[[2.260,.270,.182,0,0],[2.281,.219,.164,0,0],[2.304,.174,.148,0,0],[2.333,.158,.138,0,.006],[2.339,.153,.133,0,.006]],coatEdge,torsoRig,null,40,12);
    collar.material.backFaceCulling=false;
    loft("collar-stripe",[[2.316,.166,.148,0,.005],[2.322,.163,.145,0,.006],[2.328,.162,.142,0,.006]],shirt,torsoRig,null,40,10);
    const track=surface("zip-tape",32,7,(u,v)=>{
      const y=mix(1.32,2.248,u),x=(v-.5)*.028;
      return [x,y,frontAt(x,y,.007)];
    },coatEdge,torsoRig,false,true);
    track.material.backFaceCulling=false;
    if(!studio)cord("zip",Array.from({length:19},(_,i)=>{const y=1.32+i*.051;return [0,y,frontAt(0,y,.011)]}),.0043,zipper,torsoRig);
    if(!studio)box("zip-pull",.009,2.176,frontAt(.009,2.176,.017),.024,.050,.009,zipper,torsoRig);
    // A stitched, flat three-tower crest instead of oversized gold blocks.
    crest.backFaceCulling=false;
    crest.emissiveColor=new B.Color3(.10,.075,.035);
    if(!studio)for(const i of [-1,0,1]){
      const x=-.18+i*.028;
      pocketPanel("crest-tower",x,2.006+(i===0?.009:0),.025,i===0?.073:.047,crest,.001);
    }
    for(const s of sides){
      const points=[[.145,1.49],[.205,1.55],[.255,1.62]];
      if(studio){
        // Proper welt pocket surface and edge piping that follow the
        // actual fitted jacket. The gold castle and current navy/cream
        // Varsity identity, snap placement and wardrobe ID are retained.
        const pocketPoint=(t,v,offset)=>{const x=s*(.142+.118*t+.008*Math.sin(Math.PI*t)),y=1.484+.137*t,dx=s*(v-.5)*.029,dy=-(v-.5)*.020;return[x+dx,y+dy,frontAt(x+dx,y+dy,offset)];};
        surface("varsity-welt-pocket",12,4,(u,v)=>pocketPoint(u,v,.0085),coatEdge,torsoRig,false,true);
        for(const side of [0,1])cord("varsity-pocket-piping",Array.from({length:13},(_,i)=>pocketPoint(i/12,side,.0105)),side?.0035:.0028,side?shirt:coatEdge,torsoRig);
      }else{
        cord("trim",points.map(([x,y])=>[s*x,y,frontAt(x,y,.009)]),.008,coatEdge,torsoRig);
        cord("trim-stitch",points.map(([x,y])=>[s*x,y+.009,frontAt(s*x,y+.009,.009)]),.0028,shirt,torsoRig);
      }
    }
  });
  variant("outfitStyle",["breton"],()=>{
    for(let i=0;i<9;i++){
      const stripe=surface("stripe",3,48,(u,v)=>{
        const y=1.39+i*.093+.034*u,[rx,rz,,cz]=sample(jacketProfile,y);
        return [(rx+.006)*Math.cos(v*6.283),y,cz+(rz+.006)*Math.sin(v*6.283)];
      },shirt,torsoRig);
    }
  });
  groups.crop=[temples];
  groups.ponytail=studio?[]:[part,locks("pony",strands(9,(i,t)=>{
    const a=t*5.8;
    return [[0,.242,-.302,.048],[.047*Math.cos(a),.21,-.43+.05*Math.sin(a),.043],[.095*Math.cos(a),-.054,-.498+.08*Math.sin(a),.065],[.081*Math.cos(a),-.406,-.473+.076*Math.sin(a),.057],[.11*Math.cos(a),-.652+.041*Math.sin(i),-.574,.003]];
  }))];
  groups.bob=studio?[]:[part,cascade("bob",.618,false)];
  groups["side part"]=studio?[]:[temples,locks("part",strands(9,(i,t)=>[
    [.19,.305+.09*t,.21-.09*t,.016],[.094,.34+.112*t,.309-.15*t,.044],
    [-.103,.292+.18*t,.343-.16*t,.05],[-.26,.207+.171*t,.268-.137*t,.045],
    [-.348,.056+.17*t,.139-.11*t,.003]
  ]))];
  groups["twin buns"]=[part];
  for(const s of sides)groups["twin buns"].push(ball("double-bun",s*.295,.315,-.232,.317,.314,.325,hair,skinHead));
  groups["curly bob"]=studio?[]:[curls,cascade("bob-wave",.612,true)];
  groups["long curls"]=studio?[]:[curls,cascade("wave",.971,true)];
  if(studio?.groomedStyles){
    const groomed=studio.groomedStyles(locks,scalpPoint);
    for(const mesh of groomed["layered waves"]||[])mesh.setEnabled(false);
    Object.assign(groups,groomed);
    groups["layered waves"]=[];
  }
  const builtPortraitHair=new Set();
  // On a phone retain only the two most recently selected authored
  // hairstyles. A fitting-room user can cycle all styles without retaining
  // every GPU vertex buffer; the shared packed CPU asset remains reusable.
  const compactPortraitCache=!!globalThis.window?.matchMedia?.("(pointer:coarse)")?.matches;
  const lowerHairMotion=new Map();
  function ensurePortraitHair(style){
    if(!studio||!PORTRAIT_HAIR_STYLES.includes(style))return;
    if(builtPortraitHair.has(style)){
      builtPortraitHair.delete(style);builtPortraitHair.add(style);return;
    }
    if(compactPortraitCache&&builtPortraitHair.size>=2){
      const oldest=builtPortraitHair.values().next().value;
      for(const mesh of groups[oldest]||[]){
        if(mesh.metadata?.portraitHair!==oldest)continue;
        // The action manager is shared with all parts of a remote player.
        // Disposing a cached hair part must not dispose that shared picker.
        mesh.actionManager=null;lowerHairMotion.delete(mesh);const i=meshes.indexOf(mesh);if(i>=0)meshes.splice(i,1);mesh.dispose(false,false);
      }
      groups[oldest]=[];builtPortraitHair.delete(oldest);
    }
    builtPortraitHair.add(style);
    const peerAction=root.getChildMeshes().find(m=>m.isPickable&&m.actionManager)?.actionManager;
    const parts=buildPortraitHair({B,scene,skinHead,hair,add,simple:simple||!!globalThis.window?.matchMedia?.("(pointer:coarse)")?.matches,style});
    for(const mesh of parts){if(peerAction){mesh.isPickable=true;mesh.actionManager=peerAction;}if(!simple){const motion=attachHairMotion(B,scene,mesh,style);if(motion)lowerHairMotion.set(mesh,motion);}}
    // Reuse the short temples with classic only. Other styles already
    // carry their own continuous crown and lower fall.
    for(const mesh of groups[style]||[])mesh.setEnabled(false);
    groups[style]=style==="classic"||style==="side part"?[temples,...parts]:parts;
  }
  root.scaling.set(simple?.84:.83,simple?1:.965,simple?.93:.94);
  skinHead.position.y=2.59;
  let championHat=null,pirateHat=null,mainStreetCollection=null,fantasyCollection=null,sorcererFleece=null,sorcererGender=null,vintageTee=null,vintageGender=null,vintageCotton=null;
  function dress(a){
    const wearsChampion=a.hat===FIREWORKS_CHAMPION_HAT_STYLE,championHair=wearsChampion&&CHAMPION_HAIR_STYLES.includes(a.hairStyle);
    const hardPortraitHat=(a.hat?.endsWith("cap")||a.hat==="safari"||a.hat===PIRATE_TREASURE_HAT_STYLE||a.hat===FIREWORKS_CHAMPION_HAT_STYLE||isMotorsHat(a.hat)||isFantasyHardHat(a.hat));
    // Restore base meshes/material assignments before ordinary wardrobe
    // logic applies a new look. Only build special pieces when first worn.
    mainStreetCollection?.reset();fantasyCollection?.reset();
    face.apply(a);
    textile(pants,a.bottoms==="jeans"?denim:wool);
    textile(pantsEdge,a.bottoms==="jeans"?denim:rib,.023);
    if(studio){
      const buzz=a.hairStyle==="buzz cut",fade=a.hairStyle==="taper fade",portrait=PORTRAIT_HAIR_STYLES.includes(a.hairStyle),hardHat=hardPortraitHat;
      hairCap.setEnabled(a.hairStyle!=="bald"&&(!portrait||hardHat)&&!championHair);
      hairCap.scaling.set(buzz?.936:fade?.956:1,buzz?.945:fade?.974:1,buzz?.944:fade?.967:1);
    }
    for(const slot of slots)for(const part of slot.parts)part.setEnabled(slot.values.includes(a[slot.key]));
    if(wearsChampion&&!championHat){
      championHat=buildFireworksChampionHat(B,scene,skinHead,{simple});
      // Material-batched meshes are parented to the same animated head.
      // Bubble the existing peer pick action to meshes created on a later look.
      const peerAction=root.getChildMeshes().find(m=>m.isPickable&&m.actionManager)?.actionManager;
      for(const mesh of championHat.meshes){
        if(peerAction){mesh.isPickable=true;mesh.actionManager=peerAction;}
        meshes.push(mesh);
      }
    }
    championHat?.setEnabled(wearsChampion);
    const wearsPirate=a.hat===PIRATE_TREASURE_HAT_STYLE,wearsMotorsHat=isMotorsHat(a.hat),wearsFantasyHat=isFantasyHat(a.hat);
    if(wearsPirate&&!pirateHat){
      pirateHat=buildPirateTreasureHat(B,scene,skinHead,{simple});
      const peerAction=root.getChildMeshes().find(m=>m.isPickable&&m.actionManager)?.actionManager;
      for(const mesh of pirateHat.meshes){
        if(peerAction){mesh.isPickable=true;mesh.actionManager=peerAction;}
        meshes.push(mesh);
      }
    }
    pirateHat?.setEnabled(wearsPirate);
    iris.diffuseColor=color(({blue:"#457cb1",green:"#437449",brown:"#603823",grey:"#758391"})[a.eyes]||"#876338");
    cap.diffuseColor=color({"backwards cap":"#225193","red cap":"#b33042","green cap":"#216358"}[a.hat]||"#213964");
    const footwear=Object.hasOwn(footwearParts,a.shoes)?a.shoes:"trainers";
    for(const [name,parts] of Object.entries(footwearParts))for(const part of parts)part.setEnabled(name===footwear);
    sole.diffuseColor=color(a.shoes==="boots"?"#211c1b":"#d9d5c9");
    const wearsSorcerer=a.outfitStyle===SORCERER_FLEECE_STYLE,wearsVintage=a.outfitStyle===VINTAGE_TEE_STYLE,wearsTee=wearsVintage||a.outfitStyle==="letter";
    if(wearsVintage&&!vintageCotton){vintageCotton=m("vintage-cotton","#f5f2e9",.012,32);vintageCotton.emissiveColor.set(.048,.045,.040);}
    const casual=wearsSorcerer||wearsVintage||["letter","varsity","hoodie","breton","sweater"].includes(a.outfitStyle);
    for(const mesh of meshes){
      if(/^avatar-(shirt-inset|linen-collar|folded-lapel|lapel-piping|brass-button|pocket-|jacket-side)/.test(mesh.name))mesh.setEnabled(!casual);
      if(mesh.name==="avatar-tailored-jacket"){mesh.setEnabled(!wearsSorcerer&&!wearsVintage);mesh.material=coat;}
      if(mesh.name==="avatar-upper-arm"){mesh.setEnabled(!wearsTee&&!wearsSorcerer);mesh.material=a.outfitStyle==="varsity"?shirt:coat;}
      if(/^avatar-(cuff|jacket-hem)/.test(mesh.name))mesh.setEnabled(!wearsTee&&!wearsSorcerer);
      if(["avatar-ringer","avatar-tee-trim"].includes(mesh.name))mesh.material=wearsVintage?vintageCotton:shirt;
      if(mesh.name==="avatar-shirt-tail"&&wearsVintage)mesh.setEnabled(false);
      if(mesh.name==="avatar-tee-sleeve")mesh.material=wearsVintage?vintageCotton:coat;
      if(mesh.name==="avatar-cuff-button")mesh.setEnabled(!wearsSorcerer&&!wearsVintage&&!["letter","varsity","hoodie","breton","sweater"].includes(a.outfitStyle));
      if(mesh.name==="avatar-thigh")mesh.material=["shorts","skirt"].includes(a.bottoms)?skin:pants;
      if(mesh.name==="avatar-trouser-crease")mesh.setEnabled(a.bottoms==="chinos");
      if((hardPortraitHat&&!wearsChampion)&&(/^avatar-(swept-quiff|swept-lock|part|soft-curl|high-curls|swept-coil|textured-tousle|double-bun|hair-bun|bun-wrap|groom-)/.test(mesh.name)||mesh.metadata?.crown))mesh.setEnabled(false);
      if(mesh.metadata?.hatOnly&&!hardPortraitHat)mesh.setEnabled(false);
      if(wearsChampion&&(/^avatar-(high-curls|swept-coil|textured-tousle|double-bun|hair-bun|bun-wrap|groom-)/.test(mesh.name)||mesh.metadata?.crown))mesh.setEnabled(false);
      if(mesh.metadata?.championOnly)mesh.setEnabled(wearsChampion&&mesh.metadata.portraitHair===a.hairStyle);
    }
    if(!mainStreetCollection&&(MOTORS_TOPS.includes(a.outfitStyle)||MOTORS_BOTTOMS.includes(a.bottoms)||wearsMotorsHat)){
      mainStreetCollection=createMainStreetCollection({B,scene,meshes,simple,studio,torso,torsoRig,legs,hips,skinHead,armPivots,elbowPivots,legPivots,kneePivots,skin,coat,coatEdge,pants,pantsEdge,shirt,loft,surface,ball,cord,node,bindLimb,frontAt,frontSampler,add,material:m});
    }
    mainStreetCollection?.dress(a);
    if(!fantasyCollection&&(FANTASY_TOPS.includes(a.outfitStyle)||FANTASY_BOTTOMS.includes(a.bottoms)||wearsFantasyHat)){
      fantasyCollection=createFantasyCollection({B,scene,meshes,simple,studio,torso,torsoRig,legs,hips,skinHead,armPivots,elbowPivots,legPivots,kneePivots,skin,coat,coatEdge,pants,pantsEdge,shirt,loft,surface,ball,cord,node,bindLimb,frontAt,frontSampler,add,material:m});
    }
    fantasyCollection?.dress(a);
  }
  // Character-specific soft daylight fill keeps the facial features readable outdoors.
  const fill=new B.HemisphericLight("explorer-soft-fill",new V(0,.65,1),scene);
  fill.diffuse=new B.Color3(.91,.95,1);fill.groundColor=new B.Color3(.23,.19,.17);
  fill.intensity=.32;fill.includedOnlyMeshes=meshes;
  // Joint-space measurements match the mesh pivots. The shoe rotates about
  // the ankle, independently of the shin. Sample both ends of the sole.
  const thigh=.548,calf=.54,hipHeight=1.29,tau=2*Math.PI;
  const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
  const soleDepth=pitch=>{
    const c=Math.cos(pitch),s=Math.sin(pitch);
    let depth=0;
    for(const [y,toe,heel] of soleRings)depth=Math.max(depth,y*c+(s>0?toe:heel)*s);
    return depth;
  };
  let clock=0,stride=0,travel=0,sprint=0,flight=0;
  let waveTime=2.25;
  function wave(){
    if(waveTime>=2.25)waveTime=0;
  }
  let previousY=0,airTime=0,landTime=1,impact=0,lean=0;
  function syncPoseJoints(){
    // Meet-and-greet emotes rotate torsoRig (rather than the common spine).
    // Copy that transform to the head's unscaled parent every pose frame.
    headFollow.position.copyFrom(torsoRig.position);
    headFollow.rotation.copyFrom(torsoRig.rotation);
    mainStreetCollection?.sync();fantasyCollection?.sync();
    for(const {bend,joint,waist} of limbBones){
      bend.setRotation(new V(joint.rotation.x,0,0),B.Space.LOCAL);
      if(waist)waist.setRotation(new V(-joint.parent.rotation.x,0,0),B.Space.LOCAL);
    }
  }
  function updatePose(dt=0,speed=0,running=false,airborne=false,turn=0,seatHeight=null){
    clock+=dt;
    waveTime=Math.min(2.25,waveTime+dt);
    const ease=1-Math.exp(-dt*15);
    // Compress the knees on landing and return to the standing height.
    // Only actual airborne time feeds the compression, independent of FPS.
    if(airborne){
      airTime+=dt;
      landTime=1;
    }else{
      if(airTime>0){landTime=0;impact=Math.min(1,airTime/.29);airTime=0;}
      landTime+=dt;
    }
    const settle=studio&&landTime<.29?impact*Math.sin(landTime/.29*Math.PI)**2:0;
    lean+=(turn-lean)*(1-Math.exp(-dt*16));
    const descending=airborne&&player.position.y<previousY;
    previousY=player.position.y;
    const moving=Math.min(1,speed/2);
    travel+= (moving-travel)*ease;
    sprint+=((running?1:0)-sprint)*ease;
    flight+=((airborne?1:0)-flight)*(1-Math.exp(-dt*24));
    const cycle=mix(3.76,5.25,sprint);
    stride=(stride+dt*speed/cycle*(1-flight))%1;
    const wave=Math.sin(tau*stride),walk=travel*(1-flight);
    const breath=Math.sin(clock*2.15)*(1-travel);
    const blink=Math.max(0,1-Math.abs((clock%4.37)-3.28)/.094);
    for(const lid of lids)lid.scaling.y=1-.97*blink;
    torsoRig.scaling.y=1+.003*breath;
    const twist=wave*walk;
    spine.rotation.set(.019*walk+.126*sprint*walk+.075*flight,-.103*twist,.021*walk*Math.cos(tau*stride));
    hips.rotation.y=.042*twist;
    skinHead.position.y=(simple?2.556:2.521)+.007*breath;
    skinHead.rotation.y=.059*Math.sin(clock*1.25)*(1-travel)+.08*twist;
    skinHead.rotation.x=.012*breath-.77*spine.rotation.x;
    if(studio){
      face.pose(clock,walk,flight,breath);
      puff.pose(clock,twist,walk,sprint,flight);
      for(const motion of lowerHairMotion.values())motion.pose(clock,walk,sprint,flight,lean,twist);
      const shift=(1-travel)*(1-flight)*Math.sin(clock*1.19);
      spine.rotation.z+=.031*shift-.056*lean;
      spine.rotation.x+=.129*settle;
      spine.rotation.y+=.1*lean;
      skinHead.rotation.y+=.14*lean;
      skinHead.rotation.x-=.09*settle;
      spine.rotation.y+=.063*shift;
      skinHead.rotation.z-=.019*shift;
      skinHead.rotation.y-=.046*shift;
    }
    const dip=Math.sin(tau*stride)**2;
    const height=mix(1.289,mix(1.243-.087*dip,1.15+.108*dip,sprint),walk)-.104*settle;
    root.position.y=(height-hipHeight)*legScale*root.scaling.y;
    let lowest=Infinity;
    root.position.x=-.027*walk*Math.cos(tau*stride);
    for(let i=0;i<2;i++){
      const side=i?1:-1;
      const phase=(stride+i*.5)%1;
      const swing=Math.sin(phase*tau);
      const half=mix(.165,.112,sprint);
      // Heel strike, stance, push-off and recovery. The ankle travels
      // backwards at ground speed during the central support interval.
      const t=phase<.5?phase:phase-1;
      const support=mix(.239,.116,sprint);
      const recovery=clamp((phase-support)/(1-2*support),0,1);
      const lift=Math.sin(Math.PI*recovery)**2;
      const pitch=travel*(.54*smooth((phase-.09)/.22)*(1-smooth((phase-.35)/.31))
        -.19*smooth((phase-.6)/.14)*(1-smooth((phase-.75)/.17)));
      const reach=cycle/root.scaling.z;
      const contact=-reach*t;
      const arc=-reach*half*Math.sin(phase*tau)/Math.sin(half*tau);
      const path=mix(contact,arc,smooth((Math.abs(t)-half+.05)/.10));
      // Round the reversal at the end of each step before the knee locks.
      const limit=.17+.112*sprint;
      const targetZ=travel*(Math.abs(path)<.396?path:
        Math.sign(path)*(.396+limit*Math.tanh((Math.abs(path)-.396)/limit)));
      const clearance=travel*lift*(.125+.27*sprint)*(1+.67*Math.cos(recovery*Math.PI));
      const depth=soleDepth(pitch);
      const down=height-depth-clearance;
      const length=Math.min(thigh+calf,Math.hypot(down,targetZ));
      const knee=Math.acos(clamp((length*length-thigh*thigh-calf*calf)/(2*calf*thigh),-1,1));
      const hip=-Math.atan2(targetZ,down)-Math.atan2(calf*Math.sin(knee),thigh+calf*Math.cos(knee));
      const l=legPivots[i],k=kneePivots[i],arm=armPivots[i],elbow=elbowPivots[i];
      const extend=studio&&descending?smooth(1-player.position.y/.85):0;
      l.rotation.x=mix(hip,mix(i?.18:-.91,-.14,extend),flight);
      l.rotation.z=side*(.052-.048*travel);
      k.rotation.x=mix(knee,mix(i?.91:.77,.29,extend),flight);
      ankles[i].rotation.x=mix(pitch-hip-knee,-.27+.12*extend,flight);
      const ankleDrop=thigh*Math.cos(l.rotation.x)+calf*Math.cos(l.rotation.x+k.rotation.x);
      lowest=Math.min(lowest,height-ankleDrop-depth);
      // Opposite shoulder leads the advancing leg. Elbows stay soft.
      arm.rotation.x=mix(.113+.026*breath+walk*(.12+.19*sprint-swing*(.42+.27*sprint)),i?-.85:.31,flight);
      arm.rotation.z=side*(.025+.012*breath+.034*walk+.2*flight);
      elbow.rotation.x=-.235-walk*(.22+.69*sprint+.095*swing)-.36*flight;
      if(studio){
        const rest=(1-walk)*(1-flight);
        const gesture=Math.sin(clock*1.19+side*.67);
        arm.rotation.x+=rest*(side*.043+.025*gesture)-.29*settle;
        arm.rotation.z+=side*rest*(.019+.019*gesture);
        elbow.rotation.x-=rest*(.05+side*.041);
      }
      wrists[i].rotation.x=.05*breath+.097*walk*Math.cos(phase*tau);
      wrists[i].rotation.y=-side*(.22+.14*walk);
      grips[i].rotation.z=-side*(.07+.14*walk+.43*walk*sprint);
    }
    // Keep one shoe planted while walking. Running retains a flight phase.
    root.position.y-=legScale*root.scaling.y*lowest*(1-sprint)*(1-flight);
    if(result.counterPose){
      root.position.y=0;
      armPivots[0].rotation.set(0,0,0);
      elbowPivots[0].rotation.x=-Math.PI/2+.144;
      wrists[0].rotation.set(0,Math.PI/2,-.32);
      grips[0].rotation.z=0;
    }
    // Keep the feet and the counter hand planted. The free arm raises,
    // the wrist leads two sweeps, then the shoulder settles last.
    const greet=smooth(waveTime/.38)*smooth((1.93-waveTime)/.39)*(1-flight);
    const lift=greet*(1-sprint*walk);
    const sweep=Math.sin((waveTime-.45)*Math.PI*3.88)*lift;
    const arm=armPivots[1],elbow=elbowPivots[1],hand=wrists[1];
    arm.rotation.x=mix(arm.rotation.x,-1.34,lift);
    arm.rotation.y=lift*.84+.106*sweep;
    arm.rotation.z=mix(arm.rotation.z,.08,lift)+.175*sweep;
    elbow.rotation.x=mix(elbow.rotation.x,-1.84,lift)-.138*sweep;
    hand.rotation.y=mix(hand.rotation.y,-.73,lift);
    hand.rotation.z=-.37*sweep;
    hand.rotation.x+=.12*lift-.23*sweep;
    grips[1].rotation.z+=.24*lift;
    spine.rotation.y-=.075*lift;
    skinHead.rotation.z=-.097*lift+(studio?skinHead.rotation.z:0);
    skinHead.rotation.x+=.094*Math.sin(Math.PI*2*waveTime)*lift;
    // The player stays on the ground plane; the articulated rig lowers its
    // hips onto the seat surface. The thigh/knee joints bend, not the mesh.
    if(Number.isFinite(seatHeight)){
      root.position.set(0,seatHeight+.135-hipHeight*legScale*root.scaling.y,0);
      spine.rotation.set(.035,0,.006*breath);
      hips.rotation.y=0;
      for(let i=0;i<2;i++){
        const side=i?1:-1;
        legPivots[i].rotation.set(-Math.PI/2+.055,0,side*.055);
        kneePivots[i].rotation.x=1.56;
        ankles[i].rotation.x=-.025;
        armPivots[i].rotation.set(-.52,0,side*.065);
        elbowPivots[i].rotation.x=-.56;
        wrists[i].rotation.set(.10,side*.1,0);
        grips[i].rotation.z=-side*.05;
      }
    }
    syncPoseJoints();
  }
  const result={wave,syncPoseJoints,ensurePortraitHair,canSit:true,simple,neck,ankles,wrists,grips,dress,root,updatePose,head:skinHead,torsoRig,torso,hips,armPivots,legPivots,elbowPivots,kneePivots,meshes,groups,outfits,materials:{nails,skin,complexion,inner,hair,brow,coat,coatEdge,pants,pantsEdge,lip,mouth,shirt},fill};
  if(lanyardRoot)result.setLanyard=visible=>lanyardRoot.setEnabled(!!visible);
  result.apply=avatar=>{
    applyExplorerAppearance(result,avatar);
    if(studio)studio.fitBody(result,avatar);
    // Lazy bespoke fleece is cloned AFTER the body-tailoring pass. Its
    // baked embroidery and seam meshes therefore conform to the exact
    // current fitted body; rebuild only when the tailored gender changes.
    if(avatar.outfitStyle===SORCERER_FLEECE_STYLE){
      if(!sorcererFleece||sorcererGender!==avatar.gender){
        sorcererFleece?.dispose();sorcererGender=avatar.gender;
        sorcererFleece=buildSorcererFleece({B,scene,root,torso,torsoRig,armPivots,elbowPivots,meshes,loft,surface,cord,box,frontSampler,simple});
      }
      sorcererFleece.setEnabled(true);
    }else sorcererFleece?.setEnabled(false);
    if(avatar.outfitStyle===VINTAGE_TEE_STYLE){
      if(!vintageTee||vintageGender!==avatar.gender){
        vintageTee?.dispose();vintageGender=avatar.gender;
        vintageTee=buildVintageTeePrint({B,scene,root,torsoRig,meshes,loft,surface,frontSampler,cotton:vintageCotton,simple,feminine:avatar.gender==="female"});
      }
      vintageTee.setEnabled(true);
    }else vintageTee?.setEnabled(false);
  };
  result.apply(appearance);updatePose();
  return result;
}

export function applyExplorerAppearance(p,a) {
  const C=BABYLON.Color3, c=x=>C.FromHexString(x);
  const s=c(a.skin),h=c(a.hair),o=c(a.outfit),t=c(a.trousers);
  const tint=(base,r,g,b)=>new C(Math.min(1,base.r*r),Math.min(1,base.g*g),Math.min(1,base.b*b));
  const m=p.materials;
  m.nails.diffuseColor=tint(s,1.075,1.012,1.01);
  m.skin.diffuseColor=s.scale(.90);m.skin.emissiveColor=s.scale(.13);m.inner.diffuseColor=tint(s,.73,.58,.57);
  m.complexion.diffuseColor=s.scale(.88);m.complexion.emissiveColor=s.scale(.181);
  m.lip.diffuseColor=tint(s,.89,.715,.69);m.mouth.diffuseColor=tint(s,.49,.36,.34);
  m.hair.diffuseColor=h;m.brow.diffuseColor=tint(h,.78,.78,.78);
  m.coat.diffuseColor=o;m.coatEdge.diffuseColor=tint(o,.81,.85,.90);
  m.pants.diffuseColor=t;m.pantsEdge.diffuseColor=tint(t,.77,.8,.84);
  // New authored hairstyles are generated only when selected.
  p.ensurePortraitHair?.(a.hairStyle);
  // Shared details can be members of multiple hair options; enable their union exactly once.
  const activeHair=new Set(p.groups[a.hairStyle]||p.groups.classic);
  new Set(Object.values(p.groups).flat()).forEach(mesh=>mesh.setEnabled(activeHair.has(mesh)));
  Object.entries(p.outfits).forEach(([key,parts])=>parts.forEach(mesh=>mesh.setEnabled(key===a.outfitStyle)));
  const feminine=a.gender==="female";
  p.torsoRig.scaling.x=feminine?.982:1;
  p.hips.scaling.set(feminine?.99:.981,1,.945);
  p.head.scaling.set((feminine?.617:.644)*(a.face==="round"?1.09:a.face==="angular"?.96:a.face==="heart"?.95:a.face==="adventurer"?1.055:1),a.face==="angular"?.675:a.face==="round"?.619:a.face==="heart"?.665:a.face==="charming"?.635:.649,.652);
  if(!p.simple)p.head.scaling.scaleInPlace(.874);
  p.dress(a);
  p.armPivots.forEach((arm,i)=>{arm.position.x=(i===0?-1:1)*(feminine?.376:.392);arm.position.y=2.132;});
}
