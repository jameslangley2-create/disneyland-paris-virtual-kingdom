// Refurbished Disney Village, reference-led authored meshes. All displays
// remain opaque closed scenery and all geometry fits the shared footprint.
import {villageBuildings} from './layout.js?v=1';
import {beginVirtualTexture,isLowMemoryScene} from '../graphics/low-memory-textures.js?v=1';
export function buildDisneyVillage(scene,shadows){
 const B=BABYLON,V=B.Vector3,Q=B.Quaternion,root=new B.TransformNode('disney-village-architecture',scene),compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches;
 const groups=new Map(),mats={},cache=new Map(),cylCache=new Map(),unit=B.VertexData.CreateBox({size:1}),sphere=B.VertexData.CreateSphere({diameter:1,segments:compact?5:8}),zero=Q.Identity();
 function mat(k,texture=null,emissive=null){const m=new B.StandardMaterial('village-'+k,scene);m.diffuseColor.set(1,1,1);m.specularColor.set(.055,.055,.055);if(k==='metal'||k==='glass'){m.specularColor.set(.27,.29,.29);m.specularPower=45;}if(texture)m.diffuseTexture=texture;if(emissive)m.emissiveColor.set(...emissive);mats[k]=m;return m;}
 let seed=8375;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function texture(k,n=256){const t=new B.DynamicTexture('village-original-'+k,n,scene,true),c=t.getContext();c.fillStyle='#c8c1b7';c.fillRect(0,0,n,n);
  if(k==='brick'){for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const x=i*n/8+(j%2)*n/16,y=j*n/16,l=207+Math.floor(rnd()*36);c.fillStyle='rgb('+l+','+(l-3)+','+(l-7)+')';c.fillRect(x+1,y+1,n/8-2,n/16-2);c.fillStyle='rgba(255,243,222,.16)';c.fillRect(x+2,y+2,n/8-4,1);c.fillStyle='rgba(62,44,37,.12)';c.fillRect(x+1,y+n/16-2,n/8-2,1);}}
  else if(k==='wood'){c.fillStyle='#ddd3bd';c.fillRect(0,0,n,n);for(let i=0;i<n;i+=7){c.strokeStyle='rgba(84,57,40,'+(.04+rnd()*.12)+')';c.beginPath();c.moveTo(i,0);c.bezierCurveTo(i+5,rnd()*n,i-4,rnd()*n,i+2,n);c.stroke();}}
  else if(k==='stone'){c.fillStyle='#e2dfd5';c.fillRect(0,0,n,n);for(let i=0;i<1500;i++){let l=Math.floor(170+rnd()*75);c.fillStyle='rgba('+l+','+(l-1)+','+(l-5)+',.13)';c.fillRect(rnd()*n,rnd()*n,1+rnd()*2,1+rnd()*2);}}
  else if(k==='terrazzo'){c.fillStyle='#e0d4c1';c.fillRect(0,0,n,n);for(let i=0;i<650;i++){c.fillStyle=['#8e7364','#a09788','#c4ad89','#5b6863'][i%4];c.globalAlpha=.16+rnd()*.35;let x=rnd()*n,y=rnd()*n,r=1+rnd()*3;c.fillRect(x,y,r,r*.7);}c.globalAlpha=1;}
  else if(k==='glass'){let g=c.createLinearGradient(0,0,n,n);g.addColorStop(0,'#d0e6e5');g.addColorStop(.42,'#7fa4b1');g.addColorStop(.86,'#395868');g.addColorStop(1,'#7c969c');c.fillStyle=g;c.fillRect(0,0,n,n);c.fillStyle='rgba(236,247,243,.24)';c.beginPath();c.moveTo(n*.22,0);c.lineTo(n*.37,0);c.lineTo(n*.09,n);c.lineTo(0,n);c.closePath();c.fill();}
  t.update();t.anisotropicFilteringLevel=compact?2:4;return t;}
 mat('plain');mat('metal');mat('brick',texture('brick'));mat('wood',texture('wood'));mat('stone',texture('stone',128));mat('terrazzo',texture('terrazzo',128));mat('glass',texture('glass',128));mat('light',null,[.34,.25,.15]);mat('tealLight',null,[.10,.35,.32]);mat('redLight',null,[.34,.10,.11]);
 // Texture atlases are original type-only signs, abstract commissioned-style
 // upper façade artwork and seven individually illustrated interior displays.
 const ids=['world','style','glamour','deco','casa','lego','wonders'],signs={
  world:['WORLD OF DISNEY','THE DISNEY VILLAGE COLLECTION','#823b3f','#f9e7c5'],style:['DISNEY STYLE','FASHION & ACCESSORIES','#1d333b','#f1e8cf'],glamour:['DISNEY GLAMOUR','JEWELLERY & ACCESSORIES','#376e7c','#fff6df'],deco:['DECO BY DISNEY','ART · HOME · DESIGN','#365568','#f5e9d7'],
  casa:['CASA GIULIA','RISTORANTE ITALIANO','#536a52','#f2e4c6'],lego:['LEGO','BUILD · PLAY · IMAGINE','#b9433f','#fff4d5'],wonders:['DISNEY WONDERS','DISCOVER YOUR STORY','#254f72','#eaf2ee']
 };
 function atlas(name){const w=compact?1024:2048,h=compact?512:1024,paint=beginVirtualTexture(scene,'village-'+name,w,h,name==='signs'?768:640),tex=paint.texture,ctx=paint.ctx,cw=w/4,ch=h/2,regions={};return {w,h,tex,ctx,cw,ch,regions,cell(id,i,draw){const x=i%4*cw,y=Math.floor(i/4)*ch;ctx.save();ctx.translate(x,y);ctx.scale(cw/256,ch/256);draw(ctx);ctx.restore();regions[id]=[(x+2)/w,(y+2)/h,(x+cw-2)/w,(y+ch-2)/h];},finish(){paint.finish();tex.anisotropicFilteringLevel=isLowMemoryScene(scene)?1:compact?2:4;}};}
 const label=atlas('signs'),art=atlas('original-murals'),display=atlas('original-showcases');
 function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
 function ellipse(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();}
 function shape(c,pts,color){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=color;c.fill();}
 function light(c,x,y,r){const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'rgba(255,235,176,.75)');g.addColorStop(1,'rgba(255,230,170,0)');rect(c,x-r,y-r,r*2,r*2,g);}
 function mural(c,id){let palette;
  if(id==='style'){palette=['#d68d54','#267d93','#e4c88a','#29475c','#a44753','#f2dfc0'];rect(c,0,0,256,256,'#315b72');for(let i=0;i<11;i++){const x=(i%6)*48-16,y=Math.floor(i/6)*126+6;shape(c,[[x,y+77],[x+20,y+20],[x+51,y+3],[x+67,y+99],[x+28,y+125]],palette[i%6]);ellipse(c,x+23,y+42,15,22,palette[(i+3)%6]);}shape(c,[[0,235],[256,104],[256,146],[0,256]],'#e1b86f');}
  else if(id==='glamour'){palette=['#819ea3','#e0c99b','#c7d2d1','#687b84','#c3a66c','#e8e4d5'];rect(c,0,0,256,256,'#a9b9b8');for(let j=0;j<5;j++)for(let i=0;i<6;i++){const x=i*43,y=j*52,cc=palette[(j*7+i*3)%6];if((i+j)%3===0)shape(c,[[x+22,y],[x+43,y+26],[x+22,y+52],[x,y+26]],cc);else if((i+j)%3===1)ellipse(c,x+22,y+26,18,23,cc);else{shape(c,[[x,y+52],[x+22,y],[x+43,y+52]],cc);rect(c,x+18,y+24,7,18,'#d8c7a2');}}}
  else if(id==='deco'){rect(c,0,0,256,256,'#2b5c69');for(let i=0;i<12;i++){const x=20+i*24,y=36+Math.abs(Math.sin(i*1.17))*72;shape(c,[[x,y],[x-18,y+98],[x+17,y+98]],['#a3b881','#577d65','#d3af77'][i%3]);}ellipse(c,157,104,59,59,'#e5bf86');shape(c,[[0,211],[70,166],[128,211],[214,147],[256,212],[256,256],[0,256]],'#647bad');}
  else if(id==='wonders'){rect(c,0,0,256,256,'#214964');ellipse(c,195,70,51,51,'#dcb36a');shape(c,[[0,230],[79,140],[127,195],[189,102],[256,174],[256,256],[0,256]],'#6277a1');shape(c,[[0,230],[110,178],[256,229],[256,256],[0,256]],'#b8777b');for(let i=0;i<14;i++){const x=(i*53+19)%256,y=(i*29+11)%128;ellipse(c,x,y,2.2,2.2,'#f1e3c5');}for(let i=0;i<6;i++)rect(c,12+i*23,218-(i%3)*11,18,22+(i%3)*11,['#d79a62','#8fc0bc','#ead5a0'][i%3]);}
  else if(id==='lego'){rect(c,0,0,256,256,'#4486ae');for(let j=0;j<8;j++)for(let i=0;i<8;i++){const n=(i*3+j*5)%7;rect(c,i*32+1,j*32+1,30,30,['#d94e45','#e5bb53','#669d75','#416fa4','#d9dad1','#b7894f','#7093bc'][n]);ellipse(c,i*32+16,j*32+12,8,6,'rgba(255,255,245,.23)');}}
  else if(id==='casa'){rect(c,0,0,256,256,'#e5d7b7');for(let i=0;i<6;i++){const x=43*i;shape(c,[[x,256],[x+12,64],[x+22,34],[x+32,64],[x+43,256]],i%2?'#8d9e77':'#b77759');for(let j=0;j<5;j++)ellipse(c,x+21,59+j*38,12,6,'#e5d7b7');}}
  else{rect(c,0,0,256,256,'#376f71');for(let i=0;i<13;i++){const x=(i*53)%256,y=(i*31)%256;ellipse(c,x,y,3,3,'#e2cf9a');}ellipse(c,128,128,87,87,'#a96855');ellipse(c,128,128,75,75,'#4d8985');for(let j=0;j<5;j++)ellipse(c,128,128,14+j*14,73,'rgba(246,231,188,.08)');}
 }
 function vignette(c,id){
  const colors={world:['#775845','#534634','#c5a36d'],style:['#80756a','#3c4546','#ac9777'],glamour:['#c3b2a0','#6b6765','#cebc8a'],deco:['#998070','#564e50','#bea283'],casa:['#96765a','#52604d','#d6b38a'],lego:['#9a8d7d','#4d5660','#d4b56a'],wonders:['#8091a2','#4a5769','#b2af8f']},[wall,shadow,trim]=colors[id];
  const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#e3cba1');g.addColorStop(.33,wall);g.addColorStop(1,shadow);rect(c,0,0,256,256,g);
  shape(c,[[0,0],[31,29],[31,220],[0,256]],shadow);shape(c,[[256,0],[225,29],[225,220],[256,256]],shadow);
  shape(c,[[0,256],[33,207],[223,207],[256,256]],'#918172');for(let i=0;i<5;i++)shape(c,[[44+i*40,207],[45+i*40,207],[27+i*49,256],[25+i*49,256]],'rgba(52,43,36,.15)');
  for(let i=0;i<3;i++){light(c,62+i*65,28,74);ellipse(c,62+i*65,17,15,5,'#fff1c8');}
  const hue=['#8f4f4c','#60817d','#c8a06a','#7585a2','#a8aa88'];
  if(id==='casa'){
   for(let i=0;i<3;i++){const x=64+i*64,y=154+(i%2)*20;rect(c,x-3,48,6,60,'#593f31');ellipse(c,x,106,12,6,'#f2ce8f');ellipse(c,x,y,29,10,'#cda882');rect(c,x-2,y+4,4,70,'#544b44');rect(c,x-30,y+9,10,37,'#496956');rect(c,x+20,y+9,10,37,'#496956');ellipse(c,x-10,y-2,7,2,'#f1e5cf');ellipse(c,x+10,y-2,8,2,'#f1e5cf');}
  }else if(id==='style'){
   for(let i=0;i<3;i++){const x=65+i*63;ellipse(c,x,74,10,12,'#ccb495');shape(c,[[x-12,89],[x-25,101],[x-17,128],[x-12,122],[x-11,161],[x+11,161],[x+12,122],[x+17,128],[x+25,101],[x+12,89]],hue[i]);rect(c,x-10,160,8,55,'#524d49');rect(c,x+3,160,8,55,'#524d49');}
  }else if(id==='glamour'){
   for(let i=0;i<3;i++){const x=65+i*63,y=140+i%2*20;rect(c,x-24,y,48,62,'#b6ada2');rect(c,x-25,y-4,50,8,'#e7d2a1');shape(c,[[x-14,y-4],[x-9,y-35],[x+9,y-35],[x+14,y-4]],'#e8dccb');c.strokeStyle='#b99151';c.lineWidth=3;c.beginPath();c.arc(x,y-21,11,0,Math.PI);c.stroke();ellipse(c,x,y-10,4,4,'#d0ac65');}
  }else if(id==='deco'){
   for(let i=0;i<3;i++){const x=46+i*64,y=64+i%2*19;rect(c,x,y,56,76,'#554b42');rect(c,x+4,y+4,48,68,hue[i]);ellipse(c,x+31,y+30,13,15,'#d0b17a');shape(c,[[x+4,y+66],[x+28,y+40],[x+52,y+66]],'#406866');}
   rect(c,40,167,176,11,'#d0ab77');for(let i=0;i<4;i++){const x=63+i*43;shape(c,[[x-12,167],[x-8,143],[x+8,143],[x+12,167]],hue[i]);}
  }else{
   for(const y of [112,171,219]){
    rect(c,39,y,178,7,trim);rect(c,39,y+6,178,4,shadow);
    for(let i=0;i<5;i++){const x=43+i*34,h=22+(i%3)*9;if(id==='lego'){rect(c,x,y-h,29,h,hue[(i+y)%5]);ellipse(c,x+9,y-h,5,3,'#e5c98c');ellipse(c,x+20,y-h,5,3,'#e5c98c');}
     else{rect(c,x,y-h,27,h,hue[(i+y)%5]);rect(c,x+4,y-h+6,19,6,'#e5cf99');if(i%3===0){ellipse(c,x+14,y-h-5,9,8,hue[(i+y+2)%5]);}}}
   }
  }
  shape(c,[[20,0],[52,0],[0,120],[0,65]],'rgba(250,246,220,.15)');shape(c,[[208,0],[222,0],[104,256],[92,256]],'rgba(255,250,235,.13)');
 }
 for(let i=0;i<ids.length;i++){const id=ids[i],[title,sub,bg,fg]=signs[id];label.cell(id,i,c=>{rect(c,0,0,256,256,bg);c.strokeStyle='rgba(246,229,185,.55)';c.lineWidth=3;c.strokeRect(7,7,242,242);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold '+(id==='lego'?126:111)+'px '+(id==='world'||id==='casa'?'Georgia,serif':'system-ui,sans-serif');c.fillText(title,128,112,232);c.font='bold 30px system-ui,sans-serif';c.fillText(sub,128,198,232);});art.cell(id,i,c=>mural(c,id));display.cell(id,i,c=>vignette(c,id));}
 label.cell('closed',7,c=>{rect(c,0,0,256,256,'#e4d6b6');c.strokeStyle='#7c6b4c';c.lineWidth=5;c.strokeRect(8,8,240,240);c.fillStyle='#554c3b';c.textAlign='center';c.textBaseline='middle';c.font='bold 96px system-ui,sans-serif';c.fillText('CLOSED',128,104,225);c.font='bold 45px system-ui,sans-serif';c.fillText('COMING SOON',128,190,225);});
 label.finish();art.finish();display.finish();mat('sign',label.tex,[.16,.12,.07]);mat('art',art.tex,[.05,.05,.035]);mat('vitrine',display.tex,[.29,.22,.13]);
 const color=c=>{if(!cache.has(c))cache.set(c,B.Color3.FromHexString(c));return cache.get(c);};const bucket=k=>{if(!groups.has(k))groups.set(k,{p:[],n:[],uv:[],c:[],i:[]});return groups.get(k);};
 function append(k,src,at,sc,q,hue){const b=bucket(k),start=b.p.length/3,M=B.Matrix.FromQuaternionToRef(q,new B.Matrix()),p=new V(),n=new V(),out=new V(),col=color(hue);
  for(let j=0;j<src.positions.length;j+=3){p.set(src.positions[j]*sc[0],src.positions[j+1]*sc[1],src.positions[j+2]*sc[2]);V.TransformCoordinatesToRef(p,M,out);const x=out.x+at[0],y=out.y+at[1],z=out.z+at[2];b.p.push(x,y,z);n.set(src.normals[j]/sc[0],src.normals[j+1]/sc[1],src.normals[j+2]/sc[2]);V.TransformNormalToRef(n,M,out);out.normalize();b.n.push(out.x,out.y,out.z);if(['brick','stone','wood','terrazzo'].includes(k)){const u=Math.abs(out.x)>.55?z:x,v=Math.abs(out.y)>.65?z:y;b.uv.push(u/(k==='brick'?2.7:2.3),v/(k==='brick'?1.35:2.3));}else b.uv.push(src.uvs?.[j/3*2]??0,src.uvs?.[j/3*2+1]??0);b.c.push(col.r,col.g,col.b,1);}
  for(const i of src.indices)b.i.push(start+i);
 }
 function frame(b){const yaw=b.side>0?Math.PI:0,s=Math.sin(yaw),c=Math.cos(yaw),z=b.z-b.side*(b.halfD-.95);return {yaw,s,c,q:Q.RotationAxis(B.Axis.Y,yaw),at:(u,y,d)=>[b.x+c*u+s*d,y,z-s*u+c*d]};}
 function box(f,k,hue,u,y,d,w,h,dep){append(k,unit,f.at(u,y,d),[w,h,dep],f.q,hue);}
 function cyl(f,k,hue,u,y,d,r,h,n=20,top=1){const key=n+'/'+top;if(!cylCache.has(key))cylCache.set(key,B.VertexData.CreateCylinder({diameterBottom:1,diameterTop:top,height:1,tessellation:n}));append(k,cylCache.get(key),f.at(u,y,d),[2*r,h,2*r],f.q,hue);}
 function ball(f,k,hue,u,y,d,rx,ry=rx,rz=rx){append(k,sphere,f.at(u,y,d),[rx*2,ry*2,rz*2],f.q,hue);}
 function rod(f,k,hue,a,c,r=.03,n=6){const A=V.FromArray(f.at(...a)),D=V.FromArray(f.at(...c)).subtract(A),L=D.length();if(L<.001)return;const q=Q.FromUnitVectorsToRef(V.Up(),D.normalizeToNew(),new Q()),key=n+'/1';if(!cylCache.has(key))cylCache.set(key,B.VertexData.CreateCylinder({diameter:1,height:1,tessellation:n}));append(k,cylCache.get(key),A.add(D.scale(.5)).asArray(),[r*2,L,r*2],q,hue);}
 function plane(f,k,hue,u,y,d,w,h,region=null){const b=bucket(k),start=b.p.length/3,C=color(hue),r=region||[0,0,1,1],pts=[[u-w/2,y-h/2],[u+w/2,y-h/2],[u+w/2,y+h/2],[u-w/2,y+h/2]];for(let i=0;i<4;i++){b.p.push(...f.at(pts[i][0],pts[i][1],d));b.n.push(f.s,0,f.c);b.uv.push(i===0||i===3?r[2]:r[0],i<2?1-r[3]:1-r[1]);b.c.push(C.r,C.g,C.b,1);}b.i.push(start,start+2,start+1,start,start+3,start+2);}
 function sign(f,id,u,y,d,w,h){box(f,'metal','#283d44',u,y,d-.045,w+.12,h+.10,.09);plane(f,'sign','#ffffff',u,y,d+.014,w,h,label.regions[id]);}
 function panelArt(f,id,u,y,d,w,h){box(f,'metal','#34434a',u,y,d-.03,w+.10,h+.10,.1);plane(f,'art','#ffffff',u,y,d+.03,w,h,art.regions[id]);}
 function vitr(f,id,u,y,d,w,h){box(f,'metal','#283b40',u,y,d-.015,w+.12,h+.12,.13);plane(f,'vitrine','#ffffff',u,y,d+.058,w-.07,h-.06,display.regions[id]);for(let j=1,n=Math.max(1,Math.round(w/1.85));j<n;j++)box(f,'metal','#22343b',u-w/2+w*j/n,y,d+.084,.052,h,.055);box(f,'metal','#3d4b4c',u,y-h/2,d+.09,w+.12,.065,.13);}
 function door(f,id,u,y,d,w=2.4,h=3){box(f,'metal','#28383c',u,y,d,w+.12,h+.17,.17);plane(f,'glass','#8facae',u,y,d+.096,w-.12,h-.16);for(const s of [-1,1]){box(f,'metal','#243a42',u+s*w*.24,y-h*.34,d+.12,w*.42,.36,.05);rod(f,'metal','#b6bbaf',[u+s*.09,y-.42,d+.17],[u+s*.09,y+.27,d+.17],.03,6);}box(f,'metal','#26383d',u,y,d+.13,.065,h,.05);box(f,'metal','#26383d',u,y+h*.32,d+.13,w-.1,.055,.05);sign(f,'closed',u,y+.56,d+.174,1.11,.28);}
 function archGlass(f,u,y,d,w,h,hue,trim='#e0d3b9'){
  const rise=h*.37,base=y+h/2-rise,bottom=y-h/2,pts=[[u-w/2,bottom],[u+w/2,bottom],[u+w/2,base]],n=14;
  for(let j=1;j<=n;j++){const a=j*Math.PI/n;pts.push([u+w/2*Math.cos(a),base+rise*Math.sin(a)]);}
  const b=bucket('glass'),start=b.p.length/3,col=color(hue);for(const [U,Y] of pts){b.p.push(...f.at(U,Y,d));b.n.push(f.s,0,f.c);b.uv.push((u+w/2-U)/w,(Y-bottom)/h);b.c.push(col.r,col.g,col.b,1);}for(let j=1;j<pts.length-1;j++)b.i.push(start,start+j+1,start+j);
  for(let j=0;j<n;j++){const a=j*Math.PI/n,q=(j+1)*Math.PI/n;rod(f,'stone',trim,[u+w/2*Math.cos(a),base+rise*Math.sin(a),d+.025],[u+w/2*Math.cos(q),base+rise*Math.sin(q),d+.025],.068,6);}
  for(const side of [-1,1])rod(f,'stone',trim,[u+side*w/2,bottom,d+.025],[u+side*w/2,base,d+.025],.067,6);
  box(f,'metal','#394e55',u,base-.03,d+.04,w-.1,.055,.04);
  for(const x of [-w*.27,0,w*.27])box(f,'metal','#394e55',u+x,(bottom+base)/2,d+.04,.055,base-bottom,.04);
  for(const a of [Math.PI/4,Math.PI/2,Math.PI*3/4])rod(f,'metal','#394e55',[u,base,d+.04],[u+w/2*Math.cos(a),base+rise*Math.sin(a),d+.04],.025,5);
 }
 function canopy(f,u,w,y,d=.48,col='#344951',slats=false){box(f,'metal',col,u,y,d,w,.22,.85);box(f,'light','#ffe0aa',u,y-.13,d+.25,w-.28,.035,.10);if(slats)for(let x=u-w/2+.25;x<u+w/2-.15;x+=compact?.38:.26)box(f,'wood','#8f6a4e',x,y-.13,d,.080,.065,.73);}
 function shell(f,b,height,hue,k='brick'){const w=b.halfW*2-.16;box(f,'stone','#a89d8d',0,.14,-6.42,w,.25,12.92);box(f,k,hue,0,height/2+.12,-6.42,w,height-.24,12.92);box(f,'metal','#405056',0,height,.02,w+.06,.13,.22);box(f,'metal','#405056',0,height,-12.81,w+.06,.13,.18);}
 function wallPanels(f,w,top,bottom,key,hue){for(let x=-w/2+.6;x<w/2-.3;x+=1.40)box(f,key,hue,x,(top+bottom)/2,.068,.035,top-bottom,.025);for(let y=bottom+1;y<top-.10;y+=1.15)box(f,key,hue,0,y,.071,w-.16,.029,.026);}
 function standardFront(f,b,id,accent='#384950',upper=3.6){const w=b.halfW*2-.20;box(f,'plain',accent,0,1.82,.03,w,3.42,.13);const doorW=2.75,sideW=(w-doorW)/2-.55;door(f,id,0,1.62,.14,doorW,3.06);vitr(f,id,-doorW/2-sideW/2-.18,1.75,.12,sideW,2.94);vitr(f,id,doorW/2+sideW/2+.18,1.75,.12,sideW,2.94);for(const s of [-1,1])box(f,'metal',accent,s*(w/2-.12),1.81,.13,.15,3.40,.18);}
 function smallLight(f,u,y,d=.20){box(f,'metal','#46575a',u,y,d,.13,.44,.12);box(f,'light','#edd3a0',u,y,d+.072,.070,.33,.05);}
 function dome(f,u,d,r,base,h){const segments=compact?26:36,levels=compact?8:12;for(let i=0;i<levels;i++){const a=i/levels*Math.PI/2,b=(i+1)/levels*Math.PI/2,R=r*Math.cos(a),T=r*Math.cos(b),Y=base+h*Math.sin(a),Z=base+h*Math.sin(b);const group=bucket(i%2?'plain':'redLight'),start=group.p.length/3,col=color(i%2?'#b76050':'#c56e57');for(let j=0;j<segments;j++){const p=j*Math.PI*2/segments,q=(j+1)*Math.PI*2/segments;let idx=group.p.length/3;for(const [theta,rad,y,lat] of [[p,R,Y,a],[q,R,Y,a],[q,T,Z,b],[p,T,Z,b]]){const P=f.at(u+Math.cos(theta)*rad,y,d+Math.sin(theta)*rad);group.p.push(...P);group.n.push(Math.cos(theta)*Math.cos(lat)*f.c+Math.sin(theta)*Math.cos(lat)*f.s,Math.sin(lat),-Math.cos(theta)*Math.cos(lat)*f.s+Math.sin(theta)*Math.cos(lat)*f.c);group.uv.push(0,0);group.c.push(col.r,col.g,col.b,1);}group.i.push(idx,idx+1,idx+2,idx,idx+2,idx+3);}}
  for(let i=1;i<5;i++){const a=i*Math.PI/10,R=r*Math.cos(a),Y=base+h*Math.sin(a);for(let j=0;j<segments;j++){const p=j*2*Math.PI/segments,q=(j+1)*2*Math.PI/segments;rod(f,'metal','#71615d',[u+Math.cos(p)*R,Y,d+Math.sin(p)*R],[u+Math.cos(q)*R,Y,d+Math.sin(q)*R],.031,5);}}
  for(let j=0;j<12;j++){const t=j*Math.PI/6;for(let i=0;i<levels;i++){const a=i*Math.PI/2/levels,b=(i+1)*Math.PI/2/levels;rod(f,'metal','#685d5b',[u+r*Math.cos(a)*Math.cos(t),base+h*Math.sin(a),d+r*Math.cos(a)*Math.sin(t)],[u+r*Math.cos(b)*Math.cos(t),base+h*Math.sin(b),d+r*Math.cos(b)*Math.sin(t)],.035,5);}}
 }
 function world(f,b){const w=b.halfW*2-.17;
  shell(f,b,7.75,'#e6d3b9','stone');box(f,'stone','#e9ddc5',0,4.05,-.04,w,7.6,.22);for(const s of [-1,1]){
   const u=s*6.75;vitr(f,'world',u,1.67,.12,4.8,2.84);archGlass(f,u,4.96,.135,4.55,2.65,'#7a9ca3');for(let j=-3;j<=3;j++)box(f,'stone','#efe4cb',u+j*.59,6.83,.22,.12,1.16,.16);
   box(f,'stone','#e4d5bb',s*9.3,4.17,.07,.50,8.05,.38);box(f,'stone','#bcae97',s*9.3,8.24,.12,.64,.26,.45);smallLight(f,s*8.9,3.46,.30);
  }
  // Art Deco central rotunda with luminous teal horizontal bands and
  // ribbed red globe-shaped crown; the central doors remain solid.
  const R=3.20,D=-2.41;
  cyl(f,'stone','#e4d4b6',0,4.53,D,R,8.74,compact?28:40);
  for(let j=0;j<4;j++)cyl(f,j%2?'tealLight':'plain',j%2?'#4eaea4':'#5cb5a9',0,8.17+j*.32,D,R+.025,.24,compact?28:40);
  cyl(f,'metal','#a5977c',0,9.48,D,R+.09,.12,compact?28:40);
  dome(f,0,D,R-.18,9.53,3.13);ball(f,'metal','#c2a56a',0,12.83,D,.17,.20,.17);rod(f,'metal','#c8aa69',[0,12.93,D],[0,13.29,D],.055,8);
  for(const s of [-1,1]){box(f,'stone','#f1e4cd',s*2.91,4.69,.30,.48,9.02,.84);box(f,'metal','#b7a58a',s*2.91,9.24,.30,.66,.18,.87);smallLight(f,s*2.90,4.20,.74);}
  door(f,'world',0,1.66,.72,2.96,3.18);for(const s of [-1,1])vitr(f,'world',s*2.24,1.84,.67,1.25,3.0);
  // Tall art-deco upper aperture in front of the curved drum, with radial
  // transom mullions and stepped projecting marquee.
  archGlass(f,0,5.48,.79,3.96,2.92,'#6b99a7');
  box(f,'metal','#826048',0,3.67,.53,5.36,.26,.77);box(f,'light','#ffe1ac',0,3.49,.70,5.02,.075,.36);
  sign(f,'world',0,4.00,.86,4.76,.76);
 }
 function style(f,b){const w=b.halfW*2-.18;shell(f,b,8.25,'#b08170','brick');standardFront(f,b,'style','#293b40');
  box(f,'stone','#ae8073',0,6.0,.02,w,3.86,.13);box(f,'metal','#2b4149',0,6.18,.17,w*.65,4.42,.27);panelArt(f,'style',0,6.19,.53,w*.54,3.18);
  for(let x=-w*.31;x<=w*.31;x+=compact?.34:.25)box(f,'wood','#bc8259',x,6.18,.43,.09,4.35,.16);for(let x=-w*.265;x<=w*.265;x+=.41)box(f,'metal','#a68161',x,6.19,.575,.024,3.18,.035);
  // Original screen sits behind the projecting timber fins, which look
  // different from the neighboring Glamour metallic geometric screen.
  canopy(f,0,w-.1,3.65,.38,'#283e47',true);sign(f,'style',0,3.31,.31,3.28,.61);
  for(const s of [-1,1]){box(f,'brick','#956e61',s*(w*.415),5.45,.13,w*.12,2.43,.10);smallLight(f,s*(w*.46),3.03,.24);}
 }
 function glamour(f,b){const w=b.halfW*2-.18;shell(f,b,7.87,'#dacbb4','stone');standardFront(f,b,'glamour','#425859');
  box(f,'stone','#e3d5c0',0,3.83,.07,w,1.13,.10);wallPanels(f,w,4.31,3.40,'plain','#b5ae9f');
  box(f,'metal','#5a7880',0,6.07,.18,w-.14,3.52,.24);panelArt(f,'glamour',0,6.06,.32,w-.60,3.17);
  for(let x=-w/2+.33;x<w/2-.22;x+=compact?.52:.36)box(f,'metal','#a9aaa0',x,6.06,.43,.026,3.30,.052);
  canopy(f,0,w,3.62,.40,'#354a50',true);sign(f,'glamour',0,3.31,.33,3.73,.64);
  for(const s of [-1,1])box(f,'metal','#697d7d',s*(w/2-.14),6.08,.43,.21,3.55,.19);
 }
 function deco(f,b){const w=b.halfW*2-.18;shell(f,b,7.45,'#e3ded5','stone');standardFront(f,b,'deco','#ae6850');
  // Oxidized orange panels surround recessed glass, a long timber soffit
  // and three original gallery prints on the bright upper elevation.
  for(let x=-w/2+.22;x<w/2-.15;x+=1.05)box(f,'plain','#a45e48',x,3.10,.094,.030,1.12,.03);
  for(const u of [-w*.30,0,w*.30]){box(f,'metal','#7a949a',u,5.57,.12,w*.278,3.31,.18);panelArt(f,'deco',u,5.57,.25,w*.251,3.02);}
  canopy(f,0,w,3.81,.40,'#344b51',true);sign(f,'deco',0,3.34,.32,3.75,.64);
  for(const s of [-1,1])smallLight(f,s*(w*.464),2.95,.21);
 }
 function casa(f,b){const w=b.halfW*2-.18;shell(f,b,8.5,'#b57a66','brick');
  box(f,'terrazzo','#efe5d3',0,1.77,-.02,w,3.18,.12);standardFront(f,b,'casa','#72826e');
  box(f,'brick','#ba806c',0,5.70,.03,w,3.76,.13);
  for(const u of [-w*.33,-w*.11,w*.11,w*.33]){box(f,'stone','#dfcdb1',u,5.65,.085,w*.196,2.66,.10);vitr(f,'casa',u,5.65,.20,w*.177,2.39);box(f,'wood','#83624c',u,4.30,.33,w*.195,.14,.34);
   for(let i=0;i<5;i++){const x=u-w*.075+i*w*.037;ball(f,'plain',['#698260','#527353','#8c9e75'][i%3],x,4.48,.31,.14,.17,.18);}
  }
  for(const x of [-w*.48,0,w*.48])box(f,'stone','#d2bfa4',x,5.70,.20,.15,3.36,.16);
  canopy(f,0,w,3.58,.37,'#536a53',true);sign(f,'casa',0,3.25,.32,3.65,.67);
  // Shallow striped canvas valances over the side window bays, inside
  // the shared facade limit (no faux outdoor seats blocking the walk).
  for(const s of [-1,1]){const u=s*w*.29,span=w*.31;for(let j=0;j<10;j++){const x=u-span/2+(j+.5)*span/10;box(f,'plain',j%2?'#e2d6b7':'#768367',x,3.13,.64,span/10+.008,.18,.23);}}
  box(f,'stone','#dac3a8',0,8.43,-.02,w+.12,.18,.26);
 }
 function lego(f,b){const w=b.halfW*2-.18;shell(f,b,7.7,'#a87967','brick');standardFront(f,b,'lego','#263b43');box(f,'metal','#2b414a',0,5.51,.11,w-.18,3.05,.20);
  // Two distinctly colorful block mosaic frames behind upper glazing.
  for(const s of [-1,1]){panelArt(f,'lego',s*w*.245,5.54,.25,w*.45,2.70);for(let i=0;i<7;i++)box(f,'metal','#4d6064',s*w*.245-w*.207+i*w*.069,5.54,.32,.039,2.70,.05);}
  canopy(f,0,w,3.72,.39,'#334850',true);sign(f,'lego',0,3.89,.72,2.08,1.16);
  // Original block-built sculptural stack within the window surrounds.
  for(const s of [-1,1])for(let i=0;i<5;i++){const u=s*(w*.44),Y=.57+i*.35,col=['#bd5549','#d2ae55','#4b7998','#728d68','#d8cfb7'][i];box(f,'plain',col,u,Y,.28,.59,.31,.34);for(const t of [-1,1])cyl(f,'plain',col,u+t*.14,Y+.18,.28,.067,.055,8);}
 }
 function wonders(f,b){const w=b.halfW*2-.18;shell(f,b,8.4,'#ddd8cc','stone');standardFront(f,b,'wonders','#355167');
  // Contemporary lightbox storefront with intentionally original
  // fantasy/space/adventure artwork instead of Disney character art.
  for(const u of [-w*.31,0,w*.31]){box(f,'metal','#59747c',u,6.12,.12,w*.29,3.56,.22);panelArt(f,'wonders',u,6.12,.27,w*.264,3.24);box(f,'light','#e2d7b6',u,4.39,.32,w*.266,.043,.05);}
  box(f,'plain','#4c6f7c',0,8.13,.10,w-.10,.34,.22);canopy(f,0,w,3.73,.40,'#354e61',true);sign(f,'wonders',0,3.35,.34,4.40,.66);
  for(const s of [-1,1]){box(f,'metal','#56747e',s*(w/2-.14),5.91,.40,.19,4.32,.24);smallLight(f,s*(w*.46),3.08,.23);}
 }
 function sideReturns(f,b,id){
  const wall=id==='world'?'#d8c9ad':id==='glamour'||id==='deco'||id==='wonders'?'#b3b6ad':'#9f8271';
  for(const s of [-1,1]){
   const u=s*(b.halfW-.10),uu=s*(b.halfW-.16);
   // A dark plinth and stone/metal bay uprights continue onto the short
   // exposed return visible from a pedestrian's oblique perspective.
   box(f,'stone',wall,u,1.01,-6.40,.075,.36,12.82);
   box(f,'metal','#596970',u,3.60,-6.40,.075,.12,12.78);
   for(const d of [-1.30,-4.34,-7.38,-10.42]){box(f,'stone',wall,u,3.08,d,.092,5.72,.15);
    if(d>-8){box(f,'metal','#435259',uu,4.98,d-.85,.13,1.66,1.57);box(f,'glass','#73909a',u,4.98,d-.85,.052,1.43,1.36);box(f,'metal','#3c5059',u+s*.036,4.98,d-.85,.025,1.44,.065);}
   }
  }
 }
 const built=[];
 for(const b of villageBuildings){const name=(b.name||b.id).toLowerCase(),f=frame(b);
  if(name.includes('hard rock'))continue;
  let id;
  if(name.includes('world')){id='world';world(f,b);}else if(name.includes('style')){id='style';style(f,b);}else if(name.includes('glamour')){id='glamour';glamour(f,b);}else if(name.includes('deco')){id='deco';deco(f,b);}else if(name.includes('casa')){id='casa';casa(f,b);}else if(name.includes('lego')){id='lego';lego(f,b);}else if(name.includes('wonders')){id='wonders';wonders(f,b);}else continue;
  sideReturns(f,b,id);built.push(b.id);
 }
 let vertices=0,triangles=0;for(const [key,b] of groups){const vd=new B.VertexData();vd.positions=b.p;vd.normals=b.n;vd.uvs=b.uv;vd.colors=b.c;vd.indices=b.i;const m=new B.Mesh('disney-village-'+key+'-batch',scene);vd.applyToMesh(m);m.material=mats[key];m.parent=root;m.isPickable=false;m.receiveShadows=true;vertices+=m.getTotalVertices();triangles+=m.getTotalIndices()/3;if(shadows&&['stone','brick','wood','plain'].includes(key))shadows.addShadowCaster(m);}
 root.metadata={authored:true,detailPass:1,storefronts:built.length,ids:built,closedInteriors:true,hardRockExternal:true,staticBatches:groups.size,vertices,triangles};return root;
}
