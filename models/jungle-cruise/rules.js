// Integer deterministic safari. The ranked server independently replays every input.
export const DURATION=72000, FILM=21, WIDTH=720, HEIGHT=760, MAX_SCORE=18000;
export const SPECIES=['Toucan','Elephant','Crocodile','Gorilla','Giraffe','Flamingo','Tiger','Hippo','Zebra'];
export const REGIONS=['Rainforest Reach','Elephant Bend','Temple Rapids'];
export const laneX=l=>252+l*108;
export function challenge(seed){
 if(!Number.isSafeInteger(seed)||seed<1||seed>2147483646)throw Error('invalid seed');
 let s=seed;const next=()=>s=s*48271%2147483647;
 const animals=[],rocks=[];
 for(let i=0;i<18;i++){
  const t=3000+i*3800+next()%501-250,side=next()%2;
  const x=side?536+next()%67:117+next()%67,y=225+next()%290;
  const species=(i+next()%3)%9;
  animals.push({id:i,t,x,y,species});
 }
 for(let i=0;i<9;i++)rocks.push({t:7000+i*7500+next()%601-300,lane:next()%3});
 return {animals,rocks};
}
export function grade(a,e){
 const dt=Math.abs(e.t-a.t),d=(e.x-a.x)**2+(e.y-a.y)**2;
 return dt<=650&&d<=28**2?1000:dt<=1200&&d<=54**2?750:dt<=1550&&d<=78**2?450:0;
}
export function replay(seed,events,elapsed=DURATION){
 if(!Array.isArray(events)||events.length>140)return null;
 const c=challenge(seed),seen=new Set(),photos=[],collisions=[];
 let lane=1,film=FILM,score=0,previous=-1,lastMove=-1000,lastPhoto=-1000,ri=0,stalled=false,stallAt=null;
 const fuelAt=t=>Math.max(0,100-Math.floor(t/1800)-collisions.length*18);
 function advance(t){
  while(ri<c.rocks.length&&c.rocks[ri].t<=t){
   const r=c.rocks[ri++];if(lane===r.lane)collisions.push(r.t);
   if(fuelAt(r.t)===0&&!stalled){stalled=true;stallAt=r.t;}
  }
  if(fuelAt(t)===0&&!stalled){stalled=true;stallAt=t;}
 }
 for(const e of events){
  if(!e||!Number.isInteger(e.t)||e.t<previous||e.t<0||e.t>DURATION||e.t>elapsed)return null;
  advance(e.t);previous=e.t;if(stalled)return null;
  if(e.kind==='steer'){
   if(Object.keys(e).sort().join(',')!=='kind,lane,t'||!Number.isInteger(e.lane)||e.lane<0||e.lane>2||Math.abs(e.lane-lane)!==1||e.t-lastMove<220)return null;
   lane=e.lane;lastMove=e.t;
  }else if(e.kind==='photo'){
   if(Object.keys(e).sort().join(',')!=='kind,t,x,y'||!Number.isInteger(e.x)||!Number.isInteger(e.y)||e.x<0||e.x>WIDTH||e.y<0||e.y>HEIGHT||film===0||e.t-lastPhoto<400)return null;
   film--;lastPhoto=e.t;
   let best=null,points=0;for(const a of c.animals){if(seen.has(a.id))continue;const g=grade(a,e);if(g>points){best=a;points=g;}}
   if(best){seen.add(best.id);score+=points;photos.push({id:best.id,species:best.species,points});}
  }else return null;
 }
 advance(elapsed);
 return {score,lane,film,fuel:fuelAt(elapsed),photos,collisions,stalled,stallAt};
}
export function award(score){return score>=14000?100:score>=10000?75:score>=6000?50:score>0?25:0;}
