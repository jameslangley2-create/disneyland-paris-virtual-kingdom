// Original low-draw-call geometric show sets for the Small World river.
import {createHeroFinishAtlas,finishRegion,finishUV} from "./ride-hero-materials.js?v=hero1";
import {buildHeroTableau} from "./ride-hero-tableaux.js?v=hero1";
import {buildHeroTheatre} from "./ride-hero-theatre.js?v=hero1";
const TAU=Math.PI*2,PI=Math.PI;
const colours={night:"#191732",navy:"#23375a",blue:"#4c9fc1",sky:"#a2dff0",aqua:"#65c5ce",sea:"#398b9f",teal:"#498c87",mint:"#b6dfc1",cream:"#fff0cf",ivory:"#fff7e6",gold:"#dfb35c",ochre:"#ae794b",yellow:"#f6cb65",coral:"#e27778",rose:"#e4a1b7",pink:"#f6b8c8",red:"#c75b67",lilac:"#bdacd9",purple:"#8b6eb3",forest:"#47785a",green:"#80b678",turquoise:"#53b8a7",wood:"#90684f",black:"#282635",silver:"#dce5eb"};
function pick(a,i){return a[((i%a.length)+a.length)%a.length];}
function seeded(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
function shade(hex,n){let h=colours[hex]||hex;const v=parseInt(h.slice(1),16),rgb=[v>>16&255,v>>8&255,v&255].map(x=>Math.min(255,Math.max(0,Math.round(x*n))).toString(16).padStart(2,"0"));return "#"+rgb.join("");}
export function createSmallWorldMaterials(B,scene,compact=false){
 const make=(name,emissive,spec=.10)=>{const m=new B.StandardMaterial("small-world-ride-"+name,scene);m.diffuseColor.set(1,1,1);m.specularColor.set(spec,spec,spec);m.specularPower=48;m.emissiveColor.set(emissive,emissive,emissive);m.backFaceCulling=false;return m;};
 const painted=make("painted-wood",.025),pattern=make("painted-folk-pattern",.022,.10),hero=make("artisan-scenic-finish",.028,.14);
 // All ornamental and scenic finishes reference one shared atlas.
 if(typeof document!=="undefined"){try{const tex=createHeroFinishAtlas(B,scene,compact);pattern.diffuseTexture=hero.diffuseTexture=tex;}catch(error){console.warn("Small World decorative texture fallback",error);}}
 // Animated light reflected in a deep water channel, without a reflection
 // render target or an extra texture. The shader uses only position, painted
 // vertex colour, time and a per-chapter theatrical tint.
 let water;
 try{water=new B.ShaderMaterial("small-world-water-light",scene,{vertexSource:`
  precision highp float;
  attribute vec3 position; attribute vec4 color;
  uniform mat4 worldViewProjection; uniform mat4 world;
  varying vec3 vPos; varying vec4 vCol;
  void main(){vPos=(world*vec4(position,1.0)).xyz;vCol=color;gl_Position=worldViewProjection*vec4(position,1.0);}
 `,fragmentSource:`
  precision highp float; varying vec3 vPos; varying vec4 vCol;
  uniform float time; uniform vec3 wash;
  void main(){
   float z=vPos.z;float x=vPos.x;
   float phase=17.0*z+1.35*sin(x*7.2+time*.65)+.60*sin(z*3.6+x*5.4);
   float wave=.55*sin(phase+time*1.4)+.25*sin(25.5*z-2.4*sin(x*8.1-time*.41)-time*.97)+.20*sin(13.7*x+z*4.5-time*.47);
   float glint=pow(clamp(.46+.43*wave,0.,1.),5.);
   float band=.5+.5*sin(x*1.9+sin(z*.75)*.35);
   float shore=smoothstep(.6,3.05,abs(x));
   float shimmer=.55+.45*sin(z*1.36+time*.48+x*2.2);
   vec3 deep=mix(vec3(.026,.085,.124),vec3(.055,.173,.207),band);
   vec3 tint=wash*(.17+.16*band);
   vec3 lit=mix(deep,vCol.rgb*.49,.47);
   lit+=tint*shore*(.30+.19*shimmer)+glint*(vec3(.13,.21,.24)+tint)*(.52+.40*shore);
   gl_FragColor=vec4(clamp(lit,0.,1.),1.0);
  }
 `},{attributes:["position","color"],uniforms:["worldViewProjection","world","time","wash"]});water.backFaceCulling=false;water.setFloat("time",0);water.setColor3("wash",new B.Color3(.50,.65,1));}
 catch(error){water=make("water",.025,.50);}
 return {solid:painted,pattern,hero,glow:make("illuminated-ornament",.12,.20),water,shell:make("theatre-shell",.043,.03)};
}
// One mesh per material group (and moving pivot), with real coloured 3D
// surfaces. Shared vertex data avoids creating separate Babylon objects for
// beads, flower petals, eyes and costume embroidery.
export function createBatchFactory(B,scene,materials,compact){
 const V=B.Vector3,Q=B.Quaternion,unit=B.VertexData.CreateBox({size:1}),sphere=B.VertexData.CreateSphere({diameter:1,segments:compact?5:8}),mediumSphere=B.VertexData.CreateSphere({diameter:1,segments:compact?3:5}),smallSphere=B.VertexData.CreateSphere({diameter:1,segments:compact?2:3}),heroSphere=B.VertexData.CreateSphere({diameter:1,segments:compact?8:12}),featureSphere=B.VertexData.CreateSphere({diameter:1,segments:compact?4:6}),
 tinySphere={positions:[0,.5,0,.5,0,0,0,0,.5,-.5,0,0,0,0,-.5,0,-.5,0],normals:[0,1,0,1,0,0,0,0,1,-1,0,0,0,0,-1,0,-1,0],indices:[0,2,1,0,3,2,0,4,3,0,1,4,5,1,2,5,2,3,5,3,4,5,4,1]},caches=new Map(),rgb=new Map();
 const primitive=(kind,n=12,top=1)=>{const k=kind+":"+n+":"+top;if(!caches.has(k)){let src;
 if(kind==="cylinder")src=B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:top,tessellation:Math.min(n,compact?14:28),cap:B.Mesh.CAP_ALL});
 else if(kind==="rod"){const positions=[],normals=[],indices=[],sides=compact?Math.min(6,n):Math.min(9,n);for(let j=0;j<sides;j++){const a=j*TAU/sides,x=Math.cos(a),z=Math.sin(a);for(const y of [-.5,.5]){positions.push(x*.5,y,z*.5);normals.push(x,0,z);}}for(let j=0;j<sides;j++){const a=j*2,b=(j+1)%sides*2;indices.push(a,b,a+1,b,b+1,a+1);}src={positions,normals,indices};}
 caches.set(k,src);}return caches.get(k);};
 const colour=k=>{const h=colours[k]||k;if(!rgb.has(h))rgb.set(h,B.Color3.FromHexString(h));return rgb.get(h);};
 const ident=Q.Identity(),v=new V(),w=new V(),normal=new V(),m=new B.Matrix();
 const yaw=a=>a?Q.RotationAxis(B.Axis.Y,a):ident;
 function batch(root,name="set"){
  const groups=new Map();
  function append(k,src,p,s,q=ident,mode="solid"){
   if(!src?.positions?.length||!src.indices?.length)return;
   const batchMode=finishRegion[mode]&&mode!=="pattern"?"hero":mode;let g=groups.get(batchMode);if(!g)groups.set(batchMode,g={positions:[],normals:[],colors:[],uvs:[],indices:[]});
   const h=colour(k),base=g.positions.length/3;B.Matrix.FromQuaternionToRef(q,m);
   for(let j=0;j<src.positions.length;j+=3){
    v.set(src.positions[j]*s[0],src.positions[j+1]*s[1],src.positions[j+2]*s[2]);V.TransformNormalToRef(v,m,w);
    g.positions.push(p[0]+w.x,p[1]+w.y,p[2]+w.z);
    v.set(src.normals[j]/s[0],src.normals[j+1]/s[1],src.normals[j+2]/s[2]);V.TransformNormalToRef(v,m,normal);normal.normalize();g.normals.push(normal.x,normal.y,normal.z);
    const tint=mode==='solid'?.96+.04*Math.max(0,normal.y):1;g.colors.push(h.r*tint,h.g*tint,h.b*tint,1);g.uvs.push(...finishUV(mode,src.uvs?.[j/3*2]??.5+src.positions[j]*.2,src.uvs?.[j/3*2+1]??.5+src.positions[j+1]*.2));
   }for(const i of src.indices)g.indices.push(base+i);
  }
  const box=(k,x,y,z,wx,hy,dz,a=0,mode="solid")=>append(k,unit,[x,y,z],[wx,hy,dz],typeof a==="number"?yaw(a):a,mode);
  const ell=(k,x,y,z,rx,ry=rx,rz=rx,a=0,mode="solid")=>append(k,Math.max(rx,ry,rz)<(compact?.08:.045)?tinySphere:Math.max(rx,ry,rz)<.17?smallSphere:Math.max(rx,ry,rz)<.36?mediumSphere:sphere,[x,y,z],[rx*2,ry*2,rz*2],typeof a==="number"?yaw(a):a,mode);
  const ellSmooth=(k,x,y,z,rx,ry=rx,rz=rx,a=0,mode="solid")=>append(k,heroSphere,[x,y,z],[rx*2,ry*2,rz*2],typeof a==="number"?yaw(a):a,mode);
  const ellFeature=(k,x,y,z,rx,ry=rx,rz=rx,a=0,mode="solid")=>append(k,featureSphere,[x,y,z],[rx*2,ry*2,rz*2],typeof a==="number"?yaw(a):a,mode);
  const cyl=(k,x,y,z,r,h,top=1,n=16,a=0,stretchX=1,stretchZ=1,mode="solid")=>append(k,primitive("cylinder",n,top),[x,y,z],[2*r*stretchX,h,2*r*stretchZ],typeof a==="number"?yaw(a):a,mode);
  function rod(k,A,C,r=.05,n=9,mode="solid"){const a=V.FromArray(A),v=V.FromArray(C).subtract(a),len=v.length();if(len<.001)return;const q=Q.FromUnitVectorsToRef(V.Up(),v.normalize(),new Q()),p=a.add(V.FromArray(C)).scale(.5);append(k,primitive("rod",n,1),p.asArray(),[2*r,len,2*r],q,mode);}
  function tube(k,points,r=.035,n=7,mode="solid"){for(let i=1;i<points.length;i++)rod(k,points[i-1],points[i],r,n,mode);}
  function ring(k,x,y,z,r,h=r,th=.03,plane="xy",angle=0,span=TAU,count=compact?12:24,mode="solid"){
   if(compact)count=Math.max(6,Math.round(count*.78));
   const pt=t=>plane==="xz"?[x+r*Math.cos(t),y,z+h*Math.sin(t)]:plane==="yz"?[x,y+h*Math.sin(t),z+r*Math.cos(t)]:[x+r*Math.cos(t),y+h*Math.sin(t),z];
   for(let j=0;j<count;j++)rod(k,pt(angle+j*span/count),pt(angle+(j+1)*span/count),th,5,mode);
  }
  // Explicit extrusion of cut-paper show silhouettes (concave fan shapes
  // use a central point). Distinct bevels are authored as nested silhouettes.
  function relief(k,x,y,z,points,depth=.09,a=0,mode="solid"){
   const positions=[],indices=[],normals=[],uvs=[],xmin=Math.min(...points.map(p=>p[0])),xmax=Math.max(...points.map(p=>p[0])),ymin=Math.min(...points.map(p=>p[1])),ymax=Math.max(...points.map(p=>p[1])),uv=(p)=>[(p[0]-xmin)/(xmax-xmin||1),(p[1]-ymin)/(ymax-ymin||1)],center=points.reduce((s,p)=>[s[0]+p[0]/points.length,s[1]+p[1]/points.length],[0,0]);
   for(const side of [-1,1]){const off=positions.length/3;positions.push(center[0],center[1],side*depth/2);uvs.push(...uv(center));for(const p of points){positions.push(p[0],p[1],side*depth/2);uvs.push(...uv(p));}for(let i=0;i<points.length;i++){const q=off+1+i,r=off+1+(i+1)%points.length;indices.push(off,side===1?r:q,side===1?q:r);}}
   for(let i=0;i<points.length;i++){const p=points[i],q=points[(i+1)%points.length],off=positions.length/3;positions.push(p[0],p[1],-depth/2,p[0],p[1],depth/2,q[0],q[1],depth/2,q[0],q[1],-depth/2);indices.push(off,off+1,off+2,off,off+2,off+3);uvs.push(0,0,0,1,1,1,1,0);}
   B.VertexData.ComputeNormals(positions,indices,normals);append(k,{positions,indices,normals,uvs},[x,y,z],[1,1,1],yaw(a),mode);
  }
  const star=(k,x,y,z,r,n=8,inner=.45,a=0,mode="solid")=>relief(k,x,y,z,Array.from({length:n*2},(_,i)=>{const t=PI/2+i*PI/n,d=i%2?r*inner:r;return [Math.cos(t)*d,Math.sin(t)*d];}),.09,a,mode);
  const diamond=(k,x,y,z,w,h,a=0,mode="solid")=>relief(k,x,y,z,[[0,h/2],[w/2,0],[0,-h/2],[-w/2,0]],.09,a,mode);
  // Pleats and panelled boat hulls are custom lathe meshes, not box bodies.
  function lathe(k,x,y,z,profile,aspectX=1,aspectZ=1,n=compact?14:24,pleat=0,mode="solid"){
   const positions=[],indices=[],normals=[],uvs=[];for(let j=0;j<profile.length;j++){const [r,Y]=profile[j];for(let i=0;i<n;i++){const t=i*TAU/n,v=r*(1+pleat*Math.cos(t*6));positions.push(v*Math.cos(t)*aspectX,Y,v*Math.sin(t)*aspectZ);uvs.push(i/n,j/(profile.length-1));}}
   for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){let a=(j-1)*n+i,c=(j-1)*n+(i+1)%n,b=a+n,d=c+n;indices.push(a,c,b,c,d,b);}
   B.VertexData.ComputeNormals(positions,indices,normals);append(k,{positions,indices,normals,uvs},[x,y,z],[1,1,1],ident,mode);
  }
  function panel(k,points,mode="solid",uvs=[0,0,1,0,1,1,0,1]){
   const positions=points.flat(),indices=[0,1,2,0,2,3],normals=[];B.VertexData.ComputeNormals(positions,indices,normals);append(k,{positions,indices,normals,uvs},[0,0,0],[1,1,1],ident,mode);
  }
  function finish(){const output=[];for(const [mode,g] of groups){if(!g.indices.length)continue;const mesh=new B.Mesh("small-world-"+name+"-"+mode,scene);const data=new B.VertexData();data.positions=new Float32Array(g.positions);data.normals=new Float32Array(g.normals);data.colors=new Float32Array(g.colors);data.uvs=new Float32Array(g.uvs);data.indices=(g.positions.length/3>65535?new Uint32Array(g.indices):new Uint16Array(g.indices));data.applyToMesh(mesh);mesh.parent=root;mesh.material=materials[mode];mesh.isPickable=false;mesh.useVertexColors=true;mesh.hasVertexAlpha=false;output.push(mesh);}groups.clear();return output;}
  return {box,ell,ellSmooth,ellFeature,cyl,rod,tube,ring,relief,star,diamond,lathe,panel,finish};
 }
 return batch;
}
function node(B,scene,parent,name,x=0,y=0,z=0,yaw=0){const n=new B.TransformNode("sw-"+name,scene);n.parent=parent;n.position.set(x,y,z);n.rotation.y=yaw;return n;}
// A doll is a carved/storybook figure inspired by museum craft traditions:
// oversized sculpted cheeks and eyes, distinct hair shapes, geometric
// costume embroidery, spherical joint accents and expressive moving arms.
function makeDoll(B,scene,root,batch,x,z,base,scale,side,style,idx,compact){
 const r=node(B,scene,root,"doll-"+idx,x,base,z,side*PI/2);r.scaling.setAll(scale);
 const body=batch(r,"doll-body-"+idx),skin=style.skin,hair=style.hair,shirt=style.shirt,skirt=style.skirt,trim=style.trim;
 const {cyl,ell,box,lathe,diamond,star,rod}=body;
 // Lower body and rounded wooden toy shoes.
 for(const s of [-1,1]){ell("black",s*.17,.10,.13,.174,.10,.24);cyl(style.trousers||"cream",s*.17,.39,0,.114,.52,.92,10);ell("cream",s*.17,.20,.045,.12,.065,.14);}
 if(style.dress){
  lathe(skirt,0,.34,0,[[.43,0],[.53,.11],[.49,.36],[.33,.61],[.25,.72]],1,1,compact?16:24,.045,"pattern");
  lathe(trim,0,.33,0,[[.44,0],[.54,.095],[.52,.15]],1,1,compact?16:24,.045);
  lathe("cream",0,.50,0,[[.53,0],[.505,.075]],1,1,compact?12:20,.035);
  lathe(shirt,0,1.04,0,[[.25,0],[.285,.16],[.274,.40],[.19,.55]],1,.82,18,0,style.textile?"pattern":"solid");
  // Front apron + patterned trim, gently curved over fluted skirt.
  body.relief("cream",0,.68,.43,[[-.25,-.24],[.25,-.24],[.20,.23],[-.20,.23]],.08,0,"pattern");
  for(const sx of [-.15,0,.15])diamond(trim,sx,.70,.49,.095,.13);
  box(trim,0,1.05,.21,.52,.085,.09);
 }else{
  for(const s of [-1,1]){
   lathe(skirt,s*.17,.27,0,[[.145,0],[.174,.09],[.165,.30],[.173,.56]],1,.89,12,.018);
   lathe(trim,s*.17,.29,0,[[.151,0],[.169,.045],[.162,.08]],1,.89,10);
  }
  lathe(shirt,0,.87,0,[[.28,0],[.29,.14],[.30,.39],[.21,.69]],1,.80,18,0,style.textile?"pattern":"solid");
  box(trim,0,.94,.23,.56,.10,.11);
  for(let j=0;j<3;j++)ell(trim,0,1.10+j*.11,.263,.038,.04,.031);
 }
 // Ribbon round collar, embroidered brocade, contrasting throat.
 ell(skin,0,1.53,0,.16,.15,.15);
 for(const s of [-1,1]){body.relief(trim,s*.13,1.43,.225,[[0,-.12],[s*.14,.01],[s*.04,.13],[-s*.08,.07]],.045);}
 if(style.accessory==="scarf"){box(trim,0,1.35,.245,.13,.25,.045);ell(trim,0,1.50,.20,.18,.072,.10);}
 if(style.accessory==="obi"){body.relief(trim,0,1.04,.254,[[-.29,-.09],[.29,-.09],[.27,.09],[-.27,.09]],.07,0,"pattern");ell(trim,0,.98,-.22,.36,.18,.14);rod("cream",[-.21,1.08,.30],[.21,1.08,.30],.020,5);rod("cream",[-.17,1.38,.25],[.15,1.13,.28],.022,5);}
 if(style.accessory==="lei"){for(let j=0;j<5;j++){const a=j*PI/4;ell(j%2?"rose":"cream",.25*Math.cos(a),1.42-.25*Math.sin(a),.25,.075,.06,.044);}}
 if(style.accessory==="sash")rod(trim,[-.18,1.47,.24],[.16,.94,.24],.06,6);
 if(style.accessory==="pattern"){for(let a=0;a<6;a++){const t=a*TAU/6;diamond(trim,.29*Math.sin(t),1.23,.24*Math.cos(t),.10,.20,t);}body.relief("cream",0,1.01,.26,[[-.23,-.06],[.23,-.06],[.23,.045],[-.23,.045]],.055,0,"pattern");}
 // Tiny tactile instruments give specific performers a purpose. The ride
 // remains silent; only the original modeled props and motion are present.
 if(style.instrument==="accordion"){
  box("wood",0,1.18,.38,.58,.35,.13);box("gold",-.25,1.18,.47,.13,.38,.10);box("gold",.25,1.18,.47,.13,.38,.10);
  for(let j=0;j<7;j++)box(j%2?"cream":"navy",-.19+j*.062,1.18,.48,.033,.33,.075);
  for(let j=0;j<4;j++)ell("black",-.252,1.06+j*.075,.53,.027,.027,.018);
 }else if(style.instrument==="guitar"){
  ell("ochre",-.12,1.09,.36,.21,.27,.075);ell("gold",-.04,1.25,.36,.16,.18,.065);
  ell("black",-.06,1.19,.43,.075,.075,.022);rod("wood",[.05,1.23,.36],[.35,1.62,.40],.062,8);
  box("ochre",.36,1.62,.40,.09,.10,.07,0);for(let j=0;j<4;j++)rod("cream",[-.06+j*.012,1.02,.433],[.35+j*.006,1.60,.47],.008,4);
 }else if(style.instrument==="drum"){
  cyl("coral",0,1.04,.47,.235,.28,1,14);cyl("cream",0,1.20,.47,.24,.045,1,15);
  for(let j=0;j<8;j++){const a=j*TAU/8;rod("gold",[.22*Math.cos(a),.90,.47+.22*Math.sin(a)],[.24*Math.cos(a+.2),1.18,.47+.24*Math.sin(a+.2)],.022,5);}
 }else if(style.instrument==="fan"){
  body.relief(trim,.18,1.34,.42,[[-.24,.02],[-.20,.22],[-.10,.31],[.05,.34],[.18,.29],[.26,.17],[.27,.02],[0,-.17]],.045);rod("wood",[.18,1.16,.45],[.18,1.00,.45],.025,6);for(let j=0;j<5;j++){const a=j*PI/4;rod(shirt,[.18,1.22,.46],[.18+.22*Math.cos(a),1.37+.19*Math.sin(a),.46],.013,4);}
 }
 body.finish();
 const head=node(B,scene,r,"head-"+idx,0,1.57,0),h=batch(head,"doll-head-"+idx);
 // Facial geometry is deliberately stylized and equally expressive for all
 // shades. Eyebrows, catches, cheeks and smile are separate hand-shaped details.
 h.ellSmooth(skin,0,.42,0,.405,.445,.34);
 h.ell(skin,-.380,.41,.01,.072,.102,.07);h.ell(skin,.380,.41,.01,.072,.102,.07);
 h.ell(shade(skin,1.01),0,.34,.307,.066,.055,.045);
 for(const s of [-1,1]){
  h.ellFeature("#fbf0dd",s*.136,.479,.309,.092,.084,.028);
  h.ellFeature(style.eye||"#3b2d28",s*.137,.477,.335,.048,.060,.018);
  h.ell("black",s*.138,.477,.348,.027,.039,.012);
  h.ell("ivory",s*.138-.016,.505,.357,.011,.015,.009);
  h.tube(hair,[[s*.216,.604,.285],[s*.134,.628,.321],[s*.061,.608,.302]],.014,5);
  const rgb=parseInt(skin.slice(1),16),blush="#" + [rgb>>16&255,rgb>>8&255,rgb&255].map((v,i)=>Math.round(v*.83+[207,107,111][i]*.17).toString(16).padStart(2,"0")).join("");
  h.ellFeature(blush,s*.245,.305,.305,.084,.038,.013);
 }
 h.tube("#6a3f3c",[[-.126,.235,.313],[-.086,.204,.338],[0,.194,.354],[.086,.205,.338],[.126,.235,.313]],.019,6);
 h.ell("#a76a64",0,.194,.35,.057,.018,.014);
 // Back hair cap stays behind facial features; sculpted separate locks.
 h.ellSmooth(hair,0,.61,-.084,.423,.298,.337);
 if(compact){h.ell(hair,-.19,.744,.025,.247,.173,.275);h.ell(hair,.145,.755,.025,.245,.155,.271);}else{h.ellSmooth(hair,-.19,.744,.025,.247,.173,.275);h.ellSmooth(hair,.145,.755,.025,.245,.155,.271);}
 h.ell(hair,-.332,.533,-.039,.115,.245,.23);
 h.ell(hair,.333,.533,-.039,.115,.245,.23);for(const q of [-1,1])h.ell(hair,q*.19,.86,-.125,.19,.08,.16);
 if(style.hairstyle==="braids"){for(const s of [-1,1]){for(let j=0;j<5;j++)h.ell(hair,s*(.36+.018*j),.37-j*.103,-.026,.10,.085,.096);h.ell(trim,s*.435,-.045,.002,.112,.055,.10);}}
 else if(style.hairstyle==="bun"){h.ell(hair,.03,.80,-.29,.265,.243,.258);h.ell(trim,.03,.78,-.42,.267,.057,.201);}
 else if(style.hairstyle==="curls"){for(let i=0;i<10;i++){const a=TAU*i/10;h.ell(hair,.32*Math.cos(a),.70+.10*Math.sin(a),-.03,.12,.12,.22);}}
 if(style.hat==="cap"){h.lathe(trim,0,.78,0,[[.36,0],[.43,.045],[.33,.145],[.23,.22]],1,1,20);h.ell(trim,0,1.01,0,.08,.07,.08);}
 if(style.hat==="flower"){h.ell(trim,-.34,.765,.044,.11,.11,.11);for(let j=0;j<5;j++){const q=j*TAU/5;h.ell("yellow",-.34+.10*Math.cos(q),.765+.10*Math.sin(q),.11,.075,.07,.035);}}
 if(style.hat==="straw"){h.cyl("ochre",0,.80,0,.54,.06,1,22);h.cyl("yellow",0,.92,0,.30,.24,.82,20);h.cyl(trim,0,.84,0,.307,.06,1,18);}
 if(style.hat==="bow"){h.ell(trim,0,.85,.056,.07,.06,.065);for(const s of [-1,1])h.ell(trim,s*.14,.855,.044,.15,.09,.065);}
 if(style.hat==="beret"){h.ell(trim,.04,.85,0,.43,.13,.36);h.ell(trim,.04,.97,0,.05,.07,.05);}
 if(style.hat==="headwrap"){h.lathe(trim,0,.77,0,[[.39,0],[.44,.09],[.37,.18],[.20,.23]],1,.94,compact?12:20,.04,"pattern");h.ell(skirt,-.28,.92,.03,.14,.09,.11);}
 if(style.hat==="conical"){h.cyl("ochre",0,.83,0,.51,.05,1,16);h.cyl("yellow",0,.95,0,.49,.22,.08,16);}
 if(style.hat==="bonnet"){h.ell("cream",0,.72,-.18,.46,.27,.26);h.ell(trim,-.32,.65,.035,.08,.14,.09);h.ell(trim,.32,.65,.035,.08,.14,.09);}
 if(style.hat==="wreath"){for(let j=0;j<5;j++){const a=(j-2)*.34;h.ell(j%2?"rose":"yellow",.39*Math.sin(a),.80+.07*Math.cos(a),.28*Math.cos(a),.09,.075,.06);}}
 h.finish();
 const arms=[];
 for(const s of [-1,1]){const arm=node(B,scene,r,"arm-"+idx+"-"+s,s*.295,1.40,0),a=batch(arm,"doll-arm-"+idx+"-"+s);a.ell(shirt,s*.08,-.08,0,.16,.19,.16);a.rod(shirt,[s*.09,-.10,0],[s*.22,-.30,.02],.112,9);a.ell(trim,s*.245,-.32,.02,.116,.07,.12);a.rod(skin,[s*.24,-.33,.02],[s*.30,-.48,.055],.087,9);a.ell(skin,s*.31,-.52,.08,.105,.122,.091);a.ell(skin,s*.22,-.52,.115,.046,.075,.04);a.finish();arms.push([s,arm]);}
 return {r,head,arms,phase:idx*.73+1,kind:style.instrument?"musician":style.dress?"dance":"wave",base,scale,yaw:side*PI/2};
}
const skins=["#a66f55","#e9b68e","#754c3a","#cd956d","#f3c7a6","#936142","#b98062"];
const hairs=["#332a28","#7b4e32","#211c25","#573c2f","#c08b45","#282331"];
function dollStyle(theme,i,dress){
 const sets={
 boarding:[["blue","mint","cream"],["rose","aqua","gold"],["teal","lilac","cream"]],
 europe:[["blue","red","cream"],["coral","navy","ivory"],["teal","rose","gold"],["purple","mint","cream"]],
 asia:[["red","pink","gold"],["teal","mint","yellow"],["lilac","purple","cream"],["rose","coral","gold"]],
 africa:[["yellow","teal","red"],["coral","gold","ivory"],["mint","navy","ochre"],["aqua","ochre","cream"]],
 "latin-america":[["coral","rose","mint"],["teal","red","yellow"],["purple","blue","pink"],["yellow","coral","cream"]],
 "north-america":[["blue","red","cream"],["mint","navy","rose"],["ochre","teal","yellow"],["red","blue","ivory"]],
 oceania:[["aqua","mint","gold"],["coral","yellow","cream"],["rose","teal","ivory"],["blue","lilac","pink"]],
 finale:[["ivory","cream","gold"],["cream","ivory","silver"],["ivory","pink","gold"],["cream","lilac","silver"]],
 unloading:[["aqua","cream","gold"],["pink","mint","cream"]]};
 const [shirt,skirt,trim]=pick(sets[theme],i),hair=pick(hairs,i+theme.length);
 const hats={europe:["bonnet","beret","cap","flower","straw",""],asia:["flower","conical","bow","cap","","flower"],africa:["headwrap","straw","cap","flower","headwrap",""],"latin-america":["straw","flower","bow","straw","","flower"],"north-america":["cap","beret","straw","flower","","bow"],oceania:["wreath","flower","bow","wreath","","flower"],finale:["bonnet","flower","bow","cap","wreath","beret"]};
 return {skin:pick(skins,i+theme.length),hair,shirt,skirt,trim,dress,textile:["asia","africa","latin-america","oceania","finale"].includes(theme)&&i%3!==2,hairstyle:pick(["braids","bun","short","curls","short","bun"],i),hat:pick(hats[theme]||["flower","cap","bow","straw","beret",""],i),accessory:theme==="asia"?"obi":theme==="africa"||theme==="latin-america"?"pattern":theme==="europe"?"scarf":theme==="oceania"?"lei":"sash",instrument:theme==="europe"&&i%4===0?"accordion":(theme==="latin-america"||theme==="oceania"||theme==="north-america")&&i%4===1?"guitar":theme==="africa"&&i%4===1?"drum":theme==="asia"&&i%4===2?"fan":null,blush:undefined,eye:i%5===0?"#5b7b77":i%4===0?"#6e5a43":"#3b2d28"};
}
function archPoints(w,h){const r=w/2,b=-h/2,s=h/2-w/2;return [[-r,b],[r,b],[r,s],...Array.from({length:13},(_,i)=>[r*Math.cos((i+1)*PI/13),s+r*Math.sin((i+1)*PI/13)]),[-r,b]];}
function petals(g,k,x,y,z,r,yaw=0){for(let j=0;j<6;j++){const a=j*TAU/6;g.ell(k,x+r*.48*Math.cos(a)*Math.cos(yaw),y+r*.48*Math.sin(a),z-r*.48*Math.cos(a)*Math.sin(yaw),r*.44,r*.44,r*.15,yaw);}g.ell("gold",x,y,z,r*.25,r*.25,r*.19,yaw);}
function createStage(B,scene,root,batch,side,distance,Z,name="stage"){
 const r=node(B,scene,root,name+"-"+Z+"-"+side,side*distance,0,Z,-side*PI/2),g=batch(r,name+"-"+side+"-"+Z);
 return {r,g,finish:()=>g.finish()};
}
function house(g,x,z,w,h,c,roof,facade="gable"){
 g.box("cream",x,.18,z,w+.26,.36,2.25);g.box(c,x,h/2+.24,z,w,h,1.95);g.box(shade(c,.96),x,h/2+.24,z+.99,w*.81,h*.85,.055,0,"pattern");g.box("cream",x,h+.24,z,w+.18,.15,2.1);
 if(facade==="gable"){g.relief(roof,x,h+.78,z+.03,[[-w*.58,-.5],[0,w*.43],[w*.58,-.5]],2.25);g.relief("cream",x,h+.70,z+1.17,[[-w*.42,-.38],[0,w*.32],[w*.42,-.38]],.12);}
 else if(facade==="stepped")for(let i=0;i<4;i++)g.box(i%2?c:roof,x,h+.46+i*.29,z,w*(1-i*.2),.31,1.98);
 else if(facade==="dome"){g.lathe(roof,x,h+.31,z,[[w*.5,0],[w*.49,.18],[w*.38,.56],[w*.24,.85],[.045,1.15]],1,.8,20);g.ell("gold",x,h+1.60,z,.12,.19,.12);}
 for(const sx of [-1,1]){g.box("cream",x+sx*(w*.46),h*.5+.23,z+1.005,.13,h,.15);for(let yy=.82;yy<h-.25;yy+=1.22){const xx=x+sx*w*.24;g.relief("cream",xx,yy,z+1.07,archPoints(.67,.93),.08);g.relief("navy",xx,yy,z+1.12,archPoints(.48,.75),.08);g.box("gold",xx,yy,z+1.18,.045,.68,.046);g.box("gold",xx,yy-.03,z+1.18,.45,.04,.045);g.box("rose",xx,yy-.50,z+1.14,.73,.19,.20);}}
 g.relief("cream",x,.83,z+1.10,archPoints(.85,1.25),.12);g.relief("teal",x,.82,z+1.18,archPoints(.65,1.07),.07);
}
function pillar(g,x,y,z,h,colour="cream",r=.24){g.cyl("gold",x,y+.10,z,r*1.4,.2,1,12);g.cyl(colour,x,y+h*.5,z,r,h,.9,14);g.cyl("gold",x,y+h-.08,z,r*1.35,.18,1,12);}
function lamp(g,x,y,z,r=.16,k="gold"){g.rod("gold",[x,y-.45,z],[x,y+.20,z],r*.12,7);g.ell(k,x,y,z,r,r*1.25,r,0,"glow");g.ell("cream",x,y+.18,z,r*.60,.05,r*.60);}
function tree(g,x,z,h,c="mint",kind="round"){
 g.cyl("wood",x,h*.30,z,.17,h*.60,.75,10);
 if(kind==="pine"){for(let i=0;i<4;i++)g.cyl(i%2?c:shade(c,.83),x,h*(.44+i*.13),z,h*(.26-i*.047),h*.32,0,18);}
 else if(kind==="palm"){for(let i=0;i<7;i++){const a=i*TAU/7;g.rod(c,[x,h,z],[x+Math.cos(a)*h*.48,h*.86,z+Math.sin(a)*h*.48],.075,8);g.ell(c,x+Math.cos(a)*h*.28,h*.94,z+Math.sin(a)*h*.28,h*.28,.10,h*.115,-a);}}
 else{g.ell(c,x,h*.74,z,h*.32,h*.33,h*.32);g.ell(shade(c,1.08),x-h*.19,h*.85,z+.10,h*.22,h*.22,h*.22);}
}
function flowerBed(g,x,z,w,depth=1){g.box("rose",x,.15,z,w,.30,depth);g.box("forest",x,.31,z,w-.14,.16,depth-.12);for(let i=0;i<Math.floor(w/.32);i++){const px=x-w/2+.2+i*.32,k=pick(["coral","yellow","ivory","pink"],i);g.rod("forest",[px,.39,z],[px,.66+(i%3)*.045,z],.024,5);g.ell(k,px,.72+(i%3)*.045,z,.13,.14,.13);g.ell("green",px-.09,.53,z,.10,.04,.045);}}
function lanternString(g,x1,y,z1,x2,z2,count=8){g.rod("gold",[x1,y,z1],[x2,y,z2],.024,6);for(let j=0;j<count;j++){const p=(j+.5)/count,x=x1+(x2-x1)*p,z=z1+(z2-z1)*p,Y=y-.25*Math.sin(p*PI);g.rod("gold",[x,y,z],[x,Y-.12,z],.018,5);g.ell(pick(["rose","yellow","aqua","lilac"],j),x,Y-.24,z,.18,.23,.18,0,"glow");g.cyl("gold",x,Y-.02,z,.095,.06,1,10);}}
function mountain(g,x,z,w,h,k){g.relief(k,x,h/2,z,[[-w/2,-h/2],[0,h/2],[w/2,-h/2]],.36);g.relief("ivory",x,h*.80,z+.2,[[-w*.13,-h*.10],[0,h*.20],[w*.14,-h*.1],[0,-h*.02]],.10);}
function pagoda(g,x,z,w,h,k){g.box(k,x,h*.43,z,w*.7,h*.86,1.45);for(let i=0;i<3;i++){let Y=h*.43+i*.76,W=w*(1-i*.21);g.relief("navy",x,Y,z,[[-W/2,-.10],[-W*.42,.16],[-W*.35,.28],[0,.55],[W*.35,.28],[W*.42,.16],[W/2,-.10]],2.10-i*.2);g.box("gold",x,Y-.09,z+1.03-i*.09,W,.065,.08);for(const s of [-1,1])g.ell("gold",x+s*W*.47,Y+.03,z+1.0-i*.09,.08);}
 g.rod("gold",[x,h*.43+1.75,z],[x,h*.43+2.38,z],.035,7);g.ell("yellow",x,h*.43+2.4,z,.10);}
