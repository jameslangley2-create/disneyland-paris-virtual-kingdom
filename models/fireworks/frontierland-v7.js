import {FRONTIER_ROUTE,FRONTIER_ROUTE_LENGTH,FRONTIER_TRAIN_CARS,frontierTrainPose} from "./frontier-train-v7.js?v=thunder1";
// Original Paris-inspired island, looping trestle, mine portals and riverboat.
// All pieces are batched by the existing land-scene pigment groups.
const mix=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
export function buildFrontierlandVista({B,scene,root,g,lamps,compact,materials,rawMesh,outcrop,lantern,reflectionPatch,group}){
 const V=B.Vector3,mesh=(name,key,p,ix,uv,col=null)=>rawMesh(B,scene,root,"fw-paris-thunder-"+name,materials[key],p,ix,uv,col);
 const bands=[[.50,.34,.24],[.70,.43,.25],[.86,.60,.35],[.68,.45,.27],[.84,.57,.32],[.62,.39,.24]];
 // Low rocky shoreline and weathered ledges support the elevated track,
 // not just pointed rock spikes standing directly in the water.
 for(const a of [[-11.5,38.5,4.5,3.2,1.32,.76,3011],[-5.8,35.6,4.8,2.35,1.28,.78,3012],[.3,35.1,5.3,2.30,1.26,.80,3013],[6.0,36.8,4.5,2.9,1.25,.80,3014],[13.1,39.2,4.2,4.3,1.17,.80,3015],[20.8,42.4,4.8,4.7,1.03,.84,3016],[24.5,47.8,4.9,6.9,.92,.80,3017]])outcrop(root,"fw-thunder-island-ledge-"+a[6],...a,"fCliff",bands);
 // The front island has low sparse scrub, boulders and tufts that keep
 // the rail visible. Local seed avoids changing the other stage layouts.
 let seed=455819;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<(compact?22:34);i++){
  const x=-13+i/(compact?21:33)*37,z=30.5+Math.max(0,x)*.33+random()*2.15;
  g.canopy(i%4?"fRock":"fShore",x,.37+random()*.35,z,1.38+random()*1.29,.67+random()*.55,1.1+random()*1.2);
  if(i%3===0)g.canopy("fGrass",x+.17,.72+random()*.2,z-.13,.95,.49,.89);
 }
 // Continuous narrow rails share the closed, smoothed route. Extruded
 // strips avoid hundreds of separate cylinders and stay phone-friendly.
 const railP=[],railI=[],railUV=[];
 const route=FRONTIER_ROUTE,sections=route.length,railHalf=.58,railWidth=.09,railHeight=.11;
 function railFrame(i){const a=route[Math.max(0,i-1)].p,b=route[Math.min(sections-1,i+1)].p,dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;return {nx:-dz/l,nz:dx/l,yaw:Math.atan2(dx,dz)};}
 for(const side of [-1,1]){
  const base=railP.length/3;
  for(let i=0;i<sections;i++){const [x,y,z]=route[i].p,{nx,nz}=railFrame(i),px=x+sizeSafe(side*railHalf*nx),pz=z+side*railHalf*nz;
   for(const [offset,h] of [[-railWidth*.5,0],[railWidth*.5,0],[railWidth*.5,railHeight],[-railWidth*.5,railHeight]]){railP.push(px+nx*offset,y+h,pz+nz*offset);railUV.push(route[i].d*.24,h?1:0);}
   if(i){const j=base+i*4;for(let k=0;k<4;k++){const n=(k+1)%4;railI.push(j-4+k,j+k,j-4+n,j-4+n,j+k,j+n);}}
  }
 }
 function sizeSafe(n){return Number.isFinite(n)?n:0;}
 mesh("continuous-rail-loop","fRail",railP,railI,railUV);
 // Closely spaced sleepers and timber trestles visible on the island's
 // front. The rear route is inside/behind rock and not unnecessarily built.
 let lastTie=-99,lastSupport=-99;
 for(let i=0;i<sections;i++){const p=route[i];if(!p.v)continue;const [x,y,z]=p.p,{nx,nz,yaw}=railFrame(i);
  if(p.d-lastTie>(compact?.86:.68)){g.box("fWoodDark",x,y-.09,z,1.55,.15,.19,yaw);lastTie=p.d;}
  if(p.d-lastSupport>(compact?3.25:2.50)){
   for(const side of [-1,1])g.rod("fWood",[x+nx*side*.73,.10,z+nz*side*.73],[x+nx*side*.57,y-.15,z+nz*side*.57],.12,6);
   g.rod("fWoodDark",[x-nx*.65,y-.21,z-nz*.65],[x+nx*.65,y-.21,z+nz*.65],.12,6);
   if(y>2.05){g.rod("fWoodDark",[x-nx*.65,.33,z-nz*.65],[x+nx*.61,y-.33,z+nz*.61],.080,5);g.rod("fWoodDark",[x+nx*.65,.33,z+nz*.65],[x-nx*.61,y-.33,z-nz*.61],.080,5);}
   lastSupport=p.d;
  }
 }
 // A dark recessed mine opening and hewn sandstone/timber jambs aligned
 // to each tunnel mouth. Warm fixtures mark where the train disappears.
 function minePortal(name,x,y,z,dx,dz){
  const l=Math.hypot(dx,dz)||1,fx=dx/l,fz=dz/l,nx=-fz,nz=fx,r=1.54,jamb=1.42,th=.38,inner=[];
  function at(u,v,depth=0){return [x+nx*u-fx*depth,y+v,z+nz*u-fz*depth];}
  inner.push([-r,0],[-r,jamb]);for(let k=0;k<=12;k++){const a=Math.PI-k*Math.PI/12;inner.push([Math.cos(a)*r,jamb+Math.sin(a)*r]);}inner.push([r,0]);
  const caveP=[],caveI=[],caveUV=[],center=at(0,1.1,.88);caveP.push(...center);caveUV.push(.5,.35);
  for(const q of inner){caveP.push(...at(q[0],q[1],.88));caveUV.push(q[0]/(2*r)+.5,q[1]/(jamb+r));}
  for(let j=1;j<inner.length;j++)caveI.push(0,j,j+1);caveI.push(0,inner.length,1);
  mesh(name+"-recess","fMineDark",caveP,caveI,caveUV);
  const p=[],ix=[],uv=[],col=[],steps=compact?10:14;for(let k=0;k<steps;k++){
   const a0=k*Math.PI/steps,a1=(k+1)*Math.PI/steps,ri=r,ro=r+th*(.88+.25*Math.sin(k*2.1)),b=p.length/3;
   for(const [rad,a] of [[ri,a0],[ro,a0],[ro,a1],[ri,a1]]){const q=at(Math.cos(a)*rad,jamb+Math.sin(a)*rad,-.02);p.push(...q);uv.push(rad-ri,a/Math.PI);const shade=.74+.15*Math.sin(k*1.8);col.push(shade,shade*.93,shade*.85,1);}
   ix.push(b,b+1,b+2,b,b+2,b+3);
   g.rod("fStone",at(Math.cos(a0)*ri,jamb+Math.sin(a0)*ri,-.06),at(Math.cos(a0)*ro,jamb+Math.sin(a0)*ro,-.06),.045,5);
  }
  mesh(name+"-carved-stone-arch","fStone",p,ix,uv,col);
  for(const side of [-1,1]){
   g.rod("fWoodDark",at(side*(r+.10),-.12,-.09),at(side*(r+.10),jamb+.12,-.09),.18,7);
   g.rod("fWood",at(side*(r+.15),.80,-.09),at(side*.86,jamb+1.0,-.09),.095,6);
   const q=at(side*(r+.44),jamb-.11,-.22);g.box("fRail",q[0],q[1],q[2],.28,.42,.26);g.box("landLamp",q[0],q[1],q[2]-.04,.17,.28,.18);lamps.push(new V(q[0],q[1],q[2]-.04));
  }
  g.rod("fWood",at(-r-.42,jamb+.07,-.18),at(r+.42,jamb+.07,-.18),.13,7);
 }
 minePortal("west-mine",-11.2,2.30,37.7,.60,-.80);
 minePortal("east-mine",22.25,5.20,43.7,-.47,-.88);
 // Actual, original brass-trimmed steam locomotive and ore carriages.
 // These four moving nodes stay outside frozen scenery batches.
 const cars=[];
 for(let i=0;i<FRONTIER_TRAIN_CARS;i++){
  const node=new B.TransformNode("fw-paris-thunder-train-"+i,scene);node.parent=root;const q=group(node);
  q.box("fTrainDark",0,.24,0,1.16,.26,1.94);
  for(const [x,z] of [[-.54,-.67],[.54,-.67],[-.54,.67],[.54,.67]]){
   q.rod("fTrainWheel",[x-.06,.17,z],[x+.06,.17,z],.255,9);q.rod("fTrainBrass",[x-.075,.17,z],[x+.075,.17,z],.11,7);
  }
  if(i===0){
   q.rod("fTrainDark",[0,.80,-.26],[0,.80,.76],.41,compact?10:14);
   q.rod("fTrainBrass",[0,.80,.33],[0,.80,.44],.418,10);
   q.box("fTrainRed",0,.91,-.59,.99,.91,.79);
   q.box("fTrainDark",0,1.37,-.58,1.13,.13,.91);
   q.box("fTrainBrass",0,1.45,-.58,1.15,.045,.94);
   for(const side of [-1,1]){q.box("landLamp",side*.57,1.04,-.62,.065,.32,.36);q.box("fTrainDark",side*.61,1.04,-.62,.035,.34,.05);}
   q.tube("fTrainDark",0,1.30,.48,.13,.54,10,.73);q.tube("fTrainBrass",0,1.57,.48,.19,.10,10);
   q.tube("fTrainBrass",0,1.19,.02,.16,.13,9,.65);
   q.ell("landLamp",0,.87,.91,.30,.30,.18);
   q.box("fTrainRed",0,.30,.94,1.13,.13,.29);
   q.rod("fTrainBrass",[-.43,.31,.97],[.43,.31,.97],.045,5);
  }else{
   for(const side of [-1,1]){q.box("fTrainRed",side*.515,.67,0,.12,.68,1.76);q.box("fTrainBrass",side*.58,.97,0,.095,.11,1.83);for(const z of [-.62,0,.62])q.box("fTrainBrass",side*.59,.68,z,.045,.48,.055);}
   for(const side of [-1,1])q.box("fTrainRed",0,.67,side*.83,1.08,.68,.12);
   q.ell("fRock",0,.81,.09,.86,.63,1.31);q.ell("fCliff",-.16,.99,-.26,.48,.35,.49);
   q.rod("fTrainDark",[0,.23,-1.04],[0,.23,-.89],.065,5);
  }
  q.finish();for(const m of node.getChildMeshes())m.unfreezeWorldMatrix();node.setEnabled(false);cars.push(node);
 }
 // Moored Victorian side-wheel steamer. The rounded hull, two airy
 // promenade galleries, pilot house, tall funnels, red paddle wheel and
 // cream/gold details evoke the real Rivers of the Far West riverboats.
 const bx=-6.7,bz=18.8,length=14.1,steps=compact?12:18,beam=4.75;
 function boatSection(u){return {x:bx+u*length*.5,half:beam*.5*Math.max(.10,Math.sin((u+1)*Math.PI*.5)**.43),top:1.58+.11*Math.abs(u)**3};}
 const hp=[],hi=[],hu=[],hc=[];
 for(const side of [-1,1]){const base=hp.length/3;for(let i=0;i<=steps;i++){
  const a=boatSection(i/steps*2-1);
  for(let j=0;j<4;j++){const level=[.12,.49,.98,a.top][j],factor=[.41,.73,.98,.96][j];hp.push(a.x,level,bz+side*a.half*factor);hu.push(i/steps*2.2,j*.32);const sh=.77+j*.065;hc.push(sh,sh,sh,1);
   if(i&&j){const k=base+i*4+j;if(side<0)hi.push(k,k-4,k-1,k-1,k-4,k-5);else hi.push(k,k-1,k-4,k-1,k-5,k-4);}
  }
 }}
 mesh("riverboat-round-hull","fBoatHull",hp,hi,hu,hc);
 const dp=[],di=[],du=[];for(let i=0;i<=steps;i++){const a=boatSection(i/steps*2-1);dp.push(a.x,a.top,bz-a.half*.96,a.x,a.top,bz+a.half*.96);du.push(i/steps*2,0,i/steps*2,1);if(i){const k=i*2;di.push(k-2,k,k-1,k,k+1,k-1);}}
 mesh("riverboat-deck","fBoatDeck",dp,di,du);
 for(const side of [-1,1])for(let i=0;i<steps;i++){const a=boatSection(i/steps*2-1),b=boatSection((i+1)/steps*2-1);
  g.rod("fBoatTrim",[a.x,a.top+.04,bz+side*a.half*.97],[b.x,b.top+.04,bz+side*b.half*.97],.057,5);
  g.rod("fBoatRed",[a.x,.75,bz+side*a.half*.93],[b.x,.75,bz+side*b.half*.93],.055,5);
  if(i%2===0&&i>0){g.rod("fBoatCream",[a.x,a.top,bz+side*a.half*.96],[a.x,a.top+.56,bz+side*a.half*.96],.045,5);g.rod("fBoatCream",[a.x,a.top+.56,bz+side*a.half*.96],[b.x,b.top+.56,bz+side*b.half*.96],.043,5);}
 }
 // Main cabin with covered promenade, upper deck and captain's house.
 for(const [cx,yy,width,depth,hh] of [[bx+.3,2.23,8.95,2.80,1.20],[bx+.55,3.55,7.28,2.24,1.13]]){
  g.box("fBoatCream",cx,yy,bz,width,hh,depth);
  g.box("fBoatDeck",cx,yy+hh*.54,bz,width+.87,.14,depth+1.14);
  g.box("fBoatTrim",cx,yy+hh*.64,bz,width+.95,.065,depth+1.20);
  for(const side of [-1,1])for(let j=0;j<(compact?7:9);j++){
   const n=compact?7:9,x=cx-width*.41+j*width*.82/(n-1),z=bz+side*depth*.51;
   g.box("fBoatTrim",x,yy+.03,z,.55,.75,.10);g.box("landLamp",x,yy+.03,z+side*.057,.40,.56,.045);
   g.box("fBoatCream",x,yy+.03,z+side*.093,.045,.58,.028);g.box("fBoatCream",x,yy+.05,z+side*.093,.43,.038,.03);
   if(j%2===0)g.rod("fBoatCream",[x,yy-hh*.50,bz+side*(depth*.5+.39)],[x,yy+hh*.54,bz+side*(depth*.5+.39)],.043,5);
  }
  for(const side of [-1,1])g.rod("fBoatCream",[cx-width*.46,yy-hh*.50+.39,bz+side*(depth*.5+.39)],[cx+width*.46,yy-hh*.50+.39,bz+side*(depth*.5+.39)],.048,5);
 }
 const pilotX=bx+2.25;
 g.box("fBoatCream",pilotX,4.72,bz,2.30,.96,1.85);
 for(const side of [-1,1]){g.box("fBoatTrim",pilotX,4.83,bz+side*.94,1.81,.63,.10);g.box("landLamp",pilotX,4.83,bz+side*1.00,1.63,.45,.06);for(const x of [pilotX-.43,pilotX+.43])g.box("fBoatCream",x,4.83,bz+side*1.04,.05,.48,.04);}
 g.roof("fBoatRed",pilotX,5.21,bz,2.62,.37,2.08);
 for(const x of [bx-1.5,bx+.48]){g.tube("fTrainDark",x,4.92,bz,.18,2.31,10);g.tube("fBoatTrim",x,5.99,bz,.25,.13,10);g.tube("fTrainDark",x,6.15,bz,.23,.18,10,.68);}
 g.rod("fBoatCream",[bx+6.12,1.65,bz],[bx+6.12,4.18,bz],.048,6);
 mesh("riverboat-pennant","fBoatRed",[bx+6.12,4.08,bz,bx+7.02,3.88,bz,bx+6.12,3.69,bz],[0,1,2],[0,0,1,.5,0,1]);
 // Side paddle wheel: red spokes and gold hub under cream arched hood.
 const wx=bx-3.56,wy=1.62,wz=bz-2.30,radius=1.30;
 for(const z of [wz-.33,wz+.32]){
  for(let i=0;i<12;i++){const a=i*TAU/12,b=(i+1)*TAU/12;
   g.rod("fBoatRed",[wx+Math.cos(a)*radius,wy+Math.sin(a)*radius,z],[wx+Math.cos(b)*radius,wy+Math.sin(b)*radius,z],.105,5);
   if(i%2===0)g.rod("fBoatTrim",[wx,wy,z],[wx+Math.cos(a)*radius,wy+Math.sin(a)*radius,z],.070,5);
  }
  g.rod("fBoatTrim",[wx,wy,z-.08],[wx,wy,z+.08],.27,9);
 }
 for(let i=0;i<12;i++){const a=i*TAU/12;g.rod("fBoatRed",[wx+Math.cos(a)*radius,wy+Math.sin(a)*radius,wz-.38],[wx+Math.cos(a)*radius,wy+Math.sin(a)*radius,wz+.38],.12,5);}
 const hoodP=[],hoodI=[],hoodUV=[];for(let i=0;i<=12;i++){const a=Math.PI*i/12;for(const rr of [1.40,1.65]){hoodP.push(wx+Math.cos(a)*rr,wy+Math.sin(a)*rr,wz-.51);hoodUV.push(i/12,rr===1.4?0:1);}if(i){const j=i*2;hoodI.push(j-2,j,j-1,j-1,j,j+1);}}
 mesh("riverboat-paddle-arch","fBoatCream",hoodP,hoodI,hoodUV);
 // Warm deck lights and subtle reflection lines, fixed to the river.
 for(const [x,z] of [[bx-5.9,bz-1.0],[bx+5.7,bz-1.0],[bx+.2,bz-2.0]]){const y=1.89;g.box("fBoatTrim",x,y-.11,z,.22,.25,.22);g.box("landLamp",x,y,z,.16,.25,.16);lamps.push(new V(x,y,z));}
 for(const x of [bx-2.5,bx,bx+2.5])lamps.push(new V(x,2.29,bz-1.48));
 reflectionPatch(root,"fw-thunder-riverboat-reflection",[[bx,15.8,11.5,7.0,compact?26:44],[bx-4.1,16.2,5.1,5.2,compact?10:18]],"fAmberGlint",921271);
 // One gentle shoreline promenade and mooring bollards frame the town.
 for(let i=0;i<12;i++){const x=-18.5+i*.53,z=21.3+.05*i;g.box("fWoodLight",x,.34,z,.48,.14,1.67,.055);if(i%4===0){g.rod("fWoodDark",[x,0,z-.73],[x,.83,z-.73],.075,5);g.ell("fBoatTrim",x,.83,z-.73,.19,.15,.19);}}
 for(const x of [-18.0,-13.2])lantern(g,lamps,x,.36,21.92,"fWoodDark",.58);
 return {path:FRONTIER_ROUTE,total:FRONTIER_ROUTE_LENGTH,cars};
}
export function updateFrontierlandTrain(train,time,reduced,visible=true){
 if(!train)return;for(let i=0;i<train.cars.length;i++){const node=train.cars[i],p=frontierTrainPose(time,i,reduced);node.setEnabled(visible&&p.v);node.position.set(p.p[0],p.p[1]+.05,p.p[2]);node.rotation.y=p.yaw;}
}
