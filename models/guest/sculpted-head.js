import {facePreset} from './face-presets.js?v=premium-avatar-0053';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),g=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2)),mix=(a,b,t)=>a+(b-a)*t;
const baseSkull=[[-.352,.008,.155,-.123],[-.341,.092,.234,-.077],[-.308,.171,.274,.036],[-.252,.237,.285,.151],[-.200,.273,.295,.220],[-.133,.293,.302,.283],[-.067,.321,.303,.322],[-.005,.341,.312,.344],[.070,.340,.326,.350],[.172,.34,.330,.346],[.258,.322,.306,.321],[.341,.261,.250,.276],[.404,.163,.145,.189],[.431,.072,.051,.103],[.436,.006,-.016,.035]];
const jawY=[-.341,-.308,-.252,-.20,-.133,-.067,-.005];
function sample(profile,t){
 let i=0;while(i<profile.length-2&&t>profile[i+1][0])i++;
 const a=profile[i],b=profile[i+1],p=profile[Math.max(0,i-1)],n=profile[Math.min(profile.length-1,i+2)],h=b[0]-a[0],u=clamp((t-a[0])/h);
 return a.slice(1).map((v,k)=>{const j=k+1,d0=(b[j]-p[j])/(b[0]-p[0]||h)*h,d1=(n[j]-a[j])/(n[0]-a[0]||h)*h;return mix(v,b[j],u*u*(3-2*u))+u*(1-u)*(d0*(1-u)-d1*u);});
}
export function sculptMouthLine(p,x){
 const t=clamp(Math.abs(x)/p.mouthWidth);
 const sig=x<0?-1:1;return p.mouthY+p.smile*t*t+p.cupid*(Math.exp(-(((t-.22)/.17)**2))-.45*Math.exp(-((t/.1)**2)))*.25+sig*(p.smileAsym||0)*t*t;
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
 // Actual sculpted orbital rim, glabella and tear trough. Keep the
 // eyeball and eye-space UV independent, but inset the socket and roll
 // the lower rim into the cheek rather than a flat doll-face aperture.
 const orbit=g(u-p.eyeCentre,y-p.eyeY,.107,.079),brow=g(u-.133,y-p.browY,.117,.048);
 const lowerRim=g(u-p.eyeCentre,y-p.eyeY+.058,.096,.026),tear=g(u-p.eyeCentre*.82,y-p.eyeY+.037,.083,.016),glabella=g(x,y-.117,.063,.075);
 const cheek=g(u-.199,y+.039+p.cheekLift*.78,.107,.077),temple=g(u-.25,y-.073,.118,.205);
 const hollow=g(u-.223,y+.155,.089,.070),chin=g(x,y+.290,.124,.083),jawPlane=g(u-.195,y+.230,.126,.109),malar=g(u-.209,y+.022+p.cheekLift*.75,.093,.063);
 const mY=sculptMouthLine(p,x),mouthDist=y-mY,mt=clamp(u/p.mouthWidth),lipMask=(1-mt*mt)**.78;
 const lip=p.lip*(female?1.10:1),noseWidth=p.noseWidth*(look.nose==='broad'?1.15:look.nose==='button'?.90:1),tipY=-.055+p.noseLength+(look.nose==='button'?.009:0);
 // Broad orbit transitions, smooth diamond cheek plane, attenuated
 // nasolabial fold. Lips form the model, not floating primitives.
 Z+=mask*((.017+p.temple)*temple-.034*orbit+.016*brow+.007*lowerRim-.006*tear+.008*glabella+(p.cheek+.004)*cheek+p.cheekPlane*malar-.011*hollow+(p.chinFront+.003)*chin+p.jawDepth*jawPlane
   +.010*g(x,y-p.mouthY-.015,.151,.082)-.007*g(x,y-p.mouthY-.064,.022,.027)
   +lipMask*(lip*p.upperLip*(.78+.15*Math.exp(-(((mt-.22)/.18)**2)))*g(0,mouthDist-.010,1,.017)+lip*p.lowerLip*.89*g(0,mouthDist+.013,1,.020)-.0025*g(0,mouthDist,1,.0048))
   -.0028*g(u-p.mouthWidth,mouthDist,.021,.018));
 // Continuous sculpted nasal pyramid: narrower bridge, well-defined but
 // soft tip, alae and shallow undercut as a natural silhouette.
 const curvedBridge=p.noseShape==='aquiline'?.010*g(x,y-.006,noseWidth*.76,.075):p.noseShape==='broad'?.008*g(x,y-.013,noseWidth*.94,.083):0;
 const tipWidth=noseWidth*(p.noseShape==='button'?1.15:p.noseShape==='upturned'?.88:p.noseShape==='aquiline'?.90:1);
 const bridgeWidth=noseWidth*(.67+.18*clamp((.08-y)/.16)),bridgeX=Math.exp(-((x/bridgeWidth)**2)),bridgeY=Math.exp(-(((y-.025)/.118)**2));
 const shapedTip=p.noseTip*.88*(look.nose==='button'?.84:1)*g(x,y-tipY,tipWidth*.98,.046);
 Z+=mask*(p.noseBridge*bridgeX*bridgeY+curvedBridge+shapedTip
   +p.ala*g(u-noseWidth*.82,y-tipY+.016,noseWidth*.54,.028)
   -.006*g(u-noseWidth*.73,y-tipY+.039,.014,.012)
   +.008*g(x,y-tipY+.037,.019,.016)-.0045*g(u-noseWidth*1.33,y-tipY+.032,.016,.024));
 // Shape cheek and nostril planes continuously, with modest under-eye
 // and smile crease accents rather than a diffuse nose blob.
 Y+=mask*(p.cheekLift*.16*malar+.006*g(u-noseWidth*.54,y-tipY+.036,.035,.024));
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
