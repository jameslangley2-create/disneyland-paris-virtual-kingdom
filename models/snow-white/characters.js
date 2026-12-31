// Original individually sculpted theatrical actors; continuous profile loops,
// sculpted face surfaces, joint-local arm/hands, shaped costumes and props.
// No third-party model assets.
const PI=Math.PI,TAU=2*PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,G=(x,y,w,h)=>Math.exp(-((x/w)**2+(y/h)**2));
const DW=[
 ['doc','#b36a36','#ac753d','#7b583b','#f2e6ce','#e7b98e','#654a37',1.05,1.04,1,true],
 ['grumpy','#9e3b35','#969252','#775341','#e5dbce','#e3ad87','#755238',1,1.15,-.25],
 ['happy','#aa803e','#6288a3','#756543','#f2e5ce','#ecc099','#60442d',1.1,1.06,1.2],
 ['sleepy','#568582','#668653','#746146','#e5dfce','#e9b88c','#526048',1.01,.98,.4],
 ['bashful','#ac8e58','#94616c','#7c583e','#eae0cb','#f0c096','#76513c',.97,.91,.7],
 ['sneezy','#748f54','#996c45','#665443','#e9e0c8','#e4ad83','#5e4a37',.99,1.14,.45],
 ['dopey','#899c54','#7761a3','#696846',null,'#f3c6a0','#6586a7',1.06,.69,1.25]
];
function dwarfSpec(role){const k=role.replace(/^dwarf-?/,"").toLowerCase(),i=DW.findIndex(v=>v[0]===k),n=Number.parseInt(k,10);return DW[i>=0?i:Number.isFinite(n)?((n%7+7)%7):0];}
function spline(a,t){let k=0;while(k<a.length-2&&t>a[k+1][0])k++;let p=a[Math.max(0,k-1)],x=a[k],y=a[k+1],q=a[Math.min(a.length-1,k+2)],dt=y[0]-x[0]||1,u=clamp((t-x[0])/dt,0,1),f=u*u,b=f*u;return x.slice(1).map((_,j)=>{j++;return (2*b-3*f+1)*x[j]+(b-2*f+u)*(y[j]-p[j])*dt/(y[0]-p[0]||dt)+(-2*b+3*f)*y[j]+(b-f)*(q[j]-x[j])*dt/(q[0]-x[0]||dt);});}
export function createRideCharacterFactory(scene,{mat,textures,compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches}){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,S=scene,mm=new Map(),sphere=new Map(),cube=B.VertexData.CreateBox({size:1}),zero=Q.Identity(),tmp=new V(),tm2=new V(),rot=new B.Matrix(),detail=(n,min=6)=>Math.max(min,Math.round(n*(compact?.56:.78)));
 function M(k,c,e=.16,s=.09){if(mm.has(k))return mm.get(k);const m=mat('sculpt-'+k,c,e,s);m.backFaceCulling=false;m.twoSidedLighting=true;m.specularPower=s>.20?64:38;mm.set(k,m);return m;}
 function texture(kind,hex){
  const N=kind==='complexion'?(compact?128:192):(compact?64:96),px=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const u=x/N-.5,v=y/N-.5,a=Math.sin(x*12.98+y*78.233)*43758.54,noise=(a-Math.floor(a)-.5)*4;
   let r,g,b;if(kind==='complexion'){
    const cheek=G(Math.abs(u)-.205,v+.065,.098,.086),nose=G(u,v+.01,.075,.075),lid=G(Math.abs(u)-.14,v-.12,.088,.05),jaw=G(u,v+.30,.24,.10),base=251-9*lid-4*jaw+noise*.62;const flush=(hex==='hag'?.40:hex==='queen'?.27:hex==='snow'?1.0:.79)*cheek+nose*(hex==='dwarf'?.65:.10);
    r=base+flush*4;g=base-(hex==='snow'?43:34)*flush;b=base-(hex==='snow'?24:19)*flush;
   }else{const tone=kind==='hair'?233+7*Math.sin(x*.74+Math.sin(y*.11)*2.7)+5*Math.sin(x*1.91-y*.06)+noise:243+3*Math.sin(x*PI/2)*Math.sin(y*PI/3)+noise;r=g=b=tone;}
   px.set([clamp(r,0,255),clamp(g,0,255),clamp(b,0,255),255],(y*N+x)*4);
  }
  const t=B.RawTexture.CreateRGBATexture(px,N,N,S,!compact,false,compact?B.Texture.BILINEAR_SAMPLINGMODE:B.Texture.TRILINEAR_SAMPLINGMODE);t.name='snow-sculpt-'+kind;t.uScale=kind==='fabric'?4:1;t.vScale=kind==='fabric'?4:1;textures.push(t);return t;
 }
 const texF=texture('fabric'),texH=texture('hair'),faceTex={snow:texture('complexion','snow'),queen:texture('complexion','queen'),hag:texture('complexion','hag'),dwarf:texture('complexion','dwarf')};
 const C=(k,c,e=.17,s=.075)=>{const m=M(k,c,e,s);m.diffuseTexture=texF;return m;},H=(k,c)=>{const m=M(k,c,.12,.15);m.diffuseTexture=texH;return m;};
 const black=C('velvet','#242031',.10),ivory=M('ivory','#f4ebd6',.19,.13),white=M('eye','#f4ebdf',.15,.10),pupil=M('pupil','#181521',.12,.21),gold=M('gold','#d8ad55',.20,.38),brown=M('wood','#8b5333',.17,.13),leather=M('leather','#67402d',.11,.11),sole=M('sole','#2f2730',.10,.06),
  blue=C('snow-blue','#254876',.17,.08),sleeve=C('snow-sleeve','#3f72ba',.21,.09),red=C('snow-red','#b52b3b',.20,.08),redLit=M('red-glaze','#d43c47',.20,.17),yellow=C('snow-yellow','#efcc65',.22,.075),hem=C('snow-hem','#f0d991',.21,.06),purple=C('queen-purple','#594076',.15,.06),lining=C('red-cape','#733244',.14,.06),darkCape=C('dark-cape','#1e1c2b',.10,.05),steel=M('steel','#b0b0a9',.14,.30),apple=M('apple','#cc3945',.25,.32),leaf=M('leaf','#548b47',.22,.07);
 function build(parent,role,{x=0,y=0,z=0,scale=1,yaw=0,pose='default'}={}){
  const dwarf=role.startsWith('dwarf'),snow=role==='snow',queen=role==='queen',hag=role==='hag',ds=dwarf?dwarfSpec(role):null,key=dwarf?ds[0]:role;const root=new B.TransformNode('snow-sculpt-'+key,S);root.parent=parent;root.position.set(x,y,z);root.rotation.y=yaw;root.scaling.setAll(scale);
  const buckets=new Map(),quality=compact?(scale<.64?.43:.53):(scale<.64?.59:.78),detail=(n,min=6)=>Math.max(min,Math.round(n*quality));
  const node=(name,p,x=0,y=0,z=0)=>{let n=new B.TransformNode('theatrical-'+name,S);n.parent=p;n.position.set(x,y,z);return n;};
  function bucket(p,m){const k=p.uniqueId+':'+m.uniqueId;if(!buckets.has(k))buckets.set(k,{parent:p,mat:m,p:[],i:[],n:[],u:[],c:[]});return buckets.get(k);}
  function append(p,m,d,o=[0,0,0],sc=[1,1,1],q=zero){const b=bucket(p,m),base=b.p.length/3;B.Matrix.FromQuaternionToRef(q,rot);
   for(let j=0;j<d.positions.length;j+=3){
    tmp.set(d.positions[j]*sc[0],d.positions[j+1]*sc[1],d.positions[j+2]*sc[2]);V.TransformCoordinatesToRef(tmp,rot,tm2);b.p.push(tm2.x+o[0],tm2.y+o[1],tm2.z+o[2]);
    tmp.set(d.normals[j]/sc[0],d.normals[j+1]/sc[1],d.normals[j+2]/sc[2]);V.TransformNormalToRef(tmp,rot,tm2);tm2.normalize();b.n.push(tm2.x,tm2.y,tm2.z);b.u.push(d.uvs?.[j/3*2]??0,d.uvs?.[j/3*2+1]??0);const k=j/3*4;b.c.push(d.colors?.[k]??1,d.colors?.[k+1]??1,d.colors?.[k+2]??1,1);
   }for(const i of d.indices)b.i.push(base+i);
  }
  function ball(p,m,x,y,z,a,b=a,c=a,rz=0,n=14){n=detail(n,5);if(!sphere.has(n))sphere.set(n,B.VertexData.CreateSphere({diameter:1,segments:n}));append(p,m,sphere.get(n),[x,y,z],[2*a,2*b,2*c],rz?Q.RotationAxis(B.Axis.Z,rz):zero);}
  function box(p,m,x,y,z,w,h,d,rz=0){append(p,m,cube,[x,y,z],[w,h,d],rz?Q.RotationAxis(B.Axis.Z,rz):zero);}
  function raw(p,m,pos,ix,uv,col){const n=[];B.VertexData.ComputeNormals(pos,ix,n);append(p,m,{positions:pos,indices:ix,normals:n,uvs:uv,colors:col});}
  function patch(p,m,rows,cols,fn,{wrap=false,flip=true,uvfn=null,color=null}={}){
   rows=detail(rows,4);cols=detail(cols,7);const P=[],I=[],U=[],C=[],W=wrap?cols:cols+1;
   for(let j=0;j<=rows;j++)for(let i=0;i<W;i++){let u=j/rows,v=i/cols,a=fn(u,v);P.push(...a);U.push(...(uvfn?uvfn(a,u,v):[v,u]));let c=color?color(a,u,v):1;C.push(c,c,c,1);}
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*W+i,b=j*W+(wrap?(i+1)%cols:i+1),c=a+W,d=b+W;I.push(...(flip?[a,c,b,b,c,d]:[a,b,c,b,d,c]));}raw(p,m,P,I,U,C);
  }
  function loft(p,m,prof,rows=24,cols=30,fold=0,n=8){let lo=prof[0][0],hi=prof.at(-1)[0];patch(p,m,rows,cols,(u,v)=>{let y=mix(lo,hi,u),[a,b,c=0,d=0]=spline(prof,y),q=v*TAU,f=1+fold*Math.sin(PI*u)*Math.cos(q*n+u*.55);return[c+Math.max(.001,a)*Math.sin(q)*f,y,d+Math.max(.001,b)*Math.cos(q)*f];},{wrap:true,color:fold?(P,u,v)=>.94+.06*Math.cos(v*TAU*n+u*.55):null});}
  function sweep(p,m,knots,{rows=22,sides=13,flat=1,groove=0}={}){
   let prof=knots.map((k,i)=>[i/(knots.length-1),...k]);rows=detail(rows,7);sides=detail(sides,6);const P=[],I=[],U=[],C=[];let norm=new V(0,0,1);
   for(let j=0;j<=rows;j++){const t=j/rows,[x,y,z,r]=spline(prof,t),a=spline(prof,Math.max(0,t-.007)),b=spline(prof,Math.min(1,t+.007)),dir=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();if(Math.abs(V.Dot(norm,dir))>.96)norm=new V(1,0,0);const lat=V.Cross(dir,norm).normalize();norm=V.Cross(lat,dir).normalize();
    for(let i=0;i<sides;i++){const angle=i*TAU/sides,k=Math.max(.001,r)*(1+groove*Math.cos(angle*5+t*3)),d=norm.scale(k*flat*Math.cos(angle)).add(lat.scale(k*Math.sin(angle)));P.push(x+d.x,y+d.y,z+d.z);U.push(i/sides,t);const c=.96+.04*Math.cos(angle*5+t*4);C.push(c,c,c,1);if(j){let a=(j-1)*sides+i,b=(j-1)*sides+(i+1)%sides;I.push(a,a+sides,b,b,a+sides,b+sides);}}
   }raw(p,m,P,I,U,C);
  }
  const line=(p,m,pts,r=.01)=>sweep(p,m,pts.map(a=>[...a,r]),{rows:Math.max(12,pts.length*2),sides:8});
  const ring=(p,m,x,y,z,rx,ry,r=.014)=>line(p,m,Array.from({length:31},(_,i)=>[x+rx*Math.cos(i*TAU/30),y+ry*Math.sin(i*TAU/30),z]),r);
  const skinHex=dwarf?ds[5]:snow?'#f4cbb3':queen?'#e6c2b5':'#c7b095',skin=M(key+'-skin',skinHex,.18,snow?.055:.09),face=M(key+'-face',skinHex,.19,snow?.035:.055),lip=M(key+'-lip',snow?'#ae3443':queen?'#812a40':hag?'#945f58':'#b97458',.17,.075),mouth=M(key+'-mouth','#642735',.12,.07),brow=M(key+'-brow',dwarf?'#8a664e':hag?'#635e61':'#342635',.13,.08),iris=M(key+'-iris',dwarf?ds[6]:queen?'#557952':hag?'#688253':'#6b4538',.18,.22);
  face.diffuseTexture=faceTex[dwarf?'dwarf':role];
  let cloth,cuff;
  if(dwarf){
   cloth=C(key+'-tunic',ds[1]);cuff=C(key+'-cuff',ds[1],.20,.11);const trousers=C(key+'-pants',ds[3]);
   for(let s of [-1,1]){
    loft(root,trousers,[[.07,.075,.105,s*.16,0],[.19,.14,.15,s*.17,.02],[.39,.165,.18,s*.14,0],[.53,.18,.19,s*.13,0]],16,22,.035,6);
    loft(root,leather,[[.015,.115,.20,s*.18,.075],[.062,.167,.25,s*.18,.09],[.13,.165,.24,s*.18,.08],[.22,.115,.13,s*.18,-.04],[.26,.095,.10,s*.18,-.045]],16,23);
    loft(root,sole,[[.01,.12,.22,s*.18,.08],[.043,.174,.254,s*.18,.09],[.073,.162,.23,s*.18,.08]],7,22);
    line(root,gold,[[s*.18-.064,.168,.15],[s*.18,.177,.18],[s*.18+.064,.168,.15]],.013);
   }
   loft(root,cloth,[[.31,.28,.23,0,0],[.38,.35,.24,0,.02],[.54,.38,.27,0,.02],[.69,.37,.28,0,.02],[.87,.34,.25,0,0],[1.02,.28,.20,0,0],[1.12,.175,.13,0,0]],30,34,.04,6);
   loft(root,leather,[[.60,.37,.26,0,.02],[.64,.386,.282,0,.02],[.70,.37,.272,0,.02]],10,29);box(root,gold,0,.65,.310,.16,.121,.048);box(root,leather,0,.65,.337,.088,.061,.024);
   for(let j=0;j<3;j++)ball(root,gold,0,.78+j*.082,.265-j*.023,.025,.026,.015,0,8);
  }else if(snow){
   cloth=blue;cuff=ivory;
   loft(root,yellow,[[.045,.51,.44,0,0],[.074,.56,.47,0,0],[.23,.58,.47,0,0],[.48,.50,.42,0,0],[.75,.41,.35,0,0],[.99,.29,.24,0,0],[1.19,.198,.177,0,0],[1.29,.201,.182,0,0]],46,49,.084,10);
   loft(root,hem,[[.041,.52,.45,0,0],[.066,.568,.475,0,0],[.085,.565,.475,0,0]],7,36,.080,10);
   // Continuous upper torso split at the sculpted scoop neckline, retaining
   // the real 2026 Paris figure's blue bodice and visible neck/chest.
   const torso=[[1.18,.186,.173,0,0],[1.27,.182,.167,0,0],[1.37,.214,.187,0,.003],[1.50,.253,.214,0,.016],[1.60,.267,.189,0,.007],[1.71,.196,.153,0,0],[1.78,.113,.112,0,0],[1.90,.103,.106,0,.006],[1.99,.108,.111,0,.004]];
   const neck=a=>1.755-.227*Math.max(0,Math.cos(a))**3.6-.037*Math.max(0,-Math.cos(a))**2;
   const shape=(a,y,delta=0)=>{const [rx,rz,,cz]=spline(torso,y);return[(rx+delta)*Math.sin(a),y,cz+(rz+delta)*Math.cos(a)];};
   patch(root,blue,31,36,(u,v)=>{const a=v*TAU,y=mix(1.18,neck(a),u);return shape(a,y);},{wrap:true,color:(p,u,v)=>.90+.10*Math.cos(v*TAU*4+u*.35)});
   patch(root,skin,19,36,(u,v)=>{const a=v*TAU,y=mix(neck(a),1.99,u);return shape(a,y);},{wrap:true});
   line(root,blue,Array.from({length:37},(_,i)=>{const a=i/36*TAU;return shape(a,neck(a),.004);}),.007);
   for(let side of [-1,1])line(root,C('snow-bodice-seam','#476c98',.16,.06),[[side*.12,1.52,.20],[side*.095,1.37,.185],[side*.075,1.31,.157]],.006);
   patch(root,ivory,15,25,(u,v)=>{const a=PI*.55+v*PI*.90,r=.110+u*.166;return[r*Math.sin(a),1.75+u*(.15+.076*Math.sin(PI*v)),r*Math.cos(a)-.025];});
  }else{
   cloth=hag?black:purple;cuff=hag?black:ivory;const hun=hag?.09:0;
   loft(root,cloth,[[.042,.35,.34,0,.04],[.094,.43,.37,0,.04],[.29,.44,.38,0,.03],[.63,.37,.33,0,.02],[.93,.28,.247,0,.03],[1.22,.19,.18,0,.04],[1.37,.21,.20,0,.03+hun],[1.58,.265,.20,0,.05+hun],[1.69,.24,.173,0,.06+hun],[1.78,.105,.11,0,.07+hun]],42,36,hag?.085:.12,hag?11:8);
   for(const [m,dr] of [[hag?black:lining,0],[darkCape,.025]])patch(root,m,34,42,(u,v)=>{const a=PI*.25+v*PI*1.50,r=mix(hag?.52:.61,.27,u)+.035*Math.cos(a*7+u)+dr;return[r*Math.sin(a),mix(.047,1.73,u),.06+hun*u+r*Math.cos(a)];},{flip:m===darkCape,color:(p,u,v)=>.87+.11*Math.cos(v*PI*9)});
   if(queen){
    patch(root,ivory,20,36,(u,v)=>{const a=PI*(.36+v*1.28),r=mix(.116,.344,u),top=.30+.10*Math.sin(PI*v);return[r*Math.sin(a),1.69+u*top,.008+r*Math.cos(a)-u*.065];},{flip:true,color:(p,u,v)=>.89+.11*u});
    ball(root,gold,0,1.61,.235,.078,.094,.026);ball(root,redLit,0,1.61,.266,.042,.060,.016);
    loft(root,skin,[[1.72,.092,.091,0,.017],[1.94,.102,.103,0,.014]],14,20);
   }else loft(root,skin,[[1.60,.10,.090,0,.16],[1.84,.09,.108,0,.18]],14,20);
  }

  const headY=dwarf?1.40:hag?1.94:snow?2.095:2.035,head=node('head',root,0,headY,hag?.16:0),size=dwarf?ds[7]:1;head.scaling.setAll(snow?.80:queen?.89:dwarf?.97:1);
  const prof=dwarf?
   [[-.36,.004,.013,0,.018],[-.32,.13,.14,0,.016],[-.23,.26,.235,0,.017],[-.12,.315,.29,0,.005],[.015,.345,.315,0,-.005],[.135,.33,.30,0,-.012],[.25,.28,.27,0,-.025],[.34,.15,.15,0,-.035],[.37,.005,.01,0,-.04]]:
   snow?[[-.365,.005,.01,0,.020],[-.33,.094,.126,0,.034],[-.26,.170,.192,0,.023],[-.165,.238,.236,0,.015],[-.06,.275,.26,0,.006],[.06,.288,.266,0,0],[.166,.271,.256,0,-.01],[.26,.232,.228,0,-.021],[.345,.16,.167,0,-.028],[.39,.005,.009,0,-.028]]:
   queen?[[-.39,.006,.012,0,.032],[-.34,.11,.13,0,.045],[-.26,.18,.19,0,.018],[-.15,.237,.24,0,.01],[-.02,.255,.254,0,-.003],[.10,.253,.252,0,-.015],[.22,.231,.237,0,-.02],[.33,.16,.166,0,-.035],[.38,.005,.01,0,-.035]]:
   [[-.39,.005,.012,0,.11],[-.34,.103,.15,0,.115],[-.26,.18,.20,0,.052],[-.14,.235,.24,0,.017],[.00,.27,.265,0,0],[.10,.279,.269,0,-.011],[.22,.247,.242,0,-.03],[.32,.15,.158,0,-.04],[.36,.005,.01,0,-.045]];
  const lo=prof[0][0],hi=prof.at(-1)[0],ns=dwarf?ds[8]:1;
  function sculpt(x,y,z,on){
   const a=Math.abs(x),nose=dwarf?.061*ns*G(x,y+.012,.113,.103)+.026*ns*G(x,y-.080,.075,.12)+.021*G(a-.074,y+.042,.052,.055):snow?.054*G(x,y+.016,.055,.073)+.030*G(x,y-.073,.050,.095):queen?.079*G(x,y+.006,.057,.115)+.045*G(x,y-.10,.045,.14):.152*G(x,y+.025,.062,.108)+.117*G(x,y+.109,.070,.052)+.078*G(x,y-.067,.043,.115);
   return z+on*(nose+(dwarf?(key==='happy'?.090:key==='dopey'?.055:.067):snow?.062:.033)*G(a-(dwarf?.206:.176),y+.076,.095,.10)-(dwarf?.007:.030)*G(a-(dwarf?.153:.135),y-.102,.10,.061)+(hag?.075:snow?.012:queen?.032:.018)*G(x,y+.27,.125,.08)+(dwarf?.03:.018)*G(x,y+.15,.14,.066));
  }
  function fz(x,y){let [rx,rz,,cz]=spline(prof,clamp(y,lo,hi)),p=clamp(x/Math.max(.009,rx*size),-.999,.999),f=Math.sqrt(1-p*p);return sculpt(x/size,y,cz+rz*f,f*f);}
  patch(head,face,56,72,(u,v)=>{let y=mix(lo,hi,u),[rx,rz,,cz]=spline(prof,y),a=v*TAU,x=rx*size*Math.sin(a);return[x,y,sculpt(x/size,y,cz+rz*Math.cos(a),Math.max(0,Math.cos(a))**2)];},{wrap:true,uvfn:p=>[clamp(.5+p[0]/(.90*size),0,1),p[2]>.05?clamp(.5+p[1]/.90,0,1):.96]});
  for(let s of (queen?[]:[-1,1])){
   const dopey=key==='dopey',ex=s*(dwarf?.308*size:snow?.268:queen?.239:.26),ey=-.065,a=dopey?.119:dwarf?.080:.063,b=dopey?.158:.108;
   ball(head,skin,ex,ey,-.014,a,b,.078,s*.11,12);ball(head,lip,ex+s*.013,ey-.002,.045,a*.49,b*.62,.023,0,9);ball(head,skin,ex-s*.007,ey-.04,.058,a*.35,b*.27,.019,0,8);
  }
  if(dwarf){
   const bulb=M(key+'-nose',key==='dopey'?'#ebad92':key==='grumpy'?'#d99782':'#e4a98c',.18,.15);
   const zz=fz(0,-.008)-.023,rr=.103*ns;
   ball(head,bulb,0,-.016,zz,rr,.085*ns,.082*ns,0,18);

  }
  const eyeX=dwarf?.147*size:snow?.129:queen?.131:.143,eyeY=dwarf?.100:snow?.084:queen?.091:.086,half=dwarf?.098:snow?.085:queen?.081:.094,opening=dwarf?(key==='sleepy'?.047:key==='grumpy'?.062:key==='dopey'?.105:.086):snow?.083:queen?.056:.064;
  const eyelids=[];
  for(const s of [-1,1]){
   const X=s*eyeX,fn=(t,u,add=0)=>{const x=X+t*half,fade=Math.max(0,1-t*t),center=eyeY+(queen?.014:snow?.005:key==='grumpy'?-s*.012:0)*t,y=center+(u-.45)*opening*fade**.64,ballBulge=(dwarf?.023:snow?.015:queen?.012:.014)*Math.sin(PI*u)**.76*fade**.73;return[x,y,fz(x,y)+.003+ballBulge+add];};
   patch(head,white,15,34,(u,v)=>fn(v*2-1,u));
   function disk(m,r,h,off){patch(head,m,11,32,(u,v)=>{const a=v*TAU,t=r*u*Math.cos(a)/half+.015*s;return fn(t,clamp(.51+h*u*Math.sin(a),.01,.99),off);},{wrap:true,flip:false,color:m===iris?(p,u,v)=>.91+.08*Math.sin(v*TAU*13+u*7)-.26*Math.max(0,(u-.68)/.32):null});}
   disk(iris,key==='dopey'?.046:snow?.044:dwarf?.040:queen?.037:.035,key==='sleepy'?.40:.46,.005);disk(pupil,key==='dopey'?.023:snow?.021:.018,.214,.008);
   const g=fn(-.13,.67,.013);ball(head,white,g[0],g[1],g[2],.0076,.0083,.0042,0,10);
   if(snow||queen||key==='dopey'){const h=fn(.17,.38,.010);ball(head,white,h[0],h[1],h[2],.0036,.0034,.002,0,7);}
   // Actual curved eyelid shell, not a flat rectangular eye mask. The lid
   // attaches to the head and scales down from the upper lash in a short
   // natural blink; it is disabled at every other frame.
   const top=fn(0,1)[1],blink=node('blink-'+s,head,0,top,0);
   patch(blink,face,9,28,(u,v)=>{const q=fn(v*2-1,u,.017);return[q[0],q[1]-top,q[2]];},{uvfn:p=>[clamp(.5+p[0]/(.90*size),0,1),clamp(.5+(p[1]+top)/.90,0,1)]});
   blink.setEnabled(false);eyelids.push(blink);
   for(const side of [0,1]){
    patch(head,face,13,36,(u,v)=>{const t=2*v-1,inner=fn(t,side),f=Math.max(0,1-t*t),outerY=inner[1]+(dwarf?(side===1?.024:-.016):(side===1?.014:-.008))*f**.55*u,xx=inner[0]+t*.008*u,outerZ=fz(xx,outerY)+.001;return[xx,outerY,mix(inner[2]+.001,outerZ,u)+(dwarf?.004:.0016)*Math.sin(PI*u)*f];},{flip:side===1,uvfn:p=>[clamp(.5+p[0]/(.90*size),0,1),clamp(.5+p[1]/.90,0,1)],color:(p,u,v)=>.98+.02*u});
    if(side===1&&(snow||queen))line(head,brow,Array.from({length:25},(_,i)=>fn(i/12-1,1,.003)),snow?.0028:.004);
   }
   if(snow||queen)for(let k=0;k<1;k++){let p=fn(s*(.91-k*.14),1,.004);sweep(head,brow,[[p[0],p[1],p[2],.005],[p[0]+s*(.013+k*.004),p[1]+.011+k*.004,p[2]+.011,.0035],[p[0]+s*(.022+k*.004),p[1]+.017+k*.004,p[2]+.005,.001]],{rows:10,sides:7});}
   const tilt=queen?.032:key==='grumpy'?.045:0;
   sweep(head,brow,Array.from({length:17},(_,i)=>{const t=i/8-1,x=X+t*half,y=eyeY+.077+.027*Math.sin(i*PI/16)+s*t*tilt;return[x,y,fz(x,y)+.012,.002+(dwarf?.018:snow?.008:queen?.013:.013)*Math.sin(i*PI/16)**.65];}),{rows:24,sides:11,flat:.43});
   if(hag)for(let j=0;j<3;j++)line(head,lip,[[X+s*.081,eyeY+.017-j*.024,fz(X+s*.081,eyeY+.017-j*.024)+.004],[X+s*.112,eyeY+.006-j*.026,fz(X+s*.112,eyeY+.006-j*.026)+.004]],.0045);
   if(hag){const nx=s*.038,ny=-.111;ball(head,mouth,nx,ny,fz(nx,ny)+.002,.008,.004,.002,s*.18,8);}
  }
  if(hag){ball(head,M('hag-wart','#a78d78',.17,.07),.055,-.020,fz(.055,-.020)+.008,.015,.014,.012,0,12);}
  const mid=dwarf?-.145:hag?-.192:snow?-.153:-.171,mw=dwarf?.141:hag?.132:snow?.097:.086,sm=dwarf?ds[9]:hag?1.18:snow?1.15:-.39,openingM=dwarf?.051*(sm>.25?1:.3):hag?.050:snow?.025:.011;
  function mf(t,u,add=0){const x=t*mw,y=mid+sm*.029*t*t+(snow?.004*Math.cos(t*PI*2):0)+(hag?.012*t:0)+(u-.5)*openingM*Math.max(0,1-t*t)**.66;return[x,y,fz(x,y)+.008+add];}
  patch(head,mouth,10,34,(u,v)=>mf(v*2-1,u));
  for(const side of [0,1])patch(head,lip,13,37,(u,v)=>{const t=v*2-1,f=Math.max(0,1-t*t),inP=mf(t,side),y=inP[1]+(side===1?1:-1)*u*(snow?(.011+.007*Math.exp(-(((Math.abs(t)-.27)/.23)**2))):queen?.014:.016)*f**.66,x=inP[0],z=mix(inP[2],fz(x,y)+.002,u)+.007*Math.sin(PI*u)*f;return[x,y,z];},{flip:side===1,color:(p,u,v)=>.89+.10*Math.sin(PI*u)});
  if(sm>.2&&!queen){patch(head,ivory,7,24,(u,v)=>mf(v*1.48-.74,mix(.59,.91,u),.006));if(hag){const p=mf(.48,.28,.012);ball(head,ivory,...p,.016,.022,.009,0,8);}else patch(head,lip,6,17,(u,v)=>mf(v*1.10-.55,.08+u*.18,.006));}
  if(snow){
   const hair=H('snow-bob','#211f28'),strand=H('snow-bob-lustre','#322b36');
   patch(head,hair,50,70,(u,v)=>{
    const a=v*TAU,f=Math.max(0,Math.cos(a)),b=Math.max(0,-Math.cos(a)),edge=.090+.155*f**.70-.285*b+.080*Math.sin(a)*f,y=mix(edge,.408,u),[rx,rz,,cz]=spline(prof,clamp(y,lo,hi)),r=.025+.032*Math.sin(PI*u)+.009*Math.cos(a*8+u*4)*Math.sin(PI*u);return[(rx+r)*Math.sin(a),y,cz+(rz+r)*Math.cos(a)-.016];
   },{wrap:true,color:(p,u,v)=>.91+.085*Math.sin(v*TAU*8+u*4)**2});
   for(const s of [-1,1]){
    sweep(head,hair,[[s*.09,.365,.15,.047],[s*.185,.295,.154,.060],[s*.254,.173,.106,.070],[s*.286,.032,.026,.073],[s*.254,-.13,.064,.075],[s*.190,-.215,.112,.038]],{rows:40,sides:22,flat:.81,groove:.017});
    sweep(head,hair,[[s*.216,.210,-.12,.111],[s*.265,.040,-.144,.105],[s*.249,-.145,-.10,.105],[s*.173,-.235,-.052,.048]],{rows:36,sides:22,flat:.94,groove:.018});
    sweep(head,strand,[[s*.115,.358,.176,.019],[s*.181,.308,.193,.022],[s*.247,.206,.152,.018],[s*.280,.054,.093,.010]],{rows:29,sides:12,flat:.25,groove:.008});
   }
   sweep(head,red,Array.from({length:17},(_,i)=>{const a=i*PI/16;return[.296*Math.cos(a),.153+.239*Math.sin(a),-.033+.014*Math.sin(a),.024];}),{rows:28,sides:11,flat:.60});
   for(let s of [-1,1])sweep(head,red,[[s*.014,.399,.106,.026],[s*.072,.428,.112,.049],[s*.136,.409,.114,.044],[s*.140,.390,.115,.020],[s*.130,.379,.111,.008]],{rows:27,sides:15,flat:.48,groove:.035});
   ball(head,redLit,0,.398,.114,.034,.037,.026,0,13);
  }else if(dwarf){
   const hat=C(key+'-cap',ds[2],.20,.085),edge=C(key+'-cap-edge',ds[2],.22,.10),p=key==='dopey'?.14:key==='sleepy'?.105:key==='happy'?.032:key==='grumpy'?.058:.080;
   loft(head,hat,[[.185,.298*size,.278,0,-.006],[.205,.327*size,.296,0,-.006],[.24,.322*size,.292,0,-.009],[.34,.287*size,.258,-p*.35,-.017],[.40,.237,.223,-p,-.051],[.48,.185,.163,-p*1.4,-.072],[.535,.132,.121,-p*1.95,-.095],[.565,.081,.074,-p*2.35,-.09],[.586,.033,.028,-p*2.65,-.07],[.595,.004,.006,-p*2.8,-.055]],32,36,.035,6);

   if(ds[4]){
    const beard=H(key+'-beard',ds[4]),hi=H('beard-lit','#f6eed7'),len=key==='doc'?.31:key==='grumpy'?.29:key==='happy'?.23:.21;
    const beardY=(t,u)=>-.105-.100*(1-t*t)-u*len*(.65+.35*Math.cos(t*PI/2))+.012*Math.cos(t*PI*7)*u;
    const beardZ=(t,u)=>{const x=t*.299*size*(1-.34*u),y=beardY(t,u),base=.193+.10*Math.sqrt(Math.max(0,1-t*t))+.020*Math.sin(u*PI)-.075*u+.011*Math.cos(t*PI*8)*Math.sin(PI*u);return Math.max(fz(x,y)+.020,base);};
    patch(head,beard,32,48,(u,v)=>{const t=v*2-1;return[t*.299*size*(1-.34*u),beardY(t,u),beardZ(t,u)];},{flip:false,color:(p,u,v)=>.93+.05*Math.cos(v*PI*13)});
    for(let k=0;k<15;k++){
     const t=k/7-1; const pts=Array.from({length:6},(_,i)=>{const u=i/5,x=t*.299*size*(1-.34*u)+.016*Math.sin(u*PI)*(k%2?1:-1),z=beardZ(t,u)+.001;return[x,beardY(t,u),z,.003+.011*Math.sin(PI*u)**.63];});
     sweep(head,k%5===0?hi:beard,pts,{rows:20,sides:10,flat:.64,groove:.026});
    }
    for(let s of [-1,1])sweep(head,beard,[[s*.025,-.084,fz(s*.025,-.084)+.015,.021],[s*.074,-.103,fz(s*.074,-.103)+.022,.022],[s*.128,-.128,fz(s*.128,-.128)+.023,.027],[s*.172,-.156,fz(s*.172,-.156)+.013,.014]],{rows:20,sides:12,flat:.68});
   }
   if(ds[10]){for(let s of [-1,1]){ring(head,gold,s*eyeX,eyeY,.329,.114,.102,.011);line(head,gold,[[s*.25,.12,.321],[s*.31,.11,.149],[s*.33,.04,.012]],.008);}line(head,gold,[[-.040,.102,.335],[0,.131,.374],[.040,.102,.335]],.011);}
  }else if(queen){
   const h=C('queen-hood','#282333',.14,.08);patch(head,h,35,45,(u,v)=>{const a=v*TAU,f=Math.max(0,Math.cos(a)),edge=-.35+.58*f**.70,y=mix(edge,.408,u),[rx,rz,,cz]=spline(prof,clamp(y,lo,hi)),r=.022+.024*Math.sin(PI*u);return[(rx+r)*Math.sin(a),y,cz+(rz+r)*Math.cos(a)-.009];},{wrap:true});
   for(let s of [-1,1])sweep(head,h,[[0,.224,.232,.006],[s*.102,.247,.226,.012],[s*.214,.171,.151,.015],[s*.263,.041,.075,.018],[s*.243,-.216,.064,.016]],{sides:14,rows:28,flat:.55});
   loft(head,gold,[[.278,.231,.222,0,-.02],[.305,.249,.235,0,-.02],[.34,.247,.235,0,-.02]],8,36);
   const crownY=v=>{let a=v*TAU,k=(5*v)%1,p=Math.abs(k-.50)*2;return .331+.057+.163*p**1.6+.051*Math.max(0,Math.cos(a));};for(let d of [0,.014])patch(head,gold,21,75,(u,v)=>{let a=v*TAU,r=.245+u*.043-d;return[r*Math.sin(a),mix(.331,crownY(v),u),-.022+r*Math.cos(a)];},{wrap:true,flip:d===0});line(head,gold,Array.from({length:76},(_,i)=>{const v=i/75,a=v*TAU;return[.283*Math.sin(a),crownY(v),-.022+.283*Math.cos(a)];}),.009);ball(head,redLit,0,.337,.235,.039,.051,.025,0,12);
  }else{
   const gray=H('hag-grey','#b6b1a6'),grayDark=H('hag-darker-grey','#878381');
   patch(head,black,40,48,(u,v)=>{const a=v*TAU,f=Math.max(0,Math.cos(a)),edge=-.40+.65*f**.72,y=mix(edge,.55,u),[rx,rz,,cz]=spline(prof,clamp(y,lo,hi)),r=(.057+.041*Math.sin(PI*u)+.012*Math.cos(a*7))*Math.max(.015,1-u**8);return[(rx+r)*Math.sin(a)-.070*u*u,y,cz+(rz+r)*Math.cos(a)-.12*u*u];},{wrap:true,color:(p,u,v)=>.88+.11*Math.cos(v*TAU*7+u)});
   for(let s of [-1,1])for(let k=0;k<5;k++)sweep(head,k%3?gray:grayDark,[[s*(.186+k*.018),.216-k*.009,.185-.011*k,.023],[s*(.249+k*.008),.080,.178-k*.015,.028],[s*(.245+k*.013),-.135,.179-k*.015,.029],[s*(.242+k*.015),-.37-k*.011,.153-k*.013,.009]],{sides:12,rows:24,flat:.65,groove:.029});
   for(let s of [-1,1]){let pts=[[s*.108,-.055],[s*.145,-.11],[s*.162,-.165],[s*.185,-.205]];line(head,lip,pts.map(([x,y])=>[x,y,fz(x,y)+.005]),.005);for(let j=0;j<2;j++)line(head,brow,[[s*.054,.260+j*.029,fz(s*.054,.260+j*.029)+.005],[s*.12,.257+j*.031,fz(s*.12,.257+j*.031)+.005],[s*.18,.23+j*.03,fz(s*.18,.23+j*.03)+.005]],.0038);}
  }

  const limbs=[],sy=dwarf?1.024:hag?1.56:1.65,sx=dwarf?.293:snow?.25:.255,ul=dwarf?.30:snow?.31:.34,ll=dwarf?.25:snow?.30:.31;
  for(let s of [-1,1]){
   const sh=node('shoulder-'+s,root,s*sx,sy,hag?.13:.015),el=node('elbow-'+s,sh,0,-ul,0),hand=node('hand-'+s,el,0,-ll,0),r=dwarf?.139:snow?.117:.128;
   if(snow){
    loft(sh,sleeve,[[-.21,.067,.067,0,0],[-.18,.105,.104,0,0],[-.10,.138,.132,0,0],[-.032,.141,.134,0,0],[.047,.111,.104,0,0],[.088,.024,.027,0,0]],25,31,.035,7);
    for(let k=0;k<3;k++){const a=(k-1)*.69;patch(sh,red,16,17,(u,v)=>{let y=mix(-.157,.016,u),w=.25*Math.sin(PI*u),t=a+w*(2*v-1),r=.141-.021*Math.abs(u-.58)+.007;return[r*Math.sin(t),y,r*Math.cos(t)];});}
    loft(sh,ivory,[[-.222,.069,.070,0,0],[-.204,.079,.080,0,0],[-.183,.080,.084,0,0]],9,24);sweep(sh,skin,[[0,-.193,0,.068],[0,-.249,.006,.061],[0,-ul,.005,.061]],{rows:16,sides:15});
    sweep(el,skin,[[0,.035,0,.064],[.007,-.070,.008,.069],[.003,-.19,.015,.052],[0,-ll+.006,.010,.039]],{rows:25,sides:18});
   }else{
    loft(sh,cloth,[[-ul-.016,.075,.084,0,0],[-ul*.72,r*.71,r*.76,0,0],[-ul*.25,r,r*.95,0,0],[.029,r*.91,r*.9,0,0],[.086,.025,.024,0,0]],24,27,.044,5);
    loft(el,cloth,[[-ll+.022,.062,.068,0,.008],[-ll+.075,.072,.079,0,.007],[-ll*.38,.086,.088,0,0],[.04,.087,.088,0,0]],22,24,.03,5);
    loft(el,cuff,[[-ll-.008,.066,.068,0,.007],[-ll+.004,.074,.078,0,.007],[-ll+.042,.073,.075,0,.007]],8,21);
   }
   const pw=dwarf?.085:.062,hl=dwarf?.13:.12;
   loft(hand,skin,[[-hl*.60,pw*.85,pw*.47,0,.010],[-hl*.31,pw,pw*.54,0,.008],[-.007,pw*.64,pw*.59,0,0],[.027,pw*.57,pw*.54,0,0]],17,20);
   for(let k=0;k<4;k++){const x=(k-1.5)*pw*.43,l=hl*(k===0?.59:k===3?.50:.72);sweep(hand,skin,[[x,-hl*.43,.011,pw*.22],[x*1.08,-hl*.57-l*.27,.020,pw*.19],[x*1.10,-hl*.55-l*.73,.035,pw*.155],[x*.98,-hl*.54-l,.054,pw*.09]],{sides:10,rows:17});}
   sweep(hand,skin,[[s*pw*.51,-.020,.004,pw*.27],[s*pw*.88,-.040,.026,pw*.25],[s*pw*.98,-.072,.050,pw*.18],[s*pw*.91,-.094,.063,.005]],{sides:11,rows:18});
   let za=s*(dwarf?.36:snow?.20:.18),xa=dwarf?-.29:-.12,xe=dwarf?-.92:-.23,ze=-s*.10;
   if(snow&&pose==='finale'){za=s*(s===1?1.28:.91);xa=s===1?-.58:-.28;xe=s===1?-1.03:-.44;ze=s===1?-.36:.16;}
   if(snow&&pose==='cottage'){za=s*.60;xa=-.42;xe=-.95;ze=-s*.32;}
   if(queen){za=s*.30;xa=s===1?-.42:-.22;xe=s===1?-1.18:-.36;ze=-s*.15;}
   if(hag){za=s*(s===1?.60:.29);xa=s===1?-.80:-.33;xe=s===1?-1.29:-.62;ze=-s*.18;}
   if(dwarf&&pose==='music'){za=s*.42;xa=-.55;xe=-1.30;ze=-s*.48;}
   if(dwarf&&['work','cliff'].includes(pose)){za=s*.48;xa=-.47;xe=-1.18;ze=-s*.26;}
   if(dwarf&&(pose==='garden'||key==='dopey')){za=s*.35;xa=-.43;xe=-1.13;ze=-s*.42;}
   sh.rotation.set(xa,0,za);el.rotation.set(xe,0,ze);limbs.push({s,sh,el,hand,xa,za,xe,ze});
  }
  const inst=M('instrument-varnish','#a46635',.19,.29),instDark=M('instrument-dark','#432927',.12,.11),instLight=M('instrument-light','#cf9857',.22,.15),paper=M('instrument-paper','#e7d7a6',.19,.10);
  function flower(p,x,y,z,r=.054,col=redLit){line(p,leaf,[[x,y-.15,z],[x+.023,y-.06,z],[x,y,z]],.010);for(let k=0;k<5;k++){let a=k*TAU/5;ball(p,col,x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,z,r*.52,r*.57,r*.21,a,9);}ball(p,gold,x,y,z+.017,r*.25,r*.25,r*.20,0,8);}
  if(snow&&pose==='finale'){
   const bird=node('bluebird',limbs[1].hand,0,-.09,.06),a=M('bird-blue','#568fcd',.25,.14),b=M('bird-wing','#2a598e',.23,.12),beak=M('bird-beak','#e5aa43',.25,.12);bird.rotation.x=.12;bird.rotation.z=-.18;
   ball(bird,a,0,.072,.032,.070,.086,.087,0,15);ball(bird,ivory,0,.045,.086,.043,.061,.035,0,12);ball(bird,a,0,.154,.07,.055,.054,.053,0,14);for(let s of [-1,1]){ball(bird,pupil,s*.032,.165,.105,.010,.011,.007,0,8);ball(bird,b,s*.062,.077,.012,.033,.058,.075,s*.22,12);line(bird,beak,[[s*.022,.008,.045],[s*.022,-.011,.063]],.009);}line(bird,beak,[[0,.145,.113],[0,.144,.153]],.015);sweep(bird,b,[[0,.058,-.03,.038],[0,.072,-.115,.034],[0,.094,-.155,.005]],{rows:14,sides:9,flat:.45});
  }
  if(hag){const fruit=node('poison-apple',limbs[1].hand,0,-.104,.08);loft(fruit,apple,[[-.078,.015,.018,0,0],[-.065,.065,.069,0,0],[-.005,.095,.087,0,0],[.051,.082,.080,0,0],[.068,.027,.031,0,0]],18,26,.035,5);line(fruit,brown,[[0,.058,0],[.009,.098,-.015]],.012);ball(fruit,leaf,.041,.092,-.014,.042,.014,.020,-.4,10);ball(fruit,redLit,-.047,.031,.065,.018,.020,.005,-.25,9);}
  if(dwarf){
   if(pose==='music'&&key!=='dopey'){
    const p=node('instrument-'+key,root,0,.83,.345);
    if(key==='doc'||key==='happy'){for(let side of [-1,1])line(root,leather,[[side*.18,1.10,.11],[side*.20,.99,.20],[side*.16,.84,.34]],.025);for(let j=0;j<11;j++)box(p,j%2?instDark:paper,(j-5)*.028,0,0,.020,.220,.165);for(let s of [-1,1]){box(p,inst,s*.177,0,0,.104,.255,.198);box(p,instLight,s*.183,0,.106,.098,.245,.018);for(let j=0;j<5;j++)for(let k=0;k<2;k++)ball(p,ivory,s*.183+(k-.5)*.034,(j-2)*.040,.122,.009,.010,.006,0,8);}}
    else if(key==='grumpy'||key==='sneezy'){p.rotation.z=-.72;line(root,leather,[[-.16,1.10,.125],[-.06,1.00,.21],[.17,.80,.31]],.019);loft(p,inst,[[-.29,.026,.029,0,0],[-.23,.145,.075,0,0],[-.12,.15,.08,0,0],[-.04,.103,.065,0,0],[.04,.13,.055,0,0],[.13,.045,.028,0,0]],24,24);box(p,instDark,0,.205,.027,.053,.245,.035);box(p,brown,0,.34,.02,.079,.075,.044);box(p,instLight,0,-.06,.084,.10,.023,.013);for(let s of [-1,1]){line(p,instDark,[[s*.072,-.143,.071],[s*.05,-.12,.082],[s*.065,-.078,.073]],.008);for(let j=0;j<2;j++)ball(p,instLight,s*.044,.31+j*.035,.027,.026,.015,.018,0,8);}for(let j=0;j<4;j++)line(p,steel,[[(j-1.5)*.011,-.23,.075],[(j-1.5)*.007,.34,.056]],.0025);}
    else if(key==='sleepy'){p.rotation.z=-.50;loft(p,inst,[[-.22,.034,.034,0,0],[.22,.037,.037,0,0]],8,15);for(let j=0;j<7;j++)ball(p,instDark,0,-.13+j*.041,.042,.011,.010,.006,0,8);}
    else{ring(p,inst,0,0,.015,.19,.19,.031);patch(p,paper,5,26,(u,v)=>[u*.17*Math.cos(v*TAU),u*.17*Math.sin(v*TAU),.019],{wrap:true,flip:false});for(let j=0;j<8;j++){let a=j*TAU/8;ball(p,steel,.19*Math.cos(a),.19*Math.sin(a),.025,.033,.035,.012,0,8);}}
   }else if((key==='dopey'&&pose==='music')||pose==='garden'){const p=node('bouquet',root,0,.75,.385);for(let j=0;j<6;j++){let a=j*2.4,r=.054+j%3*.03;flower(p,Math.cos(a)*r,.12+Math.sin(a)*r,.035*Math.cos(a),.055,[redLit,hem,ivory][j%3]);}}
   else if(['work','cliff'].includes(pose)){
    // Tie the pick to the actual hand joint. This keeps the prop in the
    // grip during the mining motion rather than floating on the chest.
    const p=node('pickaxe',limbs[1].hand,.015,-.081,.046);p.rotation.z=-.93;line(p,brown,[[0,-.44,0],[0,.28,0]],.025);sweep(p,steel,[[-.22,.30,0,.005],[-.145,.35,0,.026],[0,.31,0,.050],[.14,.35,0,.026],[.25,.27,0,.005]],{rows:22,sides:10});}
  }
  let vertices=0,triangles=0,meshes=0;
  for(const g of buckets.values()){if(!g.i.length)continue;const d=new B.VertexData();d.positions=Float32Array.from(g.p);d.indices=(g.p.length/3<65536?Uint16Array:Uint32Array).from(g.i);d.normals=Float32Array.from(g.n);d.uvs=Float32Array.from(g.u);d.colors=Float32Array.from(g.c);const mesh=new B.Mesh('snow-character-'+key+'-'+g.parent.name+'-'+g.mat.name,S);d.applyToMesh(mesh,false);mesh.parent=g.parent;mesh.material=g.mat;mesh.isPickable=false;mesh.metadata={snowCharacter:key};vertices+=g.p.length/3;triangles+=g.i.length/3;meshes++;g.p.length=g.i.length=g.n.length=g.u.length=g.c.length=0;}buckets.clear();
  const phase=(x*1.3+z*2.7+scale)%TAU;
  function run(t,reduce,local=.5){
   const a=reduce?0:t+phase,work=dwarf&&['work','cliff'].includes(pose),music=dwarf&&pose==='music';
   const lift=reduce?0:Math.sin(Math.PI*clamp(local,0,1))**2;
   // Distinct, damped animatronic movements: cottage musicians nod to
   // separate rhythms, miners operate hand-held tools, Snow White greets
   // the passing car and the witch slowly extends the apple in her hand.
   const tempo=music?(key==='happy'?1.65:key==='sleepy'?.70:1.20):work?1.45:.72;
   const turn=reduce?0:(snow?.092:queen?.107:hag?.112:.076)*Math.sin(a*tempo*.55);
   head.rotation.y=turn+(reduce?0:(queen?.09:hag?.045:0)*lift);
   head.rotation.x=reduce?0:(work?.037:music?.052:snow?.031:.040)*Math.sin(a*tempo+phase*.6);
   head.rotation.z=(key==='bashful'?.070:key==='sleepy'?.039:0)+(reduce?0:(music?.063:snow?.038:.030)*Math.sin(a*tempo*.73));
   const period=snow?4.9:queen?5.8:hag?6.7:4.4+(phase%1)*1.2;
   const b=((t+phase*.61)%period+period)%period;
   const blink=reduce?0:b<.18?Math.sin(PI*b/.18)**.65:0;
   for(const lid of eyelids){lid.setEnabled(blink>.035);lid.scaling.y=Math.max(.02,blink);}
   for(const l of limbs){
    const w=reduce?0:Math.sin(a*tempo+l.s*.95);let amp=music?.052:work&&l.s===1?.19:snow?.048:.037;
    let offer=0,gesture=0;
    if(hag&&l.s===1){offer=-.24*lift;gesture=.085*lift;}
    if(snow&&pose==='finale'&&l.s===-1){offer=-.13*lift;gesture=-.19*lift;}
    if(snow&&pose==='cottage'){gesture=l.s*.08*lift;}
    l.sh.rotation.x=l.xa+amp*w+offer;l.sh.rotation.z=l.za+amp*.48*w+gesture;
    l.el.rotation.x=l.xe+(reduce?0:amp*(work?.88:.64)*Math.sin(a*tempo*1.32+l.s))+.15*offer;
    l.el.rotation.z=l.ze+(reduce?0:.032*Math.sin(a*tempo+.50*l.s));
    // Tiny wrist changes preserve grip and make the gesture less robotic.
    l.hand.rotation.y=reduce?0:.036*Math.sin(a*tempo*.91+l.s);
   }
  }
  return {root,run,stats:{vertices,triangles,meshes},role:key};
 }
 return {build};
}
