// The generic ground plane is only backdrop, not explorable terrain.
// This envelope follows the developed Paris park route. It excludes
// backstage space outside the covered arcades and behind the closed castle.
// Keep the arrival/hotel forecourt untouched and allow isolated rooms to
// use their own layout colliders (the caller checks indoor state first).
import {street} from './street-ground.js?v=2';
import {arcadeLimits} from './arcade-layout.js?v=1';
import {station,hotel,stationPlazaEdge,stationPlazaHalfWidth} from '../fantasia-gardens/layout.js?v=arrival2';
import {cityHall} from '../town-square/layout.js?v=1';
import {onDragonWestPath} from '../castle/ground-layout.js?v=hall1';
import {castlePassage,fantasylandBlocks} from '../fantasyland/layout.js?v=royal-gardens-final';
const BODY=.34;
export function parkBoundaryBlocks(x,z,pad=BODY,fantasylandOpen=false){
 if(!Number.isFinite(x)||!Number.isFinite(z))return true;
 if(fantasylandOpen&&onDragonWestPath(x,z,pad))return false;
 const u=Math.abs(x);
 // Forecourt + admission building: current hotel collision already spans its
 // width. The corridor on the park side narrows to the station portal.
 if(z>=hotel.backZ-pad)return false;
 if(z>station.z+station.halfD)return u>stationPlazaHalfWidth(z)-pad;
 // Allow town square side entrances, City Hall and the arcade approaches.
 if(z>=arcadeLimits.zStart)return u>Math.max(cityHall.x+cityHall.halfW,arcadeLimits.outer)-pad;
 // The two covered arcades are the outermost traversable Main Street route.
 if(z>=arcadeLimits.zEnd)return u>arcadeLimits.outer-pad;
 // Open Central Plaza extends slightly farther than the arcades.
 if(z>=street.plazaZ-street.plazaHalfD+pad)return u>street.plazaHalfW-pad;
 // Only the paved castle approach extends beyond the plaza. The castle's
 // own footprint stops entry into its facade; no future land can be reached
 // by walking around the sides or behind the placeholder.
 if(fantasylandOpen){if(z<=castlePassage.startZ)return fantasylandBlocks(x,z,pad);return u>10-pad;}
 return u>10-pad||z<street.castleZ+3+pad;
}

// A small number of visible, themed fence lines make the newly enforced
// edge feel intentional. Existing building / arcade walls already define
// most of the street; only exposed station shoulders and plaza edges need
// visible rails. No additional obstacles beyond the shared boundary above.
export function buildParkBoundaryFences(scene,shadows,castlePlaza=false){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,root=new B.TransformNode('park-development-perimeter',scene);
 const mats={},parts={};for(const [key,hex] of Object.entries({iron:'#285149',stone:'#d3c0a4',gold:'#bfa66d'})){
  const m=mats[key]=new B.StandardMaterial('park-perimeter-'+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.14,.14,.14);parts[key]=[];
 }
 function put(m,key,x,y,z){m.position.set(x,y,z);m.material=mats[key];m.parent=root;m.isPickable=false;parts[key].push(m);return m;}
 function box(n,key,x,y,z,w,h,d,yaw=0){const m=put(M.CreateBox(n,{width:w,height:h,depth:d},scene),key,x,y,z);m.rotation.y=yaw;return m;}
 function rod(n,key,a,b,r){const A=new V(...a),D=new V(...b),v=D.subtract(A),c=A.add(v.scale(.5));const m=put(M.CreateCylinder(n,{height:v.length(),diameter:2*r,tessellation:6},scene),key,c.x,c.y,c.z);m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(V.Up(),v.normalize(),new B.Quaternion());return m;}
 const end=castlePlaza?-66.15:street.plazaZ-street.plazaHalfD;
 const lines=[];for(const side of [-1,1]){
  for(let i=1;i<stationPlazaEdge.length;i++){const a=stationPlazaEdge[i-1],b=stationPlazaEdge[i];lines.push([[side*a.w,a.z+.02],[side*b.w,b.z-.02]]);}
  lines.push([[side*street.plazaHalfW,street.plazaZ+street.plazaHalfD-.15],[side*street.plazaHalfW,end]]);
  if(!castlePlaza)lines.push([[side*10,end],[side*street.plazaHalfW,end]]);
 }
 for(const [a,b] of lines){const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),n=Math.ceil(len/2.1);
  box('boundary-low-stone-curb','stone',(a[0]+b[0])/2,.13,(a[1]+b[1])/2,.26,.23,len,yaw);
  for(const y of [.43,1.04])rod('boundary-green-rail','iron',[a[0],y,a[1]],[b[0],y,b[1]],.032);
  for(let i=0;i<=n;i++){const f=i/n,x=a[0]+dx*f,z=a[1]+dz*f;box('boundary-post-base','stone',x,.20,z,.37,.32,.37);rod('boundary-post','iron',[x,.35,z],[x,1.20,z],.055);put(M.CreateSphere('boundary-finial',{diameter:.13,segments:6},scene),'gold',x,1.24,z);}
  for(let i=1;i<Math.ceil(len/.28);i++){const f=i/Math.ceil(len/.28),x=a[0]+dx*f,z=a[1]+dz*f;rod('boundary-picket','iron',[x,.38,z],[x,1.07,z],.016);}
 }
 for(const [key,meshes] of Object.entries(parts)){const m=B.Mesh.MergeMeshes(meshes,true,true);if(!m)continue;m.name='park-perimeter-'+key+'-batch';m.parent=root;m.isPickable=false;m.receiveShadows=true;}
 root.metadata={authored:true,temporaryParkEdges:lines.length};return root;
}
