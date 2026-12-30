import {facePreset} from "./face-presets.js?v=1";
// A curved window over one painted iris per eye. The lids move over a fixed
// eye-space UV field so neither the pupil nor the catchlights squash in a blink.
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,u)=>a+(b-a)*u;
const g=(x,y,s,t)=>Math.exp(-(x*x/(s*s)+y*y/(t*t)));
const irises={hazel:[151,101,38],brown:[128,66,29],green:[79,133,82],blue:[65,139,199],grey:[131,148,163]};
const maps=new Map();
function eyeMap(name){
  if(maps.has(name))return maps.get(name);
  const size=256,pixels=new Uint8Array(size*size*4);
  const tint=irises[name]||irises.brown;
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i-128)/43,y=(j-128)/43,r=Math.sqrt(x*x+y*y),a=Math.atan2(y,x);
    const iris=clamp((1-r)*45),edge=.38+.62*clamp((.965-r)*10);
    const spokes=1+.03*Math.sin(48*a+5*r)+.035*Math.sin(65*a-3*r)+.016*Math.cos(105*a);
    const brightness=edge*spokes*(.82-.46*y+.12*Math.cos(r*14));
    const pupil=clamp((.43-r)*35);
    const white=clamp((.105-Math.hypot(x-.30,y-.35))*35)+.66*g(x+.41,y+.29,.060,.052);
    const gloss=.17*g(x-.08,y-.61,.58,.24)+.12*g(x+.18,y+.77,.54,.105);
    for(let c=0;c<3;c++){
      const rgb=mix([235,232,222][c],mix(tint[c]*brightness,[22,14,18][c],pupil),iris);
      pixels[4*(j*size+i)+c]=Math.min(255,Math.round(mix(rgb,255,clamp(white+gloss))));
    }
    pixels[4*(j*size+i)+3]=255;
  }
  maps.set(name,pixels);
  return pixels;
}

