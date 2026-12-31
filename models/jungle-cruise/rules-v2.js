// Versioned Photo Safari V2: deterministic, fixed-step continuous steering,
// travel-dependent room exits, independent canonical viewfinder, no live rewards.
// All scoring/physics use integer millimetres, milliseconds and logical pixels.
// Float metres in snapshot() are only presentation; never authority.
export const PROTOCOL_VERSION = 2;
export const STEP_MS = 50;
export const MAX_DURATION_MS = 720000; // twelve-minute hard cap for one three-cruise run
export const MAX_EVENTS = 8000;
export const CRUISES = 3;
export const FRAME_WIDTH = 1600;
export const FRAME_HEIGHT = 900;
export const VIEWFINDER_WIDTH = 216;
export const VIEWFINDER_HEIGHT = 144;
export const INITIAL_FILM = 21;
export const MAX_FILM = 21;
export const MAX_FUEL = 320000; // equivalent neutral-driving milliseconds
export const FILM_PICKUP = 5;
export const FUEL_PICKUP = 42000;
export const DRIVE_INTERVAL = 100;
export const PHOTO_INTERVAL = 400;
export const BOAT_HALF_LENGTH_MM = 1150;
export const BOAT_HALF_WIDTH_MM = 575;
export const BOAT_NEUTRAL_MM_PER_TICK = 64;
export const ANIMALS_PER_CRUISE_ROOM = Object.freeze([4,5,6]);
export const PERFECT_POINTS_BY_CRUISE = Object.freeze([1000,1100,1200]);
export const TOTAL_ANIMALS = 75;
export const MAX_SCORE = 83500; // every possible animal, all flawless; invariant by seed
export const SCENE_IDS = Object.freeze(['dock','elephant','tiki','temple','tent','safari']);
const layout=(id,name,length,halfWidth,centerline,cameraWidth)=>Object.freeze({id,name,length,halfWidth,centerline:Object.freeze(centerline),cameraWidth});
export const SCENE_LAYOUTS=Object.freeze({
 dock:layout('dock','Jungle Cruise Dock',12,4.8,[0,0,0,0,0],24),
 elephant:layout('elephant','Elephant Bathing Pool',32,5.4,[0,-1.5,-1.3,.5,0],40),
 tiki:layout('tiki','Tiki Tiki Tiki Island',32,4.7,[0,1.5,2.2,-.7,0],40),
 temple:layout('temple','Forbidden Temple',32,4.3,[0,-2.1,-1,1.2,0],40),
 tent:layout('tent','Explorer’s Tent',32,5,[0,1.7,.8,-1.5,0],40),
 safari:layout('safari','Lost Safari Party',32,5.2,[0,-1.2,.8,2,0],40)
});
// photoW/H describe projected bounding box in canonical camera-space metres.
// Aim height is above the model root; water models may only expose head/body.
const critter=(aimY,photoW,photoH,focusPx,waterRadius=0)=>Object.freeze({aimY,photoW,photoH,focusPx,waterRadius});
export const SPECIES=Object.freeze({
 elephant:critter(1.25,2.8,2.25,25,.85),hippo:critter(.62,1.8,1.0,22,.72),
 crocodile:critter(.30,2.2,.65,20,.52),flamingo:critter(.72,.85,1.25,18),
 toucan:critter(.42,.67,.65,16),zebra:critter(.94,2.0,1.7,23),
 giraffe:critter(1.55,2.0,3.0,24),gorilla:critter(.86,1.4,1.6,21),
 tiger:critter(.60,2.0,1.15,22),lion:critter(.63,2.0,1.15,22),
 hyena:critter(.52,1.35,.95,19)
});
const h=(x,offset,species,water=false,perchY=null)=>Object.freeze({x,offset,species,water,perchY});
export const HABITATS=Object.freeze({
 dock:Object.freeze([]),
 elephant:Object.freeze([h(4,7,'elephant'),h(9,4,'hippo',true),h(13,-4,'crocodile',true),h(17,6.2,'elephant'),h(22,-6.6,'flamingo'),h(26,7.8,'giraffe'),h(29,4,'elephant',true),h(30.5,-4,'crocodile',true)]),
 tiki:Object.freeze([h(4,6.2,'toucan',false,1.3),h(8,-5.9,'flamingo'),h(12,-3.3,'crocodile',true),h(18,6.5,'zebra'),h(22,5.6,'elephant'),h(26,6.7,'toucan',false,1.4),h(28,-3.3,'crocodile',true),h(30,-5.9,'flamingo')]),
 temple:Object.freeze([h(4,5.9,'gorilla'),h(8,-5.8,'tiger'),h(12,-2.9,'crocodile',true),h(16,6.3,'toucan',false,1.2),h(20,2.9,'hippo',true),h(23,5.7,'gorilla'),h(27,-5.8,'tiger'),h(30,2.9,'crocodile',true)]),
 tent:Object.freeze([h(4,7.3,'giraffe'),h(7,-6.5,'zebra'),h(11,7,'toucan',false,1.2),h(16,-6.4,'hyena'),h(20,6.6,'gorilla'),h(23,6.7,'zebra'),h(27,-7.1,'giraffe'),h(30,7,'toucan',false,1.4)]),
 safari:Object.freeze([h(4,6.9,'lion'),h(8,-6.6,'hyena'),h(12,6.8,'zebra'),h(16,7.3,'giraffe'),h(20,-3.8,'hippo',true),h(24,-6.6,'tiger'),h(27,6.8,'lion'),h(30,-6.6,'hyena')])
});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const mm=m=>Math.round(m*1000);
const metres=n=>n/1000;
const roundDiv=(n,d)=>n<0?-Math.floor((-n+d/2)/d):Math.floor((n+d/2)/d);
const floorDiv=(n,d)=>Math.floor(n/d);
const toward=(a,b,n)=>a+clamp(b-a,-n,n);
function sceneLayout(scene){const s=typeof scene==='string'?SCENE_LAYOUTS[scene]:scene;if(!s||SCENE_LAYOUTS[s.id]!==s)throw Error('invalid scene');return s;}
function centerlineMM(scene,x){
 const s=sceneLayout(scene),length=mm(s.length),segment=length/4;
 const q=clamp(x,0,length),i=Math.min(3,floorDiv(q,segment));
 const a=mm(s.centerline[i]),b=mm(s.centerline[i+1]);
 return a+roundDiv((b-a)*(q-i*segment),segment);
}
function bankYMM(scene,x,z){
 const s=sceneLayout(scene),d=Math.max(0,Math.abs(z-centerlineMM(s,x))-mm(s.halfWidth));
 return Math.min(550,roundDiv(d*3,10));
}
// Public layout helpers use metres (Babylon world coordinates).
export function riverCenter(scene,x){return metres(centerlineMM(scene,mm(x)));}
export function bankY(scene,x,z){return metres(bankYMM(scene,mm(x),mm(z)));}
export function cameraForScene(scene){
 const s=sceneLayout(scene),cx=s.length/2,w=s.cameraWidth,h=w*9/16;
 return {target:{x:cx,y:1.1,z:0},position:{x:cx-9,y:21.9125,z:-26.25},
  orthoWidth:w,orthoHeight:h,orthoLeft:-w/2,orthoRight:w/2,orthoTop:h/2,orthoBottom:-h/2,
  width:FRAME_WIDTH,height:FRAME_HEIGHT};
}
// Exact orthographic projection matching LH Babylon camera above.
// Camera right=(35,0,-12)/37, up=(36,148,105)/185; inputs integer mm.
function projectMM(scene,x,y,z){
 const s=sceneLayout(scene),w=mm(s.cameraWidth),dx=x-mm(s.length)/2;
 return {u:FRAME_WIDTH/2+roundDiv((35*dx-12*z)*FRAME_WIDTH,37*w),
  v:FRAME_HEIGHT/2-roundDiv((36*dx+148*(y-1100)+105*z)*FRAME_WIDTH,185*w)};
}
export function projectPhoto(scene,x,y,z){return projectMM(scene,mm(x),mm(y),mm(z));}
export function validSeed(seed){return Number.isSafeInteger(seed)&&seed>=1&&seed<=2147483646;}
function nextRng(seed){let n=seed;return ()=>n=n*48271%2147483647;}
const starts=[[2400,7500,13000,18500],[2200,7100,12200,18000,24500],[2150,6250,10600,15100,19600,25750]];
const rise=[450,400,350],fall=[600,500,450],dur=[3700,3300,2900],fast=[1250,1050,850];
// Every lap selects 4 / 5 / 6 distinct habitats per room, preserving anchor 0.
// Seed affects habitats and small timing/prop variation, but never max score.
// Three exact stage sweeps, dock as its own room at beginning of each cruise.
export function buildPlan(seed){
 if(!validSeed(seed))throw Error('invalid seed');
 const next=nextRng(seed),rooms=[];
 for(let lap=0;lap<CRUISES;lap++){
  for(let sceneIndex=0;sceneIndex<SCENE_IDS.length;sceneIndex++){
   const scene=SCENE_IDS[sceneIndex],s=SCENE_LAYOUTS[scene],roomIndex=lap*SCENE_IDS.length+sceneIndex,w=mm(s.halfWidth);
   const animals=[],props=[];
   if(sceneIndex){
    const ranked=HABITATS[scene].map((habitat,index)=>({habitat,index,rank:next()}));
    let chosen=[ranked[0],...ranked.slice(1).sort((a,b)=>a.rank-b.rank||a.index-b.index).slice(0,ANIMALS_PER_CRUISE_ROOM[lap]-1)];
    chosen=chosen.sort((a,b)=>a.index-b.index);
    for(let j=0;j<chosen.length;j++){
     const {habitat,index}=chosen[j],x=mm(habitat.x),offset=mm(habitat.offset),z=centerlineMM(s,x)+offset;
     const y=habitat.perchY!==null?mm(habitat.perchY):habitat.water?0:bankYMM(s,x,z);
     const open=starts[lap][j]+((next()%7)-3)*STEP_MS,phase=next()%2?1:-1;
     animals.push(Object.freeze({id:roomIndex*16+index,habitat:index,species:habitat.species,x,y,z,offset,water:habitat.water,
      open,close:open+dur[lap],rise:rise[lap],fall:fall[lap],phase,heading:offset>0?1:-1}));
    }
   }
   const add=(kind,x,offset,radius)=>{
    props.push(Object.freeze({id:1000+roomIndex*16+props.length,kind,x,z:centerlineMM(s,x)+offset,y:kind==='rock'?0:120,offset,radius}));
   };
   if(sceneIndex===0){
    if(lap>0){
     add('fuel',6500,0,400);add('film',9200,800,320);
     for(let j=0;j<lap;j++)add('rock',[3500,10200][j],(j%2?1:-1)*roundDiv(w*55,100),400+j*50);
    }
   }else{
    // Supply channels intentionally leave a viable neutral route in most
    // introductory rooms, but on later laps require actual steering to reach.
    const fDraw=next(),mDraw=next(),jitter=next();
    const fuelOffset=([1,3,5].includes(sceneIndex)&&lap<2)?((fDraw%401)-200):roundDiv(w*((fDraw%2?1:-1)*(44+(fDraw%20))),100);
    const filmOffset=(lap===0&&sceneIndex%2===0)?((mDraw%501)-250):roundDiv(w*((mDraw%2?1:-1)*(38+(mDraw%18))),100);
    add('fuel',6500+(jitter%401)-200,fuelOffset,400);
    add('film',24900+(next()%401)-200,filmOffset,320);
    const rockBases=[11000,19000,15100,29200];
    for(let j=0;j<lap+2;j++){
     const r=next(),base=rockBases[j]+(r%601)-300;
     const side=(r%2?1:-1),pct=lap===2&&j===2?(r%15):45+r%18;
     add('rock',base,roundDiv(w*side*pct,100),380+lap*70+(next()%121));
    }
   }
   rooms.push(Object.freeze({roomIndex,lap,sceneIndex,scene,animals:Object.freeze(animals),props:Object.freeze(props)}));
  }
 }
 return Object.freeze({seed,rooms:Object.freeze(rooms),maxScore:MAX_SCORE,animalCount:TOTAL_ANIMALS});
}
export const challenge=buildPlan;
function room(run){return run.plan.rooms[run.roomIndex];}
function localTime(run){return run.t-run.enteredAt;}
function animalPose(a,clock){
 const age=clock-a.open,duration=a.close-a.open;
 const emerge=age<=0||age>=duration?0:Math.max(0,Math.min(1000,floorDiv(age*1000,a.rise),floorDiv((duration-age)*1000,a.fall)));
 const drift=a.water?roundDiv(a.phase*emerge*300,1000):0;
 return {x:a.x+drift,y:a.y,z:a.z,age,emerge};
}
function animalFrame(a,clock){
 const p=animalPose(a,clock),s=SPECIES[a.species],base=mm(s.aimY);
 const aimY=p.y+roundDiv(base*(500+floorDiv(p.emerge,2)),1000);
 return {...p,aimY};
}
function collision(x,z,px,pz,radius){
 const dx=Math.abs(x-px),dz=Math.abs(z-pz),rx=BOAT_HALF_LENGTH_MM+radius,rz=BOAT_HALF_WIDTH_MM+radius;
 if(dx>rx||dz>rz)return false;
 return dx*dx*rz*rz+dz*dz*rx*rx<=rx*rx*rz*rz;
}
function lateralLimit(scene){return mm(SCENE_LAYOUTS[scene].halfWidth)-BOAT_HALF_WIDTH_MM-100;}
const SHORE_DAMAGE=6000,ROCK_DAMAGE=16000,ANIMAL_DAMAGE=11000;
function addCollision(run,kind,id,damage){
 run.collisions.push({t:run.t,roomIndex:run.roomIndex,kind,id,damage});
 run.fuel=Math.max(0,run.fuel-damage);
 run.vx=roundDiv(run.vx*45,100);
}
function currentWorldZ(run){return centerlineMM(room(run).scene,run.x)+run.lateral;}
function finish(run,status){
 run.status=status;run.finishedAt=run.t;run.vx=0;run.vz=0;run.steer=0;run.throttle=0;
}
function advanceRoom(run){
 if(run.roomIndex+1>=run.plan.rooms.length){
  run.transitions.push({t:run.t,roomIndex:18,lap:3,scene:'dock',finished:true});
  finish(run,'completed');return;
 }
 run.roomIndex++;run.enteredAt=run.t;run.x=500;
 run.lateral=clamp(run.lateral,-lateralLimit(room(run).scene),lateralLimit(room(run).scene));
 run.shoreAt=-10000;
 run.transitions.push({t:run.t,roomIndex:run.roomIndex,lap:room(run).lap,scene:room(run).scene});
}
function step(run){
 if(run.status!=='running')return;
 const r=room(run),s=SCENE_LAYOUTS[r.scene],length=mm(s.length);
 run.t+=STEP_MS;
 const forward=run.throttle>=0?BOAT_NEUTRAL_MM_PER_TICK+roundDiv(54*run.throttle,100):
  BOAT_NEUTRAL_MM_PER_TICK+roundDiv(96*run.throttle,100);
 const side=roundDiv(65*run.steer,100);
 run.vx=toward(run.vx,forward,4);run.vz=toward(run.vz,side,7);
 const nextX=run.x+run.vx,nextLat=run.lateral+run.vz,limit=lateralLimit(r.scene);
 run.x=clamp(nextX,250,length);
 if(nextX<250)run.vx=0; // reverse stays in the room, no backwards room farming
 run.lateral=clamp(nextLat,-limit,limit);
 // Neutral consumes one millisecond-equivalent fuel per real ms. Speed and
 // manoeuvring consume extra; deliberately lingering is never free.
 const debit=STEP_MS+roundDiv(Math.max(0,run.throttle)*60,100)+roundDiv(Math.max(0,-run.throttle)*25,100)+roundDiv(Math.abs(run.steer)*5,100);
 run.fuel=Math.max(0,run.fuel-debit);
 if(nextLat!==run.lateral){
  run.vz=0;
  if(run.t-run.shoreAt>=1200){run.shoreAt=run.t;addCollision(run,'shore',-1,SHORE_DAMAGE);}
 }
 const z=currentWorldZ(run);
 for(const p of r.props){
  if(run.propContacts.has(p.id)||!collision(run.x,z,p.x,p.z,p.radius))continue;
  run.propContacts.add(p.id);
  if(p.kind==='rock'){addCollision(run,'rock',p.id,ROCK_DAMAGE);continue;}
  const before=p.kind==='fuel'?run.fuel:run.film;
  if(p.kind==='fuel')run.fuel=Math.min(MAX_FUEL,run.fuel+FUEL_PICKUP);
  else run.film=Math.min(MAX_FILM,run.film+FILM_PICKUP);
  const after=p.kind==='fuel'?run.fuel:run.film;
  run.supplies.push({t:run.t,roomIndex:run.roomIndex,id:p.id,kind:p.kind,amount:after-before});
 }
 const clock=localTime(run);
 for(const a of r.animals){
  if(!a.water||run.animalContacts.has(a.id))continue;
  const p=animalPose(a,clock),radius=mm(SPECIES[a.species].waterRadius);
  if(p.emerge<450||radius<=0||!collision(run.x,z,p.x,p.z,radius))continue;
  run.animalContacts.add(a.id);addCollision(run,'animal',a.id,ANIMAL_DAMAGE);
 }
 if(run.fuel<=0){finish(run,'stalled');return;}
 if(nextX>=length){advanceRoom(run);if(run.status!=='running')return;}
 if(run.t>=MAX_DURATION_MS)finish(run,'timeout');
}
export function createRun(seed){
 const plan=buildPlan(seed);
 return {version:PROTOCOL_VERSION,seed,plan,status:'running',t:0,enteredAt:0,finishedAt:null,roomIndex:0,
  x:500,lateral:0,vx:BOAT_NEUTRAL_MM_PER_TICK,vz:0,steer:0,throttle:0,
  film:INITIAL_FILM,fuel:MAX_FUEL,score:0,photos:[],captures:[],collisions:[],supplies:[],
  transitions:[{t:0,roomIndex:0,lap:0,scene:'dock'}],captured:new Set(),propContacts:new Set(),animalContacts:new Set(),
  lastDrive:-10000,lastPhoto:-10000,lastAction:-1,eventCount:0,shoreAt:-10000};
}
function validTick(t){return Number.isInteger(t)&&t>=0&&t<=MAX_DURATION_MS&&t%STEP_MS===0;}
export function advanceRun(run,elapsedMs){
 if(!run||run.version!==PROTOCOL_VERSION||!Number.isFinite(elapsedMs))throw Error('invalid clock');
 const t=clamp(floorDiv(elapsedMs,STEP_MS)*STEP_MS,0,MAX_DURATION_MS);
 if(t<run.t)throw Error('clock cannot move backwards');
 while(run.t<t&&run.status==='running')step(run);
 return run;
}
function coverageAndGrade(run,a,u,v){
 const r=room(run),clock=localTime(run),p=animalFrame(a,clock);
 if(p.emerge<300||run.captured.has(a.id))return null;
 const species=SPECIES[a.species],w=mm(SCENE_LAYOUTS[r.scene].cameraWidth);
 const target=projectMM(r.scene,p.x,p.aimY,p.z),dx=u-target.u,dy=v-target.v,d2=dx*dx+dy*dy;
 const boxW=Math.max(12,roundDiv(mm(species.photoW)*FRAME_WIDTH,w)),
  boxH=Math.max(12,roundDiv(mm(species.photoH)*FRAME_WIDTH,w));
 const overlapW=Math.max(0,Math.min(2*u+VIEWFINDER_WIDTH,2*target.u+boxW)-Math.max(2*u-VIEWFINDER_WIDTH,2*target.u-boxW));
 const overlapH=Math.max(0,Math.min(2*v+VIEWFINDER_HEIGHT,2*target.v+boxH)-Math.max(2*v-VIEWFINDER_HEIGHT,2*target.v-boxH));
 const coverage=clamp(floorDiv(overlapW*overlapH*1000,4*boxW*boxH),0,1000);
 const radius=species.focusPx-2*r.lap,focused=coverage>=900&&d2<=(radius+4)**2&&p.emerge>=600;
 const base=PERFECT_POINTS_BY_CRUISE[r.lap];
 let grade='Miss',points=0;
 if(coverage>=950&&d2<=radius*radius&&p.emerge>=800&&p.age<=a.rise+fast[r.lap]){grade='Flawless';points=base;}
 else if(coverage>=850&&d2<=(radius+15)**2&&p.emerge>=600){grade='Awesome';points=roundDiv(base*8,10);}
 else if(coverage>=650&&d2<=(radius+34)**2&&p.emerge>=450){grade='Good';points=roundDiv(base*6,10);}
 else if(coverage>=420&&d2<=(radius+58)**2){grade='Fair';points=roundDiv(base*35,100);}
 return {id:a.id,species:a.species,points,grade,focused,coverage,distanceSquared:d2,target};
}
function bestCandidate(run,u,v){
 if(run.status!=='running')return null;
 let best=null;
 for(const a of room(run).animals){
  const q=coverageAndGrade(run,a,u,v);
  if(q?.points>0&&(!best||q.points>best.points||q.points===best.points&&(q.distanceSquared<best.distanceSquared||q.distanceSquared===best.distanceSquared&&q.id<best.id)))best=q;
 }
 return best;
}
export function previewPhoto(run,u,v){
 if(!Number.isInteger(u)||!Number.isInteger(v)||u<0||u>FRAME_WIDTH||v<0||v>FRAME_HEIGHT)throw Error('invalid viewfinder');
 const best=bestCandidate(run,u,v),ready=run.status==='running'&&run.film>0&&run.t-run.lastPhoto>=PHOTO_INTERVAL;
 return {ready,focused:!!best?.focused,candidate:best?{...best}:null};
}
const keysOf=o=>Object.keys(o).sort().join(',');
function validateAction(run,e){
 if(!e||typeof e!=='object'||!validTick(e.t)||e.t<run.t||e.t<run.lastAction||run.eventCount>=MAX_EVENTS)throw Error('invalid action clock or limit');
 if(e.kind==='drive'){
  if(keysOf(e)!=='kind,steer,t,throttle'||!Number.isInteger(e.steer)||!Number.isInteger(e.throttle)||Math.abs(e.steer)>100||Math.abs(e.throttle)>100||e.t-run.lastDrive<DRIVE_INTERVAL)throw Error('invalid drive');
 }else if(e.kind==='photo'){
  if(keysOf(e)!=='kind,t,u,v'||!Number.isInteger(e.u)||!Number.isInteger(e.v)||e.u<0||e.u>FRAME_WIDTH||e.v<0||e.v>FRAME_HEIGHT||e.t-run.lastPhoto<PHOTO_INTERVAL)throw Error('invalid photograph');
 }else throw Error('invalid action kind');
}
// Advance to action time first, then apply input at that tick. Hit actions are
// never trusted for score or identity: the verifier computes the candidate.
export function applyAction(run,e){
 validateAction(run,e);advanceRun(run,e.t);
 if(run.status!=='running')throw Error('action after run ended');
 if(e.kind==='drive'){
  run.steer=e.steer||0;run.throttle=e.throttle||0;run.lastDrive=e.t;
  run.eventCount++;run.lastAction=e.t;return {kind:'drive',t:e.t};
 }
 if(run.film<=0)throw Error('no film');
 run.film--;run.lastPhoto=e.t;
 const r=room(run),best=bestCandidate(run,e.u,e.v);
 const photo={t:e.t,roomIndex:run.roomIndex,lap:r.lap,scene:r.scene,u:e.u,v:e.v,id:best?.id??null,
  species:best?.species??null,grade:best?.grade??'Miss',points:best?.points??0,coverage:best?.coverage??0};
 run.photos.push(photo);
 if(best){run.captured.add(best.id);run.score+=best.points;run.captures.push(photo);}
 run.eventCount++;run.lastAction=e.t;return {...photo,kind:'photo'};
}
export function snapshot(run){
 const done=run.status==='completed',r=room(run),scene=done?'dock':r.scene,clock=localTime(run),z=currentWorldZ(run);
 const animals=done?[]:r.animals.map(a=>{
  const p=animalFrame(a,clock),target=projectMM(r.scene,p.x,p.aimY,p.z);
  return {id:a.id,habitat:a.habitat,species:a.species,x:metres(p.x),y:metres(p.y),z:metres(p.z),aimY:metres(p.aimY),
    emerge:p.emerge/1000,ageMs:p.age,visible:p.emerge>0,captured:run.captured.has(a.id),water:a.water,heading:a.heading*Math.PI/2,
    u:target.u,v:target.v};
 });
 const props=done?[]:r.props.map(p=>({id:p.id,kind:p.kind,x:metres(p.x),y:metres(p.y),z:metres(p.z),radius:metres(p.radius),
  collected:p.kind!=='rock'&&run.propContacts.has(p.id),hit:p.kind==='rock'&&run.propContacts.has(p.id)}));
 const prevX=Math.max(0,run.x-Math.max(1,Math.abs(run.vx))),slope=centerlineMM(r.scene,run.x)-centerlineMM(r.scene,prevX);
 // Renderer-facing yaw relative to model +x. Reverse moves backward without
 // turning the captain 180 degrees; rotation is not part of scoring.
 const heading=clamp(Math.atan2(-(run.vz+slope),Math.max(12,Math.abs(run.vx))),-.85,.85);
 return {version:PROTOCOL_VERSION,seed:run.seed,status:run.status,t:run.t,finishedAt:run.finishedAt,scene,
  sceneIndex:done?0:r.sceneIndex,roomIndex:done?18:run.roomIndex,sceneElapsedMs:done?0:clock,
  lap:done?3:r.lap,cruise:done?3:r.lap+1,camera:cameraForScene(scene),boat:{x:done ? .5 : metres(run.x),y:.10,z:done?0:metres(z),
   heading:done?0:heading,vx:run.vx/50,vz:run.vz/50,steer:run.steer,throttle:run.throttle},
  sceneProgress:done?1:clamp(run.x/mm(SCENE_LAYOUTS[scene].length),0,1),
  score:run.score,maxScore:MAX_SCORE,film:run.film,maxFilm:MAX_FILM,fuel:run.fuel,fuelPercent:Math.ceil(run.fuel*100/MAX_FUEL),
  captured:run.captured.size,photosTaken:run.photos.length,animals,props,collisions:run.collisions.length,supplies:run.supplies.length,
  lastPhoto:run.photos.length?{...run.photos[run.photos.length-1]}:null,transitionCount:run.transitions.length-1,
  canPhoto:run.status==='running'&&run.film>0&&run.t-run.lastPhoto>=PHOTO_INTERVAL};
}
// Replay all canonical actions, rejecting malformed/future/time-travel events.
// A server adapter must also validate elapsed real wall time against its own
// session clock, session ownership and one-time settlement before any reward.
export function replay(seed,events,elapsed=MAX_DURATION_MS){
 if(!Array.isArray(events)||events.length>MAX_EVENTS||!validTick(elapsed))throw Error('invalid replay');
 const run=createRun(seed);
 for(const e of events){
  if(!e||!Number.isInteger(e.t)||e.t>elapsed)throw Error('action after submitted elapsed');
  applyAction(run,e);
 }
 advanceRun(run,elapsed);
 const state=snapshot(run);
 return {...state,finishedAt:run.finishedAt,eventCount:run.eventCount,photoLog:run.photos.map(x=>({...x})),
  captureLog:run.captures.map(x=>({...x})),collisionLog:run.collisions.map(x=>({...x})),
  supplyLog:run.supplies.map(x=>({...x})),transitions:run.transitions.map(x=>({...x}))};
}
export function tryReplay(seed,events,elapsed=MAX_DURATION_MS){try{return replay(seed,events,elapsed);}catch(_){return null;}}
