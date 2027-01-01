import {facePreset} from "./face-presets.js?v=premium-avatar-0053";
import {skinSurface} from "./portrait-materials.js?v=premium-avatar-0053";
// A curved window over one painted iris per eye. The lids move over a fixed
// eye-space UV field so neither the pupil nor the catchlights squash in a blink.
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,u)=>a+(b-a)*u;
const g=(x,y,s,t)=>Math.exp(-(x*x/(s*s)+y*y/(t*t)));
const irises={hazel:[137,95,47],brown:[105,63,39],green:[83,124,88],blue:[64,132,183],grey:[122,140,153]};
const maps=new Map();
function eyeMap(name){
  if(maps.has(name))return maps.get(name);
  const size=256,pixels=new Uint8Array(size*size*4);
  const tint=irises[name]||irises.brown;
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i-128)/38.4,y=(j-128)/38.4,r=Math.hypot(x,y),a=Math.atan2(y,x);
    // Layered original iris pigments: dark limbal rim, radial stromal
    // fibres, warm inner collarette and a soft pupil. The iris stays in
    // one eye-space field during blinking, rather than stretching.
    const iris=clamp((1-r)*46),edge=1-.45*clamp((r-.80)/.20);
    const fine=.060*Math.sin(37*a+6.2*r)+.035*Math.sin(61*a-4.1*r)+.026*Math.cos(97*a+3*r);
    const wedge=.065*Math.cos(13*a+5.1*r)+.044*Math.cos(23*a-3.4*r),inner=.11*g(0,r-.56,1,.15);
    const brightness=edge*(1+fine+wedge)*(.94-.16*y+.07*Math.cos(r*16)+inner);
    const pupil=clamp((.406+.013*Math.cos(a*13)-r)*44);
    const pupilColor=[19+4*(1-r),17+3*(1-r),17+2*(1-r)];
    const key=.83*clamp((1-Math.hypot((x+.29)/.125,(y-.35)/.095))*1.7),pin=.40*clamp((1-Math.hypot((x-.36)/.055,(y+.20)/.065))*1.8);
    const wet=.072*g(x-.03,y+.73,.53,.114)+.055*g(x+.22,y+.64,.51,.23);
    const whiteShade=1-.045*clamp((Math.abs(x)-1.15)/1.5)-.035*clamp((y+.8)/1.4);
    for(let c=0;c<3;c++){
      const sclera=[239,235,230][c]*whiteShade;
      const colored=Math.min(255,tint[c]*brightness+(c===0?7:c===1?3:0)*inner);
      const rgb=mix(sclera,mix(colored,pupilColor[c],pupil),iris);
      pixels[4*(j*size+i)+c]=Math.min(255,Math.round(mix(rgb,255,clamp(key+pin+wet))));
    }
    pixels[4*(j*size+i)+3]=255;
  }
  maps.set(name,pixels);
  return pixels;
}

// Hand-authored, dye-neutral eyebrow fibres. The sculpted arch remains
// geometry; this mipmapped 16KB texture only softens its silhouette and
// adds angled individual hairs without adding any draw calls.
let eyebrowPixels;
function eyebrowMap(){
  if(eyebrowPixels)return eyebrowPixels;
  const w=128,h=32,p=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/(w-1),v=y/(h-1),flow=u-.043*v-.018*Math.sin(v*Math.PI),strands=.53+.47*Math.sin(flow*2*Math.PI*39+.27*Math.sin(u*28));
    const grain=.4+.6*Math.sin(flow*2*Math.PI*63+.25*Math.cos(v*9))**2;
    const light=226+19*strands+7*grain,edge=clamp(Math.min(v,1-v)*9)*clamp(u*13)*clamp((1-u)*10);
    p.set([light,light,light,Math.round(255*edge*(.88+.12*strands))],4*(y*w+x));
  }
  return eyebrowPixels=p;
}

