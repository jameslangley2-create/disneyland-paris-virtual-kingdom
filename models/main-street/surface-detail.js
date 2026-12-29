// Authored tileable surface patterns. Shared diffuse + height field keeps
// pavers and facade relief aligned, including across the repeating UV seam.
// The compact/mobile profile uses baked lighting in diffuse only.
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const mod=(x,n)=>((x%n)+n)%n;
function hash(x,y,s=1){let n=Math.imul(x+173,374761393)^Math.imul(y+271,668265263)^Math.imul(s,2246822519);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(u,v,n,seed){const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,s=a*a*(3-2*a),t=b*b*(3-2*b),x0=mod(i,n),x1=mod(i+1,n),y0=mod(j,n),y1=mod(j+1,n);return (hash(x0,y0,seed)*(1-s)+hash(x1,y0,seed)*s)*(1-t)+(hash(x0,y1,seed)*(1-s)+hash(x1,y1,seed)*s)*t;}
const lerp=(a,b,t)=>a+(b-a)*t;
const profiles={
 road:{cols:12,rows:24,seed:62,joint:.018,bevel:.055,grout:[141,125,117],colours:[[189,148,133],[173,137,128],[182,141,127],[164,128,120],[196,158,145],[178,151,141],[187,153,143],[175,139,124]],bump:.43},
 sidewalk:{cols:8,rows:8,seed:17,joint:.012,bevel:.041,grout:[150,141,127],colours:[[213,196,168],[202,186,161],[219,203,177],[199,183,159],[210,196,176],[205,192,169]],bump:.31},
 brick:{cols:8,rows:16,seed:33,joint:.034,bevel:.072,grout:[178,173,163],colours:[[229,224,217],[221,216,208],[236,231,224],[209,204,197],[225,220,211],[232,227,219]],bump:.50},
 paint:{cols:1,rows:10,seed:105,joint:.022,bevel:.075,grout:[194,189,182],colours:[[235,233,226],[229,225,217],[236,232,223]],bump:.24}
};
export function makeDetailPixels(kind,size,withNormals=true){
 const p=profiles[kind];if(!p&&kind!=='turf')throw Error('Unknown surface detail '+kind);
 if(![128,256,512].includes(size))throw Error('Unsupported texture size');
 const pixels=new Uint8Array(size*size*4),height=withNormals?new Float32Array(size*size):null;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  if(kind==='turf'){
   const u=(x+.5)/size,v=(y+.5)/size,patch=noise(u,v,5,31)-.5,grain=noise(u,v,48,97)-.5,blade=hash(x,y,214)-.5;
   const streak=noise(u,v,96,311)-.5,shade=patch*25+grain*18+blade*16+streak*11,o=(y*size+x)*4;
   pixels[o]=Math.round(clamp(99+shade+patch*9,0,255));pixels[o+1]=Math.round(clamp(130+shade,0,255));pixels[o+2]=Math.round(clamp(83+shade*.7,0,255));pixels[o+3]=255;
   if(height)height[y*size+x]=grain*.12+blade*.04+streak*.06;
   continue;
  }
  const u=(x+.5)/size,v=(y+.5)/size,row=Math.floor(v*p.rows),U=u*p.cols+(kind==='paint'?0:(row%2)*.5),col=Math.floor(U),fx=U-col,fy=v*p.rows-row;
  const tx=Math.min(fx,1-fx),ty=Math.min(fy,1-fy);
  const grain=noise(u,v,64,p.seed+4)-.5,cloud=noise(u,v,8,p.seed+7)-.5,mottle=noise(u,v,29,p.seed+11)-.5,fleck=hash(x,y,p.seed+13)-.5;
  // Slightly worn edges, not perfectly computer-generated rectangles.
  const ex=kind==='paint'?1:tx+(mottle+.15*fleck)*.023,ey=ty+(mottle+.13*fleck)*.021;
  const bevel=clamp((Math.min(ex,ey)-p.joint)/p.bevel),round=bevel*bevel*(3-2*bevel);
  const colour=p.colours[Math.floor(hash(mod(col,p.cols),mod(row,p.rows),p.seed)*.999999*p.colours.length)];
  const edgeShade=(fy<.15?1.0:fy>.86?-4.0:0)*(1-round)+Math.max(0,1-round)*3;
  const speck=grain*13+cloud*16+mottle*9+fleck*7;
  const i=y*size+x,o=i*4;
  for(let c=0;c<3;c++)pixels[o+c]=Math.round(clamp(lerp(p.grout[c],colour[c],round)+speck+edgeShade,0,255));
  pixels[o+3]=255;
  if(height)height[i]=round*p.bump+grain*.024+mottle*.034+fleck*.009;
 }
 if(!height)return {pixels,normal:null};
 const normal=new Uint8Array(pixels.length);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,dx=(height[y*size+mod(x-1,size)]-height[y*size+mod(x+1,size)])*.85,dy=(height[mod(y-1,size)*size+x]-height[mod(y+1,size)*size+x])*.85,k=127/Math.hypot(dx,dy,1);
  normal.set([Math.round(128+dx*k),Math.round(128+dy*k),Math.round(128+k),255],i*4);
 }
 return {pixels,normal};
}
export function makeDetailTextures(scene,kind,{compact=false,repeatU=1,repeatV=1}={}){
 const B=BABYLON,size=compact?256:512,caps=scene.getEngine().getCaps(),relief=!compact&&!!caps.standardDerivatives;
 const data=makeDetailPixels(kind,size,relief);
 const make=(bytes,label)=>{const t=B.RawTexture.CreateRGBATexture(bytes,size,size,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);t.name='ms-authored-'+kind+'-'+label;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.uScale=repeatU;t.vScale=repeatV;t.anisotropicFilteringLevel=compact?2:Math.min(8,caps.maxAnisotropy||8);return t;};
 return {diffuse:make(data.pixels,'diffuse'),bump:data.normal?make(data.normal,'normal'):null};
}
// A single, low-opacity batch darkens contact edges next to the road kerbs
// and storefronts. It is a visual decal only; no ray picks or collisions.
export function buildStreetContactShading(scene,root,street){
 const B=BABYLON,positions=[],normals=[],uvs=[],indices=[];
 const strip=(inner,outer,z0,z1,y)=>{const n=positions.length/3;positions.push(inner,y,z0,outer,y,z0,inner,y,z1,outer,y,z1);normals.push(0,1,0,0,1,0,0,1,0,0,1,0);uvs.push(0,0,1,0,0,1,1,1);indices.push(n,n+2,n+1,n+1,n+2,n+3);};
 for(const side of [-1,1]){
  // Road narrows between raised kerbs; avoid drains being visibly overpainted.
  strip(side*8.14,side*9.035,street.endZ,street.startZ,.116);
  // The two continuous facade blocks stop at the six-unit cross-street.
  for(const [a,b] of [[street.endZ,-20],[-14,street.startZ]])strip(side*11.9,side*13.12,a,b,.139);
 }
 const data=new Uint8Array(64*4);
 for(let i=0;i<64;i++){const t=i/63;data.set([48,39,34,Math.round(61*t*t*(3-2*t))],i*4);}
 const tex=B.RawTexture.CreateRGBATexture(data,64,1,scene,false,false,B.Texture.BILINEAR_SAMPLINGMODE);tex.name='street-contact-gradient';tex.hasAlpha=true;tex.wrapU=tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;
 const mat=new B.StandardMaterial('ms-contact-shading',scene);mat.diffuseTexture=tex;mat.emissiveTexture=tex;mat.useAlphaFromDiffuseTexture=true;mat.disableLighting=true;mat.backFaceCulling=false;mat.specularColor.set(0,0,0);mat.alpha=.82;mat.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
 const vd=new B.VertexData();Object.assign(vd,{positions,normals,uvs,indices});const mesh=new B.Mesh('ms-contact-shading-batch',scene);vd.applyToMesh(mesh);mesh.parent=root;mesh.material=mat;mesh.isPickable=false;mesh.receiveShadows=false;mesh.freezeWorldMatrix();mesh.metadata={visualOnly:true,strips:6};return mesh;
}

