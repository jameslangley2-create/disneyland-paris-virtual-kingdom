// Tapered, overlapping locks share the same transported frame and tint as
// the existing hairstyles. The lower hairline is visible under hats.
export function curls(locks){
  // Sweep textured curls from overlapping roots on a shaped crown. The curls
  // follow one dominant flow instead of a regular array of raised coils.
  const paths=[];
  for(let ring=0;ring<4;ring++){
    const count=[9,15,19,25][ring],reach=[.070,.154,.240,.308][ring];
    for(let i=0;i<count;i++){
      const a=(i+ring*.39)*Math.PI*2/count,phase=i*4.789+ring*1.61;
      const front=Math.max(0,Math.cos(a));
      const x0=reach*Math.sin(a),z0=reach*Math.cos(a)-.020;
      const y0=[.424,.401,.345,.245][ring]+.021*front+.021*Math.sin(phase);
      const r=[.043,.047,.042,.034][ring]*(.91+.23*Math.sin(phase));
      const dir=ring<3?1:(Math.sin(a+.8)>0?1:-1);
      const path=[];
      for(let j=0;j<=12;j++){
        const t=j/12,ang=-1.14+t*(5.3+.85*Math.sin(phase));
        const curl=r*(.72+.36*Math.sin(t*Math.PI));
        const sideways=dir*(curl*Math.sin(ang)+.020*t);
        const outward=.016+t*.059+curl*Math.cos(ang)*.41;
        const y=y0+.013+.035*Math.sin(Math.PI*t)+curl*Math.cos(ang)*.88-.038*t*t;
        const radius=r*(.35+.51*Math.sin(Math.PI*t)**.62)*(1-.98*t**7);
        path.push([x0+sideways*Math.cos(a)+outward*Math.sin(a),y,
          z0-sideways*Math.sin(a)+outward*Math.cos(a),Math.max(.001,radius)]);
      }
      paths.push(path);
    }
  }
  // Sculpt a loose asymmetric forelock with two finer companions.
  paths.push([[-.16,.373,.285,.017],[-.137,.416,.326,.032],[-.087,.410,.366,.037],
    [-.03,.371,.381,.038],[.015,.315,.378,.033],[.052,.275,.362,.023],
    [.04,.252,.358,.015],[.014,.258,.361,.010],[-.005,.275,.365,.001]]);
  paths.push([[-.23,.317,.262,.009],[-.212,.36,.302,.027],[-.167,.356,.344,.030],
    [-.143,.31,.359,.032],[-.166,.274,.343,.021],[-.191,.28,.32,.001]]);
  // Take the crisp cap edge away with fine tapered curls across the fringe
  // and temple. They arise from the existing roots, not detached spheres.
  for(let i=0;i<13;i++){
    const t=i/12,x=-.278+.545*t,y=.171+.094*Math.sin(Math.PI*t),z=.21+.156*Math.sin(Math.PI*t);
    const h=.038+.021*Math.sin(i*2.62),sway=.018*Math.cos(i*5.83);
    paths.push([[x-.018,y+.099,z-.019,.013],[x-.021,y+.058,z+.025,.025],
      [x+sway,y+.024,z+.027,.026],[x+.020,y-h*.49,z+.020,.019],
      [x+.006,y-h,z+.003,.006],[x-.007,y-h*.85,z-.002,.001]]);
  }
  for(const side of [-1,1])for(let i=0;i<10;i++){
    const t=i/9,a=.64+t*1.30,rr=.324-.018*t;
    const x=side*rr*Math.sin(a),z=rr*Math.cos(a)-.028,y=.159-.114*t;
    paths.push([[x*.88,y+.091,z*.92,.009],[x*.97,y+.057,z+.032,.022],
      [x*1.01,y+.028,z+.021,.024],[x*.994,y-.015,z-.003,.014],
      [x*.97,y-.042,z-.018,.001]]);
  }
  return locks("soft-curl",paths);
}

