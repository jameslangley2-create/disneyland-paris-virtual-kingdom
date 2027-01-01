// Bespoke wearable for the cartoon guest. Embroidered Mickey patches are
// exact alpha-masked crops from the two owner-supplied jacket photographs,
// not synthesized or redrawn. The garment follows the original avatar bones.
export const SORCERER_FLEECE_STYLE='sorcerer fleece';
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const mix=(a,b,t)=>a+(b-a)*t;
const colors={cream:[233,225,210],red:[169,29,47],blue:[25,66,127]};
function fleeceColor(kind,u,v){
 const a=(u-.5)*2*Math.PI,c=Math.cos(a),s=Math.sin(a);
 if(kind==='cream')return colors.cream;
 // Continuous panels wrap around sides. The chest has a broad red sweep,
 // while the back slopes diagonally under the large applique.
 if(kind==='torso'){
  const front=.61-.13*s*s-.04*s+.035*Math.cos(a*2);
  const back=.57-.18*s+.05*Math.sin(a*2);
  const blend=(c+1)*.5,top=mix(back,front,blend),redWidth=.145+.045*Math.cos(a+.6);
  const lower=mix(.18+.11*s,.11+.20*Math.exp(-((s+.23)**2)/.20),blend);
  return v>top?colors.cream:v>top-redWidth?colors.red:v>lower?colors.blue:colors.cream;
 }
 const asym=kind==='left'?-.08:.05,top=.45+.09*Math.sin(a+.35)+asym,mid=.225+.045*Math.cos(a-.4);
 if(kind==='right'&&c<-.55&&v>.75+.08*s)return colors.blue;
 if(kind==='left'&&c<-.35&&v<mid*.70)return colors.cream;
 return v>top?colors.cream:v>mid?colors.red:colors.blue;
}
function fleeceTexture(B,scene,kind,simple){
 const n=simple?256:512,rgba=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,u=x/n,v=y/n,base=fleeceColor(kind,u,v);
  const h=((Math.imul(x+1,73856093)^Math.imul(y+1,19349663))>>>0)%251/250-.5;
  // Small irregular curly bouclé tufts, not a large repeating striped print.
  const tufts=Math.sin(x*.79+Math.sin(y*.51)*2.1)*Math.cos(y*.83+Math.sin(x*.49)*2.6);
  const shade=h*10+tufts*4.2+Math.sin((x+y)*.25)*1.5;
  for(let k=0;k<3;k++)rgba[i+k]=clamp(Math.round(base[k]+shade),0,255);rgba[i+3]=255;
 }
 const tex=B.RawTexture.CreateRGBATexture(rgba,n,n,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
 tex.name='sorcerer-fleece-'+kind+'-boucle';tex.wrapU=B.Texture.WRAP_ADDRESSMODE;tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;tex.anisotropicFilteringLevel=4;
 return tex;
}
// Cylindrical UV seam is split per triangle while retaining original skin
// weights/indices. No joints are rebuilt, and the sleeve uses its existing
// articulated skin skeleton across the elbow.
function cloneShell(B,source,mat,kind){
 const clone=source.clone('avatar-sorcerer-shell-'+kind,source.parent,true);clone.makeGeometryUnique();clone.material=mat;clone.skeleton=source.skeleton;clone.isPickable=false;
 const posKey=B.VertexBuffer.PositionKind,normKey=B.VertexBuffer.NormalKind,uvKey=B.VertexBuffer.UVKind;
 const indices=Array.from(source.getIndices()),pos=Array.from(source.getVerticesData(posKey)),normal=[];
 for(let i=0;i<pos.length;i+=3){
  const torso=kind==='torso',y=pos[i+1],bulk=torso?1.042+.012*Math.exp(-((y-1.58)**2)/.07):1.048;
  pos[i]*=bulk;pos[i+2]*=bulk;
 }
 B.VertexData.ComputeNormals(pos,indices,normal);
 const minY=kind==='torso'?1.225:-.89,maxY=kind==='torso'?2.32:.13;
 const attrs=new Map([[posKey,{data:pos,stride:3}],[normKey,{data:normal,stride:3}],[uvKey,{data:[],stride:2}]]);
 for(let i=0;i<pos.length;i+=3)attrs.get(uvKey).data.push(.5+Math.atan2(pos[i],pos[i+2])/(2*Math.PI),clamp((pos[i+1]-minY)/(maxY-minY)));
 for(const k of source.getVerticesDataKinds()){
  if(attrs.has(k))continue;const raw=source.getVerticesData(k),stride=source.getVertexBuffer(k)?.getSize();if(raw&&stride)attrs.set(k,{data:Array.from(raw),stride});
 }
 const uv=attrs.get(uvKey).data,duplicates=new Map(),next=indices.slice();
 for(let j=0;j<indices.length;j+=3){
  const ids=indices.slice(j,j+3),us=ids.map(i=>uv[i*2]);if(Math.max(...us)-Math.min(...us)<.5)continue;
  for(let k=0;k<3;k++){
   const idx=ids[k];if(us[k]>=.5)continue;
   let dest=duplicates.get(idx);
   if(dest===undefined){dest=attrs.get(posKey).data.length/3;duplicates.set(idx,dest);for(const [key,{data,stride}] of attrs){for(let t=0;t<stride;t++)data.push(data[idx*stride+t]+(key===uvKey&&t===0?1:0));}}
   next[j+k]=dest;
  }
 }
 for(const [k,{data,stride}] of attrs)clone.setVerticesData(k,data,false,stride);
 clone.setIndices(next);clone.refreshBoundingInfo();clone.metadata={garment:SORCERER_FLEECE_STYLE,shell:kind,skinned:!!clone.skeleton};return clone;
}
export function buildSorcererFleece({B,scene,root,torso,torsoRig,armPivots,elbowPivots,meshes,loft,surface,cord,box,frontSampler,simple=false}){
 const start=meshes.length,materials=[],textures=[];
 const mat=(name,kind=null,color='#e9e1d2')=>{const m=new B.StandardMaterial('sorcerer-fleece-'+name,scene);m.diffuseColor=B.Color3.FromHexString(kind?'#ffffff':color);m.specularColor.set(.014,.014,.014);m.specularPower=23;m.ambientColor.set(.18,.18,.18);if(kind){const t=fleeceTexture(B,scene,kind,simple);m.diffuseTexture=t;textures.push(t);}materials.push(m);return m;};
 const bodyMat=mat('body','torso'),leftMat=mat('left-sleeve','left'),rightMat=mat('right-sleeve','right'),cream=mat('collar','cream'),blue=mat('cuff',null,'#244b82'),tape=mat('zip-tape',null,'#ddd1bb'),chain=mat('zip-teeth',null,'#b6a28d'),dark=mat('pocket-shadow',null,'#273a59');
 const shell=cloneShell(B,torso,bodyMat,'torso');meshes.push(shell);
 const sleeves=armPivots.map((arm,i)=>{
  const source=meshes.find(m=>m.name==='avatar-upper-arm'&&m.parent===arm);if(!source)return null;
  const sleeve=cloneShell(B,source,i?rightMat:leftMat,i?'right':'left');meshes.push(sleeve);return sleeve;
 }).filter(Boolean);
 const front=frontSampler(shell,1),back=frontSampler(shell,-1);
 const at=(x,y,sign=1,offset=.009)=>sign*((sign>0?front(x,y):back(x,y))+offset);
 // Genuine plush stand collar with the opening left around the neck.
 loft('sorcerer-stand-collar',[[2.258,.214,.178,0,0],[2.286,.193,.165,0,0],[2.307,.174,.157,0,0],[2.336,.167,.151,0,0],[2.355,.161,.146,0,0]],cream,torsoRig,null,32,12);
 // A narrow zipper tape follows the actual fleece shell straight up into
 // the stand collar, without reusing the varsity lapel/button geometry.
 const zipLine=Array.from({length:22},(_,i)=>{const y=1.29+i*(1.065/21);return [0,y,y<2.285?at(0,y,1,.009):.163-(y-2.285)*.12]});
 cord('sorcerer-zip-tape',zipLine,.013,tape,torsoRig);cord('sorcerer-zip-chain',zipLine.map(p=>[p[0],p[1],p[2]+.009]),.0045,chain,torsoRig);
 box('sorcerer-zip-pull',.011,2.276,at(.011,2.276,1,.027),.025,.051,.014,chain,torsoRig);
 for(const side of [-1,1]){
  const points=Array.from({length:9},(_,i)=>{const t=i/8,x=side*(.252-.037*t),y=1.395+.226*t;return [x,y,at(x,y,1,.011)]});
  cord('sorcerer-pocket-welt',points,.011,dark,torsoRig);
  cord('sorcerer-pocket-stitch',points.map(p=>[p[0]+side*.011,p[1],p[2]+.002]),.0036,tape,torsoRig);
 }
 for(let i=0;i<elbowPivots.length;i++){
  const s=i?1:-1;loft('sorcerer-fleece-cuff',[[ -.437,.076,.068,s*.035,.015],[-.416,.099,.094,s*.035,.015],[-.370,.104,.099,s*.030,.013],[-.331,.089,.086,s*.028,.011]],i?blue:cream,elbowPivots[i],null,28,10);
 }
 // Surface-conformal applique meshes with UVs from the exact uploaded
 // source crops. Original pixels, stars, hat, face, cloak and shoes intact.
 function applique(name,cx,cy,w,h,sign,texture){
  const m=mat(name);m.diffuseColor.set(1,1,1);m.diffuseTexture=texture;m.useAlphaFromDiffuseTexture=true;m.backFaceCulling=false;m.transparencyMode=B.Material.MATERIAL_ALPHATESTANDBLEND;m.alphaCutOff=.12;m.specularColor.set(.025,.025,.025);
  const patch=surface('sorcerer-'+name,simple?14:22,simple?12:20,(u,v)=>{
   const x=cx-sign*(v-.5)*w,y=cy+(u-.5)*h;
   return [x,y,at(x,y,sign,.009)];
  },m,torsoRig,false,sign>0);
  patch.metadata={garment:SORCERER_FLEECE_STYLE,sourceArtwork:true,side:sign>0?'front':'back'};return patch;
 }
 function patchTexture(file){
  const t=new B.Texture(new URL('./sorcerer-fleece/'+file,import.meta.url).href,scene,false,true,B.Texture.TRILINEAR_SAMPLINGMODE);t.hasAlpha=true;t.wrapU=t.wrapV=B.Texture.CLAMP_ADDRESSMODE;textures.push(t);return t;
 }
 applique('front-mickey',-.198,2.035,.143,.163,1,patchTexture('front-mickey.png'));
 applique('back-mickey',0,1.79,.563,.891,-1,patchTexture('back-mickey.png'));
 // The opposite chest lettering was partly obscured by the hanging photo;
 // use legible plain stitched text of the jacket's supplied title, not an
 // invented or redrawn character graphic.
 const words=new B.DynamicTexture('sorcerer-fleece-title',{width:256,height:128},scene,true);
 const c=words.getContext();c.clearRect(0,0,256,128);c.fillStyle='#342c2d';c.textAlign='center';c.font='bold 28px sans-serif';c.fillText("SORCERER'S",128,58);c.fillText('APPRENTICE',128,89);c.font='bold 30px Georgia';c.fillText('✦',128,28);c.font='19px Georgia';c.fillText('✦',78,32);c.fillText('✦',178,32);words.hasAlpha=true;words.update();textures.push(words);
 applique('title',.198,2.035,.235,.117,1,words);
 const parts=meshes.slice(start);const peerAction=root.getChildMeshes().find(m=>m.isPickable&&m.actionManager)?.actionManager;
 for(const m of parts)if(peerAction){m.isPickable=true;m.actionManager=peerAction;}
 let disposed=false;const clean=()=>{if(disposed)return;disposed=true;for(const m of parts)try{m.dispose(false,false);}catch{}for(const m of materials)try{m.dispose(false,false);}catch{}for(const t of textures)try{t.dispose();}catch{}};
 const observer=root.onDisposeObservable.add(clean);
 return {meshes:parts,shell,sleeves,setEnabled:on=>{if(!disposed)for(const m of parts)m.setEnabled(!!on);},dispose(){root.onDisposeObservable.remove(observer);clean();for(const p of parts){const i=meshes.indexOf(p);if(i>=0)meshes.splice(i,1);}}};
}