function trellis(g,x,z,w,h,k){for(const s of [-1,1])pillar(g,x+s*w*.5,0,z,h,k,.17);g.ring("gold",x,h,z,w*.5,w*.36,.075,"xy",0,PI,18);g.ring(k,x,h,z,w*.44,w*.30,.065,"xy",0,PI,18);for(let i=0;i<7;i++){const a=i*PI/6;petals(g,"rose",x+w*.5*Math.cos(a),h+w*.36*Math.sin(a),z+.11,.16);}}
function giraffe(g,x,z,s,c="yellow"){
 for(const x2 of [-.28,.28])for(const z2 of [-.21,.21]){g.cyl("ochre",x+x2*s,.43*s,z+z2*s,.073*s,.86*s,.85,8);g.ell("black",x+x2*s,.08*s,z+z2*s,.10*s,.08*s,.13*s);}
 g.ell(c,x,1*s,z,.49*s,.32*s,.34*s);g.rod(c,[x+.34*s,1.1*s,z],[x+.58*s,2.17*s,z],.135*s,10);g.ell(c,x+.65*s,2.23*s,z,.24*s,.16*s,.145*s);
 for(const t of [-1,1]){g.ell("black",x+.77*s,2.25*s,z+t*.115*s,.035*s,.045*s,.024*s);g.rod("ochre",[x+.62*s,2.35*s,z+t*.075*s],[x+.62*s,2.51*s,z+t*.075*s],.032*s,6);g.ell("ochre",x+.54*s,2.31*s,z+t*.16*s,.08*s,.035*s,.09*s);}
 for(let i=0;i<9;i++){const a=i*TAU/9;g.ell("ochre",x+.34*s*Math.cos(a),1*s+.19*s*Math.sin(a),z+.30*s,.10*s,.065*s,.035*s);}
}
function elephant(g,x,z,s){
 for(const x2 of [-.34,.34])for(const z2 of [-.28,.28])g.cyl("blue",x+x2*s,.34*s,z+z2*s,.13*s,.67*s,.9,10);
 g.ell("blue",x,.82*s,z,.60*s,.43*s,.40*s);g.ell("blue",x+.52*s,.86*s,z,.38*s,.32*s,.31*s);
 for(const sgn of [-1,1]){g.ell("aqua",x+.34*s,.94*s,z+sgn*.31*s,.22*s,.30*s,.09*s);g.ell("black",x+.65*s,.97*s,z+sgn*.25*s,.04*s,.055*s,.035*s);}
 g.tube("blue",[[x+.77*s,.78*s,z],[x+.96*s,.53*s,z],[x+1.13*s,.52*s,z],[x+1.20*s,.69*s,z]],.105*s,9);g.box("coral",x,.99*s,z,.64*s,.10*s,.61*s);g.box("gold",x,1.06*s,z,.54*s,.07*s,.56*s);
}
function fish(g,x,y,z,s,k){g.ell(k,x,y,z,.29*s,.15*s,.11*s);g.relief("gold",x-.36*s,y,z,[[-.17*s,-.16*s],[.12*s,0],[-.17*s,.17*s]],.08);g.ell("black",x+.16*s,y+.03*s,z+.091*s,.025*s,.028*s,.025*s);g.ell("ivory",x+.15*s,y+.04*s,z+.112*s,.01*s,.012*s,.012*s);}
function sail(g,x,z,s,k){
 g.lathe("wood",x,.22,z,[[.50,0],[.84,.20],[.94,.36]],1.4,.46,16);
 g.rod("gold",[x,.6,z],[x,2.2*s,z],.045,6);g.relief(k,x+.36*s,1.44*s,z,[[ -.32*s,-.77*s],[-.32*s,.77*s],[.63*s,-.65*s]],.085);g.relief("cream",x-.29*s,1.47*s,z,[[.25*s,.67*s],[.25*s,-.63*s],[-.52*s,-.53*s]],.07);}