// Swept edges stay attached to the hairline. Coils behind the tie move
// together about their roots, with the loose ends lagging the stride.
export function puff(locks){
  const laid=[],paths=[],tips=[];
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const t=i/8,x=s*(.024+.29*t);
      laid.push([
        [x,.231-.104*t*t,.301-.159*t*t,.006],
        [x+s*.042,.301-.126*t*t,.302-.176*t*t,.039-.011*t],
        [s*(.12+.221*t),.398-.172*t*t,.196-.161*t*t,.056-.017*t],
        [s*(.117+.188*t),.452-.195*t*t,-.038-.135*t,.059-.011*t],
        [s*(.071+.116*t),.412-.132*t,-.244-.056*t,.046],
        [s*.052,.385,-.324,.016]
      ]);
    }
    laid.push([[s*.266,.234,.164,.025],[s*.323,.156,.182,.025],
      [s*.353,.082,.134,.018],[s*.323,.017,.183,.013],
      [s*.347,-.03,.179,.010],[s*.368,-.06,.135,.006],[s*.345,-.071,.113,.001]]);
  }
  for(let i=0;i<49;i++){
    const a=i*2.39996,h=1-2*(i+.4)/49,r=Math.sqrt(1-h*h);
    const b=6.84*i,spread=.281+.04*Math.cos(i*2.7),path=[];
    for(let j=0;j<12;j++){
      const t=j/11,phase=b+(6.92+Math.sin(i)*1.68)*t;
      const reach=.092+spread*Math.sin(t*1.84),curl=(.043+.021*Math.cos(i*4.4))*(.35+.85*t);
      const side=curl*Math.cos(phase),up=curl*Math.sin(phase);
      const x=(reach*r-h*up)*Math.cos(a)-side*Math.sin(a);
      const z=(reach*r-h*up)*Math.sin(a)+side*Math.cos(a);
      const size=(.069+.016*Math.cos(i*3.4))*(.73+.34*Math.sin(4*t))*(1-t**6);
      path.push([x+.028*t,.472+reach*h*.84+r*up-.041*t*t,-.351+z*.874,Math.max(.001,size)]);
    }
    paths.push(path);
  }
  for(let i=0;i<15;i++){
    const a=2.39996*i,r=.286+.068*Math.sin(a*13),path=[];
    for(let j=0;j<=12;j++){
      const t=j/12,p=8.9*t+a,side=.045*Math.sin(p);
      const reach=r*(.66+.49*t)+.061*Math.cos(p);
      path.push([reach*Math.cos(a)-side*Math.sin(a),.516+.199*Math.sin(i*5.38)-t*.171+.044*Math.cos(p),
        -.383+reach*Math.sin(a)+side*Math.cos(a),.035*(1-t**2)]);
    }
    tips.push(path);
  }
  const base=locks("swept-coil",laid),bundle=locks("high-curls",paths),ends=locks("high-curls-tips",tips);
  function pose(time,twist,walk,run,flight){
    if(!bundle.isEnabled())return;
    const swing=.013*Math.sin(2.37*time)+twist*(.044+.041*run);
    const rise=walk*.043*(twist*twist-.4)+flight*.043;
    bundle.position.set(swing*.57,rise,.006*Math.sin(time*2.35));
    ends.position.set(swing*.89,rise*1.31,-.005+rise*.14);
  }
  return {parts:[base,bundle,ends],pose};
}

