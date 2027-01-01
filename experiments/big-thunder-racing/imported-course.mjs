// Future owner-private course adapter. This is a format bridge only; the
// actual original game route has not been supplied or validated. The client
// never fetches a commercial disc or game file. It accepts a locally verified
// route manifest produced by the separate private Blender export pipeline.
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const deltaAngle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function buildImportedCourse(manifest,{width,originIndex=0,reverse=false,surface=null,requireSurface=false}={}){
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
 function segment(s){s=wrap(s);let a=0,b=seq.length;while(b-a>1){const m=(a+b)>>1;if(arcs[m]<=s)a=m;else b=m;}return [a,(s-arcs[a])/(arcs[a+1]-arcs[a])];}
 function pos(s){const [a,t]=segment(s);return mix(seq[a],seq[(a+1)%seq.length],t);}
 function tangent(s){const a=pos(s-.65),b=pos(s+.65),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=Math.hypot(dx,dz);if(h<1e-5)throw Error('Degenerate tangent; review imported route');return {yaw:Math.atan2(dx,dz),pitch:-Math.atan2(dy,h)};}
 // Surface profile derived from the selected geometric road, including
 // independent layer selection where upper and lower road overlap.
 const profile=[];let maxCentreError=0,maxBank=0,layeredProbes=0,maxSlope=0;
 if(requireSurface&&!surface)throw Error('A reviewed collision road surface is required');
 if(surface){
  const offset=width*.46;
  for(let i=0;i<seq.length;i++){
   const p=seq[i],{yaw}=tangent(arcs[i]),q=(lane,dy)=>surface.query(p[0]+Math.cos(yaw)*lane,p[2]-Math.sin(yaw)*lane,p[1]+dy,1.35);
   const c=q(0,0),l=q(-offset,0),r=q(offset,0);
   if(!c||!l||!r)throw Error('Road surface does not cover route and both shoulders at sample '+i);
   if(c.delta>.65)throw Error('Route altitude differs from reviewed road at sample '+i);
   const bank=Math.atan2(r.y-l.y,2*offset);if(Math.abs(bank)>.55)throw Error('Unsafe transverse bank at sample '+i);
   const fit=Math.max(Math.abs(l.y-(c.y-offset*Math.tan(bank))),Math.abs(r.y-(c.y+offset*Math.tan(bank))));
   if(fit>.50)throw Error('Nonlinear lane surface needs manual review at sample '+i);
   profile.push({y:c.y,bank});maxCentreError=Math.max(maxCentreError,c.delta);maxBank=Math.max(maxBank,Math.abs(bank));if(c.layers>1)layeredProbes++;
  }
  for(let i=0;i<seq.length;i++){const j=(i+1)%seq.length,h=Math.hypot(seq[j][0]-seq[i][0],seq[j][2]-seq[i][2]),grade=Math.abs(profile[j].y-profile[i].y)/Math.max(.001,h);maxSlope=Math.max(maxSlope,grade);if(grade>.75)throw Error('Unsafe grade or incorrect bridge layer at sample '+i);}
  // Probe midpoints as well, ensuring sparse source paths don't jump a
  // gap between otherwise-valid sample vertices.
  for(let i=0;i<seq.length;i++){
   const s=(arcs[i]+arcs[i+1])/2,p=pos(s),{yaw}=tangent(s),j=(i+1)%seq.length,y=(profile[i].y+profile[j].y)/2,bank=(profile[i].bank+profile[j].bank)/2;
   for(const lane of [-offset,0,offset]){const expect=y+lane*Math.tan(bank),hit=surface.query(p[0]+Math.cos(yaw)*lane,p[2]-Math.sin(yaw)*lane,expect,.58);if(!hit)throw Error('Road gap or inconsistent bank between samples '+i);}
  }
 }
 function trackAt(distance,offset=0){
  const s=wrap(distance),p=pos(s),{yaw,pitch}=tangent(s),aa=pos(s-3),bb=pos(s+3),curvature=deltaAngle(Math.atan2(bb[0]-p[0],bb[2]-p[2]),Math.atan2(p[0]-aa[0],p[2]-aa[2]))/3;
  const [i,t]=segment(s),j=(i+1)%seq.length,bank=profile.length?profile[i].bank+(profile[j].bank-profile[i].bank)*t:0,y=profile.length?profile[i].y+(profile[j].y-profile[i].y)*t:p[1];
  return {x:p[0]+Math.cos(yaw)*offset,y:y+offset*Math.tan(bank),z:p[2]-Math.sin(yaw)*offset,yaw,pitch,bank,curvature,s};
 }
 function signedTrackDelta(a,b){let d=wrap(a)-wrap(b);return d>length/2?d-length:d<-length/2?d+length:d;}
 return Object.freeze({trackAt,wrap,signedTrackDelta,trackLength:length,halfWidth:width/2,pointCount:seq.length,provenance:manifest.provenance||null,requiresSurfaceValidation:!surface,surfaceProof:surface?Object.freeze({samples:seq.length,midpointSamples:seq.length,layeredProbes,maxCentreError,maxBank,maxSlope,triangles:surface.triangles}):null});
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
