// Approved visitor-facing Central Plaza plan (north is -Z, visitor-left is +X).
// Only two short landscaped approaches are public. No new land or zone loads.
export const frontierlandTeaserPlacement=Object.freeze({x:31.5,y:.121,z:-81.0,yaw:0,scale:.65});
export const futureHoarding=Object.freeze({width:20.7,frontZ:3.85});
const wallZ=frontierlandTeaserPlacement.z+futureHoarding.frontZ*frontierlandTeaserPlacement.scale;
const wallHalf=futureHoarding.width*.5*frontierlandTeaserPlacement.scale;
export const futureApproachMouth=Object.freeze({z:-66.17,inner:18.2,outer:32});
const freezeRows=rows=>Object.freeze(rows.map(r=>Object.freeze(r)));
export const castleFutureApproaches=Object.freeze([
 Object.freeze({id:'frontierland-approach',side:1,name:'Frontierland · Closed',rows:freezeRows([
  {z:-65.7,inner:18.2,outer:32},{z:futureApproachMouth.z,inner:18.2,outer:32},
  {z:-69.7,inner:20.0,outer:34.4},{z:-74.5,inner:23,outer:37.1},
  {z:wallZ,inner:frontierlandTeaserPlacement.x-wallHalf,outer:frontierlandTeaserPlacement.x+wallHalf}
 ])}),
 Object.freeze({id:'discoveryland-approach',side:-1,name:'Discoveryland · Reserved',rows:freezeRows([
  {z:-65.7,inner:18.2,outer:32},{z:futureApproachMouth.z,inner:18.2,outer:32},
  {z:-69.7,inner:20.0,outer:34.4},{z:-74.5,inner:23,outer:37.1},
  {z:-76.8,inner:24.1,outer:38.2}
 ])})
]);
export function castleFutureApproachAt(x,z,pad=0){
 if(!Number.isFinite(x)||!Number.isFinite(z))return null;
 const branch=castleFutureApproaches[x>=0?0:1],rows=branch.rows,last=rows.at(-1);
 if(z>rows[0].z||z<last.z+pad)return null;
 const u=Math.abs(x);
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];if(z<b.z-1e-8||z>a.z+1e-8)continue;
  const t=(a.z-z)/(a.z-b.z),lo=a.inner+(b.inner-a.inner)*t,hi=a.outer+(b.outer-a.outer)*t;
  const pInner=pad*Math.hypot(1,(b.inner-a.inner)/(b.z-a.z)),pOuter=pad*Math.hypot(1,(b.outer-a.outer)/(b.z-a.z));
  return u>=lo+pInner&&u<=hi-pOuter?branch:null;
 }
 return null;
}
export const castleFutureApproachContains=(x,z,pad=.34)=>!!castleFutureApproachAt(x,z,pad);
export function castleFutureApproachBounds(branch){
 const rows=branch.rows;return [...rows.map(r=>[branch.side*r.inner,r.z]),...rows.slice().reverse().map(r=>[branch.side*r.outer,r.z])];
}
export function castleFutureApproachRailLines(branch){
 const rows=branch.rows.slice(1),side=branch.side,lines=[];
 for(let i=1;i<rows.length;i++){const a=rows[i-1],b=rows[i];lines.push([[side*a.inner,a.z],[side*b.inner,b.z]],[[side*a.outer,a.z],[side*b.outer,b.z]]);}
 // The Frontierland hoarding itself closes the north end. Discoveryland is
 // merely a reserved promenade with a low rail and plant backdrop.
 if(side===-1){const r=rows.at(-1);lines.push([[side*r.inner,r.z],[side*r.outer,r.z]]);}
 return lines;
}
// Keep the existing open-air orbit camera, but never put its eye through
// the new branch rails, construction wall or reserved path's rear hedge.
export function castleFutureApproachCameraRadius(x,z,alpha,beta,desired){
 if(!castleFutureApproachAt(x,z,0)&&!(z<=-63.5&&z>=-66.17&&Math.abs(x)>=17.8&&Math.abs(x)<=32))return desired;
 const dx=Math.cos(alpha)*Math.sin(beta),dz=Math.sin(alpha)*Math.sin(beta);
 const forbidden=r=>{const X=x+dx*r,Z=z+dz*r;return Z<-66.17&&!castleFutureApproachAt(X,Z,.12);};
 let prev=0;
 for(let r=Math.min(.22,desired);r<=desired+1e-8;r=Math.min(desired,r+.22)){
  if(forbidden(r)){let a=prev,b=r;for(let j=0;j<7;j++){const m=(a+b)/2;if(forbidden(m))b=m;else a=m;}return Math.max(.65,a-.12);}
  if(r>=desired-1e-8)break;prev=r;
 }
 return desired;
}
