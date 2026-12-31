// Local blue-hour atmosphere. Reuses the park's existing original sky sphere
// and baked-cloud technique, changing only its texture and outdoor lights
// under the already-covered castle zone transition. No extra loading screen.
// All values are restored exactly when returning to Main Street.
import {bakeParkSky} from '../../park-sky.js?v=1';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const blend=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
function noise(x,y){let k=Math.imul(x+3179,1597334677)^Math.imul(y+977,3812015801);k=Math.imul(k^(k>>>14),2246822519);return((k^(k>>>13))>>>0)/4294967295;}
// Preserve the existing cloud silhouettes but translate into a distinctly
// magical violet/blue sunset palette. Subtle stars appear high above the
// horizon only, not over the bright lower cloud band.
export function bakeFantasylandTwilight(width,height,sun){
 const source=bakeParkSky(width,height,[171,199,222],sun),pixels=new Uint8Array(source.length);
 const stars=[];
 for(let x=0;x<width;x++)for(let y=Math.floor(height*.70);y<height*.98;y++)if(noise(x,y)>.9994){const t=(y-height*.7)/(height*.3);stars.push([x,y,.18+.28*t]);}
 for(let j=0;j<height;j++){
  const v=(j+.5)/height,a=(v-.5)*Math.PI,h=Math.sin(a),r=Math.cos(a),high=smooth(0,.97,h),sky=smooth(.02,.60,h);
  for(let i=0;i<width;i++){
   const k=(j*width+i)*4,theta=(i+.5)/width*Math.PI*2,facing=clamp(sun.x*Math.cos(theta)*r+sun.z*Math.sin(theta)*r+sun.y*h);
   const gold=facing**5*(1-high)*smooth(.015,.17,h),cloud=smooth(.18,.72,(source[k]-50)/220)*(1-smooth(.74,.99,h))*smooth(.013,.12,h);
   let horizon=[99,96,147],zenith=[24,39,96],rgb=h<0?horizon:zenith.map((c,q)=>blend(horizon[q],c,high));
   rgb[0]+=36*gold;rgb[1]+=17*gold;rgb[2]+=1*gold;
   const duskCloud=[148+31*gold,125+13*gold,175+6*gold];
   const opacity=cloud*.62;for(let q=0;q<3;q++)rgb[q]=blend(rgb[q],duskCloud[q],opacity)+(noise(i,j)-.5)*1.6;
   if(h<0)rgb=horizon;
   for(let q=0;q<3;q++)pixels[k+q]=Math.round(clamp(rgb[q],0,255));pixels[k+3]=255;
  }
 }
 for(const [x,y,strength] of stars){const k=(y*width+x)*4;for(let n=0;n<3;n++)pixels[k+n]=Math.round(blend(pixels[k+n],[226,222,248][n],strength));}
 return pixels;
}
export function createFantasylandTwilight(scene,{compact=false}={}){
 const B=BABYLON,sun=scene.getLightByName('sun'),hemi=scene.getLightByName('sky-light'),sky=scene.getMeshByName('park-sky');
 let original=null,tex=null,active=false,failed=false;
 const rgb=(r,g,b)=>new B.Color3(r,g,b);
 function enter(){
  if(active||!sun||!hemi||!sky?.material)return false;
  // Preserve whatever the park's actual daylight/weather settings were at
  // the moment of entry. Do not modify light enable state, shadow mode,
  // camera, exposure, sky mesh, or any interior room's own light sources.
  original={sunIntensity:sun.intensity,sunDiffuse:sun.diffuse.clone(),hemiIntensity:hemi.intensity,hemiDiffuse:hemi.diffuse.clone(),hemiGround:hemi.groundColor.clone(),fog:scene.fogColor.clone(),clear:scene.clearColor.clone(),skyTexture:sky.material.emissiveTexture};
  if(!tex){const w=compact?256:768,h=w/2,bytes=bakeFantasylandTwilight(w,h,sun.direction.negate().normalize());tex=B.RawTexture.CreateRGBATexture(bytes,w,h,scene,!compact,false,B.Texture.TRILINEAR_SAMPLINGMODE);tex.name='fantasyland-blue-hour-panorama';tex.wrapU=B.Texture.WRAP_ADDRESSMODE;tex.wrapV=B.Texture.CLAMP_ADDRESSMODE;}
  sun.intensity=original.sunIntensity*.72;sun.diffuse.copyFrom(rgb(1,.78,.62));hemi.intensity=original.hemiIntensity*.92;hemi.diffuse.copyFrom(rgb(.72,.78,1));hemi.groundColor.copyFrom(rgb(.43,.35,.48));
  scene.fogColor.copyFrom(rgb(99/255,96/255,147/255));scene.clearColor.copyFrom(new B.Color4(99/255,96/255,147/255,original.clear.a));
  sky.material.emissiveTexture=tex;active=true;return true;
 }
 function leave(){
  if(!active||!original)return false;
  sun.intensity=original.sunIntensity;sun.diffuse.copyFrom(original.sunDiffuse);hemi.intensity=original.hemiIntensity;hemi.diffuse.copyFrom(original.hemiDiffuse);hemi.groundColor.copyFrom(original.hemiGround);
  scene.fogColor.copyFrom(original.fog);scene.clearColor.copyFrom(original.clear);sky.material.emissiveTexture=original.skyTexture;
  original=null;active=false;return true;
 }
 const set=wanted=>{if(wanted&&failed)return false;try{return wanted?enter():leave();}catch(error){failed=true;if(active)leave();original=null;console.warn('Fantasyland twilight unavailable; retaining normal daylight',error);return false;}};
 scene.onDisposeObservable.addOnce(()=>{if(active)leave();tex?.dispose();});
 return {set,get active(){return active;},dispose(){leave();tex?.dispose();tex=null;}};
}
