// Original, separately equippable Main Street Motors collection. Clothing
// uses the existing rig, skin, bind-space body geometry and ankle solver.
// Author only the selected style; batch rigid trims by joint/material.
export const MOTORS_TOPS=Object.freeze(["main street gent","victorian promenade","dapper day","railroad crew","caseys all-star"]);
export const MOTORS_BOTTOMS=Object.freeze(["main street navy trousers","victorian teal skirt","dapper ivory trousers","railroad denim trousers","caseys pinstripe trousers"]);
export const MOTORS_HATS=Object.freeze(["gent boater","victorian boater","dapper boater","railroad engineer cap","caseys baseball cap"]);
export const MOTORS_OUTFITS=Object.freeze([
 {id:"gent",label:"Main Street Gent",top:"main street gent",bottom:"main street navy trousers",hat:"gent boater",shoes:"boots"},
 {id:"victorian",label:"Victorian Promenade",top:"victorian promenade",bottom:"victorian teal skirt",hat:"victorian boater",shoes:"boots"},
 {id:"dapper",label:"Dapper Day",top:"dapper day",bottom:"dapper ivory trousers",hat:"dapper boater",shoes:"boots"},
 {id:"railroad",label:"Railroad Crew",top:"railroad crew",bottom:"railroad denim trousers",hat:"railroad engineer cap",shoes:"boots"},
 {id:"caseys",label:"Casey's All-Star",top:"caseys all-star",bottom:"caseys pinstripe trousers",hat:"caseys baseball cap",shoes:"boots"},
 {id:"varsity",label:"Main Street Varsity",top:"varsity",bottom:"jeans",hat:"none",shoes:"trainers"}
]);
export const isMotorsHat=hat=>MOTORS_HATS.includes(hat);
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),bell=(x,r)=>Math.exp(-(x*x)/(r*r));
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function femalePattern(x,y,z){
 const shoulder=bell(y-2.07,.25),mid=bell(y-1.63,.18),hip=bell(y-1.27,.15),front=smooth((z+.02)/.19),chest=bell(y-1.938,.144)*front;
 return [x*(1-.109*shoulder-.108*mid+.059*hip),y+.012*hip,z*(1-.114*mid-.071*shoulder+.055*hip)+.036*chest*bell(Math.abs(x)-.127,.187)];
}
export function createMainStreetCollection(api){
 const {B,scene,meshes,simple,studio,torso,torsoRig,legs,hips,skinHead,armPivots,elbowPivots,legPivots,kneePivots,skin,coat,coatEdge,pants,pantsEdge,shirt,loft,surface,ball,cord,node,bindLimb,frontAt,frontSampler,add,material:m}=api;
 const topHost=node("motors-tops",torsoRig,0,0,0), groups=new Map(), palette=new Map(), uvRest=new WeakMap(), changed=new Map();
 let skirtRig=null,skirtBlend=-1,skirtRest=null,activeTop="",activeBottom="",currentHat="";
 const rear=frontSampler(torso,-1);
 const hex=(s)=>B.Color3.FromHexString(s);
 const mat=(name,color,shine=.04)=>{
  if(!palette.has(name)){const v=m("motors-"+name,color,shine,38);v.backFaceCulling=false;palette.set(name,v);}return palette.get(name);
 };
 const weave=(name,base,line,count,ratio,{socks=false}={})=>{
  if(palette.has(name))return palette.get(name);
  const M=mat(name,"#ffffff"),C=hex(base),L=hex(line),N=128,H=socks?128:32,data=new Uint8Array(N*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<N;x++){
   const u=(x+.5)/N,v=(y+.5)/H,t=(u*count+.5)%1,edge=Math.abs(t-.5),alpha=clamp((ratio*.5-edge)*N/count+.5,0,1);
   let c=B.Color3.Lerp(C,L,alpha);
   if(socks&&v<.31)c=hex((v>.20&&v<.225||v>.263&&v<.286)?"#e5ceac":"#a92b38");
   const grain=.975+.018*Math.cos(x*Math.PI/2)*Math.sin(y*Math.PI/2);
   data.set([Math.round(c.r*255*grain),Math.round(c.g*255*grain),Math.round(c.b*255*grain),255],(y*N+x)*4);
  }
  const tex=B.RawTexture.CreateRGBATexture(data,N,H,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  tex.name="motors-"+name;tex.wrapU=B.Texture.WRAP_ADDRESSMODE;tex.wrapV=socks?B.Texture.CLAMP_ADDRESSMODE:B.Texture.WRAP_ADDRESSMODE;
  M.diffuseTexture=tex;return M;
 };
 const cream=()=>mat("cream","#f1e2c6"), navy=()=>mat("navy","#253653"), teal=()=>mat("teal","#28616a"), darkTeal=()=>mat("teal-edge","#19414a"), red=()=>mat("red","#a42635"), brass=()=>mat("brass","#d1a34d",.19), indigo=()=>mat("indigo","#314d70"), gold=()=>mat("stitch","#d2b27d"), ivory=()=>mat("ivory","#e8ddc3");
 const gent=()=>weave("gent-waistcoat","#deca9e","#55708d",12,.32), dapper=()=>weave("dapper-stripe","#e8d4b5","#b62d3b",12,.56),
  rail=()=>weave("rail-denim","#344d70","#8192a6",22,.11), casey=()=>weave("casey-pinstripe","#eadcc4","#98414d",22,.095),
  caseyLeg=()=>weave("casey-leg","#eadcc4","#98414d",18,.095,{socks:true});
 function setM(mesh,material){if(!changed.has(mesh))changed.set(mesh,mesh.material);mesh.material=material;}
 function restore(){for(const [mesh,material] of changed)mesh.material=material;changed.clear();
  for(const mesh of meshes)if(uvRest.has(mesh))mesh.setVerticesData(B.VertexBuffer.UVKind,uvRest.get(mesh));}
 function part(name,fn){let g=groups.get(name);if(!g){
  const start=meshes.length;fn();const pieces=meshes.splice(start),buckets=new Map();g=[];
  for(const mesh of pieces){if(mesh.skeleton){g.push(mesh);continue;}
   const key=mesh.parent.uniqueId+":"+mesh.material.uniqueId;
   if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(mesh);
  }
  for(const batch of buckets.values()){
   if(batch.length===1){g.push(batch[0]);continue;}
   const parent=batch[0].parent,material=batch[0].material;
   for(const mesh of batch){mesh.parent=null;mesh.computeWorldMatrix(true);}
   const merged=B.Mesh.MergeMeshes(batch,true,true);
   if(merged){merged.parent=parent;merged.material=material;merged.name="avatar-motors-"+name.replace(/[^a-z]+/g,"-")+"-batch";merged.isPickable=false;g.push(merged);}
   else for(const mesh of batch){mesh.parent=parent;g.push(mesh);}
  }
  meshes.push(...g);
  // Fit gender variants from original bind-space coordinates. Unlike the
  // base tailor pass, lazy additions are not present at initial construction.
  for(const mesh of g){mesh.metadata={...(mesh.metadata||{}),motorsStyle:name};
   if(mesh.parent===topHost){const positions=mesh.getVerticesData(B.VertexBuffer.PositionKind).slice(),normals=mesh.getVerticesData(B.VertexBuffer.NormalKind).slice(),rest=mesh.position.clone();
    if(rest.lengthSquared()>1e-8){const female=femalePattern(rest.x,rest.y,rest.z);mesh.metadata.motorsFit=f=>f?mesh.position.set(...female):mesh.position.copyFrom(rest);}
    else{const points=new Float32Array(positions.length);for(let i=0;i<positions.length;i+=3)points.set(femalePattern(positions[i],positions[i+1],positions[i+2]),i);
     const n=[];B.VertexData.ComputeNormals(points,mesh.getIndices(),n);mesh.markVerticesDataAsUpdatable(B.VertexBuffer.PositionKind,true);mesh.markVerticesDataAsUpdatable(B.VertexBuffer.NormalKind,true);
     mesh.metadata.motorsFit=f=>{mesh.updateVerticesData(B.VertexBuffer.PositionKind,f?points:positions,true);mesh.updateVerticesData(B.VertexBuffer.NormalKind,f?n:normals);};}
   }
  }
  // New parts are registered exactly like the original costume's accessory
  // parts, and inherit an existing peer pick action if acquired mid-session.
  const action=torso.actionManager||meshes.find(p=>p.actionManager)?.actionManager;
  if(action)for(const p of g){p.actionManager=action;p.isPickable=true;}
  groups.set(name,g);
 }g.forEach(p=>p.setEnabled(true));return g;}
 const z=(x,y,o=.012)=>frontAt(x,y,o);
 function panel(name,material,points,off=.014,back=false){
  // Fan triangles subdivided from a closed polygon to follow the actual
  // curved torso. A single convex cut panel is sewn into the cloth.
  // Subdivide each border, then every radial ring; long edges must
  // follow the convex jacket instead of cutting through it at the waist.
  const outline=[];
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length],n=Math.max(2,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.045));
   for(let k=0;k<n;k++)outline.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);
  }
  const center=points.reduce((p,q)=>[p[0]+q[0]/points.length,p[1]+q[1]/points.length],[0,0]),pos=[],idx=[],uv=[],step=simple?6:9;
  for(let j=0;j<=step;j++)for(let i=0;i<outline.length;i++){
   const [x,y]=[center[0]+(outline[i][0]-center[0])*j/step,center[1]+(outline[i][1]-center[1])*j/step];
   const zz=back?-rear(x,y)-off:z(x,y,off);
   pos.push(x,y,zz);uv.push(.5+Math.atan2(x,zz)/TAU,y);
  }
  for(let j=0;j<step;j++)for(let i=0;i<outline.length;i++){const a=j*outline.length+i,b=j*outline.length+(i+1)%outline.length,c=a+outline.length,d=b+outline.length;idx.push(a,b,c,b,d,c);}
  let n=[];B.VertexData.ComputeNormals(pos,idx,n);
  let facing=0;for(let i=2;i<n.length;i+=3)facing+=n[i];
  if(facing*(back?-1:1)<0){n=n.map(x=>-x);for(let i=0;i<idx.length;i+=3){const q=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=q;}}
  const v=new B.VertexData();v.positions=pos;v.indices=idx;v.normals=n;v.uvs=uv;
  const mesh=new B.Mesh("avatar-motors-"+name,scene);v.applyToMesh(mesh);return add(mesh,material,topHost);
 }
 const line=(name,points,r,material,off=.021)=>cord("motors-"+name,points.map(([x,y])=>[x,y,z(x,y,off)]),r,material,topHost);
 function button(name,x,y,r,material=brass()){ball("motors-"+name,x,y,z(x,y,.022),r,r,.020,material,topHost,10);}
 function collar(kind){
  for(const s of [-1,1])panel("collar-"+kind,cream(),[[s*.025,2.276],[s*.115,2.295],[s*.195,2.253],[s*.092,2.175]],.025);
 }
 function tie(){
  panel("tie",navy(),[[-.034,2.235],[.034,2.235],[.058,1.91],[0,1.855],[-.058,1.91]],.027);
  panel("tie-knot",navy(),[[-.062,2.253],[.062,2.253],[.033,2.196],[-.033,2.196]],.034);
 }
 function bow(){
  for(const s of [-1,1]){
   panel("bow",red(),[[0,2.234],[s*.082,2.27],[s*.139,2.268],[s*.134,2.172],[s*.078,2.17],[0,2.216]],.040);
   line("bow-fold",[[s*.028,2.223],[s*.085,2.234],[s*.12,2.226]],.005,mat("red-shadow","#792031"),.047);
  }
  ball("motors-bow-knot",0,2.222,z(0,2.222,.052),.068,.073,.045,red(),topHost,12);
 }
 function inset(kind,wide=.16,lower=1.66){
  panel("inset-"+kind,cream(),[[-wide,2.277],[-wide*.7,2.303],[wide*.7,2.303],[wide,2.277],[wide*.40,lower],[0,lower-.035],[-wide*.40,lower]],.018);
 }
 function pocket(s,y,tint,small=false){
  const x=s*.215,w=small?.098:.133,h=small?.03:.048;
  panel("pocket",tint,[[x-w/2,y],[x+w/2,y+.006],[x+w/2,y+h],[x-w/2,y+h-.006]],.018);
  line("pocket-stitch",[[x-w/2,y+h],[x+w/2,y+h]],.0045,gold(),.026);
 }
 function shortSleeves(material,trim,rolled=false){
  for(let i=0;i<2;i++){
   const s=i?1:-1,arm=armPivots[i],e=elbowPivots[i];
   const bare=loft("bare-arm",[[-.884,.052,.049,s*.13,.016],[-.808,.065,.062,s*.123,.014],[-.624,.093,.086,s*.109,.007],[-.551,.10,.094,s*.101,0],[-.455,.091,.09,s*.095,0],[-.385,.109,.106,s*.086,0],[-.285,.117,.114,s*.065,0]],skin,arm,null,26,24);
   bare.name="avatar-motors-bare-arm";bindLimb(bare,e,-.453);
   const y=rolled?-.388:-.326,rx=rolled?.129:.136;
   loft("motors-short-sleeve",[[y,rx,.13,s*.075,0],[-.255,.145,.141,s*.055,0],[-.118,.155,.148,s*.031,0],[.012,.163,.153,0,0],[.075,.141,.131,-s*.035,0],[.126,.050,.053,-s*.105,0]],material,arm,null,24,14);
   loft("motors-short-trim",[[y-.015,rx+.003,.133,s*.075,0],[y+.008,rx+.009,.137,s*.075,0],[y+.038,rx+.007,.137,s*.069,0]],trim,arm,null,24,5);
  }
 }
 const glyphs={
 V:[[0,1,.5,0,1,1]],I:[[0,1,1,1],[.5,1,.5,0],[0,0,1,0]],R:[[0,0,0,1,.72,1,1,.77,.72,.54,0,.54],[.48,.54,1,0]],T:[[0,1,1,1],[.5,1,.5,0]],U:[[0,1,0,.25,.18,0,.82,0,1,.25,1,1]],
 A:[[0,0,.5,1,1,0],[.2,.4,.8,.4]],L:[[0,1,0,0,1,0]],K:[[0,0,0,1],[1,1,0,.5,1,0]],N:[[0,0,0,1,1,0,1,1]],G:[[1,.8,.78,1,.2,1,0,.76,0,.2,.2,0,.82,0,1,.2,1,.47,.56,.47]],D:[[0,0,0,1,.63,1,1,.72,1,.28,.63,0,0,0]],O:[[.23,0,0,.23,0,.77,.23,1,.77,1,1,.77,1,.23,.77,0,.23,0]],M:[[0,0,0,1,.5,.45,1,1,1,0]]
 };
 function lettering(text,y,h,width){
  const p=[],uv=[],ix=[],w=width/text.length;
  for(let j=0;j<text.length;j++)for(const path of glyphs[text[j]]||[]){
   for(let k=0;k<path.length-2;k+=2){
    const ax=width/2-j*w-path[k]*w*.72,ay=y+path[k+1]*h,bx=width/2-j*w-path[k+2]*w*.72,by=y+path[k+3]*h,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1,r=.005;
    const base=p.length/3;
    for(const [x,yy] of [[ax-dy/len*r,ay+dx/len*r],[ax+dy/len*r,ay-dx/len*r],[bx-dy/len*r,by+dx/len*r],[bx+dy/len*r,by-dx/len*r]]){p.push(x,yy,z(x,yy,.019));uv.push(0,0);}
    ix.push(base,base+1,base+2,base+1,base+3,base+2);
   }
  }
  const n=[];B.VertexData.ComputeNormals(p,ix,n);const vd=new B.VertexData();vd.positions=p;vd.indices=ix;vd.normals=n;vd.uvs=uv;
  const mesh=new B.Mesh("avatar-motors-jersey-lettering",scene);vd.applyToMesh(mesh);add(mesh,red(),topHost);
 }
 function top(style){
  const armM=style==="main street gent"||style==="railroad crew"?cream():style==="dapper day"?dapper():style==="victorian promenade"?teal():casey();
  const bodyM=style==="main street gent"?gent():style==="railroad crew"?cream():armM;
  const short=style==="railroad crew"||style==="caseys all-star";
  for(const mesh of meshes){
   if(mesh===torso)setM(mesh,bodyM);
   if(mesh.name==="avatar-upper-arm"){mesh.setEnabled(!short);setM(mesh,armM);}
   if(mesh.name==="avatar-cuff"){mesh.setEnabled(!short);setM(mesh,cream());}
   if(/^avatar-(shirt-inset|linen-collar|folded-lapel|lapel-piping|brass-button|pocket-|jacket-side|jacket-hem|cuff-button)/.test(mesh.name))mesh.setEnabled(false);
  }
  part("top:"+style,()=>{
   if(style==="main street gent"){
    inset("gent",.165,1.96);collar("gent");tie();
    for(const s of [-1,1]){
     panel("waistcoat-point",gent(),[[s*.015,1.48],[s*.22,1.49],[s*.13,1.24],[s*.025,1.32]],.017);
     line("vest-edge",[[s*.17,2.249],[s*.11,2.155],[s*.01,1.98],[s*.01,1.40],[s*.13,1.305]],.006,navy(),.026);
     pocket(s,1.49,brass(),true);
    }
    for(let i=0;i<4;i++)button("vest-button",.035,1.53+i*.105,.033);
   }else if(style==="victorian promenade"){
    inset("victorian",.136,1.83);
    loft("motors-high-neck",[[2.268,.178,.152,0,.003],[2.298,.161,.146,0,.002],[2.354,.137,.128,0,.002],[2.377,.134,.125,0,.002]],cream(),topHost,null,28,8);
    for(const x of [-.055,-.028,0,.028,.055])line("blouse-pleat",[[x,2.28],[x*.94,2.10],[x*.78,1.96],[x*.52,1.86]],.003,mat("cream-seam","#c9b694"),.027);
    for(const s of [-1,1]){
     panel("victorian-lapel",teal(),[[s*.13,2.29],[s*.29,2.19],[s*.20,2.02],[s*.095,1.84],[s*.11,2.12]],.025);
     line("victorian-lapel-edge",[[s*.13,2.29],[s*.29,2.19],[s*.095,1.84]],.006,darkTeal(),.031);
     const i=s<0?0:1;
     loft("motors-puff-sleeve",[[-.248,.14,.142,s*.046,0],[-.13,.203,.197,s*.02,0],[-.025,.207,.178,-s*.008,0],[.074,.175,.153,-s*.03,0],[.12,.09,.086,-s*.07,0]],teal(),armPivots[i],null,28,13);
    }
    // Flared waist peplum is its own tailored cloth layer.
    loft("motors-peplum",[[1.225,.40,.268,0,-.008],[1.30,.385,.256,0,-.009],[1.43,.339,.218,0,-.005],[1.54,.315,.207,0,0]],teal(),topHost,(x,y,z,a)=>[x*(1+.024*Math.cos(a*8)),y,z*(1+.024*Math.cos(a*8))],36,15);
    for(const y of [1.67,1.81,1.93])button("victorian-button",0,y,.034);
    button("brooch",0,2.25,.054);button("brooch-center",0,2.25,.029,darkTeal());
   }else if(style==="dapper day"){
    inset("dapper",.164,1.55);collar("dapper");bow();
    for(const s of [-1,1]){
     panel("dapper-lapel",dapper(),[[s*.13,2.28],[s*.30,2.18],[s*.19,2.04],[s*.255,1.96],[s*.05,1.58],[s*.093,2.00]],.028);
     line("dapper-piping",[[s*.13,2.28],[s*.31,2.18],[s*.19,2.04],[s*.27,1.96],[s*.05,1.58]],.007,cream(),.038);
     pocket(s,1.47,red());
    }
    for(const y of [1.58,1.75])button("dapper-button",.045,y,.037);
   }else if(style==="railroad crew"){
    shortSleeves(cream(),cream(),true);
    panel("rail-bib",rail(),[[-.275,1.32],[.275,1.32],[.27,1.83],[.206,2.025],[-.206,2.025],[-.27,1.83]],.019);
    panel("rail-back",rail(),[[-.27,1.32],[.27,1.32],[.235,1.96],[.15,2.09],[-.15,2.09],[-.235,1.96]],.021,true);
    for(const s of [-1,1]){
     panel("rail-strap",rail(),[[s*.145,1.93],[s*.207,1.93],[s*.25,2.25],[s*.181,2.286]],.026);
     line("strap-sewn-edge",[[s*.145,1.94],[s*.181,2.286]],.004,gold(),.033);
     button("strap-button",s*.176,1.98,.043);
    }
    panel("rail-pocket",rail(),[[-.125,1.69],[.125,1.69],[.139,1.88],[-.139,1.88]],.028);
    line("rail-pocket-seam",[[-.139,1.87],[-.125,1.72],[0,1.692],[.125,1.72],[.139,1.87]],.006,gold(),.038);
    line("rail-belt",[[-.255,1.52],[0,1.52],[.255,1.52]],.010,gold(),.03);
    for(const s of [-1,1])panel("neckerchief",red(),[[s*.113,2.29],[s*.17,2.265],[0,2.177]],.032);
    panel("neckerchief-tail",red(),[[0,2.205],[-.017,2.16],[-.101,2.040],[-.057,2.035],[.022,2.156],[.075,2.067],[.102,2.089],[.039,2.214]],.04);
    ball("motors-scarf-knot",0,2.187,z(0,2.187,.044),.064,.061,.038,red(),topHost,10);
   }else{
    shortSleeves(casey(),red());
    for(const s of [-1,1])line("baseball-v-neck",[[s*.125,2.306],[s*.09,2.25],[0,2.187],[0,1.36]],.011,red(),.025);
    line("baseball-placket-edge",[[.02,2.18],[.02,1.37]],.004,cream(),.024);
    lettering("VIRTUAL",1.99,.092,.30);lettering("KINGDOM",1.86,.092,.36);
    line("jersey-script-tail",[[-.145,1.837],[.14,1.837],[.174,1.859]],.005,red(),.02);
    for(const y of [1.45,1.56,1.67,1.78,2.14])button("jersey-button",.014,y,.026,cream());
   }
  });
 }
 function fixLegUV(mesh){
  if(!uvRest.has(mesh))uvRest.set(mesh,mesh.getVerticesData(B.VertexBuffer.UVKind).slice());
  const p=mesh.getVerticesData(B.VertexBuffer.PositionKind),uv=[];
  for(let i=0;i<p.length;i+=3)uv.push(.5+Math.atan2(p[i],p[i+2])/TAU,clamp((p[i+1]+1.095)/1.26,0,1));
  mesh.setVerticesData(B.VertexBuffer.UVKind,uv);
 }
 function bottom(style){
  const material=style==="main street navy trousers"?navy():style==="victorian teal skirt"?mat("stockings","#403025"):style==="dapper ivory trousers"?ivory():style==="railroad denim trousers"?rail():caseyLeg();
  setM(hips,style==="caseys pinstripe trousers"?casey():style==="victorian teal skirt"?teal():material);
  for(const mesh of meshes){if(mesh.name==="avatar-thigh"){setM(mesh,material);if(style==="caseys pinstripe trousers")fixLegUV(mesh);}
   if(mesh.name==="avatar-trouser-crease")mesh.setEnabled(false);}
  if(style==="victorian teal skirt")part("bottom:"+style,()=>{
   skirtRig=node("motors-skirt-rig",legs,0,1.33,0);
   // A broad calf-length skirt with rounded fluted cloth panels. The skirt
   // tilts with the average thigh pitch when seated/walking.
   const rings=[[-.91,.535,.52,0,.01],[-.86,.54,.53,0,.01],[-.73,.519,.51,0,0],[-.50,.465,.447,0,0],[-.30,.412,.356,0,0],[-.12,.36,.257,0,0],[.035,.326,.206,0,0],[.058,.31,.198,0,0]];
   const pleat=(x,y,z,a)=>{const f=1+(.017+.023*Math.max(0,-y))*Math.cos(a*14);return [x*f,y+.009*Math.sin(a*7)*Math.max(0,-y),z*f];};
   loft("motors-victorian-skirt",rings,teal(),skirtRig,pleat,44,22);
   for(const [y,r,d] of [[-.80,.536,.524],[-.72,.518,.506]])loft("motors-skirt-band",[[y-.013,r,d,0,.006],[y+.013,r-.004,d-.004,0,.006]],darkTeal(),skirtRig,pleat,44,4);
   loft("motors-skirt-waist",[[.014,.342,.220],[.057,.326,.208],[.077,.311,.20]],darkTeal(),skirtRig,null,32,5);
  });
  else if(style==="railroad denim trousers")part("bottom:"+style,()=>{
   for(let i=0;i<2;i++){
    const s=i?1:-1,l=legPivots[i];
    // Rounded upper-thigh work pocket and stitched flap are attached high
    // on the thigh joint, clear of its deforming knee section.
    ball("motors-rail-pocket",s*.144,-.24,.005,.080,.205,.196,indigo(),l,12);
    ball("motors-rail-flap",s*.163,-.171,.006,.057,.058,.203,rail(),l,12);
    cord("motors-pocket-stitch",[[s*.184,-.19,-.071],[s*.184,-.28,-.068],[s*.184,-.33,0],[s*.184,-.28,.068],[s*.184,-.19,.071]],.004,gold(),l,6);
   }
  });
 }
 function hat(style){
  part("hat:"+style,()=>{
   const straw=()=>weave("straw","#d7b17a","#be975f",32,.18), strawEdge=()=>mat("straw-edge","#ad8653"),capM=style==="railroad engineer cap"?rail():red();
   if(style.endsWith("boater")){
    const band=style==="victorian boater"?teal():style==="dapper boater"?red():navy();
    loft("motors-boater-brim",[[.278,.37,.365,0,0],[.290,.61,.592,0,0],[.311,.65,.628,0,0],[.330,.64,.618,0,0],[.344,.39,.381,0,0]],straw(),skinHead,null,48,12);
    loft("motors-boater-crown",[[.33,.407,.392,0,0],[.361,.415,.398,0,0],[.53,.416,.40,0,0],[.595,.405,.39,0,0],[.608,.38,.36,0,0],[.612,.012,.012,0,0]],straw(),skinHead,null,48,16);
    loft("motors-boater-band",[[.336,.416,.401],[.353,.429,.414],[.415,.429,.414],[.43,.418,.405]],band,skinHead,null,44,6);
    loft("motors-boater-brim-edge",[[.30,.647,.625],[.314,.656,.632],[.326,.645,.62]],strawEdge(),skinHead,null,48,4);
    if(style==="victorian boater"){
     ball("motors-boater-bow",-.397,.385,.055,.115,.15,.23,band,skinHead,16).rotation.z=.28;
     ball("motors-boater-bow",-.397,.384,-.101,.11,.15,.21,band,skinHead,16).rotation.z=-.28;
     ball("motors-boater-knot",-.446,.384,-.027,.074,.083,.081,darkTeal(),skinHead,12);
    }
   }else{
    const isRail=style==="railroad engineer cap";
    loft("motors-cap-crown",[[.255,.411,.399,0,-.009],[.292,.429,.416,0,-.01],[.405,isRail?.465:.425,isRail?.43:.413,0,-.012],[.52,.387,.373,0,-.026],[.61,.28,.267,0,-.025],[.646,.095,.092,0,-.016],[.65,.003,.003,0,-.016]],capM,skinHead,null,44,16);
    loft("motors-cap-band",[[.264,.421,.409],[.28,.432,.419],[.332,.429,.416],[.344,.421,.408]],isRail?indigo():mat("caseys-dark-red","#812b39"),skinHead,null,40,5);
    // Curved rigid bill sculpt follows brow rather than a flat square.
    surface("motors-cap-visor",simple?6:9,simple?20:30,(u,v)=>{
     const t=(v-.5)*Math.PI*.94,rr=.397+u*(isRail?.20:.268)*Math.cos(t*.53);
     return [Math.sin(t)*rr*.96,.278-.054*u-.025*Math.sin(Math.abs(t))*u,Math.cos(t)*rr+.015];
    },capM,skinHead,false,true);
    ball("motors-cap-top",0,.648,-.018,.065,.034,.065,capM,skinHead,10);
    if(!isRail){
     // Tiny original VK monogram in cream embroidery, curved into cap.
     const stroke=(pts)=>cord("motors-cap-vk",pts.map(([x,y])=>[-x,y,.403+.02*Math.exp(-x*x*22)]),.008,cream(),skinHead,6);
     stroke([[-.107,.481],[-.074,.387],[-.026,.481]]);stroke([[.015,.384],[.015,.481]]);stroke([[.085,.481],[.015,.431],[.090,.384]]);
    }
   }
  });
 }
 return {
  reset(){restore();for(const g of groups.values())g.forEach(p=>p.setEnabled(false));},
  dress(a){
   activeTop=MOTORS_TOPS.includes(a.outfitStyle)?a.outfitStyle:"";
   activeBottom=MOTORS_BOTTOMS.includes(a.bottoms)?a.bottoms:"";
   currentHat=isMotorsHat(a.hat)?a.hat:"";
   if(activeTop)top(activeTop);if(activeBottom)bottom(activeBottom);if(currentHat)hat(currentHat);
   const female=a.gender==="female";
   for(const g of groups.values())for(const p of g)p.metadata.motorsFit?.(female);

  },
  sync(){
   if(activeBottom==="victorian teal skirt"&&skirtRig){
    const [a,b]=legPivots.map(p=>p.rotation.x),pitch=(a+b)*.5,seat=smooth(clamp((-pitch-.59)/.80,0,1));
    // When sitting, cloth folds over the lap, then drapes downward past
    // the knees rather than tipping an open rigid bell toward the camera.
    // Rebuild the low-poly cloth only when the seated blend changes.
    if(!skirtRest)skirtRest=(groups.get("bottom:victorian teal skirt")||[]).map(mesh=>{
     const points=Float32Array.from(mesh.getVerticesData(B.VertexBuffer.PositionKind)),normals=Float32Array.from(mesh.getVerticesData(B.VertexBuffer.NormalKind));
     mesh.markVerticesDataAsUpdatable(B.VertexBuffer.PositionKind,true);mesh.markVerticesDataAsUpdatable(B.VertexBuffer.NormalKind,true);return {mesh,points,normals};
    });
    if(Math.abs(seat-skirtBlend)>.025){
     for(const {mesh,points,normals} of skirtRest){
      if(seat<.001){mesh.updateVerticesData(B.VertexBuffer.PositionKind,points,true);mesh.updateVerticesData(B.VertexBuffer.NormalKind,normals);continue;}
      const out=Float32Array.from(points);
      for(let i=0;i<points.length;i+=3){
       const x=points[i],y=points[i+1],z=points[i+2],u=clamp(-y/.91,0,1);
       const k=smooth(clamp((u-.50)/.33,0,1)),cy=u<.6?-.13*u:-.078-.99*(u-.6),cz=u<.6?.94*u:.564+.14*(u-.6);
       const angle=-1.11*(1-k),factor=.82+.18*k;
       const yy=cy-z*factor*Math.sin(angle),zz=cz+z*factor*Math.cos(angle);
       const f=seat*smooth(clamp(u/.12,0,1));
       out[i]=x;out[i+1]=y+(yy-y)*f;out[i+2]=z+(zz-z)*f;
      }
      const n=[];B.VertexData.ComputeNormals(out,mesh.getIndices(),n);mesh.updateVerticesData(B.VertexBuffer.PositionKind,out,true);mesh.updateVerticesData(B.VertexBuffer.NormalKind,n);
     }skirtBlend=seat;
    }
    skirtRig.rotation.x=clamp(pitch*.90,-.69,.28)*(1-seat);
    skirtRig.scaling.z=1+Math.min(.36,Math.abs(a-b)*.28)*(1-seat);
   }
  },
  get groups(){return groups;}
 };
}
