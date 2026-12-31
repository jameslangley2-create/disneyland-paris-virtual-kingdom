// Static architectural occlusion. Applied to the existing per-vertex material
// tint, not to the whole scene: deep window reveals and covered verandahs read
// even on low-power hardware without screen-space AO, extra lamps or textures.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const below=(height,y,range)=>y<=height?1-smooth((height-y)/range):0;
export function facadeAmbientFactor({x,y,z,nx,ny,nz,kind,building,top,porch}){
 if(kind==='lamp'||kind==='sign'||kind==='vitrine'||kind==='display')return 1;
 const nearFront=1-smooth((Math.abs(x-building.side*14.05)-.25)/1.17);
 const outline=nearFront*clamp(1-Math.abs(z-building.z)/(building.halfD+.20),.4,1);
 // Surface orientation is deliberately modest to avoid double-darkening real
 // dynamic shadows. Down-facing carved soffits receive less bounced sky.
 const orientation=1-.19*Math.max(0,-ny)+.035*Math.max(0,ny);
 const ground=.10*(1-smooth(y/.7));
 const eave=.14*outline*below(top-.08,y,1.00);
 const balcony=porch==='none'?0:.17*outline*below(porch==='double'?6.91:3.71,y,2.40);
 const second=porch==='double'?.16*outline*below(3.6,y,2.1):0;
 const contact=kind==='glass'?.075*outline:0;
 const neutral=orientation*(1-ground-eave-balcony-second-contact);
 // Cool, unobtrusive ambient rebate in shade; preserve the distinct building
 // paint hue and printed signs, shop window merchandise and lamp emission.
 return clamp(neutral,.70,1.035);
}
// Additional vertical cut elevations for main shell. Continuous boundaries
// are shared by adjacent segments, so interpolation follows lintels/eaves
// instead of smearing a dark corner over an entire facade storey.
export function facadeWallBands(lo,hi,top,porch){
 return [...new Set([lo,hi,top-1.0,top-.34,top-.08,3.71-1.5,3.71-.45,3.71, ...(porch==='double'?[5.9,6.5,6.91]:[])].filter(v=>v>=lo&&v<=hi))].sort((a,b)=>a-b);
}
