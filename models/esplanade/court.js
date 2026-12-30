import {isLowMemoryScene} from "../graphics/low-memory-textures.js?v=1";
// Four raised, elliptical beds face the centre. The game uses these same
// dimensions for the kerbs, the paving underneath and the walkable edge.
export const blossom={x:17.25,z:100.45,r:2.15};
export const beds=[];
for(const sx of [-1,1])for(const sz of [-1,1]){
  beds.push({x:sx*11.52,z:112+sz*9.98,angle:Math.atan2(-sx*11.52,sz*9.98),
    rx:4.18,rz:1.77});
}
export function amongFlowers(x,z){
  if(Math.abs(Math.abs(x)-blossom.x)<blossom.r+.32&&Math.abs(z-blossom.z)<blossom.r+.32)return true;
  return beds.some(b=>{
    const dx=x-b.x,dz=z-b.z,c=Math.cos(b.angle),s=Math.sin(b.angle);
    return ((c*dx+s*dz)/(b.rx+.32))**2+((c*dz-s*dx)/(b.rz+.32))**2<1;
  });
}

// The light map is multiplied into the material using a second set of UVs.
// Hand-set contact shading stays in place at low graphics settings too.
export function finishCourt(scene,mesh,compact){
  const B=BABYLON,low=isLowMemoryScene(scene),px=low?512:compact?1024:2048;
  const map=new B.DynamicTexture("esplanade-inlays",px,scene,!low);
  map.anisotropicFilteringLevel=low?1:4;
  map.wrapU=map.wrapV=B.Texture.CLAMP_ADDRESSMODE;
  const ctx=map.getContext();
  ctx.fillStyle="#fff";ctx.fillRect(0,0,px,px);
  ctx.translate(px/2,px/2);ctx.scale(px/72,px/52);
  function border(w,d,thickness,colour){
    ctx.lineWidth=thickness;ctx.strokeStyle=colour;
    ctx.strokeRect(-w/2,-d/2,w,d);
  }
  border(68,48,.72,"#bd856e");border(67,47,.13,"#82483c");
  border(69,49,.14,"#95644f");
  for(let i=0;i<8;i++){
    ctx.save();
    ctx.rotate(i*Math.PI/4);
    // Twin bands of terra cotta setts, with a finely gilded border.
    const length=i%2?32.6:i%4===0?23.45:33.45;
    const half=i%2?.97:2.12;
    for(const side of [-1,1]){
      const x=side*half;
      ctx.fillStyle="#95503a";ctx.fillRect(x-.245,10,.49,length-10);
      for(let j=0;j<length-10;j+=.38){
        ctx.fillStyle=["#d48c70","#c67d67","#d39076","#df9879"][Math.floor(j/.38)%4];
        ctx.fillRect(x-.16,10+j,.32,.345);
      }
      ctx.fillStyle="#efbc71";ctx.fillRect(x-.215,10,.04,length-10);
      ctx.fillRect(x+.175,10,.04,length-10);
    }
    ctx.restore();
  }
  function shade(x,z,rx,rz,density,turn=0){
    ctx.save();ctx.translate(x,z-112);ctx.rotate(turn);ctx.scale(rx,rz);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    for(const [r,a] of [[0,1],[.61,.91],[.82,.42],[1,0]]){
      g.addColorStop(r,"rgba(47,32,47,"+density*a+")");
    }
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  for(const b of beds){
    shade(b.x,b.z,5.7,2.7,.48,b.angle);
    shade(b.x-.65,b.z-.5,5.7,3,.23,b.angle);
    ctx.save();ctx.translate(b.x,b.z-112);ctx.rotate(b.angle);
    for(const [pad,line,colour] of [[.33,.52,"#b48069"],[.59,.067,"#905240"],[.43,.06,"#ffca8e"]]){
      ctx.beginPath();ctx.ellipse(0,0,b.rx+pad,b.rz+pad,0,0,2*Math.PI);
      ctx.lineWidth=line;ctx.strokeStyle=colour;ctx.stroke();
    }
    ctx.restore();
  }
  for(const side of [-1,1]){
    for(const z of [91,132])shade(side*15,z,3.68,1.54,.56,side*(z<112?.62:-.62));
    shade(side*blossom.x,blossom.z,4,4,.51);
    for(const z of [96,128])shade(side*33.9,z,4.46,4.38,.49);
    shade(side*18,126,1.13,1.13,.54);
    for(const z of [92,108,132])shade(side*34,z,1.13,1.13,.51);
    shade(-20.45,113+side*4.98,.86,.79,.54);
    shade(27,113+side*4.8,1.08,1.03,.59);
  }
  shade(-27,113,8.05,11.93,.66);
  shade(-22.1,113,2.18,9.41,.25);
  shade(27,91,8.49,9.45,.47);
  shade(26.45,112.2,2,7.55,.21);
  map.update(false);
  const xyz=mesh.getVerticesData(B.VertexBuffer.PositionKind),uv=[];
  for(let i=0;i<xyz.length;i+=3)uv.push(.5+xyz[i]/72,.5+xyz[i+2]/52);
  mesh.setVerticesData(B.VertexBuffer.UV2Kind,uv);
  map.coordinatesIndex=1;
  mesh.material.lightmapTexture=map;
  mesh.material.useLightmapAsShadowmap=true;
}
