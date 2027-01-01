// Original Paris-inspired paving and formal garden plan, authored at the
// existing Fantasyland court scale. All ground inlays are below quest motifs;
// no ramps, invisible walls, road markings, or playable expansion.
import {virtualTexture,uploadTypedGeometry} from './render-profile.js?v=vmkland2';
import {seeded} from './art-surfaces.js?v=vmkland1';
const TAU=Math.PI*2;
// Central stone avenue, left-side Snow White court, right-side east promenade,
// and Lancelot circulation loop. Each broad ribbon uses independently oriented
// sett courses, narrow double stone borders and occasional rosette medallions.
export const courtPromenades=Object.freeze([
 {id:'castle-to-sword',points:[[0,-91.10,2.34],[0,-94.4,2.65],[0,-97.9,4.2]],style:'court'},
 {id:'lancelot-north',points:[[0,-103.0,3.8],[0,-106.3,3.0],[0,-109.2,3.8]],style:'court'},
 {id:'snow-white',points:[[2.8,-103.5,2.5],[6.2,-105.5,2.3],[10.1,-107.2,2.45],[15.60,-107.3,2.50]],style:'herringbone'},
 {id:'small-world',points:[[-3.3,-103.1,3.0],[-7.9,-105.3,3.4],[-15.1,-106.0,3.7],[-23.8,-106,3.7],[-31.1,-106,3.7],[-36.6,-106,3.4],[-42.7,-107.7,3.35],[-47.6,-112.7,2.9],[-49.75,-116.15,2.10]],style:'court'},
 {id:'north-cottage-court',points:[[3.3,-96.8,1.6],[5.5,-96.0,1.35],[5.6,-93.2,1.25],[10.5,-92.9,1.50],[18.6,-92.80,1.48],[23.2,-93.1,1.65],[27.4,-93.55,1.64]],style:'herringbone'},
 {id:'boutique',points:[[-7.9,-119.2,2.35],[-10.0,-122.3,1.9],[-12.5,-124.2,2.25],[-15.05,-124.2,1.72]],style:'herringbone'},
 {id:'story-garden',points:[[7.2,-119.4,1.8],[10.5,-122.8,1.75],[15.0,-125.1,1.70],[24.2,-126.2,1.65],[34.7,-125.9,1.95]],style:'herringbone'}
]);
const K={court:0,herringbone:1,edge:2,rose:3};
// One 512px authored four-cell atlas (compact 224). Repeating physical-scale
// tiles remain crisp instead of stretching a giant photograph over 71m.
export function drawCourtPromenadeAtlas(c,w,h){
 const S=w/2,R=seeded(72643),tile=(i,draw)=>{c.save();c.translate(i%2*S,Math.floor(i/2)*S);c.beginPath();c.rect(0,0,S,S);c.clip();draw(S,S);c.restore();};
 function block(x,y,a,b,col){const val=parseInt(col.slice(1),16),shade='#'+[val>>16&255,val>>8&255,val&255].map(v=>Math.max(0,v-19).toString(16).padStart(2,'0')).join('');const g=c.createLinearGradient(x,y,x+a*.25,y+b);g.addColorStop(0,col);g.addColorStop(1,shade);c.fillStyle=g;c.beginPath();const X=x+.9,Y=y+.8,W=a-1.8,H=b-1.7,r=Math.min(2,W*.18,H*.18);c.moveTo(X+r,Y);c.lineTo(X+W-r,Y);c.quadraticCurveTo(X+W,Y,X+W,Y+r);c.lineTo(X+W,Y+H-r);c.quadraticCurveTo(X+W,Y+H,X+W-r,Y+H);c.lineTo(X+r,Y+H);c.quadraticCurveTo(X,Y+H,X,Y+H-r);c.lineTo(X,Y+r);c.quadraticCurveTo(X,Y,X+r,Y);c.closePath();c.fill();c.strokeStyle='#77615c99';c.lineWidth=.55;c.stroke();c.save();c.clip();c.strokeStyle='#f6e4ca80';c.lineWidth=.65;c.beginPath();c.moveTo(x+3,y+1.6);c.lineTo(x+a-3,y+1.6);c.stroke();for(let j=0;j<22;j++){c.fillStyle=j%3?'#5a4d481a':'#fff7dd4c';c.fillRect(x+R()*a,y+R()*b,.45+R()*1.1,.4+R()*1.2);}c.restore();}
 // Actual Paris Fantasyland paving has cool slate passage fields with broad
 // rose-sandstone geometric bands. Retain warm secondary shop courts.
 const p=['#c7b1a1','#bca69a','#d1bcaa','#c2ae9f','#c6a795','#b7a093','#c7b4ad'],slate=['#a7a8ad','#9a9fa4','#a3a5a9','#90999c','#a2a5a1','#a5a0a3','#b2b5b3'];
 tile(0,(W,H)=>{c.fillStyle='#686f77';c.fillRect(0,0,W,H);const a=W/8,b=H/10;for(let row=-1;row<11;row++)for(let i=-1;i<9;i++)block(i*a+(row%2)*a*.5,row*b,a,b,slate[(i+row*13+1000)%slate.length]);});
 tile(1,(W,H)=>{c.fillStyle='#867370';c.fillRect(0,0,W,H);const d=W/12;for(let i=-2;i<14;i++)for(let j=-2;j<14;j++){if((i+j)%4===0)block(i*d,j*d,d*2,d,p[(i+j+100)%p.length]);else if((i+j)%4===2){c.save();c.translate(i*d,j*d);c.rotate(Math.PI/2);block(0,-d,d*2,d,p[(i-j+100)%p.length]);c.restore();}}});
 tile(2,(W,H)=>{c.fillStyle='#725e59';c.fillRect(0,0,W,H);const rows=6,b=H/rows;for(let j=0;j<rows;j++){block(0,j*b,W*.20,b,'#ad8b7e');block(W*.20,j*b,W*.60,b,'#d6b39b');block(W*.80,j*b,W*.20,b,'#ad8b7e');}for(const x of [W*.18,W*.82]){c.fillStyle='#a98271';c.fillRect(x-1,0,2,H);}});
 tile(3,(W,H)=>{c.fillStyle='#c3a48d';c.fillRect(0,0,W,H);c.translate(W/2,H/2);for(const [r,col] of [[.48,'#887973'],[.46,'#d5bda0'],[.415,'#8e7c73'],[.392,'#c6b696'],[.355,'#e3cfad']]){c.fillStyle=col;c.beginPath();c.arc(0,0,W*r,0,TAU);c.fill();}for(let j=0;j<12;j++){c.save();c.rotate(j*TAU/12);c.fillStyle=j%2?'#a76368':'#6e847d';c.beginPath();c.moveTo(0,-W*.31);c.quadraticCurveTo(W*.09,-W*.19,0,-W*.065);c.quadraticCurveTo(-W*.09,-W*.19,0,-W*.31);c.fill();c.restore();}c.beginPath();c.arc(0,0,W*.085,0,TAU);c.fillStyle='#b09056';c.fill();c.strokeStyle='#725c4c55';c.lineWidth=.5;for(let y=-H*.46;y<H*.46;y+=W/24){c.beginPath();c.moveTo(-Math.sqrt(Math.max(0,(W*.46)**2-y*y)),y);c.lineTo(Math.sqrt(Math.max(0,(W*.46)**2-y*y)),y);c.stroke();}});
}
// Paths are tessellated to explicit repeating atlas cells, preventing bleeding
// across textures. Each strip's interior is flat baked stone, not a marker.
export function installCourtPromenades(scene,root,profile){
 const B=BABYLON,tex=virtualTexture(scene,'court-royal-promenades-atlas',512,512,drawCourtPromenadeAtlas,profile);tex.wrapU=tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;tex.anisotropicFilteringLevel=profile.compact?2:8;
 const mat=new B.StandardMaterial('court-royal-promenades',scene);mat.diffuseTexture=tex;mat.specularColor.set(.025,.023,.024);mat.emissiveColor.set(.055,.044,.043);mat.backFaceCulling=false;
 const p=[],n=[],uv=[],idx=[];let quads=0;
 function quad(kind,A,C,D,E,y){const k=K[kind],base=p.length/3,ix=k%2*.5,iy=Math.floor(k/2)*.5,margin=.0035;
  for(const [i,P] of [A,C,D,E].entries()){// The existing Small World ground is 1cm higher at the joined seam.
   // Lift the inlay over 0.8m to remain flush to both real paved surfaces,
   // not floating or disappearing at x=-31.
   const h=y+.009*Math.min(1,Math.max(0,(-30.6-P[0])/.8));p.push(Math.min(39.98,Math.max(-52.2,P[0])),h,Math.min(-91.02,Math.max(-131.98,P[1])));n.push(0,1,0);uv.push(ix+margin+(i%2)*(.5-margin*2),1-(iy+margin+Math.floor(i/2)*(.5-margin*2)));}const cc=(C[0]-A[0])*(D[1]-A[1])-(C[1]-A[1])*(D[0]-A[0]);idx.push(...(cc>0?[base,base+1,base+2,base+1,base+3,base+2]:[base,base+2,base+1,base+1,base+2,base+3]));quads++;
 }
 function ribbon(points,style,y){
  const edges=points.map(([x,z,w],i)=>{const A=points[Math.max(0,i-1)],B=points[Math.min(i+1,points.length-1)],l=Math.hypot(B[0]-A[0],B[1]-A[1]);return {x,z,w,nx:-(B[1]-A[1])/l,nz:(B[0]-A[0])/l};});
  for(let i=0;i<edges.length-1;i++){const A=edges[i],B=edges[i+1],len=Math.hypot(B.x-A.x,B.z-A.z),N=Math.max(1,Math.round(len/2.65));
   const q=(t,u)=>{const w=A.w+(B.w-A.w)*t,nx=A.nx+(B.nx-A.nx)*t,nz=A.nz+(B.nz-A.nz)*t;return [A.x+(B.x-A.x)*t+nx*u(w),A.z+(B.z-A.z)*t+nz*u(w)];};
   // Uniformly repeating ~2.65m stone patches across broad avenue width;
   // double soldier courses form a separate physically scaled border.
   const cols=Math.max(1,Math.ceil((A.w+B.w-.65)/2.65));
   for(let j=0;j<N;j++){const a=j/N,b=(j+1)/N;for(let l=0;l<cols;l++){const s=w=>-(w-.31)+2*(w-.31)*l/cols,t=w=>-(w-.31)+2*(w-.31)*(l+1)/cols;quad(style,q(a,s),q(a,t),q(b,s),q(b,t),y);}for(const k of [-1,1]){const M=3;for(let v=0;v<M;v++){const aa=a+(b-a)*v/M,bb=a+(b-a)*(v+1)/M;quad('edge',q(aa,w=>k*(w-.31)),q(aa,w=>k*w),q(bb,w=>k*(w-.31)),q(bb,w=>k*w),y+.001);}}}
  }
 }
 for(const [i,path] of courtPromenades.entries())ribbon(path.points,path.style,.132+i*.0002);
 // Elliptical, segmented ring around the carousel. Two soldier courses and
 // broad pale setts; all within the former flat circulation loop footprint.
 const center=[0,-116.5],radii=[4.83,5.14,7.90,8.21],steps=40,point=(a,r)=>[center[0]+r*Math.cos(a),center[1]+r*Math.sin(a)];
 for(let j=0;j<steps;j++){const a=j*TAU/steps,b=(j+1)*TAU/steps;quad('court',point(a,radii[1]),point(a,radii[2]),point(b,radii[1]),point(b,radii[2]),.1345);for(const [r,s] of [[radii[0],radii[1]],[radii[2],radii[3]]])quad('edge',point(a,r),point(a,s),point(b,r),point(b,s),.1355);}
 // Decorative heraldic stone rosettes: no Mickey silhouette, no hint to
 // collectible locations. Original Sword in Stone inlay still preserved.
 // Real circular cut-sett discs: four round corners are geometry, not a
 // rectangular printed sticker over the stone paving atlas.
 function rosette(x,z,r){const steps=32,base=p.length/3;p.push(x,.137,z);n.push(0,1,0);uv.push(.75,.25);for(let j=0;j<steps;j++){const a=j*TAU/steps,cs=Math.cos(a),sn=Math.sin(a);p.push(x+r*cs,.137,z+r*sn);n.push(0,1,0);uv.push(.75+.24*cs,.25-.24*sn);}for(let j=0;j<steps;j++)idx.push(base,base+1+j,base+1+(j+1)%steps);}
 for(const [x,z,r] of [[-14.2,-106.0,1.05],[-25.0,-106.0,.86],[10.5,-107.3,.83],[12.0,-124.4,.72]])rosette(x,z,r);
 // The terminal soldier course at the existing Small World globe plaza
 // finishes the broad avenue like a deliberate threshold, not a severed
 // texture seam. No shape lies outside the developed district.
 const A=[-47.6,-112.7],C=[-49.75,-116.15],L=Math.hypot(C[0]-A[0],C[1]-A[1]),dx=(C[0]-A[0])/L,dz=(C[1]-A[1])/L,nx=-dz,nz=dx,q=(w,k)=>[C[0]+nx*w+dx*k,C[1]+nz*w+dz*k];
 for(let j=0;j<6;j++){const a=-2.1+j*.7,b=a+.7;quad('edge',q(a,-.13),q(b,-.13),q(a,.13),q(b,.13),.1345);}

 const mesh=new B.Mesh('court-promenades-authored-setts',scene);uploadTypedGeometry(B,mesh,p,n,uv,idx);mesh.material=mat;mesh.parent=root;mesh.isPickable=false;mesh.checkCollisions=false;mesh.receiveShadows=!profile.compact;
 root.onDisposeObservable.addOnce(()=>{mat.dispose(false,false);tex.dispose();});
 mesh.metadata={authored:true,quads,routeCount:courtPromenades.length,rosettes:4,roundRosettes:true,districtContinuation:true,atlasPixels:tex.getSize().width*tex.getSize().height};return mesh;
}
