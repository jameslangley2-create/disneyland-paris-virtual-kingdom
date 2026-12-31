import {buildAdventureIsleVista} from "./adventure-isle-v7.js?v=isle1";
import {paintSurfaceMap} from './scenery-painter-v4.js?v=vmk4art';
// Original Paris-inspired night scenes for the private V4 Fireworks show.
// Separate actual world-space stage roots; only one is enabled at a time.
// Materials and the shared pigment batching helper are owned by show-scene-v4.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mix=(a,b,t)=>a+(b-a)*t;
export const LAND_SKIES=Object.freeze({
  1:Object.freeze(['#020813','#07192f','#103349','#204c5d','#143943']),
  2:Object.freeze(['#080719','#25102d','#51213b','#8e312b','#bd663b']),
  3:Object.freeze(['#020410','#07102e','#10204d','#192b5f','#3d354f'])
});
export const LAND_PALETTES=Object.freeze({
  1:{moon:[.39,.68,.77],ground:[.10,.26,.27],fog:[.045,.12,.17],key:[.31,.64,.83],fill:[.86,.61,.29]},
  2:{moon:[.72,.61,.84],ground:[.24,.17,.30],fog:[.18,.10,.15],key:[1.0,.66,.36],fill:[.56,.46,.80]},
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
 const V=B.Vector3,rand=seeded(481193),landRoots={},lampPoints={},fallBounds={},riverBounds={},animated={},lighting={},materialsOwned=[];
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
  jSoil:'#223536',jBank:'#34494b',jRock:'#dae3da',jCliff:'#354e55',jDark:'#182c26',jTrunk:'#554535',jCanopy:'#1d4736',jCanopyDeep:'#132f2d',jCanopyLight:'#3f6e49',jFrond:'#315d48',jFrondLight:'#589361',jStone:'#858b75',jStoneDark:'#4e6156',jStoneLight:'#a1aa90',jRoof:'#655342',jTrim:'#bb9764',jMoss:'#4d774b',jFern:'#3a6249',jPlank:'#665045',jShipHull:'#986740',jShipTrim:'#d0a56d',jShipRed:'#88513c',jSail:'#b8ac8a',jSailShadow:'#847864',jRig:'#504337',jSkullRelief:'#bdc0b0',
  dDark:'#2c2832',dBase:'#49414a',dStone:'#756458',dCopper:'#79614a',dCopperDeep:'#493a35',dCopperLight:'#b07e45',dTeal:'#3b625e',dTealDeep:'#264a50',dTealLight:'#58837e',dGold:'#b28b44',dIron:'#4f4857',dBrass:'#9c754c',dWood:'#4b4039',dLampStand:'#45434c',dPave:'#716056',dPaveDark:'#4c494b',dFlowerCoral:'#b56153',dFlowerViolet:'#826a96',dFlowerLeaf:'#476949',
  fSoil:'#4a3534',fCliff:'#e6d3bc',fShore:'#76503c',fRock:'#98613e',fBark:'#605041',fPine:'#263735',fPineLight:'#385247',fWood:'#68503c',fWoodLight:'#9b7951',fWoodDark:'#423c35',fWall:'#82694c',fWallLight:'#9c7752',fRoof:'#4f4e4d',fRust:'#925e45',fTrail:'#8b624a',fGrass:'#626146',fStone:'#ad7952'
 };
 for(const [k,hex] of Object.entries(defs))mat(k,hex);
 const jGlint=mat('jGlint','#91bfd1',{emissive:'#527f91',alpha:.62,twoSided:true});
 const jAmberGlint=mat('jAmberGlint','#caa064',{emissive:'#a76b32',alpha:.65,twoSided:true}),jCave=mat('jCave','#141c23',{unlit:true});
 materials.jSail.backFaceCulling=false;materials.jRig.backFaceCulling=false;materials.jSkullRelief.backFaceCulling=false;
 const lamp=mat('landLamp','#ffe2a0',{unlit:true}),jWater=mat('jWater','#285c76',{emissive:'#0d2638',twoSided:true}),jFalls=mat('jFalls','#89c6df',{emissive:'#2b5d80',twoSided:true}),jFoam=mat('jFoam','#8dc4ca',{emissive:'#24484d',alpha:.54,twoSided:true});
 const dGlass=mat('dGlass','#ffd09a',{unlit:true}), dGoldLight=mat('dGoldLight','#e7ae64',{unlit:true}),dGlassBlue=mat('dGlassBlue','#96d3e7',{unlit:true});
 const fFlame=mat('fFlame','#ffb04b',{unlit:true}),fFlameCore=mat('fFlameCore','#ffe9ab',{unlit:true});
 const fRiver=mat('fRiver','#405e80',{emissive:'#222f45',twoSided:true}), fWaterGlint=mat('fWaterGlint','#9aadb9',{emissive:'#5c6480',alpha:.68,twoSided:true}),fAmberGlint=mat('fAmberGlint','#cba477',{emissive:'#966744',alpha:.60,twoSided:true});
 for(const key of ['dGold','dBrass','dCopperLight','dCopper']){materials[key].specularColor.set(.37,.26,.13);materials[key].specularPower=55;}
 // Hand-painted, low-memory grain and stratification. A few 128x128 maps
 // instead of high-resolution photo imagery keep mobile texture usage low.
 function texture(name,w,h,paint,mips=true){const tx=new B.DynamicTexture('fw-v4-'+name,{width:w,height:h},scene,mips);paint(tx.getContext(),w,h);tx.update(false);return tx;}
 // Matte, variegated leaf flecks and longer continuous bark lines add
 // authored surface detail without a costly normal or photograph texture.
 const foliage=texture('leaf-canopy',128,128,(c,w,h)=>{const r=seeded(99217);c.fillStyle='#b3c1a6';c.fillRect(0,0,w,h);for(let i=0;i<1800;i++){const x=r()*w,y=r()*h,v=118+Math.round(r()*112),a=r()*Math.PI*2,rx=1.0+r()*2.8,ry=.65+r()*1.9;c.fillStyle='rgba('+v+','+Math.min(255,v+9)+','+Math.max(80,v-15)+',.25)';c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.fill();}for(let i=0;i<350;i++){const x=r()*w,y=r()*h;c.fillStyle='#e0f1d542';c.fillRect(x,y,1+r(),.7+r()*1.3);}});
 for(const k of ['jCanopy','jCanopyDeep','jCanopyLight','jMoss','jFern','jDark','fPine','fPineLight','fGrass']){materials[k].diffuseTexture=foliage;materials[k].specularColor.set(.012,.014,.018);materials[k].specularPower=8;}
 // Small original leafy branch atlas used only at the forest silhouettes.
 // Alpha-tested cards are embedded within actual crown geometry, never in
 // the playable sky. Inexpensive leaf detail makes the canopy less blobby.
 const leafCardMat=mat('jLeafCard','#4a7653',{twoSided:true}),leafCardTex=texture('rainforest-branch-silhouette',128,128,(c,w,h)=>{
  const r=seeded(1729);c.clearRect(0,0,w,h);c.lineCap='round';c.strokeStyle='#b6b093';c.lineWidth=3;c.beginPath();c.moveTo(7,112);c.bezierCurveTo(37,88,70,51,116,13);c.stroke();
  for(let j=0;j<11;j++){const t=.08+j*.080,x=9+t*104,y=110-t*91,side=j%2?1:-1;for(let k=0;k<2;k++){
   const a=-.68+side*(.98+k*.30)+(r()-.5)*.15,len=19+r()*13,lw=6+r()*4;
   c.save();c.translate(x+(k-1)*2,y+k*2);c.rotate(a);const shade=150+Math.floor(r()*74);c.fillStyle='rgb('+shade+','+Math.min(255,shade+18)+','+Math.max(0,shade-12)+')';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(len*.18,-lw,len*.72,-lw,len,0);c.bezierCurveTo(len*.72,lw,len*.18,lw,0,0);c.fill();c.strokeStyle='#c5d3c36e';c.lineWidth=.85;c.beginPath();c.moveTo(2,0);c.lineTo(len-2,0);c.stroke();c.restore();
  }} });leafCardTex.hasAlpha=true;leafCardMat.diffuseTexture=leafCardTex;leafCardMat.useAlphaFromDiffuseTexture=true;leafCardMat.transparencyMode=B.Material.MATERIAL_ALPHATEST;leafCardMat.alphaCutOff=.42;leafCardMat.specularColor.set(.015,.018,.012);
 function makeLeafCards(root){const p=[],ix=[],uv=[];return{branch(x,y,z,w,h,yaw){const b=p.length/3,dx=Math.cos(yaw)*w*.5,dz=Math.sin(yaw)*w*.5;p.push(x-dx,y-h*.5,z-dz,x+dx,y-h*.5,z+dz,x+dx,y+h*.5,z+dz,x-dx,y+h*.5,z-dz);ix.push(b,b+1,b+2,b,b+2,b+3);uv.push(0,0,1,0,1,1,0,1);},finish(){if(p.length)return rawMesh(B,scene,root,'fw-v4-layered-leaf-branches',leafCardMat,p,ix,uv);}};}
 const bark=texture('aged-bark',64,128,(c,w,h)=>{const r=seeded(1804);c.fillStyle='#bbb3a2';c.fillRect(0,0,w,h);for(let i=0;i<120;i++){const x=r()*w,y=r()*h;c.fillStyle=i%2?'#594f3b4f':'#eeead553';c.beginPath();c.moveTo(x,y);c.lineTo(x+.4+r()*1.8,y+16+r()*67);c.lineTo(x+2+r()*2,y+11+r()*43);c.closePath();c.fill();}});for(const k of ['jTrunk','fBark','jPlank'])materials[k].diffuseTexture=bark;
 const planks=texture('boardwalk-planks',128,128,(c,w,h)=>{const r=seeded(6318);c.fillStyle='#b5a18e';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){const v=145+Math.round(r()*67);c.fillStyle='rgb('+v+','+Math.round(v*.91)+','+Math.round(v*.8)+')';c.fillRect(0,y,w,15);c.fillStyle='#57463b88';c.fillRect(0,y+15,w,1);for(let k=0;k<14;k++){c.fillStyle=k%2?'#ebe5cf36':'#30291f25';c.fillRect(r()*w,y+1+r()*12,12+r()*41,.55+r());}for(let x=0;x<w;x+=45){c.fillStyle='#3b332e99';c.fillRect(x+(y%32?18:0),y+1,1,13);}}});for(const k of ['fWood','fWoodDark','fWoodLight','fWall','fWallLight','dWood','jPlank','jShipHull','jShipRed'])materials[k].diffuseTexture=planks;
 // A small woven sail atlas is unique to Adventure Isle; no new large texture.
 const sailCloth=texture('adventure-woven-sail',64,64,(c,w,h)=>{const r=seeded(14753);c.fillStyle='#bcb4a0';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){c.fillStyle=y%4?'#d7cfb22b':'#6e654b23';c.fillRect(0,y,w,.8);}for(let x=0;x<w;x+=3){c.fillStyle='#eadbbe24';c.fillRect(x,0,.7,h);}for(let i=0;i<110;i++){c.fillStyle=i%2?'#e2d5b845':'#665c4b30';c.fillRect(r()*w,r()*h,.7+r(),1+r()*2);}for(const x of [1,31,62]){c.fillStyle='#61584533';c.fillRect(x,0,1,h);}});materials.jSail.diffuseTexture=sailCloth;materials.jSail.emissiveTexture=sailCloth;materials.jSail.emissiveColor.set(.26,.20,.11);materials.jSail.specularColor.set(.035,.032,.025);
 const paving=texture('discovery-cobbles',128,128,(c,w,h)=>{const r=seeded(4564);c.fillStyle='#77716b';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=8){for(let x=-16;x<w;x+=16){const v=133+Math.round(r()*58);c.fillStyle='rgb('+v+','+Math.round(v*.97)+','+Math.round(v*.92)+')';c.fillRect(x+(y%16?8:0)+1,y+1,14,6);c.fillStyle='#bbb29f30';c.fillRect(x+(y%16?8:0)+1,y+2,13,1);}}});paving.uScale=paving.vScale=9;materials.dPave.diffuseTexture=paving;
 const sediment=texture('sandstone-strata',128,128,(c,w,h)=>{
   const r=seeded(80210);c.fillStyle='#c5b99f';c.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=4){const v=145+Math.round(r()*83);c.fillStyle='rgba('+v+','+Math.round(v*.91)+','+Math.round(v*.78)+',.52)';c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=8)c.lineTo(x,y+(r()-.5)*2.4);c.lineTo(w,y+2.3);for(let x=w;x>=0;x-=8)c.lineTo(x,y+2+(r()-.5)*1.7);c.closePath();c.fill();}for(const yy of [14,29,49,72,89,114]){c.fillStyle='#3f30277c';c.beginPath();c.moveTo(0,yy);for(let x=0;x<=w;x+=6)c.lineTo(x,yy+Math.sin(x*.12+yy)*1.3+(r()-.5)*1.7);c.lineTo(w,yy+2.8);for(let x=w;x>=0;x-=6)c.lineTo(x,yy+2.8+Math.sin(x*.12+yy)*1.3+(r()-.5)*1.7);c.closePath();c.fill();}for(let i=0;i<11;i++){c.strokeStyle='#594a3578';c.lineWidth=.7+r();c.beginPath();let x=r()*w;c.moveTo(x,0);for(let y=0;y<=h;y+=9){x+=(r()-.5)*2.2;c.lineTo(x,y);}c.stroke();}
   for(let i=0;i<1100;i++){const x=r()*w,y=r()*h,a=.045+r()*.14;c.fillStyle='rgba(50,44,39,'+a+')';c.fillRect(x,y,1+r()*8,.5+r()*1.4);}
 });materials.fCliff.diffuseTexture=sediment;materials.fRock.diffuseTexture=sediment;
 const dampStone=texture('damp-cliff',128,128,(c,w,h)=>{const r=seeded(5584);c.fillStyle='#aab5b2';c.fillRect(0,0,w,h);for(let i=0;i<1250;i++){let v=85+Math.round(r()*105);c.fillStyle='rgba('+v+','+(v+4)+','+(v+6)+',.22)';c.fillRect(r()*w,r()*h,1+r()*7,1+r()*4);}for(let y=0;y<h;y+=10){c.fillStyle=y%20?'#3d554c61':'#d1d9c53d';c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=5)c.lineTo(x,y+Math.sin(y*1.3+x*.09)*1.1);c.lineTo(w,y+1.9);for(let x=w;x>=0;x-=5)c.lineTo(x,y+1.9+Math.sin(y*1.3+x*.09)*1.1);c.closePath();c.fill();}});materials.jRock.diffuseTexture=dampStone;materials.jCliff.diffuseTexture=dampStone;
 const patina=texture('observatory-patina',128,128,(c,w,h)=>{const r=seeded(1257);c.fillStyle='#c9c5ba';c.fillRect(0,0,w,h);for(let i=0;i<1150;i++){let v=128+Math.round(r()*100);c.fillStyle='rgba('+v+','+(v+4)+','+v+',.26)';c.fillRect(r()*w,r()*h,2+r()*7,1+r()*4);}for(let y=0;y<h;y+=32){c.fillStyle='#5c686256';c.fillRect(0,y,w,1);}for(let x=0;x<w;x+=32){c.fillStyle='#52574f33';c.fillRect(x,0,1,h);}});for(const k of ['dTeal','dTealDeep','dTealLight','dCopper','dCopperLight','dCopperDeep'])materials[k].diffuseTexture=patina;
 const cascadeTex=texture('cascade',128,256,(c,w,h)=>{const r=seeded(1925),g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1d3c54');g.addColorStop(.10,'#3d7899');g.addColorStop(.35,'#89ccdd');g.addColorStop(.57,'#579fb7');g.addColorStop(.77,'#9ac9d8');g.addColorStop(1,'#23445a');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<170;i++){const x=r()*w,y=r()*h,l=22+r()*96;c.fillStyle=i%4===0?'#effbffe0':'#b8dbff55';c.fillRect(x,y,.6+r()*2.8,l);if(y+l>h)c.fillRect(x,0,.5+r()*2.5,y+l-h);}for(let i=0;i<250;i++){c.fillStyle='#d7f5ff45';c.fillRect(r()*w,r()*h,1+r(),2+r()*6);}});cascadeTex.wrapV=B.Texture.WRAP_ADDRESSMODE;cascadeTex.wrapU=B.Texture.CLAMP_ADDRESSMODE;cascadeTex.vScale=1.55;jFalls.diffuseTexture=cascadeTex;jFalls.emissiveTexture=cascadeTex;jFalls.emissiveColor.set(.105,.22,.32);
 function rippleTexture(name,base,glint){return texture(name,128,128,(c,w,h)=>{const r=seeded(22642);c.fillStyle=base;c.fillRect(0,0,w,h);
  for(let j=0;j<19;j++){const y=j*h/19,phase=r()*6.28;c.strokeStyle=glint;c.globalAlpha=.11+r()*.13;c.lineWidth=.8+r()*.9;c.beginPath();for(let x=0;x<=w;x+=4){const yy=y+Math.sin(x*.061+phase)*1.25+Math.sin(x*.13+phase*.7)*.52;if(x===0)c.moveTo(x,yy);else c.lineTo(x,yy);}c.stroke();}
  for(let i=0;i<230;i++){c.strokeStyle=glint;c.globalAlpha=.12+r()*.39;const x=r()*w,y=r()*h,len=2+r()*32;c.lineWidth=.5+r()*1.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.52,y+Math.sin(i*.57)*1.4,x+len,y+.18);c.stroke();}c.globalAlpha=1;});}
 const jRipples=rippleTexture('jungle-ripple','#527180','#d0edf2');jWater.diffuseTexture=jRipples;jRipples.uScale=5;jRipples.vScale=7;jRipples.wrapU=jRipples.wrapV=B.Texture.WRAP_ADDRESSMODE;
 const fRipples=rippleTexture('river-ripple','#61758a','#d8b995');fRiver.diffuseTexture=fRipples;fRipples.uScale=3;fRipples.vScale=5;fRipples.wrapU=fRipples.wrapV=B.Texture.WRAP_ADDRESSMODE;
 animated.cascade=cascadeTex;animated.jRipples=jRipples;animated.fRipples=fRipples;for(const m of [jWater,fRiver]){m.specularColor.set(.22,.30,.38);m.specularPower=24;}
 const foamTex=texture('foam-mist',128,64,(c,w,h)=>{const r=seeded(6965);c.clearRect(0,0,w,h);for(let i=0;i<27;i++){const x=r()*w,y=14+r()*33,rr=9+r()*24;const g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'#dffaff90');g.addColorStop(.45,'#b9e6f84b');g.addColorStop(1,'#91bcc800');c.fillStyle=g;c.fillRect(x-rr,y-rr,rr*2,rr*2);}});foamTex.hasAlpha=true;jFoam.diffuseTexture=foamTex;jFoam.useAlphaFromDiffuseTexture=true;jFoam.emissiveTexture=foamTex;
 // Rich wrapped pigment + optional matching desktop bump maps. These
 // replace the original very low-contrast microscopic patterns with
 // readable worn masonry, strata, paving and patinated metal.
 const surfaceSize=compact?128:256,normalSize=surfaceSize;
 function craftedSurface(style,keys,repeat=1,strength=2.4){
  const diffuse=new B.DynamicTexture('fw-v4-crafted-'+style,{width:surfaceSize,height:surfaceSize},scene,true);
  const normal=compact?null:new B.DynamicTexture('fw-v4-crafted-normal-'+style,{width:normalSize,height:normalSize},scene,true);
  paintSurfaceMap(diffuse.getContext(),surfaceSize,surfaceSize,style,{normalCtx:normal?.getContext()||null,strength});diffuse.update(false);diffuse.wrapU=diffuse.wrapV=B.Texture.WRAP_ADDRESSMODE;diffuse.uScale=diffuse.vScale=repeat;
  if(normal){normal.update(false);normal.wrapU=normal.wrapV=B.Texture.WRAP_ADDRESSMODE;normal.uScale=normal.vScale=repeat;normal.level=.82;}
  for(const key of keys){const m=materials[key];m.diffuseTexture=diffuse;if(normal)m.bumpTexture=normal;m.specularPower=style==='copper'||style==='verdigris'?68:19;if(style==='copper')m.specularColor.set(.32,.23,.15);else if(style==='verdigris')m.specularColor.set(.17,.21,.19);}
 }
 craftedSurface('sandstone',['fCliff','fRock','fShore'],1,2.7);
 craftedSurface('wet-cliff',['jRock','jCliff','jStoneDark','jStone','jSkullRelief'],1,2.9);
 craftedSurface('copper',['dCopper','dCopperDeep','dCopperLight','dBrass'],1.3,1.75);
 craftedSurface('verdigris',['dTeal','dTealDeep','dTealLight'],1.3,1.9);
 craftedSurface('pave',['dPave','dPaveDark'],7,2.1);
 craftedSurface('limestone',['dStone','dBase'],2,1.8);
 craftedSurface('soil',['jSoil','jBank','fSoil','fTrail'],6,2.4);
 for(const tx of [paving,sediment,dampStone,patina])tx.dispose();
 const warmPool=mat('warmPool','#ffb45c',{unlit:true,twoSided:true});
 const poolTex=texture('park-lantern-pool',128,128,(c,w,h)=>{const z=c.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.49);z.addColorStop(0,'rgba(255,184,94,.60)');z.addColorStop(.23,'rgba(255,155,69,.33)');z.addColorStop(.56,'rgba(238,115,45,.13)');z.addColorStop(1,'rgba(255,170,64,0)');c.clearRect(0,0,w,h);c.fillStyle=z;c.fillRect(0,0,w,h);});poolTex.hasAlpha=true;warmPool.diffuseTexture=poolTex;warmPool.useAlphaFromDiffuseTexture=true;warmPool.alphaMode=B.Engine.ALPHA_ADD;warmPool.alpha=.68;warmPool.disableLighting=true;
 // One batch of feathered light pools per stage. Each quad is confined to
 // the terrain (never the target sky), follows a lantern or doorway and
 // costs a fraction of the fill of another real-time point light.
 function pools(root,lamps,index){
  const p=[],ix=[],uv=[],col=[];const size=index===2?2.5:index===3?2.2:1.65;
  for(let i=0;i<lamps.length;i++){const q=lamps[i];if(q.y>3.1)continue;const r=size*(.75+Math.min(1,q.y*.26)),y=index===2?.129:.107,b=p.length/3;
   p.push(q.x-r,y,q.z-r,q.x+r,y,q.z-r,q.x+r,y,q.z+r,q.x-r,y,q.z+r);ix.push(b,b+2,b+1,b,b+3,b+2);uv.push(0,0,1,0,1,1,0,1);const a=index===2?.82:index===3?.74:.58;for(let k=0;k<4;k++)col.push(1,1,1,a);
  }if(p.length){const m=rawMesh(B,scene,root,'fw-v4-lantern-pools-'+index,warmPool,p,ix,uv,col);m.hasVertexAlpha=true;m.alphaIndex=3;}
 }
 // Baked-style contact shade under the nearest architecture and foliage
 // grounds silhouettes in the terrain without a shadow-map or light probe.
 const contactShade=mat('contactShade','#15151c',{unlit:true,twoSided:true});const shadeTex=texture('contact-occlusion',96,96,(c,w,h)=>{const d=c.createRadialGradient(w*.5,h*.5,0,w*.5,h*.5,w*.495);d.addColorStop(0,'rgba(15,12,19,.52)');d.addColorStop(.34,'rgba(15,12,19,.34)');d.addColorStop(1,'rgba(15,12,19,0)');c.clearRect(0,0,w,h);c.fillStyle=d;c.fillRect(0,0,w,h);});shadeTex.hasAlpha=true;contactShade.diffuseTexture=shadeTex;contactShade.useAlphaFromDiffuseTexture=true;contactShade.alpha=.72;
 function contactShadows(root,index,spots){const p=[],ix=[],uv=[];for(const [x,z,rx,rz] of spots){const b=p.length/3,y=index===2?.087:index===3?.091:.091;p.push(x-rx,y,z-rz,x+rx,y,z-rz,x+rx,y,z+rz,x-rx,y,z+rz);ix.push(b,b+2,b+1,b,b+3,b+2);uv.push(0,0,1,0,1,1,0,1);}const m=rawMesh(B,scene,root,'fw-v4-contact-shadows-'+index,contactShade,p,ix,uv);m.alphaIndex=1;}
 // A hand-shaped sandstone/rainforest outcrop with independent irregular
 // rings, vertex color strata and a closed top. Never a single conical prop.
 function outcrop(root,name,x,z,r,h,sx,sz,seed,key,bands,base=0){
  const rr=seeded(seed),n=compact?10:14,spire=h/r>2.5;
  const profile=spire?[[0,1],[.10,.95],[.23,.77],[.32,.69],[.45,.65],[.48,.68],[.66,.55],[.73,.49],[.80,.43],[.91,.22],[.98,.13],[1,.06]]:[[0,1],[.08,.98],[.19,.91],[.27,.94],[.32,.83],[.43,.78],[.49,.81],[.57,.66],[.64,.63],[.72,.58],[.79,.61],[.87,.43],[.95,.35],[1,.26]];
  const p=[],ix=[],uv=[],col=[],sides=Array.from({length:n},()=>.76+rr()*.43);
  const leanX=(rr()-.5)*r*.57,leanZ=(rr()-.5)*r*.43;
  for(let j=0;j<profile.length;j++){const [f,rad]=profile[j],band=bands[Math.min(bands.length-1,Math.floor(j*bands.length/profile.length))];for(let k=0;k<n;k++){
   const a=k*2*Math.PI/n,dr=r*rad*sides[k]*(.88+.15*Math.sin(k*2.3+j*.56+seed)+.08*rr()),level=base+f*h+(j===0?-.15:(rr()-.5)*h*(spire?.052:.035));
   const shade=.72+.27*(.5+.5*Math.cos(a-2.0))+.14*rr();
   p.push(x+Math.cos(a)*dr*sx+f*leanX+Math.sin(j*.7+seed)*r*.044,level,z+Math.sin(a)*dr*sz+f*leanZ+Math.cos(j*.53+seed)*r*.038);uv.push(k/n*2.7,f*3.1);col.push(clamp(band[0]*shade,0,1),clamp(band[1]*shade,0,1),clamp(band[2]*shade,0,1),1);
  }}
  for(let j=0;j<profile.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
  const top=p.length/3;p.push(x+leanX,base+h*.99,z+leanZ);uv.push(.5,1);col.push(...bands.at(-1),1);for(let k=0;k<n;k++)ix.push(top,(profile.length-1)*n+(k+1)%n,(profile.length-1)*n+k);
  // Shared ring vertices let lighting follow continuous rounded rock
  // profiles; the vertex pigment bands plus hand-painted seams preserve
  // layered sandstone rather than faceted triangles on every surface.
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
 // Smooth but irregular crown clusters replace the boxy silhouette of the
 // distant generic icospheres. Indexed vertices stay cheap and each crown
 // remains one of three pigment batches, not a new draw call per tree.
 function makeCrownBatch(root,key){
  const p=[],ix=[],uv=[],col=[],rings=compact?5:6,sides=compact?8:10;let id=0;
  return {crown(x,y,z,wx,hy,dz){const r=seeded(9201+id++*415),base=p.length/3,ph=r()*Math.PI*2,ph2=r()*Math.PI*2;
   for(let j=0;j<=rings;j++){const theta=Math.PI*j/rings,st=Math.sin(theta),ct=Math.cos(theta);for(let k=0;k<=sides;k++){const a=k/sides*Math.PI*2,wr=1+.10*Math.sin(a*3+ph)*st+.07*Math.sin(a*5+theta*2+ph2)*st,shade=.82+.12*Math.cos(a+ph)*st+.06*r();p.push(x+Math.cos(a)*st*wx*.5*wr,y+ct*hy*.5+Math.sin(a*4+ph)*hy*.035*st,z+Math.sin(a)*st*dz*.5*wr);uv.push(k/sides,1-j/rings);col.push(shade,shade,shade,1);if(j&&k){const v=base+j*(sides+1)+k;ix.push(v,v-sides-1,v-1,v-1,v-sides-1,v-sides-2);}}}
  },finish(){return rawMesh(B,scene,root,'fw-v4-organic-crowns-'+key,materials[key],p,ix,uv,col);}};
 }
 // Ragged fir silhouettes have an uneven radial skirt and drooping
 // bough tips. A single indexed batch replaces each former row of cones.
 function makeFirBatch(root,key){
  const p=[],ix=[],uv=[],col=[],sides=compact?9:13;let id=0;
  return {fir(x,z,base,h,r,phase){const pr=seeded(60013+id++*311),leanX=(pr()-.5)*r*.36,leanZ=(pr()-.5)*r*.25,tiers=compact?5:6;
   for(let j=0;j<tiers;j++){
    const f=j/(tiers-1),cy=base+h*(.25+f*.63),radius=r*(1-f*.77),height=h*(.30-f*.105),b=p.length/3;
    for(let k=0;k<=sides;k++){
     const a=k/sides*Math.PI*2+phase+j*.23,wr=1+.13*Math.sin(k*2.9+j*.87)+.07*pr(),tip=radius*wr,dy=(pr()-.5)*height*.15;
     p.push(x+leanX*f+Math.cos(a)*tip,cy+dy,z+leanZ*f+Math.sin(a)*tip);
     p.push(x+leanX*f+Math.cos(a)*tip*.60,cy+height*.40+dy*.5,z+leanZ*f+Math.sin(a)*tip*.60);
     p.push(x+leanX*f+Math.cos(a)*tip*.13,cy+height,z+leanZ*f+Math.sin(a)*tip*.13);
     uv.push(k/sides,0,k/sides,.42,k/sides,1);const shade=.74+.22*pr();for(let n=0;n<3;n++)col.push(shade+(n*.025),shade+(n*.025),shade+(n*.025),1);
     if(k){const v=b+k*3;ix.push(v,v-3,v+1,v+1,v-3,v-2,v+1,v-2,v+2,v+2,v-2,v-1);}
    }
   }
  },finish(){materials[key].backFaceCulling=false;return rawMesh(B,scene,root,'fw-v4-ragged-firs-'+key,materials[key],p,ix,uv,col);}};
 }
 // Wide irregular specular streak groups sit on the water plane. A subtle
 // vertex alpha and animated ripple texture preserve the hand-lit reflection
 // impression without introducing another render target on mobile.
 function reflectionPatch(root,name,points,key,seed){
  const r=seeded(seed),p=[],uv=[],ix=[],col=[];for(const [x,z,w,d,count] of points)for(let i=0;i<count;i++){
   const xx=x+(r()-.5)*w,zz=z+(r()-.5)*d,q=.20+r()*1.20,th=.035+r()*.085,a=.12+r()*.40,v=p.length/3;
   p.push(xx-q,.092,zz,xx+q,.092,zz,xx+q*.88,.092,zz+th,xx-q*.75,.092,zz+th);uv.push(0,0,1,0,1,1,0,1);ix.push(v,v+2,v+1,v,v+3,v+2);for(let j=0;j<4;j++)col.push(.75+r()*.20,.80+r()*.14,.90+r()*.10,a);
  }const m=rawMesh(B,scene,root,name,materials[key],p,ix,uv,col);m.hasVertexAlpha=true;return m;
 }
 function lantern(g,lamps,x,y,z,key='jTrim',sh=.9){
  g.rod(key,[x,y,z],[x,y+sh*1.62,z],.055,6);g.tube(key,x,y+sh*.08,z,.18*sh,.16*sh,8);
  g.box('landLamp',x,y+sh*1.74,z,.20*sh,.30*sh,.20*sh);g.tube(key,x,y+sh*1.93,z,.18*sh,.12*sh,6,.15);
  g.box(key,x,y+sh*1.56,z,.27*sh,.08*sh,.27*sh);lamps.push(new V(x,y+sh*1.74,z));
 }
 function jungle(){
  const root=landRoots[1]=new B.TransformNode('fw-v4-adventureland',scene),g=group(root),lamps=lampPoints[1]=[],fronds=makeLeafBatch(root,'jFrond'),lightFronds=makeLeafBatch(root,'jFrondLight'),leafCards=makeLeafCards(root),crowns=Object.fromEntries(['jCanopyDeep','jCanopy','jCanopyLight'].map(k=>[k,makeCrownBatch(root,k)]));
  g.box('jSoil',0,-.55,35,150,1.0,132);g.box('jBank',0,-.06,62,136,.17,72);
  const jRiver=[[2,-15,25],[3,2,21],[-1,15,16],[0,28,12],[1,40,14],[0,53,16]];waterRibbon(root,'fw-v4-jungle-river',jRiver,'jWater',.06);riverBounds[1]=[...jRiver.map(([x,z,r])=>new V(x-r,.06,z)),...jRiver.slice().reverse().map(([x,z,r])=>new V(x+r,.06,z))];
  const bands=[[.46,.59,.56],[.40,.53,.53],[.58,.68,.62],[.39,.55,.56],[.52,.66,.62],[.63,.73,.65]];
  const cliffParts=[[-22,53,12,11.1,1,.72,556],[-9,52,11.5,10.1,1,.82,557],[5,54,11.6,11.7,1,.78,558],[20,54,13,13,1,.83,559],[-27,39,8.1,9.4,1,.83,563],[24,43,8.7,9.3,1.1,.75,555],[-13.5,42,6.4,10.5,1,.70,567],[13,44,6.4,11,1.2,.78,575],[1,59,17,12,1.2,.68,509]];
  for(let i=0;i<cliffParts.length;i++){const a=cliffParts[i];outcrop(root,'fw-v4-rainforest-strata-'+i,...a,'jRock',bands);}
  // Two cascades split by dark ledges. The luminous falling water flows
  // down its authored curved profile, so it reads at both viewport ratios.
  outcrop(root,'fw-v4-cascade-centre-rock',0,47,11.9,11.0,1.17,.62,185,'jRock',bands);g.box('jCliff',0,4.7,45.7,16.5,9.4,8.7);
  for(let i=0;i<12;i++){const x=-12+i*2.3;g.ell(i%3?'jCliff':'jStoneDark',x,9.8+rand()*.42,39.2,2.8+rand(),.84+rand()*.6,1.5+rand());if(i%2===0)g.canopy('jMoss',x,10.3,39,2.75,.60,1.44);}
  // Keep the cascade as atmospheric background water, not the whole vista.
  waterfall(root,'fw-v4-main-cascade-east',2.7,5.35,[[10.2,38.6,.96,0],[9.7,38.05,1,0],[8.8,37.7,.97,.1],[6.8,37.25,.89,.16],[4.2,36.4,.94,.1],[2.0,35.4,1,.24],[.43,33.7,1.24,.28]]);
  waterfall(root,'fw-v4-side-cascade',7.2,2.25,[[8.2,37.7,.95,0],[7.8,37.3,.92,0],[5.3,36.5,.84,-.1],[3.2,35.6,.93,0],[.42,33.6,1.4,.2]]);
  foam(root,2.5,.73,33.2,7.0,1.35);foam(root,7.4,.52,32.9,3.5,1.10);foam(root,3.6,.36,29.1,6.0,.52);
  // Cache animation is confined to the visible lower-left cascade strip;
  // the bridge and ship occlude the upper/right falls in this camera.
  fallBounds[1]=[{a:new V(-.6,.35,33.9),b:new V(1.65,5.6,37.35)}];
  // Rocks and multi-tiered forest silhouettes around the water's edge.
  for(let i=0;i<(compact?35:66);i++){const side=i%2?1:-1,x=side*(13.0+rand()*22),z=4+rand()*48,y=.3+rand()*.95;g.ell(i%3?'jCliff':'jStoneDark',x,y,z,2+rand()*4,.7+rand()*2,2+rand()*3);if(i%2===0)g.canopy('jMoss',x+.3,y+.72,z,2.7,.96,1.87);}
  for(let i=0;i<(compact?32:54);i++){const side=i%2?-1:1,z=2+rand()*37,x=side*(12.5+rand()*17);g.canopy(i%3?'jFern':'jCanopyDeep',x,.45+rand()*.8,z,1.9+rand()*1.5,1.0+rand(),1.2+rand()*1.6);}
  for(let i=0;i<(compact?21:33);i++){const x=-13+rand()*29,z=18+rand()*14;g.box('jGlint',x,.078,z,.18+rand()*1.7,.004,.10+rand()*.10);}
  function broad(x,z,base,h,r,idx){const lean=(rand()-.5)*.7,near=base<2&&z<35;
    if(near){const phase=idx*.83,offZ=Math.sin(phase)*r*.19,p0=[x,base,z],p1=[x+lean*.28,base+h*.26,z+offZ*.35],p2=[x+lean*.60,base+h*.47,z+offZ*.85],p3=[x+lean,base+h*.69,z+offZ];g.rod('jTrunk',p0,p1,.17+r*.10,7);g.rod('jTrunk',p1,p2,.13+r*.075,7);g.rod('jTrunk',p2,p3,.10+r*.063,7);
      for(let j=0;j<3;j++){const a=phase+j*2.09;g.rod('jTrunk',[x+Math.cos(a)*r*.58,base+.13,z+Math.sin(a)*r*.58],[x,base+.53,z],.075+r*.025,5);}
      for(let j=0;j<2;j++){const a=phase+j*2.65;g.rod('jTrunk',p2,[x+lean+Math.cos(a)*r*.55,base+h*.77,z+offZ+Math.sin(a)*r*.43],.066+r*.025,6);}
    }else g.rod('jTrunk',[x,base,z],[x+lean,base+h*.65,z],.13+r*.09,7);
    const tiers=compact?3:5;for(let k=0;k<tiers;k++){const a=k*2*Math.PI/tiers+idx*.47,r1=r*(.42+.13*rand()),ox=Math.cos(a)*r1,oz=Math.sin(a)*r1;const key=k%3===0?'jCanopyDeep':k%3===1?'jCanopy':'jCanopyLight';crowns[key].crown(x+ox+lean,base+h*(.66+rand()*.26),z+oz,r*(1.40+rand()*.5),h*(.34+rand()*.12),r*(1.47+rand()*.45));}
    crowns.jCanopy.crown(x+lean*.7,base+h*.91,z,r*1.63,h*.43,r*1.62);if(near){for(let j=0;j<3;j++){const a=j*Math.PI*2/3+idx*.53;leafCards.branch(x+lean+Math.cos(a)*r*.65,base+h*.72,z+Math.sin(a)*r*.62,r*1.30,h*.31,a+Math.PI/2);}}if(base<4&&idx%3===0){g.rod('jTrunk',[x,base+h*.36,z],[x-r*.62,base+h*.65,z+r*.27],.09,5);crowns.jCanopyDeep.crown(x-r*.75,base+h*.59,z+r*.55,r*1.45,h*.35,r*1.27);}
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
  ruin(-21.7,31,.68);ruin(24.0,35,.58);
  for(let j=0;j<17;j++){const z=8+j*.81,x=-12.8-.12*j;g.box('jPlank',x,.36,z,2.45,.16,.77,.10);if(j%4===0){g.rod('jPlank',[x+1.05,0,z],[x+1.05,1.30,z],.09,7);g.rod('jPlank',[x-1.05,0,z],[x-1.05,1.30,z],.09,7);if(j<16){g.rod('jTrim',[x+1.05,1.1,z],[x+.57,1.1,z+3.2],.065,6);g.rod('jTrim',[x-1.05,1.1,z],[x-1.53,1.1,z+3.2],.065,6);}}}
  for(const [x,z] of [[-13,12],[-18,8],[-31,24],[15,13],[24,9],[34,22],[-16,33],[21,39]])lantern(g,lamps,x,0,z,'jTrim',.82);
  // Distinct giant banana fan plants, long creepers and a second moss
  // canopy depth layer make the rainforest read as more than round trees.
  for(const side of [-1,1])for(let i=0;i<(compact?8:13);i++){
   const x=side*(15.4+i*1.6),z=14+(i%4)*5.1,base=.18,phase=i*.84+side*.44;
   for(let j=0;j<5;j++){const a=phase+j*1.31,len=1.45+(j%3)*.34,pts=[];for(let k=0;k<=6;k++){const u=k/6;pts.push([x+Math.cos(a)*len*u,base+Math.sin(Math.PI*u*.84)*(1.15+(j%2)*.30),z+Math.sin(a)*len*u]);}lightFronds.leaf(pts,.29+(j%2)*.075,[-Math.sin(a),Math.cos(a)]);}
   if(i%3===0)g.rod('jTrunk',[x,0,z],[x+.12,1.8,z],.045,5);
  }
  for(let i=0;i<(compact?8:15);i++){
   const x=-12.4+i*(24.8/(compact?7:14)),z=38.9+.3*Math.cos(i*1.3);if(Math.abs(x)<6.3||x>9)continue;const h=9.8-(i%3)*.6,len=1.2+(i%4)*.48;let prev=[x,h,z];
   for(let k=1;k<=5;k++){const f=k/5,pt=[x+Math.sin(k*.65+i)*.22,h-len*f,z-.33*f];g.rod('jMoss',prev,pt,.027,4);if(k%2===1)fronds.leaf([prev,[pt[0]+.21,pt[1]+.11,pt[2]-.2],[pt[0]+.27,pt[1]-.24,pt[2]-.24]],.13,[1,0]);prev=pt;}
  }
  // Foreground understory and smaller palm/bamboo silhouettes frame the
  // visitor's view. Leaf stems layer under the larger broadleaf crowns.
  for(const side of [-1,1])for(let i=0;i<(compact?7:12);i++){
   const x=side*(15.4+i*.89),z=5+(i%4)*3.7,base=.12;
   for(let j=0;j<7;j++){const a=j*Math.PI*2/7+i*.45,len=1.6+(j%3)*.28,pts=[];for(let k=0;k<=5;k++){const f=k/5;pts.push([x+Math.cos(a)*len*f,base+Math.sin(Math.PI*f*.78)*(.85+len*.25),z+Math.sin(a)*len*f]);}(j%3?fronds:lightFronds).leaf(pts,.19+(j%2)*.05,[-Math.sin(a),Math.cos(a)]);}
   if(i%2===0){const h=3.0+(i%3)*.44;g.rod('jMoss',[x,0,z],[x+.22,h,z+.14],.035,5);for(let j=0;j<4;j++){const a=j*1.7+i,len=.7+(j%2)*.30;fronds.leaf([[x,j*h/4+.6,z],[x+Math.cos(a)*len*.55,j*h/4+.88,z+Math.sin(a)*len*.55],[x+Math.cos(a)*len,j*h/4+.50,z+Math.sin(a)*len]],.105,[-Math.sin(a),Math.cos(a)]);}}
  }
  for(const x of [-10.8,10.8]){g.box('jPlank',x,.30,16.6,4.2,.14,2.3);for(const side of [-1,1]){g.rod('jPlank',[x+side*1.7,-.1,15.65],[x+side*1.7,1.1,15.65],.09,7);g.rod('jTrim',[x+side*1.7,.85,15.65],[x+side*1.7,.85,17.5],.060,6);}lantern(g,lamps,x+1.6,.44,17.4,'jTrim',.66);}
  buildAdventureIsleVista({B,scene,root,g,lamps,compact,materials,rawMesh,outcrop,lantern,reflectionPatch});
  reflectionPatch(root,'fw-v4-waterfall-shimmer',[[-2,26,8.2,15,compact?30:54],[4,29,6,12,compact?20:38],[11,30,3.0,10,compact?10:22]],'jGlint',9881);
  g.finish();fronds.finish();lightFronds.finish();for(const v of Object.values(crowns))v.finish();leafCards.finish();contactShadows(root,1,[[-21.7,31,4.5,3.1],[24,35,4.0,2.6],[-18,13,3.9,2.7],[18,13,3.5,2.8],[-26,17,5,3.8],[27,18,4.4,3.4]]);pools(root,lamps,1);return root;
 }
 function discovery(){
  const root=landRoots[2]=new B.TransformNode('fw-v4-discoveryland',scene),g=group(root),lamps=lampPoints[2]=[];
  g.box('dDark',0,-.45,34,154,.83,150);g.box('dPave',0,-.03,36,108,.095,81);
  // A giant ribbed Paris Space Mountain-inspired copper/verdigris cone,
  // with radial structural ribs, amber portholes and launch cannon.
  const cx=-5.2,cz=43,r=13.0;const low=compact?28:40;
  g.tube('dPaveDark',cx,.015,cz,r+5.0,.05,low);g.tube('dPave',cx,.047,cz,r+3.5,.046,low);g.tube('dCopperDeep',cx,.071,cz,r+2.3,.040,low);g.tube('dPave',cx,.092,cz,r+1.5,.045,low);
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
  // Bronze embossed panels and interrupted ribs articulate the authentic
  // Paris observatory's industrial shell; tiny gilded rivets catch uplight.
  for(let i=0;i<sectors;i++){
   const a=(i+.5)*Math.PI*2/sectors,xx=Math.cos(a),zz=Math.sin(a);
   for(const j of [1,4,7]){
    const [r1,y]=roofProfile[j],[r2,yy]=roofProfile[j+1],yaw=Math.PI/2-a;
    const rr=mix(r1,r2,.36),ry=mix(y,yy,.36);
    g.rod('dCopperDeep',[cx+xx*(r1+.035),y+.04,cz+zz*(r1+.035)],[cx+xx*(r2+.035),yy+.04,cz+zz*(r2+.035)],.040,5);
    if(i%2===0){g.box('dCopperLight',cx+xx*(rr+.06),ry+.05,cz+zz*(rr+.06),.30,.12,.075,yaw);g.ell('dGoldLight',cx+xx*(rr+.09),ry+.118,cz+zz*(rr+.09),.09,.10,.09);}
   }
  }
  // Circumferential brass rings emphasizing the Belle Époque engineering.
  for(const j of [0,2,4,7,9]){const [radius,y]=roofProfile[j];g.tube('dCopperLight',cx,y+.035,cz,radius+.09,.085,low);for(let k=0;k<sectors;k++){const a=k*2*Math.PI/sectors;g.ell('dGold',cx+(radius+.09)*Math.cos(a),y+.094,cz+(radius+.09)*Math.sin(a),.10,.12,.10);}}
  g.tube('dCopperDeep',cx,10.43,cz,1.07,.61,16);g.tube('dGold',cx,10.81,cz,1.18,.18,16);g.tube('dTealLight',cx,11.18,cz,.78,.51,16,.36);g.tube('dGold',cx,11.62,cz,.22,.28,10);g.ell('dGoldLight',cx,11.9,cz,.19,.26,.19);
  // Layered steampunk entrance beneath the great ribbed cone.
  const ez=cz-r-.34;g.box('dIron',cx,1.15,ez,5.4,2.30,2.1);g.box('dBrass',cx,2.24,ez-.24,5.9,.25,2.24);g.box('dCopperDeep',cx,2.52,ez-.25,5.42,.37,2.18);
  for(const side of [-1,1]){for(let j=0;j<3;j++){const px=cx+side*(1.17+j*.47);g.rod('dGold',[px,.15,ez-1.14],[px,2.12,ez-1.14],.057,7);}g.tube('dCopperLight',cx+side*2.58,1.15,ez-1.2,.29,2.25,9);g.canopy('dGoldLight',cx+side*2.58,2.40,ez-1.2,.28,.34,.22);lamps.push(new V(cx+side*2.58,2.40,ez-1.2));}
  g.box('dDark',cx,1.1,ez-1.1,2.2,1.91,.18);for(let j=0;j<12;j++){const a=j*Math.PI/12,b=(j+1)*Math.PI/12;g.rod('dGold',[cx+1.15*Math.cos(a),1.55+.80*Math.sin(a),ez-1.25],[cx+1.15*Math.cos(b),1.55+.80*Math.sin(b),ez-1.25],.063,6);}
  const signTex=texture('discovery-sign',256,64,(c,w,h)=>{c.fillStyle='#29252a';c.fillRect(0,0,w,h);c.strokeStyle='#e9bd72';c.lineWidth=3;c.strokeRect(3,3,w-6,h-6);c.font='bold 23px Georgia, serif';c.fillStyle='#f6ce8a';c.textAlign='center';c.textBaseline='middle';c.fillText('SPACE MOUNTAIN',w/2,h/2);});const signMat=mat('dSign','#d5b489',{emissive:'#5e452a',twoSided:true});signMat.diffuseTexture=signTex;rawMesh(B,scene,root,'fw-v4-space-mountain-plaque',signMat,[cx-2.36,2.27,ez-1.403,cx+2.36,2.27,ez-1.403,cx+2.36,2.83,ez-1.403,cx-2.36,2.83,ez-1.403],[0,1,2,0,2,3],[0,0,1,0,1,1,0,1]);
  // Radial structures and huge copper cannon running up the side of the dome.
  const A=[-22,1.7,29],E=[-9,8.82,39],axis=E.map((x,i)=>x-A[i]),pt=f=>A.map((x,i)=>x+axis[i]*f);
  g.rod('dIron',A,E,.77,14);g.rod('dTealDeep',pt(.04),pt(.97),.61,14);g.rod('dBrass',pt(.14),pt(.92),.64,12);
  for(let j=0;j<12;j++){const f=.05+j*.08;g.rod(j%3===0?'dGold':'dCopperDeep',pt(f),pt(f+.025),.87,compact?12:16);}
  g.rod('dCopperLight',pt(.92),pt(1.055),.78,18);g.rod('dDark',pt(1.04),pt(1.07),.59,18);g.rod('dGold',pt(1.056),pt(1.068),.84,18);
  for(let j=0;j<6;j++){const P=pt(.05+j*.14);g.rod('dIron',[P[0],0,P[2]],[P[0],P[1]-.14,P[2]],.18,8);g.rod('dCopperLight',[P[0]-1.1,0,P[2]+.65],[P[0],P[1]-.12,P[2]],.096,7);g.rod('dCopperLight',[P[0]+1.2,0,P[2]-.65],[P[0],P[1]-.12,P[2]],.096,7);}
  // More believable bronze cannon machinery: layered parallel conduits,
  // flanged collar bolts and sturdy lower frame rather than a plain tube.
  const length=Math.hypot(axis[0],axis[1],axis[2]),side=[axis[2]/Math.hypot(axis[0],axis[2]),0,-axis[0]/Math.hypot(axis[0],axis[2])];
  for(const sign of [-1,1]){
   const a=pt(.06),b=pt(.93),offset=sign*.92;for(const zOffset of [-.26,.22])g.rod(zOffset>0?'dCopperLight':'dTealDeep',[a[0]+side[0]*offset,a[1]+zOffset,a[2]+side[2]*offset],[b[0]+side[0]*offset,b[1]+zOffset,b[2]+side[2]*offset],.085,7);
   for(let j=0;j<7;j++){const p=pt(.12+j*.117);g.rod('dGold',[p[0]+side[0]*offset,p[1]-.27,p[2]+side[2]*offset],[p[0]+side[0]*.52*sign,p[1]-.27,p[2]+side[2]*.52*sign],.063,6);}
  }
  for(let j=0;j<5;j++){const f=.10+j*.19,p=pt(f);for(let n=0;n<(compact?4:6);n++){const a=n*Math.PI*2/(compact?4:6);g.ell('dGoldLight',p[0]+side[0]*Math.cos(a)*.88,p[1]+Math.sin(a)*.88,p[2]+side[2]*Math.cos(a)*.88,.09,.09,.09);}}
  for(let j=0;j<3;j++){const p=pt(.06+j*.21);g.box('dCopperDeep',p[0],.15,p[2],2.0,.30,1.25,.44);g.box('dGold',p[0],.30,p[2],1.85,.055,1.18,.44);}
  // Rail-like launch gantry and illuminated entrance plinth.
  for(let j=0;j<16;j++){const f=j/15,P=pt(f*.66);g.box('dWood',P[0],P[1]-.69,P[2],1.8,.14,.61,.47);}
  g.rod('dBrass',[A[0]-.6,A[1]-.53,A[2]+.3],[pt(.66)[0]-.6,pt(.66)[1]-.53,pt(.66)[2]+.3],.075,7);g.rod('dBrass',[A[0]+.6,A[1]-.53,A[2]-.3],[pt(.66)[0]+.6,pt(.66)[1]-.53,pt(.66)[2]-.3],.075,7);
  // Smaller Victorian industrial outbuildings, brass lantern fences and orrery.
  function pavilion(x,z,w,d,h){const front=z-d*.5;g.box('dStone',x,h*.5,z,w,h,d);g.box('dCopperDeep',x,h+.12,z,w+.15,.24,d+.18);g.roof('dTealDeep',x,h+.24,z,w+.25,1.20,d+.18);g.box('dDark',x,.23,front-.065,w+.12,.42,.15);g.box('dBrass',x,h*.79,front-.08,w+.13,.11,.17);g.box('dGold',x,h*.90,front-.12,w+.20,.095,.18);
   for(let j=0;j<5;j++){const px=x+(j-2)*w*.22;g.box('dCopperDeep',px,h*.48,front-.095,.18,h*.70,.22);g.box('dGold',px,h*.82,front-.18,.29,.10,.22);}
   for(let j=0;j<4;j++){const px=x+(j-1.5)*w*.22;g.box('dIron',px,h*.49,front-.14,.68,1.18,.13);g.box('dBrass',px,h*.49,front-.235,.54,.98,.12);g.box(j%3?'dGlass':'dGlassBlue',px,h*.49,front-.31,.42,.78,.065);g.box('dIron',px,h*.49,front-.354,.032,.78,.03);g.box('dIron',px,h*.49,front-.36,.42,.032,.028);g.box('dGold',px,h*.49-.53,front-.31,.76,.105,.17);lamps.push(new V(px,h*.49,front-.34));}
   // Side elevations are equally modeled because the oblique balcony
   // camera sees the end faces of the closest wing pavilions.
   for(const side of [-1,1]){const sx=x+side*w*.5;g.box('dDark',sx+side*.065,.23,z,.15,.42,d+.12);g.box('dGold',sx+side*.075,h*.9,z,.16,.095,d+.17);
    for(let j=0;j<3;j++){const wz=z+(j-1)*d*.28;g.box('dCopperDeep',sx+side*.085,h*.48,wz,.19,h*.70,.14);g.box('dIron',sx+side*.12,h*.49,wz+d*.11,.13,1.09,.61);g.box('dBrass',sx+side*.23,h*.49,wz+d*.11,.12,.92,.51);g.box('dGlass',sx+side*.31,h*.49,wz+d*.11,.06,.74,.39);g.box('dIron',sx+side*.35,h*.49,wz+d*.11,.028,.74,.033);g.box('dIron',sx+side*.35,h*.49,wz+d*.11,.028,.033,.39);}
   }
   // A curved metallic hood over the middle bay and finial ridge.
   g.box('dCopperLight',x,h*.79,front-.43,w*.51,.17,.85);g.box('dCopperDeep',x,h*.87,front-.43,w*.55,.11,.94);for(const side of [-1,1]){g.rod('dGold',[x+side*w*.24,h*.70,front-.10],[x+side*w*.24,h*.77,front-.80],.047,6);g.ell('dGold',x+side*w*.42,h+.31,front-.05,.20,.32,.20);lantern(g,lamps,x+side*w*.48,0,front-.5,'dLampStand',.88);}
   g.rod('dGold',[x-w*.5,h+.25,front-.10],[x,h+1.36,front-.10],.041,5);g.rod('dGold',[x+w*.5,h+.25,front-.10],[x,h+1.36,front-.10],.041,5);
  }
  pavilion(17.4,39,6.6,5.3,2.8);pavilion(25,43,5.3,3.8,2.3);pavilion(-28,35,5.4,4,2.5);pavilion(35,50,7.3,5.1,3.0);pavilion(-35,46,6.3,4.4,2.7);
  for(let j=0;j<7;j++){const x=31+j*2.4,z=29+(j%2)*.9;g.tube('dIron',x,.59,z,.12,1.18,7);g.ell('dGold',x,1.21,z,.22,.22,.22);if(j<6){g.rod('dBrass',[x,.86,z],[x+2.4,.86,29+((j+1)%2)*.9],.051,6);g.rod('dIron',[x,.38,z],[x+2.4,.38,29+((j+1)%2)*.9],.043,6);}}
  for(let j=0;j<10;j++){const x=-37+j*7.1,z=14+(j%3)*3.2;g.tube('dStone',x,.12,z,1.06,.21,12);g.canopy('jCanopyDeep',x,.35,z,1.85,.69,1.61);g.canopy('jCanopyLight',x+.25,.68,z,1.20,.73,1.05);}
  const ox=18.5,oz=26.0,oy=3.8;g.tube('dCopperDeep',ox,.55,oz,1.45,1.1,16,.8);g.tube('dBrass',ox,1.44,oz,.50,.74,12,.8);g.rod('dGold',[ox,1.62,oz],[ox,oy,oz],.15,8);g.ell('dTealLight',ox,oy,oz,1.7,1.7,1.7);const rotor=animated.orrery=new B.TransformNode('fw-v4-orrery-rotor',scene);rotor.parent=root;rotor.position.set(ox,oy,oz);const rg=group(rotor);rg.ell('dGoldLight',1.8,.38,-.15,.28,.27,.28);
  for(let j=0;j<28;j++){const a=j*Math.PI/14,b=(j+1)*Math.PI/14;rg.rod('dGold',[2.05*Math.cos(a),.68*Math.sin(a),1.35*Math.sin(a)],[2.05*Math.cos(b),.68*Math.sin(b),1.35*Math.sin(b)],.065,6);}rg.finish();for(const m of rotor.getChildMeshes())m.unfreezeWorldMatrix();
  for(const [x,z] of [[-25,16],[-17,21],[-9,22],[0,23],[9,21],[16,17],[25,15],[29,29],[-33,28],[-14,30]])lantern(g,lamps,x,0,z,'dLampStand',.92);
  // A rich foreground promenade frames the observatory: a shallow
  // inlaid medallion, copper rail, cast pillars, fountain and planters.
  const px=3,pz=11.5;
  g.tube('dCopperDeep',px,.045,pz,8.1,.10,compact?30:42);g.tube('dBrass',px,.105,pz,7.95,.035,compact?30:42);g.tube('dPaveDark',px,.134,pz,7.60,.039,compact?30:42);g.tube('dGold',px,.16,pz,4.65,.019,compact?24:36);g.tube('dTealDeep',px,.181,pz,4.43,.026,compact?24:36);g.tube('dCopperLight',px,.203,pz,1.34,.030,18);
  for(let k=0;k<12;k++){const a=k*Math.PI/6,gx=px+Math.cos(a)*5.95,gz=pz+Math.sin(a)*5.95;g.box(k%3?'dCopperLight':'dTealLight',gx,.159,gz,1.48,.025,.20,-a);g.box('dGold',px+Math.cos(a)*7.22,.158,pz+Math.sin(a)*7.22,.30,.02,.13,-a);}
  // Original celestial compass mosaic in the forecourt; hand-inlaid
  // bronze and oxidized green triangular rays (not a copied emblem).
  for(const [key,parity] of [['dGold',0],['dCopperLight',1]]){
   const p=[],ix=[],uv=[];for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+(parity===0?.16:-.16),r=k%2===0?3.60:2.35,n=p.length/3;p.push(px,.225,pz,px+Math.cos(a)*r,.225,pz+Math.sin(a)*r,px+Math.cos(b)*r*.55,.225,pz+Math.sin(b)*r*.55);ix.push(n,n+2,n+1);uv.push(.5,.5,1,.5,.7,.6);}rawMesh(B,scene,root,'fw-v4-bronze-compass-'+key,materials[key],p,ix,uv);
  }
  for(const side of [-1,1]){
   const x=px+side*9.4;g.box('dStone',x,.48,9.8,3.7,.95,6.8);g.box('dCopperDeep',x,.97,9.8,3.91,.18,7.0);g.box('dGold',x,1.06,9.8,4.02,.045,7.08);
   for(let j=0;j<5;j++)g.canopy(j%2?'jCanopyLight':'jCanopy',x,.96,7.1+j*1.35,2.75,1.37,1.68);
   for(let j=0;j<9;j++){const z=6.9+j*.67;g.ell(j%3?'dFlowerCoral':'dFlowerViolet',x-side*1.24,1.12,z,.20,.18,.20);g.ell('dFlowerLeaf',x-side*1.05,1.04,z+.11,.24,.13,.20);if(j%3===0)g.ell('dGoldLight',x-side*1.24,1.20,z,.07,.06,.07);}
   for(let k=0;k<4;k++){const x1=px+side*(12.1+k*2.65),z=15.0+k*.66;g.tube('dIron',x1,.55,z,.12,1.10,7);g.ell('dGold',x1,1.13,z,.20,.20,.20);if(k<3){const next=x1+side*2.65;g.rod('dGold',[x1,.83,z],[next,.83,z+.66],.053,6);g.rod('dIron',[x1,.32,z],[next,.32,z+.66],.04,5);g.rod('dBrass',[x1,.35,z],[next,.81,z+.66],.027,5);g.rod('dBrass',[x1,.81,z],[next,.35,z+.66],.027,5);}}lantern(g,lamps,x+side*1.1,1.02,7.0,'dLampStand',1.10);lantern(g,lamps,x+side*1.1,1.02,12.3,'dLampStand',.96);
  }
  // Secondary elevated brass-trim machinery gives a layered skyline,
  // leaving the major cone recognizable rather than cluttering the sky.
  for(const [x,z,h] of [[-37,42,4.2],[27,39,3.8]]){g.tube('dCopperDeep',x,.36,z,1.12,.72,12,.82);g.tube('dTealDeep',x,h*.53,z,.87,h*.78,14);for(const f of [.22,.53,.82])g.tube('dBrass',x,h*f,z,.94,.11,14);g.tube('dCopperDeep',x,h*.96,z,.92,.60,14,.70);g.tube('dGold',x,h*1.06,z,.62,.12,12);g.tube('dTealLight',x,h*1.17,z,.45,.83,12,.18);g.ell('dGoldLight',x,h*1.29,z,.16,.16,.16);lamps.push(new V(x,h*1.29,z));}
  // Wing pavilions and topiary on both outer approaches mask the flat
  // out-of-bounds horizon without reducing the central target sky.
  pavilion(-42,27,6.8,5.8,3.8);pavilion(44,31,7.0,5.2,3.6);
  for(const side of [-1,1])for(let i=0;i<8;i++){const x=side*(26.5+i*3.8),z=47+(i%3)*2.2,h=1.9+(i%4)*.35;g.canopy('jDark',x,h*.52,z,5.0,h,3.6);g.canopy('jCanopyDeep',x+.35,h*.85,z,3.7,h*.78,3.0);}
  for(const side of [-1,1]){
   for(let k=0;k<5;k++){const x=side*(26+k*3.8),z=9+k*.90;g.box('dStone',x,.24,z,3.45,.48,1.48,.10*side);g.box('dCopperDeep',x,.49,z,3.61,.15,1.60,.10*side);g.canopy('jCanopy',x,.82,z,3.34,1.15,1.48);g.canopy('jCanopyLight',x+.35,1.04,z,2.52,.86,1.14);}
   for(let k=0;k<3;k++){const x=side*(25+k*8.0),z=8+k*.9,sh=1.14;lantern(g,lamps,x,.0,z,'dLampStand',sh);g.rod('dBrass',[x,.48,z],[x,1.73,z],.075,7);g.rod('dGold',[x,1.65,z],[x+side*.63,1.65,z],.05,6);g.ell('dGlass',x+side*.63,1.59,z,.22,.34,.22);lamps.push(new V(x+side*.63,1.59,z));}
  }
  // Small bushes and low silhouettes frame the lower third.
  for(let i=0;i<(compact?23:39);i++){const x=-45+rand()*90,z=50+rand()*24;g.canopy('jDark',x,1.8,z,3.0+rand()*3.2,2.6+rand()*2.2,2.0+rand()*2.2);}
  g.finish();contactShadows(root,2,[[cx,cz,14.9,14],[-6.4,9.8,2.7,4.6],[12.4,9.8,2.7,4.6],[17.4,39,4.2,4.0],[25,43,3.6,2.9],[-28,35,3.7,3.0],[35,50,5,3.5],[-35,46,4.3,3.0],[-42,27,4.9,4.0],[44,31,4.9,3.7]]);pools(root,lamps,2);return root;
 }
 function frontier(){
  const root=landRoots[3]=new B.TransformNode('fw-v4-frontierland',scene),g=group(root),lamps=lampPoints[3]=[],firs=[makeFirBatch(root,'fPine'),makeFirBatch(root,'fPineLight')],brush=makeLeafBatch(root,'fGrass');
  g.box('fSoil',0,-.55,35,150,1.0,133);
  const westernRiver=[[4,-15,30],[4,0,26],[2,14,23],[-2,25,17],[-4,34,15],[0,43,13],[7,53,11]];waterRibbon(root,'fw-v4-rivers-of-far-west',westernRiver,'fRiver',.07);riverBounds[3]=[...westernRiver.map(([x,z,r])=>new V(x-r,.07,z)),...westernRiver.slice().reverse().map(([x,z,r])=>new V(x+r,.07,z))];
  const bands=[[.62,.39,.26],[.83,.54,.33],[.78,.48,.30],[.92,.64,.40],[.65,.42,.27],[.91,.68,.45],[.71,.47,.32]];
  const masses=[[-43,65,13,7.3,1.2,.88,76],[-29,60,17,7.8,1.2,.78,44],[-15,67,14,7.6,1,.65,47],[2,59,15,9.8,1,.88,48],[12,52,13.0,12.5,1,.80,82],[19.5,55,9.2,15.3,.85,.9,39],[9.3,55,6.6,17.2,.77,.94,22],[14.4,48,5.1,19.6,.57,.72,35],[20.9,49,4.8,15.4,.64,.78,41],[4.1,48,4.8,11.8,.88,.95,51],[25.4,56,12,9.5,.98,.76,58],[34.4,64,15,8.5,1.1,.72,63],[-1.4,47,5.6,10.4,.82,.72,65],[-28,44,8.5,4.6,1.2,.75,68],[44,67,13.5,6.4,1.2,.84,74],[22,43,2.4,5.7,.83,.86,88],[8.2,40,4.0,4.9,1.05,.70,91]];
  for(let i=0;i<masses.length;i++)outcrop(root,'fw-v4-sandstone-strata-'+i,...masses[i],'fCliff',bands);
  for(let i=0;i<(compact?32:55);i++){const side=i%2?-1:1,z=2+rand()*42,x=side*(18+rand()*28),y=.22+rand()*.8;g.canopy(i%3?'fRock':'fShore',x,y,z,2+rand()*3.5,.7+rand()*2.3,1.8+rand()*3);if(i%3===0)g.canopy('fGrass',x+.35,y+.48,z,1.7,.8,1.45);}
  for(let i=0;i<(compact?30:55);i++){const side=i%2?-1:1,z=7+rand()*35,x=side*(15.9+rand()*15);g.canopy(i%4?'fGrass':'fPine',x,.5+rand()*.46,z,1.3+rand()*1.5,.57+rand()*.7,1.8+rand());}
  // Big Thunder trestle and mine shaft at the foot of the amber mountains.
  const railPath=[[-38,1.3,35],[-29,1.65,36],[-20,1.8,37],[-12,2.0,38],[-7,2.3,41],[-2,2.8,43],[3,3.3,45],[7,4.0,46],[11,4.6,47],[15,5.0,49],[18,5.25,52],[22,4.7,55],[27,3.8,58],[33,2.2,60],[42,1.0,67]];
  for(let i=0;i<railPath.length-1;i++){const A=railPath[i],C=railPath[i+1],dx=C[0]-A[0],dz=C[2]-A[2],s=Math.hypot(dx,dz),nx=-dz/s,nz=dx/s;
    for(const side of [-1,1])g.rod('fWoodLight',[A[0]+side*nx*.58,A[1],A[2]+side*nz*.58],[C[0]+side*nx*.58,C[1],C[2]+side*nz*.58],.075,6);
    for(let j=0;j<6;j++){const f=j/6,x=mix(A[0],C[0],f),y=mix(A[1],C[1],f),z=mix(A[2],C[2],f);g.rod('fWoodDark',[x+nx*.78,y-.09,z+nz*.78],[x-nx*.78,y-.09,z-nz*.78],.084,5);}
    if(i%2===0||i<5){for(const side of [-1,1])g.rod('fWood',[A[0]+nx*side*.74,.1,A[2]+nz*side*.74],[A[0]+nx*side*.60,A[1]-.14,A[2]+nz*side*.60],.16,7);g.rod('fWoodDark',[A[0]-nx*.70,.4,A[2]-nz*.70],[A[0]+nx*.70,A[1]-.25,A[2]+nz*.70],.10,6);g.rod('fWoodDark',[A[0]+nx*.70,.4,A[2]+nz*.70],[A[0]-nx*.70,A[1]-.25,A[2]-nz*.70],.10,6);}
  }
  // A tiny lantern-lit scenic train traverses the timber trestle. This
  // has no gameplay, score, collision or multiplayer state. The fixed
  // 3D rail path is the source of both the model motion and the fallback.
  const trainCars=[],distances=[0];for(let i=1;i<railPath.length;i++)distances.push(distances[i-1]+Math.hypot(railPath[i][0]-railPath[i-1][0],railPath[i][1]-railPath[i-1][1],railPath[i][2]-railPath[i-1][2]));
  for(let i=0;i<3;i++){const node=new B.TransformNode('fw-v4-mine-train-'+i,scene);node.parent=root;const tg=group(node);
    tg.box('fWoodDark',0,.20,0,.95,.24,1.48);for(const [x,z] of [[-.45,-.49],[.45,-.49],[-.45,.49],[.45,.49]])tg.ell('dIron',x,.045,z,.24,.30,.30);
    if(i===0){tg.rod('dCopperDeep',[0,.50,-.53],[0,.50,.57],.33,10);tg.box('fWoodLight',0,.65,-.46,.80,.78,.66);tg.roof('fRust',0,1.04,-.46,.92,.29,.77);tg.tube('fWoodDark',0,.92,.32,.13,.35,8,.63);tg.tube('fRust',0,1.12,.32,.19,.09,8,.67);tg.ell('landLamp',0,.58,.67,.20,.25,.14);}
    else{for(const side of [-1,1])tg.box('fWoodLight',side*.39,.56,0,.09,.56,1.32);for(const side of [-1,1])tg.box('fRust',0,.55,side*.59,.77,.57,.10);tg.ell('fRock',0,.63,.05,.72,.49,.90);tg.box('fWoodDark',0,.80,-.56,.88,.12,.16);}
    tg.finish();for(const m of node.getChildMeshes())m.unfreezeWorldMatrix();node.setEnabled(false);trainCars.push(node);
  }animated.train={path:railPath,distances,cars:trainCars};
  g.box('fWoodDark',5.4,3.1,42.0,3.1,3.4,1.8);g.box('fWood',5.4,4.92,41.94,3.73,.34,2.1);g.box('fRust',5.4,5.31,41.94,3.4,.27,1.82);g.box('landLamp',4.22,4.25,40.93,.22,.30,.22);lamps.push(new V(4.22,4.25,40.90));
  // Western town beside the river: low gold windows, false fronts, plank
  // trim and timber water tower, so the silhouette is distinct from the castle.
  function shack(x,z,w,d,h,step){const paint=step%2?'fWall':'fWoodLight';g.box(paint,x,h*.5,z,w,h,d);g.roof('fRoof',x,h,z,w+.25,1.0,d+.24);g.box('fWoodDark',x,h*.57,z-d*.5-.10,w+.14,h*1.14,.15);g.box(step%2?'fWallLight':'fWoodLight',x,h*.65,z-d*.5-.20,w*.93,h*.74,.12);
   g.box('fWoodDark',x,h*1.04,z-d*.5-.25,w+.26,.18,.19);g.box('fWoodLight',x,h*.82,z-d*.5-.28,w*.75,.34,.13);g.box('fRoof',x,h*.61,z-d*.5-.61,w+.50,.085,1.15);for(let k=0;k<5;k++)g.box('fWoodLight',x-w*.4+k*w*.2,h*.67,z-d*.5-.61,.20,.10,1.15);
   for(let k=0;k<5;k++)g.box('fWoodDark',x-w*.4+k*w*.2,h*.97,z-d*.5-.34,.08,.12,.1);
   for(let j=0;j<3;j++){const px=x+(j-1)*w*.25;g.box('fWoodDark',px,h*.40,z-d*.5-.27,.63,.84,.08);g.box('landLamp',px,h*.40,z-d*.5-.325,.43,.55,.045);g.box('fWoodDark',px,h*.40,z-d*.5-.36,.035,.55,.025);g.box('fWoodDark',px,h*.40,z-d*.5-.36,.43,.035,.025);}
   for(const side of [-1,1])g.rod('fWood',[x+side*w*.43,0,z-d*.5-.42],[x+side*w*.43,h*.95,z-d*.5-.42],.09,6);g.box('fWood',x,.18,z-d*.5-.57,w+.42,.36,1.0);
   lantern(g,lamps,x-w*.48,0,z-d*.5-.88,'fWoodDark',.82);
  }
  for(const [i,x,z,w,d,h] of [[0,-24,26,5.0,4.1,2.9],[1,-18.0,28.6,4.6,4.8,3.6],[2,-12.7,30.4,4.7,4.1,2.7],[3,-29,29,4.8,4.2,2.6],[4,30.5,35.7,5,4.1,2.8]])shack(x,z,w,d,h,i);
  const tx=-17, tz=37;
  for(const a of [-1,1])for(const b of [-1,1])g.rod('fWoodDark',[tx+1.0*a,0,tz+1.0*b],[tx+.91*a,5.2,tz+.91*b],.12,7);
  for(const s of [-1,1]){g.rod('fWood',[tx-1,0.4,tz+s],[tx+1,4.9,tz+s],.08,6);g.rod('fWood',[tx+1,0.4,tz+s],[tx-1,4.9,tz+s],.08,6);}
  g.tube('fWood',tx,5.9,tz,1.47,1.9,16);for(const y of [5.10,5.52,6.28,6.78])g.tube('fWoodDark',tx,y,tz,1.51,.095,16);g.tube('fRoof',tx,7.02,tz,1.63,.52,16,.08);for(let j=0;j<10;j++)g.rod('fWoodLight',[tx-1.07,.6+j*.44,tz-1.10],[tx-.56,.6+j*.44,tz-1.10],.043,6);g.rod('fWood',[tx-1.1,.36,tz-1.10],[tx-1.1,5.03,tz-1.1],.052,5);g.rod('fWood',[tx-.53,.36,tz-1.10],[tx-.53,5.03,tz-1.1],.052,5);
  function pine(x,z,base,h,r){g.rod('fBark',[x,base,z],[x,base+h*.75,z],.09,5);firs[rand()>.62?1:0].fir(x,z,base,h,r,rand()*6.28);}
  for(let i=0;i<(compact?38:65);i++){const x=-54+rand()*108,z=60+rand()*31,base=3+rand()*3;pine(x,z,base,3.2+rand()*4.3,1.0+rand()*.9);}
  for(let i=0;i<(compact?17:29);i++){const side=i%2?-1:1,x=side*(24+rand()*23),z=18+rand()*42;pine(x,z,0,2.8+rand()*4,1+rand()*.7);}
  for(const [x,z] of [[-21,11],[-27,15],[-15,18],[20,19],[26,12],[34,25],[17,32],[-6,38]])lantern(g,lamps,x,0,z,'fWoodDark',.88);
  // Low scrub and reeds with individual blades, staggered silhouettes
  // and warm mineral banks: light detail at the foreground water edge.
  for(const side of [-1,1])for(let i=0;i<(compact?18:32);i++){
   const x=side*(15.5+rand()*7.5),z=1+rand()*28;
   for(let j=0;j<5;j++){const a=j*1.28+i*.36,len=.37+rand()*.45;brush.leaf([[x,.10,z],[x+Math.cos(a)*len*.45,.38+len*.46,z+Math.sin(a)*len*.45],[x+Math.cos(a)*len,.15+len*.25,z+Math.sin(a)*len]],.058,[-Math.sin(a),Math.cos(a)]);}
  }
  // A tiny staged Frontierland camp lantern on the right bank, well
  // below target space. A warm stone-circle hearth is a recognizable
  // visual accent and its gentle flame pulse stays local to the ground.
  const hx=18.9,hz=17.4;g.tube('fSoil',hx,.09,hz,1.15,.18,13);
  for(let j=0;j<10;j++){const a=j*Math.PI/5;g.ell(j%2?'fRock':'fStone',hx+Math.cos(a)*.89,.23,hz+Math.sin(a)*.89,.37,.36,.36);}
  for(const a of [.42,2.22,3.75])g.rod('fWoodDark',[hx+Math.cos(a)*.62,.20,hz+Math.sin(a)*.62],[hx-Math.cos(a)*.60,.20,hz-Math.sin(a)*.60],.13,6);
  const fire=animated.hearth=new B.TransformNode('fw-v4-frontier-hearth',scene);fire.parent=root;fire.position.set(hx,.34,hz);const fg=group(fire);
  fg.tube('fFlame',0,.31,0,.36,.62,10,.12);fg.tube('fFlameCore',0,.26,-.06,.20,.51,8,.08);
  for(let j=0;j<3;j++){const a=j*2.09;fg.rod('fFlame',[Math.cos(a)*.20,.05,Math.sin(a)*.20],[Math.cos(a)*.08,.70+(j%2)*.15,Math.sin(a)*.08],.085,6);}
  fg.finish();for(const m of fire.getChildMeshes())m.unfreezeWorldMatrix();lamps.push(new V(hx,.79,hz));
  for(const dz of [-2.2,2.3]){g.box('fWood',hx+1.8,.32,hz+dz,1.48,.26,.65,.25);for(const side of [-1,1])g.box('fWoodDark',hx+1.8+side*.52,.15,hz+dz,.15,.32,.56,.25);}
  // A weathered foreground jetty, reed banks and boat silhouettes give
  // the dark river a layered shore rather than an empty flat plane.
  for(const side of [-1,1]){
   const x=side*15.9,z=12.2;g.box('fWoodDark',x,.41,z,5.2,.25,2.55,.12*side);for(let k=0;k<8;k++){const xx=x-2.3+k*.64;g.box('fWoodLight',xx,.56,z,.61,.06,2.50,.12*side);if(k%3===0)for(const dz of [-1,1]){g.rod('fWoodDark',[xx,-.4,z+dz*.96],[xx,.91,z+dz*.96],.091,6);g.ell('fWoodLight',xx,.96,z+dz*.96,.19,.15,.19);}}
   lantern(g,lamps,x+side*1.93,.54,z-.86,'fWoodDark',.62);
   for(let j=0;j<(compact?14:23);j++){const xx=side*(16.0+rand()*7.8),zz=2.0+rand()*17;for(let k=0;k<4;k++){const a=k*1.55+j,h=.28+rand()*.58;g.rod('fGrass',[xx,0,zz],[xx+Math.cos(a)*h*.21,h,zz+Math.sin(a)*h*.24],.026,4);}if(j%3===0)g.canopy('fGrass',xx,.21,zz,1.15,.54,.88);}
  }
  for(const [x,z,yaw] of [[-12.4,14.0,.36],[15.2,19,-.25]]){g.box('fWoodDark',x,.24,z,1.08,.27,3.15,yaw);g.box('fWoodLight',x,.42,z,1.18,.09,3.01,yaw);for(let j=0;j<3;j++)g.box('fWood',x,.48,z-.72+j*.72,.83,.09,.20,yaw);}
  reflectionPatch(root,'fw-v4-western-water-reflections',[[-11,20,5.4,10.8,compact?34:53],[12.9,22,4.1,16,compact?32:48],[2.5,30,17.8,13.1,compact?29:60],[-3,10,18,9,compact?15:32]],'fWaterGlint',8522);
  reflectionPatch(root,'fw-v4-western-amber-reflections',[[-13.4,24,6.1,11.3,compact?23:40],[-16,14,3,7,compact?13:22],[13.3,14.0,4.9,8.7,compact?18:32],[8.3,31,5.5,7.8,compact?11:20]],'fAmberGlint',8602);
  // Hand-laid glints on water capture the golden shore light.
  for(let i=0;i<(compact?28:48);i++){const side=i%2?-1:1,z=4+rand()*32,x=side*(7+rand()*11);g.box('fWaterGlint',x,.084,z,.28+rand()*1.65,.004,.085+rand()*.15);}
  g.finish();for(const fir of firs)fir.finish();brush.finish();contactShadows(root,3,[[-24,26,3.6,3],[-18,28.6,3.3,3.6],[-12.7,30.4,3.4,3.0],[-29,29,3.2,3.2],[30.5,35.7,3.5,3.0],[-20,13,4.0,2.9],[21,14,3.7,3.6],[18.9,17.4,1.7,1.5],[-32,12,4.4,3.8],[34,15,4.5,4.0]]);pools(root,lamps,3);return root;
 }
 jungle();discovery();frontier();
 for(const [idx,root] of Object.entries(landRoots)){
  const n=Number(idx),all=root.getChildMeshes(),pal=LAND_PALETTES[n],key=new B.PointLight('fw-v4-stage-'+n+'-key',new V(n===1?-8:n===2?12:10,8,21),scene),fill=new B.PointLight('fw-v4-stage-'+n+'-fill',new V(n===1?14:-15,n===1?7.3:5,n===1?13.5:43),scene);
  key.diffuse.set(...pal.key);key.intensity=n===1?1.9:2.5;key.range=81;fill.diffuse.set(...pal.fill);fill.intensity=n===1?1.40:1.25;fill.range=63;key.includedOnlyMeshes=all;fill.includedOnlyMeshes=all;key.setEnabled(false);fill.setEnabled(false);lighting[n]={key,fill};root.setEnabled(false);
 }
 function stats(){const out={};for(const [idx,root] of Object.entries(landRoots)){const ms=root.getChildMeshes();out[idx]={meshes:ms.length,vertices:ms.reduce((n,m)=>n+(m.getTotalVertices?.()||0),0),triangles:ms.reduce((n,m)=>n+(m.getTotalIndices?.()||0)/3,0)};}return out;}
 function setStage(index){for(const [idx,root] of Object.entries(landRoots)){const active=Number(idx)===index;root.setEnabled(active);lighting[idx].key.setEnabled(active);lighting[idx].fill.setEnabled(active);}}
  function moveTrain(time,reduced){
  const train=animated.train;if(!train)return;const {path,distances,cars}=train,total=distances.at(-1),head=reduced?total*.44:(time*.001*2.28)%(total+11)-3;
  for(let c=0;c<cars.length;c++){const d=head-c*1.65,node=cars[c];if(d<0||d>total){node.setEnabled(false);continue;}node.setEnabled(true);let i=0;while(i<distances.length-2&&distances[i+1]<d)i++;const a=path[i],b=path[i+1],f=(d-distances[i])/(distances[i+1]-distances[i]);node.position.set(mix(a[0],b[0],f),mix(a[1],b[1],f)+.06,mix(a[2],b[2],f));node.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2]);}
 }
 function update(index,time,reduced){if(index===3)moveTrain(time,reduced);if(reduced)return;const s=time*.001;if(index===1){cascadeTex.vOffset=(s*.24)%1;jRipples.uOffset=(s*.024)%1;jRipples.vOffset=(s*.031)%1;lighting[1].key.intensity=1.9+Math.sin(s*.83)*.13;lighting[1].fill.intensity=1.40+Math.sin(s*1.09)*.09;}else if(index===2){lighting[2].key.intensity=2.5+Math.sin(s*.70)*.12;if(animated.orrery)animated.orrery.rotation.y=s*.26;}else if(index===3){fRipples.uOffset=(s*.028)%1;fRipples.vOffset=(s*.018)%1;lighting[3].key.intensity=2.5+Math.sin(s*.76)*.11;if(animated.hearth){animated.hearth.scaling.y=.90+Math.sin(s*4.2)*.10+Math.sin(s*7.3)*.055;animated.hearth.scaling.x=animated.hearth.scaling.z=1+Math.sin(s*3.1)*.06;}}}
 return {roots:landRoots,lampPoints,fallBounds,riverBounds,stats,setStage,update,materials:materialsOwned};
}
