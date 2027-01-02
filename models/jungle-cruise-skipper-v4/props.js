// Authored river landmarks for the photo safari. These reuse the live Jungle
// Cruise art kit so tiki shelters, temple stone, canvas tents and savanna rock
// read at the same density as the live V2 cruise.
import {CHANNEL_HALF} from "./route.js?v=build0073";

function yawPlace(kit,placeAt,u,lat){
 const p=placeAt(u,lat);
 const root=kit.node("safari-landmark-"+u+"-"+lat);
 root.position.set(p.x,p.y,p.z);
 root.rotation.y=p.yaw+(lat<0?Math.PI/2:-Math.PI/2);
 return {p,root};
}

function tikiTotem(kit,root,x,z){
 const {mat}=kit;
 kit.cylinder("carved timber marker base",x,.12,z,.24,.64,.54,mat.woodDark,root,11);
 kit.cylinder("faceted timber marker shaft",x,1.05,z,1.85,.51,.46,mat.wood,root,11);
 kit.cylinder("marker top cap",x,2.02,z,.18,.57,.39,mat.woodDark,root,11);
 for(let i=0;i<3;i++){
  const y=.46+i*.57;
  for(const s of [-1,1])kit.box("engraved zigzag band",x+s*.16,y,z-.24,.17,.065,.04,mat.woodDark,root,s*.38);
  kit.ellipsoid("carved round wooden detail",x,y+.17,z-.23,.19,.18,.075,mat.brass,root,8);
 }
}

function tikiShelter(kit,root,{compact=false}={}){
 const {mat}=kit,W=3.45,D=2.6,deck=.68;
 for(const a of [-1,1])for(const b of [-1,1]){
  kit.box("timber stilt",a*W*.42,deck*.49,b*D*.40,.17,deck,.17,mat.woodDark,root);
  kit.cylinder("rounded support post",a*W*.42,deck+1.06,b*D*.40,2.10,.22,.19,mat.wood,root,10);
 }
 const boards=compact?8:14;
 for(let i=0;i<boards;i++)kit.box("hardwood decking board",-W/2+(i+.5)*W/boards,deck,0,W/boards-.014,.11,D,mat.woodLight,root);
 kit.box("planked rear wall",0,deck+.88,D*.43,W*.88,1.60,.09,mat.woodLight,root);
 for(const side of [-1,1]){
  kit.box("carved timber eave beam",side*W*.47,deck+2.11,0,.16,.16,D+.34,mat.woodDark,root);
  kit.box("gabled transverse eave beam",0,deck+1.95,side*D*.48,W+.26,.14,.18,mat.woodDark,root);
 }
 kit.box("pitched thatch roof left",-W*.22,deck+2.42,0,W*.62,.12,D+.7,mat.thatch,root,.42);
 kit.box("pitched thatch roof right",W*.22,deck+2.42,0,W*.62,.12,D+.7,mat.thatch,root,-.42);
 kit.tube("bound roof ridge",[[0,deck+2.92,-D*.55],[0,deck+2.92,D*.55]],.09,mat.rope,root,{sides:8});
 for(let j=0;j<7;j++)kit.box("welcome awning stripe",-W*.42+j*(W*.84/6),deck+1.94,-D*.55,.22,.10,.28,j%2?mat.cream:mat.red,root);
 for(let j=0;j<5;j++)kit.box("timber stair tread",0,.12+j*.12,-D*.58-(4-j)*.17,.95,.13,.20,mat.woodLight,root);
 kit.cylinder("lantern glass",-W*.32,deck+1.75,-D*.46,.28,.22,.22,mat.brass,root,8);
 kit.cylinder("lantern glass",W*.32,deck+1.75,-D*.46,.28,.22,.22,mat.brass,root,8);
 kit.cylinder("oak barrel",-W*.28,deck+.32,D*.15,.48,.42,.46,mat.woodDark,root,12);
 kit.box("expedition crate",W*.25,deck+.30,D*.11,.43,.43,.43,mat.wood,root);
}

