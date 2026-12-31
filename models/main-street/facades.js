import {installBespokeAsset} from "../bespoke/assets.js?v=caseyshero1";
import {facadeAmbientFactor,facadeWallBands} from "./facade-lighting.js?v=1";
import {beginVirtualTexture,isLowMemoryScene} from "../graphics/low-memory-textures.js?v=1";
// Reference-led Paris Main Street shopfronts. Solid closed exteriors, no shop
// inventory or interior interactions. Static geometry assembled directly into
// shared material buffers per block instead of hundreds of temporary meshes.
import {buildMotorsExterior} from '../motors/exterior.js?v=motors1';
import {mainStreetBuildings} from './facade-layout.js?v=1';
import {OPEN_SHOP_IDS,buildOpenShopfront,scaleStreetFacadeVertices} from "../shopfront/display.js?v=motors1";
import {makeDetailTextures} from './surface-detail.js?v=1';
import {createEmporiumFacadeArt} from './emporium-facade-art.js?v=4';
import {createVictorianArchitecturalKit} from './architecture-kit.js?v=1';
import {createVictorianMaterialAssets,glazingUV,glazingVariant} from './victorian-materials.js?v=1';
export function buildMainStreetFacades(scene,shadows,{enhancedArchitecture=false,richMaterials=false,architecturalLighting=false}={}){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,root=new B.TransformNode('main-street-facades',scene),compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 const mat={},groups=new Map(),trimWhite='#f3e4c7',shadowBrown='#6f5942',gold='#bda16b',dark='#382f30',glassTint='#91b5bd',litGlass='#a39b75';
 function material(key,texture=null){const m=new B.StandardMaterial('main-street-'+key,scene);m.diffuseColor.set(1,1,1);m.specularColor.set(.055,.055,.055);if(['glass','display','metal'].includes(key)){m.specularColor.set(.24,.25,.24);m.specularPower=48;}if(key==='lamp'){m.emissiveColor.set(.45,.29,.13);}if(texture)m.diffuseTexture=texture;mat[key]=m;return m;}
 let seed=507;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function texture(name,kind,n=256){const t=new B.DynamicTexture(name,n,scene,true),c=t.getContext();c.fillStyle='#e5e2d9';c.fillRect(0,0,n,n);
  if(kind==='brick'){for(let y=0,j=0;y<n;y+=16,j++)for(let x=-16;x<n;x+=32){const light=Math.round(216+rnd()*24);c.fillStyle='rgb('+light+','+light+','+(light-2)+')';const xx=x+(j%2)*16;c.fillRect(xx+1,y+1,30,14);c.fillStyle='rgba(100,85,75,.13)';c.fillRect(xx+1,y+13,30,1);c.fillStyle='rgba(255,255,245,.18)';c.fillRect(xx+1,y+1,30,1);}}
  if(kind==='paint'){for(let y=0;y<n;y+=26){c.fillStyle='#d4d2c8';c.fillRect(0,y, n,1.4);c.fillStyle='#f3f0e8';c.fillRect(0,y+2,n,2);for(let x=0;x<n;x+=64)c.fillRect(x+rnd()*14,y+4,.7,17);}}
  if(kind==='slate'){c.fillStyle='#a9adb0';c.fillRect(0,0,n,n);for(let y=0,j=0;y<n;y+=19,j++)for(let x=-16;x<n;x+=32){const xx=x+(j%2)*16,l=Math.round(185+rnd()*44);c.fillStyle='rgb('+l+','+l+','+(l+1)+')';c.beginPath();c.moveTo(xx+1,y+1);c.lineTo(xx+31,y+1);c.lineTo(xx+31,y+12);c.quadraticCurveTo(xx+16,y+22,xx+1,y+12);c.closePath();c.fill();c.strokeStyle='rgba(40,48,51,.19)';c.lineWidth=.9;c.stroke();}}
  if(kind==='stone'){for(let i=0;i<1300;i++){const l=185+rnd()*64;c.fillStyle='rgba('+l+','+l+','+l+',.13)';c.fillRect(rnd()*n,rnd()*n,1+rnd()*2,1+rnd()*2);}}
  if(kind==='glass'||kind==='display'){const g=c.createLinearGradient(0,0,n,n);g.addColorStop(0,kind==='display'?'#c2b490':'#c7e3e4');g.addColorStop(.43,kind==='display'?'#403d3d':'#7396a8');g.addColorStop(.72,kind==='display'?'#332c2b':'#7896a2');g.addColorStop(1,kind==='display'?'#8a7462':'#40576b');c.fillStyle=g;c.fillRect(0,0,n,n);for(const [x,w,a] of [[n*.11,n*.15,.20],[n*.72,n*.07,.20],[n*.88,n*.03,.12]]){c.fillStyle='rgba(247,249,238,'+a+')';c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x+w-n*.25,n);c.lineTo(x-n*.25,n);c.closePath();c.fill();}}
  t.update();t.anisotropicFilteringLevel=compact?2:4;return t;}
 material('stone',texture('street-limestone','stone',128));
 const detailCompact=compact||scene.getEngine().getCaps().maxTextureSize<2048;
 for(const [kind,level] of [['paint',.34],['brick',.56]]){const maps=makeDetailTextures(scene,kind,{compact:detailCompact});const m=material(kind,maps.diffuse);if(maps.bump){m.bumpTexture=maps.bump;m.bumpTexture.level=level;}}
 material('roof',texture('street-slate','slate'));
 material('plain');material('metal');material('fabric');material('lamp');material('glass',texture('street-glazing','glass',128));material('display',texture('street-glazing-shop-display','display',128));
 // James's supplied Paris marquee restored as one small shared original
 // texture. Both gold lettering and painted fascia sample this same image.
 const emporiumMarquee=material('emporiumMarquee'),emporiumLetter=material('emporiumLetter'),emporiumGlass=material('emporiumGlass');
 emporiumMarquee.emissiveColor.set(.12,.09,.07);emporiumLetter.emissiveColor.set(.19,.13,.04);
 emporiumLetter.specularColor.set(.24,.18,.08);emporiumLetter.specularPower=48;
 emporiumGlass.emissiveColor.set(.11,.13,.14);emporiumGlass.specularColor.set(.21,.29,.26);emporiumGlass.specularPower=52;
 let emporiumTexture;
 const fallbackEmporium=()=>{emporiumMarquee.diffuseTexture=null;emporiumLetter.diffuseTexture=null;emporiumMarquee.diffuseColor.copyFrom(B.Color3.FromHexString('#bd5266'));emporiumLetter.diffuseColor.copyFrom(B.Color3.FromHexString('#dabc6a'));emporiumMarquee.transparencyMode=B.Material.MATERIAL_OPAQUE;};
 emporiumTexture=new B.Texture(new URL('./emporium-marquee.webp?v=1',import.meta.url).href,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE,undefined,fallbackEmporium);
 emporiumTexture.wrapU=emporiumTexture.wrapV=B.Texture.CLAMP_ADDRESSMODE;emporiumTexture.hasAlpha=true;emporiumTexture.anisotropicFilteringLevel=compact?1:4;
 emporiumMarquee.diffuseTexture=emporiumTexture;emporiumLetter.diffuseTexture=emporiumTexture;
 emporiumMarquee.useAlphaFromDiffuseTexture=true;emporiumMarquee.transparencyMode=B.Material.MATERIAL_ALPHATEST;emporiumMarquee.alphaCutOff=.35;
 // Keep the random sequence used for existing planted details identical.
 // Replace the old diffuse textures only after their original generation.
 const authentic=richMaterials?createVictorianMaterialAssets(scene,{compact:detailCompact}):null;
 if(authentic){for(const [k,t] of [['glass',authentic.glazing],['stone',authentic.stone],['roof',authentic.roof]]){const old=mat[k].diffuseTexture;mat[k].diffuseTexture=t;old?.dispose();}mat.glass.specularColor.set(.30,.33,.34);mat.glass.specularPower=76;mat.glass.ambientColor.set(.07,.09,.10);}
 const labels={
 'emporium':['EMPORIUM','DRY GOODS · FANCY GOODS'],'emporium-country':['COUNTRY GOODS','EMPORIUM · STATIONERY'],'emporium-flower':['EMPORIUM','BANGLES & BEADS'],
 'walts':["WALT'S",'AN AMERICAN RESTAURANT'],'lillys':["LILLY'S BOUTIQUE",'HOME COLLECTION'],'disney-co':['DISNEY & CO.','TOYS · DOLLS · NOVELTIES'],'caseys':["CASEY'S CORNER",'AMERICAN BALLPARK CLASSICS'],
 'floras':['NEW CENTURY NOTIONS',"FLORA'S UNIQUE BOUTIQUE"],'candy':['BOARDWALK','CANDY PALACE'],'clothiers':['DISNEY CLOTHIERS, LTD.','FINE CLOTHING'],'motors':['MAIN STREET MOTORS','AUTO SERVICE'],
 'market-deli':['MARKET HOUSE','DELICATESSEN'],'harringtons':["HARRINGTON'S",'FINE CHINA · PORCELAINS'],'cable-car':['CABLE CAR BAKE SHOP','PASTRIES & COFFEE'],'cookie-kitchen':['COOKIE KITCHEN','FRESH-BAKED COOKIES'],'gibson-girl':['THE GIBSON GIRL','ICE CREAM PARLOUR'],'victorias':["VICTORIA'S",'HOME-STYLE RESTAURANT'],
 'dapper-dan':["DAPPER DAN'S",'HAIR CUTS'],'flower-street':['FLOWER STREET','LIBERTY ARCADE'],'market-street':['MARKET STREET','DISCOVERY ARCADE'],'harrington-date':['1892','FINE CHINA'],'casey-letter':['C','CASEY’S CORNER'],'casey-welcome':['WELCOME IN','HOT DOGS · REFRESHMENTS'],'bakery-bay':['SOCIETY CRAFTSMEN','CABLE CAR BAKE SHOP'],
 };
 const labelColours={'emporium':'#9c383b','emporium-country':'#873a35','emporium-flower':'#23645a','walts':'#22594a','lillys':'#75434c','disney-co':'#67482f','caseys':'#99433b','floras':'#a74d50','candy':'#bf687b','clothiers':'#2a6870','motors':'#823b3e','market-deli':'#943b38','harringtons':'#504851','cable-car':'#41696e','cookie-kitchen':'#704335','gibson-girl':'#af4645','victorias':'#396f70'};
 // A single original typography atlas; no copied real brand artwork.
 const atlasWidth=compact?1024:2048,atlasHeight=compact?512:1024,cellW=atlasWidth/4,cellH=atlasHeight/8;
 const signPaint=beginVirtualTexture(scene,'main-street-original-sign-atlas',atlasWidth,atlasHeight,896),atlas=signPaint.texture,ac=signPaint.ctx,uvRegions={};ac.fillStyle='#604e3c';ac.fillRect(0,0,atlasWidth,atlasHeight);
 for(const [i,[id,[title,sub]]] of Object.entries(Object.entries(labels))){const j=Number(i),x=(j%4)*cellW,y=Math.floor(j/4)*cellH,p=cellH*.06;
  ac.fillStyle=labelColours[id]||'#46665f';ac.fillRect(x+p,y+p,cellW-2*p,cellH-2*p);ac.strokeStyle='#e0c28a';ac.lineWidth=cellH*.026;ac.strokeRect(x+p*1.5,y+p*1.5,cellW-p*3,cellH-p*3);ac.strokeStyle='#f1deae';ac.lineWidth=cellH*.010;ac.strokeRect(x+p*2.0,y+p*2,cellW-p*4,cellH-p*4);
  ac.textAlign='center';ac.textBaseline='middle';ac.fillStyle='#fff0cf';ac.font='bold '+Math.round(cellH*.37)+'px Georgia, serif';ac.fillText(title,x+cellW/2,y+cellH*.40,cellW-5*p);
  ac.font='bold '+Math.round(cellH*.16)+'px Georgia, serif';ac.fillText(sub,x+cellW/2,y+cellH*.71,cellW-6*p);
  uvRegions[id]=[(x+p)/atlasWidth,(y+p)/atlasHeight,(x+cellW-p)/atlasWidth,(y+cellH-p)/atlasHeight];}
 signPaint.finish();atlas.anisotropicFilteringLevel=isLowMemoryScene(scene)?1:compact?2:4;material('sign',atlas);mat.sign.emissiveColor.set(.09,.065,.035);
 // Original hand-illustrated shop window vignettes, baked into a single
 // atlas. These are visible through apparent recessed window boxes, not
 // playable interiors. A soft warm self-lit layer keeps the display legible
 // on the shadowed side without adding any point lights.
 const displayWidth=compact?1024:2048,displayHeight=compact?1024:2048,dcw=displayWidth/4,dch=displayHeight/5;
 const displayPaint=beginVirtualTexture(scene,'main-street-authored-display-atlas',displayWidth,displayHeight,768),displayAtlas=displayPaint.texture,dc=displayPaint.ctx,displayRegions={};
 const themes={
  'emporium':['#986b44','#53412e','gift','trunk','hat'],'emporium-country':['#897754','#493d29','books','gift','trunk'],'emporium-flower':['#65907b','#34483c','flower','hat','gift'],
  'walts':['#ad7550','#473b31','table','table','vase'],'lillys':['#a4887a','#59444a','vase','flower','china'],
  'disney-co':['#9a7856','#583e33','toy','gift','toy'],'caseys':['#a76943','#593a31','ball','food','ball'],
  'floras':['#986c57','#573f36','hat','flower','dress'],'candy':['#bc897f','#66434c','candy','candy','gift'],'clothiers':['#7a8f7d','#354746','dress','hat','dress'],
  'motors':['#987c63','#514543','wheel','oil','wheel'],'market-deli':['#a88c68','#624635','food','bread','food'],
  'harringtons':['#a89c80','#554652','china','vase','china'],'cable-car':['#7e8e78','#48564f','bread','food','bread'],
  'cookie-kitchen':['#ac7c54','#69483e','cookie','cookie','food'],'gibson-girl':['#b67d69','#68474c','sundae','sundae','china'],'victorias':['#98977d','#495b55','table','flower','table']
 };
 const paintRect=(c,x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 function ellipse(c,x,y,rx,ry,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
 function path(c,pts,fill,stroke=null){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke();}}
 function item(c,k,x,y,scale,i){
  c.save();c.translate(x,y);c.scale(scale,scale);const p=['#ba6550','#597f79','#d3a05e','#8f5369','#b4b38c'],h=p[i%p.length],cream='#f5e0b4',brass='#c9a35b',shadow='#554237';
  if(k==='gift'){paintRect(c,-18,-27,36,27,h);paintRect(c,-21,-30,42,7,cream);paintRect(c,-3,-30,6,30,brass);ellipse(c,-8,-34,8,4,brass);ellipse(c,7,-34,7,4,brass);}
  if(k==='trunk'){paintRect(c,-21,-26,42,26,'#725142');paintRect(c,-22,-27,44,5,'#b18557');for(let q of [-13,12])paintRect(c,q,-27,4,27,brass);paintRect(c,-5,-16,10,8,brass);}
  if(k==='hat'){ellipse(c,0,-2,22,5,'#c09662');path(c,[[-13,-3],[-10,-28],[13,-28],[16,-3]],h);paintRect(c,-13,-11,28,5,brass);}
  if(k==='books'){for(let j=0;j<5;j++){paintRect(c,-20+j*8,-20-(j%3)*5,7,20+(j%3)*5,p[(i+j)%p.length]);paintRect(c,-19+j*8,-6,5,2,brass);}}
  if(k==='flower'){path(c,[[-12,0],[-9,-18],[9,-18],[12,0]],cream);for(let q=-2;q<=2;q++){c.strokeStyle='#4a6845';c.lineWidth=2;c.beginPath();c.moveTo(0,-18);c.lineTo(q*9,-29-Math.abs(q)*3);c.stroke();ellipse(c,q*9,-29-Math.abs(q)*3,5,5,p[(i+q+5)%p.length]);ellipse(c,q*9,-29-Math.abs(q)*3,2,2,cream);}}
  if(k==='vase'){path(c,[[-12,0],[-15,-14],[-7,-24],[-9,-36],[9,-36],[7,-24],[15,-14],[12,0]],cream);paintRect(c,-9,-34,18,3,brass);ellipse(c,0,-14,7,5,h);}
  if(k==='china'){ellipse(c,0,-21,19,20,cream);ellipse(c,0,-21,14,15,'#6e969d');ellipse(c,0,-21,11,12,cream);ellipse(c,0,-21,4,5,h);paintRect(c,-16,-3,32,3,shadow);}
  if(k==='table'){paintRect(c,-17,-22,34,3,shadow);path(c,[[-17,-20],[17,-20],[20,-3],[-20,-3]],cream);paintRect(c,-14,-3,4,3,shadow);paintRect(c,10,-3,4,3,shadow);ellipse(c,-9,-23,8,2,cream);ellipse(c,9,-23,8,2,cream);paintRect(c,-1,-36,2,13,brass);ellipse(c,0,-36,2,3,'#ffdf87');}
  if(k==='dress'){ellipse(c,0,-53,6,5,'#d0a37c');path(c,[[-8,-47],[-15,-41],[-9,-33],[-5,-31],[-17,0],[17,0],[5,-31],[9,-33],[15,-41],[8,-47]],h,cream);paintRect(c,-6,-33,12,3,brass);}
  if(k==='toy'){ellipse(c,0,-15,15,15,h);ellipse(c,0,-36,13,13,h);ellipse(c,-11,-47,6,6,h);ellipse(c,11,-47,6,6,h);ellipse(c,0,-31,7,5,cream);ellipse(c,-4,-38,2,2,shadow);ellipse(c,4,-38,2,2,shadow);ellipse(c,0,-32,2,2,shadow);ellipse(c,-12,-5,8,5,h);ellipse(c,12,-5,8,5,h);}
  if(k==='candy'){paintRect(c,-15,-31,30,31,'#c3c0a7');ellipse(c,0,-31,15,4,cream);for(let j=0;j<5;j++)ellipse(c,-9+(j%3)*9,-6-Math.floor(j/3)*10,4,4,p[(i+j)%p.length]);paintRect(c,-17,-35,34,5,brass);}
  if(k==='ball'){ellipse(c,0,-19,16,16,cream);c.strokeStyle='#a44e44';c.lineWidth=2;c.beginPath();c.arc(-16,-19,13,-1,1);c.stroke();c.beginPath();c.arc(16,-19,13,2.14,4.14);c.stroke();paintRect(c,-13,-4,26,4,shadow);}
  if(k==='wheel'){ellipse(c,0,-19,19,19,'#4b423b');ellipse(c,0,-19,11,11,cream);ellipse(c,0,-19,4,4,brass);for(let j=0;j<5;j++){const ang=j*Math.PI*2/5;c.strokeStyle='#68594b';c.lineWidth=3;c.beginPath();c.moveTo(0,-19);c.lineTo(10*Math.cos(ang),-19+10*Math.sin(ang));c.stroke();}}
  if(k==='oil'){paintRect(c,-13,-30,26,30,h);paintRect(c,-8,-35,16,5,brass);paintRect(c,-9,-24,18,13,cream);ellipse(c,0,-18,6,5,h);}
  if(k==='bread'){ellipse(c,0,-10,22,10,'#d29b58');for(let q=-1;q<=1;q++)path(c,[[q*10-3,-16],[q*10+1,-19],[q*10+5,-10],[q*10+1,-10]],cream);}
  if(k==='food'){ellipse(c,0,-2,24,3,cream);ellipse(c,0,-7,19,5,'#bd7a45');paintRect(c,-18,-12,36,4,'#785443');paintRect(c,-19,-15,38,3,'#698158');ellipse(c,0,-18,19,6,'#dcac68');}
  if(k==='cookie'){for(let q=0;q<3;q++){ellipse(c,-11+11*q,-7-q*4,10,10,'#d2a062');for(let j=0;j<3;j++)ellipse(c,-14+11*q+3*j,-8-q*4+(j%2)*4,1.8,1.8,'#6b4935');}}
  if(k==='sundae'){path(c,[[-5,0],[-2,-13],[-13,-24],[13,-24],[2,-13],[5,0]],cream);ellipse(c,0,-23,15,6,cream);ellipse(c,0,-30,11,10,h);ellipse(c,-8,-25,7,7,'#e8cb9d');ellipse(c,0,-40,3,3,'#ad4e43');}
  c.restore();
 }
 dc.fillStyle='#382e29';dc.fillRect(0,0,displayWidth,displayHeight);
 for(const [j,[id,[wall,back,...objects]]] of Object.entries(Object.entries(themes))){
  const i=+j,x=i%4*dcw,y=Math.floor(i/4)*dch;dc.save();dc.translate(x,y);dc.scale(dcw/160,dch/192);
  const g=dc.createLinearGradient(0,0,0,192);g.addColorStop(0,'#e8c892');g.addColorStop(.36,wall);g.addColorStop(.92,back);paintRect(dc,0,0,160,192,g);
  path(dc,[[0,0],[22,16],[22,170],[0,192]],back);path(dc,[[160,0],[138,16],[138,170],[160,192]],back);
  paintRect(dc,18,12,124,6,'#f7cc86');paintRect(dc,19,21,1,148,'#a98d68');paintRect(dc,140,21,1,148,'#a98d68');
  // Soft lamps, wood-paneled alcove and two differently dressed shelves.
  const glow=dc.createRadialGradient(80,20,2,80,20,118);glow.addColorStop(0,'rgba(255,238,179,.61)');glow.addColorStop(1,'rgba(255,218,149,0)');paintRect(dc,22,15,116,160,glow);
  for(let n=0;n<3;n++){paintRect(dc,26+n*42,27,1,139,'rgba(83,63,43,.32)');}
  const tall=objects.includes('dress')||objects.includes('table');
  const shelf=(yy,objs,sc)=>{for(let k=0;k<3;k++){ellipse(dc,41+k*39,yy-1,18,3,'rgba(45,31,26,.28)');item(dc,objs[k],41+k*39,yy,sc,i+k);}paintRect(dc,24,yy,112,5,'#c39b62');paintRect(dc,24,yy+5,112,4,back);};
  if(tall){shelf(103,objects,.93);shelf(160,['gift','hat','vase'],.72);}else{shelf(87,objects,.78);shelf(158,[objects[2],objects[0],objects[1]],.90);}
  path(dc,[[0,192],[22,170],[138,170],[160,192]],'#9b7754');paintRect(dc,0,188,160,4,'#6e513e');
  // Glass glazing streaks remain subtle enough to read merchandise.
  path(dc,[[17,0],[39,0],[0,99],[0,50]],'rgba(252,247,220,.13)');path(dc,[[120,0],[127,0],[56,192],[49,192]],'rgba(255,249,232,.13)');
  dc.restore();displayRegions[id]=[(x+2)/displayWidth,(y+2)/displayHeight,(x+dcw-2)/displayWidth,(y+dch-2)/displayHeight];
 }
 displayPaint.finish();displayAtlas.anisotropicFilteringLevel=isLowMemoryScene(scene)?1:compact?2:4;material('vitrine',displayAtlas);mat.vitrine.emissiveColor.set(.33,.25,.16);mat.vitrine.specularColor.set(.08,.07,.06);
 const unitBox=B.VertexData.CreateBox({size:1}),balls=B.VertexData.CreateSphere({diameter:1,segments:compact?3:5}),cylinderCache=new Map(),rodCache=new Map(),colorCache=new Map(),zero=Q.Identity();
 let activeLight=null,shadedVertices=0,group='all',bounds={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity},numVertices=0;
 const color=c=>{if(!colorCache.has(c))colorCache.set(c,B.Color3.FromHexString(c));return colorCache.get(c);};
 function bucket(k){const key=group+'-'+k;if(!groups.has(key))groups.set(key,{k,p:[],n:[],uv:[],c:[],i:[]});return groups.get(key);}
 function addColor(b,c,shade=1){const q=color(c);
  if(activeLight){const i=b.p.length-3,j=b.n.length-3,a=facadeAmbientFactor({x:b.p[i],y:b.p[i+1],z:b.p[i+2],nx:b.n[j],ny:b.n[j+1],nz:b.n[j+2],kind:b.k==='emporiumMarquee'||b.k==='emporiumLetter'?'sign':b.k,...activeLight});shade*=a;if(a<.995)shadedVertices++;}
  b.c.push(q.r*shade,q.g*shade,q.b*shade,1);}
 function append(k,src,at,scale,quat,hue,shade=1){const b=bucket(k),start=b.p.length/3,m=B.Matrix.FromQuaternionToRef(quat,new B.Matrix()),vv=new V(),nn=new V(),out=new V();
  for(let j=0;j<src.positions.length;j+=3){vv.set(src.positions[j]*scale[0],src.positions[j+1]*scale[1],src.positions[j+2]*scale[2]);V.TransformCoordinatesToRef(vv,m,out);const x=out.x+at[0],y=out.y+at[1],z=out.z+at[2];b.p.push(x,y,z);nn.set(src.normals[j]/scale[0],src.normals[j+1]/scale[1],src.normals[j+2]/scale[2]);V.TransformNormalToRef(nn,m,out);out.normalize();b.n.push(out.x,out.y,out.z);
   if(k==='glass'||k==='display')b.uv.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);else{const u=Math.abs(out.x)>.60?z:x, v=Math.abs(out.y)>.75?z:y;b.uv.push(u/(k==='roof'?2.3:3.15),v/(k==='roof'?1.9:1.68));}addColor(b,hue,shade);}
  for(const j of src.indices)b.i.push(start+j);numVertices+=src.positions.length/3;
 }
 function frame(x,z,yaw){const c=Math.cos(yaw),s=Math.sin(yaw);return {x,z,yaw,c,s,quat:Q.RotationAxis(B.Axis.Y,yaw),at:(u,y,d)=>[x+c*u+s*d,y,z-s*u+c*d]};}
 function box(f,k,hue,u,y,d,w,h,dep,yaw=0){append(k,unitBox,f.at(u,y,d),[w,h,dep],yaw?Q.RotationAxis(B.Axis.Y,f.yaw+yaw):f.quat,hue);}
 function shell(f,k,hue,u,y,d,w,h,dep){if(!architecturalLighting)return box(f,k,hue,u,y,d,w,h,dep);const lo=y-h/2,hi=y+h/2,ys=facadeWallBands(lo,hi,activeLight.top,activeLight.porch);for(let j=0;j<ys.length-1;j++)box(f,k,hue,u,(ys[j]+ys[j+1])/2,d,w,ys[j+1]-ys[j],dep);}
 function cyl(f,k,hue,u,y,d,r,h,n=10,top=1){const id=n+'/'+top;if(!cylinderCache.has(id))cylinderCache.set(id,B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:top,tessellation:n}));append(k,cylinderCache.get(id),f.at(u,y,d),[r*2,h,r*2],f.quat,hue);}
 function ball(f,k,hue,u,y,d,rx,ry=rx,rz=rx){append(k,balls,f.at(u,y,d),[rx*2,ry*2,rz*2],f.quat,hue);}
 function rod(f,k,hue,a,d,r,n=6){
  const A=V.FromArray(f.at(...a)),D=V.FromArray(f.at(...d)).subtract(A),len=D.length();if(len<.0001)return;const mid=A.add(D.scale(.5)),q=Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q());
  if(!rodCache.has(n)){const p=[],normals=[],indices=[],uvs=[];for(let j=0;j<n;j++){const a=j*Math.PI*2/n;for(const y of [-.5,.5]){p.push(.5*Math.cos(a),y,.5*Math.sin(a));normals.push(Math.cos(a),0,Math.sin(a));uvs.push(j/n,y+.5);}}for(let j=0;j<n;j++){const a=j*2,b=((j+1)%n)*2;indices.push(a,b,a+1,b,b+1,a+1);}rodCache.set(n,{positions:p,normals,indices,uvs});}
  append(k,rodCache.get(n),mid.asArray(),[2*r,len,2*r],q,hue);
 }
 // Flat outward-facing geometry with an explicit normal; layers sit just in
 // front of the opaque structural wall, never behind a hole into the shops.
 function polygon(f,k,hue,points,d,uvFunc=null){const b=bucket(k),start=b.p.length/3,minU=Math.min(...points.map(p=>p[0])),maxU=Math.max(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
  const center=f.at((minU+maxU)/2,(minY+maxY)/2,d),variant=authentic&&k==='glass'?glazingVariant(center[0],center[2],center[1]):0;
  for(const [u,y] of points){const p=f.at(u,y,d);b.p.push(...p);b.n.push(f.s,0,f.c);let uv=uvFunc?uvFunc(u,y):[(maxU-u)/Math.max(.001,maxU-minU),(y-minY)/Math.max(.001,maxY-minY)];if(authentic&&k==='glass')uv=glazingUV(...uv,variant,authentic.size);b.uv.push(...uv);addColor(b,authentic&&k==='glass'?'#e1e9e8':hue);}
  // Clockwise according to Babylon's left-handed front normals.
  for(let j=1;j+1<points.length;j++)b.i.push(start,start+j+1,start+j);
 }
 function quad(f,k,hue,points){const b=bucket(k),start=b.p.length/3,pos=points.map(p=>f.at(...p)),ab=V.FromArray(pos[1]).subtract(V.FromArray(pos[0])),ac=V.FromArray(pos[2]).subtract(V.FromArray(pos[0])),normal=V.Cross(ac,ab).normalize();for(let i=0;i<4;i++){b.p.push(...pos[i]);b.n.push(normal.x,normal.y,normal.z);b.uv.push(i%2,Math.floor(i/2));addColor(b,hue);}b.i.push(start,start+1,start+2,start,start+2,start+3);}
 function sign(f,id,u,y,w,h,d=.21){const r=uvRegions[id];if(!r)return;box(f,'plain',gold,u,y,d-.025,w+.12,h+.10,.10);box(f,'plain','#5c5145',u,y,d+.024,w+.04,h+.035,.045);
  // Local u increases away from the viewer's screen right, so invert U.
  polygon(f,'sign','#ffffff',[[u-w/2,y-h/2],[u+w/2,y-h/2],[u+w/2,y+h/2],[u-w/2,y+h/2]],d+.05,(x,Y)=>[r[0]+(r[2]-r[0])*(u+w/2-x)/w,1-r[3]+(r[3]-r[1])*(Y-y+h/2)/h]);}
 function vitrine(f,id,u,y,w,h,d){const r=displayRegions[id];if(!r)return;
  polygon(f,'plain','#564236',rectPts(u,y,w+.08,h+.08),d-.013);
  polygon(f,'vitrine','#ffffff',rectPts(u,y,w,h),d,(x,Y)=>[r[0]+(r[2]-r[0])*(u+w/2-x)/w,1-r[3]+(r[3]-r[1])*(Y-y+h/2)/h]);
  box(f,'stone','#a68b67',u,y-h/2-.025,d+.022,w+.13,.075,.095);
 }
 const rectPts=(u,y,w,h)=>[[u-w/2,y-h/2],[u+w/2,y-h/2],[u+w/2,y+h/2],[u-w/2,y+h/2]];
 function archPts(u,y,w,h){const r=Math.min(w*.5,h*.43),base=y+h/2-r,p=[[u-w/2,y-h/2],[u+w/2,y-h/2],[u+w/2,base]];for(let j=1;j<=12;j++){const a=j*Math.PI/12;p.push([u+w*.5*Math.cos(a),base+r*Math.sin(a)]);}return p;}
 const architecture=enhancedArchitecture?createVictorianArchitecturalKit({box,quad,polygon,rod,ball,rectPts,archPts,compact}):null;
 const emporiumArt=createEmporiumFacadeArt({box,ball,cyl,rod,polygon,quad,rectPts,frame,compact});
 function window(f,b,u,y,w,h,d=.10,arched=false,sash=true){if(architecture){architecture.windowReveal(f,b,u,y,w,h,d,arched,sash);return;}const points=arched?archPts:rectPts;
  polygon(f,'plain',b.trim,points(u,y,w+.12,h+.14),d);polygon(f,'glass',glassTint,points(u,y,w-.12,h-.14),d+.016);
  if(sash){box(f,'plain',b.trim,u,y-.06,d+.036,.046,h-.22,.038);box(f,'plain',b.trim,u,y-.08,d+.037,w-.15,.045,.042);}
  box(f,'stone',b.trim,u,y-h/2-.065,d+.03,w+.25,.135,.15);
  if(arched){const r=w*.50,base=y+h/2-Math.min(w*.5,h*.43),ry=Math.min(w*.5,h*.43);for(let j=0;j<10;j++){const a=j*Math.PI/10,t=a+Math.PI/10;rod(f,'plain',b.trim,[u+r*Math.cos(a),base+ry*Math.sin(a),d+.04],[u+r*Math.cos(t),base+ry*Math.sin(t),d+.04],.037,5);}}
 }
 function pilaster(f,b,u,y,h,d=.09,w=.16){box(f,'stone',b.trim,u,y,d,w,h,.16);box(f,'plain',b.trim,u,y-h/2+.075,d+.025,w+.12,.15,.19);box(f,'plain',b.trim,u,y+h/2-.07,d+.025,w+.10,.15,.20);}
 function post(f,b,u,d,start,end){const h=end-start;cyl(f,'stone',b.trim,u,start+.11,d,.13,.20,8);cyl(f,'plain',b.trim,u,start+h*.50,d,.062,h-.29,10,.83);cyl(f,'plain',b.trim,u,end-.09,d,.125,.16,8);}
 function balustrade(f,b,y,u0,u1,d=.79){box(f,'stone',b.trim,(u0+u1)/2,y,d,u1-u0,.12,.11);box(f,'plain',b.trim,(u0+u1)/2,y+.65,d,u1-u0,.085,.09);
  for(let u=u0+.13;u<u1-.08;u+=.24){cyl(f,'plain',b.trim,u,y+.35,d,.030,.56,6,.78);cyl(f,'plain',b.trim,u,y+.32,d,.053,.13,6,.68);}}
 function flowers(f,u,y,d,w){box(f,'plain','#617955',u,y-.065,d,w,.16,.16);const n=Math.max(5,Math.floor(w*10));for(let j=0;j<n;j++){const x=u-w*.45+j*w*.88/(n-1);ball(f,'plain','#587841',x,y+.04,d,.08,.065,.075);ball(f,'plain',['#a85569','#e6a6a0','#f0d39d'][j%3],x,y+.105,d+.02,.047,.04,.047);}}
 function awning(f,b,u,y,w,deep=.60,striped=false,colour=b.accent){
  const stripes=striped?9:1;
  for(let i=0;i<stripes;i++){const l=u-w/2+i*w/stripes,r=u-w/2+(i+1)*w/stripes,col=striped&&i%2?b.trim:colour;for(let j=0;j<4;j++){const t=j/4,T=(j+1)/4,D=.20+deep*t,DD=.20+deep*T,Y=y-.42*Math.pow(t,1.36),YY=y-.42*Math.pow(T,1.36);quad(f,'fabric',col,[[l,Y,D],[r,Y,D],[r,YY,DD],[l,YY,DD]]);}
   const d=.20+deep,low=y-.42;const mid=(l+r)/2;polygon(f,'fabric',col,[[l,low-.086],[l+(r-l)*.19,low-.142],[mid,low-.16],[r-(r-l)*.19,low-.142],[r,low-.086],[r,low],[l,low]],d+.005);if(striped)rod(f,'fabric',col,[l,low-.08,d+.009],[l,y,.22],.009,4);
  }rod(f,'metal',gold,[u-w/2,y-.44,.20+deep+.01],[u+w/2,y-.44,.20+deep+.01],.025,5);
 }
 function gable(f,b,u,y,w,h,d=.20){polygon(f,'plain',b.trim,[[u-w/2,y],[u+w/2,y],[u,y+h]],d);rod(f,'plain',b.trim,[u-w/2,y,d+.035],[u,y+h,d+.035],.060);rod(f,'plain',b.trim,[u,y+h,d+.035],[u+w/2,y,d+.035],.060);ball(f,'metal',gold,u,y+h*.34,d+.08,.080,.08,.035);}
 function roofVolume(f,b,w,back,front,y,h,kind='mansard'){
  const mid=(front+back)/2,dep=(front-back)/2,hh=w/2,profile=kind==='flat'?[]:kind==='hip'?[[hh,dep,y],[hh*.69,dep*.57,y+h]]:[[hh,dep,y],[hh*.88,dep*.78,y+h*.78],[hh*.68,dep*.51,y+h]];
  if(!profile.length){box(f,'roof',b.roof,0,y+.08,mid,w,.16,front-back);box(f,'stone',b.trim,0,y+.21,front-.045,w,.22,.09);return;}
  for(let l=0;l<profile.length-1;l++){const [A,D,Y]=profile[l],[a,d,Z]=profile[l+1],low=[[-A,Y,mid-D],[A,Y,mid-D],[A,Y,mid+D],[-A,Y,mid+D]],up=[[-a,Z,mid-d],[a,Z,mid-d],[a,Z,mid+d],[-a,Z,mid+d]];
   for(let j=0;j<4;j++){const k=(j+1)%4;quad(f,'roof',b.roof,[low[j],low[k],up[k],up[j]]);}}
  const [a,d,Y]=profile.at(-1);box(f,'roof',b.roof,0,Y,mid,a*2,.12,d*2);rod(f,'metal',shadowBrown,[-a,Y+.10,mid+d],[a,Y+.10,mid+d],.026);
  if(architecture){const N=Math.max(1,Math.floor((a*2-.18)/(compact?.70:.53)));for(let j=0;j<N;j++)architecture.roofCrest(f,-a+.09+j*(a*2-.18)/N,-a+.09+(j+1)*(a*2-.18)/N,Y,mid+d);}else for(let u=-a+.18;u<a;u+=compact?.50:.32){rod(f,'metal',shadowBrown,[u,Y+.08,mid+d],[u,Y+.24,mid+d],.014,4);if(!compact)ball(f,'metal',gold,u,Y+.26,mid+d,.024,.04,.024);}
 }
 const config={
  emporium:{height:7.0,roof:'mansard',rh:1.45,porch:'double',corner:true,tower:'mansard',window:'arch',awn:'stripe'},
  veranda:{height:6.9,roof:'mansard',rh:1.32,porch:'double',window:'arch',awn:'solid'},
  mansard:{height:7.15,roof:'mansard',rh:1.90,porch:'single',corner:true,tower:'mansard',window:'arch',awn:'stripe'},
  walts:{height:7.65,roof:'mansard',rh:1.78,porch:'balcony',corner:true,tower:'dome',window:'arch',awn:'solid'},
  boutique:{height:6.86,roof:'hip',rh:1.05,porch:'none',window:'arch',awn:'stripe'},
  toys:{height:7.55,roof:'mansard',rh:1.76,porch:'balcony',window:'rect',awn:'solid',pediment:true},
  caseys:{height:7.30,roof:'mansard',rh:1.57,porch:'single',corner:true,tower:'hip',window:'arch',awn:'stripe'},
  flora:{height:7.62,roof:'mansard',rh:1.58,porch:'balcony',corner:true,tower:'mansard',window:'rect',awn:'stripe',brick:true},
  candy:{height:7.52,roof:'flat',rh:.1,porch:'none',window:'tallArch',awn:'stripe',pediment:true},
  clothiers:{height:6.98,roof:'flat',rh:.23,porch:'balcony',window:'arch',awn:'solid',pediment:true},
  motors:{height:6.05,roof:'flat',rh:.14,porch:'none',window:'rect',awn:'solid',pediment:true,brick:true},
  deli:{height:7.12,roof:'mansard',rh:1.48,porch:'none',corner:true,tower:'mansard',window:'rect',awn:'solid'},
  harrington:{height:7.38,roof:'flat',rh:.10,porch:'none',window:'harrington',awn:'none',pediment:true},
  bakery:{height:7.12,roof:'hip',rh:1.18,porch:'none',window:'bay',awn:'stripe',brick:true},
  cookie:{height:6.76,roof:'mansard',rh:1.12,porch:'none',window:'rect',awn:'solid',brick:true},
  gibson:{height:7.35,roof:'mansard',rh:1.55,porch:'single',tower:'hip',window:'arch',awn:'solid',brick:true},
  victoria:{height:7.23,roof:'mansard',rh:1.58,porch:'balcony',window:'arch',awn:'none'},
 };
 function portal(f,b,u,w,h=2.58,d=.13){polygon(f,'plain',b.accent,rectPts(u,1.51,w+.15,h+.22),d);polygon(f,'display','#bdac89',rectPts(u,1.65,w-.20,h-.61),d+.045);box(f,'plain',b.trim,u,1.36,d+.062,.07,h-.22,.06);
  box(f,'stone',b.trim,u,.39,d+.06,w,.18,.13);for(const s of [-1,1]){box(f,'plain',b.accent,u+s*w*.245,.79,d+.073,w*.40,.42,.056);ball(f,'metal',gold,u+s*.09,1.16,d+.115,.035,.037,.026);}}
 function groundFront(f,b,w,opts,id=b.id,detailDepth=1.0,sideWall=false){
  const open=!sideWall&&OPEN_SHOP_IDS.includes(b.id),showcase=open||(!sideWall&&b.id==="floras");
  if(showcase){
   // The structural ground level stops behind the display cases. The
   // threshold remains within the existing solid facade footprint.
   box(f,'plain',b.accent,0,3.10,-.015,w-.04,.72,.14);
   const doorW=Math.min(2.05,w*.32),sideW=(w-doorW)/2-.27;
   for(const q of [-1,1]){
    box(f,'plain',b.accent,q*(w*.5-.12),1.67,-.01,.23,3.0,.20);
    box(f,'plain',b.accent,q*(doorW/2+.04),1.68,-.09,.09,2.92,.22);
    box(f,'plain',b.accent,q*(doorW/2+sideW/2+.105),.37,-.07,sideW-.06,.30,.22);
    pilaster(f,b,q*(w/2-.15),1.75,3.2,.10,.13);
   }
   box(f,'stone',b.trim,0,.19,.07,w-.02,.22,.11);box(f,'stone',b.trim,0,3.35,.09,w-.03,.20,.19);box(f,'plain',b.trim,0,3.54,.12,w-.02,.17,.19);
   buildOpenShopfront(scene,root,{id:b.id,x:f.x,z:f.z,yaw:f.yaw,width:w,doorW,doorTop:2.59,plateY:2.73,doorDepth:open?1.82:.72,windowOnly:!open});
   if(!open)portal(f,b,0,doorW,2.68,.075);
   if(b.id==='emporium'&&!sideWall)emporiumArt.windows(f,w);
   else if(b.id==='caseys'&&!sideWall){
    // Retain the same original atlas art, but mount it on the outer fascia
    // above the brass pendants and ahead of the new cream verandah arches.
    // The frame reaches x=13.026 at most, within the original footprint.
    const prior=group;group='caseys-hero-sign';sign(f,id,0,3.55,Math.min(w-.65,4.75),.50,.974);group=prior;
   }else sign(f,id,0,3.12,Math.min(w-.65,4.75),.53,.20);
   return;
  }
  const top=3.55;box(f,'plain',b.accent,0,1.75,-.01,w-.04,3.43,.075);box(f,'stone',b.trim,0,.19,.07,w-.02,.22,.11);box(f,'stone',b.trim,0,3.35,.09,w-.03,.20,.19);box(f,'plain',b.trim,0,3.54,.12,w-.02,.17,.19);
  const doorW=Math.min(1.50,w*.32),sideW=(w-doorW)/2-.35;portal(f,b,0,doorW,2.65,.075);
  for(const s of [-1,1]){
   const u=s*(doorW/2+sideW/2+.12);if(sideW>.48){polygon(f,'plain',b.trim,rectPts(u,1.72,sideW,2.50),.082);vitrine(f,b.id,u,1.82,sideW-.16,1.92,.104);box(f,'plain',b.accent,u,.50,.12,sideW-.11,.39,.055);box(f,'plain',b.trim,u,2.68,.13,sideW-.15,.050,.035);box(f,'plain',b.trim,u,.70,.14,sideW-.10,.07,.052);box(f,'plain',b.trim,u-.5*(sideW-.20),1.82,.135,.036,1.92,.04);box(f,'plain',b.trim,u+.5*(sideW-.20),1.82,.135,.036,1.92,.04);if(sideW>.85)box(f,'plain',b.trim,u,1.88,.14,.047,1.89,.031);}
   pilaster(f,b,s*(w/2-.15),1.75,3.2,.10,.13);
  }
  sign(f,id,0,3.03,Math.min(w-.65,4.5),.52,.20);
  if(!sideWall&&opts.awn!=='none'&&opts.porch==='none'){for(const s of [-1,1])if(sideW>.8)awning(f,b,s*(doorW/2+sideW/2+.12),2.78,sideW*.97,.59,opts.awn==='stripe');}
 }
 function upperFront(f,b,w,opts,yTop,sideWall=false){const upper0=3.62,hh=yTop-upper0,ny=Math.max(1,Math.min(4,Math.round(w/2.2))),span=w/ny;
  const type=opts.window;
  box(f,'stone',b.trim,0,upper0,.06,w,.14,.15);box(f,'stone',b.trim,0,yTop-.29,.073,w,.19,.19);box(f,'stone',b.trim,0,yTop-.12,.14,w,.15,.29);
  for(let j=0;j<=ny;j++){const u=(j/ny-.5)*(w-.26);pilaster(f,b,u,upper0+hh*.54,hh*.81,.07,.13);}
  for(let j=0;j<ny;j++){
   const u=(j+.5-ny/2)*span,wy=upper0+hh*.49,ww=Math.min(span*.64,1.50),h=Math.min(hh*.67,type==='tallArch'?3.0:2.22);
   if(type==='harrington'&&j===Math.floor(ny/2)){window(f,b,u,wy,ww*1.28,h,.08,true);for(const d of [-1,1])pilaster(f,b,u+d*ww*.65,wy,h,.14,.14);}
   else if(type==='bay'&&j===Math.floor(ny/2)){box(f,'plain',b.trim,u,wy,.27,ww*1.20,h+.19,.48);window(f,b,u,wy,ww*.94,h-.12,.53,false);box(f,'plain',b.trim,u,wy-h/2-.08,.25,ww*1.26,.17,.55);}
   else window(f,b,u,wy,ww,h,.095,type!=='rect');
   if(type==='rect')box(f,'stone',b.trim,u,wy+h/2+.10,.11,ww+.19,.12,.15);
   else {box(f,'stone',b.trim,u,wy+h/2+.025,.13,.15,.22,.15);}
   const panelY=upper0+.29;if(wy-h/2>panelY+.20){box(f,'paint',b.base,u,panelY,.065,ww*.88,.29,.065);box(f,'stone',b.trim,u,panelY-.15,.10,ww*.94,.045,.10);}
   if(!sideWall&&opts.awn!=='none'&&['walts','deli','flora','mansard','caseys','bakery'].includes(b.style))awning(f,b,u,wy+h/2-.04,ww+.13,.40,opts.awn==='stripe');
   if(!sideWall&&['walts','toys','victoria','clothiers','flora'].includes(b.style)&&j%2===0)flowers(f,u,wy-h/2-.10,.30,ww);
  }
  if(architecture)architecture.cornice(f,b,w,yTop);else if(yTop>6.5)for(let j=0;j<Math.round(w/.45);j++){const u=-w/2+.20+j*.45;box(f,'plain',b.trim,u,yTop-.44,.17,.10,.20,.15);}
 }
 function porch(f,b,w,opts,sideWall=false){
  if(opts.porch==='none'||sideWall)return;const upper=opts.porch==='double'?6.88:3.69,depth=.85;
  box(f,'stone',b.trim,0,upper+.04,.48,w-.07,.16,.89);box(f,'plain',b.trim,0,upper+.17,.52,w-.06,.10,.95);
  box(f,'plain',b.trim,0,upper-.19,.88,w-.04,.24,.12);
  const n=Math.max(2,Math.round(w/1.75));for(let j=0;j<=n;j++){const u=-w/2+.14+j*(w-.28)/n;if(Math.abs(u)>.70)post(f,b,u,depth,.20,upper-.34);if(opts.porch==='double'&&b.id!=='emporium')post(f,b,u,depth,3.57,6.58);
   if(j<n){const v=-w/2+.14+(j+1)*(w-.28)/n,mid=(u+v)/2;
    if(architecture){architecture.verandahBay(f,b,u,v,upper,.86);if(opts.porch==='double')architecture.verandahBay(f,b,u,v,3.58,.86,true);}else{for(let k=1;k<=4;k++){const a=u+(v-u)*k/5;rod(f,'plain',b.trim,[mid,upper-.55,.88],[a,upper-.31,.88],.027,4);}
    if(opts.porch==='double')for(let k=1;k<=4;k++){const a=u+(v-u)*k/5;rod(f,'plain',b.trim,[mid,3.28,.88],[a,3.48,.88],.023,4);}}
   }
  }
  if(opts.porch==='balcony'||opts.porch==='double')balustrade(f,b,opts.porch==='double'?3.62:3.78,-w/2+.10,w/2-.10,.81);
  for(let j=0;j<n;j++){const u=-w/2+(j+.5)*w/n;ball(f,'lamp','#f4d8a1',u,Math.min(upper-.48,3.21),.63,.078,.108,.078);}
  if(b.id==='emporium')emporiumArt.porchLace(f,b,w,depth,n,upper);
 }
 function dormers(f,b,w,top,opts){
  if(opts.roof!=='mansard')return;const n=Math.max(1,Math.min(3,Math.floor(w/2.75)));
  for(let j=0;j<n;j++){const u=(j+.5-n/2)*w/n,y=top+.65;box(f,'plain',b.trim,u,y,-.29,.80,.94,.58);window(f,b,u,y,.55,.67,.012,true,false);gable(f,b,u,y+.39,.99,.36,.045);}
 }
 function turret(f,b,w,top,opts,endSign){
  if(!opts.tower)return;const r=Math.min(1.02,w*.24),u=endSign*(w/2-r-.095),d=-.12,base=top-.7; // all radial pieces sit inside the collision plan
  if(architecture&&b.style==='caseys'){
   // Casey's Paris corner has a tall square pavilion, not the generic
   // round kiosk. The lower engaged section overlaps the facade eaves.
   const s=r*.73,P=f.at(u,0,d),g=frame(P[0],P[2],f.yaw),y=top+.93;
   box(g,'paint',b.base,0,top+.05,0,s*2,1.76,s*2);
   box(g,'stone',b.trim,0,top-.78,0,s*2+.12,.17,s*2+.12);
   for(const a of [-1,1]){box(g,'stone',b.trim,a*(s-.08),top+.04,s+.008,.14,1.7,.075);}
   architecture.moulding(g,b,0,top+.82,s-.025,s*2+.12,.18,.095);
   window(g,b,0,top+.16,s*.88,1.07,s+.015,true,false);
   // Steep, dark mansard with a central pointed dormer and cream bargeboard.
   roofVolume(g,b,s*2+.14,-s-.055,s+.055,y,1.93,'mansard');
   box(g,'paint',b.base,0,y+.34,s*.48,s*.84,.66,.18);
   window(g,b,0,y+.34,s*.55,.52,s*.60,true,false);
   gable(g,b,0,y+.69,s*.97,.55,s*.63);
   rod(g,'metal',gold,[0,y+2.03,0],[0,y+2.31,0],.022,5);
   ball(g,'metal',gold,0,y+2.31,0,.044,.067,.044);
   architecture.counts.landmarkTowers=(architecture.counts.landmarkTowers||0)+1;
   return;
  }
  cyl(f,'stone',b.base,u,base+.91,d,r,.92,8,1);cyl(f,'plain',b.trim,u,base+1.43,d,r+.035,.15,8,1);
  cyl(f,'paint',b.base,u,base+1.99,d,r*.89,1.0,8,1);cyl(f,'plain',b.trim,u,base+2.51,d,r*.95,.13,8,1);
  // Front aperture and paired cornice columns on the exposed octagon.
  window(f,b,u,base+1.96,r*.87,.89,d+r*.87+.015,true,false);
  if(architecture&&(b.style==='walts'||b.style==='mansard'||b.style==='emporium')){
   // The projecting octagonal Paris tower has recessed apertures on the
   // oblique faces as well as the street-facing casement; each face is
   // modeled in its own tangent frame.
   for(const a of [-Math.PI/4,Math.PI/4]){
    const P=f.at(u+Math.sin(a)*r*.81,0,d+Math.cos(a)*r*.81),g=frame(P[0],P[2],f.yaw+a);
    window(g,b,0,base+1.96,r*.57,.75,.025,true,false);
    for(const q of [-1,1])box(g,'stone',b.trim,q*r*.31,base+1.95,.037,.075,.93,.06);
   }
   if(architecturalLighting){
    // Faceted plinth and relief panels make the turret look supported by
    // the building, instead of a plain cylinder floating above a cornice.
    cyl(f,'plain','#78664f',u,base+.47,d,r*.99,.10,8,1);
    cyl(f,'stone',b.trim,u,base+.54,d,r*1.025,.10,8,1);
    cyl(f,'stone',b.trim,u,base+1.32,d,r*1.018,.09,8,1);
    for(const a of [-Math.PI/4,0,Math.PI/4]){
     const P=f.at(u+Math.sin(a)*r*.91,0,d+Math.cos(a)*r*.91),g=frame(P[0],P[2],f.yaw+a);
     const h=.48,ww=r*.54,cy=base+.93;
     polygon(g,'plain','#876c56',rectPts(0,cy,ww+.07,h+.10),.018);
     polygon(g,'paint',b.base,rectPts(0,cy,ww-.05,h-.07),.03);
     for(const q of [-1,1]){box(g,'stone',b.trim,q*(ww/2+.018),cy,.043,.055,h+.08,.045);}
     box(g,'stone',b.trim,0,cy+.27,.046,ww+.11,.045,.045);box(g,'stone',b.trim,0,cy-.27,.046,ww+.11,.045,.045);
    }
    architecture.counts.turretReliefPanels=(architecture.counts.turretReliefPanels||0)+3;
   }
   cyl(f,'stone',b.trim,u,base+1.49,d,r+.034,.11,8,1);
   cyl(f,'stone',b.trim,u,base+2.50,d,r+.044,.12,8,1);
   architecture.counts.landmarkTowers=(architecture.counts.landmarkTowers||0)+1;
  }
  const roofR=r*.97;
  if(opts.tower==='dome'){for(const [Y,R,H,T] of [[2.59,roofR,.26,.96],[2.86,roofR*.96,.28,.78],[3.17,roofR*.75,.34,.57],[3.49,roofR*.43,.31,.19]])cyl(f,'roof',b.roof,u,base+Y,d,R,H,10,T);}
  else if(architecture&&opts.tower==='mansard'){
   // Flower Street's flared slate mansard has distinctive ivory ribs and
   // broad cap. They sit over the actual sloping roof, not a floating sign.
   cyl(f,'roof',b.roof,u,base+2.86,d,roofR,.65,8,.70);
   cyl(f,'roof',b.roof,u,base+3.30,d,roofR*.70,.30,8,.58);
   cyl(f,'plain',b.trim,u,base+3.49,d,roofR*.49,.14,8,1);
   for(const a of [-Math.PI/4,0,Math.PI/4]){
    rod(f,'stone',b.trim,[u+Math.sin(a)*roofR,base+2.54,d+Math.cos(a)*roofR],[u+Math.sin(a)*roofR*.40,base+3.45,d+Math.cos(a)*roofR*.40],.028,5);
   }
  }else{cyl(f,'roof',b.roof,u,base+2.90,d,roofR,.79,8,.55);cyl(f,'cream' in mat?'cream':'plain',b.trim,u,base+3.32,d,roofR*.57,.11,8,1);}
  const end=base+(opts.tower==='dome'?3.65:architecture&&opts.tower==='mansard'?3.55:3.39);rod(f,'metal',gold,[u,end,d],[u,end+.29,d],.028,5);ball(f,'metal',gold,u,end+.29,d,.060,.09,.060);
 }
 function cornerReturn(f,b,w,opts,yTop,sideId=b.id){
  // end-wall depth is only 0.20; all ground geometry remains within z0/z1.
  const shallow=Object.assign({},opts,{awn:'none',porch:'none'});
  const wallw=w-.18;
  box(f,opts.brick?'brick':'paint',b.base,0,(yTop+3.42)/2,-.055,wallw,yTop-3.42,.16);
  // Simpler but complete three-bay secondary frontage. Do not render a false
  // projecting awning over the arcade or cross-street entrances.
  box(f,'plain',b.accent,0,1.72,-.04,wallw,3.34,.04);
  for(const u of [-wallw*.30,0,wallw*.30]){
   polygon(f,'plain',b.trim,rectPts(u,1.72,1.37,2.43),.055);vitrine(f,b.id,u,1.76,1.19,2.22,.074);box(f,'plain',b.trim,u,1.76,.08,.045,2.2,.016);
   const Y=(3.7+yTop)/2;polygon(f,'plain',b.trim,archPts(u,Y,1.31,2.12),.055);polygon(f,'glass',glassTint,archPts(u,Y,1.08,1.87),.072);box(f,'plain',b.trim,u,Y-.08,.08,.041,1.86,.016);box(f,'stone',b.trim,u,Y-1.10,.07,1.38,.15,.105);
  }
  box(f,'stone',b.trim,0,3.50,.055,wallw,.19,.17);box(f,'plain',b.trim,0,yTop-.20,.045,wallw,.22,.14);
  // Continuous eave joins the recessed wall to the hipped roof overhang.
  box(f,'stone',b.trim,0,yTop,.205,wallw+.12,.18,.49);
  // Shallow, genuinely visible wraparound verandah in the corner setback;
  // its support columns and balcony do not enter the neighbouring walkway.
  if(opts.porch!=='none'){
   const Y=opts.porch==='double'?yTop-.21:3.72;
   box(f,'stone',b.trim,0,Y,.23,wallw,.15,.45);box(f,'plain',b.trim,0,Y-.15,.38,wallw,.18,.16);
   for(let u=-wallw*.43;u<=wallw*.43+.01;u+=wallw*.215){
    post(f,b,u,.32,.19,Y-.29);
   }
   if(opts.porch==='double'||opts.porch==='balcony')balustrade(f,b,3.63,-wallw*.43,wallw*.43,.32);
  }
  if(b.id==='emporium'){
   emporiumArt.windows(f,w,true);emporiumArt.porchLace(f,b,wallw,.32,4,yTop-.21,true);
   emporiumArt.horizontal(f,0,3.16,Math.min(4.85,w-.7),.70,.405);
  }else if(b.id==='caseys'){
   // The plaza-facing return has a much shallower verandah. Its matching
   // sign sits on the outer cornice, just inside z=-49.
   const prior=group;group='caseys-hero-sign';sign(f,sideId,0,3.55,Math.min(4.8,w-.7),.50,.425);group=prior;
  }else sign(f,sideId,0,3.0,Math.min(4.8,w-.7),.54,.135);
 }
 function sidePlaque(f,b,u,id){sign(f,id,u,2.95,2.2,.47,.08);}
 // Architectural shell creation: preserve four contiguous blocks and solid
 // rear walls. Every element uses the shared building plan.
 for(const source of mainStreetBuildings){
  // The landmark Emporium has the photographed honey-ochre cladding and
  // ivory cast-iron veranda, without affecting adjacent shop colour schemes.
  const b=source.id==='emporium'?{...source,base:'#e2bb84',trim:'#fff0d0',accent:'#a74447',roof:'#62675f'}:source;
  group=(b.side>0?'west':'east')+(b.z> -17?'-town':'-plaza');
  const opts=config[b.style],w=b.halfD*2-.075,top=opts.height,street=frame(b.side*14.05,b.z,-b.side*Math.PI/2),backD=-8.68,frontD=.0,dep=frontD-backD,mid=(frontD+backD)/2,clad=opts.brick?'brick':'paint';
  activeLight=architecturalLighting?{building:b,top,porch:opts.porch}:null;
  // Main volume and authentic cornice/setbacks. A distinct masonry plinth
  // under each facade changes elevation without introducing stairs/collision.
  const endHigh=b.corner==='town'||b.corner==='north',endSign=(endHigh?1:-1)*b.side,cut=b.corner?.55:0,bodyW=w-cut,shift=-endSign*cut/2;
  box(street,'stone',b.trim,shift,.13,mid,bodyW,.24,dep);
  const open=OPEN_SHOP_IDS.includes(b.id),groundD=open?-1.78:b.id==="floras"?-.82:frontD;
  shell(street,'paint',b.base,shift,1.82,(groundD+backD)/2,bodyW,3.29,groundD-backD);
  shell(street,clad,b.base,shift,(top+3.45)/2,mid,bodyW,top-3.45,dep);
  box(street,'stone',b.trim,shift,3.50,mid,bodyW,.13,dep+.02);
  box(street,'stone',b.trim,shift,top-.08,mid,bodyW,.16,dep+.045);
  if(b.corner){shell(street,clad,b.base,0,(top+3.4)/2,-.035,w,top-3.4,.07);}
  if(b.id==='motors')buildMotorsExterior(scene,root,{x:street.x,z:street.z,yaw:street.yaw,width:w});else groundFront(street,b,w,opts);const bodyGroup=group;if(b.id==='caseys')group='caseys-hero-fallback';upperFront(street,b,w,opts,top);porch(street,b,w,opts);
  if(b.id==='emporium'){
   // Mount on the lower veranda fascia rather than behind the posts; all
   // depths remain inside the old collision footprint.
   emporiumArt.horizontal(street,0,3.16,Math.min(w-.45,5.0),.72,.974);
   emporiumArt.verticalBlade(street,w);emporiumArt.cornerChamfer();
  }
  const roofFront=.25,roofBack=backD+.02;roofVolume(street,b,w+.015,roofBack,roofFront,top+.04,opts.rh,opts.roof);dormers(street,b,w,top,opts);
  if(opts.pediment)gable(street,b,0,top-.06,Math.min(w*.70,3.2),b.style==='harrington'?.66:.74,.16);
  if(b.style==='harrington')sign(street,'harrington-date',0,top+.20,1.05,.42,.34);
  if(b.style==='candy'){gable(street,b,0,top-.40,Math.min(w*.75,3.9),1.18,.19);ball(street,'metal',gold,0,top+.18,.27,.18,.20,.08);}
  if(b.style==='caseys'){sign(street,'casey-letter',-b.side*(w/2-1.05),6.17,.76,.78,.60);}
  if(b.corner){
   const high=endHigh,z=high?b.z1-.49:b.z0+.49;
   const cf=frame(b.side*18.40,z,high?0:Math.PI);cornerReturn(cf,b,8.58,opts,top,b.id);
   // Specific corner side signs, visible from real Flower/Market Street.
   if(b.id==='emporium-flower'){sidePlaque(cf,b,-2.55,'dapper-dan');sidePlaque(cf,b,2.65,'flower-street');}
   if(b.id==='market-deli')sidePlaque(cf,b,2.45,'market-street');
   turret(street,b,w,top,opts,endSign);
  }else if(opts.tower)turret(street,b,w,top,opts,-b.side);
  // Back elevations are simple but geographically coherent beside the covered
  // arcades, no protrusions or fake entrances. Arcade agent owns its own walls.
  group=bodyGroup;const rear=frame(b.side*22.77,b.z,b.side*Math.PI/2),rw=w-.14;
  box(rear,'stone',b.trim,0,.22,.035,rw,.24,.08);box(rear,'stone',b.trim,0,3.46,.035,rw,.14,.08);
  for(let j=0,n=Math.max(1,Math.round(rw/2.3));j<n;j++){const u=(j+.5-n/2)*rw/n,Y=(3.7+top)/2;polygon(rear,'plain',b.trim,rectPts(u,Y,1.13,1.62),.035);polygon(rear,'glass',glassTint,rectPts(u,Y,1.0,1.45),.045);}
 }
 let vertices=0,triangles=0;
 for(const [name,b] of groups){scaleStreetFacadeVertices(b.p,b.n);const vd=new B.VertexData();vd.positions=b.p;vd.normals=b.n;vd.uvs=b.uv;vd.colors=b.c;vd.indices=b.i;const m=new B.Mesh('main-street-'+name+'-batch',scene);vd.applyToMesh(m);m.material=mat[b.k];m.parent=root;m.isPickable=false;m.receiveShadows=true;
  vertices+=b.p.length/3;triangles+=b.i.length/3;if(shadows&&['roof','brick','paint','stone'].includes(b.k))shadows.addShadowCaster(m);
  for(let j=0;j<b.p.length;j+=3){bounds.minX=Math.min(bounds.minX,b.p[j]);bounds.maxX=Math.max(bounds.maxX,b.p[j]);bounds.minZ=Math.min(bounds.minZ,b.p[j+2]);bounds.maxZ=Math.max(bounds.maxZ,b.p[j+2]);}
 }
 root.metadata={authored:true,detailPass:enhancedArchitecture?4:3,architecture:architecture?.counts??null,authoredVictorianMaterials:richMaterials,architecturalLighting,shadedVertices,authoredSurfaceDetail:true,authoredWindowThemes:Object.keys(themes).length,emporiumArt:emporiumArt.counts,facades:mainStreetBuildings.length,openShopfronts:4,scenic3DDisplays:1,groundFloorScale:1.50,closedInteriors:true,staticBatches:groups.size,vertices,triangles,bounds,streetCrossing:'Flower/Market Street'};
 if(enhancedArchitecture){
  const fallback=root.getChildMeshes().filter(m=>m.name.startsWith('main-street-caseys-hero-fallback-'));
  if(fallback.length)root.caseysHeroReady=installBespokeAsset(scene,root,'caseysFacade',[{x:0,z:0}],fallback,shadows).then(ok=>{if(!root.isDisposed())root.metadata.caseysHero=ok;return ok;});
 }
 return root;
}
