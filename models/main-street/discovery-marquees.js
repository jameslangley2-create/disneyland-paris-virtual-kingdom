// Original period sign lettering and scrollwork modelled from the two
// supplied Disneyland Paris references. Neither photograph is embedded.
// All coordinates share the physical board silhouette, border and bulb path.
import {isLowMemoryScene} from '../graphics/low-memory-textures.js?v=1';

const W=1024,H=448;
const dark={
  top:[[18,405],[43,373],[59,310],[103,260],[192,201],[223,141],[268,133],[302,129],[360,86],[425,51],[480,43],[493,25],[503,18],[512,16],[521,18],[531,25],[544,43],[599,51],[664,86],[722,129],[756,133],[801,141],[832,201],[921,260],[965,310],[981,373],[1006,405]],
  bottom:[[18,405],[98,416],[190,394],[310,370],[420,347],[512,342],[604,347],[714,370],[834,394],[926,416],[1006,405]],
  width:7.25,height:2.67,base:5.27,board:'#55301e',edge:'#b97d47'
};
const cream={
  top:[[12,393],[62,389],[91,350],[113,340],[136,350],[164,282],[205,278],[205,241],[307,241],[319,218],[351,218],[351,173],[385,173],[430,146],[479,120],[512,114],[545,120],[594,146],[639,173],[673,173],[673,218],[705,218],[717,241],[819,241],[819,278],[860,282],[888,350],[911,340],[933,350],[962,389],[1012,393]],
  bottom:[[12,393],[12,418],[1012,418],[1012,393]],
  width:8.08,height:2.58,base:5.20,board:'#eac2a6',edge:'#b97e5a'
};
function sample(points,x,probe=x){
 for(let i=1;i<points.length;i++){if(probe<points[i][0]&&probe>=points[i-1][0]){const [a,b]=points[i-1],[c,d]=points[i];return c===a?d:b+(d-b)*(x-a)/(c-a)}}
 return points.at(-1)[1];
}
function outline(c,s){
 c.beginPath();s.top.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 [...s.bottom].reverse().forEach(([x,y])=>c.lineTo(x,y));c.closePath();
}
function scroll(c,x,y,mirror,scale,color,weight=4){
 c.save();c.translate(x,y);c.scale(mirror*scale,scale);
 c.beginPath();for(let i=0;i<66;i++){let t=i/65,a=(-.3+2.1*t)*Math.PI,r=34*(1-t)+3;i?c.lineTo(r*Math.cos(a),r*Math.sin(a)):c.moveTo(r*Math.cos(a),r*Math.sin(a));}
 c.strokeStyle=color;c.lineWidth=weight;c.lineCap='round';c.stroke();c.restore();
}
function letters(c,text,{y,rise,font,size,spacing,fill,stroke,shadow,weight=3}){
 c.font='bold '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';const xs=text.split('');
 const widths=xs.map(l=>c.measureText(l).width),total=widths.reduce((a,b)=>a+b,0)+spacing*(xs.length-1);
 let x=512-total/2;
 for(let i=0;i<xs.length;i++){
  x+=widths[i]/2;const k=(x-512)/(total*.5),sy=y+rise*k*k;
  c.save();c.translate(x,sy);c.rotate(k*.16);
  c.fillStyle=shadow;c.fillText(xs[i],3,5);c.lineWidth=weight;c.strokeStyle=stroke;c.strokeText(xs[i],0,0);c.fillStyle=fill;c.fillText(xs[i],0,0);
  c.restore();x+=widths[i]/2+spacing;
 }
}
function paint(c,w,h,s,illuminated){
 c.save();c.scale(w/W,h/H);outline(c,s);c.clip();
 const g=c.createLinearGradient(0,0,0,H);
 if(illuminated){g.addColorStop(0,'#623a24');g.addColorStop(.5,'#42291c');g.addColorStop(1,'#694122');}
 else {g.addColorStop(0,'#f0cdb4');g.addColorStop(.55,'#ecd1b7');g.addColorStop(1,'#d6a17e');}
 c.fillStyle=g;c.fillRect(0,0,W,H);
 if(illuminated){
  // Perforated dark bronze sign face, as in the illuminated reference.
  c.strokeStyle='#88603a';c.lineWidth=.62;
  for(let i=-H;i<W;i+=12){c.beginPath();c.moveTo(i,0);c.lineTo(i+H,H);c.stroke();c.beginPath();c.moveTo(i,0);c.lineTo(i-H,H);c.stroke();}
 }
 outline(c,s);c.strokeStyle=illuminated?'#b77d45':'#946746';c.lineWidth=23;c.stroke();
 outline(c,s);c.strokeStyle=illuminated?'#e3ad71':'#e9bd94';c.lineWidth=12;c.stroke();
 outline(c,s);c.strokeStyle=illuminated?'#7a4829':'#875e42';c.lineWidth=3;c.stroke();
 if(illuminated){
  letters(c,'DISCOVERY',{y:161,rise:23,font:'Georgia',size:76,spacing:8,fill:'#fff5d3',stroke:'#a7ad85',shadow:'#192b1d',weight:3});
  letters(c,'ARCADE',{y:268,rise:36,font:'Georgia',size:126,spacing:9,fill:'#fff7d9',stroke:'#a4b19a',shadow:'#244a34',weight:4});
  for(const m of [-1,1]){
   scroll(c,512+m*389,370,m,1.13,'#d89f68',8);scroll(c,512+m*250,145,-m,.60,'#d8a56c',7);
   scroll(c,512+m*34,58,m,.58,'#dba46a',7);
  }
 }else{
  letters(c,'DISCOVERY',{y:222,rise:13,font:'Georgia',size:56,spacing:2,fill:'#bd6854',stroke:'#eed7c4',shadow:'#925139',weight:3});
  letters(c,'ARCADE',{y:354,rise:0,font:'Georgia',size:87,spacing:21,fill:'#4a766c',stroke:'#e9dec8',shadow:'#ae9474',weight:4});
  c.strokeStyle='#ba8e69';c.lineWidth=4;c.strokeRect(163,285,698,109);
  for(const m of [-1,1]){
   scroll(c,512+m*381,365,m,.86,'#b68561',5);scroll(c,512+m*230,258,m,.66,'#b18769',4);
   scroll(c,512+m*41,265,m,.55,'#b18769',4);
   c.beginPath();c.arc(512+m*333,348,10,0,Math.PI*2);c.fillStyle='#bd7462';c.fill();c.strokeStyle='#976f52';c.stroke();
  }
  c.beginPath();c.arc(512,263,11,0,Math.PI*2);c.fillStyle='#c97d62';c.fill();c.stroke();
 }
 c.restore();
}
function spacedPath(points,spacing){
 const result=[];let carry=spacing*.5;
 for(let i=1;i<points.length;i++){const [ax,ay]=points[i-1],[bx,by]=points[i],l=Math.hypot(bx-ax,by-ay);if(!l)continue;
  while(carry<l){let t=carry/l;result.push([ax+(bx-ax)*t,ay+(by-ay)*t]);carry+=spacing;}carry-=l;
 }return result;
}
export function addDiscoveryMarquee(scene,d,mat,C,z,north){
 const B=BABYLON,s=north?dark:cream,key='discovery-'+(north?'illuminated':'cream')+'-marquee';
 const compact=isLowMemoryScene(scene),tex=d.texture(key+'-lettering',compact?512:1024,compact?224:448,(c,w,h)=>paint(c,w,h,s,north));
 const m=mat[key]=new B.StandardMaterial(key,scene);m.diffuseTexture=tex;m.specularColor.set(.10,.09,.08);m.emissiveColor=B.Color3.FromHexString(north?'#594734':'#3e342c');m.backFaceCulling=false;
 const direction=north?1:-1,frontZ=z+direction*.48,backZ=z+direction*.34;
 const p=(x,y,depth)=>[C-direction*(x-W/2)*s.width/W,s.base+(H-y)*s.height/H,depth];
 const cuts=[...new Set([s.top[0][0],...s.top.map(a=>a[0]),...s.bottom.map(a=>a[0]),s.top.at(-1)[0]])].sort((a,b)=>a-b);
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],b=cuts[i],mid=(a+b)/2,ta=sample(s.top,a,mid),tb=sample(s.top,b,mid),ba=sample(s.bottom,a,mid),bb=sample(s.bottom,b,mid);
  d.quad(key,[p(a,ba,frontZ),p(b,bb,frontZ),p(b,tb,frontZ),p(a,ta,frontZ)],[a/W,1-ba/H,b/W,1-bb/H,b/W,1-tb/H,a/W,1-ta/H]);

 }
 // Real relief brass border following curved profile, no runtime lights.
 const border=[...s.top,...s.bottom.slice().reverse(),s.top[0]];
 for(let i=1;i<border.length;i++){
  d.quad(north?'bronze':'wood',[p(...border[i-1],frontZ),p(...border[i],frontZ),p(...border[i],backZ),p(...border[i-1],backZ)]);
  d.rod(north?'bronze':'gold',p(...border[i-1],frontZ+.008*direction),p(...border[i],frontZ+.008*direction),.033,5);
 }
 const bulbs=north?spacedPath(border,17):[];
 if(north)for(const [cx,cy,mirror,scale] of [[123,370,-1,1.13],[901,370,1,1.13],[262,145,1,.60],[762,145,-1,.60],[478,58,-1,.58],[546,58,1,.58]]){
  const coil=[];for(let j=0;j<=26;j++){let t=j/26,a=(-.3+2.1*t)*Math.PI,r=34*(1-t)+3;coil.push([cx+mirror*scale*r*Math.cos(a),cy+scale*r*Math.sin(a)]);}
  for(let j=1;j<coil.length;j++)d.rod('bronze',p(...coil[j-1],frontZ+.027*direction),p(...coil[j],frontZ+.027*direction),.036,5);
  bulbs.push(...spacedPath(coil,20));
 }
 for(const [x,y] of bulbs){const [a,b,c]=p(x,y,frontZ+.05*direction);d.sphere('bulb',a,b,c,.045);}
 if(!north){d.box('greenDark',C,5.32,frontZ,8.43,.10,.23);d.box('gold',C,5.39,frontZ+.07*direction,8.20,.035,.08);}
 return {face:north?'town-square':'central-plaza',key,bulbs:bulbs.length,width:s.width,height:s.height,base:s.base};
}
