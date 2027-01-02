// Exact original physical pin photographed by the player. The in-game shop
// offer is not constrained by the real-world limited edition of 1000.
export const MEDIEVAL_MAGIC_SERIES='Medieval Magic Collection';
export const MICKEY_KNIGHT_PIN_ID='medieval-magic-mickey-knight-pin';
export const MICKEY_KNIGHT_PRICE=150;
export const mickeyKnightPin=Object.freeze({
 id:MICKEY_KNIGHT_PIN_ID,name:'Mickey Knight',subtitle:'Sir Mickey’s Boutique · Medieval Magic Collection',
 series:MEDIEVAL_MAGIC_SERIES,rarity:'Shop Exclusive',price:MICKEY_KNIGHT_PRICE,tradeable:true,
 release:'Original 6 June 2019 · Physical LE 1000',source:'Player-supplied original photographed pin artwork',
 artwork:'./medieval-magic/mickey-knight.webp',reference:10465,originalEdition:1000,
 acquisition:Object.freeze({kind:'shop',location:'Sir Mickey’s Boutique',unlock:'Purchase this individual pin at Sir Mickey’s Boutique for 150 Park Coins.'})
});
export const mickeyKnightStock=Object.freeze([mickeyKnightPin.id,mickeyKnightPin.price,'Mickey in knight armour on horseback, from the Medieval Magic Collection. Exclusive to Sir Mickey’s Boutique · 150 Park Coins.',true]);
let sequence=0;
export function mickeyKnightPinArt(size=''){
 const uid='medieval-magic-mickey-card-'+(++sequence),url=new URL(mickeyKnightPin.artwork+'?v=exact1',import.meta.url).href;
 return `<div class="pin-art medieval-magic-pin-art ${size==='small'?'small':''}"><svg viewBox="0 0 100 100" role="img" aria-label="Mickey Knight collectible enamel pin"><defs><radialGradient id="${uid}"><stop stop-color="#dcf9e8"/><stop offset=".30" stop-color="#70c5dd"/><stop offset=".63" stop-color="#367cb6"/><stop offset="1" stop-color="#193662"/></radialGradient><filter id="${uid}-shadow" x="-12%" y="-12%" width="124%" height="128%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="1.65" stdDeviation="1.25" flood-color="#05182d" flood-opacity=".82"/><feDropShadow dx="0" dy="-.35" stdDeviation=".3" flood-color="#fff1ce" flood-opacity=".36"/></filter></defs><rect x="2" y="2" width="96" height="96" rx="7" fill="url(#${uid})" stroke="#eed079" stroke-width="3"/><path d="M50 6L55 36L81 19L64 44L96 50L65 55L82 81L55 65L50 95L45 65L18 81L35 55L5 50L36 44L19 19L45 36Z" fill="#e7ffff" opacity=".24"/><image href="${url}" x="5.5" y="5.5" width="89" height="89" preserveAspectRatio="xMidYMid meet" filter="url(#${uid}-shadow)"/></svg></div>`;
}