export function makeEyes({B,scene,skinHead,add,material}){
  const mat=material("cornea","#ffffff",.065,76),lid=material("orbit","#ffffff",.016,42);
  const liner=material("lash","#281514",.012),brows=material("arch","#241b18",.035);
  const texture=B.RawTexture.CreateRGBATexture(eyeMap("brown"),256,256,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  texture.wrapU=texture.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  mat.diffuseTexture=texture;
  const browTexture=B.RawTexture.CreateRGBATexture(eyebrowMap(),128,32,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  browTexture.name='guest-eyebrow-fibres';browTexture.hasAlpha=true;browTexture.wrapU=browTexture.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  brows.diffuseTexture=browTexture;brows.useAlphaFromDiffuseTexture=true;
  for(const m of [mat,lid,liner,brows])m.backFaceCulling=false;
  // Build the strips once. Only the small eyelid buffers change during a blink.
  const columns=32;
  function patch(name,rows,material,side,reverse=false){
    const n=(columns+1)*(rows+1),p=new Float32Array(n*3),uv=new Float32Array(n*2);
    const normals=new Float32Array(n*3),col=new Float32Array(n*4),ix=[];
    col.fill(1);
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
      const a=j*(columns+1)+i,b=a+1,c=a+columns+1,d=c+1;
      if((side>0)!==reverse)ix.push(a,c,b,b,c,d);
      else ix.push(a,b,c,b,d,c);
    }
    const mesh=add(new B.Mesh("stylised-"+name,scene),material,skinHead);
    const vd=new B.VertexData();
    Object.assign(vd,{positions:p,indices:ix,uvs:uv,normals,colors:col});
    vd.applyToMesh(mesh,true);
    const edgeNormals=[];
    const vertex=(i,j,x,y,z,r=1,g=r,b=g,u=0,v=0)=>{
      const k=j*(columns+1)+i;
      p[3*k]=x;p[3*k+1]=y;p[3*k+2]=z;
      col[4*k]=r;col[4*k+1]=g;col[4*k+2]=b;
      uv[2*k]=u;uv[2*k+1]=v;
    };
    function upload(){
      B.VertexData.ComputeNormals(p,ix,normals);
      // Match the cheek and brow normals at the outer edge of each lid.
      if(material===lid){
        for(let i=0;i<=columns;i++)for(let j=1;j<=rows;j++){
          const k=3*(i+j*(columns+1)),weight=Math.min(1,2.3*j/rows);
          for(let c=0;c<3;c++)normals[k+c]=mix(normals[k+c],edgeNormals[i][c],weight);
        }
      }
      if(material===mat){
        // Real convex window normals, not a flattened billboard. Preserve
        // the anatomical globe curvature and force outward normals.
        for(let k=0;k<p.length;k+=3){if(normals[k+2]<0){normals[k]*=-1;normals[k+1]*=-1;normals[k+2]*=-1;}const len=Math.hypot(normals[k],normals[k+1],normals[k+2]);if(len>.001){normals[k]/=len;normals[k+1]/=len;normals[k+2]/=len;}}
      }
      mesh.updateVerticesData(B.VertexBuffer.PositionKind,p,true);
      mesh.updateVerticesData(B.VertexBuffer.NormalKind,normals);
      if(material===mat||material===brows)mesh.updateVerticesData(B.VertexBuffer.UVKind,uv);
      if(material!==liner)mesh.updateVerticesData(B.VertexBuffer.ColorKind,col);
    }
    return {vertex,upload,rows,mesh,edgeNormals};
  }
  function eye(side){
    const cornea=patch("eye",12,mat,side),upper=patch("upper-lid",6,lid,side);
    const lower=patch("lower-lid",5,lid,side,true),lash=patch("lash",2,liner,side);
    const brow=patch("brow",6,brows,side),arc=[];
    const wing=patch("wing",2,liner,side);
    let flourish=false;
    let lastBlink=-1;
    function fit(a,depth){
      const feminine=a.gender==="female",preset=facePreset(a.face);
      flourish=false;
      wing.mesh.setEnabled(false);
      const scale=({small:.92,large:1.08})[a.eyeSize]||1;
      const width=preset.eyeWidth*(feminine?1.018:1)*scale*(preset.expression==='cheerful'?.93:.895);
      const lift=preset.eyeLift+(({soft:-.005,lifted:.006})[a.eyeShape]??0);
      const openness=preset.eyeOpen*((({soft:1.07,lifted:.95})[a.eyeShape])||1);
      const thick=({fine:.63,bold:1.22})[a.brows]||1;
      const cy=preset.eyeY,centre=preset.eyeCentre;
      const globeR=Math.max(.108,width*1.28),globeZ=depth(side*centre,cy)+.018-globeR;
      function globe(x,y){
        const dx=x-side*centre,dy=y-cy;
        return globeZ+Math.sqrt(Math.max(.00001,globeR*globeR-dx*dx-dy*dy));
      }
      function normalAt(x,y){
        const n=new B.Vector3(depth(x-.006,y)-depth(x+.006,y),depth(x,y-.006)-depth(x,y+.006),.012);
        return n.normalize().asArray();
      }
      for(let i=0;i<=columns;i++){
        const t=2*i/columns-1,q=Math.max(0,1-t*t),arcH=q**preset.eyeCurve;
        const x=side*(centre+t*width);
        const base=cy+(lift+(feminine?.003:0))*t;
        const arch=arcH*(1-preset.innerRound*.62*t);
        const top=base+preset.eyeTop*.99*(feminine?1.035:1)*arch*scale*openness;
        const bottom=base-preset.eyeBottom*.94*(feminine?1.026:1)*arcH*(1-.08*t)*scale*openness;
        const zt=Math.min(depth(x,top)+.003+.022*q,Math.max(depth(x,top)+.0018,globe(x,top))+.0015*arcH),zb=Math.min(depth(x,bottom)+.003+.021*q,Math.max(depth(x,bottom)+.0015,globe(x,bottom))+.0012*arcH);
        const outerTop=top+(.028+(preset.expression==='confident'?.004:0))*arcH,outerBottom=bottom-.019*arcH;
        upper.edgeNormals[i]=normalAt(x,outerTop);
        lower.edgeNormals[i]=normalAt(x,outerBottom);
        const size=.239*scale*preset.iris*(feminine?1.018:1);
        arc[i]={x,top,bottom,zt,zb,arcH,q,outerTop,outerBottom,
          zTop:depth(x,outerTop)-.001,zBottom:depth(x,outerBottom)-.001,
          line:(feminine?.0055:.0038)*arcH*(1+t*.40),
          u:.5+(x-side*(centre-.002))/size,cy:cy+.007,size,globeZ,globeR,centre:side*centre,faceDepth:depth,sideT:t};
        // Broad inner brow, a higher arch on one side, then a tapered tail.
        const v=.5-.5*Math.cos(i/columns*Math.PI),bStart=centre-width-.006,bEnd=centre+width+.026,bx=side*mix(bStart,bEnd,v);
        const browArch=preset.browArch+(feminine?.003:0)+(a.brows==="arched"?.009:0);
        const by=preset.browY+browArch*Math.sin(v**1.17*Math.PI)+preset.browSlope*v
          +preset.browInner*Math.exp(-(((v-.1)/.19)**2))+preset.browTail*v**3+side*preset.browAsym*(.67-.35*v)+(feminine?.003:0);
        const w=preset.brow*(feminine?.83:1)*thick*(1-v**1.7)*Math.min(1,(v*10)**.45);
        for(let j=0;j<=brow.rows;j++){
          const h=j/brow.rows,yy=by+w*(h-.5),shade=.84+.11*Math.sin(Math.PI*h)+.043*Math.sin(i*3.7+h*3.8)+.028*Math.cos(i*7.3-h*2.2);
          brow.vertex(i,j,bx,yy,depth(bx,yy)+.001+.0045*Math.sin(Math.PI*h)*Math.sin(Math.PI*v)**.4,shade,shade,shade,v,h);
        }
      }
      brow.upload();
      lastBlink=-1;
      blink(0);
    }
    function blink(b){
      if(Math.abs(lastBlink-b)<.0001)return;
      lastBlink=b;
      for(let i=0;i<=columns;i++){
        const {x,top,bottom,zt,zb,arcH,q,outerTop,outerBottom,zTop,zBottom,line,u,cy,size,globeZ,globeR,centre,faceDepth,sideT}=arc[i];
        const lo=.24*b,hi=1-.76*b;
        const depth=v=>{const y=mix(bottom,top,v),G=globeZ+Math.sqrt(Math.max(.00001,globeR*globeR-(x-centre)**2-(y-(cy-.007))**2));
          const F=faceDepth(x,y);return Math.min(F+.0022+.024*q,Math.max(F+.0012,mix(zb,zt,v),G+.0014*q));};
        for(let j=0;j<=cornea.rows;j++){
          const h=j/cornea.rows,v=mix(lo,hi,h),y=mix(bottom,top,v);
          const upperShadow=.23*h**3,corner=.076*(1-q)**3,inner=.105*Math.exp(-(((sideT+1)/.19)**2))*Math.sin(Math.PI*h)**.6;
          const shade=1-upperShadow-corner-.015*(1-h)**4;
          cornea.vertex(i,j,x,y,depth(v),shade,shade*(1-inner),shade*(1-inner*.84),u,.5+(y-cy)/size);
        }
        const up=mix(bottom,top,hi),down=mix(bottom,top,lo);
        for(let j=0;j<=upper.rows;j++){
          const h=j/upper.rows,bulge=Math.sin(Math.PI*h)*arcH;
          const tone=.958+.026*h-.064*Math.exp(-(((h-.59)/.17)**2))*arcH;
          upper.vertex(i,j,x,mix(up,outerTop,h),mix(depth(hi),zTop,h)+.0055*bulge,
            tone,tone*(.96+.04*h),tone*(.98+.02*h));
        }
        for(let j=0;j<=lower.rows;j++){
          const h=j/lower.rows,bulge=Math.sin(Math.PI*h)*arcH;
          const tone=.969+.023*Math.min(1,h*3)-.026*Math.sin(h*Math.PI)*arcH;
          lower.vertex(i,j,x,mix(down,outerBottom,h),mix(depth(lo),zBottom,h)+.001*bulge,
            tone,tone*(.97+.03*h),tone*(.98+.02*h));
        }
        for(let j=0;j<=lash.rows;j++){
          const h=j/lash.rows;
          lash.vertex(i,j,x,up+(h-.46)*line,depth(hi)+arcH*(.0018+.0021*Math.sin(h*Math.PI)));
        }
      }
      if(flourish){
        // Fan the liner from the outer third of the lid and carry it
        // through each blink, keeping the tip clear of the cheek.
        for(let i=0;i<=columns;i++){
          const t=i/columns;
          const index=columns-6+Math.min(6,t*10),k=Math.floor(index);
          const pt=arc[k],end=arc[Math.min(k+1,columns)];
          const h=1-.76*b;
          const up=mix(mix(pt.bottom,pt.top,h),mix(end.bottom,end.top,h),index-k);
          const z=mix(mix(pt.zb,pt.zt,h),mix(end.zb,end.zt,h),index-k)+
            .011*mix(pt.q,end.q,index-k)*4*h*(1-h);
          const offset=Math.max(0,t-.6)*2.5;
          const x=mix(pt.x,end.x,index-k)+side*.032*offset;
          const y=up+.017*offset;
          for(let j=0;j<=2;j++){
            const yy=y+(j/2-.24)*(.007+.006*Math.sin(4*t))*(1-offset);
            wing.vertex(i,j,x,yy,z+.004-.023*offset);
          }
        }
        wing.upload();
      }
      // A closed eye is a seam between the two lids.
      cornea.mesh.setEnabled(b<.998);
      for(const part of [cornea,upper,lower,lash])part.upload();
    }
    return {fit,blink,brow:brow.mesh};
  }
  const pair=[eye(-1),eye(1)];
  let shade="brown",lastFit="",next=2.24,count=0;
  function apply(a,depth,key){
    if(a.eyes!==shade){shade=a.eyes;texture.update(eyeMap(shade));}
    const base=B.Color3.FromHexString(a.skin),tone=skinSurface(B,base,scene.imageProcessingConfiguration.toneMappingEnabled);
    lid.diffuseColor=tone.diffuse;lid.emissiveColor=tone.emissive;
    const park=scene.imageProcessingConfiguration.toneMappingEnabled,depthTone=clamp((.68-Math.max(base.r,base.g,base.b))/.44),energy=(park?.75:.903)-.030*depthTone;mat.diffuseColor.set(energy,energy,energy);mat.emissiveColor.set(park?.028:.017,park?.027:.016,park?.026:.015);
    const h=B.Color3.FromHexString(a.hair);brows.diffuseColor=h.scale(.83);liner.diffuseColor=B.Color3.Lerp(new B.Color3(.20,.13,.10),h,.35).scale(a.gender==="female"?.84:.93);
    const fitKey=[key,a.eyeSize,a.eyeShape,a.brows].join('/');
    if(fitKey!==lastFit){for(const e of pair)e.fit(a,depth);lastFit=fitKey;}
  }
  function pose(time,walk,flight){
    const t=time-next;
    const closed=t<0?0:t<.073?t/.073:t<.103?1:clamp(1-(t-.103)/.127);
    if(t>.23)next=time+3.5+1.1*Math.cos(++count*2.57);
    const rest=1-walk;
    // Gaze shifts between small fixation points, with a slower head follow.
    texture.uOffset=.025*Math.tanh(4*Math.sin(time*1.42))*rest;
    texture.vOffset=.008*Math.sin(time*1.89)*rest-.012*flight;
    for(let i=0;i<pair.length;i++){
      pair[i].blink(.5-.5*Math.cos(Math.PI*closed));
      pair[i].brow.position.y=.0020*Math.sin(time*2.7+i)*rest+.006*flight;
    }
  }
  return {apply,pose};
}
