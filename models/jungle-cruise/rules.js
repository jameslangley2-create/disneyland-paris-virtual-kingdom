// Deterministic arcade-style safari: five wildlife locations, each revisited
// on three increasingly challenging rounds. Server uses same integer replay.
export const STAGE_MS=14000,STAGES_PER_ROUND=5,ROUNDS=3,DURATION=STAGE_MS*STAGES_PER_ROUND*ROUNDS;
export const FILM=21,WIDTH=720,HEIGHT=760,MAX_SCORE=45000,MAX_EVENTS=500;
export const SPECIES=['Toucan','Elephant','Crocodile','Gorilla','Giraffe','Flamingo','Tiger','Hippo','Zebra'];
export const REGIONS=['Elephant Bathing Pool','Tiki Tiki Tiki Island','Forbidden Temple','Explorer’s Tent','Lost Safari Party'];
export const laneX=l=>248+l*56,rowY=r=>[550,635,710][r];
export const stageAt=t=>{const stage=Math.min(14,Math.max(0,Math.floor(t/STAGE_MS)));return{stage,region:stage%5,round:Math.floor(stage/5)};};
export const TICK=100,MAX_FUEL=1800,ROCK_LOSS=324,FUEL_GAIN=360;
const sceneSpecies=[[1,7,4],[0,5,8],[3,6,2],[4,8,0],[6,7,3]];
export function challenge(seed){
 if(!Number.isSafeInteger(seed)||seed<1||seed>2147483646)throw Error('invalid seed');
 let s=seed;const next=()=>s=s*48271%2147483647;
 const animals=[],rocks=[],pickups=[];
 for(let stage=0;stage<15;stage++){
  const round=Math.floor(stage/5),region=stage%5,base=stage*STAGE_MS;
  for(let j=0;j<3;j++){
   const t=base+2600+j*4200+next()%501-250,side=next()%2;
   const x=side?536+next()%67:117+next()%67,y=225+next()%290;
   const species=sceneSpecies[region][(j+next()%3)%3];animals.push({id:stage*3+j,t,x,y,species,round});
  }
  for(let j=0;j<round+1;j++)rocks.push({id:rocks.length,t:base+[2100,7900,12800][j]+next()%301-150,lane:next()%5});
  for(let j=0;j<2;j++)pickups.push({id:pickups.length,t:base+[5000,10800][j]+next()%301-150,lane:next()%5,kind:j?'film':'fuel'});
 }
 return {animals,rocks,pickups};
}
export function grade(a,e){
 const round=a.round??0,dt=Math.abs(e.t-a.t),d=(e.x-a.x)**2+(e.y-a.y)**2;
 return dt<=650-130*round&&d<=(28-4*round)**2?1000:dt<=1200-130*round&&d<=(54-5*round)**2?750:dt<=1550-150*round&&d<=(78-6*round)**2?450:0;
}
const contact=(r,t,lane,row,range)=>r.lane===lane&&Math.abs((655-rowY(row))*1000-(r.t-t)*105)<=range*1000;
export function replay(seed,events,elapsed=DURATION){
 if(!Array.isArray(events)||events.length>MAX_EVENTS||!Number.isInteger(elapsed)||elapsed<0||elapsed>DURATION)return null;
 const c=challenge(seed),seen=new Set(),hit=new Set(),picked=new Set(),photos=[],collisions=[],supplies=[];
 let lane=2,row=1,film=FILM,score=0,previous=-1,lastMove=-1000,lastRow=-1000,lastPhoto=-1000,tick=0,fuel=MAX_FUEL,stalled=false,stallAt=null,ri=0,pi=0;
 function advance(t){
  while(tick+TICK<=t&&!stalled){
   tick+=TICK;fuel-=row===0?2:1;
   while(ri<c.rocks.length&&c.rocks[ri].t<tick-1500)ri++;
   while(pi<c.pickups.length&&c.pickups[pi].t<tick-1500)pi++;
   for(let k=ri;k<c.rocks.length&&c.rocks[k].t<=tick+1500;k++){const r=c.rocks[k];if(!hit.has(r.id)&&contact(r,tick,lane,row,29)){hit.add(r.id);collisions.push(r.t);fuel-=ROCK_LOSS;}}
   for(let k=pi;k<c.pickups.length&&c.pickups[k].t<=tick+1500;k++){const r=c.pickups[k];if(!picked.has(r.id)&&contact(r,tick,lane,row,35)){picked.add(r.id);supplies.push(r.kind);if(r.kind==='film')film=Math.min(FILM,film+4);else fuel=Math.min(MAX_FUEL,fuel+FUEL_GAIN);}}
   if(fuel<=0){fuel=0;stalled=true;stallAt=tick;}
  }
 }
 for(const e of events){
  if(!e||!Number.isInteger(e.t)||e.t<previous||e.t<0||e.t>DURATION||e.t>elapsed)return null;
  advance(e.t);previous=e.t;if(stalled)return null;
  if(e.kind==='steer'){
   if(Object.keys(e).sort().join(',')!=='kind,lane,t'||!Number.isInteger(e.lane)||e.lane<0||e.lane>4||Math.abs(e.lane-lane)!==1||e.t-lastMove<220)return null;
   lane=e.lane;lastMove=e.t;
  }else if(e.kind==='row'){
   if(Object.keys(e).sort().join(',')!=='kind,row,t'||!Number.isInteger(e.row)||e.row<0||e.row>2||Math.abs(e.row-row)!==1||e.t-lastRow<260)return null;
   row=e.row;lastRow=e.t;
  }else if(e.kind==='photo'){
   if(Object.keys(e).sort().join(',')!=='kind,t,x,y'||!Number.isInteger(e.x)||!Number.isInteger(e.y)||e.x<0||e.x>WIDTH||e.y<0||e.y>HEIGHT||film===0||e.t-lastPhoto<400)return null;
   film--;lastPhoto=e.t;let best=null,points=0;
   for(const a of c.animals){if(seen.has(a.id))continue;const g=grade(a,e);if(g>points){best=a;points=g;}}
   if(best){seen.add(best.id);score+=points;photos.push({id:best.id,species:best.species,points});}
  }else return null;
 }
 advance(elapsed);
 return {score,lane,row,film,fuel:Math.max(0,Math.ceil(fuel/18)),photos,collisions,supplies,picked:[...picked],stalled,stallAt};
}
export function award(score){return score>=14000?200:score>=10000?150:score>=6000?100:score>0?50:0;}
