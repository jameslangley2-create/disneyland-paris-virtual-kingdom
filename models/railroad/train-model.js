import {railwayKit,seededRailway} from './scenery-kit.js?v=station-immersion1';
// Original late-19th-century narrow-gauge steam locomotive, tender and
// open-sided passenger carriage. The coach includes a real board opening,
// bench and articulated seat position for the signed-in guest's avatar.
export function buildRailroadTrain(scene,{compact=false,parked=false,materialPool=null,far=false}={}){
 const B=BABYLON,root=new B.TransformNode('railroad-travelling-train',scene),k=railwayKit(scene,root,{compact,prefix:'railroad-train',materialPool,lowMemory:parked&&compact,farGeometry:far}),{node,box,cyl,ball,rod,gableRoof,sign}=k,wheels=[],r=seededRailway(834);
 const floorY=.92,seatHeight=.68,coachZ=-5.65,coach=node('passenger-coach',root,0,0,coachZ),engine=node('locomotive',root,0,0,5.5),tender=node('tender',root,0,0,.55);
 // Turning wheels are genuine local-axis assemblies; decorative hub,
 // segmented spokes and rims travel with the driving wheels.
 function axle(z,radius,parent=root,decorated=true){
  const a=node('axle',parent,0,radius+.19,z);wheels.push({node:a,radius});
  cyl('dark',0,0,0,.073,2.1,'x',1,8,a);
  for(const s of [-1,1]){
   const x=s*.86;
   cyl('black',x,0,0,radius,.20,'x',1,parked?12:compact?18:24,a);cyl('rail',x+s*.11,0,0,radius*.97,.035,'x',1,parked?12:compact?18:24,a);
   if(decorated&&!far){cyl('ruby',x+s*.132,0,0,radius*.83,.036,'x',1,parked?12:18,a);cyl('black',x+s*.158,0,0,radius*.70,.036,'x',1,parked?12:18,a);
    for(let i=0;i<(parked?5:compact?7:9);i++){const angle=i*Math.PI*2/(parked?5:compact?7:9);rod('ruby',[x+s*.19,0,0],[x+s*.19,Math.cos(angle)*radius*.76,Math.sin(angle)*radius*.76],.028,5,a);}}
   if(far)cyl('ruby',x+s*.122,0,0,radius*.78,.025,'x',1,8,a);
   cyl('brass',x+s*.19,0,0,.10,.055,'x',1,parked?7:10,a);
  }
  return a;
 }
 for(const z of [-1.42,-.05])axle(z,.58,engine);for(const z of [1.30,2.05])axle(z,.32,engine);
 for(const z of [-.85,.85])axle(z,.34,tender);for(const z of [-2.20,2.20])axle(z,.38,coach);
 // Hardwood/red chassis and brass mechanically readable running gear.
 box('black',0,.66,.15,1.91,.27,5.15,engine);box('red',0,.84,.15,1.98,.13,5.04,engine);
 for(const side of [-1,1]){
  const x=side*1.04;rod('brass',[x,.68,-1.42],[x,.68,-.05],.055,8,engine);rod('iron',[x,.72,-.05],[x,.93,1.18],.048,8,engine);
  box('brass',x,.92,.28,.08,.08,4.82,engine);
 }
 // Boiler, firebox, smokebox, individual polished brass bands and chimney.
 box('black',0,1.28,-1.39,1.48,.74,1.35,engine);
 cyl('iron',0,1.67,.43,.69,3.57,'z',1,compact?24:32,engine);
 cyl('black',0,1.67,2.02,.69,.71,'z',1,24,engine);
 for(const z of [-1.30,-.52,.26,1.07,1.68])cyl('brass',0,1.67,z,.714,.085,'z',1,24,engine);
 cyl('rail',0,1.67,2.43,.47,.10,'z',1,24,engine);cyl('black',0,1.67,2.49,.37,.085,'z',1,24,engine);cyl('brass',0,1.67,2.55,.08,.045,'z',1,10,engine);
 cyl('black',0,2.43,1.64,.22,.68,'y',1.24,16,engine);cyl('brass',0,2.77,1.64,.27,.10,'y',1.04,16,engine);cyl('black',0,2.88,1.64,.33,.15,'y',1.06,16,engine);
 for(const z of [-.24,.72]){cyl('brass',0,2.44,z,.25,.28,'y',.95,14,engine);ball('brass',0,2.60,z,.25,.18,.25,8,engine);}
 cyl('brass',0,2.10,2.37,.21,.25,'z',1,16,engine);cyl('lamp',0,2.10,2.51,.16,.045,'z',1,14,engine);
 box('ruby',0,.70,2.64,2.0,.21,.22,engine);for(let j=0;j<(far?5:11);j++){const x=-.88+j*(far?.352:.176);rod('black',[x,.71,2.79],[x,.20,3.23],.042,6,engine);}
 for(const side of [-1,1]){const x=side*.76;box('red',x,1.80,-1.76,.13,1.53,1.30,engine);box('brass',x+side*.074,2.12,-1.76,.035,.66,.79,engine);box('glass',x+side*.09,2.12,-1.76,.025,.51,.64,engine);box('woodDark',x+side*.113,2.12,-1.76,.03,.52,.065,engine);box('brass',x+side*.08,1.21,-1.76,.035,.075,1.20,engine);}
 box('ruby',0,1.60,-2.43,1.66,1.22,.13,engine);box('black',0,2.69,-1.80,2.0,.15,1.77,engine);for(const x of [-.87,.87])rod('brass',[x,2.76,-2.55],[x,2.76,-1.03],.04,6,engine);
 sign('VIRTUAL KINGDOM','RAILROAD',0,1.26,-2.51,1.37,.30,engine,true);
 // Coal tender is independently detailed, with rough chunks and stripes.
 box('dark',0,.58,0,1.96,.18,2.76,tender);box('ruby',0,1.20,0,1.82,1.05,2.66,tender);box('gold',0,1.72,0,1.91,.11,2.75,tender);box('black',0,1.78,0,1.74,.10,2.52,tender);
 for(let i=0;i<(far?3:parked?12:compact?22:30);i++){const x=(r()-.5)*1.45,z=(r()-.5)*2.24;ball('dark',x,1.82+r()*.18,z,.13+r()*.09,.11+r()*.10,.13+r()*.10,4,tender);}
 for(const side of [-1,1]){box('gold',side*.925,1.24,0,.04,.07,2.26,tender);box('black',side*.943,1.12,0,.035,.025,2.22,tender);}
 // Open carriage with slatted wood deck, fixed cross-benches and true
 // boarding gap on +x. Roof posts do not obstruct the seated guest.
 box('iron',0,.74,0,2.74,.26,6.16,coach);box('red',0,.87,0,2.80,.12,6.20,coach);
 if(far)box('wood',0,floorY,0,2.57,.095,6.02,coach);else for(let j=0;j<25;j++)box(j%5===0?'woodDark':'wood',0,floorY,-2.95+j*.246,2.57,.095,.235,coach);
 const sidePanel=(s,z,len)=>{
  box('woodDark',s*1.28,1.18,z,.13,.52,len,coach);box('red',s*1.355,1.23,z,.06,.40,len-.12,coach);
  box('brass',s*1.39,1.41,z,.038,.06,len,coach);box('brass',s*1.39,1.04,z,.037,.05,len,coach);
  if(!far)for(let t=-len/2+.25;t<len/2-.15;t+=.50)box('woodDark',s*1.40,1.21,z+t,.045,.30,.08,coach);
 };
 sidePanel(-1,0,5.90);sidePanel(1,-2.13,1.72);sidePanel(1,1.63,2.64);
 // Folding boarding steps and the brass hand rails flank the opening.
 for(let i=0;i<3;i++)box('black',1.39+i*.105,.79-i*.16,-.51,.44,.075,.78,coach);
 for(const z of [-1.16,.30]){rod('brass',[1.38,.76,z],[1.38,1.85,z],.045,8,coach);ball('brass',1.38,1.85,z,.07,.07,.07,6,coach);}
 // Benches face forward; first two reserved seat rows and central aisle.
 function bench(z){
  for(const x of [-.79,.79]){box('iron',x,1.23,z,.11,.57,.10,coach);box('iron',x,1.23,z+.49,.11,.57,.10,coach);}
  box('wood',0,floorY+seatHeight-.06,z+.18,2.10,.12,.65,coach);
  for(let j=0;j<4;j++)box('woodDark',0,floorY+seatHeight+.19+j*.125,z-.21,2.16,.115,.11,coach);
  for(const x of [-1.04,1.04])rod('iron',[x,floorY+.1,z+.41],[x,floorY+seatHeight+.67,z-.22],.047,7,coach);
 }
 if(far){for(const z of [-.77,1.48,-2.28])box('wood',0,floorY+seatHeight,z+.18,2.10,.12,.65,coach);}else{bench(-.77);bench(1.48);bench(-2.28);}
 for(const side of [-1,1]){
  for(const z of [-2.85,-1.28,.44,1.94,2.84]){box('woodDark',side*1.32,2.58,z,.135,2.39,.135,coach);box('brass',side*1.32,1.50,z,.20,.14,.20,coach);rod('brass',[side*1.33,3.42,z],[side*1.18,3.77,z],.046,6,coach);}
  rod('brass',[side*1.32,3.74,-3.0],[side*1.32,3.74,3.0],.055,8,coach);
  for(const z of [-2.69,2.69]){rod('woodDark',[side*1.31,3.66,z],[side*.82,3.84,z],.07,7,coach);}
 }
 // Deep green sloped coach roof, raised gold cornices and central vent.
 gableRoof(0,3.78,0,2.93,6.35,.40,coach);box('iron',0,4.23,0,.64,.16,4.60,coach);
 for(const end of [-1,1]){box('woodDark',0,1.30,end*3.02,2.58,.65,.12,coach);for(const x of [-.89,.89])rod('brass',[x,.94,end*3.06],[x,1.87,end*3.06],.045,7,coach);rod('brass',[-.91,1.87,end*3.06],[.91,1.87,end*3.06],.045,7,coach);}
 for(const s of [-1,1])sign('DISNEYLAND','RAILROAD',s*0,1.28,s*3.08,1.24,.27,coach,s<0);
 if(!far)for(const z of [-2.0,2.0]){cyl('black',0,3.57,z,.13,.07,'y',1,10,coach);ball('lamp',0,3.45,z,.11,.14,.11,8,coach);}
 rod('dark',[0,.70,-2.60],[0,.70,-.84],.085,8,root);rod('dark',[0,.70,1.93],[0,.70,3.02],.085,8,root);for(const z of [-2.60,-.84,1.93,3.02])ball('brass',0,.70,z,.10,.10,.10,5,root);
 // Pool a handful of very lightweight steam puffs. No physics/particle
 // manager or per-frame allocation, and no gameplay state or sound dependency.
 const smoke=Array.from({length:parked?0:compact?5:8},(_,i)=>{const m=ball('smoke',0,0,0,.27,.20,.27,5,root,false);m.isVisible=false;return m;});
 k.batchAll();
 const seat=Object.freeze({x:.18,y:floorY+.045,z:coachZ-.48,seatHeight,yaw:0,boardingX:2.47,boardingY:floorY+.045,boardingZ:coachZ-.51});
 let lastDistance=0;
 function update(distance,time,{reduced=false,moving=true}={}){
  const delta=distance-lastDistance;lastDistance=distance;root.position.z=-10+distance;for(const w of wheels)w.node.rotation.x=(w.node.rotation.x-delta/w.radius)%(Math.PI*2);
  for(let i=0;i<smoke.length;i++){const s=smoke[i],f=(time*.57+i*.139)%1;s.isVisible=!reduced&&moving&&time>1.0;if(!s.isVisible)continue;const size=.34+f*.68;s.position.set(Math.sin(f*3.8+i)*f*.34,engine.position.y+2.91+f*2.8,engine.position.z+1.64-f*1.8);s.scaling.set(size,size*.82,size);}
 }
 root.metadata={originalRailroadTrain:true,parked,far,coaches:1,wheelAxles:wheels.length,seat,compact,vertices:root.getChildMeshes().reduce((n,m)=>n+m.getTotalVertices(),0)};
 return {root,seat,wheels,smoke,update,coach,engine,tender};
}
