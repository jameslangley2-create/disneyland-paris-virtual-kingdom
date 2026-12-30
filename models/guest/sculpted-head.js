import {facePreset} from './face-presets.js?v=1';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),g=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2)),mix=(a,b,t)=>a+(b-a)*t;
const baseSkull=[[-.352,.008,.155,-.123],[-.341,.092,.234,-.077],[-.308,.171,.274,.036],[-.252,.237,.284,.143],[-.200,.273,.289,.212],[-.133,.293,.294,.281],[-.067,.321,.303,.322],[-.005,.341,.312,.344],[.070,.340,.326,.350],[.172,.34,.330,.346],[.258,.322,.306,.321],[.341,.261,.250,.276],[.404,.163,.145,.189],[.431,.072,.051,.103],[.436,.006,-.016,.035]];
const jawY=[-.341,-.308,-.252,-.20,-.133,-.067,-.005];
function sample(profile,t){
 let i=0;while(i<profile.length-2&&t>profile[i+1][0])i++;
 const a=profile[i],b=profile[i+1],p=profile[Math.max(0,i-1)],n=profile[Math.min(profile.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h);
 return a.slice(1).map((v,k)=>{const j=k+1,d0=(b[j]-p[j])/(b[0]-p[0]||h)*h,d1=(n[j]-a[j])/(n[0]-a[0]||h)*h;return mix(v,b[j],u*u*(3-2*u))+u*(1-u)*(d0*(1-u)-d1*u);});
}
export function sculptMouthLine(p,x){
 const t=clamp(Math.abs(x)/p.mouthWidth);
 return p.mouthY+p.smile*t*t+.0018*Math.sin(5*t)**2-.005*x/p.mouthWidth*t;
}
function skullControls(p){return [baseSkull[0],...jawY.map((Y,i)=>[Y,p.jaw[i],...sample(baseSkull,Y).slice(1)]),...baseSkull.slice(8)];}
function point(a,y,p,look,dimensions){
 const female=look.gender==='female';
 let [w,front,back]=dimensions;
 const chinMask=g(0,y+.304,1,.10),jawMask=g(0,y+.208,1,.13),forehead=1-clamp((.12-y)/.15);
 // Preserve common skull/ear and headwear anchors. The jaw and cheeks
 // differ markedly; the chin stays forward of the neck and never scales
 // the entire rig. A feminine variant softly narrows only the jaw.
 w*=1-(female?.070:.014)*jawMask;
 const c=Math.cos(a),st=Math.sin(a),x=w*st;
 let Z=(front-back)/2+(front+back)*c/2;
 let Y=y+p.chin*chinMask;
 if(c<=0)return [x,Y,Z];
 const u=Math.abs(x),mask=clamp(c/.65)**1.8;
 const orbit=g(u-p.eyeCentre,y-.047,.103,.077),brow=g(u-.132,y-.132,.123,.055);
 const cheek=g(u-.195,y+.055+p.cheekLift,.108,.102),temple=g(u-.25,y-.073,.12,.214);
 const hollow=g(u-.225,y+.177,.115,.078),chin=g(x,y+.294,.123,.082);
 const mY=sculptMouthLine(p,x),mouthDist=y-mY,mt=clamp(u/p.mouthWidth),lipMask=(1-mt*mt)**.78;
 const lip=p.lip*(female?1.13:1),noseWidth=p.noseWidth*(look.nose==='broad'?1.15:look.nose==='button'?.90:1),tipY=-.055+p.noseLength+(look.nose==='button'?.009:0);
 // Broad orbit transitions, smooth diamond cheek plane, attenuated
 // nasolabial fold. Lips form the model, not floating primitives.
 Z+=mask*(.022*temple-.018*orbit+.015*brow+p.cheek*cheek-.0045*hollow+(p.chinFront+.008)*chin
   +.014*g(x,y-p.mouthY-.015,.153,.092)-.004*g(x,y-p.mouthY-.066,.024,.029)
   +lipMask*(lip*.78*g(0,mouthDist-.012,1,.016)+lip*.92*g(0,mouthDist+.016,1,.020)-.0037*g(0,mouthDist,1,.0045))
   -.0048*g(u-p.mouthWidth,mouthDist,.022,.017));
 // Continuous sculpted nasal pyramid: narrower bridge, well-defined but
 // soft tip, alae and shallow undercut as a natural silhouette.
 Z+=mask*(p.noseBridge*g(x,y-.027,noseWidth*.76,.107)
   +p.noseTip*(look.nose==='button'?.84:1)*g(x,y-tipY,noseWidth,.046)
   +p.ala*g(u-noseWidth*.79,y-tipY+.021,noseWidth*.47,.025)
   -.006*g(u-noseWidth*.73,y-tipY+.038,.014,.010)
   +.009*g(x,y-tipY+.037,.020,.019)-.004*g(u-noseWidth*1.3,y-tipY+.034,.015,.021));
 // Curve mouth loop topology smoothly around the authored expression.
 Y+=mask*g(0,y-p.mouthY,1,.073)*(.007*mt*mt-.006*x/p.mouthWidth*mt)*g(Math.max(0,u-p.mouthWidth),0,.075,1);
 return [x,Y,Z];
}
// Structured rings (denser on eyes/mouth and front), compatible across all
// presets and gender variations; no asset download or hidden photogrammetry.
const rows=[[-.352,6],[-.255,7],[-.220,30],[-.135,8],[-.105,9],[-.045,10],[.02,12],[.15,11],[.32,6],[.414,3],[.436,0]];
const angles=[...Array.from({length:64},(_,i)=>-1.24+i*2.48/64),...Array.from({length:28},(_,i)=>1.24+i*(2*Math.PI-2.48)/28)];
const levels=[];for(let j=0;j<rows.length-1;j++){for(let i=0;i<rows[j][1];i++)levels.push(mix(rows[j][0],rows[j+1][0],i/rows[j][1]));}levels.push(rows.at(-1)[0]);
export function headTopology(look){
 const p=facePreset(look.face),positions=[],indices=[],uvs=[],cols=angles.length;
 const controls=skullControls(p);for(const y of levels){const dim=sample(controls,y);for(const a of angles){
  const xyz=point(a,y,p,look,dim);positions.push(...xyz);uvs.push(.5+xyz[0],xyz[2]>.105?.5+xyz[1]:.018);
 }}
 for(let j=0;j<levels.length-1;j++)for(let i=0;i<cols;i++){
  const a=j*cols+i,b=j*cols+(i+1)%cols,c=a+cols,d=b+cols;
  indices.push(a,b,c,b,d,c);
 }
 // Cap the two almost collapsed terminal rings. No visible seam.
 for(let i=1;i<cols-1;i++){indices.push(0,i+1,i);const k=(levels.length-1)*cols;indices.push(k,k+i,k+i+1);}
 return {positions,indices,uvs};
}
export function sculptPresetPositions(look){
 const p=facePreset(look.face),pos=[],controls=skullControls(p);for(const y of levels){const dim=sample(controls,y);for(const a of angles)pos.push(...point(a,y,p,look,dim));}return pos;
}