function deck(g,x,z,w,d,k="rose"){g.box("gold",x,.15,z,w+.13,.3,d+.13);g.box(k,x,.43,z,w,.38,d,0,"pattern");g.box("cream",x,.65,z,w+.06,.07,d+.06);for(let j=0;j<Math.ceil(w/.5);j++)g.diamond("gold",x-w/2+.22+j*.48,.40,z+d/2+.03,.19,.22);}
function skyline(g,x,z,w,h,k){g.box(k,x,h*.5,z,w,h,1.4);g.box("cream",x,h,z,w+.16,.12,1.55);for(let y=.55;y<h-.25;y+=.58)for(let i=0;i<3;i++)g.box(i%2?"yellow":"cream",x+(i-1)*w*.28,y,z+.72,w*.16,.28,.07,0,"glow");}
function wheel(B,scene,parent,batch,x,y,z,r,k="gold"){
 const pivot=node(B,scene,parent,"wheel",x,y,z),g=batch(pivot,"wheel");g.ring("gold",0,0,0,r,r,.055,"xy",0,TAU,26);
 for(let i=0;i<8;i++){const a=i*TAU/8;g.rod("cream",[0,0,0],[r*Math.cos(a),r*Math.sin(a),0],.045,6);g.ell(k,r*Math.cos(a),r*Math.sin(a),.035,.14,.14,.11);}
 g.ell(k,0,0,0,.22,.22,.12);g.finish();return pivot;
}

