// Hand-dressed riverbanks for the Skipper photo safari. Purely scenic: no
// collision, hit-testing, route, spawn, scoring or reward changes. Geometry
// batches by material AND lengthwise sector, so distant banks can be culled.
import {CHANNEL_HALF,SPAWNS} from './route.js?v=build0074';

export function dressRiverBanks(kit,placeAt,{coarse=false,rng=Math.random}={}){
 const B=globalThis.BABYLON, TAU=Math.PI*2;
 const col=h=>B.Color3.FromHexString(h), palette=(a)=>a.map(col);
 const land=SPAWNS.flat().filter(a=>Math.abs(a.lat)>CHANNEL_HALF);
 const themeAt=u=>u<.185?'tiki':u<.385?'temple':u<.585?'hippo':u<.785?'falls':'savanna';
 const clear=(u,lat,rad=1.1)=>land.every(a=>Math.hypot((u-a.u)*330,lat-a.lat)>rad+1.05);
 const jitter=(min,max)=>min+(max-min)*rng();
 const materials={};
 const mk=(n,hex,src)=>{let m=kit.material('riverbank-'+n,hex,.035,.035,{twoSided:true});m.diffuseTexture=src?.diffuseTexture||null;m.twoSidedLighting=true;return m;};
 // Avoid the original pale lime-on-lime palette: darker, richly layered
 // rainforest foliage and individual fresh yellow-green leaf tips.
 materials.leaf=mk('living foliage','#f4ffe6',kit.mat.leafMid);materials.leaf.emissiveColor.set(.036,.065,.016);
 materials.crown=mk('canopy','#f3fbe6',kit.mat.canopyMid);materials.crown.emissiveColor.set(.037,.063,.028);
 materials.bark=mk('trunks','#e6d4b9',kit.mat.bark);materials.bark.emissiveColor.set(.027,.024,.016);
 materials.stone=mk('stratified stone','#eee8d5',kit.mat.rock);materials.stone.emissiveColor.set(.033,.035,.029);
 materials.flower=mk('flower petals','#ffffff');materials.flower.emissiveColor.set(.065,.042,.052);
 materials.reed=mk('golden savanna blades','#fef5da');materials.reed.emissiveColor.set(.045,.038,.012);
 materials.dry=mk('dry kopje sandstone','#f7e5bd',kit.mat.rock);materials.dry.emissiveColor.set(.045,.035,.012);
 materials.sedge=mk('lagoon sedges','#cce6b0',kit.mat.leafMid);materials.sedge.emissiveColor.set(.035,.06,.025);
 materials.lily=mk('floating vegetation','#e2f0be',kit.mat.leafMid);materials.lily.emissiveColor.set(.022,.045,.018);
 const leafCols=palette(['#b8d5a4','#dff4b7','#c1e1a5','#fff5b6','#94c6b0','#e6ecb0']);
 const crownCols=palette(['#d7e9a6','#c8daa9','#b8d6a6','#9bbbad','#d3edbd','#c9dfc4']);
 const rockCols=palette(['#d1d7c8','#e3ded1','#acc0ba','#f4ebce']);
 const themes={tiki:{leaf:palette(['#e0f4ac','#fff2b1','#badc99','#ffe9a5','#afd6a8','#d0f2bb']),crown:palette(['#deed9b','#c7e5a3','#a8d6ab','#93bba9','#d9e5a2','#cce8c4'])},temple:{leaf:palette(['#9abeb0','#bce2bf','#8faf9b','#dec8a9','#86baa9','#c0dcbc']),crown:palette(['#b0ccb4','#a0c7b1','#82b3aa','#93b7b5','#b4cead','#c3d8c4'])},hippo:{leaf:leafCols,crown:crownCols},falls:{leaf:palette(['#a2d2bf','#d6e9b0','#9fc7bc','#bce5ae','#88b9b3','#c4ded0']),crown:palette(['#bddbd0','#a9c7c7','#91bab7','#83a4b5','#b3d1ca','#c6dfcc'])},savanna:{leaf:palette(['#d7b773','#efcd86','#c6ad70','#f4dca1','#d4c797','#b4aa71']),crown:palette(['#d1c999','#c8d297','#b6c898','#a6b88a','#cfd49b','#c9d3a8'])}};
 const barkCols=palette(['#d7d1bc','#beb6a6','#eadbc8','#c5b69a']);
 // Ground-contact canopy shade: small sector-batched transparent quads
 // conform to the curved river bank rather than floating above the water.
 const S=B.Effect.ShadersStore;
 S.vkSkipperShadeVertexShader="precision highp float;attribute vec3 position;attribute vec2 uv;attribute vec4 color;uniform mat4 worldViewProjection;varying vec2 vUV;varying float strength;void main(){vUV=uv;strength=color.r;gl_Position=worldViewProjection*vec4(position,1.);}";
 S.vkSkipperShadeFragmentShader="precision highp float;varying vec2 vUV;varying float strength;void main(){vec2 p=vUV*2.-1.;float d=1.-smoothstep(.15,1.,length(p));float leafy=.6+.4*pow(.5+.5*sin(p.x*14.+p.y*11.)*sin(p.y*19.-p.x*7.),2.);gl_FragColor=vec4(.035,.075,.035,d*leafy*strength);}";
 const sm=kit.own(new B.ShaderMaterial("skipper-canopy-dapple",kit.root.getScene(),{vertex:"vkSkipperShade",fragment:"vkSkipperShade"},{attributes:["position","uv","color"],uniforms:["worldViewProjection"],needAlphaBlending:true}));
 sm.disableDepthWrite=true;sm.backFaceCulling=false;materials.shade=sm;
 const buckets=new Map();
 const rgb=(b,c,f)=>b.colors.push(c.r*f,c.g*f,c.b*f,1);
 function bucket(u,key){const section=Math.floor(u/.065),id=section+'-'+key;if(!buckets.has(id))buckets.set(id,{p:[],i:[],uv:[],colors:[],key,section});return buckets.get(id);}
 function shade(u,lat,w,length,a=.6){
  const b=bucket(u,"shade"),base=b.p.length/3,n=3;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const q=placeAt(u+(j/n*2-1)*length/330,lat+(i/n*2-1)*w);
   b.p.push(q.x,q.y+.078,q.z);b.uv.push(i/n,j/n);b.colors.push(a,1,1,1);
   if(j&&i){let k=base+j*(n+1)+i;b.i.push(k-n-2,k-1,k-n-1,k-n-1,k-1,k);}
  }
 }
 function leaf(u,o,a,len,w,rise,drop,c,key='leaf',steps=coarse?5:8,twist=.0){
  const b=bucket(u,key),base=b.p.length/3,dx=Math.cos(a),dz=Math.sin(a);
  for(let j=0;j<=steps;j++){
   const t=j/steps,s=Math.pow(Math.sin(t*Math.PI),.72),px=o.x+dx*len*t,pz=o.z+dz*len*t,py=o.y+rise*Math.sin(t*Math.PI*.87)-drop*t*t;
   for(const k of [-1,0,1]){
    // Broad concave folded blades with dark midrib-side variation, vertices
    // roll out of plane; avoid resorting to flat grass sprites.
    const taper=s*(1-.17*(j%2)*Math.abs(k));
    b.p.push(px-dz*w*k*taper,py+(.08*(1-Math.abs(k))+twist*k)*len*s,pz+dx*w*k*taper);
    b.uv.push((k+1)/2,t);rgb(b,c,.82+.26*s+.11*(k===0));
   }
   if(j){const n=base+j*3;for(let k=0;k<2;k++)b.i.push(n-3+k,n+k,n-2+k,n-2+k,n+k,n+1+k);}
  }
 }
 const point=(x,y,z)=>({x,y,z});
 function trunk(u,a,b,r0,r1,c,key='bark',sides=coarse?6:9){
  const m=bucket(u,key),base=m.p.length/3,U=new B.Vector3(b.x-a.x,b.y-a.y,b.z-a.z).normalize(),H=B.Vector3.Cross(U,Math.abs(U.y)>.92?new B.Vector3(1,0,0):new B.Vector3(0,1,0)).normalize(),J=B.Vector3.Cross(U,H).normalize();
  for(let i=0;i<2;i++)for(let s=0;s<=sides;s++){let theta=s/sides*TAU,P=i?b:a,r=i?r1:r0,k=1+.13*Math.cos(3*theta);m.p.push(P.x+r*k*(H.x*Math.cos(theta)+J.x*Math.sin(theta)),P.y+r*k*(H.y*Math.cos(theta)+J.y*Math.sin(theta)),P.z+r*k*(H.z*Math.cos(theta)+J.z*Math.sin(theta)));m.uv.push(s/sides,(i?Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z):0)*.35);rgb(m,c,.83+.19*Math.sin(2*theta)+.13*i);if(i&&s){let k=base+sides+1+s;m.i.push(k-sides-2,k-1,k-sides-1,k-sides-1,k-1,k);}}
 }
 function mound(u,q,w,h,d,c,key='stone',phase=0,terrace=false){
  const b=bucket(u,key),base=b.p.length/3,rows=coarse?5:7,cols=coarse?9:12;
  const yaw=phase*2.17,cos=Math.cos(yaw),sin=Math.sin(yaw);
  for(let j=0;j<=rows;j++){const t=j/rows,ang=t*Math.PI-Math.PI/2;for(let k=0;k<=cols;k++){
    const a=k/cols*TAU,rx=Math.cos(a)*Math.cos(ang),rz=Math.sin(a)*Math.cos(ang),ry=Math.sin(ang),f=key==='crown'?1+.24*Math.sin(4*a+phase)*Math.cos(3*ang)+.15*Math.sin(7*a+2.8*t+phase)+.12*Math.sin(6*ang+2*a)+.09*Math.cos(11*a+phase*2):1+.16*Math.sin(7*a+phase)*Math.cos(5*ang)+.07*Math.sin(11*a+3*t);
    const x=rx*w*f,z=rz*d*f,y=ry*h*(terrace?1+.11*Math.sin(ry*16):1)+ (key==='crown'?.16*h*Math.sin(a*3+phase)*Math.cos(ang):0);
    b.p.push(q.x+x*cos-z*sin,q.y+y,q.z+x*sin+z*cos);b.uv.push(k/cols*1.6,t*1.7);
    const green=(key==='stone'||key==='dry')?Math.max(0,(ry-.28)*.27+.12*Math.sin(5*a+phase)):0;
    const tone=(key==='stone'||key==='dry')?(.78+.27*t+.12*Math.sin(17*t+phase)+.12*Math.sin(a*2)): (.79+.40*t+.14*Math.sin(a+phase)+.065*Math.sin(4*a+phase));
    b.colors.push(c.r*tone*(1-green*.30),c.g*tone*(1+green*.16),c.b*tone*(1-green*.42),1);
    if(j&&k){let n=base+j*(cols+1)+k;b.i.push(n-cols-2,n-cols-1,n-1,n-1,n-cols-1,n);}
   }}
 }
 function tuft(u,q,size,type='broad',seed=0){
  const angle=jitter(0,TAU),n=type==='fern'?(coarse?4:6):(coarse?5:7);
  for(let i=0;i<n;i++){
   const a=angle+i*TAU/n+jitter(-.18,.18), l=size*jitter(.7,1.2), c=themes[themeAt(u)].leaf[((i+seed)%leafCols.length+leafCols.length)%leafCols.length];
   if(type==='grass')leaf(u,q,a,l*.68,l*.042,l*.72,l*.16,c,themeAt(u)==='savanna'?'reed':'sedge',4);
   else if(type==='papyrus'){const h=size*jitter(.75,1.5),top=point(q.x+Math.cos(a)*l*.18,q.y+h,q.z+Math.sin(a)*l*.18);trunk(u,q,top,.023,.012,c,'sedge',4);for(let j=0;j<5;j++)leaf(u,top,a+j*TAU/5,l*.31,l*.039,l*.11,l*.21,c,'sedge',3);}
   else if(type==='fern'){
    leaf(u,q,a,l,.04*l,.55*l,.32*l,c,'leaf',6);
    let pairs=coarse?2:3;for(let k=1;k<=pairs;k++){let t=k/(pairs+1),base=point(q.x+Math.cos(a)*l*t,q.y+.55*l*Math.sin(t*Math.PI*.87)-.32*l*t*t,q.z+Math.sin(a)*l*t);for(let s of [-1,1])leaf(u,base,a+s*1.08,l*.29*Math.sin(t*Math.PI),l*.052,.09*l,.12*l,c,'leaf',3);}
   }else leaf(u,q,a,l,l*(type==='banana'?.26:.30),size*jitter(.53,1.07),.12*l,c,'leaf',coarse?6:9,jitter(-.055,.055));
  }
 }
 function palm(u,p,size=1){
  const a=jitter(0,TAU),h=size*jitter(5.0,7.0),lean=size*jitter(.2,1.4),c=barkCols[1];
  let prev=p;const steps=coarse?5:8;
  for(let i=1;i<=steps;i++){let t=i/steps,pt=point(p.x+Math.cos(a)*lean*t*t,p.y+h*t,p.z+Math.sin(a)*lean*t*t);trunk(u,prev,pt,size*(.24-.13*(i-1)/steps),size*(.24-.13*t),c);prev=pt;}
  const n=coarse?5:7;
  for(let i=0;i<n;i++){
   let f=i*TAU/n+jitter(-.12,.12),ln=size*jitter(2,3.3),rr=size*jitter(.50,1.05),drop=size*jitter(.7,1.5),lc=themes[themeAt(u)].leaf[i%leafCols.length];
   leaf(u,prev,f,ln,.026*ln,rr,drop,lc,'leaf',9);
   let count=coarse?5:7;
   for(let j=1;j<=count;j++){let t=j/(count+1),q=point(prev.x+Math.cos(f)*ln*t,prev.y+rr*Math.sin(t*Math.PI*.87)-drop*t*t,prev.z+Math.sin(f)*ln*t),l=ln*.27*Math.sin(t*Math.PI);for(let s of [-1,1])leaf(u,q,f+s*(1.1-.32*t),l,l*.12,l*.1,l*.34,lc,'leaf',3);}
  }
 }
 function tree(u,p,size=1,far=false){
  const h=size*jitter(5.9,8.4),ang=jitter(0,TAU),top=point(p.x+Math.cos(ang)*size*.38,p.y+h,p.z+Math.sin(ang)*size*.38),mid=point(p.x,p.y+h*.48,p.z);
  const bc=barkCols[Math.floor(rng()*barkCols.length)];
  trunk(u,p,mid,size*.52,size*.35,bc);trunk(u,mid,top,size*.35,size*.14,bc);
  for(let i=0;i<4&&!far;i++){const a=ang+i*TAU/4;trunk(u,point(p.x+Math.cos(a)*size*1.35,p.y+.025,p.z+Math.sin(a)*size*1.35),point(p.x,p.y+size*.91,p.z),size*.055,size*.29,bc);}
  const n=far?3:5;
  for(let j=0;j<n;j++){
   let a=ang+j*TAU/n,rad=size*jitter(1.25,2.1),q=point(top.x+Math.cos(a)*rad,top.y+size*jitter(-.7,.35),top.z+Math.sin(a)*rad);
   trunk(u,mid,q,size*.16,size*.04,bc);
   const s=size*jitter(1.15,1.92);mound(u,q,s,s*(.82+.14*Math.sin(a*2.1)),s*(.82+.13*Math.cos(a*3.3)),themes[themeAt(u)].crown[j%crownCols.length],'crown',rng()*4);
   if(!far){mound(u,point(q.x+rad*.24*Math.cos(a),q.y+s*.64,q.z+rad*.24*Math.sin(a)),s*.72,s*.63,s*.62,themes[themeAt(u)].crown[(j+1)%crownCols.length],'crown',rng()*5);for(let k=0;k<4;k++)leaf(u,point(q.x,q.y+s*.35,q.z),a+k*TAU/4,s*1.06,s*.20,s*.24,s*.19,themes[themeAt(u)].leaf[k],'leaf',5);}
  }
 }
 // The open savanna has broad umbrella acacias rather than tropical trees.
 function acacia(u,p,size=1,baobab=false){
  const a=jitter(0,TAU),h=size*(baobab?5.3:3.6),base=point(p.x,p.y,p.z),mid=point(p.x+.3*size*Math.cos(a),p.y+h*.58,p.z+.3*size*Math.sin(a)),top=point(p.x+.46*size*Math.cos(a),p.y+h,p.z+.46*size*Math.sin(a)),c=barkCols[0],cols=themes.savanna.crown;
  trunk(u,base,mid,size*(baobab?.86:.37),size*(baobab?.74:.20),c);trunk(u,mid,top,size*(baobab?.74:.20),size*(baobab?.40:.095),c);
  for(let k=0;k<(baobab?6:5);k++){const d=a+k*TAU/(baobab?6:5),r=size*jitter(1.15,2.4),q=point(top.x+Math.cos(d)*r,top.y+size*jitter(-.15,.75),top.z+Math.sin(d)*r);trunk(u,mid,q,size*(baobab?.20:.12),.033*size,c);const w=size*jitter(1.12,1.8);mound(u,q,w,size*(baobab?.73:.41),w*.86,cols[k%cols.length],'crown',k*1.5+a);if(!baobab)mound(u,point(q.x+Math.cos(d)*.5*size,q.y+.3*size,q.z+Math.sin(d)*.5*size),w*.82,size*.34,w*.74,cols[(k+2)%cols.length],'crown',k+2);}
 }
 function bamboo(u,p,size=1){const cols=themes[themeAt(u)].leaf,a0=jitter(0,TAU);for(let i=0;i<(coarse?5:8);i++){let a=a0+i*TAU/7,h=size*jitter(2.1,4.0),r=size*jitter(.18,.45),base=point(p.x+Math.cos(a)*r,p.y,p.z+Math.sin(a)*r),top=point(base.x+Math.cos(a)*.45*size,base.y+h,base.z+Math.sin(a)*.45*size);let prev=base;for(let j=1;j<=4;j++){let q=point(base.x+(top.x-base.x)*j/4,base.y+h*j/4,base.z+(top.z-base.z)*j/4);trunk(u,prev,q,.048*size,.035*size,cols[i%6],'sedge',5);if(j>1)for(let k=0;k<3;k++)leaf(u,q,a+k*TAU/3,.53*size,.068*size,.18*size,.18*size,cols[(i+k)%6],'leaf',4);prev=q;}}}
 function waterLeaf(u,q,r,bloom){
  let b=bucket(u,'lily'),base=b.p.length/3,C=leafCols[2],a=jitter(0,TAU);b.p.push(q.x,.018,q.z);b.uv.push(.5,.5);rgb(b,C,.9);
  for(let i=0;i<=14;i++){let th=a+i/14*(TAU-.53);b.p.push(q.x+r*Math.cos(th),.022+.008*Math.sin(th*4),q.z+r*Math.sin(th));b.uv.push(.5+.49*Math.cos(th),.5+.49*Math.sin(th));rgb(b,C,.80+.21*Math.sin(th*2));if(i)b.i.push(base,base+i+1,base+i);}
  if(bloom)for(let i=0;i<7;i++)leaf(u,point(q.x,.04,q.z),a+i*TAU/7,r*.65,r*.16,r*.27,r*.03,col(i%2?'#ffc995':'#e894b1'),'flower',4);
 }
 function blooms(u,q,s,n=3){for(let j=0;j<n;j++){
  const a=jitter(0,TAU),r=jitter(0,s*.6),p=point(q.x+Math.cos(a)*r,q.y,q.z+Math.sin(a)*r),top=point(p.x,p.y+s*jitter(.65,1.15),p.z);
  trunk(u,p,top,.012,.007,leafCols[2],'leaf',4);let tone=col(themeAt(u)==='tiki'?(j%3===0?'#ed98bb':j%3===1?'#fbd84f':'#f36c33'):themeAt(u)==='temple'?(j%2?'#e8d1ab':'#cc8e86'):themeAt(u)==='falls'?(j%2?'#ecf2df':'#c995d4'):(j%2?'#ffecd3':'#e77cae'));for(let i=0;i<5;i++)leaf(u,top,a+i*TAU/5,s*.30,s*.115,s*.18,s*.04,tone,'flower',4);
 }}
 // Silhouette: vertical ancient rainforest trees, staggered against more
 // distant misty crowns, rather than a uniform flat wall of low bushes.
 for(let u=-.05;u<=1.10;u+=coarse?.024:.019){
  const biome=themeAt(u),savanna=biome==='savanna',temple=biome==='temple';
  for(let side of [-1,1]){
   const shore=CHANNEL_HALF+7.3+jitter(0,3.1),p=placeAt(u,side*shore);
   shade(u,side*shore,4.2,4.7,.62);
   if(savanna){if(rng()>.24)acacia(u,p,jitter(.84,1.34),rng()>.88);continue;}
   if(biome==='tiki'&&rng()<.84)palm(u,p,jitter(.90,1.48));else if(biome==='hippo'&&rng()<.47)palm(u,p,jitter(.80,1.35));else tree(u,p,jitter(biome==='falls'?1.22:.97,biome==='falls'?1.68:1.48));
   const p2=placeAt(u+jitter(-.005,.005),side*(shore+7+jitter(0,6)));
   shade(u,side*(shore+8),5.2,5.2,.47);
   if(!temple||rng()>.27)tree(u,p2,jitter(1.2,1.85),true);
   const p3=placeAt(u,side*(shore+20+jitter(0,7)));
   mound(u,point(p3.x,p3.y+4.9,p3.z),jitter(5,7),jitter(4,5.7),jitter(4,7),themes[biome].crown[3],'crown',rng()*6);
  }
 }
 // Varied shore height and clustered plants separated by visible sandy
 // animal pads. Real multi-layer silhouettes stay out of navigation width.
 for(let u=-.04;u<1.08;u+=coarse?.013:.010){
  const t=Math.round(u/.009),biome=themeAt(u),savanna=biome==='savanna',temple=biome==='temple',hippo=biome==='hippo';
  for(let side of [-1,1]){
   const lat=side*(CHANNEL_HALF+jitter(.75,1.25)),p=placeAt(u,lat);
   if(clear(u,lat,1.0)){
    shade(u,lat,.78,1.2,.43);
    tuft(u,p,jitter(.62,1.08),savanna?'grass':hippo&&t%3===0?'papyrus':temple?'fern':(t%4===0?'fern':'broad'),t);
    if(t%(biome==='tiki'?2:4)===0&&!savanna){const q=placeAt(u+.002,side*(CHANNEL_HALF+1.75));if(clear(u+.002,side*(CHANNEL_HALF+1.75),1.3))blooms(u,q,biome==='tiki'?.65:.46,biome==='tiki'?4:3);}
   }
   const lat2=side*(CHANNEL_HALF+jitter(2.15,3.7)),p2=placeAt(u+jitter(-.002,.002),lat2);
   if(clear(u,lat2,1.4)){
    tuft(u,p2,jitter(1.22,1.88),savanna?'grass':temple?'fern':hippo&&t%4===0?'papyrus':t%3===0?'fern':'banana',t+1);
    if(!savanna&&t%3===0){const q=placeAt(u+.004,lat2);tuft(u,q,jitter(.8,1.38),'broad',t+2);}
   }
   const lat3=side*(CHANNEL_HALF+jitter(4.8,6.6)),p3=placeAt(u,lat3);
   if(t%2===0&&clear(u,lat3,1.4))tuft(u,p3,jitter(1,1.7),savanna?'grass':'fern',t+3);
   // Rooted, worn shoreline stepping stones and occasional reed clumps.
   if(t%2===0&&clear(u,lat,1.3)){
    const q=placeAt(u+.003,side*(CHANNEL_HALF+.62));mound(u,point(q.x,q.y+.07,q.z),jitter(.38,.77),jitter(.24,.46),jitter(.39,.93),rockCols[((t%4)+4)%4],'stone',rng()*8,true);
   }
   if(!savanna&&!temple&&t%(hippo?1:3)===0){let q=placeAt(u,side*(CHANNEL_HALF-.42));waterLeaf(u,q,hippo?jitter(.37,.55):jitter(.20,.32),t%4===0);}
   if(!savanna&&!temple&&clear(u,side*(CHANNEL_HALF+3),1.75)&&t%6===0){
    const p=placeAt(u,side*(CHANNEL_HALF+2.3)),q=placeAt(u+.016,side*(CHANNEL_HALF+3.7));trunk(u,point(p.x,p.y+.27,p.z),point(q.x,q.y+.30,q.z),.31,.23,barkCols[0]);
    for(let j=0;j<3;j++){let a=j*2;leaf(u,point(p.x+Math.cos(a)*.15,p.y+.5,p.z+Math.sin(a)*.15),a,.62,.14,.3,.2,leafCols[1],'leaf',6);}
   }
  }
 }
 // The water-level camera needs a continuous lush silhouette, not gaps
 // between isolated plants. Fill only the close shoreline with low-cost
 // overlapping tropical leaves, leaving intentionally open animal pads.
 for(let u=-.035;u<1.07;u+=coarse?.0078:.0055){
  const biome=themeAt(u),savanna=biome==='savanna',temple=biome==='temple',t=Math.round(u/.007);
  for(let side of [-1,1]){
   for(let row=0;row<2;row++){
    const lat=side*(CHANNEL_HALF+(.82+row*1.63)+jitter(0,.48));
    if(!clear(u,lat,1.15))continue;
    const q=placeAt(u,lat);
    const s0=savanna?1.02:temple?.96:biome==='tiki'?1.72:biome==='falls'?1.25:1.50;
    const size=s0*jitter(.78,1.2)*(row===1?1.17:1);
    // Broad folded leaves are 5 segments here; ferns remain in the hero
    // plant groups. The visible leaves overlap and have warm tip variation.
    for(let k=0;k<(savanna?5:6);k++){
     const a=k*TAU/6+t*.95+row*.7, l=size*jitter(.75,1.25);
     leaf(u,q,a,l,savanna?l*.055:l*.27,l*.67,l*.18,themes[biome].leaf[(k+row+t%6+6)%6],savanna?'reed':'leaf',coarse?4:6,.035*Math.sin(k));
    }
    if(!savanna&&t%5===0&&row===1)blooms(u,q,.43,2);
   }
  }
 }
 // Distinct rocky scenery around HIPPO POOL. A low wet layered bank and
 // tall overgrown escarpment behind the animals makes it read as a scene,
 // with smooth viewing clearance for the existing right-bank hippo and elephant.
 for(let side of [-1,1]){
  for(let j=0;j<6;j++){
   const u=.365+j*.036,lat=side*(CHANNEL_HALF+8.3+jitter(0,2));
   const p=placeAt(u,lat),h=jitter(2.2,4.3);
   for(let k=0;k<3;k++){
    let q=point(p.x+Math.sin(k*1.7)*.85,p.y+h*(.23+k*.30),p.z+k*.5);
    mound(u,q,jitter(2.2,3.7),h*.43,jitter(2.3,4.0),rockCols[(j+k)%4],'stone',rng()*7,true);
   }
   const q=point(p.x,p.y+h*.97,p.z);mound(u,q,jitter(2.3,3.4),1.28+.20*Math.sin(j*2.2),jitter(2,3.2),crownCols[2],'crown',rng()*5);tuft(u,q,jitter(1.3,1.8),'banana',j);
  }
  for(let j=0;j<5;j++){
   const u=.382+j*.031,lat=side*(CHANNEL_HALF+2.7);if(!clear(u,lat,2.25))continue;
   const q=placeAt(u,lat),h=jitter(.8,1.55);mound(u,point(q.x,q.y+h*.38,q.z),jitter(1.2,1.8),h,jitter(1,1.7),rockCols[(j+2)%4],'stone',rng()*6,true);
   const p=placeAt(u+.005,side*(CHANNEL_HALF+1.8));if(clear(u+.005,side*(CHANNEL_HALF+1.8),1.1))tuft(u,p,1.18,'fern',j);
  }
 }
 // Deliberate Hippo Pool tableau: rocky grotto behind the left waterline,
 // flanked by rainforest plants and dangling vines. Keep the untouched animal
 // pads visible and all foreground objects beyond the navigation boundary.
 for(const side of [-1,1]){
  const u0=side===1?.437:.478;
  for(let j=0;j<4;j++){
   const u=u0+(j-1.5)*.009,lat=side*(CHANNEL_HALF+5.5+j*.78),q=placeAt(u,lat),h=3.2+Math.sin(j*1.1)*1.85;
   for(let layer=0;layer<3;layer++){
    const y=q.y+h*(.24+layer*.29);
    const p=point(q.x+.27*Math.sin(j+layer*2),y,q.z+.38*layer);
    mound(u,p,1.6+.48*Math.sin(j*2+layer),h*.34,1.85+.42*Math.cos(layer+j),rockCols[(j+layer)%4],"stone",j*2+layer*.3,true);
   }
   const c=point(q.x,q.y+h*.94,q.z);
   tuft(u,c,1.55,"banana",j);mound(u,point(c.x,c.y-.16,c.z),1.95,.8,1.85,crownCols[j%4],"crown",j*2);
   for(let v=0;v<3;v++){
    const a=v*2.09+j*.4;let prev=point(c.x+Math.cos(a)*1.16,c.y+.36,c.z+Math.sin(a)*1.16);
    for(let k=0;k<7;k++){
     const next=point(prev.x+Math.sin(k*1.1+j)*.14,prev.y-.38,prev.z+Math.cos(k*.9+j)*.12);
     trunk(u,prev,next,.028,.021,leafCols[3],"leaf",4);
     leaf(u,next,a+k*1.26,.33,.087,.07,.18,leafCols[(j+k)%leafCols.length],"leaf",4);prev=next;
    }
   }
  }
  for(let j=0;j<9;j++){
   const u=u0-.038+j*.009,lat=side*(CHANNEL_HALF+1.75+(j%3)*.82);
   if(!clear(u,lat,1.4))continue;
   const p=placeAt(u,lat);tuft(u,p,1.42+(j%3)*.20,j%2?"banana":"fern",j);
   if(j%3===0)blooms(u,placeAt(u,side*(CHANNEL_HALF+1.35)),.64,5);
  }
 }
 // Theme silhouettes: keep all added masonry and rock masses well inland
 // behind the animal pads. Nothing enters the navigable strip or camera path.
 for(const side of [-1,1]){
  // Tiki: clustered banana palms and fresh bamboo beyond the shoreline.
  for(let j=0;j<4;j++){const u=.025+j*.038,lat=side*(CHANNEL_HALF+5.6),q=placeAt(u,lat);if(clear(u,lat,2.2))bamboo(u,q,jitter(.8,1.2));}
  // Temple: weathered basalt ravine, broken jungle rock terraces behind ruin.
  for(let j=0;j<5;j++){const u=.205+j*.033,lat=side*(CHANNEL_HALF+10.2+j%2*1.8),q=placeAt(u,lat),h=4.2+1.4*Math.sin(j*1.8);mound(u,point(q.x,q.y+h*.4,q.z),2.4+j%2*.7,h*.65,3.1,rockCols[(j+2)%4],'stone',j*.71,true);mound(u,point(q.x+.4,q.y+h*.94,q.z),2.1,.95,2.3,themes.temple.crown[j%5],'crown',j*.9);}
  // Waterfall: massive vertically layered escarpments, high wet rock and
  // stepped moss shelves flank the existing central animated falls.
  for(let j=0;j<5;j++){const u=.604+j*.031,lat=side*(CHANNEL_HALF+7.2+j%2*1.45),q=placeAt(u,lat),h=5.0+2.2*Math.sin(j*1.35+.6);for(let k=0;k<2;k++){const p=point(q.x+.5*Math.sin(j+k),q.y+h*(.31+k*.50),q.z+.35*k);mound(u,p,2.5+j%2*.5,h*(k===0?.52:.34),3.45,rockCols[(j+k+1)%4],'stone',j*.91+k,true);}const top=point(q.x,q.y+h*.98,q.z);mound(u,top,2.2,1.0,2.6,themes.falls.crown[j%5],'crown',j*.7);if(j%2===0)tuft(u,top,1.3,'fern',j);}
  // Savanna: sunbaked kopje outcrops and low golden grass, with the animals
  // framed against an open sandy clearing and acacia silhouettes beyond.
  for(let j=0;j<4;j++){const u=.805+j*.052,lat=side*(CHANNEL_HALF+9+j%2*2.4),q=placeAt(u,lat),h=.9+j%3*.55;for(let k=0;k<3;k++){const p=point(q.x+(k-1)*.8,q.y+h*.42+k*.32,q.z+(k-1)*.45);mound(u,p,1.7+k*.3,h*.68,1.5+k*.21,col(k%2?'#f1daaa':'#dcc3a2'),'dry',j*1.3+k,true);}}
 }
 // Material and section batching retains actual geometry and avoids the
 // previous thousands of individual transient primitives. Culling stays local.
 for(const [name,b] of buckets){if(!b.i.length)continue;const m=kit.custom('riverbank '+name,b.p,b.i,materials[b.key],kit.root,b.uv,b.colors);m.metadata={noBatch:true,noShadow:true};m.receiveShadows=true;m.isPickable=false;}
 return {sections:buckets.size,vertices:[...buckets.values()].reduce((s,b)=>s+b.p.length/3,0),triangles:[...buckets.values()].reduce((s,b)=>s+b.i.length/3,0)};
}
