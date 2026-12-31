// Original Paris-inspired night scenes for the private V4 Fireworks show.
// Separate actual world-space stage roots; only one is enabled at a time.
// Materials and the shared pigment batching helper are owned by show-scene-v4.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mix=(a,b,t)=>a+(b-a)*t;
export const LAND_SKIES=Object.freeze({
  1:Object.freeze(['#030912','#071c32','#103447','#285260','#394a63']),
  2:Object.freeze(['#130918','#2c1432','#5a2540','#a04437','#df7a3d']),
  3:Object.freeze(['#020619','#0a1134','#151e57','#292c62','#53394d'])
});
export const LAND_PALETTES=Object.freeze({
  1:{moon:[.39,.68,.77],ground:[.10,.26,.27],fog:[.045,.12,.17],key:[.31,.64,.83],fill:[.86,.61,.29]},
  2:{moon:[.96,.54,.36],ground:[.31,.17,.24],fog:[.24,.10,.16],key:[1.0,.57,.25],fill:[.52,.38,.77]},
  3:{moon:[.48,.54,.91],ground:[.22,.15,.24],fog:[.09,.105,.24],key:[1.0,.54,.22],fill:[.56,.60,.98]}
});
function seeded(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
function rawMesh(B,scene,root,name,material,positions,indices,uvs,colors=null){
 const mesh=new B.Mesh(name,scene),data=new B.VertexData(),normals=[];
 B.VertexData.ComputeNormals(positions,indices,normals);
 data.positions=positions;data.indices=indices;data.normals=normals;data.uvs=uvs;
 if(colors)data.colors=colors;data.applyToMesh(mesh);
 mesh.parent=root;mesh.material=material;mesh.isPickable=false;mesh.freezeWorldMatrix();return mesh;
}
export function createV4LandScenery(B,scene,{compact=false,group,materials}){
 const V=B.Vector3,rand=seeded(481193),landRoots={},lampPoints={},fallBounds={},animated={},lighting={},materialsOwned=[];
 const color=hex=>B.Color3.FromHexString(hex);
 function mat(key,hex,opts={}){
   const m=new B.StandardMaterial('fw-v4-'+key,scene);materials[key]=m;materialsOwned.push(m);
   m.diffuseColor=color(hex);m.specularColor=new B.Color3(.07,.07,.08);m.specularPower=32;
   if(opts.emissive)m.emissiveColor=color(opts.emissive);
   if(opts.alpha!==undefined)m.alpha=opts.alpha;
   if(opts.unlit){m.disableLighting=true;m.emissiveColor=color(hex);}
   if(opts.twoSided)m.backFaceCulling=false;
   return m;
 }
 const defs={
  jSoil:'#223536',jBank:'#34494b',jRock:'#dae3da',jCliff:'#354e55',jDark:'#182c26',jTrunk:'#554535',jCanopy:'#1d4736',jCanopyDeep:'#132f2d',jCanopyLight:'#3f6e49',jFrond:'#315d48',jFrondLight:'#589361',jStone:'#858b75',jStoneDark:'#4e6156',jStoneLight:'#a1aa90',jRoof:'#655342',jTrim:'#bb9764',
  dDark:'#2c2832',dBase:'#49414a',dStone:'#756458',dCopper:'#79614a',dCopperDeep:'#493a35',dCopperLight:'#b07e45',dTeal:'#3b625e',dTealDeep:'#264a50',dTealLight:'#58837e',dGold:'#b28b44',dIron:'#4f4857',dBrass:'#9c754c',dWood:'#4b4039',dLampStand:'#45434c',
  fSoil:'#4a3534',fCliff:'#e6d3bc',fShore:'#76503c',fRock:'#98613e',fBark:'#605041',fPine:'#263735',fPineLight:'#385247',fWood:'#68503c',fWoodLight:'#9b7951',fWoodDark:'#423c35',fWall:'#82694c',fWallLight:'#9c7752',fRoof:'#4f4e4d',fRust:'#925e45',fTrail:'#8b624a'
 };
 for(const [k,hex] of Object.entries(defs))mat(k,hex);
 const lamp=mat('landLamp','#ffe2a0',{unlit:true}),jWater=mat('jWater','#285c76',{emissive:'#0d2638',twoSided:true}),jFalls=mat('jFalls','#89c6df',{emissive:'#2b5d80',twoSided:true}),jFoam=mat('jFoam','#8dc4ca',{emissive:'#24484d',alpha:.54,twoSided:true});
 const dGlass=mat('dGlass','#ffd09a',{unlit:true}), dGoldLight=mat('dGoldLight','#e7ae64',{unlit:true}),dGlassBlue=mat('dGlassBlue','#96d3e7',{unlit:true});
 const fRiver=mat('fRiver','#233e63',{emissive:'#101b38',twoSided:true}), fWaterGlint=mat('fWaterGlint','#6e809e',{emissive:'#283146',alpha:.63,twoSided:true});
 for(const key of ['dGold','dBrass','dCopperLight','dCopper']){materials[key].specularColor.set(.37,.26,.13);materials[key].specularPower=55;}
 // Hand-painted, low-memory grain and stratification. A few 128x128 maps
 // instead of high-resolution photo imagery keep mobile texture usage low.
 function texture(name,w,h,paint,mips=true){const tx=new B.DynamicTexture('fw-v4-'+name,{width:w,height:h},scene,mips);paint(tx.getContext(),w,h);tx.update(false);return tx;}
 const sediment=texture('sandstone-strata',128,128,(c,w,h)=>{
   const r=seeded(80210);c.fillStyle='#c5b99f';c.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=2){const v=165+Math.round(r()*62);c.fillStyle='rgba('+v+','+Math.round(v*.92)+','+Math.round(v*.79)+',.48)';c.fillRect(0,y,w,1+r()*2);}
   for(let i=0;i<1100;i++){const x=r()*w,y=r()*h,a=.045+r()*.14;c.fillStyle='rgba(50,44,39,'+a+')';c.fillRect(x,y,1+r()*8,.5+r()*1.4);}
 });materials.fCliff.diffuseTexture=sediment;materials.fRock.diffuseTexture=sediment;
 const dampStone=texture('damp-cliff',128,128,(c,w,h)=>{const r=seeded(5584);c.fillStyle='#aab5b2';c.fillRect(0,0,w,h);for(let i=0;i<1250;i++){let v=85+Math.round(r()*105);c.fillStyle='rgba('+v+','+(v+4)+','+(v+6)+',.22)';c.fillRect(r()*w,r()*h,1+r()*7,1+r()*4);}for(let y=0;y<h;y+=16){c.fillStyle='#5b716a22';c.fillRect(0,y,w,1+r()*2);}});materials.jRock.diffuseTexture=dampStone;materials.jCliff.diffuseTexture=dampStone;
 const patina=texture('observatory-patina',128,128,(c,w,h)=>{const r=seeded(1257);c.fillStyle='#c9c5ba';c.fillRect(0,0,w,h);for(let i=0;i<1150;i++){let v=128+Math.round(r()*100);c.fillStyle='rgba('+v+','+(v+4)+','+v+',.26)';c.fillRect(r()*w,r()*h,2+r()*7,1+r()*4);}for(let y=0;y<h;y+=32){c.fillStyle='#5c686256';c.fillRect(0,y,w,1);}for(let x=0;x<w;x+=32){c.fillStyle='#52574f33';c.fillRect(x,0,1,h);}});for(const k of ['dTeal','dTealDeep','dTealLight','dCopper','dCopperLight','dCopperDeep'])materials[k].diffuseTexture=patina;
 const cascadeTex=texture('cascade',128,256,(c,w,h)=>{const r=seeded(1925),g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#214861');g.addColorStop(.10,'#588bad');g.addColorStop(.35,'#bae2ee');g.addColorStop(.60,'#89b8d5');g.addColorStop(.83,'#578cae');g.addColorStop(1,'#21485d');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<170;i++){const x=r()*w,y=r()*h,l=22+r()*96;c.fillStyle=i%4===0?'#effbffe0':'#b8dbff55';c.fillRect(x,y,.6+r()*2.8,l);if(y+l>h)c.fillRect(x,0,.5+r()*2.5,y+l-h);}for(let i=0;i<250;i++){c.fillStyle='#d7f5ff45';c.fillRect(r()*w,r()*h,1+r(),2+r()*6);}});cascadeTex.wrapV=B.Texture.WRAP_ADDRESSMODE;cascadeTex.wrapU=B.Texture.CLAMP_ADDRESSMODE;cascadeTex.vScale=1.55;jFalls.diffuseTexture=cascadeTex;jFalls.emissiveTexture=cascadeTex;
 function rippleTexture(name,base,glint){return texture(name,128,128,(c,w,h)=>{const r=seeded(22642);c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<180;i++){c.fillStyle=glint;c.globalAlpha=.09+r()*.27;const x=r()*w,y=r()*h,len=2+r()*27;c.fillRect(x,y,len,.7+r()*1.3);}c.globalAlpha=1;});}
 const jRipples=rippleTexture('jungle-ripple','#587786','#c4d8e1');jWater.diffuseTexture=jRipples;jRipples.uScale=5;jRipples.vScale=7;jRipples.wrapU=jRipples.wrapV=B.Texture.WRAP_ADDRESSMODE;
 const fRipples=rippleTexture('river-ripple','#61758a','#d8b995');fRiver.diffuseTexture=fRipples;fRipples.uScale=5;fRipples.vScale=8;fRipples.wrapU=fRipples.wrapV=B.Texture.WRAP_ADDRESSMODE;
 animated.cascade=cascadeTex;animated.jRipples=jRipples;animated.fRipples=fRipples;
 const foamTex=texture('foam-mist',128,64,(c,w,h)=>{const r=seeded(6965);c.clearRect(0,0,w,h);for(let i=0;i<27;i++){const x=r()*w,y=14+r()*33,rr=9+r()*24;const g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'#dffaff90');g.addColorStop(.45,'#b9e6f84b');g.addColorStop(1,'#91bcc800');c.fillStyle=g;c.fillRect(x-rr,y-rr,rr*2,rr*2);}});foamTex.hasAlpha=true;jFoam.diffuseTexture=foamTex;jFoam.useAlphaFromDiffuseTexture=true;jFoam.emissiveTexture=foamTex;
 // A hand-shaped sandstone/rainforest outcrop with independent irregular
 // rings, vertex color strata and a closed top. Never a single conical prop.
 function outcrop(root,name,x,z,r,h,sx,sz,seed,key,bands,base=0){
  const rr=seeded(seed),n=compact?10:15,profile=[[0,1.0],[.07,.96],[.17,.87],[.27,.82],[.30,.86],[.44,.77],[.48,.78],[.62,.67],[.74,.60],[.78,.56],[.89,.44],[.97,.28],[1,.09]],p=[],ix=[],uv=[],col=[];
  // Vary by side, not independently each ring, so strata flow along cliffs.
  const sides=Array.from({length:n},()=>.83+rr()*.28);
  const leanX=(rr()-.5)*r*.42,leanZ=(rr()-.5)*r*.3;
  for(let j=0;j<profile.length;j++){const [f,rad]=profile[j],band=bands[Math.min(bands.length-1,Math.floor(j*bands.length/profile.length))];for(let k=0;k<n;k++){
   const a=k*2*Math.PI/n,dr=r*rad*sides[k]*(.94+.1*Math.sin(k*2.3+j*.69+seed)),level=base+f*h+(j===0?-.1:(rr()-.5)*h*.032);
   const shade=.73+.25*(.5+.5*Math.cos(a-2.0))+.08*rr();
   p.push(x+Math.cos(a)*dr*sx+f*leanX,level,z+Math.sin(a)*dr*sz+f*leanZ);uv.push(k/n*2,f*2.4);col.push(clamp(band[0]*shade,0,1),clamp(band[1]*shade,0,1),clamp(band[2]*shade,0,1),1);
  }}
  for(let j=0;j<profile.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
  const top=p.length/3;p.push(x+leanX,base+h,z+leanZ);uv.push(.5,1);col.push(...bands.at(-1),1);for(let k=0;k<n;k++)ix.push(top,(profile.length-1)*n+(k+1)%n,(profile.length-1)*n+k);
  return rawMesh(B,scene,root,name,materials[key],p,ix,uv,col);
 }
 function waterRibbon(root,name,points,key,y=0.02){
  const p=[],ix=[],uv=[];for(let i=0;i<points.length;i++){const [cx,z,half]=points[i];p.push(cx-half,y,z,cx+half,y,z);uv.push(0,i/(points.length-1),1,i/(points.length-1));if(i){const a=i*2;ix.push(a-2,a,a-1,a-1,a,a+1);}}
  return rawMesh(B,scene,root,name,materials[key],p,ix,uv);
 }
 function waterfall(root,name,startX,width,profile){
  const p=[],uv=[],ix=[],n=compact?8:12;for(let j=0;j<profile.length;j++){const [y,z,scale,dx]=profile[j];for(let i=0;i<=n;i++){const f=i/n-.5;const stream=.11*Math.cos(i*2.2+j*.48)*Math.abs(f)*2; p.push(startX+dx+f*width*scale,y+.10*Math.sin(f*4+j),z+stream);uv.push(i/n,j/(profile.length-1));}}for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}return rawMesh(B,scene,root,name,jFalls,p,ix,uv);
 }
 function foam(root,x,y,z,w,h){return rawMesh(B,scene,root,'fw-v4-falls-mist',jFoam,[x-w*.5,y-h*.5,z,x+w*.5,y-h*.5,z,x+w*.5,y+h*.5,z,x-w*.5,y+h*.5,z],[0,1,2,0,2,3],[0,0,1,0,1,1,0,1]);}
 function makeLeafBatch(root,key){
  const p=[],ix=[],uv=[];return {
   leaf(points,width,side){const b=p.length/3,n=points.length;for(let i=0;i<n;i++){const f=i/(n-1),scale=Math.sin(Math.PI*(f*.91+.065))**.65,widthHere=width*scale*(1-f*.20);const q=points[i];p.push(q[0]+side[0]*widthHere,q[1],q[2]+side[1]*widthHere,q[0],q[1]+.11*widthHere,q[2],q[0]-side[0]*widthHere,q[1],q[2]-side[1]*widthHere);uv.push(0,f,.5,f,1,f);if(i){const a=b+i*3-3;ix.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5);}}},finish(){materials[key].backFaceCulling=false;return rawMesh(B,scene,root,'fw-v4-leaves-'+key,materials[key],p,ix,uv);}
  };
 }
 function lantern(g,lamps,x,y,z,key='jTrim',sh=.9){
  g.rod(key,[x,y,z],[x,y+sh*1.62,z],.055,6);g.tube(key,x,y+sh*.08,z,.18*sh,.16*sh,8);
  g.box('landLamp',x,y+sh*1.74,z,.20*sh,.30*sh,.20*sh);g.tube(key,x,y+sh*1.93,z,.18*sh,.12*sh,6,.15);
  g.box(key,x,y+sh*1.56,z,.27*sh,.08*sh,.27*sh);lamps.push(new V(x,y+sh*1.74,z));
 }
 function jungle(){
  const root=landRoots[1]=new B.TransformNode('fw-v4-adventureland',scene),g=group(root),lamps=lampPoints[1]=[],fronds=makeLeafBatch(root,'jFrond'),lightFronds=makeLeafBatch(root,'jFrondLight');
  g.box('jSoil',0,-.55,35,134,1.0,119);g.box('jBank',0,-.06,62,116,.17,63);
  waterRibbon(root,'fw-v4-jungle-river',[[2,-15,25],[3,2,21],[-1,15,16],[0,28,12],[1,40,14],[0,53,16]],'jWater',.06);
  const bands=[[.46,.59,.56],[.40,.53,.53],[.58,.68,.62],[.39,.55,.56],[.52,.66,.62],[.63,.73,.65]];
  const cliffParts=[[-22,53,12,11.1,1,.72,556],[-9,52,11.5,10.1,1,.82,557],[5,54,11.6,11.7,1,.78,558],[20,54,13,13,1,.83,559],[-27,39,8.1,9.4,1,.83,563],[24,43,8.7,9.3,1.1,.75,555],[-13.5,42,6.4,10.5,1,.70,567],[13,44,6.4,11,1.2,.78,575],[1,59,17,12,1.2,.68,509]];
  for(let i=0;i<cliffParts.length;i++){const a=cliffParts[i];outcrop(root,'fw-v4-rainforest-strata-'+i,...a,'jRock',bands);}
  // Two cascades split by dark ledges. The luminous falling water flows
  // down its authored curved profile, so it reads at both viewport ratios.
  g.box('jCliff',0,4.9,44.0,18,9.8,9.0);
  waterfall(root,'fw-v4-main-cascade',-.9,11.8,[[10.0,38.7,.99,0],[9.7,38.2,1,0],[8.8,37.8,.97,.10],[6.8,37.3,.88,.16],[4.2,36.6,.92,.27],[2.0,35.8,1,.3],[.45,33.9,1.26,.4]]);
  waterfall(root,'fw-v4-side-cascade',11.6,3.9,[[8.2,37.7,.95,0],[7.8,37.3,.92,0],[5.3,36.5,.84,-.1],[3.2,35.6,.93,0],[.42,33.6,1.4,.2]]);
  foam(root,-.3,.85,33.2,15.6,1.6);foam(root,11.9,.6,32.9,6.6,1.15);
  fallBounds[1]=[{a:new V(-7.5,.35,33.9),b:new V(6.2,10.15,38.7)},{a:new V(9.0,.35,33.6),b:new V(14.2,8.3,37.7)}];
  // Rocks and multi-tiered forest silhouettes around the water's edge.
  for(let i=0;i<(compact?29:48);i++){const side=i%2?1:-1,x=side*(13.0+rand()*21),z=4+rand()*48,y=.3+rand()*.95;g.ell(i%3?'jCliff':'jStoneDark',x,y,z,2+rand()*4,.7+rand()*2,2+rand()*3);}
  function broad(x,z,base,h,r,idx){const lean=(rand()-.5)*.7;g.rod('jTrunk',[x,base,z],[x+lean,base+h*.65,z],.13+r*.09,7);
    const tiers=compact?3:5;for(let k=0;k<tiers;k++){const a=k*2*Math.PI/tiers+idx*.47,r1=r*(.31+.13*rand()),ox=Math.cos(a)*r1,oz=Math.sin(a)*r1;const key=k%3===0?'jCanopyDeep':k%3===1?'jCanopy':'jCanopyLight';g.canopy(key,x+ox+lean,base+h*(.66+rand()*.26),z+oz,r*(1.28+rand()*.5),h*(.32+rand()*.12),r*(1.37+rand()*.45));}
    g.canopy('jCanopy',x+lean*.7,base+h*.91,z,r*1.52,h*.40,r*1.56);
  }
  for(let i=0;i<(compact?60:102);i++){const x=-55+rand()*110,z=57+rand()*36,base=7+rand()*3.4,h=2.9+rand()*5.8; broad(x,z,base,h,1.5+rand()*1.8,i);}
  for(let i=0;i<(compact?42:75);i++){const side=i%2?-1:1,x=side*(16+rand()*33),z=7+rand()*45,base=(z>39?3.5:0)+rand()*.9,h=3.4+rand()*5.2; broad(x,z,base,h,1.3+rand()*1.8,i);}
  // Handmade fronds, banana leaves and ferns (not spheres) at the water bank.
  function palm(x,z,base,h,phase){
   const lean=1.1+rand()*1.4,dir=phase+.35,dx=Math.cos(dir)*lean,dz=Math.sin(dir)*lean;let prev=[x,base,z];
   for(let k=1;k<=7;k++){const f=k/7,pt=[x+dx*f*f,base+h*f,z+dz*f*f];g.rod('jTrunk',prev,pt,.16*(1-f*.38),6);if(k%2===1)g.tube('jStoneDark',pt[0],pt[1]-.14,pt[2],.14*(1-f*.38),.055,6);prev=pt;}
   const crown=[x+dx,base+h,z+dz];
   for(let j=0;j<(compact?8:11);j++){const a=phase+j*2*Math.PI/(compact?8:11),len=(2.3+rand()*1.3)*h*.23,points=[];for(let k=0;k<=6;k++){const f=k/6;points.push([crown[0]+Math.cos(a)*len*f,crown[1]+Math.sin(f*Math.PI)*.68-len*f*f*.35,crown[2]+Math.sin(a)*len*f]);}const b=j%3?fronds:lightFronds;b.leaf(points,.25+rand()*.16,[-Math.sin(a),Math.cos(a)]);}
  }
  for(let i=0;i<(compact?20:33);i++){const side=i%2?-1:1; palm(side*(13.9+rand()*25),5+rand()*43,0,4.5+rand()*4,rand()*6.28);}
  for(let i=0;i<(compact?23:43);i++){const side=i%2?-1:1,x=side*(11.6+rand()*23),z=2+rand()*29;for(let j=0;j<6;j++){const a=j*Math.PI/3+rand()*.25,len=.8+rand()*1.1,points=[];for(let k=0;k<=4;k++){const f=k/4;points.push([x+Math.cos(a)*len*f,.16+Math.sin(Math.PI*f*.73)*(.53+len*.15),z+Math.sin(a)*len*f]);}(j%2?fronds:lightFronds).leaf(points,.15,[-Math.sin(a),Math.cos(a)]);}}
  // Paris adventure ruins: layered mossy masonry, columns, split roofs and
  // lamps, not a dominant foreground wall. Keep the center open for the falls.
  function ruin(x,z,s){g.box('jStoneDark',x,.35,z,7*s,.7,5.2*s);for(let j=0;j<3;j++)g.box(j%2?'jStone':'jStoneLight',x,.63+j*.43,z,(6.6-j*.48)*s,.4,(4.9-j*.48)*s);
   for(const side of [-1,1]){const px=x+side*2.2*s;for(let j=0;j<5;j++)g.box(j%2?'jStoneLight':'jStone',px,2.0+j*.57,z,1.0*s,.53,1.12*s);g.box('jStoneDark',px,4.8,z,1.2*s,.26,1.35*s);g.box('jStoneLight',px,5.1,z,1.45*s,.30,1.5*s);}
   g.box('jStone',x,5.32,z,5.8*s,.30,1.46*s);g.box('jStoneLight',x,5.62,z,5.25*s,.28,1.36*s);g.roof('jRoof',x,5.79,z,5.5*s,1.25,1.75*s);for(let j=0;j<5;j++)g.box('jStoneDark',x-2*s+j*s,5.34,z-.76*s,.40*s,.18,.10);
   lantern(g,lamps,x-3.1*s,.5,z-1.0*s,'jTrim',.82);lantern(g,lamps,x+3.1*s,.5,z-1.0*s,'jTrim',.82);
  }
  ruin(-18.7,23,.80);ruin(21.0,30,.60);
  for(const [x,z] of [[-13,12],[-18,8],[-31,24],[15,13],[24,9],[34,22],[-16,33],[21,39]])lantern(g,lamps,x,0,z,'jTrim',.82);
  g.finish();fronds.finish();lightFronds.finish();return root;
 }
 function discovery(){
  const root=landRoots[2]=new B.TransformNode('fw-v4-discoveryland',scene),g=group(root),lamps=lampPoints[2]=[];
  g.box('dDark',0,-.45,34,134,.83,120);g.box('dBase',0,-.03,43,106,.09,64);
  // A giant ribbed Paris Space Mountain-inspired copper/verdigris cone,
  // with radial structural ribs, amber portholes and launch cannon.
  const cx=-4.0,cz=43,r=12.8;const low=compact?24:36;
  g.tube('dStone',cx,.22,cz,r+1.15,.44,low);g.tube('dDark',cx,.67,cz,r+.82,.50,low);g.tube('dCopperDeep',cx,1.45,cz,r+.63,1.1,low);g.tube('dGold',cx,2.14,cz,r+.82,.24,low);g.tube('dIron',cx,2.37,cz,r+.52,.24,low);
  const roofProfile=[[r,2.56],[12.42,3.07],[11.3,3.82],[9.97,4.75],[8.47,5.78],[6.88,6.88],[5.18,7.98],[3.53,9.0],[2.13,9.68],[1.1,10.18],[.72,10.33]];
  for(let j=0;j<roofProfile.length-1;j++){const [a,y]=roofProfile[j],[b,yy]=roofProfile[j+1];g.tube(j%3===0?'dTealDeep':'dTeal',cx,(y+yy)/2,cz,a,yy-y,low,b/a);}
  // Rib arches and dark radial valleys pick up the sunset illumination.
  const sectors=compact?20:28;
  for(let i=0;i<sectors;i++){const a=i*2*Math.PI/sectors,xx=Math.cos(a),zz=Math.sin(a);for(let j=0;j<roofProfile.length-1;j++){const [r1,y]=roofProfile[j],[r2,yy]=roofProfile[j+1];g.rod(i%4===0?'dCopperLight':'dGold',[cx+xx*(r1+.045),y+.06,cz+zz*(r1+.045)],[cx+xx*(r2+.045),yy+.05,cz+zz*(r2+.045)],i%4===0?.077:.051,compact?5:7);}
   const yaw=Math.PI/2-a,wx=cx+Math.cos(a)*(r+.70),wz=cz+Math.sin(a)*(r+.70);
   g.box('dCopperLight',wx,1.46,wz,.73,.79,.15,yaw);g.box(i%4===0?'dGlassBlue':'dGlass',wx+Math.cos(a)*.105,1.45,wz+Math.sin(a)*.105,.51,.55,.07,yaw);
   if(i%2===0){g.canopy('dGoldLight',cx+Math.cos(a)*(r+.36),2.43,cz+Math.sin(a)*(r+.36),.17,.18,.17);lamps.push(new V(cx+Math.cos(a)*(r+.36),2.43,cz+Math.sin(a)*(r+.36)));}
  }
  // Circumferential brass rings emphasizing the Belle Époque engineering.
  for(const j of [0,2,4,7,9]){const [radius,y]=roofProfile[j];g.tube('dCopperLight',cx,y+.035,cz,radius+.09,.085,low);}
  g.tube('dCopperDeep',cx,10.43,cz,1.07,.61,16);g.tube('dGold',cx,10.81,cz,1.18,.18,16);g.tube('dTealLight',cx,11.18,cz,.78,.51,16,.36);g.tube('dGold',cx,11.62,cz,.22,.28,10);g.ell('dGoldLight',cx,11.9,cz,.19,.26,.19);
  // Radial structures and huge copper cannon running up the side of the dome.
  const A=[-22,1.7,29],E=[-9,8.82,39],axis=E.map((x,i)=>x-A[i]),pt=f=>A.map((x,i)=>x+axis[i]*f);
  g.rod('dIron',A,E,.77,14);g.rod('dTealDeep',pt(.04),pt(.97),.61,14);g.rod('dBrass',pt(.14),pt(.92),.64,12);
  for(let j=0;j<12;j++){const f=.05+j*.08;g.rod(j%3===0?'dGold':'dCopperDeep',pt(f),pt(f+.025),.87,compact?12:16);}
  g.rod('dCopperLight',pt(.92),pt(1.055),.78,18);g.rod('dDark',pt(1.04),pt(1.07),.59,18);g.rod('dGold',pt(1.056),pt(1.068),.84,18);
  for(let j=0;j<6;j++){const P=pt(.05+j*.14);g.rod('dIron',[P[0],0,P[2]],[P[0],P[1]-.14,P[2]],.18,8);g.rod('dCopperLight',[P[0]-1.1,0,P[2]+.65],[P[0],P[1]-.12,P[2]],.096,7);g.rod('dCopperLight',[P[0]+1.2,0,P[2]-.65],[P[0],P[1]-.12,P[2]],.096,7);}
  // Rail-like launch gantry and illuminated entrance plinth.
  for(let j=0;j<16;j++){const f=j/15,P=pt(f*.66);g.box('dWood',P[0],P[1]-.69,P[2],1.8,.14,.61,.47);}
  g.rod('dBrass',[A[0]-.6,A[1]-.53,A[2]+.3],[pt(.66)[0]-.6,pt(.66)[1]-.53,pt(.66)[2]+.3],.075,7);g.rod('dBrass',[A[0]+.6,A[1]-.53,A[2]-.3],[pt(.66)[0]+.6,pt(.66)[1]-.53,pt(.66)[2]-.3],.075,7);
  // Smaller Victorian industrial outbuildings, brass lantern fences and orrery.
  function pavilion(x,z,w,d,h){g.box('dStone',x,h*.5,z,w,h,d);g.box('dCopperDeep',x,h+.12,z,w+.15,.24,d+.18);g.roof('dTealDeep',x,h+.24,z,w+.25,1.20,d+.18);for(let j=0;j<4;j++){const px=x+(j-1.5)*w*.2;g.box('dBrass',px,h*.49,z-d*.5-.04,.50,.91,.12);g.box('dGlass',px,h*.49,z-d*.5-.115,.36,.70,.07);}for(const s of [-1,1])lantern(g,lamps,x+s*w*.48,0,z-d*.52-.5,'dLampStand',.88);}
  pavilion(17.4,39,6.6,5.3,2.8);pavilion(25,43,5.3,3.8,2.3);pavilion(-28,35,5.4,4,2.5);
  const ox=18.5,oz=26.0,oy=3.8;g.tube('dCopperDeep',ox,.55,oz,1.45,1.1,16,.8);g.tube('dBrass',ox,1.44,oz,.50,.74,12,.8);g.rod('dGold',[ox,1.62,oz],[ox,oy,oz],.15,8);g.ell('dTealLight',ox,oy,oz,1.7,1.7,1.7);g.ell('dGoldLight',ox+1.8,oy+.38,oz-.15,.28,.27,.28);
  for(let j=0;j<28;j++){const a=j*Math.PI/14,b=(j+1)*Math.PI/14;g.rod('dGold',[ox+2.05*Math.cos(a),oy+.68*Math.sin(a),oz+1.35*Math.sin(a)],[ox+2.05*Math.cos(b),oy+.68*Math.sin(b),oz+1.35*Math.sin(b)],.065,6);}
  for(const [x,z] of [[-25,16],[-17,21],[-9,22],[0,23],[9,21],[16,17],[25,15],[29,29],[-33,28],[-14,30]])lantern(g,lamps,x,0,z,'dLampStand',.92);
  // Small bushes and low silhouettes frame the lower third.
  for(let i=0;i<(compact?23:39);i++){const x=-45+rand()*90,z=50+rand()*24;g.canopy('jDark',x,1.8,z,3.0+rand()*3.2,2.6+rand()*2.2,2.0+rand()*2.2);}
  g.finish();return root;
 }
 function frontier(){
  const root=landRoots[3]=new B.TransformNode('fw-v4-frontierland',scene),g=group(root),lamps=lampPoints[3]=[];
  g.box('fSoil',0,-.55,35,134,1.0,116);
  waterRibbon(root,'fw-v4-rivers-of-far-west',[[4,-15,30],[4,0,26],[2,14,23],[-2,25,17],[-4,34,15],[0,43,13],[7,53,11]],'fRiver',.07);
  const bands=[[.62,.39,.26],[.83,.54,.33],[.78,.48,.30],[.92,.64,.40],[.65,.42,.27],[.91,.68,.45],[.71,.47,.32]];
  const masses=[[-29,60,17,7.8,1.2,.78,44],[-15,67,14,7.6,1,.65,47],[2,59,15,9.8,1,.88,48],[12,52,13.0,12.5,1,.80,82],[19.5,55,9.2,15.3,.85,.9,39],[9.3,55,6.6,17.2,.77,.94,22],[14.4,48,5.1,19.6,.57,.72,35],[20.9,49,4.8,15.4,.64,.78,41],[4.1,48,4.8,11.8,.88,.95,51],[25.4,56,12,9.5,.98,.76,58],[34.4,64,15,8.5,1.1,.72,63],[-1.4,47,5.6,10.4,.82,.72,65],[-28,44,8.5,4.6,1.2,.75,68]];
  for(let i=0;i<masses.length;i++)outcrop(root,'fw-v4-sandstone-strata-'+i,...masses[i],'fCliff',bands);
  for(let i=0;i<(compact?26:44);i++){const side=i%2?-1:1,x=side*(18+rand()*28),z=2+rand()*42,y=.22+rand()*.8;g.ell(i%3?'fRock':'fShore',x,y,z,2+rand()*3.5,.7+rand()*2.3,1.8+rand()*3);}
  // Big Thunder trestle and mine shaft at the foot of the amber mountains.
  const railPath=[[-12,2.0,38],[-7,2.3,41],[-2,2.8,43],[3,3.3,45],[7,4.0,46],[11,4.6,47],[15,5.0,49],[18,5.25,52],[22,4.7,55],[27,3.8,58]];
  for(let i=0;i<railPath.length-1;i++){const A=railPath[i],C=railPath[i+1],dx=C[0]-A[0],dz=C[2]-A[2],s=Math.hypot(dx,dz),nx=-dz/s,nz=dx/s;
    for(const side of [-1,1])g.rod('fWoodLight',[A[0]+side*nx*.58,A[1],A[2]+side*nz*.58],[C[0]+side*nx*.58,C[1],C[2]+side*nz*.58],.075,6);
    for(let j=0;j<6;j++){const f=j/6,x=mix(A[0],C[0],f),y=mix(A[1],C[1],f),z=mix(A[2],C[2],f);g.rod('fWoodDark',[x+nx*.78,y-.09,z+nz*.78],[x-nx*.78,y-.09,z-nz*.78],.084,5);}
    if(i%2===0||i<5){for(const side of [-1,1])g.rod('fWood',[A[0]+nx*side*.74,.1,A[2]+nz*side*.74],[A[0]+nx*side*.60,A[1]-.14,A[2]+nz*side*.60],.16,7);g.rod('fWoodDark',[A[0]-nx*.70,.4,A[2]-nz*.70],[A[0]+nx*.70,A[1]-.25,A[2]+nz*.70],.10,6);g.rod('fWoodDark',[A[0]+nx*.70,.4,A[2]+nz*.70],[A[0]-nx*.70,A[1]-.25,A[2]-nz*.70],.10,6);}
  }
  g.box('fWoodDark',5.4,3.1,42.0,3.1,3.4,1.8);g.box('fWood',5.4,4.92,41.94,3.73,.34,2.1);g.box('fRust',5.4,5.31,41.94,3.4,.27,1.82);g.box('landLamp',4.22,4.25,40.93,.22,.30,.22);lamps.push(new V(4.22,4.25,40.90));
  // Western town beside the river: low gold windows, false fronts, plank
  // trim and timber water tower, so the silhouette is distinct from the castle.
  function shack(x,z,w,d,h,step){const paint=step%2?'fWall':'fWoodLight';g.box(paint,x,h*.5,z,w,h,d);g.roof('fRoof',x,h,z,w+.25,1.0,d+.24);g.box('fWoodDark',x,h*.57,z-d*.5-.10,w+.14,h*1.14,.15);g.box(step%2?'fWallLight':'fWoodLight',x,h*.65,z-d*.5-.20,w*.93,h*.74,.12);
   g.box('fWoodDark',x,h*1.04,z-d*.5-.25,w+.26,.18,.19);g.box('fWoodLight',x,h*.82,z-d*.5-.28,w*.75,.34,.13);
   for(let j=0;j<3;j++){const px=x+(j-1)*w*.25;g.box('fWoodDark',px,h*.40,z-d*.5-.27,.63,.84,.08);g.box('landLamp',px,h*.40,z-d*.5-.325,.43,.55,.045);}
   for(const side of [-1,1])g.rod('fWood',[x+side*w*.43,0,z-d*.5-.42],[x+side*w*.43,h*.95,z-d*.5-.42],.09,6);g.box('fWood',x,.18,z-d*.5-.57,w+.42,.36,1.0);
   lantern(g,lamps,x-w*.48,0,z-d*.5-.88,'fWoodDark',.82);
  }
  for(const [i,x,z,w,d,h] of [[0,-24,26,5.0,4.1,2.9],[1,-18.0,28.6,4.6,4.8,3.6],[2,-12.7,30.4,4.7,4.1,2.7],[3,-29,29,4.8,4.2,2.6],[4,30.5,35.7,5,4.1,2.8]])shack(x,z,w,d,h,i);
  const tx=-17, tz=37;
  for(const a of [-1,1])for(const b of [-1,1])g.rod('fWoodDark',[tx+1.0*a,0,tz+1.0*b],[tx+.91*a,5.2,tz+.91*b],.12,7);
  for(const s of [-1,1]){g.rod('fWood',[tx-1,0.4,tz+s],[tx+1,4.9,tz+s],.08,6);g.rod('fWood',[tx+1,0.4,tz+s],[tx-1,4.9,tz+s],.08,6);}
  g.tube('fWood',tx,5.9,tz,1.47,1.9,16);for(const y of [5.10,5.52,6.28,6.78])g.tube('fWoodDark',tx,y,tz,1.51,.095,16);g.tube('fRoof',tx,7.02,tz,1.63,.52,16,.08);
  function pine(x,z,base,h,r){g.rod('fBark',[x,base,z],[x,base+h*.70,z],.10,5);for(let k=0;k<4;k++)g.tube(k%2?'fPine':'fPineLight',x,base+h*(.30+k*.16),z,r*(1-k*.17),h*.39,8,.055);}
  for(let i=0;i<(compact?38:65);i++){const x=-54+rand()*108,z=60+rand()*31,base=3+rand()*3;pine(x,z,base,3.2+rand()*4.3,1.0+rand()*.9);}
  for(let i=0;i<(compact?17:29);i++){const side=i%2?-1:1,x=side*(24+rand()*23),z=18+rand()*42;pine(x,z,0,2.8+rand()*4,1+rand()*.7);}
  for(const [x,z] of [[-21,11],[-27,15],[-15,18],[20,19],[26,12],[34,25],[17,32],[-6,38]])lantern(g,lamps,x,0,z,'fWoodDark',.88);
  // Hand-laid glints on water capture the golden shore light.
  for(let i=0;i<(compact?28:48);i++){const x=-16+rand()*33,z=2+rand()*34;g.box('fWaterGlint',x,.084,z,.42+rand()*2.0,.004,.18+rand()*.23);}
  g.finish();return root;
 }
 jungle();discovery();frontier();
 for(const [idx,root] of Object.entries(landRoots)){
  const n=Number(idx),all=root.getChildMeshes(),pal=LAND_PALETTES[n],key=new B.PointLight('fw-v4-stage-'+n+'-key',new V(n===1?-8:n===2?12:10,8,21),scene),fill=new B.PointLight('fw-v4-stage-'+n+'-fill',new V(n===1?15:-15,5,43),scene);
  key.diffuse.set(...pal.key);key.intensity=n===1?1.9:2.5;key.range=81;fill.diffuse.set(...pal.fill);fill.intensity=n===1?1.06:1.25;fill.range=63;key.includedOnlyMeshes=all;fill.includedOnlyMeshes=all;key.setEnabled(false);fill.setEnabled(false);lighting[n]={key,fill};root.setEnabled(false);
 }
 function stats(){const out={};for(const [idx,root] of Object.entries(landRoots)){const ms=root.getChildMeshes();out[idx]={meshes:ms.length,vertices:ms.reduce((n,m)=>n+(m.getTotalVertices?.()||0),0),triangles:ms.reduce((n,m)=>n+(m.getTotalIndices?.()||0)/3,0)};}return out;}
 function setStage(index){for(const [idx,root] of Object.entries(landRoots)){const active=Number(idx)===index;root.setEnabled(active);lighting[idx].key.setEnabled(active);lighting[idx].fill.setEnabled(active);}}
 function update(index,time,reduced){if(reduced)return;const s=time*.001;if(index===1){cascadeTex.vOffset=(s*.24)%1;jRipples.uOffset=(s*.024)%1;jRipples.vOffset=(s*.031)%1;lighting[1].key.intensity=1.9+Math.sin(s*.83)*.13;lighting[1].fill.intensity=1.06+Math.sin(s*1.09)*.09;}else if(index===2){lighting[2].key.intensity=2.5+Math.sin(s*.70)*.12;}else if(index===3){fRipples.uOffset=(s*.028)%1;fRipples.vOffset=(s*.018)%1;lighting[3].key.intensity=2.5+Math.sin(s*.76)*.11;}}
 return {roots:landRoots,lampPoints,fallBounds,stats,setStage,update,materials:materialsOwned};
}