function drawTheatre(B,scene,root,batch,theme,compact){
 const g=batch(root,"theatre");buildHeroTheatre({g,theme,compact});g.finish();
}

function stageScene(B,scene,root,batch,side,Z,theme,part,compact,motions){
 const {r,g,finish}=createStage(B,scene,root,batch,side,8.3,Z,theme+"-scenery");
 // New dimensional scene pieces borrow only the existing animal performers
 // and motion API. All character rigs, chorus and boat route remain intact.
 buildHeroTableau({r,g,theme,aspect:side>0?part+1:part,compact,motions,batch,
  node:(parent,name,x,y,z,yaw=0)=>node(B,scene,parent,name,x,y,z,yaw),
  legacy:{giraffe,elephant,fish}});
 finish();
}

function flowerSilhouette(g,x,y,z,r,colour){
 const outline=Array.from({length:30},(_,i)=>{const a=i*TAU/30,d=r*(.86+.14*Math.cos(a*5));return [Math.cos(a)*d,Math.sin(a)*d];});
 g.relief(shade(colour,.72),x,y,z,outline,.13);
 g.relief(colour,x,y,z+.075,outline.map(([X,Y])=>[X*.89,Y*.89]),.075);
 for(let j=0;j<5;j++){const a=j*TAU/5;g.rod("cream",[x+.14*r*Math.cos(a),y+.14*r*Math.sin(a),z+.13],[x+.65*r*Math.cos(a),y+.65*r*Math.sin(a),z+.13],.018*r+.009,5);}
 g.ell("gold",x,y,z+.16,r*.22,r*.22,.08);
}
function scenicFlowers(B,scene,root,batch,theme,compact){
 // Regional cut-paper ornaments are drawn as layered, hand-shaped reliefs
 // slightly behind the first chorus. They create parallax without looming
 // in the passenger camera or masking the bespoke architectural stages.
 const palette={boarding:["aqua","rose","gold"],europe:["coral","ivory","yellow"],asia:["rose","lilac","cream"],africa:["ochre","coral","mint"],"latin-america":["pink","coral","yellow"],"north-america":["rose","blue","gold"],oceania:["aqua","coral","mint"],finale:["ivory","gold","silver"],unloading:["aqua","rose","gold"]}[theme];
 for(const side of [-1,1])for(let i=0;i<(compact?3:4);i++){
  const Z=-14.45+i*9.6+(side>0?.80:0),{g,finish}=createStage(B,scene,root,batch,side,4.84,Z,"giant-flowers"),H=1.43+.35*((i+1)%3);
  for(const q of [-1,1]){
   const X=q*.40,Y=H+(q===1?.25:0),k=pick(palette,i+q+4),R=q===1?.53:.45;
   g.rod(theme==="finale"?"gold":"forest",[X*.45,.58,0],[X,Y-.16,0],.045,6);
   g.relief(theme==="finale"?"cream":"mint",X*.68,.90,.03,[[0,-.09],[q*.43,.14],[q*.52,.47],[q*.12,.33]],.07);
   if(theme==="oceania"){const pts=[[-R*.85,-.12],[-R*.91,.21],[-R*.56,.44],[0,R*.90],[R*.56,.44],[R*.91,.21],[R*.85,-.12],[0,-.23]];g.relief(k,X,Y,.10,pts,.12);for(let j=0;j<3;j++)g.rod("cream",[X,Y-.10,.19],[X+(j-1)*R*.52,Y+.32,.19],.022,5);}
   else if(theme==="europe"){const pts=[[-R*.72,-R*.21],[-R*.90,R*.30],[-R*.42,R*.70],[0,R*.40],[R*.42,R*.72],[R*.90,R*.30],[R*.72,-R*.21],[0,-R*.46]];g.relief(k,X,Y,.10,pts,.12);g.relief("cream",X,Y+.06,.18,pts.map(([a,b])=>[a*.57,b*.61]),.055);}
   else{const n=theme==="finale"?8:6,pts=Array.from({length:n*2},(_,j)=>{const a=j*TAU/(n*2),v=R*(j%2?.68:1);return [Math.cos(a)*v,Math.sin(a)*v];});g.relief(k,X,Y,.05,pts,.13);g.star(theme==="finale"?"gold":"cream",X,Y,.14,R*.48,n,.60);g.ell("gold",X,Y,.195,R*.17,R*.17,.052);}
  }
  g.box("gold",0,.59,0,.99,.10,.24);finish();
 }
}

