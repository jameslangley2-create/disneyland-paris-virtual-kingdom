// Shared world-space coordinates of the authored rooftop. Babylon's scene is
// metres in a compact VMK-like room; positive z points towards the towers.
export const rooftopDeck=Object.freeze({minX:-9.5,maxX:9.5,minZ:-8.33,maxZ:4.83,y:.425});
export const rooftopMosaic=Object.freeze({x:.15,z:.45,r:4.53,y:.674});
export const rooftopSpawn=Object.freeze({x:0,z:-5.6});
const specifications=[
 {id:1,x:-7.32,z:3.95,r:1.93,landing:2.51,w:1.43},
 {id:2,x:-4.43,z:5.10,r:1.46,landing:2.73,w:1.16},
 {id:3,x:-2.18,z:5.88,r:1.08,landing:2.92,w:.95}
];
export const rooftopStairs=Object.freeze(specifications.map(s=>{
 const doorZ=s.z-s.r-.035,steps=7,run=.38,frontZ=doorZ-.64-run*steps;
 return Object.freeze({...s,doorZ,steps,run,frontZ,halfW:(s.w+.80)/2,landingEnd:doorZ-.10,goal:Object.freeze({x:s.x,z:doorZ-.33})});
}));
const towers=Object.freeze([
 ...specifications.map(s=>({x:s.x,z:s.z,r:s.r*1.04})),
 {x:-10.25,z:1.8,r:2.05},{x:-11.25,z:6.22,r:1.43},
 {x:7.08,z:5.05,r:1.87},{x:9.10,z:6.42,r:1.18},{x:8.12,z:1.17,r:1.82}
]);
const fixtures=Object.freeze([
 {x:-8.8,z:-3.1,r:.30},{x:-8.3,z:-3.1,r:.30},
 {x:2.88,z:4.22,r:.33},{x:3.28,z:4.29,r:.33},
 {x:-5.80,z:-1.82,r:.26},{x:5.1,z:-1.48,r:.26},{x:-8.75,z:-2.10,r:.21},{x:8.5,z:-2,r:.21}
]);
const railSegments=Object.freeze([
 [[-9.26,-2.1],[-8.75,-2.1]], [[-5.8,-2.1],[-5.7,-2.75]],
 [[5.65,-1.8],[7.55,-1.8]],[[7.55,-1.8],[9.3,-1.8]],
 [[-9.27,-7.92],[-3.2,-7.92]],[[3.18,-7.92],[9.28,-7.92]]
]);
function segmentDistance(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}
export function rooftopStairAt(x,z,pad=.29){return rooftopStairs.find(s=>Math.abs(x-s.x)<=s.halfW-pad&&z>=s.frontZ-.12&&z<=s.landingEnd);}
export function rooftopFloor(x,z){
 const stair=rooftopStairAt(x,z,.07);
 if(stair&&z>=stair.frontZ){
  if(z>=stair.frontZ+stair.steps*stair.run)return stair.landing+.12;
  let i=Math.max(0,Math.min(stair.steps-1,Math.floor((z-stair.frontZ)/stair.run)));
  return .58+(stair.landing-.58)*(i+1)/stair.steps+.072;
 }
 return Math.hypot(x-rooftopMosaic.x,z-rooftopMosaic.z)<=rooftopMosaic.r?rooftopMosaic.y:rooftopDeck.y;
}
export function rooftopBlocked(x,z,pad=.29){
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<rooftopDeck.minX+pad||x>rooftopDeck.maxX-pad||z<rooftopDeck.minZ+pad||z>rooftopDeck.maxZ-pad)return true;
 // Stairs are their own elevated walking lanes. Their side rails prevent
 // diagonal step-throughs; the entrance ends in front of the tower door.
 if(rooftopStairAt(x,z,pad))return false;
 for(const s of rooftopStairs)if(Math.abs(x-s.x)<s.halfW+pad+.12&&z>=s.frontZ&&z<=s.doorZ+.20)return true;
 if(towers.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+pad))return true;
 if(fixtures.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+pad))return true;
 if(railSegments.some(([a,b])=>segmentDistance(x,z,a,b)<pad+.12))return true;
 // Hemi-circular railing behind the central mosaic, ending short of the
 // third stair, and the right-hand parapet. No traversable sky/backstage.
 if(x>5.25&&z>-1.8-pad)return true;
 const dx=x-rooftopMosaic.x,dz=z-rooftopMosaic.z,ang=Math.atan2(dz,dx),R=Math.hypot(dx,dz);
 if(ang>=.10&&ang<=1.83&&R>=4.62-pad-.11)return true;
 // Rear wedge behind the third tower is closed, no unguarded edge.
 if(z>4.18&&x<-1.2)return true;
 return false;
}
export function nearRooftopDoor(x,z){
 return rooftopStairs.find(s=>Math.abs(x-s.x)<s.halfW-.18&&z>=s.frontZ+s.steps*s.run-.10&&z<=s.landingEnd)||null;
}
// Find the nearest safe floor sample. A direct click on a prop or railing
// is snapped to nearby deck, without allowing teleporting through geometry.
export function nearestRoofPoint(x,z,step=.20,limit=1.4){
 if(!rooftopBlocked(x,z))return {x,z};
 for(let r=step;r<=limit+.001;r+=step){for(let i=0;i<24;i++){
  const a=i*Math.PI/12,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;
  if(!rooftopBlocked(X,Z))return {x:X,z:Z};
 }}
 return null;
}
function clearLine(a,b){
 const dist=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(dist/.12);
 for(let i=1;i<=n;i++){const t=i/n;if(rooftopBlocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}
 return true;
}
// Small-grid A* with continuous line validation. Eight-way pathing plus
// line-of-sight simplification yields natural click-to-walk paths around
// decorative fixtures and onto the numbered portals.
export function rooftopPath(start,destination,step=.22){
 const target=nearestRoofPoint(destination.x,destination.z);
 if(!target||rooftopBlocked(start.x,start.z))return null;
 if(clearLine(start,target))return [target];
 const key=(x,z)=>x+','+z,world=(x,z)=>({x:x*step,z:z*step}),s0={x:Math.round(start.x/step),z:Math.round(start.z/step)};
 const ends={x:Math.round(target.x/step),z:Math.round(target.z/step)};
 let first=null,best=Infinity;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const s={x:s0.x+a,z:s0.z+b},p=world(s.x,s.z),d=Math.hypot(start.x-p.x,start.z-p.z);if(d<best&&!rooftopBlocked(p.x,p.z)&&clearLine(start,p)){best=d;first=s;}}
 if(!first)return null;
 const open=[{...first,g:0,f:Math.hypot(first.x-ends.x,first.z-ends.z)}],cost=new Map([[key(first.x,first.z),0]]),prev=new Map();let reached=null;
 for(let loops=0;open.length&&loops<10000;loops++){
  open.sort((a,b)=>a.f-b.f);const cur=open.shift(),k=key(cur.x,cur.z);if(cur.g>cost.get(k)+.001)continue;
  const here=world(cur.x,cur.z);
  if(Math.hypot(here.x-target.x,here.z-target.z)<step*1.8&&clearLine(here,target)){reached=cur;break;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const X=cur.x+dx,Z=cur.z+dz,p=world(X,Z),nk=key(X,Z),g=cur.g+Math.hypot(dx,dz);
   if((cost.get(nk)??Infinity)<=g||rooftopBlocked(p.x,p.z)||!clearLine(here,p))continue;
   cost.set(nk,g);prev.set(nk,cur);open.push({x:X,z:Z,g,f:g+Math.hypot(X-ends.x,Z-ends.z)});
  }
 }
 if(!reached)return null;
 const route=[target];let cursor=reached;while(cursor){route.unshift(world(cursor.x,cursor.z));cursor=prev.get(key(cursor.x,cursor.z));}
 const compact=[];let anchor=start;for(let i=0;i<route.length;){let j=i;while(j+1<route.length&&clearLine(anchor,route[j+1]))j++;compact.push(route[j]);anchor=route[j];i=j+1;}
 return compact;
}
