// Shared compressed Main Street coordinates, Paris-oriented. The park guest
// walks towards -Z, so west/visitor-left is +X. Dimensions are game scale,
// not a survey of the real park.
export const street={startZ:12,endZ:-49,streetHalf:13,castleZ:-75,plazaZ:-58,plazaHalfW:32,plazaHalfD:9,worldMinZ:-96};
export const streetCross={minZ:-20,maxZ:-14};
export const streetLamps=[-1,1].flatMap(side=>[-24,-34,-44].map(z=>({x:side*9.9,z,r:.30})));
export const streetGroundBlocks=(x,z,pad=.34)=>streetLamps.some(b=>Math.hypot(x-b.x,z-b.z)<b.r+pad);
export function buildMainStreetGround(scene,paving){
 const B=BABYLON,root=new B.TransformNode('paris-main-street-ground',scene),mats={};
 function color(name,hex){const m=new B.StandardMaterial('ms-ground-'+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.05,.05,.05);return m;}
 mats.iron=color('iron','#2d524e');mats.brass=color('brass','#b79a58');mats.lamp=color('lamp','#ffdc91');mats.lamp.emissiveColor.set(.48,.31,.11);mats.road=color('road','#ae9990');mats.kerb=color('kerb','#b8a38c');mats.rail=color('rail','#655753');mats.sleeper=color('sleeper','#806c61');mats.drain=color('drain','#55534a');mats.limestone=color('limestone','#c7b49a');mats.inlay=color('inlay','#8d7362');mats.cover=color('cover','#766d5c');
 const tiles=new B.DynamicTexture('ms-road-brick-pattern',512,scene,true),c=tiles.getContext();c.fillStyle='#8f7e75';c.fillRect(0,0,512,512);
 const tones=['#b9a39a','#b39b90','#bca69a','#ab958a','#c1aaa0','#af9a92'];
 for(let row=0;row<32;row++)for(let i=-1;i<16;i++){const x=i*32+(row%2)*16,y=row*16;c.fillStyle=tones[Math.floor(Math.abs(Math.sin((row+7)*173.79+(i+2)*43.14))*tones.length)%tones.length];c.fillRect(x+1,y+1,30,14);c.fillStyle='rgba(255,236,213,.17)';c.fillRect(x+2,y+1,28,1);c.fillStyle='rgba(96,67,51,.14)';c.fillRect(x+2,y+13,28,1);for(let j=0;j<3;j++){const xx=x+3+((row*37+i*43+j*11+999)%24),yy=y+2+((i*19+j*5+row+99)%10);c.fillRect(xx,yy,1,1);}}
 tiles.update();tiles.uScale=4;tiles.vScale=11;mats.road.diffuseTexture=tiles;
 const pavingTex=new B.DynamicTexture('ms-sidewalk-stone',256,scene,true),d=pavingTex.getContext();d.fillStyle='#a59b8a';d.fillRect(0,0,256,256);
 for(let row=0;row<8;row++)for(let i=-1;i<8;i++){let x=i*32+(row%2)*16,y=row*32;d.fillStyle=['#cfbda4','#c5b69e','#cdbca8','#bfae97'][(row*9+i+12)%4];d.fillRect(x+1,y+1,30,30);d.fillStyle='rgba(255,246,221,.25)';d.fillRect(x+2,y+1,28,1);d.fillRect(x+1,y+2,1,27);d.fillStyle='rgba(84,68,51,.14)';d.fillRect(x+2,y+30,28,1);}
 pavingTex.update();pavingTex.uScale=1;pavingTex.vScale=14;mats.sidewalk=color('sidewalk','#ddccae');mats.sidewalk.diffuseTexture=pavingTex;
 function ground(name,x,z,w,l,m,y=.09){const o=B.MeshBuilder.CreateGround(name,{width:w,height:l},scene);o.position.set(x,y,z);o.material=m;o.parent=root;o.receiveShadows=true;o.isPickable=false;return o;}
 function box(name,x,y,z,w,h,l,m){const o=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:l},scene);o.position.set(x,y,z);o.material=m;o.parent=root;o.receiveShadows=true;o.isPickable=false;return o;}
 const z=(street.startZ+street.endZ)/2,l=street.startZ-street.endZ;
 ground('ms-rose-brick-road',0,z,18,l,mats.road,.11);
 for(const s of [-1,1]){
  ground('ms-sidewalk',s*11,z,4.55,l,mats.sidewalk,.135);box('ms-stone-kerb',s*9.1,.14,z,.25,.13,l,mats.kerb);
  ground('ms-town-square-arcade-approach',s*23,17.5,21.5,11,paving,.09);
  ground('ms-cross-street',s*21.5,-17,18,6,paving,.10);
  ground('ms-arcade-plaza-approach',s*24,-52,19,6,paving,.09);
 }
 // Victorian street furnishings; do not place posts at shop thresholds or
 // along the two covered routes. Batch by material after creating them.
 const lampPieces=new Map();
 function piece(m,o){o.parent=root;o.material=m;o.isPickable=false;if(!lampPieces.has(m))lampPieces.set(m,[]);lampPieces.get(m).push(o);return o;}
 function cylinder(name,x,y,z,r,h,m,top=1,n=10){const o=B.MeshBuilder.CreateCylinder(name,{height:h,diameterBottom:r*2,diameterTop:r*2*top,tessellation:n},scene);o.position.set(x,y,z);return piece(m,o);}
 for(const b of streetLamps){
  const {x,z}=b;cylinder('ms-lamp-base',x,.22,z,.30,.36,mats.iron,.74,8);
  cylinder('ms-lamp-foot',x,.55,z,.16,.48,mats.iron,.57);
  cylinder('ms-lamp-pole',x,1.88,z,.065,2.25,mats.iron,.75);
  cylinder('ms-lamp-lower-trim',x,.80,z,.105,.11,mats.brass,.86);
  cylinder('ms-lamp-globe-base',x,3.04,z,.22,.12,mats.iron);
  cylinder('ms-lamp-globe',x,3.34,z,.22,.48,mats.lamp,.77,8);
  for(let k=0;k<8;k++){const a=k*Math.PI/4;cylinder('ms-lamp-globe-frame',x+.196*Math.cos(a),3.34,z+.196*Math.sin(a),.018,.49,mats.iron,.84,6);}
  cylinder('ms-lamp-roof',x,3.67,z,.28,.24,mats.iron,.15,8);
  cylinder('ms-lamp-finial',x,3.87,z,.05,.17,mats.brass,.05,8);
 }
 // Flush period utility covers, cast-iron gutters and paving expansion
 // joints: every accent is less than 2cm high, with no new obstacle.
 function inset(name,x,y,z,w,h,l,m){return piece(m,box(name,x,y,z,w,h,l,m));}
 for(const side of [-1,1]){
  for(const zz of [7,-3,-12,-22,-31,-40,-46]){
   const x=side*8.83;
   inset('ms-gutter-drain',x,.133,zz,.33,.018,.53,mats.drain);
   for(let j=0;j<6;j++)inset('ms-drain-grate',x,.146,zz-.205+j*.08,.29,.009,.023,mats.cover);
  }
  // Inset bands mark the end of the sidewalks and the Flower/Market
  // Street opening without creating raised thresholds.
  for(const zz of [11.8,-14.18,-19.82,-48.8])for(let j=0;j<9;j++)inset('ms-sidewalk-inlaid-border',side*(9.28+j*.45),.143,zz,.41,.012,.21,mats.limestone);
  // Small stone kerb joints give rhythm to the otherwise seamless curb.
  for(let zz=11.2;zz>-49;zz-=1.48)inset('ms-kerb-joint',side*9.1,.207,zz,.23,.008,.018,mats.inlay);
  for(const zz of [2,-10,-27,-39]){
   const x=side*7.4;
   cylinder('ms-cast-service-cover',x,.127,zz,.24,.023,mats.drain,1,12);
   cylinder('ms-cast-service-inscription',x,.141,zz,.18,.008,mats.cover,1,12);
   for(let j=-2;j<=2;j++)inset('ms-service-cover-grip',x+j*.056,.151,zz,.018,.007,.21,mats.drain);
  }
 }
 for(const [m,group] of lampPieces){const mesh=B.Mesh.MergeMeshes(group,true,true);mesh.name='ms-lamp-batch-'+m.name;mesh.parent=root;mesh.isPickable=false;mesh.freezeWorldMatrix();}
 // Paris streetcar tracks continue the Town Square rails (flush; no barrier).
 // Four thin rails and grooves aligned with the previous two tracks at z=7.
 for(const x of [-3.37,-2.43,2.43,3.37]){box('ms-tram-rail-groove',x,.123,-21, .11,.013,56,mats.sleeper);box('ms-tram-rail',x,.14,-21,.045,.018,56,mats.rail);}
 ground('ms-central-plaza',0,street.plazaZ,street.plazaHalfW*2,street.plazaHalfD*2,paving,.10);
 ground('ms-castle-approach',0,-69,20,6,paving,.10);
 root.metadata={detailPass:2,flushStreetDressing:true,streetLampCount:streetLamps.length};
 return root;
}