function focalPassage(B,scene,root,batch,theme,compact,motions){
 if(theme==="boarding"||theme==="unloading")return;
 const g=batch(root,"middle-passage"),Z=5.8;
 // Authentic scenic punctuation: a raised landmark spanning the canal in
 // Europe, and distinctive overhead show silhouettes in later countries.
 // All overhead surfaces leave at least 3.3m of channel headroom.
 if(theme==="europe"){
  for(const side of [-1,1]){
   const x=side*4.05;
   g.box("ochre",x,.52,Z,1.70,1.04,1.72,0,"pattern");g.box("red",x,2.73,Z,1.52,4.34,1.49);for(const q of [-1,1]){g.box("cream",x+q*.71,2.73,Z-.763,.10,4.28,.11);g.box("gold",x+q*.71,2.73,Z+.763,.065,4.28,.09);}
   for(let j=0;j<4;j++){const y=.98+j*1.06;g.box("gold",x,y,Z,1.60,.085,1.57);g.box("rose",x,y+.11,Z,1.56,.11,1.53,0,"pattern");for(const q of [-1,1]){const X=x+q*.35;g.relief("cream",X,y+.51,Z-.765,archPoints(.49,.72),.09,PI);g.relief("navy",X,y+.50,Z-.818,archPoints(.35,.55),.06,PI);g.box("gold",X,y+.46,Z-.862,.035,.44,.04);g.box("gold",X,y+.44,Z-.862,.32,.037,.04);g.box("cream",X,y+.13,Z-.875,.51,.075,.09);}}
   g.box("cream",x,4.91,Z,1.86,.23,1.84);g.box("gold",x,5.14,Z,1.73,.15,1.68);for(let j=0;j<4;j++){const X=x-.64+j*.43;g.box("cream",X,5.31,Z-.79,.22,.31,.21);g.box("red",X,5.47,Z-.79,.24,.06,.22);}g.cyl("red",x,5.83,Z,1.0,1.25,0,4,PI/4);
   g.cyl("gold",x,6.40,Z,.10,.26,1,8);g.ell("yellow",x,6.60,Z,.12,.15,.12,0,"glow");
  }
  g.box("navy",0,4.37,Z,7.8,.34,1.04);g.box("cream",0,4.58,Z-.51,7.8,.13,.13);
  g.ring("gold",0,3.30,Z-.46,3.15,1.02,.095,"xy",0,PI,20);g.ring("cream",0,3.27,Z-.48,2.98,.95,.055,"xy",0,PI,20);
  for(let j=0;j<12;j++){const x=-3.16+j*.56;g.rod("gold",[x,4.18,Z-.52],[x+.56,4.55,Z-.52],.028,5);g.rod("gold",[x+.56,4.18,Z-.52],[x,4.55,Z-.52],.028,5);}
  // A little painted double deck omnibus on the bridge, not a player blocker.
  const bus=node(B,scene,root,"red-omnibus",-1.25,4.78,Z-.10),b=batch(bus,"omnibus");
  b.box("red",0,.31,0,1.58,.61,.65);b.box("red",0,.92,0,1.5,.60,.65);b.box("cream",0,1.24,0,1.57,.10,.71);
  for(let j=0;j<4;j++)for(const y of [.35,.96])b.box("yellow",-.56+j*.37,y,-.34,.27,.28,.055,0,"glow");
  for(const x of [-.55,.55])for(const z of [-.36,.36])b.ell("black",x,.05,z,.17,.17,.065);
  b.finish();motions.push({node:bus,kind:"bus",speed:.35,origin:-1.25});
 }else if(theme==="asia"){
  for(const s of [-1,1])pillar(g,s*4.02,.48,Z,4.42,"red",.26);
  g.box("coral",0,5.01,Z,9.1,.29,.84);g.box("gold",0,5.32,Z,9.37,.16,1.13);
  g.relief("navy",0,5.59,Z,[[-4.98,.18],[-4.50,-.15],[-3.45,-.12],[-2.45,.34],[0,.70],[2.45,.34],[3.45,-.12],[4.50,-.15],[4.98,.18],[4.65,-.37],[-4.65,-.37]],1.25);g.box("gold",0,5.23,Z-.66,9.36,.075,.12);g.box("coral",0,5.10,Z-.60,8.85,.17,.08,0,"pattern");g.relief("teal",0,6.12,Z,[[-2.56,-.11],[-1.7,.11],[0,.65],[1.7,.11],[2.56,-.11],[2.23,-.29],[-2.23,-.29]],.97);g.box("gold",0,5.91,Z-.52,4.48,.07,.12);
  for(let j=0;j<9;j++){const x=-3.4+j*.85;g.rod("gold",[x,4.9,Z],[x,4.63,Z],.022,5);g.ell(j%3?"coral":"yellow",x,4.40,Z,.17,.26,.17,0,"glow");g.cyl("gold",x,4.13,Z,.095,.06,1,9);}
 }else if(theme==="africa"){
  for(const s of [-1,1]){
   g.rod("wood",[s*4.36,.55,Z],[s*4.2,5.45,Z],.22,8);
   for(let i=0;i<5;i++){
    const x=s*(4.40-i*.66),y=5.55+.34*Math.sin(i*.8),colour=pick(["forest","green","mint"],i);
    const pts=[[-s*.23,-.24],[s*.48,-.46],[s*.78,0],[s*.50,.48],[-s*.32,.44],[-s*.75,.07]];
    g.relief(colour,x,y,Z,pts,.16);g.rod("gold",[x-s*.56,y+.03,Z-.10],[x+s*.55,y-.02,Z-.10],.029,5);
   }
  }
  for(let i=0;i<7;i++){const x=-3.3+i*1.1;g.rod("forest",[x,5.8,Z],[x,5.1+(i%2)*.22,Z],.034,5);g.ell(i%2?"yellow":"coral",x,4.98+(i%2)*.22,Z,.13,.18,.10,0,"glow");}
 }else if(theme==="latin-america"){
  for(const s of [-1,1])pillar(g,s*4.10,.4,Z,5.02,"cream",.18);
  for(let line=0;line<2;line++){const z=Z+line*1.05,y=5.21+line*.21;
   const points=Array.from({length:13},(_,j)=>[-4.1+j*8.2/12,y-.40*Math.sin(j*PI/12),z]);g.tube("gold",points,.026,5);
   for(let j=0;j<11;j++){const x=-3.75+j*.75,Y=y-.40*Math.sin((j+.5)*PI/11);
    g.relief(pick(["pink","coral","yellow","aqua","lilac"],j),x,Y-.26,z,[[-.28,.23],[.28,.23],[.29,-.18],[.10,-.30],[0,-.22],[-.10,-.30],[-.29,-.18]],.045);
    g.diamond("cream",x,Y-.26,z-.031,.17,.14,PI);
   }
  }
 }else if(theme==="north-america"){
  for(const s of [-1,1]){const x=s*4.08;g.box("red",x,2.74,Z,.42,5.42,.66);g.box("red",x,5.49,Z,1.07,.25,.67);g.box("gold",x,5.63,Z,1.08,.10,.70);g.box("coral",x,3.72,Z,1.07,.17,.69);}
  g.box("coral",0,4.01,Z,8.15,.35,.93);g.box("gold",0,4.24,Z-.48,8.18,.06,.12);
  for(const sign of [-1,1]){const z=Z+sign*.43,pts=Array.from({length:15},(_,i)=>[-4.08+i*8.16/14,4.35+1.19*Math.pow(Math.abs((i-7)/7),1.6),z]);g.tube("gold",pts,.054,7);for(let i=1;i<14;i++)g.rod("cream",[pts[i][0],4.19,z],[pts[i][0],pts[i][1],z],.022,5);}
 }else if(theme==="oceania"){
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const x=s*(4.53-j*.91),y=4.4+j*.53;g.relief(pick(["teal","blue","aqua"],j),x,y,Z,[[0,-1.15],[s*1.1,-.55],[s*.75,.43],[s*.21,.75],[-s*.69,.55],[-s*.66,-.45]],.18);
   g.relief("cream",x-s*.22,y+.41,Z-.12,[[-.37,-.10],[0,.23],[.37,.16],[.30,-.03]],.055,PI);
  }
  for(let i=0;i<5;i++)fish(g,-2+i,5.3+.18*Math.sin(i),Z-.16,.85,pick(["yellow","rose","aqua"],i));
 }else if(theme==="finale"){
  for(const s of [-1,1])pillar(g,s*4.02,0,Z,4.14,"ivory",.27);
  for(let j=0;j<4;j++)g.ring(pick(["gold","cream","lilac","rose"],j),0,3.65,Z,3.76-j*.16,1.84-j*.15,.10,"xy",0,PI,24,j===1?"glow":"solid");
  for(let i=0;i<15;i++){const a=i*PI/14;g.ell("yellow",3.70*Math.cos(a),3.65+1.80*Math.sin(a),Z-.19,.075,.075,.06,0,"glow");}
  g.star("gold",0,6.03,Z,.43,8,.55,0,"glow");
  // Suspended pastel hot-air balloons are gentle overhead motifs, hanging
  // clear of the channel and echoing the park's celebrating finale.
  for(const x of [-2.7,2.4]){const balloon=node(B,scene,root,"celebration-balloon",x,5.95,Z+3.4),p=batch(balloon,"balloon");
   p.ell("lilac",0,0,0,.56,.80,.56);p.ring("gold",0,.08,0,.56,.56,.032,"xz");p.ring("ivory",0,.08,0,.56,.78,.034,"xy");
   for(const s of [-1,1])for(const z of [-1,1])p.rod("gold",[s*.26,-.52,z*.26],[s*.17,-1.02,z*.17],.018,5);p.box("cream",0,-1.10,0,.39,.34,.38);p.ring("gold",0,-.95,0,.23,.23,.029,"xz");p.finish();
   motions.push({node:balloon,kind:"balloon",speed:.33,origin:5.95,phase:x});
  }
 }
 g.finish();
}

