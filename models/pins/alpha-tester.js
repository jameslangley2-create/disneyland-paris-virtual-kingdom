// Keep the pin metadata/art forever, even after its alpha-period sale retires.
// At retirement set ON_SALE false and remove the server catalogue row (see README).
export const ALPHA_TESTER_ON_SALE=true;
export const alphaTesterPin=Object.freeze({
 id:"alpha-tester-pin",name:"Alpha Tester",price:2000,
 subtitle:"Founding Collection · Alpha-exclusive",series:"Founding Collection",
 rarity:"Rare · Limited Edition",tradeable:true,release:"Alpha Period",
});
const artworkURL=new URL("./alpha-tester.webp?v=1",import.meta.url).href;
export function alphaTesterArt(size=""){
 return '<div class="pin-art '+(size==="small"?"small":"")+'"><img class="pin-svg" style="display:block;width:100%;height:100%;object-fit:contain" src="'+artworkURL+'" alt="Alpha Tester limited edition enamel pin" draggable="false"></div>';
}
