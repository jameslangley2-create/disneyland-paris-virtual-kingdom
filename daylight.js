// Bake the sky once. Texture coordinates are azimuth and elevation, with
// periodic noise around the horizon so the last column joins the first.
export function daylightSky(scene,sun,compact){
  const B=BABYLON, width=compact?512:1024,height=width/2;
  const pixels=new Uint8Array(width*height*4);
  const light=sun.direction.negate().normalize(),tau=2*Math.PI;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function hash(x,y){
    let k=Math.imul(x+11,1597334677)^Math.imul(y+37,3812015801);
    k=Math.imul(k^(k>>>15),2246822519);
    return ((k^(k>>>13))>>>0)/4294967296;
  }
  function noise(u,v,n){
    const x=u*n,y=v*n*.84,i=Math.floor(x),j=Math.floor(y),next=(i+1)%n;
    const a=x-i,b=y-j,s=a*a*(3-2*a),t=b*b*(3-2*b);
    return (hash(i,j)*(1-s)+hash(next,j)*s)*(1-t)+(hash(i,j+1)*(1-s)+hash(next,j+1)*s)*t;
  }
  const cos=[],sin=[];
  for(let x=0;x<width;x++){
    const angle=(x+.5)*tau/width;
    cos.push(Math.cos(angle));sin.push(Math.sin(angle));
  }
  for(let y=0;y<height;y++){
    const v=(y+.5)/height,altitude=(v-.5)*Math.PI;
    const h=Math.sin(altitude),r=Math.cos(altitude),blue=Math.sqrt(clamp(h));
    const band=clamp((h-.012)*16)*clamp((.72-h)*3);
    for(let x=0;x<width;x++){
      const u=(x+.5)/width,offset=(y*width+x)*4;
      const facing=clamp((light.x*cos[x]+light.z*sin[x])*r+light.y*h);
      const haze=facing**9,glow=facing**90;
      let cloud=0;
      if(band>0){
        const billow=noise(u,v*2.4,13)*.48+noise(u,v*2.4,26)*.26+noise(u,v*2.6,52)*.15+
          noise(u,v*2.6,104)*.078+noise(u,v*2.6,208)*.032;
        cloud=clamp((billow-.525)*8.5)*band;
      }
      const pearl=219+29*blue+6*haze+5*cloud;
      const channel=(sky,lit)=>Math.min(255,Math.round(sky*(1-cloud)+lit*cloud));
      pixels[offset]=channel(208-196*blue+39*haze+134*glow,pearl+6);
      pixels[offset+1]=channel(225-113*blue+24*haze+103*glow,pearl+4);
      pixels[offset+2]=channel(244-41*blue+9*haze+49*glow,pearl+11);
      pixels[offset+3]=255;
    }
  }
  const tex=B.RawTexture.CreateRGBATexture(pixels,width,height,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  tex.name="park-sky-panorama";tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  const material=new B.StandardMaterial("daylight",scene);
  material.disableLighting=true;material.backFaceCulling=false;
  material.emissiveTexture=tex;material.disableDepthWrite=true;
  const data=new B.VertexData(),p=[],uv=[],idx=[];
  for(let y=0;y<=32;y++)for(let x=0;x<=64;x++){
    const a=x*tau/64,e=(y/32-.5)*Math.PI,r=400*Math.cos(e);
    p.push(r*Math.cos(a),400*Math.sin(e),r*Math.sin(a));uv.push(x/64,y/32);
    const i=y*65+x;
    if(x<64&&y<32)idx.push(i,i+1,i+65,i+65,i+1,i+66);
  }
  const dome=new B.Mesh("park-sky",scene);
  data.positions=p;data.indices=idx;data.uvs=uv;data.applyToMesh(dome);
  dome.material=material;dome.infiniteDistance=true;dome.applyFog=false;dome.isPickable=false;
}

export function lanterns(scene,shadows,iron,brass,glass){
  const B=BABYLON,M=B.MeshBuilder;
  const batches=new Map();
  function add(mesh,finish,x,y,z){
    mesh.position.set(x,y,z);mesh.material=finish;
    if(!batches.has(finish))batches.set(finish,[]);
    batches.get(finish).push(mesh);
    return mesh;
  }
  function turn(x,z,y,h,b,t,m,n=12){
    return add(M.CreateCylinder("turn",{height:h,diameterBottom:b,diameterTop:t,tessellation:n},scene),m,x,y,z);
  }
  function lantern(x,z,y){
    turn(x,z,y-.62,.24,.21,.71,iron,8);
    turn(x,z,y-.47,.09,.81,.81,brass,8);
    turn(x,z,y,.91,.61,.88,glass,8);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      const path=[-.46,.46].map(h=>new B.Vector3((.38+h*.15)*Math.cos(a),h,(.38+h*.15)*Math.sin(a)));
      add(M.CreateTube("rib",{path,radius:.027,tessellation:5},scene),iron,x,y,z);
    }
    turn(x,z,y+.48,.10,1.08,1.08,iron,8);
    turn(x,z,y+.56,.065,1.11,1.11,brass,8);
    turn(x,z,y+.74,.32,1.12,.23,iron,8);
    turn(x,z,y+1.02,.32,.23,.02,brass);
  }
  function lamp(x,z,twin){
    turn(x,z,.22,.36,1.01,.95,iron);
    turn(x,z,.49,.18,.98,.73,brass);
    turn(x,z,1.04,.97,.72,.5,iron);
    turn(x,z,1.65,.32,.56,.25,iron);
    turn(x,z,3.52,3.62,.26,.17,iron);
    for(const y of [1.5,1.79,4.58,5.08])turn(x,z,y,.084,.39,.39,brass);
    if(!twin){lantern(x,z,5.96);return;}
    turn(x,z,5.42,.36,.35,.04,brass);
    for(const s of [-1,1]){
      const path=B.Curve3.CreateCubicBezier(new B.Vector3(0,4.99,0),new B.Vector3(s*.6,4.71,0),new B.Vector3(s*1.08,4.74,0),new B.Vector3(s*1.08,5.34,0),12).getPoints();
      add(M.CreateTube("bracket",{path,radius:.083,tessellation:8},scene),iron,x,0,z);
      add(M.CreateTorus("scroll",{diameter:.54,thickness:.075,tessellation:18},scene),iron,x+s*.4,4.56,z).rotation.x=Math.PI/2;
      lantern(x+s*1.08,z,6.06);
    }
  }
  for(const side of [-1,1]){
    for(const z of [92,108,132])lamp(side*34,z,false);
    for(const z of [61,77])lamp(side*17,z,true);
    lamp(side*18,126,true);
  }
  for(const [finish,parts] of batches){
    const batch=B.Mesh.MergeMeshes(parts,true,true);
    batch.name="victorian-"+finish.name;batch.isPickable=false;
    if(finish===iron)shadows.addShadowCaster(batch);
  }
}
