// Original authored Paris Small World arrival globe monument: low domed
// world map, curved gilded plank boat, painted international children
// and the famous stacked colourful flags. The real monument uses a dome,
// not a freestanding spherical globe. Existing radius and ride paths fixed.
// Visual refs: https://www.dlpguide.com/guidebook/disneyland-park/fantasyland/its-a-small-world/
// https://www.thethemeparkguy.com/park/disneyland-paris/photos
const PI=Math.PI,T=PI*2;
const seeded=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function rounded(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}
function faceArt(c,w,h,id){
 const R=seeded(6710+id*111),skins=['#f2cda2','#af714f','#e0a879','#c98962','#f6d9b8','#89583e','#d7ad80','#ebbb91'],hair=['#925333','#251d24','#49352d','#1d2430','#b88942','#3f2921','#382824','#6a3b2c'],clothes=['#9692cf','#ba555f','#4b9e94','#e6a654','#6389b5','#df8196','#7eaf72','#d38ab4'];
 const skin=skins[id%8],dark=hair[id%8],C=clothes[id%8];c.clearRect(0,0,w,h);const X=w*.5,Y=h*.37;
 // Silhouette in the original stylised illustrative spirit of the real
 // painted sculpture, with distinct faces, coiffures and cheerful poses.
 c.fillStyle='#423743';rounded(c,w*.18,h*.52,w*.64,h*.45,w*.16);c.fill();c.fillStyle=C;rounded(c,w*.205,h*.54,w*.59,h*.41,w*.13);c.fill();
 c.fillStyle='#f0d296';c.beginPath();c.moveTo(w*.32,h*.555);c.lineTo(w*.5,h*.69);c.lineTo(w*.68,h*.555);c.lineTo(w*.59,h*.53);c.lineTo(w*.50,h*.61);c.lineTo(w*.41,h*.53);c.closePath();c.fill();
 c.strokeStyle='#615343';c.lineWidth=2;for(let j=0;j<3;j++){c.beginPath();c.arc(X,h*(.71+j*.07),w*.018,0,T);c.stroke();}
 c.fillStyle=skin;c.fillRect(w*.425,h*.47,w*.15,h*.14);
 // Voluminous individual hair shapes behind the face.
 c.fillStyle=dark;c.beginPath();c.ellipse(X,Y-h*.019,w*.275,h*.239,0,0,T);c.fill();
 if(id%3===1){for(const side of [-1,1]){c.beginPath();c.ellipse(X+side*w*.24,Y+h*.055,w*.095,h*.16,side*.20,0,T);c.fill();}}
 if(id%3===2){for(let i=0;i<10;i++){const a=PI+i*PI/9;c.beginPath();c.arc(X+w*.235*Math.cos(a),Y+h*.14*Math.sin(a),w*.065,0,T);c.fill();}}
 c.fillStyle='#5a4237';c.beginPath();c.ellipse(X,Y+h*.035,w*.235,h*.191,0,0,T);c.fill();c.fillStyle=skin;c.beginPath();c.ellipse(X,Y+h*.032,w*.222,h*.178,0,0,T);c.fill();
 for(const side of [-1,1]){c.fillStyle=skin;c.beginPath();c.ellipse(X+side*w*.222,Y+h*.035,w*.035,h*.047,0,0,T);c.fill();}
 // Gentle fringe and painted highlight, not photo texture.
 c.fillStyle=dark;c.beginPath();c.moveTo(X-w*.223,Y-h*.01);c.bezierCurveTo(X-w*.26,Y-h*.16,X-w*.10,Y-h*.22,X+w*.07,Y-h*.18);c.bezierCurveTo(X+w*.22,Y-h*.17,X+w*.25,Y-h*.07,X+w*.20,Y-h*.018);c.bezierCurveTo(X+w*.08,Y-h*.10,X-w*.025,Y-h*.05,X-w*.10,Y-h*.08);c.quadraticCurveTo(X-w*.14,Y-h*.025,X-w*.223,Y-h*.01);c.closePath();c.fill();
 for(const side of [-1,1]){const ex=X+side*w*.083,ey=Y+h*.019;c.strokeStyle='#634337';c.lineWidth=2.1;c.beginPath();c.moveTo(ex-w*.045,ey-h*.045);c.quadraticCurveTo(ex,ey-h*.06,ex+w*.047,ey-h*.043);c.stroke();c.fillStyle='#fff7e7';c.beginPath();c.ellipse(ex,ey,w*.042,h*.024,0,0,T);c.fill();c.fillStyle='#3b2c2b';c.beginPath();c.ellipse(ex+w*.007,ey,w*.018,h*.021,0,0,T);c.fill();c.fillStyle='#fff5df';c.beginPath();c.arc(ex+w*.012,ey-h*.006,w*.007,0,T);c.fill();c.fillStyle='#d38578aa';c.beginPath();c.ellipse(X+side*w*.14,Y+h*.085,w*.036,h*.015,0,0,T);c.fill();}
 c.strokeStyle='#935b48';c.lineWidth=1.7;c.beginPath();c.moveTo(X,Y+h*.035);c.quadraticCurveTo(X-w*.015,Y+h*.072,X+w*.013,Y+h*.073);c.stroke();
 c.strokeStyle='#883e43';c.lineWidth=2.5;c.beginPath();c.moveTo(X-w*.063,Y+h*.104);c.quadraticCurveTo(X,Y+h*.147,X+w*.068,Y+h*.105);c.stroke();
 // Distinct decorative caps/bows and bands in colourful parade outfits.
 if(id%4===0){c.fillStyle=C;c.beginPath();c.ellipse(X,Y-h*.19,w*.277,h*.061,.12,0,T);c.fill();c.fillStyle='#f6d78e';c.fillRect(X-w*.20,Y-h*.205,w*.40,h*.032);}
 else if(id%4===1){c.fillStyle='#e7bc6c';c.fillRect(X-w*.218,Y-h*.12,w*.43,h*.035);c.fillStyle=C;c.beginPath();c.moveTo(X+w*.07,Y-h*.12);c.lineTo(X+w*.27,Y-h*.24);c.lineTo(X+w*.25,Y-h*.09);c.closePath();c.fill();}
 else if(id%4===2){c.fillStyle=C;c.beginPath();c.ellipse(X-w*.10,Y-h*.21,w*.13,h*.07,-.25,0,T);c.fill();c.beginPath();c.ellipse(X+w*.11,Y-h*.21,w*.13,h*.07,.25,0,T);c.fill();c.fillStyle='#e7bf66';c.beginPath();c.arc(X,Y-h*.21,w*.046,0,T);c.fill();}
 else{c.fillStyle=C;c.beginPath();c.moveTo(X-w*.24,Y-h*.13);c.quadraticCurveTo(X-w*.12,Y-h*.33,X+w*.18,Y-h*.22);c.lineTo(X+w*.24,Y-h*.13);c.closePath();c.fill();c.fillStyle='#e7c27b';c.fillRect(X-w*.21,Y-h*.14,w*.42,h*.03);}
}
function worldMap(c,w,h){
 const R=seeded(61033);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#85c7da');g.addColorStop(.55,'#4d9dc7');g.addColorStop(1,'#4190b9');c.fillStyle=g;c.fillRect(0,0,w,h);
 // Recognisable simplified continental coastlines with playful pastel colour
 // fields. This is an independently hand-drawn decorative map.
 const continents=[
  {c:'#a4c78f',p:[[.055,.20],[.11,.12],[.16,.18],[.19,.15],[.24,.23],[.225,.34],[.194,.37],[.182,.48],[.16,.52],[.143,.47],[.126,.45],[.109,.37],[.085,.34],[.06,.28]]},
  {c:'#e2b37e',p:[[.155,.53],[.193,.50],[.222,.56],[.250,.63],[.246,.71],[.220,.80],[.200,.92],[.178,.87],[.168,.76],[.155,.69]]},
  {c:'#c6aa89',p:[[.25,.09],[.30,.06],[.334,.11],[.306,.19],[.275,.23],[.247,.16]]},
  {c:'#dfbd91',p:[[.405,.25],[.445,.21],[.473,.25],[.491,.31],[.47,.35],[.434,.36],[.42,.32]]},
  {c:'#c89aaf',p:[[.415,.38],[.466,.35],[.504,.41],[.533,.49],[.502,.57],[.477,.74],[.446,.72],[.428,.62],[.41,.50]]},
  {c:'#b5c595',p:[[.476,.17],[.534,.13],[.575,.16],[.619,.12],[.67,.17],[.727,.17],[.758,.23],[.814,.26],[.829,.36],[.793,.39],[.76,.35],[.722,.43],[.691,.45],[.668,.54],[.624,.54],[.596,.42],[.559,.39],[.52,.35],[.485,.32]]},
  {c:'#e6b88e',p:[[.752,.67],[.792,.62],[.833,.66],[.859,.76],[.813,.83],[.765,.78]]},
  {c:'#d9d5c2',p:[[.06,.93],[.15,.96],[.28,.93],[.42,.96],[.56,.93],[.70,.96],[.85,.93],[.97,.97],[1,1],[0,1]]}
 ];
 for(const {c:C,p} of continents){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x*w,y*h):c.moveTo(x*w,y*h));c.closePath();c.fillStyle=C;c.fill();c.strokeStyle='#e7e6c7';c.lineWidth=2.8;c.stroke();c.save();c.clip();for(let i=0;i<14;i++){let x=R()*w,y=R()*h;let g=c.createRadialGradient(x,y,0,x,y,70);g.addColorStop(0,'#fff3d82b');g.addColorStop(1,'#fff3d800');c.fillStyle=g;c.fillRect(x-70,y-70,140,140);}c.restore();}
 c.strokeStyle='#d2e3da77';c.lineWidth=1.4;for(let j=0;j<12;j++){c.beginPath();c.moveTo(j*w/12,0);c.lineTo(j*w/12,h);c.stroke();}for(let j=1;j<8;j++){c.beginPath();c.moveTo(0,j*h/8);c.lineTo(w,j*h/8);c.stroke();}
}
export function buildSmallWorldArrivalGlobe(scene,parent,g,G,createBuilder){
 const B=BABYLON,root=new B.TransformNode('small-world-globe-monument',scene);root.parent=parent;root.position.set(G.x,0,G.z);const d=createBuilder(scene,root,'small-world-globe-'),{compact}=d;
 d.cyl('stone',0,.16,0,G.r,.25,48);d.cyl('cream',0,.31,0,G.r-.025,.12,48);d.cyl('water',0,.38,0,G.r-.14,.035,48);
 const map=d.mats.map=d.paint('domed-world-map',1024,512,worldMap,{glow:.17});map.backFaceCulling=false;
 // Low globe dome rises naturally from its circular stone basin, matching
 // the real Paris landmark and leaving the exact outer collision untouched.
 const R=2.83,H=1.77,base=.37;
 d.surface('map',compact?32:54,compact?16:26,(u,v)=>{const a=u*T,b=v*PI/2;return [R*Math.sin(b)*Math.cos(a),base+H*Math.cos(b),R*Math.sin(b)*Math.sin(a)];});
 // Cast teal railing around the actual monument footprint: overlapping
 // circular accents and graceful gold finials instead of a toy flower ring.
 const N=compact?23:56,rail=G.r-.16;for(let i=0;i<N;i++){const a=i*T/N,b=(i+1)*T/N,A=[rail*Math.cos(a),.59,rail*Math.sin(a)],C=[rail*Math.cos(b),.59,rail*Math.sin(b)];d.rod('teal',A,C,.035,6);if(i%2===0)d.rod('teal',[A[0],.35,A[2]],[A[0],.62,A[2]],.023,6);}
 for(let i=0;i<(compact?12:24);i++){const a=i*T/(compact?12:24),X=rail*Math.cos(a),Z=rail*Math.sin(a),tx=-Math.sin(a),tz=Math.cos(a);d.rod('teal',[X-tx*.10,.39,Z-tz*.10],[X+tx*.10,.57,Z+tz*.10],.020,5);d.rod('teal',[X+tx*.10,.39,Z+tz*.10],[X-tx*.10,.57,Z-tz*.10],.020,5);}
 // Curved golden plank boat on the dome, oriented bow toward the arrival
 // plaza. Genuine lofted hull profile and raised gunwale, not a box.
 const hull=d.mats.boatWood=d.paint('golden-carved-planks',512,320,(c,w,h)=>{const R=seeded(11983);c.fillStyle='#c38230';c.fillRect(0,0,w,h);for(let j=0;j<8;j++){const y=j*h/8,g=c.createLinearGradient(0,y,0,y+h/8);g.addColorStop(0,'#edba53');g.addColorStop(.34,'#d8a342');g.addColorStop(1,'#a86d2c');c.fillStyle=g;c.fillRect(0,y,w,h/8-1.4);c.strokeStyle='#9d622c';c.lineWidth=2;c.beginPath();c.moveTo(0,y+h/8-1);c.lineTo(w,y+h/8-1);c.stroke();for(let k=0;k<6;k++){const Y=y+4+R()*(h/8-8);c.strokeStyle=k%2?'#7b492833':'#f6d58d55';c.lineWidth=.7+R()*1.3;c.beginPath();c.moveTo(0,Y);c.bezierCurveTo(w*.25,Y+(R()-.5)*14,w*.70,Y+(R()-.5)*17,w,Y);c.stroke();}}},{glow:.09});hull.backFaceCulling=false;
 function hullPoint(u,v,side){const zz=-1.12+2.28*u,b=Math.max(.03,Math.sin(PI*u)**.65),W=1.04*b*(.25+.75*v**.72),rise=.22*u**7+.11*(1-u)**5;return [side*W,2.05+v*.84+rise,zz];}
 for(const side of [-1,1]){
  d.surface('boatWood',compact?20:34,compact?8:13,(u,v)=>hullPoint(u,v,side));
  for(const v of [.17,.37,.57,.78,1]){const count=compact?18:30;for(let i=0;i<count;i++)d.rod(v===1?'goldLight':'gold',hullPoint(i/count,v,side),hullPoint((i+1)/count,v,side),v===1?.043:.019,6);}
 }
 d.box('goldDark',0,2.87,-.08,1.65,.10,1.74);d.box('goldLight',0,2.93,-.05,1.67,.041,1.74);
 d.rod('goldDark',[0,2.11,1.17],[0,3.11,1.17],.055,10);d.rod('goldLight',[0,2.12,1.195],[0,3.16,1.195],.035,8);
 // Actual monument uses colourful illustrated standees; give them real
 // orthogonal layers and a sculpted wood edge rather than mannequin tubes.
 const fig=[[-.66,3.32,.47,0],[-.23,3.39,.58,1],[.23,3.30,.60,2],[.66,3.35,.42,3],[-.55,3.68,-.23,4],[-.08,3.74,-.30,5],[.42,3.68,-.28,6],[-.04,3.41,-.70,7]];
 const visibleFigures=compact?fig.filter((v,i)=>[0,1,2,4,5].includes(i)):fig;for(const [X,Y,Z,i] of visibleFigures){
  const M=d.paint('painted-parade-child-'+i,160,224,(c,w,h)=>faceArt(c,w,h,i),{alpha:true,glow:.13});M.backFaceCulling=false;
  d.plane('arrival-child-front-'+i,X,Y,Z,.53,.80,PI,M);d.plane('arrival-child-back-'+i,X,Y,Z-.028,.53,.80,0,M);
 }
 // Central stacked title flags and a ring of welcoming multilingual flags.
 // Physical wave surfaces are static sculptural fabric (not expensive
 // animations), with custom lettering. All mast bases remain inside r3.15.
 function flag(title,color,x,y,z,w,h,yaw=PI){
  const M=d.paint('arrival-banner-'+title.replace(/[^a-z]/gi,'')+Math.round(y*10)+Math.round(x*10),384,160,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle=color;c.beginPath();c.moveTo(0,12);c.quadraticCurveTo(W*.38,-1,W*.65,14);c.quadraticCurveTo(W*.84,28,W,12);c.lineTo(W*.90,H*.52);c.lineTo(W,H-13);c.quadraticCurveTo(W*.74,H-3,W*.58,H-15);c.quadraticCurveTo(W*.28,H-26,0,H-10);c.closePath();c.fill();c.strokeStyle='#e9cb83';c.lineWidth=3;c.stroke();c.fillStyle='#fff2c8';c.font='bold '+Math.round(title.length>8?35:48)+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(title,W*.48,H*.49,W*.80);},{alpha:true,glow:.12});
  const key='flag'+Object.keys(d.mats).length;d.mats[key]=M;const a=Math.cos(yaw),b=Math.sin(yaw);
  d.surface(key,compact?6:10,3,(u,v)=>{const wave=.067*Math.sin(u*T*1.1)*u;return [x+a*w*u-b*wave,y+h*(v-.5)+.042*Math.sin(T*u),z+b*w*u+a*wave];});
 }
 const mastX=-.06,mastZ=-.26;d.rod('gold',[mastX,2.91,mastZ],[mastX,6.30,mastZ],.036,9);d.ball('goldLight',mastX,6.35,mastZ,.071,.085,.071);
 for(const [title,color,y,w] of [["it's",'#dda456',6.05,1.14],['a','#dd875f',5.65,.88],['small','#b95b89',5.16,1.55],['world!','#785eac',4.70,1.86],['Bienvenue','#4c9ba1',4.18,1.55]])flag(title,color,mastX,y,mastZ,w,.43);
 const labels=[['Bonjour','#bf698a'],['Hallo','#8b81b7'],['Welcome','#527cba'],['Hola','#d08a5d'],['Ciao','#67a78c'],['Hej','#bd8d6b'],['Bienvenue','#518fa9']];
 const visibleLabels=compact?labels.filter((v,i)=>i%2===0):labels;for(let i=0;i<visibleLabels.length;i++){const a=i*T/visibleLabels.length+.34,X=2.54*Math.cos(a),Z=2.54*Math.sin(a),h=3.22+(i%3)*.18;d.rod('gold',[X,.49,Z],[X,h+.35,Z],.027,6);d.ball('goldLight',X,h+.39,Z,.048,.06,.048);const yaw=a+PI/2;flag(visibleLabels[i][0],visibleLabels[i][1],X,h,Z,.87,.38,yaw);}
 const stats=d.finish();root.metadata={authored:true,realParisGlobe:true,domed:true,boat:true,children:visibleFigures.length,flags:visibleLabels.length+5,...stats};return root;
}
