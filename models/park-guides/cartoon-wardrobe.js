// Original stylised cast wardrobe, authored on the same cartoon explorer
// rig as guests. These parts attach to the actual joint nodes and are never
// loaded as a separate realistic human model.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const tau=Math.PI*2;
export function isAdultOutdoorCast(p){
 return !!p&&!p.fortune&&p.id!=="phoebe"&&!(p.lobby||p.caseys||p.storybook||p.emporium||p.boutique||p.disneyCo||p.disneyco||p.candy||p.motors||p.imports||p.sirMickeys);
}
function garmentTools(scene,parts,label){
 const B=BABYLON;
 function material(name,hex,shine=.05){
  const m=new B.StandardMaterial(label+"-"+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);
  m.specularColor=new B.Color3(shine,shine,shine);m.specularPower=35;m.backFaceCulling=false;return m;
 }
 function mesh(name,positions,indices,material,parent,uvs){
  const normals=[];B.VertexData.ComputeNormals(positions,indices,normals);
  const vd=new B.VertexData();Object.assign(vd,{positions,indices,normals,uvs:uvs||positions.reduce((a,_,i)=>{if(i%3===0)a.push(positions[i]*2,positions[i+1]*2);return a},[])});
  const m=new B.Mesh(label+"-"+name,scene);vd.applyToMesh(m);m.material=material;m.parent=parent;m.isPickable=false;parts.meshes.push(m);return m;
 }
 function grid(name,rows,cols,fn,material,parent,flip=false){
  const vertices=[],indices=[],uvs=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){vertices.push(...fn(j/rows,i/cols));uvs.push(i/cols*3,j/rows*4);}
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;if(flip)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);}
  return mesh(name,vertices,indices,material,parent,uvs);
 }
 function ball(name,x,y,z,sx,sy,sz,mat,parent){
  const m=B.MeshBuilder.CreateSphere(label+"-"+name,{diameter:1,segments:14},scene);m.parent=parent;m.position.set(x,y,z);m.scaling.set(sx,sy,sz);m.material=mat;m.isPickable=false;parts.meshes.push(m);return m;
 }
 function ringRows(name,rows,mat,parent,{opening=0,flipped=false,ripple=0}={}){
  const n=64,positions=[],indices=[],uvs=[];
  rows.forEach(([y,rx,rz,gap],j)=>{
   const cut=gap??opening;
   for(let i=0;i<=n;i++){const a=cut+(tau-2*cut)*i/n,fold=ripple*Math.sin(a*9+j*.9);positions.push((rx+fold)*Math.sin(a),y,(rz+fold)*Math.cos(a));uvs.push(i/n*4,j/(rows.length-1)*4);
    if(i&&j){const k=j*(n+1)+i;const q=[k-n-2,k-n-1,k-1,k-n-1,k,k-1];indices.push(...(flipped?q.reverse():q));}
   }
  });
  return mesh(name,positions,indices,mat,parent,uvs);
 }
 function strip(name,points,width,mat,parent){
  return grid(name,points.length*2,2,(u,v)=>{const t=u*(points.length-1),i=Math.min(points.length-2,Math.floor(t)),k=t-i,a=points[i],b=points[i+1];return [mix(a[0],b[0],k),mix(a[1],b[1],k)+(v-.5)*width,mix(a[2],b[2],k)];},mat,parent);
 }
 return {B,material,mesh,grid,ball,ringRows,strip};
}
export function applyCartoonWinterUniform(scene,parts,placement){
 if(!isAdultOutdoorCast(placement)||!parts?.torsoRig)return null;
 const {B,material,mesh,grid,ball,ringRows,strip}=garmentTools(scene,parts,"cartoon-winter-"+placement.id);
 const parent=parts.torsoRig,grey=material("charcoal-wool","#4c4f55",.022),capeMat=material("charcoal-cape","#50535a",.022),
 edge=material("cape-sewn-edge","#3d4047",.02),black=material("black-collar","#20222a",.03),red=material("red-scarf","#cb1f3d",.025),
 redEdge=material("red-fold","#a61530",.025),gold=material("antique-gold","#d7aa4d",.26),lightGold=material("name-enamel","#f1d58c",.18);
 if(parts.materials?.coat?.diffuseTexture){grey.diffuseTexture=parts.materials.coat.diffuseTexture;capeMat.diffuseTexture=parts.materials.coat.diffuseTexture;}
 // Keep the existing rigged arms, cuffs, hands and black trousers, but
 // replace the entire old jacket shell, collar, shirt and decoration.
 for(const m of parts.meshes){
  if(/^avatar-(tailored-jacket|shirt-inset|linen-collar|folded-lapel|lapel-piping|brass-button|pocket-|jacket-side|jacket-hem|lapel-pin|classic-pocket)/.test(m.name))m.setEnabled(false);
  if(m.name==="avatar-upper-arm")m.material=grey;
  if(/^avatar-(cuff|cuff-button)/.test(m.name))m.material=black;
  if(/^avatar-(shoe-|boot-|toe-|lace-|rubber-foxing)/.test(m.name)&&m.isEnabled())m.material=black;
 }
 if(parts.materials?.pants){parts.materials.pants.diffuseColor=B.Color3.FromHexString("#272a31");parts.materials.pantsEdge.diffuseColor=B.Color3.FromHexString("#202229");}
 const coatRows=[[.54,.475,.286,.20],[.60,.475,.285,.17],[.78,.465,.278,.12],[1.00,.449,.268,.04],[1.19,.434,.258,.015],[1.38,.416,.247,.012],[1.55,.374,.235,.012],[1.76,.400,.255,.012],[1.96,.442,.277,.012],[2.13,.455,.254,.012],[2.23,.355,.212,.012],[2.30,.185,.161,.012]];
 ringRows("long-tailored-overcoat",coatRows,grey,parent,{ripple:.004,flipped:true});
 function width(y){let i=0;while(i<coatRows.length-2&&y>coatRows[i+1][0])i++;const a=coatRows[i],b=coatRows[i+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1);return [mix(a[1],b[1],t),mix(a[2],b[2],t)]}
 const front=(x,y,offset=.012)=>{let [rx,rz]=width(y);return rz*Math.sqrt(Math.max(.06,1-(x/rx)**2))+offset}
 grid("overlapping-button-placket",28,8,(u,v)=>{const y=mix(.86,2.20,u),x=(v-.5)*.09;return [x,y,front(x,y,.018)]},grey,parent,true);
 for(let i=0;i<6;i++){const y=1.94-i*.185;ball("black-coat-button",.017,y,front(.017,y,.026),.045,.045,.023,black,parent);}
 for(const side of [-1,1]){
  grid("black-angled-welt-pocket",14,4,(u,v)=>{const y=mix(1.09,1.49,u),x=side*mix(.307,.223,u)+(v-.5)*.032;return [x,y,front(x,y,.020)]},black,parent,true);
 }
 // Neck-to-elbow mantle is a separate shell, open at the front.
 const capeRows=[[2.335,.169,.157,.10],[2.31,.255,.182,.13],[2.275,.418,.242,.16],[2.21,.502,.273,.19],[2.115,.555,.306,.23],[2.02,.58,.319,.26],[1.88,.606,.325,.30],[1.76,.620,.329,.31],[1.71,.623,.331,.32]];
 ringRows("shoulder-capelet",capeRows,capeMat,parent,{flipped:false,ripple:.006});
 ringRows("stitched-cape-hem",[[1.709,.624,.333,.32],[1.729,.625,.334,.32]],edge,parent,{flipped:true});
 for(const side of [-1,1]){
  grid("black-folded-collar",24,16,(u,v)=>{
   const rows=[[2.40,.064,.135,.143],[2.34,.109,.227,.172],[2.28,.146,.344,.223],[2.20,.192,.341,.270],[2.12,.208,.284,.306]];
   const t=u*(rows.length-1),i=Math.min(rows.length-2,Math.floor(t)),k=t-i,a=rows[i],b=rows[i+1];
   const y=mix(a[0],b[0],k),x=side*mix(mix(a[1],b[1],k),mix(a[2],b[2],k),v);
   return [x,y,mix(a[3],b[3],k)+.012*Math.sin(Math.PI*v)];
  },black,parent,side<0);
 }
 ringRows("crimson-scarf-wrap",[[2.285,.152,.145],[2.325,.179,.167],[2.365,.172,.170],[2.395,.151,.151],[2.414,.128,.131]],red,parent,{ripple:.004,flipped:true});
 grid("crimson-scarf-crossed-end",26,16,(u,v)=>{
  const y=mix(1.98,2.397,u),w=mix(.027,.152,u**.8),x=(2*v-1)*w+.022*(1-u),z=mix(.376,.181,u)-.012*Math.sin(v*Math.PI*3+u*6);
  return[x,y,z];
 },red,parent,true);
 grid("scarf-diagonal-fold",9,14,(u,v)=>{const x=mix(-.13,.13,v),y=2.333-.073*v+.018*u;return[x,y,.205+.015*Math.sin(Math.PI*v)]},redEdge,parent,true);
 // Original gold park star and oval enamel badge fitted to cape.
 ball("oval-gold-name-badge",.27,2.00,.297,.102,.069,.022,gold,parent);
 ball("name-badge-enamel",.27,2.00,.311,.082,.052,.015,lightGold,parent);
 ball("gold-insignia-backplate",-.27,2.00,.297,.082,.082,.018,gold,parent);
 const star=[-.27,2,.314],faces=[];for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.015:.032;star.push(-.27+r*Math.sin(a),2+r*Math.cos(a),.315);faces.push(0,i+1,(i+1)%10+1);}mesh("original-park-star-insignia",star,faces,lightGold,parent);
 if(placement.admissionStaff){
  ball("reader-outer-case",.302,1.34,front(.302,1.34,.022),.086,.125,.040,black,parent);
  ball("reader-face",.302,1.35,front(.302,1.35,.046),.054,.068,.012,lightGold,parent);
 }
 parts.cartoonWinter=true;return parts;
}
export function phoebeCartoonLook(){
 return {gender:"female",skin:"#f2c6ae",hair:"#b28b56",hairStyle:"ponytail",outfit:"#215a40",outfitStyle:"varsity",trousers:"#42637f",bottoms:"jeans",hat:"none",glasses:"none",beard:"none",shoes:"trainers",eyes:"blue",face:"round",build:"slim",eyeShape:"soft",eyeSize:"large",brows:"natural",nose:"button",earrings:"none",freckles:"light"};
}
export function applyCartoonPhoebe(scene,parts){
 if(!parts?.head||parts.cartoonPhoebe)return parts;
 // Real childlike proportions within the stylised visual style: smaller
 // overall height, narrow slim torso, larger rounded head, no adult sculpt.
 parts.root.scaling.scaleInPlace(.74);
 parts.head.scaling.scaleInPlace(1.24/.955);
 parts.head.position.y-=.065;
 // Existing centre-parted hair cap and scalp detail remain, replace only the
 // single ponytail bundle with two original flowing pigtails and satin bows.
 for(const m of parts.meshes)if(/^avatar-pony$/.test(m.name)||(m.metadata?.portraitHair==="ponytail"&&!m.metadata.crown))m.setEnabled(false);
 const {B,material,mesh,grid,ball}=garmentTools(scene,parts,"phoebe-cartoon");
 const hair=parts.materials.hair,bow=material("forest-green-bow","#174c37",.12),bowFold=material("bow-knot","#103627",.07);
 const parent=parts.head;
 function tail(side){
  const path=B.Curve3.CreateCatmullRomSpline([
   new B.Vector3(side*.30,.29,-.085),new B.Vector3(side*.365,.19,-.135),new B.Vector3(side*.40,.015,-.13),
   new B.Vector3(side*.395,-.20,-.098),new B.Vector3(side*.426,-.42,-.035),new B.Vector3(side*.49,-.60,.012),new B.Vector3(side*.52,-.72,.042)
  ],10,false).getPoints();
  const rr=[.055,.092,.086,.085,.071,.05,.016];
  return grid("flowing-blonde-pigtail-"+side,path.length-1,44,(u,v)=>{
   const t=u*(path.length-1),i=Math.min(path.length-1,Math.round(t)),p=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
   const tangent=b.subtract(a).normalize(),right=B.Vector3.Cross(new B.Vector3(0,0,1),tangent).normalize(),other=B.Vector3.Cross(tangent,right).normalize();
   const k=u*(rr.length-1),j=Math.min(rr.length-2,Math.floor(k)),radius=mix(rr[j],rr[j+1],k-j),angle=v*tau,groove=1+.028*Math.cos(angle*16+u*2.0);
   return p.add(right.scale(radius*groove*Math.cos(angle))).add(other.scale(radius*.77*groove*Math.sin(angle))).asArray();
  },hair,parent);
 }
 for(const side of [-1,1]){
  tail(side);
  // Two softly rolled loops with folded edges and a central knot, not a
  // school emblem, generic park styling inspired by the reference.
  const cx=side*.352,cy=.318,cz=.185;
  ball("green-bow-knot-"+side,cx,cy,cz,.075,.062,.038,bowFold,parent);
  for(const wing of [-1,1]){
   grid("green-satin-bow-loop-"+side+"-"+wing,24,24,(u,v)=>{
    const angle=v*tau,rx=.027+.046*Math.sin(Math.PI*u)**.8,x=cx+wing*.117*u,yy=cy+.021*Math.sin(Math.PI*u)+.006*side*wing*u;
    return [x,yy+rx*Math.sin(angle),cz+.025*Math.cos(angle)*Math.sin(Math.PI*u)];
   },bow,parent,wing<0);
   grid("green-bow-tail-"+side+"-"+wing,20,5,(u,v)=>{
    const x=cx+wing*mix(.034,.073,u)+(v-.5)*mix(.046,.029,u),y=cy-mix(.024,.19,u);
    return [x,y,cz+.004+.013*Math.sin(Math.PI*u)];
   },bow,parent,true);
  }
 }
 // Small softly tinted freckles on the actual sculpt, not a face
 // photograph. Keep them understated and below the eyes.
 const face=parts.meshes.find(m=>m.name==="avatar-head"),pos=face?.getVerticesData(B.VertexBuffer.PositionKind),ind=face?.getIndices();
 if(pos&&ind){
  const freckles=material("natural-freckles","#a96a49",.018);freckles.alpha=.39;freckles.emissiveColor=B.Color3.FromHexString("#a57354").scale(.18);
  function depth(x,y){
   let z=-Infinity;
   for(let i=0;i<ind.length;i+=3){
    const a=3*ind[i],b=3*ind[i+1],c=3*ind[i+2];
    if(Math.max(pos[a+2],pos[b+2],pos[c+2])<0)continue;
    const u=pos[b]-pos[a],v=pos[c]-pos[a],r=pos[b+1]-pos[a+1],s=pos[c+1]-pos[a+1],det=u*s-v*r;
    if(Math.abs(det)<1e-9)continue;
    const l=((x-pos[a])*s-(y-pos[a+1])*v)/det,h=((y-pos[a+1])*u-(x-pos[a])*r)/det;
    if(l>=-.0001&&h>=-.0001&&l+h<=1.0001)z=Math.max(z,pos[a+2]*(1-l-h)+pos[b+2]*l+pos[c+2]*h);
   }
   return z;
  }
  const fv=[],fi=[];let seed=64319;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<52;i++){
   const x=(rand()-.5)*.43,y=i<6?.185+.055*rand():-.027+.084*(rand()-.5)-.021*Math.abs(x)/.215,r=.0014+.0019*rand(),z=depth(x,y);
   if(!Number.isFinite(z)||z<.08)continue;
   const k=fv.length/3;fv.push(x,y,z+.0022);
   for(let j=0;j<8;j++){const a=j*tau/8,xx=x+r*Math.cos(a),yy=y+r*Math.sin(a),zz=depth(xx,yy);fv.push(xx,yy,(Number.isFinite(zz)?zz:z)+.0023);fi.push(k,k+j+1,k+(j+1)%8+1);}
  }
  if(fv.length)mesh("soft-natural-face-freckles",fv,fi,freckles,parent);
 }
 parts.cartoonPhoebe=true;return parts;
}

