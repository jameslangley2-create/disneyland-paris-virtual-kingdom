// Source artwork: exact 21 public image links from MyVMKs Wiki Buyable Pins.
// Browser-delivered WebP bytes are preserved in wiki-originals; source attribution
// and per-image URL/digest/dimensions are in wiki-originals/sources.json.
// Original gold frames and glow remain intact, with no third-party runtime requests.
import {OPEN_EDITION_PIN_PRICE} from './main-street.js?v=1';
const rows=[
 ["aladdin","Aladdin","open","disneyCo","A classic Aladdin character collectible."],
 ["alice-wonderland","Alice in Wonderland","open","storybook","An illustrated Alice in Wonderland collectible."],
 ["autopia","Autopia","open","caseys","A classic Autopia attraction collectible."],
 ["blank","Blank Pin","open","pin-stall","The classic blank pin card, with an unmarked glowing centre."],
 ["cinderella","Cinderella","open","storybook","A Cinderella character collectible."],
 ["disney-mgm-studio","Disney-MGM Studio","open","hotel","Celebrate the classic Disney-MGM Studio destination."],
 ["animal-kingdom","Disney’s Animal Kingdom","open","hotel","A classic Disney’s Animal Kingdom destination collectible."],
 ["california-adventure","Disney’s California Adventure","open","hotel","A classic Disney’s California Adventure destination collectible."],
 ["dumbo","Dumbo","open","disneyCo","A classic Dumbo’s Flying Elephants attraction pin."],
 ["epcot","Epcot","open","hotel","A classic Epcot destination collectible."],
 ["fantasyland-castle","Fantasyland Castle (2/9)","open","imports","Retro Fantasyland Castle; number two of the attraction series."],
 ["hong-kong-fantasyland","Hong Kong – Fantasyland","open","imports","A classic Hong Kong Fantasyland souvenir."],
 ["hong-kong-main-street","Hong Kong – Main Street USA","open","emporium","The Hong Kong Main Street souvenir, a distinct collectible from our Paris Main Street pin."],
 ["nightmare-before-christmas","Nightmare Before Christmas","special","candy","Special Collection · Nightmare Before Christmas."],
 ["rocketship","Rocketship","special","caseys","Special Collection · The retro Rocketship attraction."],
 ["snow-white","Snow White","special","storybook","Special Collection · Snow White."],
 ["haunted-mansion","The Haunted Mansion (1/9)","special","emporium","Special Collection · Number one in the retro attraction series."],
 ["matterhorn","The Matterhorn (7/9)","special","pin-stall","Special Collection · Number seven in the retro attraction series."],
 ["pirates-caribbean","The Pirates of the Caribbean (6/9)","special","emporium","Special Collection · Number six in the retro attraction series."],
 ["ring-box-blue","Unopened Ring Box (Blue)","magic","boutique","Decorative magic-themed collectible only. No opening or magic effect implemented."],
 ["ring-box-red","Unopened Ring Box (Red)","magic","boutique","Decorative magic-themed collectible only. No opening or magic effect implemented."]
];
// Retired SKUs remain resolvable for existing ownership and prior rewards.
export const RETIRED_PIN_IDS=Object.freeze(['vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin']);
const retiredIds=new Set(RETIRED_PIN_IDS);
export const isRetiredPin=id=>retiredIds.has(id);
export const activePinIds=ids=>(Array.isArray(ids)?ids:[]).filter(id=>!isRetiredPin(id));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const buyablePins=Object.freeze(rows.map(([key,name,status,shop,detail])=>Object.freeze({id:`vmk-${key}-pin`,name,price:status==='open'?OPEN_EDITION_PIN_PRICE:200,rarity:status==='open'?'Open Edition':status==='magic'?'Magic-themed collectible':'Special Collection',series:status==='open'?'VMK Classics':status==='magic'?'Magic Collectibles':'Retro Special Collection',subtitle:detail,tradeable:true,release:'VMK-inspired collection',historicStatus:status,sourceRetired:status==='special',retired:isRetiredPin(`vmk-${key}-pin`),shop,detail,artwork: `./wiki-originals/${key}.webp`})));
export const buyablePinsById=Object.freeze(Object.fromEntries(buyablePins.map(p=>[p.id,p])));
export const buyableStock=shop=>buyablePins.filter(p=>p.shop===shop&&!p.retired).map(p=>[p.id,p.price,p.detail,p.historicStatus!=='open']);
export function buyablePinArt(pin,size=''){
 const name=esc(pin.name),url=esc(new URL(pin.artwork+'?v=wiki1',import.meta.url).href);
 return `<div class="pin-art wiki-pin-art ${size==='small'?'small':''}"><svg viewBox="0 0 100 100" role="img" aria-label="${name} original VMK pin artwork"><image href="${url}" width="100" height="100" preserveAspectRatio="xMidYMid meet"/></svg></div>`;
}