function overheadShow(B,scene,root,batch,theme,compact,motions){
 const g=batch(root,"hanging-scenery"),palette={boarding:["lilac","gold","aqua"],europe:["rose","gold","sky"],asia:["coral","rose","gold"],africa:["mint","ochre","gold"],"latin-america":["coral","lilac","yellow"],"north-america":["sky","gold","rose"],oceania:["aqua","mint","yellow"],finale:["ivory","gold","silver"],unloading:["lilac","gold","aqua"]}[theme];
 // Smaller thematic hanging figures over the side stages, not repeated
 // angular canopy signs. They occupy the dark sky with a clear central
 // channel above 5.5m, using the same modest single batch.
 const N=compact?6:9;
 for(let i=0;i<N;i++){
  const z=-14+i*28/(N-1),x=(i%2?1:-1)*(4.65+i%3*.46),Y=6.03+(i%3)*.31,k=pick(palette,i);
  g.rod("#71645b",[x,7.75,z],[x,Y+.50,z],.014,5);
  if(theme==="asia"){
   // Ribbed painted paper lantern and tassel.
   g.ell(k,x,Y,z,.29,.40,.28,0,"glow");g.cyl("gold",x,Y+.40,z,.13,.057,1,10);g.cyl("gold",x,Y-.39,z,.12,.057,1,10);
   for(const q of [-1,1])g.tube("gold",[[x+q*.12,Y+.34,z-.13],[x+q*.27,Y,z-.13],[x+q*.12,Y-.34,z-.13]],.016,5);
   g.rod("gold",[x,Y-.40,z],[x,Y-.55,z],.019,5);
  }else if(theme==="oceania"){
   const pts=[[-.38,.02],[-.22,.23],[.13,.31],[.36,.12],[.48,-.07],[.13,-.25],[-.22,-.20],[-.38,-.02]];
   g.relief(k,x,Y,z,pts,.12,PI);g.relief("cream",x-.44,Y,z,[[-.18,.19],[.16,0],[-.18,-.19]],.055,PI);g.ell("gold",x+.25,Y+.07,z-.085,.053,.055,.035,0,"glow");
  }else if(theme==="africa"){
   g.relief(k,x,Y,z,Array.from({length:20},(_,j)=>{const a=j*TAU/20,d=.47*(j%2?.73:1);return [Math.cos(a)*d,Math.sin(a)*d];}),.085,PI,"pattern");g.star("gold",x,Y,z-.055,.29,8,.53,PI,"glow");g.ell("ochre",x,Y-.51,z,.075,.085,.065,0,"glow");
  }else if(theme==="latin-america"){
   g.relief(k,x,Y,z,[[-.41,.26],[.41,.26],[.38,-.18],[.21,-.31],[.06,-.25],[-.10,-.33],[-.28,-.25],[-.41,-.17]],.07,PI);g.star("cream",x,Y-.01,z-.055,.18,6,.52,PI);g.diamond("gold",x-.25,Y-.05,z-.055,.11,.13,PI);g.diamond("gold",x+.25,Y-.05,z-.055,.11,.13,PI);
  }else{
   g.star(k,x,Y,z,theme==="finale"?.50:.38,theme==="finale"?10:8,.51,PI);g.star("ivory",x,Y,z-.07,.21,8,.62,PI,"glow");g.ell("gold",x,Y-.47,z,.064,.095,.055,0,"glow");
  }
 }
 g.finish();
}

