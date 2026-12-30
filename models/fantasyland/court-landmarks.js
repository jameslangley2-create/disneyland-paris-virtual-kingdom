// Sculptural landmark kit for the existing courtyard positions. The Paris
// Excalibur stone and bronze anvil are referenced directly (official DLP
// photos); original hand-built meshes and plaque lettering. Benches remain
// fully compatible with gameplay seat slots, no new reward logic.
const P=Math.PI,T=P*2;
function mat(d,k,hex,gloss=.06,em=0){const B=BABYLON;const m=d.materials[k]=new B.StandardMaterial('court-'+k,d.materials.stone.getScene());m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.setAll(gloss);if(em)m.emissiveColor=m.diffuseColor.scale(em);return m;}
export function buildExcalibur(d,q,compact=false){
 const B=BABYLON,{box,cylinder,sphere,rod,paint,plane,surface}=d,{x,z}=q;
 // The original real Paris statue: broad sculpted cracked gray outcrop,
 // rounded patinated bronze anvil, short silver blade and golden curved hilt.
 const rock=mat(d,'excaliburRock','#b7b4a9',.03);rock.backFaceCulling=false;
 const tex=paint('excalibur-stone-weathering',512,512,(c,W,H)=>{let seed=16341;const R=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;c.fillStyle='#d6d0bb';c.fillRect(0,0,W,H);for(let i=0;i<13000;i++){const x=R()*W,y=R()*H,g=R();c.fillStyle=g<.4?'#655e5034':g<.72?'#b0a99366':'#fff9df77';c.fillRect(x,y,.5+R()*2,.5+R()*1.7);}
  for(let i=0;i<34;i++){const X=R()*W,Y=R()*H,r=14+R()*62,g=c.createRadialGradient(X,Y,.2,X,Y,r);g.addColorStop(0,'#8b83783f');g.addColorStop(1,'#8b837800');c.fillStyle=g;c.fillRect(X-r,Y-r,2*r,2*r);}
  for(let j=0;j<9;j++){let x=R()*W,y=R()*H;c.strokeStyle='#69655899';c.lineWidth=.9+R()*1.9;c.beginPath();c.moveTo(x,y);for(let k=0;k<7;k++){x+=9+R()*18;y+=(R()-.46)*45;c.lineTo(x,y);}c.stroke();}
 }).diffuseTexture;rock.diffuseTexture=tex;tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;
 const bronze=mat(d,'excaliburBronze','#776049',.19);bronze.specularPower=58;bronze.backFaceCulling=false;
 const metal=mat(d,'excaliburSilver','#e2dfdf',.72,.04);metal.specularPower=95;
 const gilt=mat(d,'excaliburGilt','#f1bd56',.54,.12);gilt.specularPower=86;
 // Irregular sloped rock plinth, larger base filling existing collision
 // radius. Multiple height rings preserve a climb-like stone silhouette
 // without changing current game's no-step collision contract.
 const profile=[[1.26,.10],[1.31,.19],[1.27,.42],[1.18,.57],[.98,.79],[.84,.91],[.64,.995]];
 const slice=(u,v)=>{const a=v*T,n=u*(profile.length-1),i=Math.min(profile.length-2,Math.floor(n)),f=n-i,r=profile[i][0]*(1-f)+profile[i+1][0]*f,Y=profile[i][1]*(1-f)+profile[i+1][1]*f;
  const ripple=1+.070*Math.sin(a*5+.8)+.057*Math.sin(a*9+u*3.4)+.025*Math.sin(a*13+u*5),flat=(.86+.14*Math.abs(Math.cos(a*2)));return [x+Math.min(1.34,r*flat*ripple)*Math.cos(a),Y+.040*Math.sin(a*6+u*4)*Math.sin(u*P),z+Math.min(1.30,r*.92*ripple)*Math.sin(a)];};
 surface('excaliburRock',compact?11:16,compact?21:30,slice);
 cylinder('excaliburRock',x,.995,z,.54,.035,compact?22:34);
 // Layered rounded rectangular profile for the real bronze anvil.
 const anvil=[[.55,.32,1.00],[.60,.33,1.035],[.57,.32,1.08],[.39,.24,1.13],[.31,.19,1.25],[.38,.23,1.34],[.73,.32,1.43],[.78,.33,1.49],[.75,.33,1.535]];
 surface('excaliburBronze',compact?15:23,compact?22:34,(u,v)=>{const i=Math.min(anvil.length-2,Math.floor(u*(anvil.length-1))),f=u*(anvil.length-1)-i,A=anvil[i],D=anvil[i+1],W=A[0]+(D[0]-A[0])*f,H=A[1]+(D[1]-A[1])*f,y=A[2]+(D[2]-A[2])*f,a=v*T,c=Math.cos(a),s=Math.sin(a);return [x+W*Math.sign(c)*Math.abs(c)**.53,y,z+H*Math.sign(s)*Math.abs(s)**.58];});
 box('excaliburBronze',x,1.53,z,1.42,.06,.58);
 // Broad little silver blade exposed between curved golden guard and anvil.
 box('excaliburSilver',x,1.655,z,.205,.255,.054);box('excaliburSilver',x,1.665,z,.165,.236,.075);
 for(const side of [-1,1]){const a=[x,1.79,z],b=[x+side*.21,1.80,z],c=[x+side*.44,1.89,z];rod('excaliburGilt',a,b,.041,10);rod('excaliburGilt',b,c,.035,10);sphere('excaliburGilt',c[0],c[1],c[2],.045,.86);}
 cylinder('excaliburGilt',x,1.985,z,.062,.40,16,.53);sphere('excaliburGilt',x,2.20,z,.080,1.05);
 // Heraldic oval bronze plaque as at the real attraction; custom original
 // hand-lettered wording and interlaced border. Readable at close range.
 const plaque=paint('excalibur-plaque',512,320,(c,W,H)=>{c.clearRect(0,0,W,H);c.beginPath();c.moveTo(18,64);c.quadraticCurveTo(50,10,256,19);c.quadraticCurveTo(458,10,494,64);c.lineTo(490,201);c.quadraticCurveTo(460,250,256,310);c.quadraticCurveTo(52,250,22,201);c.closePath();c.fillStyle='#746b57';c.fill();c.strokeStyle='#b7a281';c.lineWidth=9;c.stroke();c.strokeStyle='#453d33';c.lineWidth=3;c.stroke();
  for(const side of [-1,1]){for(let i=0;i<6;i++){const X=256+side*(187-i*10),Y=86+i*24;c.strokeStyle='#b8a487';c.lineWidth=4;c.beginPath();c.ellipse(X,Y,11,17,side*.58,0,T);c.stroke();}}
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#d3c2a4';c.font='bold 54px Georgia';c.fillText('EXCALIBUR',W*.5,73,400);c.font='bold 22px Georgia';for(const [i,line] of ['Celui qui retirera','l’épée de la pierre','sera proclamé roi.'].entries())c.fillText(line,W*.5,134+i*37);
 });plaque.diffuseTexture.hasAlpha=true;plaque.useAlphaFromDiffuseTexture=true;plaque.emissiveColor.set(.09,.07,.045);
 const inscription=plane('excalibur-inscription',x,.66,z+1.205,.74,.48,P,plaque);inscription.rotation.x=-.12;
}
export function buildCourtBench(d,q){
 const {box,rod,sphere}=d,c=Math.cos(q.yaw),s=Math.sin(q.yaw),P0=(u,y,v)=>[q.x+c*u+s*v,y,q.z-s*u+c*v];
 // Ornate cast iron scrolls and slim wooden slats. Seat height and slots
 // preserved exactly; physical overall width/depth stays in seat contract.
 for(const side of [-1,1]){
  const X=side*1.06;
  for(const v of [-.29,.28]){rod('iron',P0(X,.18,v),P0(X,.70,v),.055,9);box('iron',...P0(X,.115,v),.18,.16,.20,q.yaw);}
  rod('iron',P0(X,.68,-.34),P0(X,.68,.34),.047,8);
  rod('iron',P0(X,.68,-.34),P0(X,1.50,-.43),.052,8);
  rod('iron',P0(X,.79,.26),P0(X,1.08,.22),.038,8);
  // Rolled arm and curled lateral cast basket, actual 3D sweep.
  const pts=[];for(let i=0;i<=19;i++){const a=P*1.65*i/19;pts.push(P0(X,1.07+.15*Math.sin(a),.22+.14*Math.cos(a)));}
  for(let j=0;j<pts.length-1;j++)rod('iron',pts[j],pts[j+1],.037,7);
  rod('iron',P0(X,1.12,.18),P0(X,1.11,-.41),.045,7);
  sphere('gold',...P0(X,1.50,-.43),.045);
 }
 for(let j=0;j<6;j++)box('wood',...P0(0,q.height-.04,-.38+j*.145),2.70,.083,.124,q.yaw);
 for(let j=0;j<5;j++)box(j===0||j===4?'wood':'lightwood',...P0(0,.92+j*.135,-.41-j*.009),2.70,.108,.088,q.yaw);
}
export function buildStorybookWell(scene,root,d,q,compact=false){
 const {box,cylinder,sphere,rod,paint,surface}=d,{x,z}=q,PI=Math.PI;
 // Individual stone blocks, a real recessed water opening, turned timber
 // support and a richly tiled pitched roof within the original garden.
 const N=compact?16:22;for(let j=0;j<3;j++)for(let i=0;i<N;i++){const a=(i+(j%2)*.5)*T/N;
  box(i%5===0?'darkstone':'stone',x+.68*Math.cos(a),.48+j*.185,z+.68*Math.sin(a),T*.68/N+.008,.18,.29,P/2-a);}
 cylinder('darkstone',x,.44,z,.78,.11,24);cylinder('cream',x,1.04,z,.86,.14,30);cylinder('deepblue',x,1.10,z,.64,.025,30);
 for(const side of [-1,1]){
  const X=x+side*.70;box('walnut',X,1.78,z,.15,1.47,.16);box('lightwood',X,1.08,z,.22,.15,.22);box('wood',X,2.42,z,.19,.18,.26);rod('wood',[X,2.16,z],[x+side*.32,2.49,z],.048,7);
  rod('wood',[X,2.20,z],[X,2.48,z+.39],.044,7);
 }
 // Roof profile of hand painted shingles and dark ridge, not plain slabs.
 for(const side of [-1,1]){
  surface('redroof',12,10,(u,v)=>[x+(v*2-1)*1.02,2.44+(1-u)*.74,z+side*(u*.89)]);
  rod('walnut',[x-1.04,2.43,z+side*.90],[x+1.04,2.43,z+side*.90],.055,7);
 }
 rod('wood',[x-1.06,3.19,z],[x+1.06,3.19,z],.077,9);
 rod('walnut',[x-.80,1.89,z],[x+.80,1.89,z],.078,10);
 rod('gold',[x+.80,1.89,z],[x+.87,1.62,z+.14],.026);
 rod('gold',[x,1.89,z],[x,1.30,z],.017);cylinder('wood',x,1.19,z,.155,.23,12,.87);
 cylinder('gold',x,1.11,z,.16,.025,12);cylinder('gold',x,1.29,z,.145,.022,12);rod('gold',[x-.125,1.29,z],[x,1.37,z],.018);rod('gold',[x,1.37,z],[x+.125,1.29,z],.018);
}
export function installCourtPracticalLights(scene,root,carousel,paving,compact=false){
 const B=BABYLON,lights=[];
 // Localized warm sources only affect authored court scenery (not any
 // interior, distant land, ride or avatar). No extra shadow-map updates.
 const add=(name,x,y,z,intensity,range,include)=>{
  const L=new B.PointLight('fantasyland-practical-'+name,new B.Vector3(x,y,z),scene);L.parent=root;L.intensity=intensity;L.range=range;L.diffuse=new B.Color3(1,.71,.36);L.specular=new B.Color3(.96,.56,.22);L.includedOnlyMeshes=include;lights.push(L);
 };
 const meshes=root.getChildMeshes();
 // Per-mesh light list has a small maximum. Carousel warm light gives the
 // ornate horses and inner canopy dimension; its pool also reaches paving.
 add('lancelot',0,3.2,-116.5,compact?.75:.95,9,[paving,...carousel.getChildMeshes()]);
 if(!compact){
  const near=meshes.filter(m=>m.name.includes('snow-white')||m.name.includes('snow-paris'));
  add('snow-white-entry',12.8,3.5,-107.3,.55,9,[paving,...near]);
  const local=meshes.filter(m=>m.name.includes('excalibur')||m.name.includes('courtyard-floral'));
  add('excalibur',0,3.2,-98.8,.55,7,[paving,...local]);paving.material.maxSimultaneousLights=5;
 }
 return lights.length;
}
