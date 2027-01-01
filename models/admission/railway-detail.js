// Original elevated Main Street railroad on the existing station. The west
// staircase and actual Town Square-side boarding platform do not substitute
// a ground-level teleport: they climb to the very same rolling stock used
// by the moving ride. The central park gate and three station arches remain.
import {station} from '../fantasia-gardens/layout.js?v=arrival2';
import {platformStation} from '../railroad/station-layout.js?v=station-immersion1';
import {railwayKit} from '../railroad/scenery-kit.js?v=station-immersion1';
import {buildPlatformArchitecture,buildStationRails,buildStationRollingStock} from '../railroad/station-architecture.js?v=station-immersion1';
import {createStationDetailController} from '../railroad/station-detail-runtime.js?v=station-immersion1';
const s=platformStation('main-street');
export const railwayDetailLayout=Object.freeze({z:s.train.z,minX:s.train.minX,maxX:s.train.maxX,deckY:s.train.y-.12,trackY:s.train.y+.205,gauge:s.train.gauge,clearanceY:3.50,operational:true});
export function buildRailwayDetail(scene,shadows,{boarding=false,compact=false,deferDetails=compact,makeAvatar=null,onTalk=()=>{}}={}){
 const B=BABYLON,root=new B.TransformNode('main-street-railway-detail',scene),k=railwayKit(scene,root,{compact,prefix:'main-street-railway',lowMemory:compact});
 const {box,rod,sign,cyl,ball}=k,R=railwayDetailLayout,z=R.z,len=R.maxX-R.minX;
 // Existing ironwork remains an elevated deck rooted on the station piers.
 for(const side of [-1,1]){
  const zz=z+side*1.43;
  box('iron',0,4.44,zz,len,.22,.18);box('iron',0,4.78,zz,len,.16,.16);
  for(let x=R.minX+.24;x<R.maxX-.65;x+=1.20)rod('iron',[x,4.47,zz],[x+1.05,4.77,zz],.045,6);
  for(const x of [-10.2,-3.5,3.5,10.2]){rod('iron',[x,3.61,station.z-2.34],[x,4.35,zz],.092,8);rod('brass',[x,3.79,station.z-2.34],[x,4.37,z+side*1.1],.036,6);}
 }
 buildStationRails(scene,root,s,k);
 if(boarding)buildPlatformArchitecture(scene,root,s.id,k);
 else sign('RAILROAD','PLATFORM CLOSED',-10.2,2.32,station.z-2.87,.95,.49,root,true);
 sign('MAIN STREET','RAILROAD STATION',0,7.36,station.z-2.23,3.2,.63,root,true);
 k.batchAll();
 const detail=boarding?createStationDetailController(scene,root,s,{compact,deferDetails,makeAvatar,onTalk}):null;
 const train=boarding?null:buildStationRollingStock(scene,root,s,{compact,materialPool:k.materials});
 const meshes=root.getChildMeshes();
 for(const m of meshes){m.receiveShadows=true;if(shadows&&m.getTotalVertices()>400&&m.material?.name?.match(/iron|brick|roof|wood|red/))shadows.addShadowCaster(m);}
 root.stationDetailController=detail;
 root.metadata={authored:true,detailPass:2,operational:boarding,boardAccess:boarding,stationZ:station.z,highTrack:true,staticTrain:true,locomotive:'shared-railroad-train',trackGauge:R.gauge,clearanceY:R.clearanceY,vertices:meshes.reduce((n,m)=>n+m.getTotalVertices(),0),triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),batches:meshes.length,trainVertices:detail?detail.root.metadata.trainVertices:train.root.metadata.vertices,deferredDetail:!!detail&&deferDetails};
 return root;
}
