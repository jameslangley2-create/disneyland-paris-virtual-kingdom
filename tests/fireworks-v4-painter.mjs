import assert from 'node:assert/strict';
import {paintSurfaceMap,paintCloudVeil} from '../models/fireworks/scenery-painter-v4.js';
class CanvasContext {createImageData(w,h){return{width:w,height:h,data:new Uint8ClampedArray(w*h*4)};}putImageData(image){this.image=image;}}
const styles=['sandstone','wet-cliff','copper','verdigris','pave','limestone','soil'];
for(const style of styles){
 const ctx=new CanvasContext(),normal=new CanvasContext(),again=new CanvasContext();
 paintSurfaceMap(ctx,64,64,style,{normalCtx:normal});paintSurfaceMap(again,64,64,style);
 assert.deepEqual(ctx.image.data,again.image.data,'deterministic diffuse map');
 const px=ctx.image.data,nn=normal.image.data;let lo=255,hi=0;
 for(let i=0;i<px.length;i+=4){assert.equal(px[i+3],255);assert.equal(nn[i+3],255);assert.ok(nn[i+2]>=128,'forward normal');lo=Math.min(lo,px[i]);hi=Math.max(hi,px[i]);}assert.ok(hi-lo>24,style+' contrast range');
}
const veils=[];for(const i of [1,2,3]){const ctx=new CanvasContext();paintCloudVeil(ctx,128,64,i);const d=ctx.image.data;let max=0,visible=0;for(let x=3;x<d.length;x+=4){max=Math.max(max,d[x]);if(d[x])visible++;}assert.ok(max<=100&&visible>0,'low-contrast veil cannot become target-bright');veils.push(d);}
assert.notDeepEqual(veils[0],veils[1]);assert.notDeepEqual(veils[1],veils[2]);
console.log('PASS original seven periodic surface pigments, matching normal maps, three bounded atmospheric veils');