function distantChorus(B,scene,root,batch,theme,compact,motions){let total=0;
 // Elevated back-row performers turn the 12 fully articulated foreground
 // dolls into an immersive chorus. These smaller, hand-carved silhouettes
 // share one mesh per material on each gently animated, tiered stage.
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const z=-10.3+j*10.3+(side>0?.64:-.45),r=node(B,scene,root,"chorus-"+side+"-"+j,side*5.87,1.48,z,-side*PI/2);
  const g=batch(r,"chorus");g.box(shade(theme==="finale"?"cream":"lilac",.85),0,-.63,0,2.62,1.0,.97);g.box("gold",0,-.10,0,2.71,.22,1.12);g.box(theme==="finale"?"ivory":"lilac",0,.035,0,2.62,.12,1.07);for(const X of [-.98,0,.98]){g.box("cream",X,-.64,.49,.12,.91,.09);g.star("gold",X,-.47,.55,.16,6,.52);}
  const count=compact?2:3;total+=count;
  for(let i=0;i<count;i++){
   const X=(i-(count-1)/2)*(compact?.99:.76),style=dollStyle(theme,3+j*3+i+(side>0?9:0),i%2===0),s=.75,skin=style.skin,hair=style.hair,shirt=style.shirt,skirt=style.skirt,trim=style.trim;
   // Shoes, pleated apparel, tiny sleeves and painted faces, all rendered
   // dimensional from the channel. Primary dolls have detailed joint rigs.
   for(const q of [-1,1])g.ell("black",X+q*.13,.16,.10,.13,.065,.17);
   if(style.dress){g.lathe(skirt,X,.19,0,[[.26,0],[.33,.08],[.26,.35],[.16,.53]],1,.85,compact?10:16,.045);g.lathe(shirt,X,.70,0,[[.16,0],[.20,.15],[.13,.34]],1,.83,12);}
   else {for(const q of [-1,1])g.cyl(skirt,X+q*.105,.40,0,.10,.52,.85,8);g.lathe(shirt,X,.64,0,[[.19,0],[.21,.18],[.13,.40]],1,.82,12);}
   g.ell(skin,X,1.10,0,.09,.12,.09);
   g.ell(skin,X,1.35,0,.285,.302,.234);g.ell(hair,X,1.49,-.059,.30,.18,.25);
   for(const q of [-1,1]){g.ell(hair,X+q*.24,1.38,-.035,.075,.20,.14);g.ell("cream",X+q*.092,1.38,.210,.061,.055,.023);g.ell("black",X+q*.092,1.38,.233,.031,.038,.012);g.ell(skin,X+q*.306,.85,.057,.071,.082,.063);
    g.rod(shirt,[X+q*.15,1.04,0],[X+q*.277,.89,.04],.080,7);}
   g.ell(skin,X,1.28,.215,.046,.037,.033);g.tube("#764743",[[X-.071,1.23,.219],[X,1.21,.235],[X+.071,1.23,.219]],.011,5);
   if(style.hat==="straw"){g.cyl("ochre",X,1.57,0,.36,.045,1,14);g.cyl("yellow",X,1.65,0,.21,.15,.8,12);}else g.ell(trim,X+.12,1.56,.06,.16,.08,.09);
   g.diamond(trim,X, .88,.19,.14,.22);g.box("gold",X,.70,.18,.36,.06,.06);
  }
  g.finish();motions.push({node:r,kind:"chorus",speed:1.5,phase:j*1.25+side});
 }
 return total;
}

function finaleCarousel(B,scene,root,batch,side,compact,motions){
 const s=node(B,scene,root,"white-carousel-"+side,side*8.65,.5,1.5,-side*PI/2),g=batch(s,"carousel-canopy");
 g.lathe("ivory",0,0,0,[[2.12,0],[2.2,.20],[2.0,.36],[2.05,.43]],1,1,24);
 g.lathe("cream",0,3.2,0,[[2.05,0],[2.15,.12],[1.8,.37],[1.15,.71],[.4,1.10],[.04,1.31]],1,1,24);
 g.ring("gold",0,3.29,0,2.12,2.12,.075,"xz",0,TAU,24);
 g.ell("gold",0,4.61,0,.15,.23,.15,0,"glow");
 for(let j=0;j<8;j++){const a=j*TAU/8,x=1.72*Math.cos(a),z=1.72*Math.sin(a);
  g.rod("gold",[x,.42,z],[x,3.29,z],.046,7);g.ell("yellow",2.04*Math.cos(a),3.17,2.04*Math.sin(a),.075,.075,.075,0,"glow");
  if(j%2===0){g.ring("gold",0,2.98,0,2.03,2.03,.029,"xz",a,PI/2,6);}
 }
 g.finish();const moving=node(B,scene,s,"rotating-platform",0,.48,0),p=batch(moving,"carousel-moving");
 p.lathe("ivory",0,0,0,[[1.86,0],[1.94,.075],[1.90,.15]],1,1,24);
 // Tiny distant figures form the revolving chorus behind the detailed
 // foreground dolls. Their silhouettes and carved clothing stay readable.
 for(let j=0;j<(compact?4:6);j++){const a=j*TAU/(compact?4:6),x=1.18*Math.cos(a),z=1.18*Math.sin(a),skin=pick(skins,j+2),hair=pick(hairs,j+1);
  if(j%2){p.cyl("cream",x,.56,z,.19,.76,.51,12);}else{p.lathe("ivory",x,.16,z,[[.28,0],[.37,.12],[.24,.48],[.15,.62]],1,1,14,.04);}
  p.ell("ivory",x,.93,z,.21,.26,.16);p.ell(skin,x,1.33,z,.28,.29,.25);p.ell(hair,x,1.48,z-.05,.29,.16,.25);p.ell("gold",x,1.61,z-.04,.12,.06,.11);
  p.rod("cream",[x-.12,.93,z],[x-.37,1.10,z],.078,8);p.rod("cream",[x+.12,.93,z],[x+.37,1.10,z],.078,8);
  p.ell(skin,x-.39,1.10,z,.073,.09,.07);p.ell(skin,x+.39,1.10,z,.073,.09,.07);
  p.ell("black",x-.10,1.37,z+.21,.034,.047,.021);p.ell("black",x+.10,1.37,z+.21,.034,.047,.021);
 }
 p.finish();motions.push({node:moving,kind:"globe",speed:.12*side});
}


