// Local, non-identifying Fireworks head portraits. Demonstration guests use
// exact crops of the game's existing rendered avatar previews. For a real
// roster, only the public cosmetic look is used: no account data or remote
// image URL is accepted. A caller may provide a cached actual mesh portrait
// renderer; the safe vector fallback keeps the 8-second standings responsive
// even on devices that cannot allocate another WebGL context.
const NS='http://www.w3.org/2000/svg';
const demoKeys=Object.freeze({self:'you',pixie:'pixie',keeper:'keeper',starlight:'starlight',blue:'blue',mickey:'mickey'});
const allowedColor=(c,f)=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:f;
const style=(s)=>typeof s==='string'?s.toLowerCase().slice(0,32):'';
const irisColors={brown:'#795144',hazel:'#9b8250',blue:'#4391b9',green:'#5f9b7f',grey:'#8a9aab'};
const rgb=(c)=>[1,3,5].map(n=>parseInt(c.slice(n,n+2),16));
const blend=(c,t,a)=>'#'+rgb(c).map((v,i)=>Math.round(v+(rgb(t)[i]-v)*a).toString(16).padStart(2,'0')).join('');
let serial=0;
function vector(look={}){
 const skin=allowedColor(look.skin,'#e5b78f'),hair=allowedColor(look.hair,'#543c33'),shirt=allowedColor(look.outfit,'#294d75'),eye=irisColors[style(look.eyes)]||irisColors.hazel;
 const hairStyle=style(look.hairStyle),face=style(look.face),hat=style(look.hat),glasses=style(look.glasses),beard=style(look.beard),long=/long|waves|ponytail|bob/.test(hairStyle),curly=/curly|curls/.test(hairStyle);
 const s=(tag,attrs)=>{const a=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);return a;};
 const svg=s('svg',{viewBox:'0 0 112 112',class:'fw-v4-portrait-vector','aria-hidden':'true'});
 const id='fwp'+(++serial),g=s('defs',{});
 for(const [name,first,second] of [['skin',blend(skin,'#fff4d9',.24),blend(skin,'#5f302a',.25)],['hair',blend(hair,'#f6dfbd',.20),blend(hair,'#160d16',.42)],['shirt',blend(shirt,'#fff4d9',.15),blend(shirt,'#060b19',.35)]]){
  const grad=s('linearGradient',{id:id+name,x1:'18%',x2:'90%',y1:'0%',y2:'100%'});grad.append(s('stop',{offset:'0','stop-color':first}),s('stop',{offset:'1','stop-color':second}));g.append(grad);
 }
 svg.append(g);
 const p=(d,fill,more={})=>s('path',{d,fill,...more}),e=(cx,cy,rx,ry,fill,more={})=>s('ellipse',{cx,cy,rx,ry,fill,...more}),ref=n=>'url(#'+id+n+')';
 svg.append(s('rect',{width:112,height:112,fill:'#345366'}));
 if(long&&hairStyle!=='bald')svg.append(p('M26 86Q10 73 16 36Q20 6 56 7Q95 7 96 43Q104 72 91 88Z',ref('hair')));
 svg.append(p('M5 112Q6 93 26 90L45 85H67L86 90Q106 93 107 112Z',ref('shirt')),p('M44 73H68V91Q56 102 44 91Z',ref('skin')),p('M38 88Q56 95 74 88L77 96Q56 104 35 96Z','#d4e0e0'));
 svg.append(e(27,56,5.5,9,blend(skin,'#74443b',.14)),e(85,56,5.5,9,blend(skin,'#74443b',.14)));
 const jaw=face==='angular'||face==='heroic'||face==='adventurer'?'Q76 81 56 83Q36 81 30 65':face==='heart'?'Q66 83 56 86Q46 83 30 65':'Q77 83 56 84Q35 83 30 65';
 svg.append(p('M29 36Q29 14 56 12Q83 14 83 36L83 57Q82 66 77 72'+jaw+'L28 57Z',ref('skin')));
 if(hairStyle!=='bald'){
  if(hairStyle==='buzz cut')svg.append(p('M28 37Q17 18 39 10Q64 0 85 18L85 37Q79 22 56 22Q39 20 28 37Z',ref('hair')));
  else if(long)svg.append(p('M25 53Q9 33 25 16Q40 1 61 10Q91 1 97 35Q95 56 86 63L79 35Q73 20 58 24Q41 30 31 44L32 71Q20 76 18 55Z',ref('hair')));
  else if(curly){for(let i=0;i<10;i++){const x=28+i*6.1,y=17+Math.sin(i*2.7)*4;svg.append(e(x,y,10,9,ref('hair')));}svg.append(p('M19 39Q15 22 28 20Q47 11 60 18Q87 12 94 34L86 45Q76 28 58 28Q36 25 28 45Z',ref('hair')));}
  else svg.append(p('M21 41Q10 15 33 10Q55-4 76 8Q99 14 94 42L86 46Q78 29 72 24Q57 31 46 24Q30 30 27 46Z',ref('hair')));
  if(/bun/.test(hairStyle))svg.append(e(85,17,12,12,ref('hair')));
 }
 const brow=blend(hair,'#211513',.3),mouth=blend(skin,'#713f39',.64);
 svg.append(p('M34 43Q42 38 49 42M63 42Q71 38 78 43','none',{stroke:brow,'stroke-width':2.8,'stroke-linecap':'round'}));
 for(const x of [42,70]){
  svg.append(e(x,50,7,5.3,'#fff7ec'),e(x,50,3.7,4.7,eye),e(x,50,2.1,3.1,'#192334'),e(x-1,48.5,.9,1.2,'#fff'));
 }
 svg.append(p('M56 49Q53 57 55 60L58 61','none',{stroke:blend(skin,'#714b3b',.5),'stroke-width':1.6,'stroke-linecap':'round'}),p('M43 66Q56 73 69 66','none',{stroke:mouth,'stroke-width':2.2,'stroke-linecap':'round'}));
 if(beard&&beard!=='none'&&beard!=='stubble')svg.append(p('M29 60Q35 79 56 84Q77 79 83 60L75 72Q57 79 37 72Z',ref('hair'),{opacity:'.94'}));
 if(glasses&&glasses!=='none'){
  const opacity=glasses==='sunglasses'?'.65':'.12';for(const x of [42,70])svg.append(s('rect',{x:x-11,y:43,width:22,height:14,rx:glasses==='square'?3:7,fill:'#243144','fill-opacity':opacity,stroke:'#344356','stroke-width':2}));svg.append(p('M53 48Q56 45 59 48','none',{stroke:'#344356','stroke-width':2}));
 }
 if(hat&&hat!=='none'){
  if(hat.includes('ears'))svg.append(e(26,15,13,13,'#222c40'),e(86,15,13,13,'#222c40'),p('M24 31Q56 17 88 31','none',{stroke:'#222c40','stroke-width':6}));
  else if(hat.includes('tricorn'))svg.append(p('M8 15L37 22Q56-1 75 22L104 15L92 32Q56 40 20 32Z','#392d32',{stroke:'#d4b471','stroke-width':'2'}));
  else if(hat.includes('champion'))svg.append(p('M22 27L33 4Q44 1 56 13Q68 1 79 4L90 27Q56 34 22 27Z','#4b356b',{stroke:'#f3cc80','stroke-width':'2'}),e(56,18,5,5,'#f8d583'));
  else svg.append(p('M24 27Q23 6 45 3Q70 0 83 20L88 27Q70 35 24 27Z',hat.includes('red')?'#b74342':hat.includes('green')?'#39755e':'#344a68'),p('M63 24Q102 22 101 29Q92 36 65 32Z','#435979'));
 }
 return svg;
}
export function makeFireworksPortrait(player,{allowDemo=false,getActualPortrait=null}={}){
 const holder=document.createElement('span');holder.className='fw-v4-portrait';holder.setAttribute('aria-label',(player?.isSelf?'Your':'Player')+' avatar head');
 const key=allowDemo?demoKeys[player?.demoKey]:null;
 const createImage=(source)=>{const im=document.createElement('img');im.alt='';im.width=112;im.height=112;im.decoding='async';im.src=source;return im;};
 if(key){
  const pic=createImage(new URL('./v4-portraits/'+key+'.webp',import.meta.url).href);
  pic.addEventListener('error',()=>holder.replaceChildren(vector(player?.look)),{once:true});holder.append(pic);
 }else{
  holder.append(vector(player?.look));
  // The dependency must return an already-cached local mesh render, not an
  // external URL. Never fetch untrusted profile strings or await GPU rendering
  // during a timed standings screen. Use a fallback when unavailable.
  if(typeof getActualPortrait==='function'){
   try{const src=getActualPortrait(player?.look);if(typeof src==='string'&&/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(src)&&src.length<120000)holder.replaceChildren(createImage(src));}catch{}
  }
 }
 return holder;
}
