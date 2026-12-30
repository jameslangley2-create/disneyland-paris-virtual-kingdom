import {finishCourt} from "./models/esplanade/court.js?v=iosfront1";

// Tileable colour and relief share the same height field, including across UV seams.
function surface(scene, kind, width, relief) {
  const B=BABYLON, size=width*width, pixels=new Uint8Array(size*4);
  const height=relief?new Float32Array(size):null;
  const tau=2*Math.PI;
  function hash(x,y){
    let n=Math.imul(x+17,374761393)+Math.imul(y+31,668265263);
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
  }
  function noise(u,v,n){
    const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),k=(i+1)%n,l=(j+1)%n;
    return ((1-x+i)*hash(i,j)+(x-i)*hash(k,j))*(1-y+j)
      +((1-x+i)*hash(i,l)+(x-i)*hash(k,l))*(y-j);
  }
  for(let y=0;y<width;y++)for(let x=0;x<width;x++){
    const index=y*width+x,u=(x+.5)/width,v=(y+.5)/width;
    const fleck=hash(x,y)-.5,cloud=noise(u,v,8)-.5,grain=noise(u,v,48)-.5;
    let tone=224+cloud*21+grain*17+fleck*18, depth=grain*.23+fleck*.09,warm=0;
    if(kind==="pavers"||kind==="brick"){
      const brick=kind==="brick",cols=8,rows=brick?16:12;
      const row=Math.floor(v*rows),a=u*cols+.5*(row%2),b=v*rows;
      const dx=Math.abs(a-Math.round(a))/cols,dy=Math.abs(b-Math.round(b))/rows;
      const edge=Math.min(dx,dy)+fleck*.0014;
      const bevel=Math.min(1,Math.max(0,(edge-.0015)/.005));
      const tint=hash(Math.floor(a)%cols,row)-.5;
      tone=brick?183+bevel*(16+tint*54):165+bevel*(51+tint*32);
      tone+=cloud*18+grain*17+fleck*13;
      warm=brick?bevel*49:bevel*(14+tint*13);
      depth=brick?depth+bevel*.82:depth*.83+bevel*.28;
    }else if(kind==="oak"){
      const phase=24*v+1.2*Math.sin(tau*u)+.8*cloud+.14*grain;
      const streak=Math.sin(tau*phase);
      tone=199+20*streak+16*cloud+19*grain+10*fleck;
      depth+=.095*streak;warm=13;
    }
    const offset=index*4;
    pixels[offset]=Math.min(255,tone+warm*.4);
    pixels[offset+1]=tone-warm*.45;
    pixels[offset+2]=tone-warm;
    pixels[offset+3]=255;
    if(height)height[index]=depth;
  }
  function texture(data,label){
    const tex=B.RawTexture.CreateRGBATexture(data,width,width,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
    tex.name=kind+'-'+label;tex.anisotropicFilteringLevel=relief?8:4;
    tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;
    return tex;
  }
  const diffuse=texture(pixels,"colour");
  if(!height)return {diffuse};
  const normal=new Uint8Array(size*4);
  for(let i=0;i<size;i++){
    const x=i%width;
    const dx=height[x?i-1:i+width-1]-height[x===width-1?i-width+1:i+1];
    const dy=height[(i+size-width)%size]-height[(i+width)%size];
    const s=127/Math.hypot(dx,dy,1);
    normal.set([128+s*dx,128+s*dy,128+s,255],4*i);
  }
  return {diffuse,bump:texture(normal,"normal")};
}

// Project in local metres so big surfaces don't stretch an entire tile across a wall.
function project(mesh,span){
  const p=mesh.getVerticesData("position"),n=mesh.getVerticesData("normal");
  const uv=[];
  for(let i=0;i<p.length;i+=3){
    const side=Math.abs(n[i])>.8,flat=Math.abs(n[i+1])>.8;
    const x=p[i],z=p[i+2];
    uv.push(((side?z:x)+(flat?mesh.position.x:0))/span,
      (flat?z+mesh.position.z:p[i+1])/span);
  }
  mesh.setVerticesData("uv",uv);
}

export function finishEsplanade(scene,shadows){
  const B=BABYLON,caps=scene.getEngine().getCaps();
  const compact=window.matchMedia?.("(pointer: coarse)")?.matches||caps.maxTextureSize<2048;
  const relief=!compact&&caps.standardDerivatives;
  const maps=new Map();
  function finish(name,kind,colour,span,gloss){
    const m=new B.StandardMaterial(name,scene);
    if(!maps.has(kind))maps.set(kind,surface(scene,kind,compact?256:512,relief));
    const {diffuse,bump}=maps.get(kind);
    m.diffuseTexture=diffuse;
    if(bump)m.bumpTexture=bump;
    m.diffuseColor=B.Color3.FromHexString(colour);
    m.specularColor=new B.Color3(gloss,gloss,gloss);
    m.specularPower=gloss>.15?68:26;
    return {m,span};
  }
  const court=finish("court-limestone","pavers","#f6cfb6",6,.043);
  const inner=finish("ivory-paving","pavers","#ffebd4",6,.04);
  const walk=finish("promenade-sandstone","pavers","#ffe1ae",7.2,.09);
  const brick=finish("rose-brick","brick","#cf766a",5,.045);
  const oak=finish("varnished-oak","oak","#a46b43",4,.22);
  const stucco=finish("rose-stucco","plaster","#f6a9ad",4,.04);
  const trim=finish("ivory-trim","plaster","#fff2d9",3,.12);
  const surfaces=[
    [/^(arrival-hub|esplanade-approach-court)$/,court],
    [/^arrival-hub-inner-stone$/,inner],
    [/^esplanade-walk-inset$/,walk],
    [/^(esplanade-processional-walk|hub-planter|hub-perimeter-flower-planter|hub-side-flower-bed|esplanade-avenue-planter)$/,brick],
    [/^(hub-bench-(seat|back)|guest-services-counter|pin-stall-(counter|header)|news-board-post)$/,oak],
    [/^guest-services-body$/,stucco],
    [/^guest-services-(plinth|sill|cornice|facade-pilaster)$/,trim]
  ];
  for(const mesh of scene.meshes){
    const entry=surfaces.find(([pattern])=>pattern.test(mesh.name));
    if(entry){
      const {m,span}=entry[1];
      project(mesh,span);mesh.material=m;mesh.receiveShadows=true;
      if(mesh.name==="arrival-hub-inner-stone")finishCourt(scene,mesh,compact);
    }
    if(/^(guest-services-(body|roof|canopy)|pin-stall-canopy-roof|hub-bench-back|esplanade-clipped-topiary)$/.test(mesh.name)){
      shadows.addShadowCaster(mesh);
    }
  }
  for(const name of ["esplanade-bronze","pin-stall-gold","hub-iron","hub-lamp-metal"]){
    const m=scene.getMaterialByName(name);
    if(m){m.specularPower=76;m.specularColor=new B.Color3(.53,.46,.32);}
  }
}