function plankBridge(kit,placeAt,u){
 const left=placeAt(u,-(CHANNEL_HALF+1.15)),right=placeAt(u,CHANNEL_HALF+1.15);
 const dx=right.x-left.x,dz=right.z-left.z,span=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
 const root=kit.node("safari-tiki-bridge");
 root.position.set((left.x+right.x)/2,0,(left.z+right.z)/2);
 root.rotation.y=yaw;
 const {mat}=kit,bridgeW=1.54;
 for(const side of [-1,1]){
  kit.box("bridge abutment",0,1.15,side*(span/2-.2),bridgeW+.4,2.2,.7,mat.stone,root);
  for(let j=0;j<8;j++)kit.box("bridge stair",0,.28+j*.22,side*(span/2+.15+j*.18),bridgeW,.14,.22,mat.woodLight,root);
 }
 const decks=Math.ceil(span/.22);
 for(let j=0;j<decks;j++){
  const t=(j+.5)/decks,z=-span/2+t*span,y=2.85+.55*(1-Math.pow((t-.5)*2,2));
  kit.box("bridge deck plank",0,y,z,bridgeW,.09,span/decks-.01,j%3===0?mat.woodLight:mat.wood,root);
 }
 for(const side of [-1,1]){
  const rail=[];
  for(let j=0;j<=10;j++){
   const t=j/10,z=-span/2+t*span,y=2.85+.55*(1-Math.pow((t-.5)*2,2));
   kit.cylinder("bridge rail post",side*bridgeW*.47,y+.42,z,.86,.12,.1,mat.woodDark,root,8);
   rail.push([side*bridgeW*.47,y+.78,z]);
  }
  kit.tube("bridge handrail",rail,.06,mat.wood,root,{sides:7});
 }
}

function carvedFace(kit,root,x,y,z){
 const {mat}=kit;
 kit.box("relief tablet",x,y,z,1.35,1.7,.24,mat.stoneLight,root);
 kit.ellipsoid("guardian cheek",x,y-.04,z-.16,.92,1.05,.28,mat.stone,root,12);
 for(const s of [-1,1]){
  kit.ellipsoid("guardian eye",x+s*.28,y+.18,z-.32,.28,.16,.08,mat.rockDark,root,8);
  kit.box("heavy brow",x+s*.28,y+.34,z-.32,.42,.1,.14,mat.stone,root);
 }
 kit.ellipsoid("guardian nose",x,y-.02,z-.36,.2,.36,.2,mat.stoneLight,root,10);
 kit.ellipsoid("guardian mouth",x,y-.4,z-.34,.48,.1,.1,mat.rockDark,root,10);
}

function templeColumn(kit,root,x,z,h){
 const {mat}=kit;
 kit.box("column plinth",x,.12,z,.9,.24,.96,mat.stone,root);
 kit.box("column base",x,.33,z,.76,.18,.8,mat.stoneLight,root);
 for(let j=0;j<6;j++)kit.box("column shaft",x,.56+j*(h-.66)/6,z,.54,(h-.72)/6,.62,j%2?mat.stoneLight:mat.stone,root);
 kit.box("column capital",x,h-.18,z,.78,.24,.78,mat.stoneLight,root);
}

function canvasTent(kit,root,x,z,w,length,h,angle){
 const {mat}=kit;
 const tent=kit.node("canvas tent",root);
 tent.position.set(x,0,z);tent.rotation.y=angle;
 kit.box("tent floor",0,.07,0,w*.86,.12,length*.93,mat.woodDark,tent);
 for(const side of [-1,1]){
  const panel=kit.box("canvas roof",side*w*.24,h*.52,0,w*.58,.08,length,mat.cream,tent);
  panel.rotation.z=side*-.72;
 }
 kit.box("canvas back",0,h*.42,length/2,w,.08,w*.7,mat.woodLight,tent);
 kit.cylinder("campaign pole",0,h/2,-length/2,h,.08,.07,mat.wood,tent,8);
 kit.cylinder("campaign pole",0,h/2,length/2,h,.08,.07,mat.wood,tent,8);
 kit.tube("ridge pole",[[0,h,-length/2-.1],[0,h,length/2+.1]],.05,mat.woodLight,tent,{sides:6});
 kit.box("camp bunk",-w*.2,.18,.3,.7,.12,1.3,mat.wood,tent);
 kit.box("travel blanket",-w*.2,.28,.3,.62,.08,1.15,mat.blue,tent);
 kit.box("tent crate",w*.22,.28,.4,.48,.42,.48,mat.wood,tent);
}