export function makeEyes({B,scene,skinHead,add,material}){
  const mat=material("cornea","#ffffff",.02,96),lid=material("orbit","#ffffff",.03);
  const liner=material("lash","#281514",.012),brows=material("arch","#241b18",.035);
  const texture=B.RawTexture.CreateRGBATexture(eyeMap("brown"),256,256,scene,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
  texture.wrapU=texture.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  mat.diffuseTexture=texture;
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
        for(let k=0;k<p.length;k+=3){
          normals[k]*=.45;normals[k+1]*=.30;normals[k+2]=.92;
        }
      }
      mesh.updateVerticesData(B.VertexBuffer.PositionKind,p,true);
      mesh.updateVerticesData(B.VertexBuffer.NormalKind,normals);
      if(material===mat)mesh.updateVerticesData(B.VertexBuffer.UVKind,uv);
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
      const width=preset.eyeWidth*(feminine?1.035:1)*scale;
      const lift=preset.eyeLift+(({soft:-.005,lifted:.006})[a.eyeShape]??0);
      const openness=preset.eyeOpen*((({soft:1.07,lifted:.95})[a.eyeShape])||1);
      const thick=({fine:.63,bold:1.22})[a.brows]||1;
      const cy=.047,centre=preset.eyeCentre;
      function normalAt(x,y){
        const n=new B.Vector3(depth(x-.006,y)-depth(x+.006,y),depth(x,y-.006)-depth(x,y+.006),.012);
        return n.normalize().asArray();
      }
      for(let i=0;i<=columns;i++){
        const t=2*i/columns-1,q=Math.max(0,1-t*t),arcH=q**.72;
        const x=side*(centre+t*width);
        const base=cy+(lift+(feminine?.005:0))*t;
        const top=base+(feminine?.044:.041)*arcH*(1-.16*t)*scale*openness;
        const bottom=base-(feminine?.032:.029)*arcH*(1-.07*t)*scale*openness;
        const zt=depth(x,top)+.002+.004*arcH,zb=depth(x,bottom)+.002+.0035*arcH;
        const outerTop=top+.020*arcH,outerBottom=bottom-.014*arcH;
        upper.edgeNormals[i]=normalAt(x,outerTop);
        lower.edgeNormals[i]=normalAt(x,outerBottom);
        const size=.274*scale*(feminine?1.07:1);
        arc[i]={x,top,bottom,zt,zb,arcH,q,outerTop,outerBottom,
          zTop:depth(x,outerTop)-.001,zBottom:depth(x,outerBottom)-.001,
          line:(feminine?.0065:.0055)*arcH*(1+t*.49),
          u:.5+(x-side*(centre-.006))/size,cy,size};
        // Broad inner brow, a higher arch on one side, then a tapered tail.
        const v=.5-.5*Math.cos(i/columns*Math.PI),bx=side*(.048+.213*v);
        const arch=preset.browArch+(feminine?.004:0)+(side===1?.003:0)+(a.brows==="arched"?.009:0);
        const by=preset.browY+arch*Math.sin(v**1.33*3.43)-.010*v+.002*side+(feminine?.003:0);
        const w=preset.brow*(feminine?.82:1)*thick*(1-v**2.1)*Math.min(1,(v*11)**.4);
        for(let j=0;j<=brow.rows;j++){
          const h=j/brow.rows,yy=by+w*(h-.5),shade=.73+.21*Math.sin(Math.PI*h)+.06*Math.sin(i*6+h*3);
          brow.vertex(i,j,bx,yy,depth(bx,yy)+.001+.009*Math.sin(Math.PI*h)*Math.sin(Math.PI*v)**.4,shade);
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
        const {x,top,bottom,zt,zb,arcH,q,outerTop,outerBottom,zTop,zBottom,line,u,cy,size}=arc[i];
        const lo=.24*b,hi=1-.76*b;
        const depth=v=>mix(zb,zt,v)+.011*q*4*v*(1-v);
        for(let j=0;j<=cornea.rows;j++){
          const h=j/cornea.rows,v=mix(lo,hi,h),y=mix(bottom,top,v);
          const shade=1-.27*h**3-.022*(1-h)**5-.21*(1-q)**3;
          cornea.vertex(i,j,x,y,depth(v),shade,shade*.99,shade*.985,u,.5+(y-cy-.004)/size);
        }
        const up=mix(bottom,top,hi),down=mix(bottom,top,lo);
        for(let j=0;j<=upper.rows;j++){
          const h=j/upper.rows,bulge=Math.sin(Math.PI*h)*arcH;
          const tone=.93+.035*h-.006*bulge;
          upper.vertex(i,j,x,mix(up,outerTop,h),mix(depth(hi),zTop,h)+.002*bulge,
            tone,tone*(.96+.04*h),tone*(.98+.02*h));
        }
        for(let j=0;j<=lower.rows;j++){
          const h=j/lower.rows,bulge=Math.sin(Math.PI*h)*arcH;
          const tone=.95+.045*Math.min(1,h*3);
          lower.vertex(i,j,x,mix(down,outerBottom,h),mix(depth(lo),zBottom,h)+.001*bulge,
            tone,tone*(.97+.03*h),tone*(.98+.02*h));
        }
        for(let j=0;j<=lash.rows;j++){
          const h=j/lash.rows;
          lash.vertex(i,j,x,up+(h-.46)*line,depth(hi)+arcH*(.004+.003*Math.sin(h*Math.PI)));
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
    const base=B.Color3.FromHexString(a.skin);
    lid.diffuseColor=base.scale(.826);lid.emissiveColor=base.scale(.117);
    mat.diffuseColor.set(.91,.91,.91);mat.emissiveColor.set(.013,.011,.010);
    brows.diffuseColor=B.Color3.FromHexString(a.hair).scale(.76);
    const fitKey=[key,a.eyeSize,a.eyeShape,a.brows].join('/');
    if(fitKey!==lastFit){for(const e of pair)e.fit(a,depth);lastFit=fitKey;}
  }
  function pose(time,walk,flight){
    const t=time-next;
    const closed=t<0?0:t<.073?t/.073:t<.103?1:clamp(1-(t-.103)/.127);
    if(t>.23)next=time+3.5+1.1*Math.cos(++count*2.57);
    const rest=1-walk;
    // Gaze shifts between small fixation points, with a slower head follow.
    texture.uOffset=.037*Math.tanh(4*Math.sin(time*1.42))*rest;
    texture.vOffset=.012*Math.sin(time*1.89)*rest-.016*flight;
    for(let i=0;i<pair.length;i++){
      pair[i].blink(.5-.5*Math.cos(Math.PI*closed));
      pair[i].brow.position.y=.0020*Math.sin(time*2.7+i)*rest+.006*flight;
    }
  }
  return {apply,pose};
}
