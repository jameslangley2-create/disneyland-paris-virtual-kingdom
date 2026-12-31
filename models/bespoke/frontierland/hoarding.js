// Authored low-footprint temporary construction wall: cream panels, galvanized
// uprights, original character notices and dark blue/gold project plaque.
// Shared dimensions drive the actual plaza collision and asset preview.
import {loadGateway} from './gateway-loader.js?v=hoarding1';
export const hoardingLayout=Object.freeze({width:20.7,height:3.62,frontZ:3.85,panelCount:7,depth:.115,postWidth:.155,returnDepth:3.92});
export const frontierlandTeaserPlacement=Object.freeze({x:32.12,y:.121,z:-58.75,yaw:-Math.PI/2,scale:.65});
const point=(x,z,p)=>[p.x+(Math.cos(p.yaw)*x+Math.sin(p.yaw)*z)*p.scale,p.z+(-Math.sin(p.yaw)*x+Math.cos(p.yaw)*z)*p.scale];
export function frontierlandTeaserBlocks(x,z,pad=.34){
 const p=frontierlandTeaserPlacement,h=hoardingLayout,dx=(x-p.x)/p.scale,dz=(z-p.z)/p.scale,c=Math.cos(p.yaw),s=Math.sin(p.yaw),u=dx*c-dz*s,v=dx*s+dz*c,margin=pad/p.scale;
 // The whole closed construction footprint meets the old perimeter;
 // no player can enter it even if the GLB or texture fails to download.
 return Math.abs(u)<h.width/2+margin+.10&&v<h.frontZ+margin+.16&&v>h.frontZ-h.returnDepth-margin-8;
}
const color=(B,s)=>B.Color3.FromHexString(s);
export function buildHoarding(B,scene,parent,{compact=false,shadows=null}={}){
 const h=hoardingLayout,root=new B.TransformNode('frontierland-construction-hoarding',scene);root.parent=parent;
 const mats={},batches=new Map(),M=B.MeshBuilder;
 for(const [k,hex] of Object.entries({cream:'#e6d8be',post:'#9da6aa',postEdge:'#c8ccca',postBase:'#7a868b',bolt:'#667177',skirt:'#d5c7a9'})){
  const m=new B.StandardMaterial('frontier-hoarding-'+k,scene);m.diffuseColor=color(B,hex);m.specularColor.setAll(k==='cream'?.025:.11);m.specularPower=44;mats[k]=m;
 }
 function box(k,x,y,z,w,height,d){const mesh=M.CreateBox('frontier-hoarding-part',{width:w,height,depth:d},scene);mesh.parent=root;mesh.position.set(x,y,z);mesh.material=mats[k];mesh.isPickable=false;if(!batches.has(k))batches.set(k,[]);batches.get(k).push(mesh);return mesh;}
 const W=h.width/h.panelCount,H=h.height,f=h.frontZ;
 const p=[],n=[],i=[],uv=[];
 for(let j=0;j<h.panelCount;j++){
  const center=-h.width/2+W*(j+.5),lo=center-W/2+.026,hi=center+W/2-.026;
  box('cream',center,H/2,f,W-.052,H,h.depth);
  box('skirt',center,.12,f+.019,W-.052,.19,.15);
  // Seven separate vinyl faces, not a photograph stretched over a rectangle.
  const z=f+h.depth/2+.003,y0=.225,y1=H-.015,idx=p.length/3;
  p.push(lo,y0,z,hi,y0,z,hi,y1,z,lo,y1,z);n.push(0,0,1,0,0,1,0,0,1,0,0,1);
  const left=scene.useRightHandedSystem?(j+.001)/h.panelCount:1-(j+.001)/h.panelCount,right=scene.useRightHandedSystem?(j+.999)/h.panelCount:1-(j+.999)/h.panelCount;
  uv.push(left,0,right,0,right,1,left,1);i.push(idx,idx+1,idx+2,idx,idx+2,idx+3);
 }
 const art=new B.Mesh('frontier-hoarding-artwork-panels',scene),vd=new B.VertexData();vd.positions=p;vd.normals=n;vd.indices=i;vd.uvs=uv;vd.applyToMesh(art);art.parent=root;art.isPickable=false;
 const painted=new B.StandardMaterial('frontier-hoarding-paint',scene);painted.diffuseColor.set(1,1,1);painted.specularColor.set(.025,.025,.025);painted.emissiveColor.set(.06,.055,.043);painted.backFaceCulling=false;
 // Use authored, resolution-bounded SVG files; no remote fonts or images.
 // A static same-origin SVG decodes as a normal GPU texture.
 if(typeof document!=='undefined'){const texture=new B.Texture(new URL(compact?'./hoarding-art-compact.svg?v=1':'./hoarding-art.svg?v=1',import.meta.url).href,scene,compact,true,compact?B.Texture.BILINEAR_SAMPLINGMODE:B.Texture.TRILINEAR_SAMPLINGMODE);
 texture.wrapU=texture.wrapV=B.Texture.CLAMP_ADDRESSMODE;texture.anisotropicFilteringLevel=compact?2:4;painted.diffuseTexture=texture;}else painted.diffuseColor=color(B,'#e6d8be');art.material=painted;art.receiveShadows=true;
 function post(x,z){box('post',x,H/2+.025,z,h.postWidth,H+.075,.23);box('postEdge',x-.036,H/2+.025,z+.127,.05,H+.075,.032);box('postBase',x,.115,z,.25,.23,.35);for(const y of [.42,H-.35])box('bolt',x,y,z+.137,.052,.052,.024);}
 for(let j=0;j<=h.panelCount;j++)post(-h.width/2+j*W,f+.015);
 // Two posts and solid painted returns each end prevent visible side gaps.
 for(const side of [-1,1]){
  const x=side*h.width/2,segments=2,depth=h.returnDepth/segments;
  for(let j=0;j<segments;j++){const z=f-(j+.5)*depth;box('cream',x,H/2,z,h.depth,H,depth-.035);box('skirt',x,.12,z,.15,.19,depth-.035);post(x,f-(j+1)*depth);}
 }
 for(const [k,meshes] of batches){const merged=B.Mesh.MergeMeshes(meshes,true,true,undefined,false,true);if(!merged)continue;merged.name='frontier-hoarding-'+k+'-batch';merged.parent=root;merged.material=mats[k];merged.isPickable=false;merged.receiveShadows=true;if(shadows&&k==='cream')shadows.addShadowCaster(merged);}
 root.metadata={closed:true,panels:h.panelCount,temporaryHoarding:true,triangleCount:root.getChildMeshes().reduce((s,m)=>s+(m.getTotalIndices?.()||0)/3,0),artTexture:compact?'compact':'full'};
 return root;
}
export function buildFrontierlandTeaser(scene,shadows,options={}){
 const B=BABYLON,p=frontierlandTeaserPlacement;
 // Batch at model origin; applying the placement before Mesh.MergeMeshes
 // would bake world-space positions and then transform them a second time.
 const root=new B.TransformNode('frontierland-closed-teaser',scene);
 const wall=buildHoarding(B,scene,root,{...options,shadows});
 const ground=B.MeshBuilder.CreateBox('frontierland-construction-ground',{width:21.0,height:.26,depth:10.45},scene);ground.position.set(0,-.13,-1.05);ground.parent=root;ground.isPickable=false;ground.receiveShadows=true;
 const soil=new B.StandardMaterial('frontierland-construction-earth',scene);soil.diffuseColor=color(B,'#85735e');soil.specularColor.set(.02,.02,.02);ground.material=soil;
 root.position.set(p.x,p.y,p.z);root.rotation.y=p.yaw;root.scaling.setAll(p.scale);
 root.metadata={closed:true,teaserOnly:true,placement:p,wall:wall.metadata,gateLoaded:false};
 root.gateLoading=typeof document==='undefined'?Promise.resolve(false):loadGateway(B,scene,new URL('./fort-comstock-gateway.glb?v=1',import.meta.url),{parent:root,mirrorX:!scene.useRightHandedSystem,compact:!!options.compact}).then(result=>{
  if(root.isDisposed?.()||scene.isDisposed){result.root.dispose(false,true);return false;}
  for(const mesh of result.root.getChildMeshes()){mesh.isPickable=false;if(shadows)shadows.addShadowCaster(mesh);}
  root.metadata={...root.metadata,gateLoaded:true,gateTriangles:result.triangleCount,gateVertices:result.vertexCount};return true;
 }).catch(error=>{console.warn('Frontierland teaser asset unavailable; closed hoarding remains',error.message);return false;});
 return root;
}
export function frontierlandTeaserWorldBounds(){const p=frontierlandTeaserPlacement,h=hoardingLayout;return {frontX:point(0,h.frontZ,p)[0],minZ:point(-h.width/2,0,p)[1],maxZ:point(h.width/2,0,p)[1]};}
