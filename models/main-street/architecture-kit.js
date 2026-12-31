// Authored Victorian exterior mouldings, deep sash reveals, cast-iron tracery
// and roof cresting. All parts are appended to the existing street batches.
// The source profiles model Paris Main Street's built detail rather than
// multiplying generic decorations. No mesh/material per ornament.
export function createVictorianArchitecturalKit({box,quad,polygon,rod,ball,rectPts,archPts,compact}){
 const counts={windowReveals:0,profiledCornices:0,verandahBays:0,roofCrests:0,castIronPanels:0};
 const cream='#f5e9cf',shadow='#78664e',iron='#43534f',brass='#b99a62',pane='#789ba7';
 const curve=(a,b,n,fn)=>{for(let i=0;i<n;i++)fn(a+(b-a)*i/n,a+(b-a)*(i+1)/n);};
 // A continuous cornice profile in cross-section. Shaded soffits, an ovolo,
 // and a crown bead are sculpted facets, not a painted line on the wall.
 const profile=compact?[[-.50,0],[-.50,.38],[-.24,.65],[.05,.96],[.20,.72],[.50,1],[.50,0]]:[[-.50,0],[-.50,.38],[-.35,.38],[-.28,.68],[-.12,.87],[.05,.97],[.20,.85],[.26,.71],[.38,1],[.50,1],[.50,0]];
 function moulding(f,b,u,y,d,w,h,depth){
  for(let i=0;i<profile.length-1;i++){
   const [a,p]=profile[i],[c,q]=profile[i+1],left=u-w/2,right=u+w/2,shade=i===1||i===2?shadow:i===8?cream:b.trim;
   // Outward and underside faces use opposite winding on the back return.
   quad(f,'stone',shade,[[left,y+h*a,d+depth*p],[left,y+h*c,d+depth*q],[right,y+h*c,d+depth*q],[right,y+h*a,d+depth*p]]);
  }
  counts.profiledCornices++;
 }
 function band(f,k,tint,u,y,w,h,d,thick,arched){
  const shape=(W,H)=>{const p=arched?archPts(u,y,W,H):rectPts(u,y,W,H);return compact&&arched?p.filter((_,i)=>i<3||i%2===0||i===p.length-1):p;};
  const o=shape(w,h),inner=shape(w-thick*2,h-thick*2);
  for(let i=0;i<o.length;i++){const j=(i+1)%o.length;polygon(f,k,tint,[o[i],o[j],inner[j],inner[i]],d);}
 }
 function windowReveal(f,b,u,y,w,h,d,arched=false,sash=true){
  // The solid building wall remains behind the sash; the glazing is inset
  // behind projecting stone jambs. Three progressively deeper reveal bands
  // create a readable recess from street level, including diagonal views.
  const pts=arched?archPts:rectPts;
  polygon(f,'plain',shadow,pts(u,y,w+.20,h+.24),d-.006);
  polygon(f,'plain',b.trim,pts(u,y,w+.14,h+.18),d+.016);
  polygon(f,'plain','#625c53',pts(u,y,w-.06,h-.07),d+.026);
  polygon(f,'glass',pane,pts(u,y,w-.20,h-.21),d+.032);
  band(f,'plain',b.trim,u,y,w+.15,h+.18,d+.072,.065,arched);
  if(!compact)band(f,'plain',cream,u,y,w+.055,h+.08,d+.096,.025,arched);
  if(arched){
   const r=w*.50,base=y+h/2-Math.min(w*.5,h*.43),ry=Math.min(w*.5,h*.43),N=compact?8:12;
   // Radially cut voussoirs with a central raised keystone and the distinct
   // fanlight found on the Emporium and Walt's sash windows.
   if(!compact)curve(.07,Math.PI-.07,N,(a,c)=>{
    const p=[u+r*Math.cos(a),base+ry*Math.sin(a),d+.066],q=[u+r*Math.cos(c),base+ry*Math.sin(c),d+.066];
    rod(f,'stone',b.trim,p,q,.036,5);
   });
   box(f,'stone',cream,u,y+h/2+.065,d+.09,.11,.15,.085);
   if(!compact&&sash&&w>.70){for(const a of [Math.PI/4,Math.PI/2,3*Math.PI/4])rod(f,'plain',b.trim,[u,base,d+.063],[u+r*.80*Math.cos(a),base+ry*.86*Math.sin(a),d+.063],.018,4);}
  }else{
   moulding(f,b,u,y+h/2+.075,d+.025,w+.21,.115,.085);
  }
  if(sash){
   box(f,'plain',b.trim,u,y-.09,d+.062,.045,h-.25,.045);
   box(f,'plain',b.trim,u,y-.10,d+.061,w-.17,.045,.045);
   if(h>1.40)box(f,'plain',shadow,u,y-.16,d+.056,w-.19,.015,.025);
  }
  moulding(f,b,u,y-h/2-.065,d+.020,w+.25,.13,.125);
  counts.windowReveals++;
 }
 function cornice(f,b,w,top){
  // Maison-scale fascia with a continuous deep shadow and dentils.
  moulding(f,b,0,top-.285,.105,w-.03,.24,.25);
  const n=Math.max(2,Math.round(w/(compact?.71:.54))),span=(w-.18)/n;
  for(let i=0;i<n;i++){
   const u=(i+.5-n/2)*span;
   if(!compact)box(f,'plain',shadow,u,top-.47,.15,.105,.10,.065);
   box(f,'stone',b.trim,u,top-.43,.20,.095,.13,.135);
  }
 }
 function pilasterCapital(f,b,u,y,d,w){
  moulding(f,b,u,y,d,w+.12,.12,.095);
 }
 // Laminated scalloped arches and diagonal lattice across verandah spans.
 // Cast geometry open below the beam: doorway visibility stays unchanged.
 function verandahBay(f,b,a,c,beam,d=.86,secondary=false){
  const w=c-a;if(w<.38)return;
  const u=(a+c)/2,h=secondary?.29:.39,edge=beam-.17,rad=w*.5;
  // Quarter arches meet at the central hanging boss; contrasting inner and
  // outer moulding profiles form a thin lace band with negative space.
  const pts=[];
  const steps=compact?5:10;for(let j=0;j<=steps;j++){let t=j/steps,x=a+w*t,Y=edge-h*(1-Math.sin(Math.PI*t)**.6);pts.push([x,Y,d]);}
  for(let j=0;j<pts.length-1;j++){
   rod(f,'plain',b.trim,pts[j],pts[j+1],.028,5);
   if(!compact)rod(f,'plain',cream,[pts[j][0],pts[j][1]-.043,d+.016],[pts[j+1][0],pts[j+1][1]-.043,d+.016],.017,4);
  }
  const inset=Math.min(.12,w*.15),gridY=edge+.055;
  rod(f,'plain',b.trim,[a+inset,gridY,d],[c-inset,gridY,d],.018,4);
  for(const q of [-1,1]){
   const x=u+q*w*.23;
   rod(f,'plain',b.trim,[u,edge-.015,d],[x,edge-.18,d],.018,4);
   rod(f,'plain',b.trim,[x,edge-.18,d],[x+q*w*.13,gridY,d],.018,4);
   if(!compact)ball(f,'plain',cream,x,edge-.18,d+.012,.032,.027,.018);
  }
  if(!compact)ball(f,'metal',brass,u,edge-.015,d+.026,.038,.055,.023);
  counts.verandahBays++;
 }
 function ironBalconyPanel(f,b,a,c,y,d){
  const w=c-a;if(w<.33)return;
  const u=(a+c)/2,h=.23,r=Math.min(w*.34,.13);
  // Diamond fretwork between each pair of slim iron bars; the dark metal
  // is a distinctive contrast to the ivory mouldings on Walt's roofline.
  const p=[[u-r,y+.32,d],[u,y+.32+h*.62,d],[u+r,y+.32,d],[u,y+.32-h*.62,d]];
  for(let j=0;j<4;j++)rod(f,'metal',iron,p[j],p[(j+1)%4],.011,4);
  if(!compact)ball(f,'metal',brass,u,y+.32,d,.018,.018,.018);
  counts.castIronPanels++;
 }
 function roofCrest(f,a,c,y,d){
  const w=c-a;if(w<.42)return;const u=(a+c)/2,r=w*.38;
  rod(f,'metal',iron,[a,y+.09,d],[c,y+.09,d],.018,5);
  const p=[[a+.03,y+.20,d],[u,y+.39,d],[c-.03,y+.20,d],[u,y+.10,d]];
  for(let j=0;j<4;j++)rod(f,'metal',iron,p[j],p[(j+1)%4],.014,4);
  rod(f,'metal',iron,[u,y+.10,d],[u,y+.42,d],.018,4);
  if(!compact&&counts.roofCrests%2===0)ball(f,'metal',brass,u,y+.43,d,.024,.041,.024);
  counts.roofCrests++;
 }
 return {counts,windowReveal,cornice,pilasterCapital,verandahBay,ironBalconyPanel,roofCrest,moulding};
}
