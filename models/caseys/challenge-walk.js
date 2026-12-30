// Collision-checked automatic walk for Casey's Challenge. Paths remain in the
// current coordinate space; the caller performs the existing doorway transfer.
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
export function clearCaseysSegment(a,b,blocked,step=.08){
 if(!finite(a)||!finite(b))return false;
 const n=Math.max(1,Math.ceil(distance(a,b)/step));
 // The current position may touch a peer, but the destination and every
 // intermediate sample must have a clear static collision footprint.
 for(let i=1;i<=n;i++){const t=i/n;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}
 return true;
}
function heapPush(h,item){h.push(item);let i=h.length-1;while(i){const p=(i-1)>>1;if(h[p].score<=item.score)break;h[i]=h[p];i=p;}h[i]=item;}
function heapPop(h){const v=h[0],last=h.pop();if(h.length){let i=0;while(i*2+1<h.length){let j=i*2+1;if(j+1<h.length&&h[j+1].score<h[j].score)j++;if(h[j].score>=last.score)break;h[i]=h[j];i=j;}h[i]=last;}return v;}
// Preferred clear paths from the restaurant's real exit around the end of
// Main Street's facade. Every leg is re-tested against live collision geometry;
// if the layout changes or a route is occupied, the bounded planner takes over.
const front=[{x:12.56,z:-49.16}],east=[...front,{x:12.92,z:-49.52}],mid=[...front,{x:19.4,z:-55.28},{x:19.4,z:-56.36}],wide=[...front,{x:16.52,z:-52.04},{x:20.84,z:-52.04}];
export const caseysTerraceRoutes=Object.freeze({
 "caseys-table-0-0-chair--1":mid,
 "caseys-table-0-0-chair-1":east,
 "caseys-table-0-1-chair--1":[...front,{x:16.88,z:-52.76},{x:19.4,z:-61.76}],
 "caseys-table-0-1-chair-1":[...mid,{x:19.76,z:-56.72}],
 "caseys-table-1-0-chair--1":wide,
 "caseys-table-1-0-chair-1":east,
 "caseys-table-1-1-chair--1":[...mid,{x:26.96,z:-62.48}],
 "caseys-table-1-1-chair-1":[...wide,{x:26.96,z:-56.72}]
});
export function planCaseysWalk(origin,goals,blocked,bounds,{spacing=.36,maxPath=48,preferred=null}={}){
 if(!finite(origin)||!Array.isArray(goals)||!bounds)return null;
 const within=p=>finite(p)&&p.x>=bounds.minX&&p.x<=bounds.maxX&&p.z>=bounds.minZ&&p.z<=bounds.maxZ;
 if(!within(origin))return null;
 const available=goals.filter(g=>within(g)&&!blocked(g.x,g.z)).sort((a,b)=>distance(origin,a)-distance(origin,b));
 if(!available.length)return null;
 const safeBlocked=(x,z)=>blocked(x,z)||(Math.hypot(x-origin.x,z-origin.z)>.24&&(blocked(x+.055,z)||blocked(x-.055,z)||blocked(x,z+.055)||blocked(x,z-.055)));
 const clear=(a,b)=>clearCaseysSegment(a,b,safeBlocked,.04);
 const direct=available.find(g=>distance(origin,g)<=maxPath&&clear(origin,g));
 if(direct)return {goal:direct,route:[{x:direct.x,z:direct.z}],length:distance(origin,direct)};
 if(preferred){
  const candidates=[];
  for(const goal of available){
   const via=preferred[goal.bench?.id];if(!via)continue;
   for(let skip=0;skip<=via.length;skip++){let p=origin,length=0,valid=true;const route=[...via.slice(skip),{x:goal.x,z:goal.z}];
    for(const next of route){if(!within(next)||!clear(p,next)){valid=false;break;}length+=distance(p,next);p=next;}
    if(valid&&length<=maxPath)candidates.push({goal,route,length});
   }
  }
  if(candidates.length)return candidates.sort((a,b)=>a.length-b.length)[0];
 }
 // Bounded A* with eight-direction neighbors; each diagonal is swept, so
 // narrow walls, chair legs and rail gaps are not bypassed by grid corners.
 const nx=Math.floor((bounds.maxX-bounds.minX)/spacing)+1,nz=Math.floor((bounds.maxZ-bounds.minZ)/spacing)+1;
 if(nx*nz>18000||!Number.isInteger(nx)||!Number.isInteger(nz)||nx<=0||nz<=0)return null;
 const key=(x,z)=>z*nx+x,point=(x,z)=>({x:bounds.minX+x*spacing,z:bounds.minZ+z*spacing});
 const heuristic=p=>Math.min(...available.map(g=>distance(p,g)));
 const queue=[],best=new Map(),parent=new Map(),nodes=new Map(),blockedCache=new Map();
 const isBlocked=(x,z)=>{const k=key(x,z);if(!blockedCache.has(k)){const p=point(x,z);blockedCache.set(k,!!safeBlocked(p.x,p.z));}return blockedCache.get(k);};
 function offer(x,z,cost,previous){const k=key(x,z);if(cost>maxPath||(best.get(k)??Infinity)<=cost)return;const p=point(x,z);best.set(k,cost);parent.set(k,previous);nodes.set(k,p);heapPush(queue,{k,x,z,cost,score:cost+heuristic(p)});}
 const ix=Math.round((origin.x-bounds.minX)/spacing),iz=Math.round((origin.z-bounds.minZ)/spacing);
 for(let x=Math.max(0,ix-3);x<=Math.min(nx-1,ix+3);x++)for(let z=Math.max(0,iz-3);z<=Math.min(nz-1,iz+3);z++){
  const p=point(x,z),d=distance(origin,p);if(d<=1.3&&!isBlocked(x,z)&&clear(origin,p))offer(x,z,d,null);
 }
 let end=null,goal=null;
 while(queue.length){
  const q=heapPop(queue);if(q.cost!==best.get(q.k))continue;
  const p=nodes.get(q.k);
  for(const g of available){const d=distance(p,g);if(d<=spacing*2.4&&q.cost+d<=maxPath&&clear(p,g)){end=q.k;goal=g;break;}}
  if(goal)break;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dz)continue;const x=q.x+dx,z=q.z+dz;if(x<0||z<0||x>=nx||z>=nz||isBlocked(x,z))continue;
   const next=point(x,z);if(clear(p,next))offer(x,z,q.cost+Math.hypot(dx,dz)*spacing,q.k);
  }
 }
 if(!goal)return null;
 const raw=[{x:goal.x,z:goal.z}];for(let k=end;k!==null;k=parent.get(k))raw.unshift(nodes.get(k));
 // String-pull the grid path into long natural lines where clearance permits.
 const route=[];let from=origin,length=0;
 for(let i=0;i<raw.length;){let j=raw.length-1;while(j>i&&!clear(from,raw[j]))j--;const next=raw[j];if(!clear(from,next))return null;length+=distance(from,next);route.push(next);from=next;i=j+1;}
 return length<=maxPath?{goal,route,length}:null;
}
export function stepCaseysWalk(position,route,dt,speed,blocked,peerBlocks=()=>false){
 if(!finite(position)||!route?.length)return {status:'arrived'};
 const target=route[0],d=distance(position,target);
 if(d<.001)return {status:'waypoint',x:target.x,z:target.z};
 const amount=Math.min(d,Math.max(0,Math.min(dt,.05))*speed),x=position.x+(target.x-position.x)*amount/d,z=position.z+(target.z-position.z)*amount/d;
 const next={x,z};
 if(!clearCaseysSegment(position,next,blocked)||peerBlocks(position,next))return {status:'blocked'};
 return {status:amount>=d-.001?'waypoint':'walking',x,z,yaw:Math.atan2(target.x-position.x,target.z-position.z)};
}
