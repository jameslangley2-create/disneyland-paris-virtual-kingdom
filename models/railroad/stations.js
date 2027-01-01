import {platformStation} from './station-layout.js?v=station-immersion1';
import {railwayKit} from './scenery-kit.js?v=station-immersion1';
import {buildPlatformArchitecture,buildStationRails} from './station-architecture.js?v=station-immersion1';
import {createStationDetailController} from './station-detail-runtime.js?v=station-immersion1';
// Fantasyland receives a matching physical train, raised stone platform,
// storybook station façade and actual conductor. All architecture stays on
// the existing district's south edge; the park perimeter is not expanded.
export function buildFantasylandRailroadStation(scene,parent,{compact=false,deferDetails=compact,makeAvatar=null,onTalk=()=>{}}={}){
 const B=BABYLON,s=platformStation('fantasyland'),root=new B.TransformNode('fantasyland-railroad-station',scene);root.parent=parent;
 const k=railwayKit(scene,root,{compact,prefix:'fantasy-rail-station',lowMemory:compact}),{box,cyl,ball,rod,arch,sign,gableRoof,lamp,node}=k;
 const b=s.building,cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,w=b.maxX-b.minX,d=b.maxZ-b.minZ,facadeZ=b.minZ;
 const house=node('storybook-station-facade',root,cx,0,cz);
 box('stone',0,.30,0,w,.6,d,house);box('cream',0,2.0,0,w,3,d,house);
 box('sand',0,.64,-d/2,w,.25,.13,house);box('woodDark',0,3.48,-d/2,w,.22,.18,house);
 for(let i=0;i<8;i++){
  const x=-9.0+i*2.55,z=-d/2-.02;
  box('woodDark',x-1.12,2.01,z,.16,2.79,.17,house);
  box('woodDark',x,1.80,z,1.27,1.58,.12,house);
  box('glass',x,1.84,z-.08,1.13,1.33,.055,house);
  arch('stone',x,2.52,z-.11,.62,.13,.14,11,house);
  box('sand',x,1.04,z-.12,1.46,.13,.23,house);
  for(const dv of [-.24,.25])box('brass',x,1.84+dv,z-.112,1.14,.036,.026,house);
  box('brass',x,1.84,z-.14,.046,1.31,.028,house);
 }
 // A series of three carved timber gables gives the station a lower,
 // fairy-tale profile rather than importing Main Street's clock tower.
 box('roof',0,3.66,0,w+.3,.25,d+.25,house);
 for(const x of [-7.0,0,7.0]){const h=node('story-gable',house,x,0,0);
  gableRoof(0,3.73,0,6.91,d+.30,1.18,h);rod('woodDark',[-2.75,3.79,-d/2-.18],[0,4.86,-d/2-.18],.07,6,h);
  rod('woodDark',[2.75,3.79,-d/2-.18],[0,4.86,-d/2-.18],.07,6,h);box('woodDark',0,4.09,-d/2-.17,.13,.66,.13,h);
 }
 for(const x of [-10.48,10.48]){box('brick',x,4.22,.55,.57,1.72,.70,house);box('stone',x,5.1,.55,.72,.18,.83,house);}
 sign('FANTASYLAND','RAILROAD STATION',0,3.19,-d/2-.12,4.96,.67,house,true);
 for(const x of [-8.1,8.1]){const z=-d/2-.12;box('iron',x,2.89,z,.17,.10,.13,house);box('lamp',x,2.70,z-.08,.19,.28,.17,house);box('iron',x,2.53,z,.19,.07,.19,house);}
 // Platform side is open to the gardens. A painted canopy over the back
 // wall, terminal fence and warm hanging lights register as a real station.
 buildStationRails(scene,root,s,k);buildPlatformArchitecture(scene,root,s.id,k);
 k.batchAll();const detail=createStationDetailController(scene,root,s,{compact,deferDetails,makeAvatar,onTalk});
 const meshes=root.getChildMeshes();
 root.stationDetailController=detail;
 root.metadata={railroadStation:s.id,operational:true,gradeLevel:false,physicalStairs:true,vertices:meshes.reduce((n,m)=>n+m.getTotalVertices(),0),compact,trainVertices:detail.root.metadata.trainVertices,deferredDetail:!!detail&&deferDetails};
 return root;
}
