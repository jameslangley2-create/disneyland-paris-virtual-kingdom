// Standard pins use one consistent price; shop-only placement is not rarity.
export const OPEN_EDITION_PIN_PRICE=50;
export const mainStreetPin=Object.freeze({
 id:"main-street-usa-pin",name:"Main Street U.S.A.",price:OPEN_EDITION_PIN_PRICE,
 subtitle:"Main Street · Emporium exclusive",series:"Main Street Memories",
 rarity:"Open Edition",tradeable:true,release:"Core Collection"
});
const artworkURL=new URL("./main-street-usa.png?v=1",import.meta.url).href;
export function mainStreetPinArt(size=""){
 return '<div class="pin-art '+(size==="small"?"small":"")+'"><img class="pin-svg" style="display:block;width:100%;height:100%;object-fit:contain" src="'+artworkURL+'" alt="Main Street U.S.A. collectible enamel pin" draggable="false"></div>';
}
