// The fittings are in bind space. Shape the cloth and everything sewn onto
// it together. Never scale the head, move a shoulder or re-rig a sleeve here.
const {PositionKind:P,NormalKind:N}=BABYLON.VertexBuffer;
const bell=(x,r)=>Math.exp(-(x*x)/(r*r));
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);

function pattern(x,y,z){
  const shoulder=bell(y-2.07,.25),mid=bell(y-1.63,.18);
  const hip=bell(y-1.27,.15),front=smooth((z+.02)/.19);
  const chest=bell(y-1.938,.144)*front;
  // Bring in the shoulder seams, follow the waist, then flare at the hip.
  const width=1-.109*shoulder-.108*mid+.059*hip;
  const thickness=1-.114*mid-.071*shoulder+.055*hip;
  return [x*width,y+.012*hip,z*thickness+.036*chest*bell(Math.abs(x)-.127,.187)];
}

export function tailor(parts,female){
  if(parts.cut===female)return;
  if(!parts.patterns){
    parts.patterns=[];
    for(const mesh of parts.meshes){
      if(mesh.parent!==parts.torsoRig||mesh===parts.neck)continue;
      const rest=mesh.position.clone();
      // Small rigid trims such as buttons are attached by their centre.
      if(rest.lengthSquared()>1e-7){
        const alt=pattern(rest.x,rest.y,rest.z);
        parts.patterns.push(use=>use?mesh.position.set(...alt):mesh.position.copyFrom(rest));
        continue;
      }
      const original=Float32Array.from(mesh.getVerticesData(P)),normals=Float32Array.from(mesh.getVerticesData(N));
      const points=new Float32Array(original.length),nextNormals=new Float32Array(original.length);
      for(let i=0;i<points.length;i+=3)points.set(pattern(original[i],original[i+1],original[i+2]),i);
      if(mesh.name==="avatar-jacket-embroidery")nextNormals.set(normals);
      else BABYLON.VertexData.ComputeNormals(points,mesh.getIndices(),nextNormals);
      mesh.markVerticesDataAsUpdatable(P,true);
      mesh.markVerticesDataAsUpdatable(N,true);
      parts.patterns.push(use=>{
        mesh.updateVerticesData(P,use?points:original,true);
        mesh.updateVerticesData(N,use?nextNormals:normals);
      });
    }
  }
  if(female||parts.cut!==undefined)for(const change of parts.patterns)change(female);
  parts.cut=female;
}

// One curved embroidered patch, visible from the third-person camera.
// Use the jacket's rear triangles as the backing for all the stitches.
export function backCrest({B,scene,add,material,torso,torsoRig,frontSampler}){
  const back=frontSampler(torso,-1);
  const vertices=[],triangles=[],colours=[],normals=[];
  const cream=[.99,.93,.77],gold=[1,.74,.30],satin=[.175,.246,.414],shadow=[.088,.146,.25];
  let layer=0;
  function strip(steps,colour,points){
    const start=vertices.length/3;
    for(let i=0;i<=steps;i++){
      for(const [x,y] of points(i/steps)){
        vertices.push(x,y,-back(x,y)-.005-layer*.00075);
        colours.push(...colour,1);
        normals.push(x*1.4,(y-2.03)*.9,-1);
      }
      if(i){
        const a=start+2*i-2;
        triangles.push(a,a+1,a+2,a+2,a+1,a+3);
      }
    }
  }
  function shape(x,lo,hi,w0,w1,c){
    strip(8,c,t=>{
      const r=w0+(w1-w0)*t,y=lo+t*(hi-lo);
      return [[x-r,y],[x+r,y]];
    });
  }
  function arc(r,width,from,to,c){
    strip(64,c,t=>{
      const a=from+(to-from)*t;
      return [r-width,r].map(k=>[k*Math.sin(a),1.919+k*Math.cos(a)]);
    });
  }
  function star(x,y,r,c){
    shape(x,y-r,y,0,r*.28,c);shape(x,y,y+r,r*.28,0,c);
    shape(x,y-.2*r,y,0,r*.81,c);shape(x,y,y+.2*r,r*.81,0,c);
  }
  arc(.231,.013,-2.09,2.09,gold);
  arc(.208,.004,-2.02,-.24,cream);arc(.208,.004,.24,2.02,cream);
  star(0,2.139,.047,cream);
  star(-.14,1.999,.027,cream);star(.13,2.015,.032,cream);
  star(.17,1.947,.018,gold);star(-.072,2.064,.019,gold);
  for(const s of [-1,1]){
    shape(s*.097,1.814,1.909,.034,.034,cream);
    shape(s*.097,1.907,1.989,.044,.002,gold);
    shape(s*.15,1.814,1.873,.018,.018,gold);
    shape(s*.15,1.873,1.91,.023,0,cream);
  }
  shape(0,1.815,1.895,.11,.093,cream);
  shape(0,1.87,1.985,.050,.050,cream);
  shape(0,1.982,2.105,.067,0,gold);
  layer++;
  for(const x of [-.096,0,.096]){
    const y=x===0?1.923:1.86;
    shape(x,y,y+.03,.009,.008,satin);
  }
  shape(0,1.794,1.855,.035,.035,shadow);
  strip(18,shadow,t=>{
    const a=Math.PI*t;
    return [[0,1.854],[.035*Math.cos(a),1.854+.036*Math.sin(a)]];
  });
  strip(36,gold,t=>{
    const x=.42*(t-.5),y=1.792-.032*(x/.21)**2;
    return [[x,y],[x,y+.015]];
  });
  for(const s of [-1,1])star(s*.096,1.734,.021,cream);
  star(0,1.739,.036,gold);
  const data=new B.VertexData();
  Object.assign(data,{positions:vertices,indices:triangles,normals,colors:colours});
  const mesh=new B.Mesh("avatar-jacket-embroidery",scene);
  data.applyToMesh(mesh);
  const thread=material("embroidery","#fff8ee",.06);
  thread.backFaceCulling=false;
  thread.emissiveColor.set(.23,.21,.16);
  add(mesh,thread,torsoRig);
}
