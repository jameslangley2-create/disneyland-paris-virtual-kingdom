// Bespoke Lancelot steeds: continuous carved barrel, neck and muzzle
// lofts, posed joint curves, tapered ears/hooves, gilded jousting tack,
// draped heraldic saddlecloths and flowing carved mane/tail ridges.
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const profile=[[-.78,.030,.06,1.21],[-.70,.16,.21,1.22],[-.53,.255,.305,1.23],[-.25,.275,.305,1.23],[.06,.265,.288,1.23],[.33,.249,.31,1.25],[.50,.208,.275,1.28],[.64,.11,.17,1.32],[.70,.018,.03,1.35]];
function sample(z){
 let j=0;while(j<profile.length-2&&z>profile[j+1][0])j++;
 const A=profile[Math.max(0,j-1)],B=profile[j],C=profile[j+1],D=profile[Math.min(profile.length-1,j+2)],t=clamp((z-B[0])/(C[0]-B[0]),0,1);
 return [1,2,3].map(k=>.5*((2*B[k])+(-A[k]+C[k])*t+(2*A[k]-5*B[k]+4*C[k]-D[k])*t*t+(-A[k]+3*B[k]-3*C[k]+D[k])*t*t*t));
}
const palettes=[
 ['horseIvory','maneGold','capBlue','capCream','gold'],['horseBlack','maneGold','capRed','capCream','gold'],['horseChestnut','maneDark','capTeal','capCream','gold'],
 ['horseGrey','maneSilver','capPurple','capCream','gold'],['horseIvory','maneGold','capRed','capBlue','gold'],['horseBay','maneDark','capBlue','capCream','gold'],
 ['horseBlack','maneGold','capPurple','capCream','gold'],['horseIvory','maneSilver','capTeal','capRed','gold']
];
export function addLancelotHorse(d,{x,z,yaw,index,scale=1,offset=0}){
 const [body,mane,cloth,trim,metal]=palettes[index%palettes.length],c=Math.cos(yaw),s=Math.sin(yaw);
 const P=(X,Y,Z)=>[x+(X*c+Z*s)*scale,.38+(Y-.38)*scale+offset,z+(-X*s+Z*c)*scale];
 const sw=(k,knots,sides=d.compact?7:11,steps=d.compact?3:4)=>d.sweep(k,knots,{moving:true,xf:P,sides,steps});
 const ob=(k,X,Y,Z,rx,ry,rz,tiny=false)=>d.orb(k,...P(X,Y,Z),rx*scale,ry*scale,rz*scale,true,yaw,tiny);
 const rr=(k,a,b,r,sides=6)=>d.rod(k,P(...a),P(...b),r*scale,true,sides);
 const surf=(k,rows,cols,fn,flip=false)=>d.surface(k,rows,cols,fn,true,P,flip);
 const polygon=(k,points,indices)=>d.mesh(k,points.flat(),indices,[],true,P);
 // One sculpted barrel rather than separate toy-like balls.
 surf(body,d.compact?12:18,d.compact?10:14,(u,v)=>{
  const Z=-.78+1.48*u,[rx,ry,cy]=sample(Z),a=v*2*PI;
  const X=rx*Math.cos(a)*(1-.05*Math.sin(a)),Y=cy+ry*Math.sin(a);
  return [X,Y,Z];
 });
 // Strong rising neck, tapering cheek bones, long angular muzzle and ears.
 sw(body,[[0,1.23,.42,.15,.24],[0,1.44,.48,.232,.293],[0,1.68,.53,.198,.255],[0,1.88,.60,.155,.206],[0,2.055,.65,.137,.149],[0,2.12,.70,.07,.079]],d.compact?10:14);
 sw(body,[[0,2.055,.56,.065,.08],[0,2.126,.665,.162,.158],[0,2.111,.785,.158,.141],[0,1.996,.957,.13,.105],[0,1.963,1.075,.114,.086],[0,1.965,1.106,.035,.045]],d.compact?10:16);
 sw(body,[[0,1.965,.73,.114,.085],[0,1.91,.86,.106,.087],[0,1.907,1.02,.093,.044],[0,1.947,1.085,.035,.019]],d.compact?9:13);
 for(const side of [-1,1]){
  sw(body,[[side*.11,2.195,.645,.045,.045],[side*.139,2.294,.603,.041,.030],[side*.137,2.351,.561,.022,.018],[side*.131,2.377,.548,.003,.003]],7,3);
  sw('earInner',[[side*.135,2.224,.671,.022,.015],[side*.154,2.296,.621,.022,.012],[side*.141,2.349,.578,.004,.004]],5,2);
  ob('horseWhite',side*.147,2.112,.757,.018,.042,.045);
  ob('horseEye',side*.163,2.112,.764,.015,.032,.030);
  ob('horseNose',side*.108,1.974,1.062,.012,.025,.037);
  rr('horseNose',[side*.08,1.927,1.071],[side*.112,1.938,.965],.008,5);
 }
 // Posed sculpted legs. Knees and hocks are widened cross sections of
 // the skin, not exposed balls or disconnected cylinders.
 for(const side of [-1,1]){
  const bend=(index+Number(side>0))%3,frontLift=bend===0?.09:bend===1?.17:.0;
  sw(body,[[side*.159,1.38,.37,.106,.163],[side*.182,1.18,.43,.094,.123],[side*.184,1.00,.61,.077,.092],[side*.186,.87+frontLift,.79,.068,.079],[side*.186,.70+frontLift,.75,.047,.060],[side*.187,.58+frontLift,.71,.042,.049]],d.compact?8:12);
  sw('hoof',[[side*.187,.64+frontLift,.71,.048,.052],[side*.189,.572+frontLift,.738,.065,.074],[side*.189,.529+frontLift,.763,.064,.073],[side*.188,.522+frontLift,.764,.052,.059]],8,3);
  const rearLift=side>0?.0:.052;
  sw(body,[[side*.173,1.37,-.47,.136,.173],[side*.19,1.14,-.43,.097,.119],[side*.205,.98,-.61,.076,.102],[side*.205,.77,-.79,.075,.078],[side*.207,.61+rearLift,-.72,.047,.060],[side*.208,.472+rearLift,-.65,.041,.046]],d.compact?8:12);
  sw('hoof',[[side*.208,.53+rearLift,-.65,.048,.057],[side*.211,.466+rearLift,-.614,.072,.082],[side*.211,.428+rearLift,-.590,.067,.077],[side*.211,.421+rearLift,-.592,.052,.059]],8,3);
  // Gold fetlock bands, like the ornamental fixtures in the reference.
  sw(metal,[[side*.187,.644+frontLift,.71,.049,.055],[side*.187,.621+frontLift,.717,.051,.056]],7,2);
 }
 // Layered carved mane hangs along one side of the arched neck.
 sw(mane,[[0,2.21,.59,.08,.057],[-.075,2.105,.48,.11,.085],[-.13,1.96,.39,.12,.092],[-.165,1.78,.31,.098,.079],[-.192,1.55,.23,.058,.043],[-.23,1.40,.19,.012,.012]],d.compact?8:12);
 const locks=d.compact?4:6;
 for(let i=0;i<locks;i++){
  const t=i/(locks-1),y=2.10-.55*t,z=.50-.31*t;
  sw(i%3===0&&mane==='maneGold'?'goldDeep':mane,[[-.052,y+.09,z+.03,.030,.022],[-.14,y+.04,z-.045,.036,.024],[-.20,y-.04,z-.068,.027,.022],[-.235,y-.10,z-.022,.018,.015],[-.259,y-.13,z+.02,.004,.007]],6,2);
 }
 // Wind-swept carved tail, split into tapered flowing locks.
 sw(mane,[[0,1.40,-.66,.058,.063],[0,1.34,-.84,.122,.103],[-.035,1.15,-1.01,.124,.092],[-.055,.91,-1.055,.098,.063],[-.08,.73,-.985,.038,.032],[-.07,.68,-.91,.008,.008]],d.compact?9:13);
 for(let j=0;j<(d.compact?3:5);j++){
  const t=(j/(d.compact?2:4)-.5)*2;
  sw(j%2===0&&mane==='maneGold'?'goldDeep':mane,[[t*.06,1.38,-.78,.026,.024],[t*.10-.02,1.24,-.95,.036,.025],[t*.085-.043,1.02,-1.06,.030,.022],[t*.065-.065,.82+Math.abs(t)*.04,-1.035,.019,.014],[t*.06-.078,.72+Math.abs(t)*.05,-.93,.004,.005]],6,2);
 }
 // Heraldic woven caparison drapes over both curved flanks, with raised
 // gold hem, quilted diamond lines and a central shield.
 const panel=(side,u,v,relief=.018)=>{
  const Z=-.647+1.185*u,[rx,ry,cy]=sample(Z),top=cy+ry*.64,lower=cy-ry*.94-.025-.043*Math.sin(PI*u);
  const Y=top+(lower-top)*v,ratio=clamp((Y-cy)/ry,-.985,.985),X=side*(rx*Math.sqrt(1-ratio*ratio)+relief+.014*Math.sin(PI*v)*Math.sin(3*PI*u));
  return [X,Y,Z];
 };
 function embroidery(side,a,b,width=.009){
  const du=b[0]-a[0],dv=b[1]-a[1],L=Math.hypot(du,dv)||1,nu=-dv*width/L,nv=du*width/L;
  const pp=[[a[0]+nu,a[1]+nv],[a[0]-nu,a[1]-nv],[b[0]+nu,b[1]+nv],[b[0]-nu,b[1]-nv]].map(([u,v])=>panel(side,clamp(u,0,1),clamp(v,0,1),.040));
  polygon(metal,pp,[0,1,2,2,1,3]);
 }
 for(const side of [-1,1]){
  surf(cloth,d.compact?10:17,d.compact?9:13,(u,v)=>panel(side,u,v),side>0);
  for(const [from,to] of [[0,1]]){
   for(let j=0;j<14;j++){const v=j/14,w=(j+1)/14;embroidery(side,[v,.98],[w,.98],.016);embroidery(side,[.012,v],[.012,w],.015);embroidery(side,[.988,v],[.988,w],.015);}
  }
  // The inner embroidered cream or colored field with gold diamond quilt.
  surf(trim,8,8,(u,v)=>panel(side,.10+.80*u,.12+.67*v,.025),side>0);
  const n=d.compact?3:4;
  for(let a=0;a<n;a++)for(let b=0;b<2;b++){
   const u=.19+(a+.5)*.62/n,v=.21+(b+.5)*.48,w=.31/n,h=.105;
   const points=[[u-w,v],[u,v-h],[u+w,v],[u,v+h]];
   for(let k=0;k<4;k++)embroidery(side,points[k],points[(k+1)%4],.0085);
  }
  // Heraldic shield sewn onto the center of the quilt.
  const uv=[[.41,.32],[.59,.32],[.58,.49],[.50,.62],[.42,.49]],points=uv.map(([u,v])=>panel(side,u,v,.042));
  polygon(cloth,points,[0,1,2,0,2,4,2,3,4]);for(let i=0;i<5;i++)embroidery(side,uv[i],uv[(i+1)%5],.010);
  const diamond=[[.50,.39],[.54,.46],[.50,.53],[.46,.46]].map(([u,v])=>panel(side,u,v,.052));
  polygon(metal,diamond,[0,1,2,0,2,3]);
  for(let i=0;i<9;i++){const u=.06+i*.11;const p=panel(side,u,.98,.035),q=[p[0],p[1]-.035,p[2]];rr(metal,p,q,.011,5);}
 }
 // Sculpted dark saddle with golden pommel, cantle and two metal stirrups.
 sw('saddleLeather',[[0,1.53,-.42,.13,.045],[0,1.554,-.33,.237,.075],[0,1.57,-.09,.233,.057],[0,1.58,.16,.198,.063],[0,1.62,.28,.115,.069],[0,1.65,.32,.025,.030]],d.compact?10:15);
 sw(metal,[[0,1.59,-.40,.145,.042],[0,1.65,-.365,.172,.045],[0,1.68,-.33,.128,.021]],8);
 ob(metal,0,1.65,.30,.10,.056,.065);
 for(const side of [-1,1]){
  rr('saddleLeather',[side*.226,1.53,-.06],[side*.278,1.185,-.06],.018);const a=[side*.276,1.18,-.13],b=[side*.276,1.045,-.115],c=[side*.276,1.045,.033],q=[side*.276,1.174,.035];for(const [p,n] of [[a,b],[b,c],[c,q],[q,a]])rr(metal,p,n,.017);
  // Shoulder armour plate, bridle cheekpieces and gold filigree.
  sw(metal,[[side*.20,1.39,.49,.079,.09],[side*.218,1.56,.53,.075,.078],[side*.189,1.69,.61,.058,.058],[side*.146,1.84,.68,.038,.035]],8);
  for(let j=0;j<4;j++)ob('goldDeep',side*(.228-j*.023),1.46+j*.095,.52+j*.040,.025,.028,.022,true);
  const straps=[[side*.113,2.183,.688],[side*.155,2.104,.768],[side*.119,2.01,.953],[side*.101,1.952,1.067]];
  for(let j=0;j<straps.length-1;j++)rr(metal,straps[j],straps[j+1],.013);
  ob(metal,side*.150,2.130,.746,.021,.047,.048);ob('horseEye',side*.169,2.130,.749,.016,.031,.035);
  rr('bridle',[side*.144,1.99,1.005],[side*.175,1.74,.55],.014);rr('bridle',[side*.175,1.74,.55],[side*.165,1.61,.30],.014);
 }
 // Raised plate on the forehead and narrow ornamental breastcollar.
 sw(metal,[[0,2.204,.670,.049,.020],[0,2.177,.735,.075,.025],[0,2.123,.823,.062,.018],[0,2.061,.920,.042,.012]],8);
 ob('capRed',0,2.144,.829,.028,.027,.025);
 const neckBands=[1.47,1.57,1.66];
 for(let j=0;j<neckBands.length;j++){const Y=neckBands[j],Z=.642+j*.032;sw(metal,[[-.199,Y,Z-.09,.018,.019],[-.12,Y-.027,Z+.06,.019,.023],[0,Y-.037,Z+.085,.018,.024],[.12,Y-.027,Z+.06,.019,.023],[.199,Y,Z-.09,.018,.019]],7,2);}
 // Turned spiral pole shares the rotating deck and the selected horse.
 const poleX=x,poleZ=z;d.rod('goldDeep',[poleX,.40,poleZ],[poleX,3.79,poleZ],.028,true,8);
 const coils=d.compact?10:12;d.surface('gold',coils*(d.compact?4:5),3,(u,v)=>{
  const a=u*2*PI*coils,t=v*2*PI,r=.034+.006*Math.cos(t);return [poleX+r*Math.cos(a),.42+3.35*u+.006*Math.sin(t),poleZ+r*Math.sin(a)];
 },true);
}
