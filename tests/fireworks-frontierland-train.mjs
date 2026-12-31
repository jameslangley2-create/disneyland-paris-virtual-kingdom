import assert from "node:assert/strict";
import {FRONTIER_ROUTE,FRONTIER_ROUTE_LENGTH,FRONTIER_TRAIN_SPEED,FRONTIER_TRAIN_SPACING,FRONTIER_TRAIN_CARS,frontierTrainHead,frontierTrainPose,projectedTrainPose,validFrontierTrainProjection,drawProjectedFrontierTrain} from "../models/fireworks/frontier-train-v7.js";
assert.equal(FRONTIER_TRAIN_CARS,4);assert(FRONTIER_ROUTE_LENGTH>80&&FRONTIER_ROUTE_LENGTH<120);
assert.deepEqual(FRONTIER_ROUTE[0].p,FRONTIER_ROUTE.at(-1).p);
assert(FRONTIER_ROUTE.every((p,i)=>p.p.every(Number.isFinite)&&(!i||p.d>FRONTIER_ROUTE[i-1].d)));
const period=FRONTIER_ROUTE_LENGTH/FRONTIER_TRAIN_SPEED*1000;
for(let t=0;t<120000;t+=113){
 for(let i=0;i<FRONTIER_TRAIN_CARS;i++){
  const a=frontierTrainPose(t,i),b=frontierTrainPose(t+period,i);
  assert(a.p.every(Number.isFinite)&&Number.isFinite(a.yaw));
  assert(Math.hypot(...a.p.map((v,j)=>v-b.p[j]))<1e-7);
  assert.equal(a.v,b.v);
  const c=frontierTrainPose(t+10,i);assert(Math.hypot(...a.p.map((v,j)=>v-c.p[j]))<FRONTIER_TRAIN_SPEED*.011);
  const d=(frontierTrainHead(t)-i*FRONTIER_TRAIN_SPACING+FRONTIER_ROUTE_LENGTH)%FRONTIER_ROUTE_LENGTH;assert(Math.abs(a.d-d)<1e-7);
 }
}
assert.deepEqual(frontierTrainPose(0,0,true),frontierTrainPose(99999,0,true));
assert(frontierTrainPose(1500).v&&frontierTrainPose(4500).v&&!frontierTrainPose(15000).v&&frontierTrainPose(23000).v);
const synthetic={total:FRONTIER_ROUTE_LENGTH,route:FRONTIER_ROUTE.map(({p,d,v})=>({d,v,x:.45+p[0]/100,y:.85-p[1]/100,h:.02}))};
assert(validFrontierTrainProjection(synthetic));assert(!validFrontierTrainProjection({...synthetic,total:2}));
assert(!validFrontierTrainProjection({...synthetic,route:[...synthetic.route].reverse()}));
const first=projectedTrainPose(synthetic,1500,0),second=projectedTrainPose(synthetic,4500,0);
assert(first.v&&second.v&&Math.hypot(first.x-second.x,first.y-second.y)>.10);
function render(t,reduced){const moves=[],draws=[];const ctx={save(){},restore(){},translate(x,y){moves.push([x,y]);},rotate(){},scale(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){draws.push(1)},arc(){},fillRect(){draws.push(1)}};drawProjectedFrontierTrain(ctx,390,844,synthetic,t,reduced);return {moves,draws:draws.length};}
assert(render(1500,false).draws>0);assert(render(4500,false).draws>0);assert.notDeepEqual(render(1500,false).moves,render(4500,false).moves);assert.equal(render(15000,false).draws,0);assert.deepEqual(render(0,true),render(99999,true));
console.log("PASS four-car scenic loop, hidden rear tunnels, reduced motion, shared projection validation and cached motion");
