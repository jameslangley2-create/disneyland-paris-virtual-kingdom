import {railwayKit,seededRailway} from './scenery-kit.js?v=station-immersion1';
import {buildRailroadTrain} from './train-model.js?v=station-immersion1';
import {railroadStation} from './routes.js?v=station-immersion1';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
export function railroadRideDistance(frame){return frame.reduced?0:82*smooth((frame.time-1.05)/(frame.duration-1.05));}
// Separate short scenic ride scene on the existing Babylon engine. The
// actual park scene remains authoritative and unrendered during travel.
// The carriage/terrain/avatar are always disposed before zone activation.
export function createRailroadRide(engine,{route,makeAvatar,compact=false,reducedMotion=false}={}){
 if(!route||typeof makeAvatar!=='function')throw Error('railroad_ride_missing');
 const B=BABYLON,scene=new B.Scene(engine);scene.metadata={railroadRide:true,vkLowMemory:compact};let disposed=false;
 try{
  const root=new B.TransformNode('railroad-scenic-corridor',scene),k=railwayKit(scene,root,{compact,prefix:'railroad-scenic'}),{box,cyl,ball,rod,poly,arch,gableRoof,lamp,sign,node}=k,r=seededRailway(route.scenery==='gardens'?551:929);
  scene.clearColor=B.Color4.FromHexString('#b7c9cefF');scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.015;scene.fogColor=B.Color3.FromHexString('#a8b7b7');
  const hemi=new B.HemisphericLight('railroad-daylight',B.Vector3.Up(),scene);hemi.intensity=.94;hemi.diffuse.set(.96,.95,.89);hemi.groundColor.set(.49,.50,.43);
  const sun=new B.DirectionalLight('railroad-sun',new B.Vector3(-.62,-.82,.52),scene);sun.intensity=.75;sun.diffuse=B.Color3.FromHexString('#ffe1ad');
  scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;scene.imageProcessingConfiguration.exposure=1.06;
  const camera=new B.FreeCamera('railroad-follow-camera',new B.Vector3(6.7,4.2,-16.9),scene);camera.minZ=.06;camera.maxZ=145;camera.fov=compact?1.08:.86;scene.activeCamera=camera;
  // Textured landscaped corridor with rails, timber sleepers, fastening
  // plates, gentle graded embankments and a short stone river crossing.
  box('grass',0,-.145,34,50,.29,126);
  for(const key of ['grass','gravel']){const t=k.material(key).diffuseTexture;if(t){t.uScale=key==='grass'?14:2;t.vScale=24;}}
  box('earth',0,-.04,34,4.2,.16,118);box('gravel',0,.035,34,3.47,.13,118);
  for(let z=-24.7;z<93;z+=.72){box('woodDark',0,.14,z,2.67,.095,.26);for(const x of [-.86,.86])box('iron',x,.193,z,.24,.02,.24);}
  for(const x of [-.86,.86]){box('black',x,.165,34,.13,.10,118);box('rail',x,.209,34,.06,.055,118);}
  // Local platform with actual paved approach under the boarding avatar.
  const platform=node('boarding-platform',root);
  box('stone',3.04,.43,-11.5,3.08,.86,20.8,platform);box('sand',3.04,.91,-11.5,3.08,.095,20.8,platform);
  box('ivory',1.53,.967,-11.5,.095,.035,20.8,platform);
  for(let z=-21.55;z<-1.1;z+=1.10){box('mortar',3.05,.969,z,2.94,.009,.026,platform);for(const x of [2.45,3.58])box('mortar',x,.97,z+.53,.018,.009,1.08,platform);}
  for(const z of [-20.6,-10.2,-2.25])lamp(4.40,.96,z,platform,.75);
  for(const z of [-18.8,-3.7]){box('dark',4.19,1.16,z,.39,.44,1.71,platform);box('wood',4.19,1.46,z,.49,.10,1.80,platform);box('woodDark',4.39,1.75,z,.11,.42,1.80,platform);}
  // Opposite platform station architecture, behind the real moving train,
  // preserving a clear camera/boarding sightline on the near platform.
  box('stone',-3.04,.43,-11.5,3.08,.86,20.8);box('sand',-3.04,.91,-11.5,3.08,.095,20.8);
  const building=node('departure-station',root,-6.10,0,-11.5);building.rotation.y=Math.PI/2;
  const source=railroadStation(route.from),storybook=source.theme==='storybook';
  box('stone',0,.42,0,19.9,.84,3.35,building);
  box(storybook?'cream':'brick',0,2.63,0,19.9,3.62,3.35,building);box('cream',0,1.02,1.69,20,.27,.13,building);
  for(let i=0;i<9;i++){const x=-8.8+i*2.20;box(storybook?'woodDark':'cream',x-1.02,2.54,1.72,.14,3.15,.12,building);
   box('dark',x,2.38,1.72,1.30,1.71,.095,building);cyl('dark',x,3.24,1.72,.65,.10,'z',1,20,building);
   box('glass',x,2.45,1.79,1.05,1.40,.035,building);box('cream',x,1.70,1.80,1.40,.11,.11,building);for(const dx of [-.59,.59])box('cream',x+dx,2.43,1.80,.105,1.61,.10,building);
   for(const dy of [-.28,.28])box('gold',x,2.43+dy,1.81,1.08,.045,.03,building);box('cream',x,2.43,1.82,.045,1.35,.03,building);arch('cream',x,3.24,1.77,.65,.12,.12,11,building);
   if(storybook){rod('woodDark',[x-1.0,4.20,1.74],[x+.80,3.98,1.74],.063,6,building);}
  }
  box('cream',0,4.35,1.74,20.1,.22,.25,building);box('roof',0,4.59,0,20.18,.36,3.72,building);
  for(const x of [-7.4,0,7.4]){const n=node('gable',building,x,0,0);box(storybook?'cream':'red',0,4.91,0,3.72,.82,3.36,n);gableRoof(0,5.22,0,3.91,3.68,.80,n);}
  if(!storybook){box('brick',0,6.0,0,2.9,2.0,3.0,building);cyl('cream',0,6.68,1.54,.78,.10,'z',1,24,building);cyl('ivory',0,6.68,1.62,.67,.07,'z',1,24,building);rod('dark',[0,6.68,1.67],[0,7.12,1.67],.034,6,building);rod('dark',[0,6.68,1.67],[.36,6.83,1.67],.034,6,building);gableRoof(0,7.02,0,3.25,3.25,1.02,building);}
  sign(storybook?'FANTASYLAND':'MAIN STREET','RAILROAD STATION',0,4.07,1.84,4.6,.72,building);
  // Green iron overhang and period lamps on the station-side platform.
  for(const z of [-20.9,-15.8,-10.7,-5.6,-1.65]){cyl('iron',-2.21,2.55,z,.115,3.18,'y',1,10);cyl('brass',-2.21,4.08,z,.17,.11,'y',1,10);rod('iron',[-2.21,3.55,z],[-3.56,4.07,z],.08,7);lamp(-3.52,.94,z,root,.65);}
  box('iron',-3.64,4.08,-11.3,3.02,.16,20.5);box('roof',-3.67,4.25,-11.3,3.16,.17,20.6);
  // A level green border, then the gardens, woodland and stream crossing.
  function tree(x,z,height,kind='broad'){
   const trunkH=height*.48;cyl('woodDark',x,trunkH/2,z,.12+height*.032,trunkH,'y',.80,8);
   if(kind==='pine')for(let j=0;j<3;j++){const y=height*(.50+j*.19),rr=height*(.28-j*.055);cyl(j%2?'pineLight':'pine',x,y,z,rr,height*.44,'y',.12,compact?8:12);}
   else{const h=height*.45;ball('pine',x,height*.66,z,h*.75,h*.73,h*.68,compact?5:7);for(let j=0;j<4;j++){let a=j*Math.PI*.5+r()*.3;ball(j%2?'leaf':'hedge',x+Math.cos(a)*h*.48,height*(.75+r()*.11),z+Math.sin(a)*h*.42,h*.61,h*.56,h*.58,compact?5:7);}ball('leafLight',x,height*.95,z,h*.45,h*.38,h*.42,compact?4:6);}
  }
  function flowers(x,z,n){for(let j=0;j<n;j++){const X=x+(r()-.5)*1.24,Z=z+(r()-.5)*1.8;ball('leaf',X,.14,Z,.105,.145,.095,3);ball(['rose','flower','lavender'][j%3],X,.27+r()*.06,Z,.072,.066,.072,4);}}
  for(const side of [-1,1]){
   for(let z=1.5;z<55;z+=4.5){const x=side*((side>0?13.2:6.1)+r()*2.0);tree(x,z,4.1+r()*3.45,(route.scenery==='woodland'||z>29||r()>.66)?'pine':'broad');}
   for(let z=-9;z<59;z+=5.8){const x=side*((side>0?19.0:11.3)+r()*5.5);tree(x,z,6.3+r()*5.0,r()>.34?'pine':'broad');}
   for(let z=-.4;z<19;z+=2.05){const x=side*3.92;ball('hedge',x,.4,z,.68,.50,1.04,5);flowers(x-side*.12,z,compact?5:9);}
   // Low park fence keeps a clean train track view.
   for(let z=3;z<22;z+=2.2){box('woodDark',side*2.86,.33,z,.12,.66,.12);rod('wood',[side*2.86,.45,z],[side*2.86,.45,z+2.2],.048,6);rod('wood',[side*2.86,.22,z],[side*2.86,.22,z+2.2],.04,6);}
  }
  box('water',0,.018,28.8,39.0,.027,7.5);
  for(let i=0;i<40;i++){const x=(r()-.5)*36,z=25.10+r()*7.3;if(Math.abs(x)<2.0)continue;const o=box('glass',x,.038,z,.24+r()*.64,.008,.036+r()*.04);o.material.alpha=.28;}
  for(const side of [-1,1]){
   box('stone',side*1.83,.28,28.8,.26,.55,7.9);box('ivory',side*1.83,.58,28.8,.37,.11,8.05);
   for(const z of [24.85,28.8,32.75]){box('stone',side*1.83,.53,z,.45,1.08,.45);box('cream',side*1.83,1.1,z,.57,.15,.57);}
  }
  // Rugged cutting develops into a true brick-lined railway tunnel.
  for(const s of [-1,1]){
   for(let i=0;i<20;i++){const z=43+r()*19,x=s*(4.8+r()*6.1);const o=ball(i%3?'rock':'rockShade',x,(.6+r()*2.1),z,1.5+r()*1.6,1.2+r()*3.2,1.2+r()*2.0,compact?4:5);o.rotation.set(r()*.58,r()*3,r()*.35);}
   box('stone',s*4.65,1.37,60.05,1.75,2.75,1.28);box('cream',s*4.65,2.79,60.05,1.95,.15,1.44);
  }
  const tunnelR=3.62,spring=1.45,mouth=59.5,end=91.5;
  for(const s of [-1,1])box('tunnel',s*(tunnelR+.18),spring/2,(mouth+end)/2,.36,spring,end-mouth);
  // Continuous arch roof and dark inner rock shell. Faces are two-sided:
  // camera and passenger stay within the verified 7.24m interior clearance.
  for(let i=0;i<16;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16,x0=tunnelR*Math.cos(a),x1=tunnelR*Math.cos(b),y0=spring+tunnelR*Math.sin(a),y1=spring+tunnelR*Math.sin(b);const o=poly('tunnelDark',[x0,y0,mouth,x1,y1,mouth,x1,y1,end,x0,y0,end],[0,1,2,0,2,3]);o.material.backFaceCulling=false;}
  for(const z of [mouth+.72,mouth+6,mouth+12,mouth+18,mouth+24]){arch(z===mouth+.72?'stone':'tunnel',0,spring,z,tunnelR,.19,.33,18);for(const s of [-1,1]){box('tunnel',s*(tunnelR+.10),spring/2,z,.20,spring,.36);box('black',s*(tunnelR-.18),2.15,z,.27,.38,.22);box('lamp',s*(tunnelR-.34),2.16,z,.075,.24,.14);}}
  box('tunnelDark',0,2.72,end-.10,7.21,5.45,.25);
  arch('stone',0,spring,mouth-.08,tunnelR,.68,1.16,21);
  for(const s of [-1,1])box('brick',s*(tunnelR+.34),spring*.5,mouth,.68,spring,1.15);
  box('stone',0,5.93,mouth,9.32,.32,1.47);sign('RAILROAD','NEXT STATION',0,5.53,mouth-.76,3.03,.52,root,true);
  for(let i=0;i<12;i++){const x=(r()-.5)*13,z=60+r()*6;ball(i%3?'rock':'rockShade',x,5.35+r()*1.55,z,1.6+r()*1.8,1.3+r()*1.0,1.5+r()*2,compact?4:5);}
  // Distant slopes hide the compressed right-of-way edges.
  for(const s of [-1,1])for(let i=0;i<6;i++){const z=-12+i*15;ball('pine',s*(19+r()*3),1.7,z,7.2,5.5+r()*2.6,9.0,compact?5:6);}
  k.batchAll();
  const train=buildRailroadTrain(scene,{compact}),actor=new B.TransformNode('railroad-seated-guest',scene);actor.parent=train.root;
  const parts=makeAvatar(scene,actor);if(!parts?.canSit||typeof parts.updatePose!=='function')throw Error('Railroad seated character unavailable');
  let elapsed=0,last=0,seatPose=false,insideTunnel=false;
  function update(frame){
   if(disposed)return;elapsed=frame.time;const dt=Math.min(.12,Math.max(0,elapsed-last));last=elapsed;
   const dist=railroadRideDistance(frame),seat=train.seat,board=smooth((elapsed-.10)/.86),isSeated=frame.reduced||board>=.995;
   const t=frame.reduced?1:board;actor.position.set(mix(seat.boardingX,seat.x,t),mix(seat.boardingY,seat.y,t),mix(seat.boardingZ,seat.z,t));actor.rotation.y=t<.76?-Math.PI/2:mix(-Math.PI/2,seat.yaw,smooth((t-.76)/.24));
   if(isSeated)actor.rotation.y=seat.yaw;seatPose=isSeated;parts.updatePose(dt,isSeated?0:.62,false,false,0,isSeated?seat.seatHeight:null);
   train.update(dist,elapsed,{reduced:frame.reduced,moving:elapsed>1.05});
   // Mild side-follow move; the camera and train both enter the actual arch.
   // No stutter/shake, and all reduced-motion cameras remain fixed.
   const reveal=frame.reduced?0:smooth((elapsed-1.05)/1.65),tunnel=frame.reduced?0:smooth((elapsed-5.9)/1.45),trainZ=train.root.position.z;
   const portrait=engine.getRenderWidth()<engine.getRenderHeight()*.85;
   // Close portrait framing follows the real boarding guest instead of
   // cropping them to the left edge. Pull back diagonally on departure to
   // make the locomotive legible; keep clear of the trackside foliage.
   const sideX=mix(mix(portrait?7.0:7.8,portrait?9.8:10.8,reveal),2.15,tunnel),
     eyeY=mix(mix(portrait?4.5:4.9,portrait?5.75:6.2,reveal),3.22,tunnel),
     eyeZ=mix(mix(portrait?-8.5:-9.0,portrait?-13.4:-12.8,reveal),-9.2,tunnel);
   const aimZ=mix(mix(portrait?-5.95:-4.9,portrait?-1.85:-1.1,reveal),portrait?-3.9:-2.6,tunnel);
   camera.fov=portrait?mix(mix(1.08,1.20,reveal),1.11,tunnel):.86;
   camera.position.set(sideX,eyeY,trainZ+eyeZ);camera.setTarget(new B.Vector3(mix(portrait?.42:0,-.04,tunnel),mix(2.22,2.25,tunnel),trainZ+aimZ));camera.getViewMatrix(true);
   insideTunnel=camera.position.z>mouth;hemi.intensity=mix(.94,.32,smooth((camera.position.z-mouth+3)/7));sun.intensity=mix(.75,.12,smooth((camera.position.z-mouth+3)/7));
   // Local soft tunnel lantern fill, no expensive postprocess on phones.
  }
  function render(){if(!disposed&&!scene.isDisposed)scene.render();}
  function dispose(){if(disposed)return;disposed=true;scene.dispose();}
  const metrics={compact,sceneMeshes:scene.meshes.length,vertices:scene.meshes.reduce((n,m)=>n+m.getTotalVertices(),0),triangles:scene.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),materials:scene.materials.length,textures:scene.textures.length,sceneryVertices:root.getChildMeshes().reduce((n,m)=>n+m.getTotalVertices(),0),avatarVertices:actor.getChildMeshes().reduce((n,m)=>n+m.getTotalVertices(),0),train:train.root.metadata};
  return {scene,camera,train,actor,parts,metrics,update,render,dispose,get seatPose(){return seatPose;},get insideTunnel(){return insideTunnel;},get disposed(){return disposed;},get elapsed(){return elapsed;}};
 }catch(error){scene.dispose();throw error;}
}
