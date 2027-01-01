// Local metres. The collision disc and the planting use the same origin.
import {loadExplorer} from "../../avatar.js?v=premium-avatar-0053";
const tau=2*Math.PI, centreZ=112;
export const fountainRadius=7;

// Optional scenery must never delay entry or prevent the avatar from loading.
const sculpture=loadExplorer(new URL("./fontaine.glb",import.meta.url)).catch(()=>null);

function masonry(scene,shadows,finishes){
  const B=BABYLON;
  const mount=(mesh,finish)=>{
    mesh.position.z=centreZ;
    mesh.material=finishes[finish];
    mesh.receiveShadows=true;
    mesh.isPickable=false;
    shadows.addShadowCaster(mesh);
    return mesh;
  };
  // The stonework is solid even on an offline or very slow connection.
  const courses=[
    [0,.32,7,6.94,"travertine"],[.32,.62,6.55,6.47,"travertine"],
    [.62,1.24,6.11,6.09,"lapis"],[1.24,1.42,6.21,6.22,"travertine"],
    [1.32,2.82,1.23,.68,"travertine"],[2.82,3.58,.68,2.51,"travertine"],
    [3.58,4.55,.63,.37,"patina"],[4.55,5.075,.37,1.27,"travertine"],
    [5,5.61,.52,.14,"ormolu"]
  ];
  const base=courses.map(([y,h,b,t,finish])=>{
    const mesh=B.MeshBuilder.CreateCylinder("fountain-course",{
      height:h-y,diameterBottom:2*b,diameterTop:2*t,tessellation:48
    },scene);
    mesh.position.y=(y+h)/2;
    return mount(mesh,finish);
  });
  sculpture.then(parts=>{
    if(scene.isDisposed||!parts)return;
    const batch=[];
    try{
      for(const key of Object.keys(finishes)){
        const {positions,indices}=parts[key];
        if(!positions.length||!indices.length||indices.length%3)throw Error("Missing "+key);
        const data=new B.VertexData();
        data.positions=positions;data.indices=indices.slice();data.normals=[];data.uvs=[];
        for(let i=0;i<indices.length;i+=3){
          data.indices[i]=indices[i+1];data.indices[i+1]=indices[i];
        }
        B.VertexData.ComputeNormals(positions,data.indices,data.normals);
        for(let i=0;i<positions.length;i+=3){
          const x=positions[i],y=positions[i+1],z=positions[i+2];
          data.uvs.push((x-.36*y)*.45,(z+.62*y)*.45);
        }
        const mesh=new B.Mesh("fountain-"+key,scene);
        batch.push(mesh);
        data.applyToMesh(mesh);
        mount(mesh,key);
      }
    }catch(error){
      for(const m of batch){shadows.removeShadowCaster(m);m.dispose();}
      console.warn("Using simple fountain",error);
      return;
    }
    for(const m of base){shadows.removeShadowCaster(m);m.dispose();}
  });
}

const vertexSource=`
precision highp float;
attribute vec3 position;
attribute vec2 uv;
uniform mat4 worldViewProjection;
varying vec2 vUV;
varying vec3 p;
void main(){
  vUV=uv; p=position;
  gl_Position=worldViewProjection*vec4(position,1.);
}`;

const basinSource=`
precision highp float;
varying vec3 p;
uniform float time;
uniform vec3 eye;
void main(){
  vec2 x=p.xz;
  float r=length(x),t=time;
  float edge=(p.y<2.?5.75:p.y<4.?2.46:1.24)-r;
  float hit=abs(r-(p.y<2.?3.22:1.77));
  vec2 swell=sin(x.yx*vec2(7.,5.)+vec2(t*1.52,t*.84)+sin(x.xy*4.-t));
  vec2 wave=cos(x*14.+swell*2.+t*vec2(-2.8,2.4))+swell;
  vec3 n=normalize(vec3(wave.x*.058,1.,wave.y*.059));
  vec3 v=normalize(eye-p);
  float glint=pow(max(dot(reflect(-v,n),normalize(vec3(.6,.9,.54))),0.),68.);
  float ripples=sin(hit*39.-t*6.+wave.x*.3);
  float lace=pow(max(0.,cos(dot(wave,vec2(2.,1.3)))),8.);
  float fresnel=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 sky=mix(vec3(.15,.46,.52),vec3(.69,.91,1.),smoothstep(-.16,.62,reflect(-v,n).y));
  vec3 tile=mix(vec3(.012,.32,.39),vec3(.066,.61,.67),smoothstep(.0,.56,edge));
  vec3 water=mix(tile+vec3(.074,.093,.068)*lace,sky,.15+.78*fresnel);
  water+=.041*wave.y+.39*glint+.115*exp(-edge*9.);
  water+=exp(-hit*3.)*(.17+.20*ripples+.16*lace);
  gl_FragColor=vec4(water,1.);
}`;

