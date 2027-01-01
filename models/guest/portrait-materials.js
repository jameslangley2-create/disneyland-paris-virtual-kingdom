// Art-directed skin palettes in the two real game lighting regimes. The
// saved swatch remains exact; this only maps its material response.
// Outdoor ACES with strong sun needs lower diffuse energy and a modest
// neutral bounce, otherwise ivory clips white/yellow and espresso loses
// sculpt detail. Studio uses its separate softer key/rim setup.
const clamp=x=>Math.max(0,Math.min(1,x));
function levels(t){const max=Math.max(t.r,t.g,t.b);return {light:clamp((max-.48)/.48),low:clamp((.63-max)/.44)};}
export function portraitSkinColor(B,tint,neck=false){
 const {light,low}=levels(tint),gain=.86-.058*light+.155*low+(neck?.009:0),bounce=.017*low;
 // Preserve each chosen tone, but keep deep brown skin readable in the
 // portrait key and stop light skin from clipping into chalk-white.
 return new B.Color3(tint.r*gain+bounce,tint.g*gain*.995+.81*bounce,tint.b*gain*(1+.018*light)+.73*bounce);
}
export function portraitSkinEmissive(B,tint,neck=false){
 const {low}=levels(tint),g=(neck?.093:.098)+.225*low,b=.009*low;return new B.Color3(tint.r*g+b,tint.g*g+b*.89,tint.b*g+b*.80);
}
export function parkSkinColor(B,tint,neck=false){
 const {light}=levels(tint),max=Math.max(tint.r,tint.g,tint.b),medium=clamp((.75-max)/.50),studio=portraitSkinColor(B,tint,neck),gain=.765-.086*light+.098*medium;
 return new B.Color3(studio.r*gain*1.015,studio.g*gain*.996,studio.b*gain*.985);
}
export function parkSkinEmissive(B,tint,neck=false){
 const {light}=levels(tint),max=Math.max(tint.r,tint.g,tint.b),medium=clamp((.75-max)/.50),studio=portraitSkinColor(B,tint,neck),gain=.163-.024*light+.266*medium;
 // A small same-hue bounce keeps dark skin readable without changing
 // selected complexion or pushing pale skin toward washed-out white.
 return new B.Color3(studio.r*gain,studio.g*gain*1.025,studio.b*gain*1.035);
}
export function skinSurface(B,tint,outdoor,neck=false){return outdoor?
 {diffuse:parkSkinColor(B,tint,neck),emissive:parkSkinEmissive(B,tint,neck)}:
 {diffuse:portraitSkinColor(B,tint,neck),emissive:portraitSkinEmissive(B,tint,neck)};}
