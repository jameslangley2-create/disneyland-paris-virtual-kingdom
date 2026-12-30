// Keep authored art in its original virtual coordinate space while reducing
// actual Canvas2D and GPU texture allocations on WebKit compatibility builds.
export function zonePaintTexture(scene,name,width,height,draw,lowMemory=false){
 const B=BABYLON,ratio=lowMemory?Math.min(.5,512/Math.max(width,height)):1;
 const w=Math.max(16,Math.round(width*ratio)),h=Math.max(16,Math.round(height*ratio));
 const tex=new B.DynamicTexture(name,{width:w,height:h},scene,!lowMemory);
 const ctx=tex.getContext();
 try{
  if(lowMemory){ctx.save();ctx.scale(w/width,h/height);}
  draw(ctx,width,height);
  if(lowMemory)ctx.restore();
  tex.update();tex.anisotropicFilteringLevel=lowMemory?1:4;return tex;
 }catch(error){tex.dispose();throw error;}
}
// Use compact buffer storage rather than retaining JavaScript number-array
// batches in geometry. Keep desktop geometry/material choices unchanged.
export function compactVertexData(data,lowMemory=false){
 if(!lowMemory)return data;
 for(const k of ['positions','normals','uvs','colors'])if(data[k])data[k]=Float32Array.from(data[k]);
 if(data.indices)data.indices=(data.positions.length/3<=65535?Uint16Array:Uint32Array).from(data.indices);
 return data;
}
