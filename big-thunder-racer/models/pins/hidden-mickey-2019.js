// Seven individual designs approved in the enlarged in-game Pinbook preview.
// These are earned rewards, never shop stock. Physical pin imagery is preserved
// as lossless local assets, with exact source/provenance in asset-provenance.json.
export const HIDDEN_MICKEY_SERIES='2019 Hidden Mickey · Disney Short Films';
export const HIDDEN_MICKEY_TEN_PIN_ID='hm-2019-barnyard-concert-pin';
export const HIDDEN_MICKEY_COMPLETE_PIN_ID='hm-2019-steamboat-willie-pin';
const definitions=[
 ['barn-dance','Barn Dance',26721,'chest'],
 ['barnyard-concert','Barnyard Concert',26722,'ten'],
 ['plane-crazy','Plane Crazy',26718,'chest'],
 ['skeleton-dance','Skeleton Dance',49784,'chest'],
 ['steamboat-willie','Steamboat Willie',26717,'all'],
 ['steamboat-willie-chaser','Steamboat Willie (Chaser)',26727,'chest'],
 ['two-gun-mickey','Two Gun Mickey',26720,'chest']
];
const chestUnlock='Find this design in a Rare Pirates Treasure chest.';
export const hiddenMickeyPins=Object.freeze(definitions.map(([slug,name,reference,kind])=>{
 const chest=kind==='chest',unlock=chest?chestUnlock:kind==='ten'?'Photograph 10 distinct Hidden Mickeys.':'Photograph all 20 Hidden Mickeys.';
 return Object.freeze({id:'hm-2019-'+slug+'-pin',name,subtitle:unlock,series:HIDDEN_MICKEY_SERIES,
  rarity:chest?'Rare Chest Exclusive'+(slug.endsWith('-chaser')?' · Chaser':''):'Quest Exclusive',
  release:'2019 WDW Hidden Mickey · Wave C',source:'Approved Pin & Pop / ParkBound pin photograph',
  artwork:'./hidden-mickey-2019/'+slug+'.webp',reference,tradeable:chest,
  acquisition:Object.freeze({kind:chest?'game':'quest',location:chest?'Pirates Treasure Room':'Hidden Mickey Photo Quest',unlock})});
}));
export const hiddenMickeyPinsById=Object.freeze(Object.fromEntries(hiddenMickeyPins.map(pin=>[pin.id,pin])));
export const HIDDEN_MICKEY_CHEST_PIN_IDS=Object.freeze(hiddenMickeyPins.filter(pin=>pin.tradeable).map(pin=>pin.id));
export const HIDDEN_MICKEY_QUEST_PIN_IDS=Object.freeze([HIDDEN_MICKEY_TEN_PIN_ID,HIDDEN_MICKEY_COMPLETE_PIN_ID]);
let sequence=0;
export function hiddenMickeyPinArt(pin,size=''){
 const uid='hidden-mickey-2019-card-'+(++sequence),name=pin.name.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),url=new URL(pin.artwork+'?v=approved1',import.meta.url).href;
 // Exact approved large 89% photo presentation. Tonal matching is baked into
 // high-quality source images once; shadows remain outside the artwork.
 return `<div class="pin-art hm-2019-pin-art ${size==='small'?'small':''}"><svg viewBox="0 0 100 100" role="img" aria-label="${name} collectible enamel pin"><defs><radialGradient id="${uid}"><stop stop-color="#dcf9e8"/><stop offset=".30" stop-color="#70c5dd"/><stop offset=".63" stop-color="#367cb6"/><stop offset="1" stop-color="#193662"/></radialGradient><filter id="${uid}-shadow" x="-12%" y="-12%" width="124%" height="128%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="1.65" stdDeviation="1.25" flood-color="#05182d" flood-opacity=".82"/><feDropShadow dx="0" dy="-.35" stdDeviation=".3" flood-color="#fff1ce" flood-opacity=".36"/></filter></defs><rect x="2" y="2" width="96" height="96" rx="7" fill="url(#${uid})" stroke="#eed079" stroke-width="3"/><path d="M50 6L55 36L81 19L64 44L96 50L65 55L82 81L55 65L50 95L45 65L18 81L35 55L5 50L36 44L19 19L45 36Z" fill="#e7ffff" opacity=".24"/><image href="${url}" x="5.5" y="5.5" width="89" height="89" preserveAspectRatio="xMidYMid meet" filter="url(#${uid}-shadow)"/></svg></div>`;
}
