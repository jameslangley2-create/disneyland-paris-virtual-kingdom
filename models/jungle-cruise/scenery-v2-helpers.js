// Virtual Kingdom Jungle Cruise V2 — authored isometric-world scenery kit.
// Geometry is real and camera independent; layered vegetation is batched by material.
// The protocol describes a piecewise-linear navigation centreline. These helpers preserve
// that centreline and safe half-width, with raised but gentle shore terrain outside it.
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const seededRandom=(seed=7)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function centre(x,layout){
 const b=layout.bends||layout.centerline||[0,0,0,0,0],L=layout.length||32,p=clamp(x/L,0,1)*(b.length-1),i=Math.min(b.length-2,Math.floor(p));
 return b[i]+(b[i+1]-b[i])*(p-i);
}
export function bankY(x,z,layout){
 const d=Math.abs(z-centre(x,layout))-(layout.halfWidth??5);
 return Math.round(clamp(d*.3,0,.55)*1000)/1000;
}
const hash=(str)=>String(str).split('').reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
function qualityLow(q){return q===false||q==='low'||(typeof q==='number'&&q<.85);}
export function createJungleArtKit(scene,{quality=1,name='jungle-art-v2',seed=7,artDirectionExperiment=false}={}){
 const B=globalThis.BABYLON;if(!B)throw Error('Jungle art requires Babylon.js');
 const art=!!artDirectionExperiment,low=qualityLow(quality),random=seededRandom(seed),V=(x=0,y=0,z=0)=>new B.Vector3(x,y,z);
 const root=new B.TransformNode(name,scene),materials=[],textures=[],animations=[],leafBatches=new Map();
 let terrainLayout=null,waterShader=null,terrainSurface=null,contactMaterial=null,disposed=false,finished=false;
 const staticShade=[];
 const node=(n,p=root)=>{const q=new B.TransformNode(n,scene);q.parent=p??root;return q;};
 function material(n,hex,spec=.055,em=0,opt={}){
  const m=new B.StandardMaterial(name+'-'+n,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(spec,spec,spec);m.specularPower=opt.specPower??36;
  if(em)m.emissiveColor=m.diffuseColor.scale(em);if(opt.twoSided)m.backFaceCulling=false;if(opt.alpha!=null)m.alpha=opt.alpha;
  if(opt.unlit)m.disableLighting=true;materials.push(m);return m;
 }
 function tex(n,scale=1){
  // Each texture is owned once by the active art kit. Existing original albedos
  // are real UV-mapped surfaces, not room screenshots.
  const t=new B.Texture(new URL('./materials/'+n+'.webp',import.meta.url).href,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE);
  t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.uScale=t.vScale=scale;t.anisotropicFilteringLevel=low?2:4;textures.push(t);return t;
 }
 const leafTex=tex('leaf'),stoneTex=tex(art?'v2-exp-stone':'rock'),woodTex=tex(art?'v2-exp-timber':'wood'),soilTex=tex('soil'),canopyTex=tex(art?'v2-exp-canopy':'v2-canopy',art?1.15:1.4),barkTex=tex('v2-bark'),thatchTex=tex('v2-thatch',1.2),bankTex=tex('v2-bank'),broadTex=art?tex('v2-exp-leaf'):null;
 const mat={
  sand:material('sand','#f1d6a4'),earth:material('earth','#a58d57'),grass:material('grass','#4f7334'),moss:material('moss','#738942'),
  rock:material('rock','#c6c0a4'),rockDark:material('rock-dark','#8f9381'),stone:material('weathered-cut-stone','#d0b78c'),
  wood:material('wood','#d5a777'),woodDark:material('wood-dark','#785136'),woodLight:material('wood-light','#f0c28a'),
  thatch:material('thatch','#d4ae6b'),rope:material('rope','#d4b681'),brass:material('brass','#d0a657',.7),iron:material('iron','#504b40',.45),
  cream:material('cream','#f4e3ba'),red:material('red','#bf3f2f'),leafDeep:material('leaf-deep','#84bc75',.08,.045,{twoSided:true}),
  leafMid:material('leaf-mid','#c5e59c',.13,.065,{twoSided:true}),leafLight:material('leaf-light','#e5f5ac',.16,.085,{twoSided:true}),
  leafGold:material('leaf-gold','#f6df8a',.13,.07,{twoSided:true}),leafDark:material('leaf-shadow','#518a65',.055,.04,{twoSided:true}),
  canopyDeep:material('canopy-deep','#b4dca1',.035,.060),canopyMid:material('canopy-mid','#d1ed9b',.045,.072),canopyDark:material('canopy-dark','#9fbd8a',.025,.040),flowerRed:material('flame-flower','#e85235',.12,.12,{twoSided:true}),flowerWhite:material('ivory-flower','#ffefd1',.13,.12,{twoSided:true}),
  pink:material('orchid-pink','#ed75a5',.1,.12,{twoSided:true}),blue:material('indigo-blue','#577fa5',.09,.06),
  foam:material('water-foam','#defef0',.1,.65,{alpha:.83,twoSided:true}),bark:material('bark','#917151'),stoneLight:material('stone-light','#e1c7a0'),
  shadow:material('ground-contact','#123127',0,0,{unlit:true,alpha:.20,twoSided:true}),
  water:material('water-fallback','#238f98',.5,.16,{twoSided:true})
 };
 for(const k of ['rock','rockDark','stone','stoneLight'])mat[k].diffuseTexture=stoneTex;
 for(const k of ['wood','woodDark','woodLight','bark','thatch'])mat[k].diffuseTexture=woodTex;
 for(const k of ['leafDeep','leafMid','leafLight','leafGold','leafDark']){mat[k].diffuseTexture=leafTex;mat[k].specularPower=21;mat[k].twoSidedLighting=true;}
 for(const k of ['canopyDeep','canopyMid','canopyDark'])mat[k].diffuseTexture=canopyTex;
 mat.thatch.diffuseTexture=thatchTex;mat.thatch.diffuseColor.set(.95,.89,.79);mat.thatch.specularColor.set(.018,.018,.018);
 mat.bark.diffuseTexture=barkTex;mat.bark.diffuseColor.set(.91,.90,.82);
 mat.earth.diffuseTexture=soilTex;
 if(art){
  mat.wood.diffuseColor=B.Color3.FromHexString('#c6a47c');mat.woodDark.diffuseColor=B.Color3.FromHexString('#84694b');mat.woodLight.diffuseColor=B.Color3.FromHexString('#d6b187');
  mat.bark.diffuseColor=B.Color3.FromHexString('#9e8971');mat.bark.specularColor.set(.014,.014,.014);
  mat.brass.diffuseColor=B.Color3.FromHexString('#a17b43');mat.brass.specularColor.set(.29,.26,.19);mat.brass.specularPower=48;
  mat.rope.diffuseColor=B.Color3.FromHexString('#b39d75');mat.rope.specularColor.set(.018,.018,.018);mat.thatch.diffuseColor=B.Color3.FromHexString('#cab68c');
  mat.rock.diffuseColor=B.Color3.FromHexString('#c5c1af');mat.rockDark.diffuseColor=B.Color3.FromHexString('#969480');mat.stoneLight.diffuseColor=B.Color3.FromHexString('#ded3b7');
  mat.canopyDeep.diffuseColor=B.Color3.FromHexString('#cae5b9');mat.canopyMid.diffuseColor=B.Color3.FromHexString('#d4ebb5');mat.canopyDark.diffuseColor=B.Color3.FromHexString('#a4c2a0');
 }

 const resolve=m=>typeof m==='string'?mat[m]||mat.stone:m||mat.stone;
 const add=(mesh,x,y,z,m,parent=root)=>{mesh.parent=parent||root;mesh.position.set(x,y,z);mesh.material=resolve(m);mesh.isPickable=false;mesh.receiveShadows=true;return mesh;};
 const box=(n,x,y,z,w,h,d,m,p=root,yaw=0)=>{const q=add(B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene),x,y,z,m,p);q.rotation.y=yaw;return q;};
 const ellipsoid=(n,x,y,z,w,h,d,m,p=root,segments=12)=>{const q=add(B.MeshBuilder.CreateSphere(n,{diameter:1,segments:low?Math.min(segments,9):segments},scene),x,y,z,m,p);q.scaling.set(w,h,d);return q;};
 const cylinder=(n,x,y,z,h,bot,top,m,p=root,sides=12)=>add(B.MeshBuilder.CreateCylinder(n,{height:h,diameterBottom:bot,diameterTop:top,tessellation:low?Math.min(sides,10):sides},scene),x,y,z,m,p);
 function tube(n,points,r,m,p=root,{radii=null,sides=10,cap=B.Mesh.CAP_ALL,updatable=false}={}){
  const path=points.map(q=>q instanceof B.Vector3?q:V(...q)),q=B.MeshBuilder.CreateTube(n,{path,radius:r,radiusFunction:radii?(i,dist)=>radii[Math.min(radii.length-1,i)]:undefined,tessellation:low?Math.min(sides,7):sides,cap,updatable},scene);
  return add(q,0,0,0,m,p);
 }
 function custom(n,positions,indices,m,p=root,uvs=null,colors=null){
  const q=new B.Mesh(n,scene),normals=[];B.VertexData.ComputeNormals(positions,indices,normals);
  const data=new B.VertexData();data.positions=positions;data.indices=indices;data.normals=normals;data.uvs=uvs||Array(positions.length/3*2).fill(0);
  if(colors)data.colors=colors;data.applyToMesh(q);add(q,0,0,0,m,p);if(colors){q.useVertexColors=true;q.hasVertexAlpha=false;}return q;
 }
 const own=(m)=>{materials.push(m);return m;},ownTexture=(t)=>{textures.push(t);return t;};
 function terrain(layout,{palette={},extent=18}={}){
  terrainLayout=layout;const L=layout.length||32,waterHalf=layout.halfWidth??5;
  const coreRows=low?48:72,COLS=low?11:15,extension=L<=12?16:23,extraRows=low?12:18;
  extent=Math.max(extent,L<=12?22:36);
  const xs=[];
  for(let j=0;j<extraRows;j++)xs.push(-extension+j*extension/extraRows);
  for(let j=0;j<=coreRows;j++)xs.push(L*j/coreRows);
  for(let j=1;j<=extraRows;j++)xs.push(L+j*extension/extraRows);
  const ROWS=xs.length-1,x0=xs[0],x1=xs[ROWS];
  // uv.x runs lengthwise, uv.y across river, allowing a genuine moving
  // caustic field with shore highlights. The ribbon matches the sim exactly.
  const wp=[],wi=[],wu=[],understoryTex=art?tex('v2-exp-understory'):null;
  // Visual erosion beyond—not inside—the safe navigable channel.
  const shoreD=(x,side)=>.13+.22*(.5+.5*Math.sin(x*.67+side*2.7))+.14*(.5+.5*Math.sin(x*1.87-side*1.32));
  terrainSurface=(x,z)=>{const c=centre(x,layout),side=z<c?-1:1,d=Math.abs(z-c)-waterHalf,sd=shoreD(x,side);let y=bankY(x,z,layout)*clamp((d-sd)/.65,0,1);if(d>3.5)y+=Math.min(art?.54:.4,(d-3.5)*(art?.048:.032))*Math.sin(x*.47+side*1.43)*Math.sin(z*.65);if(art&&d>4.0)y+=Math.min(.16,(d-4.0)*.025)*Math.sin(x*.19+side*2)*Math.cos(z*.32);return y;};
  for(let i=0;i<=ROWS;i++){
   const x=xs[i],c=centre(x,layout);
   for(let j=0;j<=8;j++){const s=j/8;wp.push(x,-.012,c+(2*s-1)*(waterHalf+shoreD(x,s<.5?-1:1)+.035));wu.push(x*.13,s);if(i&&j){const k=i*9+j;wi.push(k-10,k-9,k-1,k-9,k,k-1);}}
  }
  const S=B.Effect.ShadersStore;
  if(!S.vkJungleV2WaterVertexShader){
   S.vkJungleV2WaterVertexShader=`precision highp float; attribute vec3 position; attribute vec2 uv; uniform mat4 worldViewProjection; uniform mat4 world; varying vec3 wp; varying vec2 uvWater; void main(){wp=(world*vec4(position,1.)).xyz;uvWater=uv;gl_Position=worldViewProjection*vec4(position,1.);}`;
   S.vkJungleV2WaterFragmentShader=`precision highp float; varying vec3 wp; varying vec2 uvWater; uniform float time; uniform vec3 deepColor; uniform vec3 shallowColor; uniform vec3 glintColor;
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 p=wp.xz; float edge=min(uvWater.y,1.-uvWater.y);float s=1.-smoothstep(.01,.32,edge);
float n=N(p*.25+vec2(time*.025,-time*.014));float warp=N(p*.63+vec2(-time*.08,time*.035));
float w1=N(vec2(p.x*2.5+warp*2.-time*.38,p.y*5.7+warp*1.4+time*.13));
float w2=N(vec2(p.x*.77+warp*1.4+time*.18,p.y*4.6-warp*2.2-time*.18));float bright=pow(smoothstep(.52,.94,w1),4.)*.13+pow(smoothstep(.60,.94,w2),3.)*.14;
float streak=pow(max(0.,sin(p.x*2.4+sin(p.y*1.6+time*.31)*1.8+warp*2.4)*sin(p.y*3.5+p.x*.64-time*.47)),8.)*.123;
float sparkle=pow(smoothstep(.70,.99,N(vec2(p.x*7.+time*.67,p.y*11.-time*.19))),6.)*.102;
float shore=(1.-smoothstep(.002,.028,edge))*(.025+.045*N(vec2(p.x*4.+time*.36,p.y*3.)));
vec3 c=mix(deepColor,shallowColor,s*.48+n*.17);float sh=N(p*.19+vec2(.8,0.))*.15;
float shade=(.5+.5*sin(warp*1.4+p.x*.8))*s; c*=.85+sh-.12*shade;
vec3 forest=vec3(.075,.22,.105); c=mix(c,forest,shade*.17);
float sunpatch=smoothstep(.37,.76,N(p*.21+vec2(2.4,1.7))); c+=glintColor*vec3(1.,1.,1.-sunpatch*.15)*((bright+streak+sparkle)*(.62+.58*sunpatch)+shore);gl_FragColor=vec4(c,1.);
}`;
  }
  waterShader=own(new B.ShaderMaterial(name+'-river',scene,{vertex:'vkJungleV2Water',fragment:'vkJungleV2Water'},{attributes:['position','uv'],uniforms:['world','worldViewProjection','time','deepColor','shallowColor','glintColor']}));
  waterShader.backFaceCulling=false;waterShader.setFloat('time',0);
  waterShader.setColor3('deepColor',B.Color3.FromHexString(palette.deepWater||'#08707d'));waterShader.setColor3('shallowColor',B.Color3.FromHexString(palette.shallowWater||'#39b6ac'));waterShader.setColor3('glintColor',B.Color3.FromHexString(palette.glint||'#c9f6e2'));
  const w=custom('continuous navigable channel',wp,wi,waterShader,root,wu);w.receiveShadows=false;w.metadata={noBatch:true,noShadow:true};
  // Two continuous sculpted banks. Material is a single soil atlas and
  // blended vertex colours, rather than thousands of terrain tiles.
  for(let side of [-1,1]){
   const pos=[],ix=[],uv=[],colors=[],outerColors=[],sand=B.Color3.FromHexString(palette.sand||'#dfd0a1'),earth=B.Color3.FromHexString(palette.earth||'#c4b38c'),grass=B.Color3.FromHexString(palette.grass||'#7da06a');
   for(let j=0;j<=ROWS;j++){
    const x=xs[j],c=centre(x,layout);
    for(let i=0;i<=COLS;i++){
     // Concentrate samples around the navigable shoreline.
     const f=i/COLS,sd=shoreD(x,side),d=sd+(extent-waterHalf-sd)*Math.pow(f,1.9),z=c+side*(waterHalf+d);
     let y=terrainSurface(x,z);
     pos.push(x,y,z);uv.push(x*.31,z*.31);
     const cc=B.Color3.Lerp(sand,B.Color3.Lerp(earth,grass,clamp((d-1.5)/3.0,0,1)),clamp((d-.22)/1.75,0,1));
     const shade=.93+.15*Math.sin(x*.95+z*.62)+.09*Math.sin(z*3.09+x*1.81);
     colors.push(cc.r*shade,cc.g*shade,cc.b*shade,1);
     const grassAlpha=clamp((d-1.75)/3.1,0,1);outerColors.push(.88*shade,.95*shade,.84*shade,grassAlpha*grassAlpha*(3-2*grassAlpha));
     if(j&&i){const k=j*(COLS+1)+i; if(side>0)ix.push(k-COLS-2,k,k-COLS-1,k-COLS-2,k-1,k);else ix.push(k-COLS-2,k-COLS-1,k,k-COLS-2,k,k-1);}
    }
   }
   const bm=material('bank-'+side,'#ffffff',.03,.015,{twoSided:true});bm.diffuseTexture=bankTex;bm.diffuseColor.set(.98,.98,.95);bm.emissiveColor.set(.055,.070,.044);
   const b=custom('sculpted shaded bank '+side,pos,ix,bm,root,uv,colors);b.metadata={noBatch:true,noShadow:true};
   if(art&&understoryTex){
    // Low-cost organic texture transition along the banks; no hard material
    // seam or rows of decor. The two transparent overlays share one atlas.
    const um=material('interwoven forest floor-'+side,'#c4ce9f',.018,.035,{twoSided:true,alpha:1});um.diffuseTexture=understoryTex;
    um.transparencyMode=B.Material.MATERIAL_ALPHABLEND;um.disableDepthWrite=true;
    const po=pos.map((v,i)=>i%3===1?v+.018:v),q=custom('soft interwoven understory bank '+side,po,ix,um,root,uv,outerColors);q.hasVertexAlpha=true;q.receiveShadows=false;q.metadata={noBatch:true,noShadow:true};
   }

  }
  return w;
 }
 const getBank=(x,z,l=terrainLayout)=>l?(art&&terrainSurface&&Math.abs(z-centre(x,l))-(l.halfWidth??5)>3.5?terrainSurface(x,z):bankY(x,z,l)):0;
 const getCentre=(x,l=terrainLayout)=>l?centre(x,l):0;
 function leafBatch(material,parent=root){
  // Dynamic actor-specific plants may opt out; scenery is rooted at identity.
  const mt=resolve(material),stem=mt.name+'|'+parent.uniqueId;let key=stem+'|0',n=0;
  while(leafBatches.has(key)&&leafBatches.get(key).positions.length/3>54500){key=stem+'|'+(++n);}
  if(!leafBatches.has(key))leafBatches.set(key,{material:mt,parent,positions:[],indices:[],uvs:[],colors:[]});
  return leafBatches.get(key);
 }
 function leaf(origin,angle,length,width,rise,material,{parent=root,steps=low?7:12,drop=.38,cut=0,twist=0,skew=0}={}){
  const b=leafBatch(material,parent),base=b.positions.length/3,ac=Math.cos(angle),as=Math.sin(angle);
  // A broad, folded three-dimensional leaf with tapered serrated edge,
  // raised midrib, lopsided silhouette and gently rolled outer edges.
  for(let j=0;j<=steps;j++){
   const t=j/steps,s=Math.pow(Math.sin(Math.PI*t),.82),edge=s*(1-cut*(j%2)*.32),bend=rise*Math.sin(Math.PI*t*.9)-drop*length*t*t,axisX=origin[0]+ac*length*t,axisZ=origin[2]+as*length*t;
   const columns=low?3:5;
   for(let k=0;k<columns;k++){
    const q=k/(columns-1)*2-1,w=width*edge*q*(q<0?1-skew:1+skew),y=origin[1]+bend+(.13+.04*Math.sin(t*6))*length*s*(1-Math.abs(q))+.09*length*s*q*twist-.075*Math.abs(q)*length*s;
    b.positions.push(axisX-as*w,y,axisZ+ac*w);b.uvs.push(k/(columns-1),t);
    const f=(.86+.12*s)*(.80+.20*(1-Math.abs(q)))+.05*Math.sin(j*2+k);
    b.colors.push(f,f,f,1);
    if(j&&k){const i=base+j*columns+k;b.indices.push(i-columns-1,i-1,i-columns,i-columns,i-1,i);}
   }
  }
 }
 function rock(x,y,z,size=1,{height=.63,width=1,depth=.74,seed:rs=hash(x+':'+z),moss=true,material='rock',parent=root,yaw=null}={}){
  if(art&&Math.abs(y-getBank(x,z))<.90)shadeStamp(x+.08*size,z+.04*size,size*width*1.0,size*depth*.95,.32);
  const r=seededRandom(rs),q=B.MeshBuilder.CreateIcoSphere('sculpted boulder',{radius:1,subdivisions:low?2:3,flat:false},scene),
  pp=q.getVerticesData(B.VertexBuffer.PositionKind),uv=q.getVerticesData(B.VertexBuffer.UVKind),colors=[];
  for(let i=0;i<pp.length;i+=3){
   let a=pp[i],b=pp[i+1],c=pp[i+2],f=1+.12*Math.sin(a*5.3+c*8.1)+.085*Math.sin(b*11.4+c*5.8)+.06*Math.sin(a*16+b*5);
   pp[i]=a*f;pp[i+1]=b*f*(b>.24?1:.87);pp[i+2]=c*f;
   const g=moss?clamp((b-.04)*1.15+.20*Math.sin(a*5+c*4),0,.76):0,h=.85+.14*Math.sin(a*6+b*5-c*5);
   colors.push((1-g*.54)*h,(1-g*.20)*h,(1-g*.64)*h,1);
  }
  const ix=q.getIndices(),normals=[];B.VertexData.ComputeNormals(pp,ix,normals);q.setVerticesData(B.VertexBuffer.PositionKind,pp);q.setVerticesData(B.VertexBuffer.NormalKind,normals);
  if(uv)q.setVerticesData(B.VertexBuffer.UVKind,uv);q.setVerticesData(B.VertexBuffer.ColorKind,colors);q.useVertexColors=true;
  add(q,x,y,z,material,parent);q.scaling.set(size*width,size*height,size*depth);q.rotation.y=yaw??r()*TAU;
  return q;
 }
 function sculptCanopy(x,y,z,w,h,d,m,parent=root,seed=7){
  // Irregular lobed silhouettes with UV-mapped clusters of actual tiny leaves.
  const Bq=B.MeshBuilder.CreateSphere('sculpted scalloped rainforest crown',{diameter:1,segments:low?6:9},scene),p=Bq.getVerticesData(B.VertexBuffer.PositionKind),ix=Bq.getIndices(),colors=[],normals=[];
  for(let i=0;i<p.length;i+=3){const a=p[i],b=p[i+1],c=p[i+2],k=1+.13*Math.sin(a*15+c*8+seed)*Math.sin(b*14+c*6)+.12*Math.sin(c*12-b*13+seed*.37)+.064*Math.sin(a*28+b*9);
   p[i]=a*k;p[i+1]=b*k;p[i+2]=c*k;const shade=.83+.30*(b+.5)+.06*Math.sin(a*11+c*8);colors.push(shade,shade,shade,1);
  }
  B.VertexData.ComputeNormals(p,ix,normals);Bq.setVerticesData(B.VertexBuffer.PositionKind,p);Bq.setVerticesData(B.VertexBuffer.NormalKind,normals);Bq.setVerticesData(B.VertexBuffer.ColorKind,colors);Bq.useVertexColors=true;
  add(Bq,x,y,z,m,parent);Bq.scaling.set(w,h,d);return Bq;
 }
 function shadeStamp(x,z,rx,rz,alpha=.24){
  if(terrainLayout&&!finished)staticShade.push({x,z,rx,rz,alpha});
 }
 function flushShade(){
  if(!terrainLayout||!staticShade.length)return;
  // Dappled ground shadows are actual soft transparent geometry, not a
  // post-effect; a single shader draw on mobile. The alpha is radial and
  // softly leaf-patterned. Ground conforming vertices avoid floating discs.
  const S=B.Effect.ShadersStore;
  if(!S.vkJungleV2ShadeVertexShader){
   S.vkJungleV2ShadeVertexShader='precision highp float;attribute vec3 position;attribute vec2 uv;attribute vec4 color;uniform mat4 worldViewProjection;varying vec2 vUV;varying float opacity;void main(){vUV=uv;opacity=color.r;gl_Position=worldViewProjection*vec4(position,1.);}';
   S.vkJungleV2ShadeFragmentShader='precision highp float;varying vec2 vUV;varying float opacity;void main(){vec2 p=vUV*2.-1.;float r=length(p);float d=1.-smoothstep(.22,1.,r);float pattern=.64+.36*pow(.5+.5*sin(p.x*15.+p.y*13.)*sin(p.y*19.-p.x*8.),2.);gl_FragColor=vec4(.055,.078,.020,d*pattern*opacity);}';
  }
  const sm=own(new B.ShaderMaterial(name+'-dapple-shadows',scene,{vertex:'vkJungleV2Shade',fragment:'vkJungleV2Shade'},{attributes:['position','uv','color'],uniforms:['worldViewProjection'],needAlphaBlending:true}));sm.backFaceCulling=false;sm.disableDepthWrite=true;
  const P=[],U=[],I=[],C=[],W=terrainLayout.halfWidth,steps=low?3:5;
  for(const q of staticShade){const base=P.length/3,A=q.alpha*(low?1:.53);
   for(let i=0;i<=steps;i++)for(let j=0;j<=steps;j++){
    const u=j/steps,v=i/steps,x=q.x+(u*2-1)*q.rx,z=q.z+(v*2-1)*q.rz,y=(terrainSurface?.(x,z)??getBank(x,z))+.044,d=Math.abs(z-getCentre(x))-W;
    P.push(x,y,z);U.push(u,v);C.push(d>.65?A*Math.min(1,(d-.65)/.5):0,1,1,1);
    if(i&&j){const k=base+i*(steps+1)+j;I.push(k-steps-2,k-1,k-steps-1,k-steps-1,k-1,k);}
   }
  }
  const q=custom('authored jungle dapple ground shadows',P,I,sm,root,U,C);q.receiveShadows=false;q.metadata={noBatch:true,noShadow:true};staticShade.length=0;
 }
 const leafMaterials=[mat.leafDeep,mat.leafMid,mat.leafLight,mat.leafGold,mat.leafDark],broadMaterials=art?[material('broad jungle leaf deep','#a5d593',.065,.04,{twoSided:true}),material('broad jungle leaf middle','#bfe9a1',.075,.05,{twoSided:true}),material('broad jungle leaf sunlit','#d9eca4',.095,.06,{twoSided:true}),material('broad jungle leaf ochre','#e5d888',.07,.045,{twoSided:true}),material('broad jungle leaf shade','#8eb78a',.045,.035,{twoSided:true})]:leafMaterials;
 if(art)for(const m of broadMaterials){m.diffuseTexture=broadTex;m.twoSidedLighting=true;m.specularPower=28;}

 function plant(x,z,size=1,{y=getBank(x,z),type='fern',seed:rs=hash(x+':'+z+':plant'),parent=root,color=null,leaves=null}={}){
  shadeStamp(x+.09,z+.08,size*.84,size*.75,.19);
  const r=seededRandom(rs),n=leaves??(type==='grass'?(low?9:15):type==='monstera'?7:type==='banana'?6:9),a0=r()*TAU;
  for(let i=0;i<n;i++){
   const a=a0+i*TAU/n+(r()-.5)*.38,materialsForLeaf=type==='monstera'||type==='banana'?broadMaterials:leafMaterials,mt=color||materialsForLeaf[Math.floor(r()*materialsForLeaf.length)];
   let len=size*(.65+r()*.65),w=len*(type==='grass'?.045:type==='banana'?.28:type==='monstera'?.31:.20),height=size*(.28+r()*.64);
   if(type==='grass'){len*=.58;leaf([x,y,z],a,len,w,height,mt,{parent,steps:5,drop:.1,twist:.4});continue;}
   if(type==='fern'){
    // Pinnate fern: curved central frond, then pairs of narrow leaflets
    // along it. Fewer leaflet pairs for compact mobile geometry.
    leaf([x,y+.04,z],a,len,len*.030,height,mt,{parent,steps:8,drop:.28});
    const pairs=low?3:5;
    for(let j=1;j<=pairs;j++){const s=j/(pairs+1),ox=x+Math.cos(a)*len*s,oz=z+Math.sin(a)*len*s,oy=y+.04+height*Math.sin(s*Math.PI*.9)-.28*len*s*s,ll=len*(.32*Math.sin(s*Math.PI)+.045);
     for(const k of [-1,1])leaf([ox,oy,oz],a+k*(1.0-.25*s),ll,ll*.16,ll*.16,mt,{parent,steps:5,drop:.25,twist:k*.45});
    }continue;
   }
   leaf([x,y+.04,z],a,len,w,height,mt,{parent,steps:low?7:10,drop:.32,cut:type==='monstera'?.78:type==='banana'?.20:.12,twist:(r()-.5)*.7,skew:(r()-.5)*.15});
  }
 }
 function palm(x,z,size=1,{y=getBank(x,z),seed:rs=hash(x+':'+z+':palm'),parent=root,kind='coconut',lean=null}={}){
  shadeStamp(x+size*1.2,z+size*.86,size*2.0,size*1.68,.32);shadeStamp(x,z,size*.60,size*.52,.33);
  const r=seededRandom(rs),height=size*(kind==='fan'?3.8:4.9),angle=r()*TAU,L=lean??size*(.6+r()*.9),
   pts=[],radii=[],steps=low?9:13;
  for(let j=0;j<=steps;j++){const t=j/steps;pts.push([x+Math.cos(angle)*L*t*t,y+height*t,z+Math.sin(angle)*L*t*t]);radii.push(size*(.22-.11*t+.015*Math.sin(t*84)));}
  // Ringed curving palm trunk: original bark texture and carved node ridges.
  tube('curved palm trunk',pts,.2*size,mat.bark,parent,{radii,sides:low?8:12});
  const top=pts[steps];
  for(let j=1;j<steps;j+=low?3:2){
   const q=pts[j],ring=B.MeshBuilder.CreateTorus('weathered palm growth ring',{diameter:radii[j]*2.05,thickness:.025*size,tessellation:low?7:10},scene);
   add(ring,q[0],q[1],q[2],mat.woodDark,parent);
  }
  ellipsoid('green growing crown',top[0],top[1]-.18*size,top[2],.37*size,.4*size,.35*size,mat.leafMid,parent,9);
  const fronds=low?6:10,rot=r()*TAU;
  if(kind==='fan'){
   // Distinct broad pleated fan palm: a real radial leaf skirt, long petiole,
   // scalloped pointed tips and eight individual fan blades each frond.
   for(let i=0;i<(low?7:10);i++){
    const a=rot+i*TAU/(low?7:10),ln=size*(1.35+r()*.65),origin=[top[0],top[1]+.10*size,top[2]],tip=[origin[0]+Math.cos(a)*ln*.61,origin[1]+size*.33,origin[2]+Math.sin(a)*ln*.61];
    tube('fan palm petiole',[origin,[origin[0]+Math.cos(a)*ln*.32,origin[1]+size*.19,origin[2]+Math.sin(a)*ln*.32],tip],.035*size,mat.leafDeep,parent,{radii:[.042*size,.033*size,.018*size],sides:5});
    for(let j=0;j<(low?6:9);j++){const f=j/(low?5:8)-.5,b=a+f*1.68,w=ln*(.61+.13*(1-2*Math.abs(f))),mt=leafMaterials[(j+i)%3],rr=size*(.16+.12*Math.cos(f*Math.PI));leaf(tip,b,w,w*.125,rr,mt,{parent,steps:low?6:9,drop:.31,cut:.14,twist:f*.4});}
   }
   return;
  }
  for(let i=0;i<fronds;i++){
   const a=rot+i*TAU/fronds,ln=size*(2.0+r()*.8),rise=size*(.35+r()*.42),mt=leafMaterials[i%3],
   origin=[top[0],top[1]+.1*size,top[2]];
   // Folded frond spine with individual feather-like leaflets.
   leaf(origin,a,ln,ln*.034,rise,mt,{parent,steps:12,drop:.43});
   const count=low?5:9;
   for(let j=1;j<=count;j++){
    const u=j/(count+1),ox=origin[0]+Math.cos(a)*ln*u,oz=origin[2]+Math.sin(a)*ln*u,oy=origin[1]+rise*Math.sin(u*Math.PI*.9)-.43*ln*u*u,ll=ln*(.25*Math.sin(Math.PI*u)+.026);
    for(const s of [-1,1])leaf([ox,oy,oz],a+s*(.78-.29*u),ll,ll*.113,ll*.15,mt,{parent,steps:low?3:4,drop:.45,twist:s*.4});
   }
  }
  for(let j=0;j<4;j++){let a=rot+j*TAU/4;ellipsoid('coconut cluster',top[0]+.17*size*Math.cos(a),top[1]-.12*size,top[2]+.17*size*Math.sin(a),.24*size,.31*size,.25*size,mat.woodDark,parent,8);}
 }
 function elephantEarPlant(x,z,size=1,{seed:rs=hash(x+':'+z+':earplant'),parent=root,y=getBank(x,z)}={}){
  const r=seededRandom(rs),n=low?5:7,rot=r()*TAU;
  shadeStamp(x,z,size*.9,size*.8,.23);
  for(let i=0;i<n;i++){
   const a=rot+i*TAU/n+(r()-.5)*.23,ln=size*(.95+r()*.46),h=size*(.48+r()*.65),x0=x+Math.cos(a)*size*.25,z0=z+Math.sin(a)*size*.25;
   tube('broadleaf plant curved petiole',[[x,y,z],[x0,y+h*.57,z0],[x+Math.cos(a)*size*.4,y+h,z+Math.sin(a)*size*.4]],.025*size,mat.leafDeep,parent,{radii:[.030*size,.026*size,.018*size],sides:5});
   const t=[x+Math.cos(a)*size*.4,y+h,z+Math.sin(a)*size*.4];
   leaf(t,a,ln,ln*.36,size*.26,broadMaterials[(i+(rs%3+3)%3)%3],{parent,steps:low?8:12,drop:.25,cut:.29,twist:(i%2?1:-1)*.35,skew:(r()-.5)*.19});
  }
 }
 function hardwood(x,z,size=1,{y=getBank(x,z),seed:rs=hash(x+':'+z+':tree'),parent=root,canopy=1}={}){
  shadeStamp(x+size*1.6,z+size*1.0,size*2.65,size*2.1,.40);shadeStamp(x,z,size*.76,size*.66,.37);
  const r=seededRandom(rs),h=size*(4.7+r()*1.5),a0=r()*TAU,lean=size*.65;
  tube('tropical hardwood trunk',[[x,y,z],[x+.12*size,y+h*.27,z],[x+Math.cos(a0)*lean*.7,y+h*.65,z+Math.sin(a0)*lean*.7],[x+Math.cos(a0)*lean,y+h,z+Math.sin(a0)*lean]],.3*size,mat.bark,parent,{radii:[.40*size,.29*size,.19*size,.105*size],sides:12});
  // Buttressed roots grounded in terrain.
  for(let j=0;j<5;j++){const a=a0+j*TAU/5,ox=x+Math.cos(a)*size*.95,oz=z+Math.sin(a)*size*.95;tube('buttressed root',[[x,y+.65*size,z],[x+Math.cos(a)*size*.35,y+.23*size,z+Math.sin(a)*size*.35],[ox,y+.02,oz]],.1*size,mat.bark,parent,{radii:[.20*size,.13*size,.035*size],sides:7});}
  const branches=low?4:6;
  for(let i=0;i<branches;i++){
   const a=a0+i*TAU/branches,dist=size*(1.0+r()*1.42)*canopy,xx=x+Math.cos(a)*dist,zz=z+Math.sin(a)*dist,yy=y+h*(.77+r()*.22);
   tube('forked canopy branch',[[x,y+h*.54,z],[x+Math.cos(a)*dist*.52,y+h*.77,z+Math.sin(a)*dist*.52],[xx,yy,zz]],.14*size,mat.bark,parent,{radii:[.13*size,.095*size,.025*size],sides:8});
   // A cluster of sculpted broad leaves rather than obvious sphere blobs.
   const puffCount=low?2:3;
   for(let j=0;j<puffCount;j++){
    const px=xx+Math.cos(a+j*2.4)*size*.40,pz=zz+Math.sin(a+j*2.4)*size*.40,py=yy+j*size*.29,sz=size*(.94+r()*.35),m=[mat.leafDark,mat.leafDeep,mat.leafMid][(i+j)%3];
    // low broad irregular crowns with visible leaf tips at silhouette.
    const q=sculptCanopy(px,py,pz,sz*1.85,sz*.99,sz*1.65,[mat.canopyDark,mat.canopyDeep,mat.canopyMid][(i+j)%3],parent,rs+i*19+j*7);
    q.rotation.y=r()*TAU;
    const tips=low?5:9;for(let k=0;k<tips;k++)leaf([px,py+.18*sz,pz],a+k*TAU/tips,sz*(.91+r()*.52),sz*(.25+r()*.11),sz*.35,m,{parent,steps:6,cut:.2,drop:.23});
   }
  }
 }
 function vine(points,{parent=root,color='leafDark',seed:rs=7,leafSize=.22}={}){
  const r=seededRandom(rs);tube('hanging trailing vine',points,.035,mat.bark,parent,{sides:6,cap:B.Mesh.NO_CAP});
  for(let j=1;j<points.length;j++){
   const p=points[j];for(let s of [-1,1])leaf(p,r()*TAU+s*1.2,leafSize*(.8+r()*.55),leafSize*.34,leafSize*.22,color,{parent,steps:5,drop:.50});
  }
 }
 function flower(x,y,z,size=.3,{parent=root,color='flowerRed',seed:rs=hash(x+':'+z+':flower')}={}){
  shadeStamp(x+size*1.6,z+size*1.0,size*2.65,size*2.1,.40);shadeStamp(x,z,size*.76,size*.66,.37);
  const r=seededRandom(rs),h=size*(1.4+r()),a0=r()*TAU; tube('flower stem',[[x,y,z],[x,y+h*.58,z+.03*size],[x,y+h,z]],.025*size,mat.leafDeep,parent,{sides:6});
  for(let i=0;i<5;i++)leaf([x,y+h,z],a0+i*TAU/5,size*.64,size*.25,size*.12,color,{parent,steps:6,drop:.05,cut:.03});
  ellipsoid('pollen centre',x,y+h+.025*size,z,size*.25,size*.18,size*.25,mat.brass,parent,6);
  for(const k of [-1,1])leaf([x,y+h*.36,z],a0+k*1.7,size*.83,size*.17,size*.28,mat.leafMid,{parent,steps:5,drop:.22});
 }
 function lily(x,z,size=.36,{y=.027,parent=root,seed:rs=hash(x+':'+z+':lily'),bloom=false}={}){
  const r=seededRandom(rs),rot=r()*TAU,n=16,po=[x,y,z],ind=[],uv=[.5,.5];for(let j=0;j<=n;j++){const a=rot+(j/n)*(TAU-.55),rad=size*(.89+.10*Math.sin(j*3.1));po.push(x+Math.cos(a)*rad,y+.014*Math.sin(a*4),z+Math.sin(a)*rad);uv.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));if(j)ind.push(0,j+1,j);}
  const q=custom('notched floating lily pad',po,ind,mat.leafMid,parent,uv);q.receiveShadows=false;
  if(bloom){for(let j=0;j<7;j++)leaf([x,y+.04,z],rot+j*TAU/7,size*.60,size*.20,size*.19,mat.pink,{parent,steps:6,drop:.05});ellipsoid('lily pollen centre',x,y+.082,z,size*.18,size*.14,size*.18,mat.brass,parent,7);}
  return q;
 }
 function addAnimation(fn){animations.push(fn);return fn;}
 function markDynamic(obj){obj.metadata={...(obj.metadata||{}),noBatch:true};return obj;}
 function ownMaterials(){return materials.slice();}
 function flushLeaves(){
  for(const b of leafBatches.values()){if(!b.positions.length)continue;custom('batched sculpted foliage',b.positions,b.indices,b.material,b.parent,b.uvs,b.colors);}
  leafBatches.clear();
 }
 function dynamicAncestor(mesh){for(let q=mesh;q&&q!==root;q=q.parent)if(q.metadata?.noBatch)return true;return false;}
 function finish(){
  if(disposed)return null;flushLeaves();flushShade();const buckets=new Map();
  for(const mesh of root.getChildMeshes()){
   if(!mesh.material||!mesh.getTotalVertices()||dynamicAncestor(mesh))continue;
   const key=mesh.material.uniqueId+':'+mesh.getVerticesDataKinds().sort().join(',');
   if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(mesh);
  }
  for(const meshes of buckets.values()){
   // Keep index buffers below 16-bit ceiling for old mobile WebGL drivers.
   let part=[],vertices=0;
   const merge=()=>{if(part.length<2){part=[];vertices=0;return;}
    const mt=part[0].material,cast=!part.every(m=>m.metadata?.noShadow);part.forEach(m=>m.computeWorldMatrix(true));
    const q=B.Mesh.MergeMeshes(part,true,false,undefined,false,true);
    if(q){q.parent=root;q.material=mt;q.isPickable=false;q.receiveShadows=true;if(!cast)q.metadata={noShadow:true};q.name=name+'-batch-'+mt.name;}
    part=[];vertices=0;
   };
   for(const m of meshes){const v=m.getTotalVertices();if(vertices+v>59000)merge();part.push(m);vertices+=v;}merge();
  }
  finished=true;
  const meshes=root.getChildMeshes();
  return {meshes:meshes.length,vertices:meshes.reduce((s,m)=>s+m.getTotalVertices(),0),triangles:meshes.reduce((s,m)=>s+m.getTotalIndices()/3,0),materials:new Set(meshes.map(m=>m.material).filter(Boolean)).size,textures:textures.length};
 }
 function update(t,state){if(disposed)return;waterShader?.setFloat('time',Math.max(0,t||0)/1000);for(const fn of animations)fn(t||0,state);}
 function dispose(){if(disposed)return;disposed=true;root.dispose(false,false);for(const m of materials)m.dispose(false,false);for(const tex of textures)tex.dispose();leafBatches.clear();staticShade.length=0;animations.length=0;}
 function contactShadow(x,y,z,rx,rz,alpha=.19,parent=root){
  let m=mat.shadow;
  if(art){
   const S=B.Effect.ShadersStore;
   if(!S.vkJungleV2ContactVertexShader){
    S.vkJungleV2ContactVertexShader='precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 worldViewProjection;varying vec2 vUV;void main(){vUV=uv;gl_Position=worldViewProjection*vec4(position,1.);}';
    S.vkJungleV2ContactFragmentShader='precision highp float;varying vec2 vUV;void main(){float r=length(vUV*2.-1.);float a=(1.-smoothstep(.08,1.,r))*.46;gl_FragColor=vec4(.040,.061,.020,a);}';
   }
   if(!contactMaterial){contactMaterial=own(new B.ShaderMaterial(name+'-soft-animal-contact',scene,{vertex:'vkJungleV2Contact',fragment:'vkJungleV2Contact'},{attributes:['position','uv'],uniforms:['worldViewProjection'],needAlphaBlending:true}));contactMaterial.backFaceCulling=false;contactMaterial.disableDepthWrite=true;}
   m=contactMaterial;
  }
  const q=B.MeshBuilder.CreateDisc('soft contact shadow',{radius:1,tessellation:low?14:28},scene);add(q,x,y,z,m,parent);q.rotation.x=Math.PI/2;q.scaling.set(rx,rz,1);q.receiveShadows=false;q.metadata={noShadow:true};return q;
 }
 return {root,mat,low,art,V,node,box,ellipsoid,cylinder,tube,custom,material,own,ownTexture,terrain,bankY:getBank,centre:getCentre,rock,canopy:sculptCanopy,shadeStamp,leaf,palm,hardwood,plant,elephantEarPlant,lily,vine,flower,markDynamic,contactShadow,addAnimation,finish,update,dispose,ownMaterials,
  shadowCasters:()=>root.getChildMeshes().filter(m=>!m.metadata?.noShadow&&m.receiveShadows)};
}
