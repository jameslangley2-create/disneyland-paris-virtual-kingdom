// Future owner-private course adapter. This is a format bridge only; the
// actual original game route has not been supplied or validated. The client
// never fetches a commercial disc or game file. It accepts a locally verified
// route manifest produced by the separate private Blender export pipeline.
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const deltaAngle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function buildImportedCourse(manifest,{width,originIndex=0,reverse=false}={}){
 if(!manifest||manifest.cyclic!==true||!Array.isArray(manifest.points)||manifest.points.length<16||manifest.points.length>20000)throw Error('Expected a verified closed sample route');
 if(!Number.isFinite(width)||width<2.5||width>25)throw Error('Supply the reviewed road width');
 if(!Number.isSafeInteger(originIndex)||originIndex<0||originIndex>=manifest.points.length)throw Error('Invalid reviewed start gate index');
 const points=manifest.points.map(p=>{if(!Array.isArray(p)||p.length!==3||p.some(v=>!Number.isFinite(v)||Math.abs(v)>10000))throw Error('Invalid route coordinate');return [...p];});
 let seq=points.slice(originIndex).concat(points.slice(0,originIndex));if(reverse)seq=[seq[0],...seq.slice(1).reverse()];
 seq=seq.filter((p,i)=>i===0||distance(p,seq[i-1])>1e-5);
 if(distance(seq[0],seq.at(-1))<1e-5)seq.pop();
 if(seq.length<16)throw Error('Insufficient unique samples');
 const arcs=[0];let length=0;
 for(let i=0;i<seq.length;i++){const d=distance(seq[i],seq[(i+1)%seq.length]);if(d>150||d<1e-5)throw Error('Route discontinuity; review branch / seam');length+=d;arcs.push(length);}
 if(length<20||length>15000)throw Error('Implausible route length; review source scale');
 const wrap=s=>((s%length)+length)%length;
 function pos(s){s=wrap(s);let a=0,b=seq.length;while(b-a>1){const m=(a+b)>>1;if(arcs[m]<=s)a=m;else b=m;}return mix(seq[a],seq[(a+1)%seq.length],(s-arcs[a])/(arcs[a+1]-arcs[a]));}
 function trackAt(distance,offset=0){
  const s=wrap(distance),p=pos(s),a=pos(s-.65),b=pos(s+.65),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=Math.hypot(dx,dz);
  if(h<1e-5)throw Error('Degenerate tangent; review imported route');
  const yaw=Math.atan2(dx,dz),pitch=-Math.atan2(dy,h),aa=pos(s-3),bb=pos(s+3),curvature=deltaAngle(Math.atan2(bb[0]-p[0],bb[2]-p[2]),Math.atan2(p[0]-aa[0],p[2]-aa[2]))/3;
  // No invented banking. Actual surface slope should be determined by
  // collision mesh raycast after the owner supplies the original data.
  return {x:p[0]+Math.cos(yaw)*offset,y:p[1],z:p[2]-Math.sin(yaw)*offset,yaw,pitch,bank:0,curvature,s};
 }
 function signedTrackDelta(a,b){let d=wrap(a)-wrap(b);return d>length/2?d-length:d<-length/2?d+length:d;}
 return Object.freeze({trackAt,wrap,signedTrackDelta,trackLength:length,halfWidth:width/2,pointCount:seq.length,provenance:manifest.provenance||null,requiresSurfaceValidation:true});
}
// Accept only a named owner-local file payload. Hash is matched to the exact
// GLB referenced by the route manifest before any geometry is loaded.
export async function verifyImportedGeometry(bytes,manifest){
 const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
 if(b.byteLength<20||b.byteLength>128*1024*1024)throw Error('Invalid local geometry size');
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength);if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==b.byteLength)throw Error('Invalid GLB2 header');
 if(typeof manifest?.glbSha256!=='string'||!(/^[0-9a-f]{64}$/i.test(manifest.glbSha256)))throw Error('Missing exact GLB provenance hash');
 const digest=await crypto.subtle.digest('SHA-256',b);const hex=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
 if(hex!==manifest.glbSha256.toLowerCase())throw Error('Geometry and route source do not match');
 return {sha256:hex,bytes:b.byteLength};
}