const spraySource=`
precision highp float;
varying vec2 vUV;
uniform float time;
void main(){
  float flow=vUV.y-time*1.53;
  float noise=cos(flow*33.+sin(flow*21.+vUV.x*13.)+vUV.x*5.);
  float streak=sin(24.*vUV.x+noise+flow*7.)*.5+.5;
  float shine=pow(streak,4.);
  vec3 colour=mix(vec3(.37,.74,.85),vec3(.98,1.,1.),.39+.28*noise+.57*shine);
  gl_FragColor=vec4(colour,.41+.23*noise+.36*shine);
}`;

// Geometry fixes the trajectories. Highlights move along their local flow
// coordinates in two draw calls, with no particles or CPU updates per drop.
function water(scene,reduced){
  const B=BABYLON;
  function stream(name,source,transparent){
    const material=new B.ShaderMaterial(name,scene,{vertexSource,fragmentSource:source},{
      attributes:["position","uv"],uniforms:["worldViewProjection","time","eye"],
      needAlphaBlending:transparent
    });
    material.backFaceCulling=false;
    const data=new B.VertexData();
    data.positions=[];data.indices=[];data.uvs=[];
    function strip(rows,cols,fn){
      for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
        const k=data.positions.length/3;
        const [x,y,z,u,v]=fn(i/rows,j/cols);
        data.positions.push(x,y,z);data.uvs.push(u,v);
        if(i&&j)data.indices.push(k-1,k,k-cols-1,k-1,k-cols-1,k-cols-2);
      }
    }
    function finish(){
      const mesh=new B.Mesh(name,scene);
      data.applyToMesh(mesh);mesh.isPickable=false;
      mesh.position.z=centreZ;mesh.material=material;
      material.onError=()=>{
        const plain=new B.StandardMaterial(name+"-simple",scene);
        plain.backFaceCulling=false;
        plain.diffuseColor=B.Color3.FromHexString(transparent?"#cef4ff":"#48b5bd");
        plain.alpha=transparent?.66:1;
        mesh.material=plain;
      };
    }
    return {material,strip,finish};
  }
  const pool=stream("fountain-pools",basinSource,false);
  const spray=stream("fountain-spill",spraySource,true);
  for(const [y,r] of [[1.447,5.76],[3.601,2.468],[5.093,1.247]]){
    pool.strip(1,96,(t,u)=>[r*t*Math.cos(tau*u),y,r*t*Math.sin(tau*u),0,0]);
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    // A six-sided stream with its cross-section normal to the parabolic arc.
    spray.strip(28,6,(t,u)=>{
      const slope=Math.atan2(7.28-14.56*t,-1.95);
      const d=.034*(1-.38*t),w=d*Math.sin(u*tau),r=5.17-1.95*t+w*Math.sin(slope);
      const h=1.443+7.28*t*(1-t)-w*Math.cos(slope);
      const side=d*Math.cos(u*tau);
      return [r*Math.cos(a)+side*Math.sin(a),h,r*Math.sin(a)-side*Math.cos(a),u,t+i];
    });
  }
  for(const [y,r,drop,reach,width,count] of [[3.613,2.432,2.18,.79,.176,16],[5.11,1.212,1.53,.56,.212,12]]){
    for(let i=0;i<count;i++){
      spray.strip(14,8,(t,u)=>{
        const a=tau*i/count+(u-.5)*width*(1-.36*t);
        const d=r+reach*t+.024*Math.sin(u*19+i)*t;
        return [d*Math.cos(a),y+.14*t-(drop+.14)*t*t,d*Math.sin(a),u,t+i];
      });
    }
  }
  pool.finish();spray.finish();
  let time=0;
  const eye=new B.Vector3();
  scene.onBeforeRenderObservable.add(()=>{
    const camera=scene.activeCamera;
    if(!camera)return;
    eye.copyFrom(camera.position);eye.z-=centreZ;
    if(Math.abs(eye.z)<70&&!reduced())time+=Math.min(.1,scene.getEngine().getDeltaTime()/1000);
    pool.material.setVector3("eye",eye).setFloat("time",time);
    spray.material.setFloat("time",time);
  });
}

export function buildFountain(scene,shadows,limestone,reduced){
  const B=BABYLON;
  function enamel(name,colour,spec,power){
    const m=new B.StandardMaterial(name,scene);
    m.diffuseColor=B.Color3.FromHexString(colour);
    m.emissiveColor=m.diffuseColor.scale(.16);
    m.specularColor=B.Color3.FromHexString(spec);m.specularPower=power;
    return m;
  }
  const ormolu=enamel("gilded-brass","#efaa3d","#ffecc4",35);
  const rim=new B.FresnelParameters();
  rim.leftColor=new B.Color3(.61,.364,.146);
  rim.rightColor=new B.Color3(.058,.031,.008);
  rim.power=2.2;ormolu.emissiveFresnelParameters=rim;
  masonry(scene,shadows,{
    travertine:limestone,ormolu,
    lapis:enamel("blue-enamel","#245381","#809ebf",56),
    patina:enamel("verdigris","#367c79","#abcdb6",37)
  });
  water(scene,reduced);
}
