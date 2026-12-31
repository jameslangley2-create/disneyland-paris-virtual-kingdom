import {buildVintageMickeyMannequin} from "./vintage-display.js?v=1";
import {motorsRoom,motorsFixtures} from './layout.js?v=motors1';
import {motorsBuilder,touringCar,framedText} from './geometry.js?v=motors1';
// Authored replica-inspired room: real DLP motor showroom heritage retained as
// one large antique display, while the rest of the floor is a clothing shop.
export function buildMotorsRoom(scene){
 const B=BABYLON,root=new B.TransformNode('main-street-motors-room',scene);root.position.set(motorsRoom.x,0,motorsRoom.z);
 const g=motorsBuilder(scene,root,'motors-'),W=motorsRoom.halfW,D=motorsRoom.halfD,H=motorsRoom.height;
 const {box,ball,cylinder,rod,ring,paint,plane,ground}=g;
 let seed=44231;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const floor=paint('checkerboard',1024,1024,(c,w,h)=>{
  const N=36,step=w/N;for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const grey=(i+j)%2?Math.floor(58+rand()*15):Math.floor(201+rand()*15);c.fillStyle='rgb('+grey+','+(grey-2)+','+(grey-5)+')';c.fillRect(i*step,j*step,step+.4,step+.4);c.strokeStyle='rgba(61,51,45,.22)';c.lineWidth=.85;c.strokeRect(i*step,j*step,step,step);
   c.fillStyle=(i+j)%2?'rgba(255,245,224,.035)':'rgba(95,83,70,.04)';for(let k=0;k<6;k++)c.fillRect((i+rand())*step,(j+rand())*step,3+rand()*5,.7+rand()*2);
  }
 });
 ground('checkered-floor',0,0,2*W,2*D,floor,.045);box('oakDark',0,-.10,0,2*W,.20,2*D);
 const walls=paint('brick-cream',768,384,(c,w,h)=>{
  c.fillStyle='#a99374';c.fillRect(0,0,w,h);const bw=48,bh=24;
  for(let j=0;j<16;j++)for(let i=-1;i<16;i++){const x=i*bw+(j%2)*bw/2,y=j*bh,v=160+Math.floor(rand()*34);c.fillStyle='rgb('+v+','+(v-24)+','+(v-43)+')';c.fillRect(x+1,y+1,bw-2,bh-2);c.fillStyle='rgba(240,222,191,.16)';c.fillRect(x+2,y+2,bw-4,1);}
 });
 const wall=(name,x,z,w,angle)=>{plane(name+'-brick',x,4.50,z,w,5.55,angle,walls);};
 for(const s of [-1,1]){
  box('cream',s*(W-.16),H/2,0,.32,H,2*D);wall('wall-'+s,s*(W-.34),0,2*D,Math.PI/2*s);
  box('oakDark',s*(W-.33),.18,0,.15,.30,2*D);box('oak',s*(W-.33),1.22,0,.14,1.82,2*D);
  for(let z=-D+.6;z<D;z+=1.2){box('oakDark',s*(W-.23),1.14,z,.28,1.68,.065);box('brass',s*(W-.16),2.18,z,.30,.05,.08);}
  box('oakDark',s*(W-.34),2.05,0,.25,.15,2*D);
  for(let z=-D+1.1;z<D;z+=1.25){box('oakDark',s*(W-.44),.89,z,.055,1.25,1.05);box('oak',s*(W-.49),.89,z,.038,1.08,.88);}box('oakDark',s*(W-.25),H-.36,0,.32,.30,2*D);
  box('oak',s*(W-.24),5.95,0,.20,.13,2*D);
 }
 box('cream',0,H/2,-D+.16,2*W,H,.32);wall('rear-wall',0,-D+.35,2*W,0);
 box('oak',0,1.2,-D+.35,2*W,1.80,.15);box('oakDark',0,2.1,-D+.39,2*W,.18,.25);
 for(let x=-W+.8;x<W;x+=1.3){box('oakDark',x,.91,-D+.46,1.08,1.23,.045);box('oak',x,.91,-D+.49,.91,1.05,.04);}
 // A clearly visible exit and pair of street-display windows. They are scenic
 // apertures only: room transfer is managed by the game's standard door.
 const exitW=4.0;
 for(const s of [-1,1]){
  const x=s*(W+exitW/2)/2;box('cream',x,H/2,D-.14,W-exitW/2,H,.28);
  box('oakDark',x,1.05,D-.38,W-exitW/2,1.9,.24);
  for(const k of [-1,1]){
   const xx=x+k*2.0;box('oakDark',xx,3.6,D-.42,3.40,3.35,.16);box('glass',xx,3.64,D-.54,3.20,3.10,.035);
   box('oakDark',xx,3.6,D-.58,.075,3.1,.09);box('oakDark',xx,3.66,D-.58,3.20,.08,.09);
  }
  box('oakDark',s*2.05,2.0,D-.45,.25,4.0,.35);
 }
 box('cream',0,6.02,D-.14,exitW,H-4.0,.30);box('oakDark',0,4.10,D-.52,4.35,.30,.32);box('oakDark',0,1.88,D-.24,exitW,3.5,.12);box('iron',0,2.0,D-.32,.12,3.2,.11);
 for(const s of [-1,1]){box('glass',s*.95,2.38,D-.38,1.56,2.35,.02);rod('brass',[s*.24,1.32,D-.51],[s*.24,1.63,D-.51],.055);}
 const exit=paint('exit-sign',512,128,(c,w,h)=>framedText(c,w,h,'MAIN STREET','EXIT · SORTIE','#35534a'));
 plane('exit-sign',0,4.45,D-.57,3.65,.72,0,exit);
 // Coffered timber ceiling and period industrial glass pendant fittings.
 box('cream',0,H-.13,0,2*W,.23,2*D);
 for(let x=-11.4;x<=11.4;x+=3.8)box('oakDark',x,H-.42,0,.22,.39,2*D);
 for(let z=-10;z<=10;z+=4.0)box('oakDark',0,H-.43,z,2*W,.35,.23);
 for(const x of [-8.9,0,8.9])for(const z of [-6,1,8]){
  rod('iron',[x,H-.44,z],[x,6.22,z],.038);cylinder('brass',[x,6.2,z],.13,.18);cylinder('iron',[x,6.08,z],.34,.18,'y',.4);ball('lamp',x,5.93,z,.22,.16,.22);
 }
 // Crown sign, original period-style typography and garage memorabilia.
 const crown=paint('crown',1024,192,(c,w,h)=>framedText(c,w,h,'MAIN STREET MOTORS','THE FINEST IN MOTORCARS · FINE CLOTHING','#244b3e'));
 plane('crown',0,5.54,-D+.63,12.4,1.86,Math.PI,crown);
 const posters=[
  ['DRIVE INTO THE','20th CENTURY','#8c4234'],['AUTO SERVICE','MOTOR OILS & SUPPLIES','#36564d'],['THE FINEST','IN MOTORCARS','#66523b'],['FASHION FOR','MODERN MOTORISTS','#7d443d'],['TOURING CARS','WORKSHOP · 1911','#38535c']
 ];
 for(let j=0;j<posters.length;j++){
  const [a,b,col]=posters[j],poster=paint('period-poster-'+j,512,384,(c,w,h)=>framedText(c,w,h,a,b,col));const side=j%2?-1:1,z=-8+Math.floor(j/2)*6.3;
  box('oakDark',side*(W-.53),4.2,z,.13,2.02,2.55);plane('period-poster-'+j,side*(W-.61),4.2,z,2.40,1.87,side*Math.PI/2,poster);
 }
 // Garage showroom display, accessible visual focal point rather than a ride.
 const car=motorsFixtures.find(f=>f.id==='car-display');box('oakDark',car.x,.10,car.z,car.halfW*2,.16,car.halfD*2);box('cream',car.x,.21,car.z,car.halfW*2-.08,.10,car.halfD*2-.08);
 touringCar(g,car.x,.27,car.z,1.24);
 for(const a of [-1,1])for(const b of [-1,1]){
   const x=car.x+a*(car.halfW-.16),z=car.z+b*(car.halfD-.16);
   cylinder('brass',[x,.45,z],.19,.26);rod('brass',[x,.32,z],[x,1.14,z],.045);ball('brass',x,1.15,z,.082);
 }
 for(const a of [-1,1]){
  rod('red',[car.x+a*(car.halfW-.16),.97,car.z-car.halfD+.16],[car.x+a*(car.halfW-.16),.97,car.z+car.halfD-.16],.031);
  rod('red',[car.x-car.halfW+.16,.97,car.z+a*(car.halfD-.16)],[car.x+car.halfW-.16,.97,car.z+a*(car.halfD-.16)],.031);
 }
 const carTag=paint('car-card',512,192,(c,w,h)=>framedText(c,w,h,'1911 TOURING CAR','MAIN STREET MOTOR SHOWROOM','#4e3d31'));
 box('oakDark',car.x,.75,car.z+car.halfD-.64,1.24,.12,.48);plane('car-card',car.x,.84,car.z+car.halfD-.60,1.24,.42,Math.PI,carTag);
 // Clothing forms: physical hangers, folded cotton stacks and shaped garments.
 const garment=['navy','rose','cream','forest','plum','red','blue','white','black','gold'];let next=0;
 function shirt(x,y,z,yaw,k=garment[next++%garment.length]){
  const p=(u,Y,v)=>[x+Math.cos(yaw)*u+Math.sin(yaw)*v,y+Y,z-Math.sin(yaw)*u+Math.cos(yaw)*v];
  const b=(m,u,Y,v,w,h,d)=>box(m,...p(u,Y,v),w,h,d,yaw);
  // Wire hanger, y origin at hook. Tailored front with broad shoulders,
  // separate sleeves, lower hem and neck opening.
  rod('brass',p(0,0,0),p(0,-.12,0),.022);rod('oak',p(0,-.13,0),p(-.33,-.34,0),.025);rod('oak',p(0,-.13,0),p(.33,-.34,0),.025);
  b(k,0,-.73,0,.55,.87,.095);b(k,0,-.34,0,.66,.21,.095);for(const s of [-1,1]){b(k,s*.35,-.46,0,.18,.33,.085);b(k,s*.29,-.90,0,.075,.44,.075);}
  b('oakDark',0,-.27,.054,.18,.065,.018);b(k,0,-1.16,0,.58,.055,.10);b('ivory',.095,-.57,.055,.14,.065,.015);
 }
 function rack(f,axis='z'){
  const len=axis==='z'?f.halfD*2-.16:f.halfW*2-.16,p=(u,y,v)=>axis==='z'?[f.x+v,y,f.z+u]:[f.x+u,y,f.z+v];
  box('oakDark',f.x,.10,f.z,2*f.halfW,.15,2*f.halfD);
  for(const s of [-1,1]){
   const a=p(s*len*.44,.19,0);cylinder('brass',a,.13,.24);rod('brass',p(s*len*.44,.20,0),p(s*len*.44,2.38,0),.045);ball('brass',...p(s*len*.44,2.42,0),.075);
  }
  rod('brass',p(-len*.44,2.35,0),p(len*.44,2.35,0),.038);
  const n=Math.floor(len/.39);for(let j=0;j<n;j++){const pos=p(-len*.43+(j+.5)*len*.86/n,2.34,0);shirt(...pos,axis==='z'?0:Math.PI/2);}
 }
 for(const f of motorsFixtures.filter(f=>f.id.startsWith('rack-')))rack(f,f.id==='rack-front'?'x':'z');
 function folds(x,y,z,cols=3){for(let j=0;j<cols;j++){let k=garment[next++%garment.length];for(let i=0;i<4;i++){box(k,x+(j-(cols-1)/2)*.63,y+i*.082,z,.55,.075,.52);box('ivory',x+(j-(cols-1)/2)*.63,y+i*.082,z+.26,.18,.025,.018);}}}
 for(const f of motorsFixtures.filter(f=>f.id.startsWith('display-'))){
  box('oakDark',f.x,.23,f.z,f.halfW*2,.43,f.halfD*2);box('oak',f.x,.52,f.z,f.halfW*2,.15,f.halfD*2);
  for(const Y of [1.12,2.12,3.4])box('oak',f.x,Y,f.z,2*f.halfW,.095,f.halfD*2);
  for(let z=f.z-f.halfD+.38;z<f.z+f.halfD;z+=.82){
   folds(f.x,1.20,z,1);folds(f.x,2.20,z,1);
   if(Math.round(z*10)%2===0){cylinder('cream',[f.x,3.55,z],.22,.12);cylinder(garment[next++%garment.length],[f.x,3.72,z],.17,.25,'y',.82);}
   else{box('oakDark',f.x,3.58,z,.45,.25,.44);box('brass',f.x,3.68,z,.12,.05,.46);}
  }
 }
 for(const table of motorsFixtures.filter(f=>['folded-table','feature-table','accessory-table'].includes(f.id))){
  box('oak',table.x,1.15,table.z,2*table.halfW,.17,table.halfD*2);
  for(const a of [-1,1])for(const b of [-1,1])box('oakDark',table.x+a*(table.halfW-.17),.57,table.z+b*(table.halfD-.15),.16,1.10,.16);
  box('oakDark',table.x,.40,table.z,2*table.halfW-.28,.09,table.halfD*2-.25);
  if(table.id==='accessory-table'){for(let j=0;j<3;j++){let x=table.x+(j-1)*.53;cylinder('cream',[x,1.27,table.z],.24,.065);cylinder(garment[next++%garment.length],[x,1.40,table.z],.17,.23,'y',.75);box('brass',x,1.41,table.z+.17,.09,.05,.025);}}
  else{folds(table.x,1.27,table.z,3);folds(table.x,.49,table.z,2);}
 }
 // Featured wearable display. The footprint is unchanged, so the shop's
 // door, aisle and reachable counter remain clear. Turn the mannequin
 // towards the central walkway instead of the street-facing wall.
 const mn=motorsFixtures.find(f=>f.id==='mannequins');
 cylinder('oakDark',[mn.x,.17,mn.z],.73,.29);cylinder('brass',[mn.x,.035,mn.z],.76,.07);
 cylinder('brass',[mn.x,.32,mn.z],.75,.05);cylinder('oakDark',[mn.x,.375,mn.z],.69,.06);
 const vintageDisplay=buildVintageMickeyMannequin(B,scene,root,{x:mn.x,z:mn.z,compact:!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches});
 const teeTag=paint('vintage-tee-placard',512,192,(c,w,h)=>framedText(c,w,h,'VINTAGE MICKEY TEE','150 PARK COINS','#4b3023'));
 box('brass',mn.x-.731,.18,mn.z,.055,.28,1.08);
 plane('vintage-tee-placard',mn.x-.766,.18,mn.z,1.02,.24,Math.PI/2,teeTag);
 // Cash desk with glass brass point-of-sale showcase, antique oil/tins/tools.
 box('oakDark',0,.61,-7.4,8.4,1.2,1.44);box('oak',0,1.29,-7.4,8.65,.17,1.58);
 for(let j=0;j<8;j++){box('oak',-3.67+j*1.05,.62,-6.65,.84,.77,.086);box('brass',-3.67+j*1.05,.62,-6.59,.72,.038,.035);}
 box('iron',-2.3,1.52,-7.4,.65,.36,.46);box('brass',-2.3,1.75,-7.4,.72,.12,.52);for(let j=0;j<5;j++)ball('ivory',-2.55+j*.12,1.81,-7.16,.03,.02,.03);
 for(const x of [2.5,3.4]){cylinder('red',[x,1.56,-7.4],.19,.38);cylinder('brass',[x,1.76,-7.4],.13,.06);box('cream',x,1.55,-7.19,.24,.18,.018);}
 // Tool shelves behind the shopkeeper, tire display and reverse-clock nod.
 for(const x of [-7.5,7.5]){
  box('oak',x,2.7,-D+.74,3.4,.14,.7);
  for(let j=0;j<4;j++){const X=x-1.05+j*.72;cylinder(j%2?'sage':'red',[X,3.0,-D+.58],.17,.42);cylinder('brass',[X,3.23,-D+.58],.1,.11);box('cream',X,3.0,-D+.36,.19,.18,.02);}
  ring('black',[x,4.30,-D+.55],.53,.12,'z');ring('oak',[x,4.3,-D+.54],.34,.035,'z');for(let j=0;j<8;j++){const a=j*Math.PI/4;rod('brass',[x,4.3,-D+.52],[x+.32*Math.cos(a),4.3+.32*Math.sin(a),-D+.52],.025);}
 }
 const clock=paint('reverse-clock',256,256,(c,w,h)=>{c.fillStyle='#f5e4b7';c.fillRect(0,0,w,h);c.strokeStyle='#6a4530';c.lineWidth=12;c.beginPath();c.arc(w/2,h/2,w*.46,0,Math.PI*2);c.stroke();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#3d342b';c.font='bold 21px Georgia';for(let i=1;i<=12;i++){const a=-i*Math.PI/6-Math.PI/2;c.fillText(String(i),w/2+Math.cos(a)*92,h/2+Math.sin(a)*92);}c.strokeStyle='#423428';c.lineWidth=6;c.beginPath();c.moveTo(128,128);c.lineTo(93,72);c.moveTo(128,128);c.lineTo(190,130);c.stroke();});
 plane('reverse-clock',0,3.9,-D+.4,1.35,1.35,Math.PI,clock);
 const batch=g.finish(),display=vintageDisplay.getChildMeshes(),displayVertices=display.reduce((n,m)=>n+m.getTotalVertices(),0),displayTriangles=display.reduce((n,m)=>n+m.getTotalIndices()/3,0);
 root.metadata={authored:true,heritage:'1911 touring car showroom',walkable:true,...batch,vertices:batch.vertices+displayVertices,triangles:batch.triangles+displayTriangles,vintageDisplayVertices:displayVertices,clothingRacks:3,displayCabinets:2};
 return root;
}