// Tapered, individually swept locks with a smaller silhouette than the
// original stylised quiff; each named haircut is one batched mesh.
export const hairChoices=["textured crop","taper fade","slick back","layered waves","buzz cut","bald"];
export function groomedStyles(locks,scalp){
  const crop=[],fade=[],slick=[],waves=[];
  // Sample the very same cap surface: a strand starts embedded in the
  // haircut, follows the skull and tapers instead of standing like a peg.
  function point(u,v,r,lift=0,scale=[1,1,1]){
    const [x,y,z]=scalp(Math.min(.993,Math.max(0,u)),(v+1)%1);
    const a=v*Math.PI*2,up=Math.sin(Math.PI*u*.5);
    return [(x+lift*Math.cos(a)*(1-up))*scale[0],(y+lift*up)*scale[1],(z+lift*Math.sin(a)*(1-up))*scale[2],r];
  }
  for(let ring=0;ring<3;ring++){
    const n=[43,54,60][ring],u0=[.24,.46,.68][ring];
    for(let i=0;i<n;i++){
      const v=(i+.31*ring)/n,j=Math.sin(i*4.7+ring*2.81),h=.23+.025*j,w=.008+.002*Math.cos(i*5.8);
      crop.push([point(u0,v,w*.38,-.003),point(u0+h*.30,v+.006*j,w,.002),point(u0+h*.63,v+.011*j,w*.95,.003),point(u0+h,v+.020*j,.001,.004)]);
    }
  }
  const fadeScale=[.956,.974,.967];
  for(let i=0;i<48;i++){
    const v=i/48,j=Math.sin(i*4.71);
    const base=.44+.05*Math.sin(v*Math.PI*2),w=.012+.003*j;
    fade.push([point(base,v,w*.32,-.002,fadeScale),point(base+.17,v+.007,w,.006,fadeScale),point(base+.31,v+.020,w,.011,fadeScale),point(.96,v+.031,.001,.006,fadeScale)]);
  }
  // Short, shallow irregular locks fill the visible fringe and introduce
  // the grain of a cut top, rather than a single smooth forehead cap.
  for(let i=0;i<23;i++){
    const t=i/22,v=.088+.34*t,j=Math.sin(i*4.2),base=.095+.075*Math.sin(t*Math.PI)+.036*j;
    const w=.0085+.0035*Math.sin(t*Math.PI);
    fade.push([point(base,v,w*.22,-.003,fadeScale),point(base+.13,v+.018,w,.005,fadeScale),
      point(base+.33,v+.041,w*.92,.012,fadeScale),point(base+.57,v+.066,w*.72,.011,fadeScale),
      point(.94,v+.09,.001,.004,fadeScale)]);
  }
  // From anterior hairline to crown and down the back, each sweep stays
  // fitted to the scalp; lower rear ends are almost flush.
  for(let i=0;i<43;i++){
    const t=i/42,v=.035+.43*t,w=.011+.005*Math.sin(t*Math.PI),back=(1-v)%1;
    slick.push([point(.10,v,w*.42,-.002),point(.34,v+.009,w,.004),point(.60,v+.016,w,.006),point(.82,v+.020,w,.007),point(.982,v+.020,w*.73,.003),
      point(.982,back-.018,w*.68,.002),point(.83,back-.018,w,.005),point(.58,back-.010,w*.86,.004),point(.34,back,.001,.001)]);
  }
  for(const s of [-1,1])for(let i=0;i<24;i++){
    const t=i/23,a=-.44+2.22*t,r=.334,l=.62+.19*Math.sin(t*Math.PI)+.036*Math.cos(i*3.4);
    const x=s*r*Math.cos(a),z=-r*Math.sin(a)-.025,w=.024+.011*Math.sin(t*Math.PI);
    // The regular side-part mesh caps the top. Fall in tapered, staggered
    // locks from individual temples instead of building an artificial slab.
    waves.push([[x*.84,.212,z*.79,w*.35],[x,.146,z,w],[x+s*.038,-.035,z+.023,w*.94],
      [x-s*.012,-.25,z+.042,w*.83],[x+s*.043,-l+.115,z+.081,w*.62],[x+s*.014,-l,z+.071,.002]]);
  }
  return {"textured crop":[locks("groom-textured-crop",crop)],"taper fade":[locks("groom-taper-fade",fade)],"slick back":[locks("groom-slick-back",slick)],"layered waves":[locks("groom-layered-waves",waves)],"buzz cut":[],"bald":[]};
}
