// Tapered, overlapping locks share the same transported frame and tint as
// the existing hairstyles. The lower hairline is visible under hats.
export function curls(locks){
  const paths=[];
  for(let ring=0;ring<3;ring++){
    const count=[11,18,24][ring];
    for(let i=0;i<count;i++){
      const a=(i+.31*ring)*Math.PI*2/count,phase=i*5.427+ring;
      const front=Math.max(0,Math.cos(a)),r=[.081,.218,.315][ring];
      const h=[.456,.391,.257][ring]+.017*Math.sin(phase)+.024*front;
      const size=[.052,.061,.048][ring]+.007*Math.sin(phase+.8);
      const dir=Math.sin(phase)>.42?-1:1;
      const path=[];
      for(let j=0;j<=8;j++){
        const t=j/8,angle=(t-.24)*4.99+.44*Math.sin(phase*.61);
        const x=size*(dir*Math.cos(angle)*1.14+.39*Math.sin(phase*2));
        const y=h+size*(1.08*Math.sin(angle)-.34*t);
        const z=r+size*(2.38*t-1.12+.3*Math.sin(angle));
        const radius=size*[.3,.68,.91,1,.94,.79,.61,.36,.024][j];
        path.push([z*Math.sin(a)+x*Math.cos(a),y,z*Math.cos(a)-x*Math.sin(a),radius]);
      }
      paths.push(path);
    }
  }
  // An off-centre S curl over the forehead breaks the regular silhouette.
  paths.push([[-.17,.363,.208,.021],[-.142,.405,.292,.043],[-.081,.393,.353,.047],
    [-.042,.33,.38,.044],[.02,.293,.379,.036],[.055,.253,.375,.029],
    [.037,.239,.364,.019],[.012,.245,.357,.012],[-.009,.260,.358,.002]]);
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
