// A single lightweight camera-centred spherical atmosphere. Clouds are
// original procedural artwork baked once, not an external sky photograph.
// Horizon RGB is drawn from the scene fog, making the far ground and
// atmospheric panorama join continuously; below-horizon sky is opaque haze.
const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function hash(x,y){let k=Math.imul(x+521,1597334677)^Math.imul(y+177,3812015801);k=Math.imul(k^(k>>>15),2246822519);return ((k^(k>>>13))>>>0)/4294967295;}
// Wrapped horizontal coordinates guarantee identical panorama seam.
function valueNoise(u,v,n,m=n){
 const x=u*n,y=v*m,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,s=a*a*(3-2*a),t=b*b*(3-2*b),wrap=q=>((q%n)+n)%n;
 return mix(mix(hash(wrap(i),j),hash(wrap(i+1),j),s),mix(hash(wrap(i),j+1),hash(wrap(i+1),j+1),s),t);
}
export function bakeParkSky(width,height,horizon,sun){
 const pixels=new Uint8Array(width*height*4),angles=Array.from({length:width},(_,x)=>(x+.5)/width*TAU),sin=angles.map(Math.sin),cos=angles.map(Math.cos);
 for(let j=0;j<height;j++){
  const v=(j+.5)/height,a=(v-.5)*Math.PI,h=Math.sin(a),r=Math.cos(a);
  const high=smooth(0,.95,h),haze=smooth(.012,.28,h),cloudBand=smooth(.013,.12,h)*(1-smooth(.78,.99,h));
  // Distant haze gradually hiding flatter bands; billowy cloud banks form
  // a panoramic but non-uniform arch. Lower band wider than high clouds.
  const cv=.35+Math.log1p(Math.max(0,h)*3)*.38;
  for(let x=0;x<width;x++){
   const u=(x+.5)/width,off=(j*width+x)*4,facing=clamp(sun.x*cos[x]*r+sun.z*sin[x]*r+sun.y*h);
   const warm=facing**12*haze,halo=facing**60*haze;
   let rgb=[mix(horizon[0],mix(124,50,high),haze)+18*warm+34*halo,
            mix(horizon[1],mix(184,116,high),haze)+11*warm+25*halo,
            mix(horizon[2],mix(224,179,high),haze)+5*warm+12*halo];
   if(cloudBand>0){
    const broad=valueNoise(u+.065,cv,10,8),distort=(valueNoise(u,cv,17,11)-.5)*.024;
    const field=.53*valueNoise(u+distort,cv,16,12)+.25*valueNoise(u,cv+.16,32,22)+.13*valueNoise(u,cv,64,42)+.065*valueNoise(u,cv,128,70)+.025*valueNoise(u,cv,256,120);
    const density=field*.78+broad*.22;
    const opacity=smooth(.525,.675,density)*cloudBand*.91;
    const core=smooth(.58,.75,density),base=[222+27*core+8*warm,231+19*core+4*warm,241+12*core];
    rgb=rgb.map((c,k)=>mix(c,base[k],opacity));
   }
   // Tiny deterministic dither prevents visible 8-bit gradient bands.
   const dither=(hash(x,j)-.5)*1.3;
   for(let k=0;k<3;k++)pixels[off+k]=Math.round(clamp(rgb[k]+dither,0,255));pixels[off+3]=255;
  }
 }
 return pixels;
}
export function daylightSky(scene,sun,compact=false){
 const B=BABYLON,width=compact?512:1024,height=width/2;
 const fog=scene.fogColor||new B.Color3(.67,.79,.87),horizon=[fog.r*255,fog.g*255,fog.b*255],direction=sun.direction.negate().normalize();
 const pixels=bakeParkSky(width,height,horizon,direction);
 const tex=B.RawTexture.CreateRGBATexture(pixels,width,height,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
 tex.name='park-sky-atmosphere-panorama';tex.wrapU=B.Texture.WRAP_ADDRESSMODE;tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;
 const mat=new B.StandardMaterial('park-sky-atmosphere',scene);
 mat.disableLighting=true;mat.backFaceCulling=false;mat.diffuseColor.set(0,0,0);mat.specularColor.set(0,0,0);mat.emissiveColor.set(0,0,0);mat.emissiveTexture=tex;mat.disableDepthWrite=true;mat.disableDepthTest=false;
 const mesh=new B.Mesh('park-sky',scene),data=new B.VertexData(),p=[],uv=[],idx=[];
 const rows=compact?24:32,cols=compact?48:64;
 for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
  const a=x*TAU/cols,e=(y/rows-.5)*Math.PI,r=350*Math.cos(e);
  p.push(r*Math.cos(a),350*Math.sin(e),r*Math.sin(a));uv.push(x/cols,y/rows);
  const i=y*(cols+1)+x;if(x<cols&&y<rows)idx.push(i,i+1,i+cols+1,i+cols+1,i+1,i+cols+2);
 }
 data.positions=p;data.indices=idx;data.uvs=uv;data.applyToMesh(mesh);
 mesh.material=mat;mesh.infiniteDistance=true;mesh.applyFog=false;mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=true;
 mesh.metadata={skyAtmosphere:true,resolution:[width,height],bytes:pixels.byteLength,clouds:'baked procedural panorama'};
 mesh.onDisposeObservable.add(()=>{mat.dispose(false,false);tex.dispose();});
 return mesh;
}
