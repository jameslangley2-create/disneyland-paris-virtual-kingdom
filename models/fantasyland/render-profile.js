// Conservative rear-land profile. iOS WebKit can terminate a tab when peak
// GPU/JS allocations exceed its process limit even if WebGL capabilities are
// nominally high. Compact is the *default* for all coarse-touch/mobile and
// recovered-safe-graphics sessions, not merely a smaller display viewport.
export function fantasylandRenderProfile(scene,options={}){
 const nav=globalThis.navigator,win=globalThis.window;
 const ios=/iPhone|iPad|iPod/i.test(nav?.userAgent||'')||(nav?.platform==='MacIntel'&&(nav.maxTouchPoints||0)>1);
 const coarse=!!win?.matchMedia?.('(pointer: coarse)')?.matches,cap=scene?.getEngine?.()?.getCaps?.()?.maxTextureSize??4096;
 const constrained=!!options.lowMemory||!!options.compact||ios||coarse||cap<2048||(Number.isFinite(nav?.deviceMemory)&&nav.deviceMemory>0&&nav.deviceMemory<=3);
 return Object.freeze({compact:constrained,lowMemory:constrained,ios,textureCap:constrained?224:Infinity,textureSignCap:constrained?320:Infinity});
}
export function virtualTexture(scene,name,w,h,draw,profile,{sign=false}={}){
 const B=BABYLON,cap=sign?profile.textureSignCap:profile.textureCap,scale=profile.lowMemory?Math.min(.5,cap/Math.max(w,h)):1,W=Math.max(16,Math.round(w*scale)),H=Math.max(16,Math.round(h*scale));
 const t=new B.DynamicTexture(name,{width:W,height:H},scene,!profile.lowMemory);try{const c=t.getContext();c.save();c.scale(W/w,H/h);draw(c,w,h);c.restore();t.update();t.anisotropicFilteringLevel=profile.lowMemory?1:4;return t;}catch(error){t.dispose();throw error;}
}
// Typed arrays reduce transient JS heap and retained Geometry CPU buffers
// by ~2x, and use 16-bit indices where each physical batch permits it.
export function uploadTypedGeometry(B,mesh,p,n,u,i,c=null){
 const d=new B.VertexData();d.positions=Float32Array.from(p);d.normals=Float32Array.from(n);d.uvs=Float32Array.from(u);d.indices=p.length/3<=65535?Uint16Array.from(i):Uint32Array.from(i);if(c)d.colors=Float32Array.from(c);d.applyToMesh(mesh);
}