export function dressSafariLandmarks(kit,placeAt,{coarse=false,rng=Math.random}={}){
 const compact=coarse||kit.low;

 {
  const hut=yawPlace(kit,placeAt,.045,-7.7);
  tikiShelter(kit,hut.root,{compact});
  tikiTotem(kit,hut.root,-2.4,-1.4);
  const hutB=yawPlace(kit,placeAt,.11,7.6);
  tikiShelter(kit,hutB.root,{compact});
  tikiTotem(kit,hutB.root,2.3,-1.3);
  plankBridge(kit,placeAt,.075);
  for(const [u,lat] of [[.03,-7.3],[.09,7.4],[.13,-7.5],[.15,7.6]]){
   const t=placeAt(u,lat);
   tikiTotem(kit,kit.root,t.x,t.z);
   kit.flower(t.x+.4,t.y,t.z+.3,.4,{color:"flowerRed"});
  }
  for(const u of [.02,.1,.14]){
   const q=placeAt(u,-7.6);
   kit.plant(q.x,q.z,.9,{y:q.y,type:"banana"});
   kit.flower(q.x+.25,q.y,q.z,.34,{color:u<.08?"pink":"flowerWhite"});
  }
 }

 {
  const temple=yawPlace(kit,placeAt,.26,-8.4);
  const root=temple.root;
  for(let j=0;j<4;j++){
   const w=9.4-j*.6,d=6.1-j*.45;
   kit.box("temple terrace",0,.22+j*.34,.1,w,.32,d,j%2?kit.mat.stoneLight:kit.mat.stone,root);
  }
  for(const side of [-1,1]){
   kit.box("sanctuary wing",side*2.2,2.55,.3,2.5,2.3,3.5,kit.mat.stone,root);
   templeColumn(kit,root,side*3.0,-1.85,4.1);
   carvedFace(kit,root,side*2.35,2.7,-1.55);
  }
  kit.box("temple doorway",0,2.45,-1.55,1.7,2.1,.12,kit.mat.woodDark,root);
  for(let j=0;j<5;j++)kit.box("corbelled lintel",0,3.7+j*.16,-1.6,3.0-j*.28,.18,.62,kit.mat.stoneLight,root);
  kit.box("entablature",0,4.55,.2,7.6,.3,4.0,kit.mat.stoneLight,root);
  for(let j=0;j<4;j++)kit.box("stepped roof tower",0,4.85+j*.32,.25,6.4-j*.85,.3,3.5-j*.4,kit.mat.stone,root);
  carvedFace(kit,root,0,5.15,-1.55);
  for(let j=0;j<7;j++)kit.box("approach step",0,.12+j*.16,-2.3-j*.28,2.7+j*.08,.16,.3,kit.mat.stone,root);
  for(let i=0;i<10;i++){
   const q=placeAt(.22+i*.008,-7.15);
   kit.box("riverside paving",q.x,q.y+.05,q.z,.9,.08,.7,i%2?kit.mat.stoneLight:kit.mat.stone,kit.root,q.yaw);
   if(i%2===0)kit.plant(q.x+.3,q.z,.65,{y:q.y,type:"fern"});
  }
  for(let i=0;i<(compact?8:14);i++){
   const q=placeAt(.18+i*.01,7.6);
   kit.box("collapsed wall ashlar",q.x,q.y+.28+(i%3)*.2,q.z,1.2,.42,.7,i%2?kit.mat.stone:kit.mat.rock,kit.root,q.yaw+(rng()-.5)*.1);
   if(i%3===0)kit.vine([[q.x,q.y+1.4,q.z],[q.x+.1,q.y+.7,q.z-.2],[q.x-.1,q.y+.15,q.z]],{leafSize:.28});
  }
  const ruin=yawPlace(kit,placeAt,.25,8.3);
  kit.box("ruin plinth",0,.16,0,5.2,.28,3.1,kit.mat.stone,ruin.root);
  for(let i=0;i<4;i++)templeColumn(kit,ruin.root,(i-1.5)*1.15,-.15,i===1?2.1:3.0);
  kit.box("ruin lintel",0,3.2,-.15,4.5,.3,.65,kit.mat.stoneLight,ruin.root);
  carvedFace(kit,ruin.root,0,1.5,-1.2);
 }

 {
  const pool=yawPlace(kit,placeAt,.47,-8.5);
  const root=pool.root;
  kit.box("bathing plinth",0,.18,0,4.6,.32,2.4,kit.mat.stone,root);
  kit.ellipsoid("stone elephant head",0,1.35,-.2,1.5,1.35,1.2,kit.mat.stoneLight,root,14);
  kit.ellipsoid("stone elephant ear left",-.85,1.45,-.1,.7,.9,.18,kit.mat.stone,root,10);
  kit.ellipsoid("stone elephant ear right",.85,1.45,-.1,.7,.9,.18,kit.mat.stone,root,10);
  kit.tube("stone elephant trunk",[[0,1.05,-.7],[0,.7,-1.15],[.08,.28,-1.35],[.2,.12,-1.15]],.16,kit.mat.stoneLight,root,{sides:8});
  for(let i=0;i<5;i++)kit.rock((i-2)*.55,.7+i*.22,.7,.7,{height:.7,moss:true,parent:root});
  for(let i=0;i<6;i++)kit.ellipsoid("pool cascade", (i-2.5)*.28,1.15-i*.14,-1.55,.16,1.15,.1,kit.mat.foam,root,7);
  for(const side of [-1,1])for(let i=0;i<6;i++){
   const q=placeAt(.42+i*.016,side*(CHANNEL_HALF+1.15));
   kit.plant(q.x,q.z,.95,{y:q.y,type:i%2?"fern":"banana"});
   kit.flower(q.x+.22,q.y,q.z,.32,{color:i%2?"flowerWhite":"pink"});
   kit.rock(q.x+.4,q.y+.16,q.z,.42,{moss:true});
  }
 }

 {
  const camp=yawPlace(kit,placeAt,.78,-8.4);
  canvasTent(kit,camp.root,-1.5,0,3.8,3.2,2.55,.1);
  canvasTent(kit,camp.root,2.3,1.2,2.5,2.6,1.9,-.16);
  kit.box("field table",.6,.7,-1.5,1.2,.08,.75,kit.mat.woodLight,camp.root);
  kit.box("expedition chart",.4,.76,-1.5,.6,.02,.42,kit.mat.cream,camp.root);
  for(let i=0;i<3;i++)kit.box("camp crate",2.7+i*.55,.28,-.7,.48,.46,.48,kit.mat.wood,camp.root);
  for(let i=0;i<8;i++)kit.ellipsoid("fire ring stone",-.7+Math.cos(i*Math.PI/4)*.42,.1,-2.0+Math.sin(i*Math.PI/4)*.42,.22,.14,.2,kit.mat.rock,camp.root,7);
  kit.ellipsoid("campfire flame",-.7,.38,-2.0,.18,.42,.18,kit.mat.red,camp.root,8);
  const look=yawPlace(kit,placeAt,.84,8.2);
  kit.box("lookout deck",0,.2,0,2.1,.18,1.3,kit.mat.wood,look.root);
  for(const side of [-1,1])kit.cylinder("lookout post",side*.85,.7,0,1.1,.12,.1,kit.mat.woodDark,look.root,7);
  kit.box("lookout crate",-.4,.48,.1,.5,.4,.45,kit.mat.wood,look.root);
 }

 {
  const party=yawPlace(kit,placeAt,.93,8.4);
  for(let j=0;j<9;j++){
   const a=j*Math.PI/8;
   kit.rock(2.0*Math.cos(a),.55+1.7*Math.sin(a),1.1,.7,{height:.5,moss:false,parent:party.root});
  }
  kit.box("torn canvas shelter",-1.8,1.35,-.4,2.2,.08,1.4,kit.mat.cream,party.root,.2);
  for(let i=0;i<3;i++)kit.cylinder("shelter post",-2.4+i*.7,.8,-.3,1.5,.1,.08,kit.mat.wood,party.root,7);
  kit.box("abandoned crate",.4,.28,-.6,.5,.42,.46,kit.mat.wood,party.root);
  kit.box("abandoned trunk",1.1,.3,-.2,.7,.5,.48,kit.mat.woodDark,party.root);
  for(let i=0;i<(compact?10:16);i++){
   const q=placeAt(.8+i*.012,(i%2?1:-1)*(CHANNEL_HALF+1.6+rng()*2.2));
   kit.plant(q.x,q.z,.85+rng()*.3,{y:q.y,type:"grass"});
   kit.rock(q.x+.4,q.y+.14,q.z,.5+rng()*.35,{moss:false});
   if(i%2===0)kit.flower(q.x-.25,q.y,q.z,.3,{color:i%4?"flowerWhite":"flowerRed"});
  }
  for(let u=.79;u<=1.05;u+=compact?.018:.01){
   for(const side of [-1,1]){
    const q=placeAt(u,side*(CHANNEL_HALF+5.4+rng()*1.6));
    kit.hardwood(q.x,q.z,1.05+rng()*.28,{y:q.y,canopy:1.2});
    if(!compact||rng()>.35)kit.rock(q.x+side*.6,q.y+.2,q.z,.7+rng()*.4,{moss:false});
   }
  }
 }
}
