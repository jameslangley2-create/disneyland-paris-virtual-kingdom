// Original three-dimensional visual merchandising for the six open shops.
// Coordinates use the facade's local u/y/depth frame. No footprint, collision,
// purchase or room-transition changes: the doorway is a scenic reveal of the
// separately loaded playable interior.
export const OPEN_SHOP_IDS=Object.freeze(["emporium","caseys","disney-co","candy","storybook","boutique","motors"]);
export const SHOP_FLOOR_FACTOR=1.50;
export function streetFacadeY(y){return y<=.24?y:y<=3.55?.24+(y-.24)*SHOP_FLOOR_FACTOR:y+(3.55-.24)*(SHOP_FLOOR_FACTOR-1);}
export function scaleStreetFacadeVertices(p,n,select=()=>true){
 for(let i=0;i<p.length;i+=3){if(!select(p[i],p[i+2]))continue;const y=p[i+1];p[i+1]=streetFacadeY(y);if(y>.24&&y<3.55&&n){n[i+1]/=SHOP_FLOOR_FACTOR;const len=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=len;n[i+1]/=len;n[i+2]/=len;}}
}
const styles={
 emporium:{trim:"#9e4b3b",edge:"#e9ce9b",back:"#49334f",shelf:"#745036",accent:"#695589",label:"FORTUNES · SOUVENIRS",items:["crystal","pinboard","gift","hat","books","book"]},
 caseys:{trim:"#a83d40",edge:"#f2deb2",back:"#5b342a",shelf:"#83553b",accent:"#b64145",label:"HOT DOGS · REFRESHMENTS",items:["hotdog","ball","sauce","glove","hotdog","mug"]},
 "disney-co":{trim:"#926534",edge:"#f1d39a",back:"#454e76",shelf:"#9b5d3b",accent:"#ba554d",label:"TOYS · DOLLS · NOVELTIES",items:["teddy","train","gift","carousel","doll","teddy"]},
 candy:{trim:"#51847d",edge:"#f7decb",back:"#8c5270",shelf:"#b1717b",accent:"#c76483",label:"SWEETS · CONFECTIONERY",items:["lollipop","jar","cake","jar","lollipop","gift"]},
 motors:{trim:"#863b39",edge:"#eddbb4",back:"#4b4032",shelf:"#71513b",accent:"#8c3c37",label:"AUTO SERVICE · FINE CLOTHING",items:["dress","hat","book","dress","gift","hat"]},
 floras:{trim:"#a54747",edge:"#f1dfbd",back:"#705044",shelf:"#96745b",accent:"#b1596f",label:"FASHION · ACCESSORIES",items:["dress","perfume","hat","gift","dress","perfume"]},
 storybook:{trim:"#356170",edge:"#d6e8e5",back:"#554332",shelf:"#826247",accent:"#8f5042",label:"BOOKS · STATIONERY",items:["books","openbook","book","openbook","books","gift"]},
 boutique:{trim:"#315a4d",edge:"#e2bf86",back:"#5c2d3f",shelf:"#684333",accent:"#a1384b",label:"NOËL TOUTE L’ANNÉE",items:["tree","gift","snowglobe","snowglobe","tree","gift"]}
};
const signCache=new WeakMap();
function signMaterials(scene){
 const cached=signCache.get(scene);if(cached&&scene.materials.includes(cached))return cached;if(cached)signCache.delete(scene);
 const B=BABYLON,tex=new B.DynamicTexture("shopfront-open-plaque-art",{width:512,height:128},scene,true),c=tex.getContext();
 c.fillStyle="#214e42";c.fillRect(0,0,512,128);c.strokeStyle="#e4c485";c.lineWidth=5;c.strokeRect(5,5,502,118);c.lineWidth=1.7;c.strokeRect(13,13,486,102);c.fillStyle="#fff0c7";c.textAlign="center";c.textBaseline="middle";c.font="bold 49px Georgia";c.fillText("OUVERT · ENTER",256,57,472);c.font="bold 17px Georgia";c.fillText("✦  WELCOME INSIDE  ✦",256,101,440);tex.update();
 const m=new B.StandardMaterial("shopfront-open-plaque",scene);m.diffuseTexture=tex;m.emissiveColor.set(.28,.25,.17);m.specularColor.set(.04,.04,.04);m.backFaceCulling=false;signCache.set(scene,m);return m;
}
// The plaque is a deliberately scene-wide cached texture/material. A
// streamable facade must warm it outside its exclusive ownership snapshot.
export function prepareOpenShopfrontShared(scene){return signMaterials(scene);}
export function buildOpenShopfront(scene,parent,{id,x,z,yaw,width,doorW=Math.min(1.9,width*.30),depth=.72,doorDepth=depth,front=.18,yMap=streetFacadeY,doorTop=2.70,windowBottom=.64,windowTop=2.59,plateY=2.86,windowOnly=false,showPlaque=true}){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,S=styles[id];if(!S)throw Error("Unknown shopfront "+id);
 const root=new B.TransformNode("open-shopfront-"+id,scene);root.parent=parent;
 const compact=!!globalThis.window?.matchMedia?.("(pointer: coarse)")?.matches,groups=new Map(),mats={},cs=Math.cos(yaw),sn=Math.sin(yaw);
 const at=(u,y,d)=>[x+cs*u+sn*d,yMap(y),z-sn*u+cs*d];
 const colors=new Map(),col=h=>{if(!colors.has(h))colors.set(h,B.Color3.FromHexString(h));return colors.get(h);};
 function material(k){if(mats[k])return mats[k];const m=new B.StandardMaterial("shopfront-"+id+"-"+k,scene);m.diffuseColor.set(1,1,1);m.specularColor.set(.10,.10,.10);m.specularPower=40;m.backFaceCulling=false;m.emissiveColor.set(k==="glow"?.8:k==="product"?.29:.08,k==="glow"?.62:k==="product"?.24:.07,k==="glow"?.31:k==="product"?.16:.05);if(k==="glass"){m.alpha=.095;m.disableDepthWrite=true;m.specularColor.set(.5,.5,.5);}if(k==="jar"){m.alpha=.24;m.disableDepthWrite=true;m.specularColor.set(.6,.6,.6);}mats[k]=m;return m;}
 const unitBox=B.VertexData.CreateBox({size:1}),sphere=B.VertexData.CreateSphere({diameter:1,segments:compact?4:6}),cyls=new Map(),torus=B.VertexData.CreateTorus({diameter:1,thickness:.15,tessellation:compact?12:18});
 function cylinder(top=1,n=compact?10:14){const k=top+"/"+n;if(!cyls.has(k))cyls.set(k,B.VertexData.CreateCylinder({height:1,diameterBottom:1,diameterTop:top,tessellation:n}));return cyls.get(k);}
 function append(k,h,src,p,scale,rot=Q.Identity()){
  if(!groups.has(k))groups.set(k,{p:[],n:[],i:[],c:[]});const g=groups.get(k),start=g.p.length/3,mat=B.Matrix.FromQuaternionToRef(rot,new B.Matrix()),t=new V(),r=new V(),n=new V(),q=col(h);
  for(let i=0;i<src.positions.length;i+=3){t.set(src.positions[i]*scale[0],src.positions[i+1]*scale[1],src.positions[i+2]*scale[2]);V.TransformCoordinatesToRef(t,mat,r);const u=p[0]+r.x,Y=p[1]+r.y,d=p[2]+r.z;g.p.push(...at(u,Y,d));n.set(src.normals[i]/scale[0],src.normals[i+1]/scale[1],src.normals[i+2]/scale[2]);V.TransformNormalToRef(n,mat,r);const dy=(yMap(Y+.001)-yMap(Y-.001))/.002;const nx=cs*r.x+sn*r.z,ny=r.y/(dy||1),nz=-sn*r.x+cs*r.z,L=Math.hypot(nx,ny,nz)||1;g.n.push(nx/L,ny/L,nz/L);g.c.push(q.r,q.g,q.b,1);}
  for(const i of src.indices)g.i.push(i+start);
 }
 const box=(k,h,u,y,d,w,b,z,rot=0)=>append(k,h,unitBox,[u,y,d],[w,b,z],Q.RotationAxis(B.Axis.Y,rot));
 const ball=(k,h,u,y,d,w,b=w,z=w)=>append(k,h,sphere,[u,y,d],[w*2,b*2,z*2]);
 const cyl=(k,h,u,y,d,r,hg,top=1,axis=null)=>append(k,h,cylinder(top),[u,y,d],[r*2,hg,r*2],axis?Q.RotationAxis(axis,Math.PI/2):Q.Identity());
 function rod(k,h,a,b,r=.02){const A=V.FromArray(a),D=V.FromArray(b).subtract(A),mid=A.add(D.scale(.5));append(k,h,cylinder(1,6),mid.asArray(),[r*2,D.length(),r*2],Q.FromUnitVectorsToRef(V.Up(),D.normalize(),new Q()));}
 const gold="#ddbd7b",cream="#f5dfb1",wood=S.shelf,red="#b7404d",green="#39785b",blue="#547caa",pink="#e89aaa",plum="#895386",brown="#9e6943",dark="#3c2833",palette=[red,green,blue,pink,plum,"#e3ad52"];
 const pbox=(h,u,y,d,w,b,z,rot=0)=>box("product",h,u,y,d,w,b,z,rot),pb=(h,u,y,d,r,ry=r,rz=r)=>ball("product",h,u,y,d,r,ry,rz),pc=(h,u,y,d,r,hg,top=1,axis=null)=>cyl("product",h,u,y,d,r,hg,top,axis);
 function prop(type,u,y,d,s=1,i=0){
  const H=palette[i%palette.length],get=(a,b,c)=>[u+a*s,y+b*s,d+c*s],b=(h,a,Y,Z,w,b,z,rot=0)=>pbox(h,...get(a,Y,Z),w*s,b*s,z*s,rot),o=(h,a,Y,Z,r,ry=r,rz=r)=>pb(h,...get(a,Y,Z),r*s,ry*s,rz*s),c=(h,a,Y,Z,r,hg,top=1,axis=null)=>pc(h,...get(a,Y,Z),r*s,hg*s,top,axis),r=(h,a,b,rad=.02)=>rod("product",h,get(...a),get(...b),rad*s);
  if(type==="gift"){b(H,0,.19,0,.42,.37,.35);b(cream,0,.38,0,.46,.07,.39);b(gold,0,.21,.185,.055,.43,.018);b(gold,0,.42,0,.065,.018,.39);o(gold,-.083,.45,0,.09,.035,.06);o(gold,.083,.45,0,.09,.035,.06);}
  if(type==="hat"){c(brown,0,.055,0,.30,.075);c(H,0,.225,0,.20,.28,.82);c(gold,0,.115,0,.205,.055);}
  if(type==="book"){b(H,0,.25,0,.31,.50,.10);b(cream,0,.25,.055,.275,.475,.025);b(gold,0,.32,.072,.20,.027,.01);b(gold,0,.23,.072,.15,.019,.01);o(gold,0,.39,.077,.038,.038,.012);}
  if(type==="books"){for(let k=0;k<5;k++){const a=(k-2)*.105,h=.36+.07*(k%3);b(palette[(i+k)%6],a,h/2,0,.095,h,.23,(k===4?.08:0));b(cream,a,h-.055,.12,.080,.022,.012);b(gold,a,.065,.12,.07,.022,.012);b(gold,a,h*.65,.12,.068,.021,.012);}}
  if(type==="openbook"){b(H,-.155,.075,0,.30,.10,.38,.03);b(H,.155,.075,0,.30,.10,.38,-.03);b(cream,-.155,.14,0,.28,.055,.34);b(cream,.155,.14,0,.28,.055,.34);r(gold,[0,.17,-.16],[0,.17,.16],.012);for(const k of [-1,1])for(let j=0;j<4;j++)b("#b49977",k*.15,.173,-.10+j*.055,.19,.004,.009);}
  if(type==="crystal"||type==="snowglobe"){c(wood,0,.095,0,.22,.17,.70);c(gold,0,.18,0,.20,.055);o(type==="snowglobe"?"#b0d5d4":"#a6b9df",0,.40,0,.225,.225,.225);o("#ffffff",-.08,.49,.17,.052,.07,.02);if(type==="snowglobe"){o(cream,0,.34,.19,.115,.03,.028);o(green,0,.37,.195,.048,.10,.025);}else for(let j=0;j<4;j++)o(cream,Math.sin(j)*.10,.355+j*.041,.212,.018);}
  if(type==="teddy"){o(brown,0,.26,0,.19,.24,.14);o(brown,0,.57,0,.18,.18,.15);o(brown,-.15,.70,0,.078);o(brown,.15,.70,0,.078);o(cream,-.15,.70,.057,.044);o(cream,.15,.70,.057,.044);o("#cfa977",0,.52,.136,.094,.067,.048);o(dark,-.057,.59,.130,.025);o(dark,.057,.59,.130,.025);o(dark,0,.54,.178,.025,.018,.015);for(const a of [-1,1]){o(brown,a*.19,.30,0,.092,.15,.09);o(brown,a*.12,.075,.02,.105,.082,.12);o(H,a*.07,.415,.12,.072,.039,.025);}o(gold,0,.415,.15,.033);}
  if(type==="train"){b(red,0,.15,0,.64,.22,.25);b(blue,-.19,.29,0,.23,.34,.25);c(gold,.08,.34,0,.12,.26,1,B.Axis.Z);c(dark,.20,.49,0,.069,.17,.83);b(gold,-.19,.49,0,.27,.05,.29);for(const a of [-.22,.01,.23]){c(dark,a,.075,.14,.085,.045,1,B.Axis.X);c(gold,a,.075,.167,.044,.02,1,B.Axis.X);}}
  if(type==="ball"){o(cream,0,.20,0,.19);for(const a of [-1,1]){for(let j=0;j<9;j++){const Y=.06+j*.032,xx=a*(.09+.04*Math.cos(j/8*Math.PI));o(red,xx,Y,.16,.014,.016,.012);}}}
  if(type==="glove"){o(brown,0,.23,0,.20,.19,.11);for(let j=0;j<4;j++)o(brown,-.145+j*.09,.38+(j%2)*.035,0,.064,.16,.06);o("#c59156",.184,.24,0,.084,.12,.07);for(let j=0;j<5;j++)o(gold,-.16+j*.08,.22,.107,.018);}
  if(type==="hotdog"){b(cream,0,.035,0,.55,.05,.29);o("#d7a35f",-.08,.13,0,.23,.095,.12);o("#d7a35f",.08,.13,0,.23,.095,.12);o("#a45136",0,.20,0,.24,.068,.067);for(let j=0;j<5;j++)r("#f9cf53",[-.21+j*.09,.27,-.035],[-.21+(j+.5)*.09,.27,.035],.015);}
  if(type==="mug"){c(cream,0,.14,0,.13,.26,.83);c(red,0,.26,0,.14,.055);append("product",red,torus,get(.16,.15,0),[.18*s,.18*s,.18*s],Q.RotationAxis(B.Axis.X,Math.PI/2));b(gold,0,.12,.126,.13,.055,.013);}
  if(type==="dress"){c(wood,0,.035,0,.18,.065);r(gold,[0,.02,0],[0,.28,0],.028);c(H,0,.30,0,.21,.35,.34);c(H,0,.53,0,.08,.19,1.45);o(cream,0,.66,0,.064,.072,.064);c(gold,0,.42,0,.083,.045);for(let j=0;j<6;j++){const a=j*Math.PI/3;r(cream,[Math.cos(a)*.08,.42,Math.sin(a)*.08],[Math.cos(a)*.19,.14,Math.sin(a)*.19],.009);}}
  if(type==="perfume"){for(let j=0;j<2;j++){const a=(j-.5)*.21;b(j?pink:"#9fc9bc",a,.14,0,.16,.27,.14);b(gold,a,.29,0,.091,.052,.081);o(cream,a,.338,0,.042);b(cream,a,.15,.076,.097,.067,.009);b(gold,a,.17,.082,.062,.011,.009);}}
  if(type==="pinboard"){b(wood,0,.26,0,.39,.50,.10);b("#644b79",0,.26,.057,.34,.44,.012);for(let j=0;j<6;j++){const X=(j%2-.5)*.15,Y=.11+Math.floor(j/2)*.125;o(gold,X,Y,.073,.046,.047,.013);o(palette[(j+i)%6],X,Y,.085,.033,.034,.012);}}
  if(type==="doll"){o(cream,0,.49,0,.087,.095,.078);o(brown,0,.55,-.011,.10,.057,.085);c(H,0,.20,0,.15,.25,.37);o(H,0,.37,0,.078,.095,.055);for(const a of [-1,1]){o(cream,a*.085,.34,0,.036,.082,.035);o(dark,a*.055,.06,0,.045,.035,.052);o(dark,a*.029,.50,.071,.010);}o(red,0,.458,.077,.022,.009,.009);}
  if(type==="carousel"){c(gold,0,.065,0,.25,.11);c(red,0,.13,0,.235,.04);r(gold,[0,.13,0],[0,.59,0],.04);c(H,0,.60,0,.26,.15,.06);o(gold,0,.70,0,.035);for(let j=0;j<3;j++){const a=j*Math.PI*2/3,xx=.14*Math.cos(a),zz=.14*Math.sin(a);r(gold,[xx,.16,zz],[xx,.54,zz],.013);o(cream,xx,.28,zz,.071,.043,.042);o(cream,xx+.045,.34,zz,.036,.045,.031);o(H,xx-.015,.32,zz,.036,.017,.035);for(const q of [-.045,.045])r(cream,[xx+q,.27,zz],[xx+q,.17,zz],.017);}}
  if(type==="sauce"){for(let j=0;j<2;j++){const a=(j-.5)*.19;c(j?red:"#e3b94f",a,.18,0,.081,.32,.91);c(cream,a,.34,0,.060,.038);c(j?red:"#e3b94f",a,.39,0,.035,.09,.16);b(cream,a,.19,.08,.1,.08,.009);}}
  if(type==="lollipop"){r(cream,[0,0,0],[0,.47,0],.024);c(H,0,.52,0,.20,.09,1,B.Axis.X); // candy disk faces street; axis X rotates cylinder into z
    for(let j=0;j<10;j++){const a=j*2*Math.PI/10;r(cream,[Math.cos(a)*.035,.52+Math.sin(a)*.035,.052],[Math.cos(a+.55)*.18,.52+Math.sin(a+.55)*.18,.052],.016);}
    o(pink,-.21,.27,.01,.07);r(cream,[-.21,.05,.01],[-.21,.27,.01],.016);
  }
  if(type==="jar"){c(gold,0,.04,0,.18,.065);for(let j=0;j<13;j++){let a=j*2.399;const rr=.11*((j%3+1)/3);o(palette[(i+j)%6],Math.cos(a)*rr,.115+Math.floor(j/5)*.106,Math.sin(a)*rr,.057);}cyl("jar","#c7e4dc",...get(0,.25,0),.173*s,.38*s);c(gold,0,.45,0,.185,.061);o(gold,0,.50,0,.048);}
  if(type==="cake"){c(cream,0,.06,0,.23,.08);c("#b67257",0,.15,0,.195,.11);c(pink,0,.25,0,.195,.095);for(let j=0;j<8;j++){let a=j*Math.PI/4;o(cream,.15*Math.cos(a),.29,.15*Math.sin(a),.035);}o(red,0,.33,0,.052);}
  if(type==="tree"){c(brown,0,.08,0,.08,.15);for(let j=0;j<3;j++){const R=.26-j*.055;c(green,0,.22+j*.18,0,R,.31,.06);for(let q=0;q<5;q++){const a=q*2*Math.PI/5+j*.4;o(palette[(q+j)%6],Math.cos(a)*R*.74,.17+j*.18,Math.sin(a)*R*.74,.036);}}o(gold,0,.70,0,.065,.085,.04);}
 }
 // Window boxes sit behind the glazing and have physically modelled shelves,
 // three-dimensional objects and separate light/shadow layers.
 const sideW=(width-doorW)/2-.27,back=front-depth,winH=windowTop-windowBottom;
 const windowCenters=[-(doorW/2+sideW/2+.105),doorW/2+sideW/2+.105];
 for(let j=0;j<2;j++){
  const u=windowCenters[j],W=sideW-.09,inner=W-.18,Y=(windowBottom+windowTop)/2;
  box("trim",S.back,u,Y,back,W,winH,.06);box("trim",S.trim,u,windowBottom-.14,front-.03,W+.12,.26,.18);
  for(const a of [-1,1]){box("trim",S.edge,u+a*W/2,Y,(front+back)/2,.11,winH+.17,depth+.11);box("trim",gold,u+a*(W/2-.065),Y,front+.027,.025,winH,.035);}
  for(const y of [windowBottom-.025,windowTop+.055])box("trim",S.edge,u,y,front-.018,W+.17,.11,.20);
  box("trim",S.shelf,u,windowBottom+.015,(back+front)/2,W-.12,.085,depth-.13);
  const shelfY=windowBottom+winH*.51;box("product",S.shelf,u,shelfY,(back+front)/2,W-.13,.065,depth-.12);box("trim",gold,u,shelfY-.04,front-.036,W-.18,.035,.06);
  box("glow","#ffdd9b",u,windowTop-.055,front-.16,W-.27,.036,.045);
  // Back panel moulding and layers rather than a flat painted rectangle.
  for(let k=0;k<4;k++)box("trim",S.trim,u-inner/2+.18+k*(inner-.36)/3,Y,back+.052,.045,winH-.17,.025);
  const merchDepth=back+depth*.51,scale=Math.min(1.13,inner/1.75,winH*.55);
  const offsets=[-.30,0,.30];for(let k=0;k<3;k++){
   const X=u+offsets[k]*inner,typ=S.items[(k+j*3)%S.items.length];prop(typ,X,windowBottom+.07,merchDepth,scale,k+j*2);
   prop(S.items[(k+1+j*3)%S.items.length],X,shelfY+.06,merchDepth-.025,scale*.82,k+j*3+1);
  }
  box("glass","#d4e6e2",u,Y,front+.015,W-.08,winH-.06,.018);
  // Subtle diagonal glints, almost transparent glazing, not obscuring merchandise.
  box("glass","#ffffff",u-inner*.32,Y+.10,front+.034,.055,winH*.88,.014,-.035);
  box("trim",S.edge,u,Y,front+.04,.044,winH-.05,.04);
 }
 if(!windowOnly){
  // Recessed doorway with raised brass trim and two open wood/glass leaves.
  // A tiny lit preview vestibule lies in the original collision footprint.
  const doorBack=front-doorDepth,deep=doorDepth>1.2;
  box("trim",S.back,0,doorTop/2,doorBack,doorW-.08,doorTop,.075);
  // A genuinely recessed, illuminated vestibule. Deep shop entrances have
  // side walls, patterned flooring and small merchandise plinths off the
  // central approach, not a painted black opening or shelves across it.
  for(const side of [-1,1]){
   box("trim",S.shelf,side*(doorW/2-.05),doorTop/2,(doorBack+front)/2,.075,doorTop,doorDepth);
   box("trim",S.accent,side*(doorW/2-.085),1.73,(doorBack+front)/2,.028,1.15,doorDepth-.12);
   box("trim",gold,side*(doorW/2-.074),1.09,(doorBack+front)/2,.041,.045,doorDepth-.08);
   box("product",S.shelf,side*doorW*.32,.83,doorBack+.23,.30,.38,.26);
   prop(S.items[side===-1?1:4],side*doorW*.32,1.04,doorBack+.22,.58,side===-1?2:4);
  }
  box("product",S.accent,0,1.4,doorBack+.07,doorW*.53,1.92,.055);
  for(const a of [-1,1])box("trim",gold,a*doorW*.27,1.39,doorBack+.112,.038,1.95,.038);
  box("glow","#ffdfa8",0,2.35,doorBack+.12,doorW*.53,.045,.055);
  // A framed display at the far wall reads as a room beyond the doorway.
  box("trim",gold,0,1.83,doorBack+.11,doorW*.38,.45,.045);
  box("product",S.back,0,1.83,doorBack+.143,doorW*.35,.39,.035);
  prop(S.items[0],0,1.65,doorBack+.17,.40,1);
  box("trim",S.shelf,0,.29,(doorBack+front)/2,doorW,.12,doorDepth+.03);
  const rows=deep?6:3;for(let j=0;j<3;j++)for(let k=0;k<rows;k++)box("trim",(j+k)%2?S.edge:S.shelf,(j-1)*(doorW-.10)/3,.355,doorBack+.10+k*(doorDepth-.14)/rows,(doorW-.10)/3-.009,.025,(doorDepth-.14)/rows-.009);
  for(let side of [-1,1]){
   box("trim",S.edge,side*(doorW/2+.04),doorTop/2,front-.04,.14,doorTop+.16,.21);
   box("trim",gold,side*(doorW/2-.04),doorTop/2,front+.08,.035,doorTop,.035);
   // open leaves, viewed obliquely; doors rotate inward from the frame
   const angle=side*-.99,leafW=doorW*.46,hinge=side*(doorW/2-.05),u=hinge-side*(leafW/2)*Math.cos(angle),D=front-.12-leafW/2*Math.sin(.99);
   box("trim",S.trim,u,1.39,D,leafW,2.10,.095,angle);box("glass","#c6dedb",u,1.68,D+.054,leafW*.77,1.16,.012,angle);
   box("trim",gold,u,1.03,D+.063,leafW*.82,.035,.029,angle);ball("product",gold,u-side*.12,1.19,D+.093,.043,.043,.034);
   // Entrance lanterns attached to the door posts (not on the path).
   const X=side*(doorW/2+.17);box("trim",gold,X,2.31,front+.06,.12,.20,.10);box("glow","#ffbd72",X,2.19,front+.14,.10,.13,.10);box("trim",gold,X,2.28,front+.13,.15,.046,.15);box("trim",gold,X,2.10,front+.13,.15,.045,.15);
   // merchandise glimpsed through the door, matching the real room theme.
   prop(S.items[side===-1?0:2],side*doorW*.36,.97,doorBack+.48,.52,side===-1?2:3);box("product",wood,side*doorW*.36,.78,doorBack+.43,.29,.36,.22);
  }
  box("trim",S.edge,0,doorTop+.035,front-.035,doorW+.32,.14,.22);
  box("glow","#ffd997",0,doorTop-.10,front-.14,doorW-.15,.045,.06);
  if(showPlaque){box("trim",gold,0,plateY,front+.035,doorW*.94,.25,.06);
  const plate=B.MeshBuilder.CreatePlane("shopfront-open-"+id,{width:doorW*.90,height:yMap(plateY+.112)-yMap(plateY-.112)},scene);plate.parent=root;plate.position.set(...at(0,plateY,front+.07));plate.rotation.y=yaw+Math.PI;plate.material=signMaterials(scene);plate.isPickable=false;}
 }
 let vertices=0,triangles=0;
 for(const [k,g] of groups){const m=new B.Mesh("shopfront-"+id+"-"+k+"-batch",scene);const vd=new B.VertexData();vd.positions=g.p;vd.normals=g.n;vd.indices=g.i;vd.colors=g.c;vd.applyToMesh(m);m.material=material(k);m.parent=root;m.isPickable=false;m.receiveShadows=false;vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;}
 root.metadata={authored:true,shop:id,realWindowDisplays:2,products:S.items,openDoor:!windowOnly,vertices,triangles,depth,doorDepth:windowOnly?0:doorDepth};return root;
}