const scenicAspect=Object.freeze({europe:9.01245,asia:9.08787,africa:9.01245,"latin-america":6.03401,"north-america":6.03401,oceania:5.99324,welcome:6.03333,finale:6.0});
const muralKey=chapter=>chapter==="boarding"||chapter==="unloading"?"welcome":chapter;
export function smallWorldMuralURL(chapter,compact=false,forceLow=false){
 if(forceLow)return new URL("./art/"+muralKey(chapter)+"-mural.webp?v=scenic1",import.meta.url).href;
 return new URL("./art/hero/"+muralKey(chapter)+"-"+(compact?"compact":"desktop")+".webp?v=hero1",import.meta.url).href;
}
export function smallWorldMuralCrop(chapter,side,wallAspect=41.8/7.82){
 const width=Math.min(1,wallAspect/(scenicAspect[muralKey(chapter)]||6));
 return side<0?[0,width]:[1-width,1];
}
function mountTheatreMural(B,scene,root,chapter,compact){
 // Original illustrated stage-wall artwork, not a pre-rendered screenshot.
 // Its two flat panels sit well BEHIND the real three-dimensional models,
 // scenery and animated foreground. Only this room's profile-specific texture lives
 // in GPU memory. The existing local geometry is a complete offline fallback.
 if(typeof document==="undefined")return {ready:Promise.resolve(false),dispose(){}};
 let dead=false,settled=false,resolveReady,tex=null,material=null;const meshes=[];
 const ready=new Promise(r=>resolveReady=r);
 function done(ok){if(settled)return;settled=true;if(ok&&!dead)for(const m of meshes)m.setEnabled(true);resolveReady(ok&&!dead);}
 try{
  material=new B.StandardMaterial("small-world-original-mural-"+chapter,scene);
  material.diffuseColor.set(0,0,0);material.specularColor.set(0,0,0);material.emissiveColor.set(0,0,0);material.disableLighting=true;material.backFaceCulling=false;
  tex=new B.Texture(smallWorldMuralURL(chapter,compact,scene.getEngine().webGLVersion<2||scene.getEngine().getCaps().maxTextureSize<1536),scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE,()=>done(true),()=>done(false));
  tex.wrapU=tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;tex.anisotropicFilteringLevel=2;material.emissiveTexture=tex;
  for(const side of [-1,1]){
   const mesh=B.MeshBuilder.CreatePlane("small-world-mural-wall-"+side,{width:41.8,height:7.82},scene);mesh.parent=root;mesh.position.set(side*11.22,4.02,0);mesh.rotation.y=-side*PI/2;mesh.material=material;mesh.isPickable=false;
   const [start,end]=smallWorldMuralCrop(chapter,side),uv=mesh.getVerticesData(B.VertexBuffer.UVKind);for(let i=0;i<uv.length;i+=2)uv[i]=start+uv[i]*(end-start);mesh.setVerticesData(B.VertexBuffer.UVKind,uv,true);
   mesh.setEnabled(settled&&tex.isReady());meshes.push(mesh);
  }
  for(const side of [-1,1]){
   const mesh=B.MeshBuilder.CreatePlane("small-world-mural-end-"+side,{width:7.04,height:7.82},scene);mesh.parent=root;mesh.position.set(side*7.78,4.02,18.05);mesh.rotation.y=0;mesh.material=material;mesh.isPickable=false;
   const [start,end]=smallWorldMuralCrop(chapter,side,7.04/7.82),uv=mesh.getVerticesData(B.VertexBuffer.UVKind);for(let i=0;i<uv.length;i+=2)uv[i]=start+uv[i]*(end-start);mesh.setVerticesData(B.VertexBuffer.UVKind,uv,true);mesh.setEnabled(settled&&tex.isReady());meshes.push(mesh);
  }
 }catch(error){console.warn("Small World mural fallback",error);done(false);}
 return {ready,dispose(){if(dead)return;dead=true;done(false);try{material?.dispose(false,false);}catch{}try{tex?.dispose();}catch{}}};
}

export function buildSmallWorldChapter(B,scene,batch,chapter,compact){
 const root=node(B,scene,null,"chapter-"+chapter.id),motions=[],dolls=[];let mural,chorusCount=0;
 try{
  mural=mountTheatreMural(B,scene,root,chapter.id,compact);
  drawTheatre(B,scene,root,batch,chapter.id,compact);
  scenicFlowers(B,scene,root,batch,chapter.id,compact);
  overheadShow(B,scene,root,batch,chapter.id,compact,motions);
  focalPassage(B,scene,root,batch,chapter.id,compact,motions);
  for(const side of [-1,1])for(let j=0;j<3;j++)stageScene(B,scene,root,batch,side,-10.4+j*10.4,chapter.id,j,compact,motions);
  chorusCount=distantChorus(B,scene,root,batch,chapter.id,compact,motions);
  if(chapter.id==="finale")finaleCarousel(B,scene,root,batch,1,compact,motions);
  let idx=0;for(const side of [-1,1]){
   for(let j=0;j<3;j++){
    const z=-10.3+j*10.3;
    // Articulated dolls close to the channel plus a second elevated row.
    const count=compact?2:3;
    for(let k=0;k<count;k++){
     const offset=(k-(count-1)/2)*(count===2?1.42:1.22),dress=(k+j+idx)%2===0;
     const d=makeDoll(B,scene,root,batch,side*(k%2===1?4.46:4.08),z+offset,k%2===1?.73:.68,chapter.id==="finale"?.89:.86,-side,dollStyle(chapter.id,idx,dress),idx,compact);dolls.push(d);idx++;
    }
    if(!compact&&chapter.id==="finale"&&j===1){const d=makeDoll(B,scene,root,batch,side*5.7,z-1.1,1.06,.97,-side,dollStyle(chapter.id,idx,true),idx,compact);dolls.push(d);idx++;}
   }
  }
 }catch(error){mural?.dispose();root.dispose(false,false);throw error;}
 const meshes=root.getChildMeshes(),waterMesh=meshes.find(m=>m.name==='small-world-theatre-water'),metrics={meshCount:meshes.length,vertices:meshes.reduce((n,m)=>n+(m.getTotalVertices?.()||0),0),dolls:dolls.length,chorus:chorusCount,totalFigures:dolls.length+chorusCount+(chapter.id==="finale"?(compact?4:6):0),kinetic:motions.length,heroTableaux:root.getDescendants(false).filter(n=>n.metadata?.heroTableau).map(n=>n.metadata.subject)};
 function update(time,reduced=false){
  if(waterMesh)waterMesh.position.z=reduced?0:.065*Math.sin(time*.82);
  for(const d of dolls){const swing=reduced?0:Math.sin(time*1.65+d.phase);d.r.rotation.z=(d.kind==="dance"?.055:.027)*swing;d.r.rotation.y=d.yaw+(reduced?0:.10*Math.sin(time*.89+d.phase));d.r.position.y=d.base+(reduced?0:.025*(1+Math.cos(time*2+d.phase)));d.head.rotation.y=reduced?0:.125*Math.sin(time*1.09+d.phase);d.head.rotation.z=reduced?0:.038*swing;for(const [s,a] of d.arms){a.rotation.z=s*(d.kind==="musician"?-.19:.12)+(reduced?0:s*(d.kind==="musician"?.10:.32)*Math.sin(time*1.7+d.phase+s*.7));a.rotation.x=reduced?0:(d.kind==="musician"?.18:.26)*Math.sin(time*1.4+d.phase+s*.3);}}
  for(const m of motions){if(m.kind==="wheel")m.node.rotation.z=reduced?0:time*m.speed;else if(m.kind==="bus")m.node.position.x=m.origin+(reduced?0:Math.sin(time*m.speed)*.92);else if(m.kind==="balloon"){m.node.position.y=m.origin+(reduced?0:.055*Math.sin(time*m.speed+m.phase));m.node.rotation.z=reduced?0:.04*Math.sin(time*m.speed+m.phase);}else if(m.kind==="chorus"){m.node.rotation.z=reduced?0:.024*Math.sin(time*m.speed+m.phase);}else m.node.rotation.y=reduced?0:time*m.speed;}
 }
 return {root,update,metrics,ready:mural.ready,dispose(){root.dispose(false,false);mural.dispose();}};
}
export function buildSmallWorldBoat(B,scene,batch){
 const r=node(B,scene,null,"guest-boat"),g=batch(r,"passenger-boat");r.scaling.set(.88,.80,.88);
 // Open lofted hull: wider at the gunwale, thinner at the waterline, a
 // tapered lower keel. Actual seating, brass piped edges and decorative bow.
 g.lathe("teal",0,-.16,0,[[.50,0],[.94,.16],[1.10,.38],[1.13,.62]],1,2.45,24);
 g.lathe("rose",0,.23,0,[[1.10,0],[1.12,.16],[1.10,.24]],1,2.45,24);
 g.ring("gold",0,.48,0,1.11,2.70,.055,"xz",0,TAU,34);
 g.ring("cream",0,.45,0,1.02,2.45,.038,"xz",0,TAU,34);
 g.box("wood",0,.17,0,1.76,.10,4.18);
 for(const z of [-1.45,-.3,.86,1.63]){
  const w=z>1?.97:1.78;g.box("cream",0,.38,z,w,.22,.54);g.box("aqua",0,.48,z,w*.92,.11,.46);
  if(z<1.3){g.box("cream",0,.61,z-.31,w,.36,.11);g.box("pink",0,.65,z-.25,w*.92,.26,.07);}
 }
 for(const s of [-1,1]){
  for(let j=0;j<6;j++){const Z=-1.96+j*.65,X=s*(1.05-Math.abs(Z)*.10);g.ell("gold",X,.40,Z,.044,.048,.055);}
  g.tube("gold",[[s*.64,.48,-2.04],[s*1.0,.54,-1.2],[s*1.10,.55,0],[s*1.0,.54,1.20],[s*.63,.48,2.11]],.037,8);
 }
 g.box("cream",0,.35,1.95,.54,.075,.34);g.ell("gold",0,.40,2.24,.15,.08,.073);g.star("yellow",0,.42,2.30,.10,7,.48,0,"glow");
 // A restrained V of ripples, parented to the moving hull.
 for(const s of [-1,1]){for(let j=0;j<6;j++){const Z=-2.2-j*.39,X=s*(.85+j*.13);g.rod("aqua",[X,.018,Z],[X+s*.36,.018,Z-.21],.025,5,"water");}}
 g.finish();return r;
}