// Specialist indoor uniforms keep their own park colours and use tailored
// cartoon accessories rather than the adult winter overcoat.
export function applyCartoonIndoorUniform(scene,parts,p){
 if(!p||p.fortune||p.id==="phoebe"||isAdultOutdoorCast(p)||!parts?.torsoRig)return null;
 const {B,material,grid,ball}=garmentTools(scene,parts,"cartoon-indoor-"+p.id),parent=parts.torsoRig;
 const gold=material("antique-gold","#d7ae66",.22),cream=material("cream-shirt","#f3e5c9",.03),burgundy=material("burgundy-tie","#763c50",.045),
 teal=material("seafoam-ribbon","#528e91",.05),navy=material("navy-pocket","#283b56",.035),pink=material("pastel-apron","#f3cfca",.035),red=material("festive-ribbon","#ad3941",.045),amber=material("golden-ribbon","#d2a756",.06);
 const pos=parts.torso.getVerticesData(B.VertexBuffer.PositionKind),ind=parts.torso.getIndices();
 function front(x,y,bias=.016){let z=0;
  for(let i=0;i<ind.length;i+=3){const a=3*ind[i],b=3*ind[i+1],c=3*ind[i+2];if(Math.max(pos[a+2],pos[b+2],pos[c+2])<=0)continue;
   const u=pos[b]-pos[a],v=pos[c]-pos[a],r=pos[b+1]-pos[a+1],s=pos[c+1]-pos[a+1],det=u*s-v*r;
   if(Math.abs(det)<1e-9)continue;const l=((x-pos[a])*s-(y-pos[a+1])*v)/det,h=((y-pos[a+1])*u-(x-pos[a])*r)/det;
   if(l>=-.0001&&h>=-.0001&&l+h<=1.0001)z=Math.max(z,pos[a+2]*(1-l-h)+pos[b+2]*l+pos[c+2]*h);}
  return (z>.01?z:.225*Math.sqrt(Math.max(.15,1-(x/.35)**2)))+bias;
 }
 // A small oval brass nameplate on every role-specific indoor uniform.
 ball("gold-name-badge",-.219,2.045,front(-.219,2.045,.030),.096,.061,.025,gold,parent);
 function neckTie(mat,name="tailored-neck-ribbon"){
  grid(name,24,16,(u,v)=>{const y=mix(2.045,2.272,u),x=(v-.5)*mix(.040,.136,u**.8);return[x,y,front(x,y,.042)]},mat,parent,true);
 }
 function apron(mat,pocket){
  grid("curved-apron",32,24,(u,v)=>{
   const y=mix(.93,2.08,u),w=u<.52?mix(.29,.335,u/.52):mix(.335,.118,(u-.52)/.48),x=(2*v-1)*w;
   // A true hanging lower hem, not a body-conforming sticker between thighs.
   const z=y<1.30?.301-.035*((x/w)**2):Math.max(.25,front(x,y,.035));
   return [x,y,z];
  },mat,parent,true);
  grid("apron-patch-pocket",15,18,(u,v)=>{const y=mix(1.05,1.30,u),x=(v-.5)*.25;return[x,y,.310-.025*(x/.135)**2]},pocket,parent,true);
  for(const side of [-1,1])grid("apron-neck-straps",16,6,(u,v)=>{const y=mix(2.05,2.27,u),x=side*mix(.112,.152,u)+(v-.5)*.035;return[x,y,front(x,y,.025)]},mat,parent,true);
 }
 if(p.lobby){neckTie(cream,"hotel-cream-cravat");for(const side of [-1,1]){
  grid("hotel-brass-epaulette",16,10,(u,v)=>{const x=side*mix(.23,.413,u),z=(v-.5)*.12,y=2.245-.08*u;return[x,y,z]},gold,parent,side<0);
 }}
 else if(p.caseys){apron(cream,navy);}
 else if(p.candy){apron(pink,teal);neckTie(teal,"confectioner-seafoam-ribbon");}
 else if(p.motors)neckTie(burgundy,"motors-burgundy-cravat");
 else if(p.imports)neckTie(burgundy,"imports-maroon-cravat");
 else if(p.storybook)neckTie(cream,"storybook-cream-cravat");
 else if(p.emporium)neckTie(burgundy,"emporium-burgundy-cravat");
 else if(p.boutique)neckTie(red,"castle-seasonal-cravat");
 else if(p.disneyCo||p.disneyco)neckTie(amber,"toy-shop-golden-cravat");
 parts.cartoonIndoor=true;return parts;
}
