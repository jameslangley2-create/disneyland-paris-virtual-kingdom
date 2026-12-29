// Original Blender meshes, exported in joint-local coordinates by models/explorer.py.
// Read only the tightly packed position/index streams used by this asset. Keep
// the procedural rig available for slow connections and older cached builds.
async function loadExplorer(){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),3000);
  try{
    const response=await fetch(new URL("./models/explorer.glb?v=2",import.meta.url),{signal:controller.signal});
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
  }catch(error){console.warn("Using local explorer fallback",error);return {};}
  finally{clearTimeout(timer);}
}
const model=await loadExplorer();
const complexionMaps=new Map();
export function createExplorer(scene, player, appearance, simple = false) {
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
    hair=m("hair",appearance.hair,.115,45),
    coat=m("coat",appearance.outfit,.045), coatEdge=m("coat-edge",appearance.outfit,.065),
    pants=m("trousers",appearance.trousers,.035), pantsEdge=m("trouser-seam",appearance.trousers,.03),
    boot=m("boot-leather","#513c31",.14,48), sole=m("boot-sole","#27262a",.045),
    leather=m("leather","#79543d",.10), gold=m("brass","#d6ae69",.32,95),
    shirt=m("linen","#f3e7d6",.035), eye=m("eye-ivory","#fff9ee",.16,75),
    iris=m("eye-iris","#477982",.24,92), pupil=m("eye-pupil","#182b33",.2),
    brow=m("brow",appearance.hair,.022), mouth=m("mouth","#90594f",.025),
    lip=m("lip","#c88c77",.045), capeMat=m("cape","#833b4a",.05);
  const meshes=[], limbBones=[];
  const add=(mesh, material,parent=root)=>{
    mesh.material=material; mesh.parent=parent; mesh.isPickable=false;
    meshes.push(mesh); return mesh;
  };
  const ball=(name,x,y,z,sx,sy,sz,material,parent=root,segments=24)=>{
    const a=add(B.MeshBuilder.CreateSphere("avatar-"+name,{diameter:1,segments:simple?12:Math.min(segments,24)},scene),material,parent);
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
    const positions=mesh.getVerticesData(B.VertexBuffer.PositionKind),indices=[],weights=[];
    for(let i=0;i<positions.length;i+=3){
      const t=clamp((y+.10-positions[i+1])/.20,0,1),w=t*t*(3-2*t);
      indices.push(0,1,0,0);weights.push(1-w,w,0,0);
    }
    mesh.setVerticesData(B.VertexBuffer.MatricesIndicesKind,indices);
    mesh.setVerticesData(B.VertexBuffer.MatricesWeightsKind,weights);
    mesh.numBoneInfluencers=2;mesh.skeleton=skeleton;
    limbBones.push({bend,joint});return mesh;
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
    if(!simple&&model[key]){
      const vd=new B.VertexData(),source=model[key];
      const mirror=profile[0][3]<0;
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
    return surface(name,simple?18:rows,simple?20:cols,(u,v)=>{
      const y=mix(profile[0][0],profile.at(-1)[0],u),[rx,rz,cx=0,cz=0]=sample(profile,y),a=v*Math.PI*2;
      const x=Math.max(.001,rx)*Math.cos(a),z=Math.max(.001,rz)*Math.sin(a);
      return detail?detail(x+cx,y,z+cz,a,rx,rz):[x+cx,y,z+cz];
    },material,parent);
  }
  // A smoothly tapered strand or piping follows an explicitly sculpted 3D centreline.
  function sweep(name,knots,material,parent=root,radial=12,squash=1){
    const samples=knots.map((k,i)=>[i/(knots.length-1),...k]);
    return surface(name,simple?12:Math.max(16,knots.length*7),simple?8:radial,(u,v)=>{
      const [x,y,z,r]=sample(samples,u),a=sample(samples,clamp(u-.003,0,1)),b=sample(samples,clamp(u+.003,0,1));
      const tangent=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      const reference=Math.abs(tangent.y)>.94?new V(1,0,0):new V(0,1,0);
      const axis=V.Cross(reference,tangent).normalize(),other=V.Cross(tangent,axis).normalize();
      const angle=v*Math.PI*2, rr=Math.max(.001,r);
      return [x+rr*(axis.x*Math.cos(angle)+other.x*Math.sin(angle)*squash),y+rr*(axis.y*Math.cos(angle)+other.y*Math.sin(angle)*squash),z+rr*(axis.z*Math.cos(angle)+other.z*Math.sin(angle)*squash)];
    },material,parent, true, true);
  }
  const cord=(name,points,r,material,parent=root)=>sweep(name,points.map(p=>[...p,r]),material,parent,8);
  // Repeating woven grain in garment UVs. One texture for all dyed fabric.
  const pixels=new Uint8Array(64*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const yarn=219+((x*17+y*31)%17)+((x+2*y)%5<3?18:0);
    pixels.set([yarn,yarn,yarn,255],4*(64*y+x));
  }
  const weave=B.RawTexture.CreateRGBATexture(pixels,64,64,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  weave.uScale=4;weave.vScale=3;
  for(const material of [coat,coatEdge,pants,pantsEdge,shirt])material.diffuseTexture=weave;
  const skinHead=node("head-rig",root,0,2.62,0);
  const torsoRig=node("torso-rig",root,0,0,0);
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
  function frontAt(x,y,offset=.012){
    const [rx,rz,,cz]=sample(jacketProfile,clamp(y,1.29,2.30));
    return cz+rz*Math.sqrt(Math.max(.03,1-(x/rx)**2))+offset;
  }
  const hips=loft("trouser-hips",[[1.095,.015,.015,0,0],[1.145,.236,.126,0,0],[1.21,.300,.163,0,0],[1.29,.327,.181,0,0],[1.39,.312,.19,0,0],[1.46,.025,.025,0,0]],pants,root);
  loft("neck",[[2.19,.125,.108,0,.006],[2.27,.15,.124,0,.006],[2.43,.131,.12,0,.006],[2.50,.038,.042,0,.006]],skin,torsoRig, null,32,20);
  const headProfile=[
    [-.355,.012,.016,0,.035],[-.325,.131,.12,0,.051],[-.268,.226,.214,0,.037],[-.182,.301,.274,0,.017],
    [-.08,.35,.32,0,0],[.035,.371,.335,0,-.006],[.155,.353,.34,0,-.012],[.27,.321,.302,0,-.018],
    [.355,.236,.224,0,-.023],[.405,.128,.135,0,-.026],[.425,.006,.012,0,-.026]];
  const gauss=(a,b,w,h)=>Math.exp(-((a/w)**2+(b/h)**2));
  const lids=[];
  const head=loft("head",headProfile,skin,skinHead,(x,y,z)=>{
    if(z>0){
      const front=Math.pow(clamp(z/.27,0,1),2);
      const nose=.074*gauss(x,y+.019,.082,.098)+.037*gauss(x,y-.08,.045,.105);
      const cheek=.026*gauss(Math.abs(x)-.205,y+.065,.095,.088);
      const socket=-.027*gauss(Math.abs(x)-.159,y-.106,.099,.065);
      const muzzle=.015*gauss(x,y+.176,.14,.065);
      z+=front*(nose+cheek+socket+muzzle);
    } return [x,y,z];
  },64,60);
  const facePositions=head.getVerticesData(B.VertexBuffer.PositionKind);
  // A single neutral complexion map works across all skin tones. Project
  // in local coordinates so landmarks follow the face shape during edits.
  const complexion=m("complexion",appearance.skin,.044,39);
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
      const freckles=(noise()<.033*cheeks?28:0);
      const l=246-229*shadow+(noise()-.5)*11-freckles;
      texels.set([Math.min(255,l+7*flush),l-21*flush,l-16*flush,255],4*(j*size+i));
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
  function faceZ(x,y){
    let front=0;
    for(let i=0;i<triangles.length;i+=3){
      const a=3*triangles[i],b=3*triangles[i+1],c=3*triangles[i+2],p=facePositions;
      if(p[a+2]<0||Math.abs(y-p[a+1])>.08||Math.abs(x-p[a])>.11)continue;
      const u=p[b]-p[a],v=p[c]-p[a],r=p[b+1]-p[a+1],s=p[c+1]-p[a+1];
      const det=u*s-v*r;
      if(Math.abs(det)<1e-10)continue;
      const l=((x-p[a])*s-(y-p[a+1])*v)/det,h=((y-p[a+1])*u-(x-p[a])*r)/det;
      if(l>=-.0001&&h>=-.0001&&l+h<=1.0001)front=Math.max(front,p[a+2]*(1-l-h)+p[b+2]*l+p[c+2]*h);
    }
    return front;
  }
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
    const ear=ball("ear",side*.348,-.035,-.018,.153,.226,.135,skin,skinHead,24);ear.rotation.z=-side*.12;
    const earInside=ball("ear-inner",side*.391,-.033,.01,.067,.125,.045,inner,skinHead,18);earInside.rotation.z=-side*.12;
    const eyeX=side*.139;
    const lid=node("blink",skinHead,eyeX,.094,0);
    lids.push(lid);
    const eyeStart=meshes.length;
    const arc=Array.from({length:21},(_,i)=>{
      const t=i/10-1,x=eyeX+t*.073,curve=1-t*t;
      const y=.094+.005*side*t;
      return [x,y+.032*curve,y-.024*curve,faceZ(x,y)+.008+.038*curve];
    });
    const white=surface("eye-white",8,20,(u,v)=>{
      const [x,top,bottom,z]=arc[Math.round(v*20)];
      return [x,mix(bottom,top,u),z-.007*(2*u-1)**2];
    },eye,skinHead,false,true);
    white.material.backFaceCulling=false;
    const center=arc[10][3];
    for(const [name,d,w,h,material] of [["iris",.001,.061,.056,iris],["pupil",.008,.031,.033,pupil]]){
      const disk=ball(name,eyeX,.098,center+d,w,h,.014,material,skinHead,20);
      disk.rotation.y=side*.35;
      if(name==="iris"){
        const pos=disk.getVerticesData(B.VertexBuffer.PositionKind),rgba=[];
        for(let k=0;k<pos.length;k+=3){
          const r=2*Math.hypot(pos[k],pos[k+1]),angle=Math.atan2(pos[k+1],pos[k]);
          const fiber=.9+.09*Math.sin(28*angle+5*r);
          const l=fiber*(1-.66*clamp((r-.76)*5,0,1))*(1-.45*Math.max(0,pos[k+1]*2));
          rgba.push(l,l,l,1);
        }
        disk.setVerticesData(B.VertexBuffer.ColorKind,rgba);
      }
    }
    ball("catchlight",eyeX-.009,.108,center+.019,.011,.011,.007,eye,skinHead,10);
    cord("upper-lid",arc.map(([x,y,,z])=>[x,y+.006,Math.max(z-.008,faceZ(x,y)+.003)]),.005,skin,skinHead);
    cord("lash-line",arc.map(([x,y,,z])=>[x,y,z-.002]),.004,brow,skinHead);
    cord("lower-lid",arc.map(([x,,y,z])=>[x,y-.004,Math.max(z-.009,faceZ(x,y))]),.005,skin,skinHead);
    for(const piece of meshes.slice(eyeStart)){
      piece.parent=lid;piece.position.x-=eyeX;piece.position.y-=.094;
    }
    sweep("eyebrow",Array.from({length:13},(_,i)=>{
      const t=i/12,x=side*(.055+t*.186),y=.163+.023*Math.sin(t*2.95)-.012*t;
      return [x,y,faceZ(x,y)+.006,.003+.015*(1-t**2)*Math.min(1,.48+5*t)];
    }),brow,skinHead,12,.7);
  }
  for(const side of [-1,1]){
    const x=side*.045,y=-.059;
    ball("nostril",x,y,faceZ(x,y),.024,.011,.012,mouth,skinHead,12);
  }
  for(const [name,offset,r,material] of [["upper-lip",.009,.011,lip],["lower-lip",-.011,.014,lip],["smile-line",0,.005,mouth]]){
    sweep(name,Array.from({length:21},(_,i)=>{
      const t=i/10-1,x=t*.116,curve=1-t*t;
      const y=-.16+.014*t*t+offset*curve+(offset>0?.005*Math.sin(6*t)**2:0);
      return [x,y,faceZ(x,y)+(offset===0?.012:.005)*curve+.002,.001+r*curve];
    }),material,skinHead,10,.75);
  }

  // A sculpted cap follows the head and the actual front/side/back hairline.
  const hairProfile=[[-.23,.301,.279,0,.012],[-.12,.369,.330,0,-.004],[.015,.404,.366,0,-.010],[.16,.390,.370,0,-.014],[.28,.35,.335,0,-.018],[.37,.29,.284,0,-.023],[.43,.19,.195,0,-.023],[.465,.07,.077,0,-.025],[.475,.003,.003,0,-.025]];
  const hairCap=surface("hair-cap",simple?22:48,simple?36:80,(u,v)=>{
    const a=v*Math.PI*2,front=Math.sin(a);
    const hairline=front>0?-.047+.350*front**.39+.034*Math.cos(a)*front**.6:-.047-.16*(-front)**.70;
    const y=mix(hairline,.475,u);
    const [rx,rz,,cz]=sample(hairProfile,y);
    // A side-swept crest and fine, continuous striations are sculpted into the scalp itself.
    const wave=.010*Math.cos(a*15+y*21+2.6*Math.sin(y*6+a*2))*Math.sin(Math.PI*u)**.8;
    const sweepLift=.057*Math.max(0,front)**2*Math.sin(Math.PI*u)**1.1;
    const fit=1-.172*Math.exp(-u*34);
    return [(rx+wave)*fit*Math.cos(a)-.038*sweepLift/.057,y+sweepLift,cz+(rz+wave)*fit*Math.sin(a)];
  },hair,skinHead);
  // Hair ribbons use a transported frame so a strand can turn past the
  // shoulder without twisting its highlights. Batch each style into one mesh.
  function locks(name,paths){
    const vd=new B.VertexData(),pos=[],indices=[],colors=[],uv=[];
    const cols=simple?7:14;
    paths.forEach((path,k)=>{
      const start=pos.length/3,rows=path.length*(simple?2:4);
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
          const width=Math.max(.001,r)*(1+.042*groove);
          const offset=normal.scale(.76*width*Math.cos(theta)).add(lateral.scale(width*Math.sin(theta)));
          pos.push(x+offset.x,y+offset.y,z+offset.z);uv.push(i/cols,t);
          const light=.89+.11*groove+.084*Math.sin(k*5.3)+.092*Math.sin(t*Math.PI);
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
  const classicLocks=[locks("swept-lock",strands(10,(i,t)=>[
    [-.31,.21+.06*t,.144,.006],[-.238,.307+.12*t,.24-.1*t,.051],
    [-.083,.322+.196*t,.348-.19*t,.057],[.093,.29+.218*t,.364-.21*t,.056],
    [.22,.235+.203*t,.308-.19*t,.042],[.319,.148+.159*t,.141,.003]
  ]))];
  const part=locks("part",sidesOf(s=>strands(6,(i,t)=>[
    [.05,.32+.11*t,.305-.14*t,.015],[s*.118,.362+.088*t,.325-.142*t,.047],
    [s*.249,.279+.113*t,.281-.127*t,.049],[s*.341,.148+.138*t,.146-.11*t,.039],
    [s*.356,.016+.165*t,.05-.13*t,.002]
  ])));
  groups.classic.push(...classicLocks);
  groups.long.push(part);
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
  groups.long.push(cascade("long-lock",.941,false));
  const temples=locks("temple",[-1,1].map(s=>[[s*.29,.237,.18,.019],[s*.35,.132,.12,.041],[s*.359,.015,.075,.027],[s*.342,-.072,.081,.002]]));
  for(const style of ["classic","long","bun","curly","spiky"])groups[style].push(temples);
  groups.bun.push(locks("hair-bun",strands(11,(i,t)=>strands(10,(j,u)=>{
    const a=t*2*Math.PI+u*2.9,r=.131*Math.sin(u*Math.PI);
    return [r*Math.cos(a),.292+r*Math.sin(a),-.303-u*.247,.051];
  }))));
  groups.spiky.push(locks("textured-tousle",strands(17,(i,t)=>{
    const a=t*5.96,x=.279*Math.cos(a),z=.247*Math.sin(a);
    return [[x,.226,z,.043],[x*.94,.346,z,.073],[x*.82+.035,.447,z*.83,.058],[x*.91+.094,.484+.064*Math.sin(4*i),z*.65-.071,.002]];
  })));
  const curls=locks("soft-curl",strands(26,(i,t)=>{
    const a=2.4*i,r=.339*Math.sqrt(t);
    return strands(9,(j,u)=>{
      const twist=6.7*u+i;
      return [r*Math.cos(a)+.064*Math.sin(twist),.456-.208*t+.061*Math.cos(twist),r*Math.sin(a)+.047*Math.sin(twist+.8),j===8?.005:.058];
    });
  }));
  groups.curly.push(curls);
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
  const hem=loft("jacket-hem",[[1.225,.308,.19,0,0],[1.246,.356,.216,0,0],[1.332,.365,.224,0,0],[1.411,.332,.214,0,-.007]],coatEdge,torsoRig,null,48,12);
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
    const a=node("arm-pivot",root,side*.407,2.105,0);armPivots.push(a);
    // Arms have two jointed sections, overlapped by rounded cloth at the elbow.
    const e=node("elbow-pivot",a,side*.095,-.453,0);elbowPivots.push(e);
    const sleeve=loft("upper-arm",[[-.89,.07,.067,side*.13,.012],[-.83,.095,.091,side*.125,.012],[-.67,.109,.101,side*.11,.007],[-.48,.129,.124,side*.095,0],[-.28,.151,.145,side*.065,0],[-.10,.174,.153,side*.028,0],[.025,.157,.143,0,0],[.10,.085,.09,-side*.015,0],[.13,.008,.008,0,0]],coat,a,(x,y,z,angle)=>{
      const crease=.003*Math.cos(59*y+2*Math.sin(angle))*Math.exp(-(((y+.52)/.19)**2));
      return [x+crease*Math.cos(angle),y,z+crease*Math.sin(angle)];
    },40,60);
    bindLimb(sleeve,e,-.453);
    loft("cuff",[[-.438,.075,.066,side*.035,.015],[-.418,.095,.092,side*.035,.015],[-.347,.10,.095,side*.029,.011],[-.328,.085,.083,side*.028,.011]],coatEdge,e,null,32,12);
    ball("cuff-button",side*.073,-.379,.094,.028,.030,.017,gold,e,14);
    const palmX=side*.035;
    loft("palm",[[-.576,.051,.028,palmX,.02],[-.551,.08,.052,palmX,.02],[-.49,.074,.053,palmX,.014],[-.414,.055,.049,palmX,.014]],skin,e,null,20,14);
    sweep("thumb",[[palmX-side*.045,-.476,.034,.029],[palmX-side*.085,-.513,.053,.031],[palmX-side*.092,-.56,.074,.022],[palmX-side*.085,-.582,.078,.003]],skin,e,10);
    for(let f=0;f<4;f++){
      const x=palmX+side*(f-1.5)*.037,tip=[-.686,-.699,-.686,-.653][f];
      sweep("finger",[[x,-.539,.02,.021],[x,-.59,.026,.02],[x,tip+.026,.054,.017],[x,tip+.008,.061,.013],[x,tip,.065,.002]],skin,e,8);
    }

    const l=node("leg-pivot",root,side*.163,1.29,0);legPivots.push(l);
    const k=node("knee-pivot",l,side*.028,-.548,0);kneePivots.push(k);
    const leg=loft("thigh",[[-1.07,.086,.091,side*.035,-.005],[-1.0,.105,.109,side*.033,-.008],[-.81,.117,.13,side*.032,-.016],[-.63,.13,.13,side*.028,0],[-.50,.143,.137,side*.026,0],[-.32,.16,.149,side*.012,0],[-.12,.172,.165,0,0],[.02,.166,.166,0,0],[.12,.080,.074,0,0],[.16,.005,.005,0,0]],pants,l,null,42,50);
    bindLimb(leg,k,-.548);
    cord("trouser-crease",[[side*.006,-.04,.139],[side*.008,-.23,.126],[side*.009,-.42,.108]],.006,pantsEdge,k);
    // Shaped lace-up ankle boots with a rounded toe and a continuous outsole.
    const bootProfile=[[-.743,.012,.015,0,.098],[-.735,.13,.218,0,.103],[-.703,.153,.251,0,.105],[-.665,.15,.249,0,.102],[-.628,.137,.22,0,.085],[-.57,.108,.142,0,.012],[-.5,.096,.104,0,-.005],[-.426,.092,.092,0,-.006],[-.415,.012,.012,0,-.006]];
    loft("shoe-upper",bootProfile,boot,k,null,40,38);
    loft("shoe-sole",[[-.744,.01,.01,0,.103],[-.738,.142,.238,0,.103],[-.722,.16,.26,0,.104],[-.693,.157,.256,0,.104],[-.68,.142,.24,0,.105]],sole,k,null,40,14);
    for(let j=0;j<3;j++)cord("boot-lace",[[-.045,-.51-j*.030,.104+j*.038],[0,-.518-j*.030,.122+j*.038],[.045,-.51-j*.030,.104+j*.038]],.008,shirt,k);
    cord("toe-stitch",[[-.104,-.621,.255],[-.068,-.618,.29],[0,-.618,.307],[.068,-.618,.29],[.104,-.621,.255]],.004,leather,k);
  }

  // Independently equipped slots share the existing head, torso and leg rigs.
  const ink=m("ebony","#191927"),cap=m("canvas","#213964"),shoe=m("footwear","#ede9de");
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
  variant("outfitStyle",["field"],()=>{
    for(const s of sides){
      const x=s*.227;
      box("bellows",x,1.909,.211,.162,.179,.041,coatEdge,torsoRig).rotation.y=s*.33;
      box("flap",x,1.974,.233,.176,.061,.028,coat,torsoRig).rotation.y=s*.33;
      ball("snap",x,1.961,.251,.028,.028,.013,gold,torsoRig);
    }
  });
  variant("outfitStyle",["letter"],()=>{
    loft("shirt-tail",[[1.209,.295,.19,0,0],[1.229,.364,.222,0,0],[1.365,.355,.223,0,-.005],[1.461,.319,.209,0,-.005]],coat,torsoRig,(x,y,z,a)=>{
      const fold=.009*Math.cos(45*y+1.7*Math.sin(3*a))*Math.exp(-(((y-1.36)/.076)**2));
      return [x+fold*Math.cos(a),y+.008*Math.sin(4*a),z+fold*Math.sin(a)];
    });
    loft("ringer",[[2.239,.255,.197,0,0],[2.271,.237,.189,0,0],[2.309,.152,.151,0,0]],shirt,torsoRig);
    for(const s of sides){
      const arm=armPivots[s<0?0:1];
      const bare=loft("bare-arm",[[-.884,.052,.049,s*.13,.016],[-.808,.065,.062,s*.123,.014],[-.624,.093,.086,s*.109,.007],[-.551,.1,.094,s*.101,0],[-.455,.091,.09,s*.095,0],[-.385,.109,.106,s*.086,0],[-.285,.117,.114,s*.065,0]],skin,arm,null,32,32);
      bindLimb(bare,elbowPivots[s<0?0:1],-.453);
      loft("tee-sleeve",[[-.34,.158,.157,s*.076,0],[-.16,.185,.17,s*.043,0],[.012,.172,.154,0,0],[.108,.099,.111,0,0],[.146,.004,.004,0,0]],coat,arm);
      loft("tee-trim",[[-.35,.16,.159,s*.076,0],[-.332,.165,.163,s*.075,0],[-.30,.169,.166,s*.069,0]],shirt,arm);
    }
    // Original looping D follows the curved shirt front.
    const stroke=(points,r)=>cord("monogram",points.map(([x,y])=>[-x,y,frontAt(x,y,.014)]),r,shirt,torsoRig);
    stroke([[-.112,2.032],[-.136,1.91],[-.147,1.76],[-.15,1.67]],.027);
    stroke([[-.219,1.957],[-.23,2.019],[-.179,2.074],[-.069,2.091],[.045,2.058],[.147,1.991],[.202,1.907],[.211,1.826],[.167,1.753],[.075,1.711],[-.057,1.709],[-.176,1.751],[-.215,1.793],[-.18,1.832],[-.076,1.849],[.027,1.834],[.073,1.801],[.045,1.776]],.018);
  });
  variant("hat",["round ears","rose ears"],()=>{
    cord("headband",Array.from({length:21},(_,i)=>{
      const a=i*Math.PI/20;return [.414*Math.cos(a),.025+.472*Math.sin(a),-.045];
    }),.028,ink,skinHead);
    for(const s of sides)ball("round-ear",s*.367,.459,-.046,.398,.405,.109,ink,skinHead);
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
    const skirt=loft("skirt",[[.855,.424,.32,0,0],[1.12,.376,.248,0,0],[1.305,.345,.207,0,0],[1.365,.32,.20,0,0]],pants,root,(x,y,z,a)=>{
      const pleat=1+.035*Math.cos(16*a)*(1.37-y);
      return [x*pleat,y,z*pleat];
    });
    skirt.material.backFaceCulling=false;
  });
  for(const s of sides){
    variant("bottoms",["shorts"],()=>loft("shorts",[[-.476,.157,.16,s*.026,0],[-.44,.161,.165,s*.026,0],[-.28,.178,.178,s*.016,0],[0,.181,.175,0,0],[.089,.141,.142,0,0]],pants,legPivots[s<0?0:1]));
    variant("beard",["moustache","full beard","goatee"],()=>sweep("moustache",[[0,-.103,.352,.014],[s*.048,-.109,.343,.028],[s*.103,-.125,.302,.021],[s*.138,-.16,.268,.005]],hair,skinHead));
    variant("bottoms",["cargo trousers"],()=>{
      box("cargo-pocket",s*.144,-.29,0,.063,.219,.208,pantsEdge,legPivots[s<0?0:1]);
      box("cargo-flap",s*.154,-.221,0,.066,.075,.22,pants,legPivots[s<0?0:1]);
    });
    variant("shoes",["high tops","boots"],()=>loft("ankle",[[-.592,.112,.14,0,0],[-.47,.12,.127,0,0],[-.337,.125,.14,0,0]],shoe,kneePivots[s<0?0:1],null,24,10));
    variant("outfitStyle",["hoodie"],()=>cord("drawstring",[[s*.093,2.245,.155],[s*.1,2.146,frontAt(.1,2.146,.02)],[s*.08,1.963,frontAt(.08,1.963,.02)]],.009,shirt,torsoRig));
  }
  variant("outfitStyle",["hoodie"],()=>ball("hood",0,2.177,-.147,.646,.337,.409,coatEdge,torsoRig));
  variant("outfitStyle",["varsity"],()=>{
    cord("zip",Array.from({length:16},(_,i)=>{const y=1.31+i*.062;return [0,y,frontAt(0,y,.012)]}),.01,shirt,torsoRig);
    for(const i of [-1,0,1]){
      const x=-.185+i*.039;
      box("crest-tower",x,2.014,frontAt(x,2.014,.016),.035,i?.079:.126,.019,gold,torsoRig);
    }
    for(const s of sides)cord("trim",[[.144,1.48],[.205,1.55],[.263,1.627]].map(([x,y])=>[s*x,y,frontAt(x,y,.016)]),.011,shirt,torsoRig);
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
  groups.ponytail=[part,locks("pony",strands(9,(i,t)=>{
    const a=t*5.8;
    return [[0,.242,-.302,.048],[.047*Math.cos(a),.21,-.43+.05*Math.sin(a),.043],[.095*Math.cos(a),-.054,-.498+.08*Math.sin(a),.065],[.081*Math.cos(a),-.406,-.473+.076*Math.sin(a),.057],[.11*Math.cos(a),-.652+.041*Math.sin(i),-.574,.003]];
  }))];
  groups.bob=[part,cascade("bob",.618,false)];
  groups["side part"]=[temples,locks("part",strands(9,(i,t)=>[
    [.19,.305+.09*t,.21-.09*t,.016],[.094,.34+.112*t,.309-.15*t,.044],
    [-.103,.292+.18*t,.343-.16*t,.05],[-.26,.207+.171*t,.268-.137*t,.045],
    [-.348,.056+.17*t,.139-.11*t,.003]
  ]))];
  groups["twin buns"]=[part];
  for(const s of sides)groups["twin buns"].push(ball("double-bun",s*.295,.315,-.232,.317,.314,.325,hair,skinHead));
  groups["curly bob"]=[curls,cascade("bob-wave",.612,true)];
  groups["long curls"]=[curls,cascade("wave",.971,true)];
  root.scaling.set(.84,1,.93);
  skinHead.position.y=2.59;
  let lastFace;
  function dress(a){
    const key=[a.face,a.gender,a.beard].join("/");
    if(key!==lastFace){
      shapeFace(a.face,a.gender==="female");
      groom(a.beard);
      lastFace=key;
    }
    beardMat.diffuseColor=color(a.hair);
    for(const slot of slots)for(const part of slot.parts)part.setEnabled(slot.values.includes(a[slot.key]));
    iris.diffuseColor=color(({blue:"#457cb1",green:"#437449",brown:"#603823",grey:"#758391"})[a.eyes]||"#876338");
    cap.diffuseColor=color({"backwards cap":"#225193","red cap":"#b33042","green cap":"#216358"}[a.hat]||"#213964");
    shoe.diffuseColor=color({"high tops":"#af3041",boots:"#573928"}[a.shoes]||"#faf4e5");
    sole.diffuseColor=color(a.shoes==="boots"?"#211c1b":"#d9d5c9");
    const casual=["letter","varsity","hoodie","breton","sweater"].includes(a.outfitStyle);
    for(const mesh of meshes){
      if(/^avatar-(shirt-inset|linen-collar|folded-lapel|lapel-piping|brass-button|pocket-|jacket-side)/.test(mesh.name))mesh.setEnabled(!casual);
      if(mesh.name==="avatar-upper-arm"){mesh.setEnabled(a.outfitStyle!=="letter");mesh.material=a.outfitStyle==="varsity"?shirt:coat;}
      if(/^avatar-(cuff|jacket-hem)/.test(mesh.name))mesh.setEnabled(a.outfitStyle!=="letter");
      if(mesh.name==="avatar-shoe-upper")mesh.material=shoe;
      if(mesh.name==="avatar-thigh")mesh.material=["shorts","skirt"].includes(a.bottoms)?skin:pants;
      if(mesh.name==="avatar-trouser-crease")mesh.setEnabled(a.bottoms==="chinos");
      if((a.hat?.endsWith("cap")||a.hat==="safari")&&/^avatar-(swept-quiff|swept-lock|part|soft-curl|textured-tousle|double-bun|hair-bun|bun-wrap)/.test(mesh.name))mesh.setEnabled(false);
    }
  }
  // Character-specific soft daylight fill keeps the facial features readable outdoors.
  const fill=new B.HemisphericLight("explorer-soft-fill",new V(0,.65,1),scene);
  fill.diffuse=new B.Color3(.91,.95,1);fill.groundColor=new B.Color3(.23,.19,.17);
  fill.intensity=.32;fill.includedOnlyMeshes=meshes;
  let clock=0,stride=0,travel=0;
  function updatePose(dt=0,speed=0,running=false,airborne=false){
    clock+=dt;
    const ease=1-Math.exp(-dt*14);
    travel+=(Math.min(1,speed/4)-travel)*ease;
    stride+=dt*speed*(running?1.18:1.52);
    const breath=Math.sin(clock*2.15)*(1-travel);
    const blink=Math.max(0,1-Math.abs((clock%4.37)-3.28)/.094);
    for(const lid of lids)lid.scaling.y=1-.97*blink;
    torsoRig.scaling.y=1+.0035*breath;
    torsoRig.rotation.y=.061*Math.sin(stride)*travel;
    skinHead.position.y=(simple?2.556:2.531)+.008*breath;
    skinHead.rotation.y=.059*Math.sin(clock*1.25)*(1-travel);
    skinHead.rotation.x=.012*breath;
    let floor=Infinity;
    for(let i=0;i<2;i++){
      const phase=stride+i*Math.PI, swing=Math.sin(phase)*travel;
      const drive=Math.max(0,-Math.cos(phase))*travel;
      const knee=airborne?(i?.45:.86):drive*(running?1.05:.62);
      legPivots[i].rotation.z=(i?1:-1)*(.069-.057*travel);
      armPivots[i].rotation.z=(i?1:-1)*(.038+.012*breath);
      const hip=airborne?(i?.12:-.94):swing*(running?.78:.53)-.42*knee;
      const arm=airborne?-.43:-swing*(running?.62:.39)+.126+.026*breath;
      const elbow=-.31-(running?.74:.22)*travel-.12*drive;
      for(const [joint,target] of [[legPivots[i],hip],[kneePivots[i],knee],[armPivots[i],arm],[elbowPivots[i],elbow]]){
        joint.rotation.x+=(target-joint.rotation.x)*ease;
      }
      // Heel and toe follow the shin. Keep the lower sole on the paving.
      const thigh=legPivots[i].rotation.x,shin=thigh+kneePivots[i].rotation.x;
      const ankle=1.29-.548*Math.cos(thigh);
      for(const [y,z] of [[-.744,.103],[-.73,-.146],[-.73,.356]]){
        floor=Math.min(floor,ankle+y*Math.cos(shin)-z*Math.sin(shin));
      }
    }
    root.position.y=airborne?0:-floor;
    // Lock one arm in counter space while the head and chest idle independently.
    if(result.counterPose){
      root.position.y=0;
      armPivots[0].rotation.x=0;
      elbowPivots[0].rotation.x=-Math.PI/2+.144;
    }
    for(const {bend,joint} of limbBones)bend.setRotation(new V(joint.rotation.x,0,0),B.Space.LOCAL);
  }
  const result={dress,root,updatePose,head:skinHead,torsoRig,torso,hips,armPivots,legPivots,elbowPivots,kneePivots,meshes,groups,outfits,materials:{skin,complexion,inner,hair,brow,coat,coatEdge,pants,pantsEdge,lip,mouth},fill};
  result.apply=avatar=>applyExplorerAppearance(result,avatar);
  result.apply(appearance);
  return result;
}

export function applyExplorerAppearance(p,a) {
  const C=BABYLON.Color3, c=x=>C.FromHexString(x);
  const s=c(a.skin),h=c(a.hair),o=c(a.outfit),t=c(a.trousers);
  const tint=(base,r,g,b)=>new C(Math.min(1,base.r*r),Math.min(1,base.g*g),Math.min(1,base.b*b));
  const m=p.materials;
  m.skin.diffuseColor=s.scale(.90);m.skin.emissiveColor=s.scale(.13);m.inner.diffuseColor=tint(s,.73,.58,.57);
  m.complexion.diffuseColor=s.scale(.88);m.complexion.emissiveColor=s.scale(.181);
  m.lip.diffuseColor=tint(s,.83,.57,.56);m.mouth.diffuseColor=tint(s,.42,.25,.24);
  m.hair.diffuseColor=h;m.brow.diffuseColor=tint(h,.78,.78,.78);
  m.coat.diffuseColor=o;m.coatEdge.diffuseColor=tint(o,.81,.85,.90);
  m.pants.diffuseColor=t;m.pantsEdge.diffuseColor=tint(t,.77,.8,.84);
  // Shared details can be members of multiple hair options; enable their union exactly once.
  const activeHair=new Set(p.groups[a.hairStyle]||p.groups.classic);
  new Set(Object.values(p.groups).flat()).forEach(mesh=>mesh.setEnabled(activeHair.has(mesh)));
  Object.entries(p.outfits).forEach(([key,parts])=>parts.forEach(mesh=>mesh.setEnabled(key===a.outfitStyle)));
  const feminine=a.gender==="female";
  p.torsoRig.scaling.x=feminine?.982:1;
  p.hips.scaling.x=feminine?.997:1;
  p.head.scaling.set((feminine?.617:.644)*(a.face==="round"?1.09:a.face==="angular"?.96:1),a.face==="angular"?.675:a.face==="round"?.619:.649,.652);
  p.dress(a);
  p.armPivots.forEach((arm,i)=>{arm.position.x=(i===0?-1:1)*(feminine?.376:.392);arm.position.y=2.132;});
}
