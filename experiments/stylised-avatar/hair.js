// Tapered, overlapping locks share the same transported frame and tint as
// the existing hairstyles. The lower hairline is visible under hats.
export function curls(locks){
  const paths=[];
  for(let ring=0;ring<3;ring++){
    const count=[7,12,16][ring];
    for(let i=0;i<count;i++){
      const a=(i+.31*ring)*Math.PI*2/count,phase=i*5.427+ring;
      const front=Math.max(0,Math.cos(a)),r=[.081,.218,.315][ring];
      const h=[.463,.395,.257][ring]+.017*Math.sin(phase)+.024*front;
      const size=[.069,.076,.059][ring]+.009*Math.sin(phase+.8);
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
  paths.push([[-.17,.363,.208,.026],[-.142,.405,.292,.061],[-.081,.393,.353,.069],
    [-.042,.33,.38,.065],[.02,.293,.379,.055],[.055,.235,.375,.042],
    [.031,.203,.364,.029],[-.004,.209,.357,.018],[-.009,.235,.358,.002]]);
  return locks("soft-curl",paths);
}

export function puff(locks){
  const paths=[];
  for(let i=0;i<43;i++){
    const a=2.39996*i,d=(i+.4)/43,h=1-2*d,r=Math.sqrt(1-h*h);
    const path=[];
    for(let j=0;j<=9;j++){
      const t=j/9,p=a+9*t;
      const len=.144+.16*Math.sin(t*2.24)+.034*Math.sin(i*31);
      path.push([r*len*Math.cos(a)+.070*Math.cos(p),.45+h*len+.066*Math.sin(p),
        -.315+r*len*Math.sin(a)+.043*Math.cos(p+.36),(.061-.023*t)*(j===9?.06:1)]);
    }
    paths.push(path);
  }
  for(const s of [-1,1])paths.push([[s*.255,.224,.16,.009],[s*.315,.168,.188,.021],
    [s*.339,.074,.169,.017],[s*.315,.015,.197,.014],[s*.342,-.031,.203,.009],
    [s*.357,-.083,.181,.003]]);
  return locks("high-curls",paths);
}