// Soft static contact shadows ground Victorian lamp bases even when live
// shadows are disabled on low-powered phones. Six quads, one draw call.
export function buildLampContactShading(scene,root,lamps){
 const B=BABYLON,n=64,pixels=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2)),alpha=Math.round(108*Math.max(0,1-r)**1.65);pixels.set([48,40,34,alpha],(y*n+x)*4);}
 const tex=B.RawTexture.CreateRGBATexture(pixels,n,n,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);tex.name='ms-lamp-contact-radial';tex.hasAlpha=true;tex.wrapU=tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;
 const mat=new B.StandardMaterial('ms-lamp-contact-mat',scene);mat.diffuseTexture=tex;mat.emissiveTexture=tex;mat.useAlphaFromDiffuseTexture=true;mat.disableLighting=true;mat.transparencyMode=B.Material.MATERIAL_ALPHABLEND;mat.backFaceCulling=false;mat.specularColor.set(0,0,0);
 const positions=[],normals=[],uvs=[],indices=[];
 for(const {x,z} of lamps){const i=positions.length/3,r=.74,dx=.15,dz=-.05;positions.push(x-r+dx,.141,z-r+dz,x+r+dx,.141,z-r+dz,x-r+dx,.141,z+r+dz,x+r+dx,.141,z+r+dz);normals.push(0,1,0,0,1,0,0,1,0,0,1,0);uvs.push(0,0,1,0,0,1,1,1);indices.push(i,i+2,i+1,i+1,i+2,i+3);}
 const vd=new B.VertexData();Object.assign(vd,{positions,normals,uvs,indices});const mesh=new B.Mesh('ms-lamp-contact-batch',scene);vd.applyToMesh(mesh);mesh.parent=root;mesh.material=mat;mesh.isPickable=false;mesh.receiveShadows=false;mesh.freezeWorldMatrix();mesh.metadata={visualOnly:true,lamps:lamps.length};return mesh;
}
