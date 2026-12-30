// Renderer compatibility only. No change to layouts, original authored art,
// usual desktop/mobile textures or any player appearance/account.
export const isLowMemoryScene=scene=>scene?.metadata?.vkLowMemory===true;
export function beginVirtualTexture(scene,name,width,height,cap){
 const B=BABYLON,low=isLowMemoryScene(scene),ratio=low?Math.min(1,cap/Math.max(width,height)):1;
 const w=Math.max(16,Math.round(width*ratio)),h=Math.max(16,Math.round(height*ratio));
 const texture=new B.DynamicTexture(name,{width:w,height:h},scene,!low),ctx=texture.getContext();
 try{if(!ctx)throw Error('Canvas2D unavailable');if(low){ctx.save();ctx.scale(w/width,h/height);}}catch(error){texture.dispose();throw error;}
 let done=false;
 return {texture,ctx,finish(){if(done)return texture;done=true;if(low)ctx.restore();texture.update();if(low)texture.anisotropicFilteringLevel=1;return texture;}};
}
export function virtualPaint(scene,name,w,h,draw,cap){
 const out=beginVirtualTexture(scene,name,w,h,cap);
 try{draw(out.ctx,w,h);return out.finish();}catch(error){out.texture.dispose();throw error;}
}
export function compactPosterURL(url,scene){return isLowMemoryScene(scene)?url.replace(/\.webp(?=$|[?#])/,'-mobile.webp'):url;}
