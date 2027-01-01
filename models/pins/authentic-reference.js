// Approved physical/VMK reference artwork only. Stable virtual pin IDs,
// acquisition data, collection names and economy remain authoritative.
const references={
 "castle-holiday-pin": {
  "name": "Fab 5",
  "series": "Christmas 2016 · Disneyland Paris",
  "sourceURL": "https://pinandpop.com/pins/19800/christmas-2016-fab-5",
  "relationship": "Castle and festive characters",
  "sourceLabel": "Authentic Pin & Pop reference photo"
 },
 "disneyland-hotel-pin": {
  "name": "Hotel Facade",
  "series": "Disneyland Hotel (Paris) · 2024",
  "sourceURL": "https://pinandpop.com/pins/77951/disneyland-hotel-paris-hotel-facade",
  "relationship": "Direct location match",
  "sourceLabel": "Authentic Pin & Pop reference photo"
 },
 "castle-pin": {
  "name": "Soft Enamel Le Château de la Belle au Bois Dormant — Disneyland Paris Version",
  "series": "Disneyland Paris · Open Edition",
  "sourceURL": "https://pinandpop.com/pins/75100/disneyland-paris-pink-sleeping-beautys-castle-disneyland-paris",
  "relationship": "Direct attraction match",
  "sourceLabel": "Authentic Pin & Pop reference photo"
 },
 "gifts-pin": {
  "name": "Pooh and Piglet with castle present Jumbo",
  "series": "Christmas 2019 · Disneyland Paris",
  "sourceURL": "https://pinandpop.com/pins/72530/christmas-2019-pooh-and-piglet-with-castle-present-jumbo",
  "relationship": "Castle/present theme; seasonal",
  "sourceLabel": "Authentic Pin & Pop reference photo"
 },
 "mouse-icon-pin": {
  "name": "DLP Mickey Mouse Icon Spinner",
  "series": "Disneyland Paris · Open Edition",
  "sourceURL": "https://pinandpop.com/pins/8506/dlp-mickey-mouse-icon-spinner",
  "relationship": "Mickey icon",
  "sourceLabel": "Authentic Pin & Pop reference photo"
 },
 "fireworks-pin": {
  "name": "Mickey Mouse",
  "series": "Illuminations · Disneyland Paris 2017",
  "sourceURL": "https://pinandpop.com/pins/7376/illuminations-mickey-mouse",
  "relationship": "Real Paris nighttime show",
  "sourceLabel": "Authentic Pin & Pop reference photo"
 },
 "halloween-pin": {
  "name": "Pumpkin Castle ONLY",
  "series": "Halloween 2021 · DLP Halloween Booster Set",
  "sourceURL": "https://pinandpop.com/pins/49407/halloween-2021-dlp-halloween-booster-set-pumpkin-castle-only",
  "relationship": "Direct Halloween castle match",
  "sourceLabel": "Authentic Pin & Pop reference photo"
 },
 "fireworks-treasure-pin": {
  "name": "Mickey Mouse with Skeleton Ghost",
  "series": "Pirates of the Caribbean - Legend of the Golden Pins · Disneyland Paris",
  "sourceURL": "https://pinandpop.com/pins/9158/pirates-of-the-caribbean-legend-of-the-golden-pins-mickey-mouse-with-skeleton-ghost",
  "relationship": "Thematic treasure; retired reward",
  "sourceLabel": "Authentic Pin & Pop reference photo"
 },
 "castle-fireworks-game-pin": {
  "name": "Mickey and Minnie with Castle and Fireworks",
  "series": "Happily Ever After Fireworks Show · Disney Parks 2024",
  "sourceURL": "https://pinandpop.com/pins/77740/happily-ever-after-fireworks-show-mickey-and-minnie",
  "relationship": "Thematic first-show reward",
  "sourceLabel": "Authentic Pin & Pop reference photo"
 },
 "character-master-pin": {
  "name": "Mickey Mouse Family (Fab 5)",
  "series": "Mickey & Friends · Disneyland Paris 2006",
  "sourceURL": "https://pinandpop.com/pins/62120/mickey-mouse-family-fab-5",
  "relationship": "Theme match for meeting characters",
  "sourceLabel": "Authentic Pin & Pop reference photo"
 },
 "fireworks-bronze-medal": {
  "name": "Fireworks Remixed Bronze Pin",
  "series": "Original VMK · 2007",
  "sourceURL": "https://www.disneysonlineworlds.com/Fireworks_Remixed_Bronze_Pin",
  "relationship": "Direct original VMK tier",
  "sourceLabel": "Original VMK archive artwork (approved review)"
 },
 "fireworks-silver-medal": {
  "name": "Fireworks Remixed Silver Pin",
  "series": "Original VMK · 2007",
  "sourceURL": "https://www.disneysonlineworlds.com/Fireworks_Remixed_Silver_Pin",
  "relationship": "Direct original VMK tier",
  "sourceLabel": "Original VMK archive artwork (approved review)"
 },
 "fireworks-gold-medal": {
  "name": "Fireworks Remixed Gold Pin",
  "series": "Original VMK · 2007",
  "sourceURL": "https://www.disneysonlineworlds.com/Fireworks_Remixed_Gold_Pin",
  "relationship": "Direct original VMK tier",
  "sourceLabel": "Original VMK archive artwork (approved review)"
 },
 "fireworks-champion-pin": {
  "name": "Fireworks Magic",
  "series": "Original VMK · Castle Fireworks",
  "sourceURL": "https://www.disneysonlineworlds.com/Fireworks_magic",
  "relationship": "High achievement equivalent; decorative, no magic effect in VK",
  "sourceLabel": "Original VMK archive artwork (approved review)"
 },
 "esmeralda-pin": {
  "name": "NPC – Esmeralda the Fortuneteller",
  "series": "Original VMK NPC pin",
  "sourceURL": "https://www.vmklegacy.com/kb/items/932a48ca29",
  "relationship": "Exact VMK NPC reward",
  "sourceLabel": "Original VMK archive artwork (approved review)"
 }
};
export const authenticPinReferences=Object.freeze(Object.fromEntries(Object.entries(references).map(([id,p])=>[id,Object.freeze({...p,id})])));
export const authenticReferenceFor=id=>Object.hasOwn(authenticPinReferences,id)?authenticPinReferences[id]:null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sequence=0;
export function authenticPinArt(pin,size=''){
 const ref=authenticReferenceFor(pin.id);if(!ref)return null;
 const uid='authentic-pin-card-'+(++sequence),url=esc(new URL('./authentic-reference/'+ref.id+'.webp?v=1',import.meta.url).href),label=esc(ref.name+' — '+ref.series);
 // Same VMK-inspired blue/gold retail card as the rest of the collection.
 // Transparent cutout scales independently inside it, never stretches.
 return `<div class="pin-art authentic-reference-art ${size==='small'?'small':''}"><svg viewBox="0 0 100 100" role="img" aria-label="${label}"><defs><radialGradient id="${uid}"><stop stop-color="#dcf9e8"/><stop offset=".30" stop-color="#70c5dd"/><stop offset=".63" stop-color="#367cb6"/><stop offset="1" stop-color="#193662"/></radialGradient></defs><rect x="2" y="2" width="96" height="96" rx="7" fill="url(#${uid})" stroke="#eed079" stroke-width="3"/><path d="M50 6L55 36L81 19L64 44L96 50L65 55L82 81L55 65L50 95L45 65L18 81L35 55L5 50L36 44L19 19L45 36Z" fill="#e7ffff" opacity=".24"/><image href="${url}" x="4" y="4" width="92" height="92" preserveAspectRatio="xMidYMid meet"/></svg></div>`;
}
