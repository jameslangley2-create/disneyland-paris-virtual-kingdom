import {installBespokeAsset} from "../bespoke/assets.js?v=station3";
import {streetUrns,buildStreetAtmosphere} from "./street-atmosphere.js?v=emporium1";
import {streetTrees,buildStreetGreenery} from "./street-greenery.js?v=visualrefresh3";
import {makeDetailTextures,buildStreetContactShading,buildLampContactShading} from "./surface-detail.js?v=streetcolor1";
// Shared compressed Main Street coordinates, Paris-oriented. The park guest
// walks towards -Z, so west/visitor-left is +X. Dimensions are game scale,
// not a survey of the real park.
export const street={startZ:12,endZ:-49,streetHalf:13,castleZ:-75,plazaZ:-58,plazaHalfW:32,plazaHalfD:9,worldMinZ:-96};
export const streetCross={minZ:-20,maxZ:-14};
export const streetLamps=[-1,1].flatMap(side=>[-24,-34,-44].map(z=>({x:side*9.9,z,r:.30})));
const streetSolid=[...streetLamps,...streetTrees,...streetUrns];
export const streetGroundBlocks=(x,z,pad=.34)=>streetSolid.some(b=>Math.hypot(x-b.x,z-b.z)<b.r+pad);
export function buildMainStreetGround(scene,paving,shadows,reducedMotion=()=>false,{detailedCrowns=false}={}){
 const B=BABYLON,root=new B.TransformNode('paris-main-street-ground',scene),mats={};
 function color(name,hex){const m=new B.StandardMaterial('ms-ground-'+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.05,.05,.05);return m;}
 mats.iron=color('iron','#2d524e');mats.brass=color('brass','#b79a58');mats.lamp=color('lamp','#ffdc91');mats.lamp.emissiveColor.set(.48,.31,.11);mats.road=color('road','#ae9990');mats.kerb=color('kerb','#b8a38c');mats.rail=color('rail','#655753');mats.sleeper=color('sleeper','#806c61');mats.drain=color('drain','#55534a');mats.limestone=color('limestone','#c7b49a');mats.inlay=color('inlay','#8d7362');mats.cover=color('cover','#766d5c');
 const compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches||scene.getEngine().getCaps().maxTextureSize<2048;
 const roadDetail=makeDetailTextures(scene,'road',{compact,repeatU:4,repeatV:11});mats.road.diffuseColor.set(1,1,1);mats.road.diffuseTexture=roadDetail.diffuse;mats.road.specularColor.set(.055,.047,.040);if(roadDetail.bump){mats.road.bumpTexture=roadDetail.bump;mats.road.bumpTexture.level=.62;}
 mats.trackBed=color('track-bed','#ffffff');mats.trackBed.diffuseColor.set(.91,.78,.73);mats.trackBed.diffuseTexture=roadDetail.diffuse;
 const sidewalkDetail=makeDetailTextures(scene,'sidewalk',{compact,repeatU:1,repeatV:14});mats.sidewalk=color('sidewalk','#ffffff');mats.sidewalk.diffuseTexture=sidewalkDetail.diffuse;mats.sidewalk.specularColor.set(.08,.075,.065);if(sidewalkDetail.bump){mats.sidewalk.bumpTexture=sidewalkDetail.bump;mats.sidewalk.bumpTexture.level=.43;}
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
 // Keep the original lamps visible until the locally authored GLB has
 // been fetched, validated and installed as one atomic replacement.
 const oldLamps=[];
 for(const [m,group] of lampPieces){const mesh=B.Mesh.MergeMeshes(group,true,true);mesh.name='ms-lamp-fallback-'+m.name;mesh.parent=root;mesh.isPickable=false;mesh.freezeWorldMatrix();oldLamps.push(mesh);}
 lampPieces.clear();
 installBespokeAsset(scene,root,'lantern',streetLamps,oldLamps,shadows);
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
 // The real Paris street has a deeper brick-red band following tram rails.
 // Match the road's physical UV scale, not a squeezed texture repeat.
 for(const x of [-2.90,2.90]){
  const track=ground('ms-tram-paver-band',x,-21,1.11,56,mats.trackBed,.113);
  const uv=track.getVerticesData(B.VertexBuffer.UVKind);
  for(let i=0;i<uv.length;i+=2){uv[i]=uv[i]*1.11/18+(x+9-.555)/18;uv[i+1]=uv[i+1]*56/l+5/l;}
  track.setVerticesData(B.VertexBuffer.UVKind,uv);
 }
 // Paris streetcar tracks continue the Town Square rails (flush; no barrier).
 // Four thin rails and grooves aligned with the previous two tracks at z=7.
 for(const x of [-3.37,-2.43,2.43,3.37]){box('ms-tram-rail-groove',x,.123,-21, .11,.013,56,mats.sleeper);box('ms-tram-rail',x,.14,-21,.045,.018,56,mats.rail);}
 ground('ms-central-plaza',0,street.plazaZ,street.plazaHalfW*2,street.plazaHalfD*2,paving,.10);
 ground('ms-castle-approach',0,-69,20,6,paving,.10);
 buildStreetContactShading(scene,root,street);buildLampContactShading(scene,root,[...streetLamps,...streetTrees]);
 const greenery=buildStreetGreenery(scene,root,streetLamps,compact,{detailedCrowns});
 const atmosphere=buildStreetAtmosphere(scene,root,streetLamps,compact,reducedMotion);
 root.metadata={detailPass:5,greenery,atmosphere,flushStreetDressing:true,streetLampCount:streetLamps.length,authoredPavers:true,contactShading:true};
 return root;
}
