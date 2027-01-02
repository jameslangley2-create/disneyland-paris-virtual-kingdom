import {fireworksMagicPin,fireworksMagicPinArt} from "./fireworks-magic.js?v=magic-authentic1";
import {mickeyKnightPin,mickeyKnightPinArt} from './medieval-magic.js?v=outfit-knight-0049';
import {hiddenMickeyPinsById,hiddenMickeyPinArt} from './hidden-mickey-2019.js?v=1';
import {anniversaryPinsById,anniversaryPinArt} from "./anniversary.js?v=1";
// Shared pin catalogue and artwork. Both the live game and the public guide
// use this module: add new metadata/art here (or to an imported collection).
import {FIREWORK_REWARDS} from '../fireworks/progression.js?v=piratestreasure1';
import {characters,characterMasterPinId} from '../character-master/quest.js?v=1';
import {hotelPin} from '../hotel-lobby/reception.js?v=1';
import {caseysPin,caseysPinArt} from '../caseys/attendant.js?v=price50';
import {storybookPin,storybookPinArt} from '../storybook/attendant.js?v=price50';
import {fortunePin,fortuneArt} from '../emporium/fortune.js?v=economy1';
import {dragonPin} from '../castle/dragon-visit.js?v=1';
import {buyablePinsById,buyablePinArt} from './buyable-collection.js?v=pin-retirement1';
import {alphaTesterPin,alphaTesterArt} from './alpha-tester.js?v=1';
import {mainStreetPin,mainStreetPinArt,OPEN_EDITION_PIN_PRICE} from './main-street.js?v=card2';
const safariPin=Object.freeze({id:"jungle-cruise-safari-pin",name:"Jungle Cruise",subtitle:"Photo Safari · First successful ranked expedition",series:"Adventureland Adventures",rarity:"Game Exclusive",tradeable:false,release:"Jungle Cruise Photo Safari",source:"Player-supplied pin artwork",acquisition:{kind:"game",location:"Jungle Cruise Photo Safari",unlock:"Complete your first ranked expedition with at least one successful wildlife photograph."}});
const safariPinURL=new URL("./jungle-cruise-pin.webp?v=1",import.meta.url).href;
const caseysChallengePin=Object.freeze({id:"caseys-challenge-pin",name:"Casey’s Hot Dog Champion",subtitle:"Casey’s Corner · 15 completed challenge hot dogs",series:"Main Street Games",rarity:"Game Exclusive",tradeable:false,release:"Casey’s Hot Dog Challenge",source:"Player-supplied pin artwork",acquisition:{kind:"game",location:"Casey’s Corner",unlock:"Successfully complete 15 Hot Dog Challenges (five perfect bites before three misses in each challenge). Each challenge hot dog costs 50 Park Coins. No ordinary meals count."}});
const caseysChallengeURL=new URL("./caseys-challenge.webp?v=1",import.meta.url).href;
const kingdomAdventurerPin=Object.freeze({id:"kingdom-adventurer-quest",name:"Mickey Trip Compass",subtitle:"Disneyland Paris · Voyage / Trip Compass · 2015",series:"Disneyland Paris Voyage / Trip Compass",rarity:"Quest Exclusive",tradeable:false,release:"A Welcome VK Adventure",source:"Real Disneyland Paris open-edition pin · 7 March 2015 · PinPics 108165 · Broc’neyland reference photo",artwork:"../../assets/pins/kingdom-adventurer-quest.svg",acquisition:{kind:"quest",location:"Guest Services · Phoebe",unlock:"Begin A Welcome VK Adventure with Phoebe, buy a Casey’s hot dog, finish a ranked Castle Fireworks show with a positive score, ride Snow White and It’s a Small World, open one Pirates Treasure chest, then return to Phoebe to receive the real-world Mickey Trip Compass pin."}});
const kingdomAdventurerURL=new URL("../../assets/pins/kingdom-adventurer-quest.svg?v=welcome0067",import.meta.url).href;

export const pinCatalog=Object.freeze({
 [fireworksMagicPin.id]:fireworksMagicPin,
 [kingdomAdventurerPin.id]:kingdomAdventurerPin,
 [mickeyKnightPin.id]:mickeyKnightPin,
 ...anniversaryPinsById,
 ...hiddenMickeyPinsById,
 [safariPin.id]:safariPin,
 [caseysChallengePin.id]:caseysChallengePin,
 ...buyablePinsById,
 [alphaTesterPin.id]:alphaTesterPin,
 [mainStreetPin.id]:mainStreetPin,
 ...Object.fromEntries(FIREWORK_REWARDS.map(r=>[r.id,{id:r.id,name:r.label,subtitle:r.score?"Castle Fireworks · "+r.score.toLocaleString()+" points":r.golds?"Castle Fireworks · "+r.golds+" gold shows":"Legacy · Castle Treasure Chest",series:"Castle Games",rarity:"Game Exclusive",glyph:r.glyph,shape:r.chest?"shield":"round",colors:[r.color,"#33476d","#17253a"],tradeable:false,release:"Castle Fireworks game",acquisition:{kind:r.chest?"unavailable":"game",location:r.chest?"Legacy Castle Treasure Chest":"Castle Fireworks rooftop",unlock:r.score?`Reach ${r.score.toLocaleString("en-GB")} points in a completed show.`:r.golds?`Complete ${r.golds} gold-tier shows.`:"Retired first-opening reward from the original Castle Fireworks treasure chest. Existing owners keep it."}}])),

 "castle-fireworks-game-pin":{id:"castle-fireworks-game-pin",name:"Castle Fireworks",subtitle:"Castle Fireworks · First completed show",series:"Castle Games",rarity:"Game Exclusive",glyph:"✦",shape:"shield",colors:["#ffe7a7","#4e6eaf","#132444"],tradeable:false,release:"Castle Fireworks game",acquisition:{kind:"game",location:"Castle Fireworks rooftop",unlock:"Complete your first Castle Fireworks show."}},
 "disney-co-toy-pin":{id:"disney-co-toy-pin",name:"Disney & Co. Toy Shop",subtitle:"Main Street · Toys & Fairground",series:"Main Street Memories",rarity:"Open Edition",glyph:"🎈",shape:"shield",colors:["#f7d78d","#85494c","#305c67"],tradeable:true,release:"Disney & Co.",price:OPEN_EDITION_PIN_PRICE},
 "candy-palace-pin":{id:"candy-palace-pin",name:"Boardwalk Candy Palace",subtitle:"Main Street · Confectionery",series:"Main Street Memories",rarity:"Open Edition",glyph:"🍭",shape:"round",colors:["#f5deac","#c85c83","#3b817c"],tradeable:true,release:"Boardwalk Candy Palace",price:OPEN_EDITION_PIN_PRICE},
 "castle-holiday-pin":{id:"castle-holiday-pin",name:"Castle Christmas",subtitle:"La Boutique du Château · Festive Collection",series:"Seasonal Celebrations",rarity:"Shop Exclusive",glyph:"✧",shape:"round",colors:["#ffe1a4","#a93d52","#1b654e"],tradeable:true,release:"Castle Christmas",price:150},
 [characterMasterPinId]:{id:characterMasterPinId,name:"Character Master",subtitle:"Disneyland Park · Character Quest",series:"Character Classics",rarity:"Quest Exclusive",glyph:"★",shape:"shield",colors:["#e7d295","#3f79bc","#27395f"],tradeable:false,release:"Character Master Reward",acquisition:{kind:"quest",location:"Character meet-and-greets",unlock:`Greet ${characters.map(([,name])=>name).join(", ")} once each; also unlocks Stitch ears.`}},
 [hotelPin.id]:hotelPin,
 [caseysPin.id]:caseysPin,
 [storybookPin.id]:storybookPin,
 [fortunePin.id]:{...fortunePin,acquisition:{kind:"visit",location:"The Emporium · Esmeralda",unlock:"Receive your first fortune from Esmeralda; also awards 50 Park Coins."}},
 [dragonPin.id]:{...dragonPin,source:"Original VMK artwork · Maleficent the Dragon",artwork:"./vmk-archive/maleficent-the-dragon.jpg",acquisition:{kind:"visit",location:"Sleeping Beauty Castle · Dragon grotto",unlock:"Visit the dragon grotto. The first visit awards 100 Park Coins and this pin. Later visits every 12 hours award 50 Park Coins and a 10% chance of the pin if you do not already own it."}},
 "castle-pin":{id:"castle-pin",name:"Sleeping Beauty Castle",subtitle:"Disneyland Paris · Park Icon",series:"Park Icons",rarity:"Open Edition",glyph:"🏰",shape:"shield",colors:["#f8dc91","#b67b35","#3e6a9d"],tradeable:true,release:"Core Collection"},
 "cafe-pin":{id:"cafe-pin",name:"Café Belle",subtitle:"Main Street · Dining",series:"Main Street Memories",rarity:"Open Edition",glyph:"☕",shape:"round",colors:["#f4d28b","#a95b43","#f8e8c7"],tradeable:true,release:"Core Collection"},
 "arcade-pin":{id:"arcade-pin",name:"Discovery Arcade",subtitle:"Main Street · Attraction",series:"Main Street Memories",rarity:"Limited Release",glyph:"🎠",shape:"star",colors:["#f8d77d","#9a4f63","#4d6598"],tradeable:true,release:"Launch Celebration"},
 "gifts-pin":{id:"gifts-pin",name:"Castle Gifts",subtitle:"Castle Courtyard · Souvenir",series:"Park Icons",rarity:"Open Edition",glyph:"🎁",shape:"shield",colors:["#f2d18a","#8c3f4d","#d7aa58"],tradeable:true,release:"Core Collection"},
 "bakery-pin":{id:"bakery-pin",name:"Market Street Bakery",subtitle:"Main Street · Dining",series:"Main Street Memories",rarity:"Open Edition",glyph:"🥐",shape:"round",colors:["#f5d38a","#9b6241","#f7e6c7"],tradeable:true,release:"Core Collection"},
 "mouse-icon-pin":{id:"mouse-icon-pin",name:"Classic Mouse Icon",subtitle:"Character Collection · A timeless friend",series:"Character Classics",rarity:"Limited Edition",glyph:"🐭",shape:"round",colors:["#f7d77c","#b43d42","#202b42"],tradeable:true,release:"Character Classics"},
 "fireworks-pin":{id:"fireworks-pin",name:"Castle Fireworks Spectacular",subtitle:"Night-time Spectacular · Park Event",series:"Park Icons",rarity:"Limited Edition",glyph:"🎆",shape:"star",colors:["#f5d77f","#5b69a8","#263a6a"],tradeable:true,release:"Night-time Collection"},
 "halloween-pin":{id:"halloween-pin",name:"Not-So-Spooky Castle",subtitle:"Halloween at the Kingdom",series:"Seasonal Celebrations",rarity:"Seasonal",glyph:"🎃",shape:"shield",colors:["#f5b35b","#743d83","#25223c"],tradeable:true,release:"Halloween",acquisition:{kind:"unavailable",location:"Seasonal Celebrations",unlock:"Not currently offered in a shop or reward; no release date announced."}},
 "winter-pin":{id:"winter-pin",name:"Enchanted Winter Main Street",subtitle:"Winter Celebration",series:"Seasonal Celebrations",rarity:"Seasonal",glyph:"❄️",shape:"star",colors:["#e7f4ff","#5487bd","#d7b76d"],tradeable:true,release:"Winter",acquisition:{kind:"unavailable",location:"Seasonal Celebrations",unlock:"Not currently offered in a shop or reward; no release date announced."}}
});
export function pinById(id){return Object.hasOwn(pinCatalog,id)?pinCatalog[id]:null;}
let artSequence=0;
export function pinArtwork(pin,size=""){
 if(pin.id===fireworksMagicPin.id)return fireworksMagicPinArt(size);
 if(pin.id===kingdomAdventurerPin.id)return '<div class="pin-art '+(size==="small"?"small":"")+'"><svg viewBox="0 0 100 100" role="img" aria-label="Authentic 2015 Disneyland Paris Mickey Trip Compass collectible pin"><image href="'+kingdomAdventurerURL+'" x="3" y="3" width="94" height="94" preserveAspectRatio="xMidYMid meet"/></svg></div>';
 if(pin.id===mickeyKnightPin.id)return mickeyKnightPinArt(size);
 if(Object.hasOwn(hiddenMickeyPinsById,pin.id))return hiddenMickeyPinArt(pin,size);
 if(Object.hasOwn(anniversaryPinsById,pin.id))return anniversaryPinArt(pin,size);
 if(Object.hasOwn(buyablePinsById,pin.id))return buyablePinArt(pin,size);
 if(pin.id===alphaTesterPin.id)return alphaTesterArt(size);
 if(pin.id===dragonPin.id)return buyablePinArt(pinCatalog[dragonPin.id],size);
 if(pin.id===mainStreetPin.id)return mainStreetPinArt(size);
 if(pin.id===safariPin.id){const uid="safari-card-"+(++artSequence);return '<div class="pin-art '+(size==="small"?"small":"")+'"><svg viewBox="0 0 100 100" role="img" aria-label="Jungle Cruise collectible enamel pin"><defs><radialGradient id="'+uid+'"><stop stop-color="#dcf9e8"/><stop offset=".30" stop-color="#70c5dd"/><stop offset=".63" stop-color="#367cb6"/><stop offset="1" stop-color="#193662"/></radialGradient></defs><rect x="2" y="2" width="96" height="96" rx="7" fill="url(#'+uid+')" stroke="#eed079" stroke-width="3"/><path d="M50 6L55 36L81 19L64 44L96 50L65 55L82 81L55 65L50 95L45 65L18 81L35 55L5 50L36 44L19 19L45 36Z" fill="#e7ffff" opacity=".24"/><image href="'+safariPinURL+'" x="9" y="9" width="82" height="82" preserveAspectRatio="xMidYMid meet"/></svg></div>';}
 if(pin.id===caseysChallengePin.id){const uid="caseys-challenge-card-"+(++artSequence);return '<div class="pin-art '+(size==="small"?"small":"")+'"><svg viewBox="0 0 100 100" role="img" aria-label="Casey’s Hot Dog Champion collectible enamel pin"><defs><radialGradient id="'+uid+'"><stop stop-color="#dcf9e8"/><stop offset=".30" stop-color="#70c5dd"/><stop offset=".63" stop-color="#367cb6"/><stop offset="1" stop-color="#193662"/></radialGradient></defs><rect x="2" y="2" width="96" height="96" rx="7" fill="url(#'+uid+')" stroke="#eed079" stroke-width="3"/><path d="M50 6L55 36L81 19L64 44L96 50L65 55L82 81L55 65L50 95L45 65L18 81L35 55L5 50L36 44L19 19L45 36Z" fill="#e7ffff" opacity=".24"/><image href="'+caseysChallengeURL+'" x="8" y="8" width="84" height="84" preserveAspectRatio="xMidYMid meet"/></svg></div>';}
 const c=pin.colors||["#f5d58c","#a34b50","#263c60"];
 const id=pin.id;
 const shapes={
  star:"M50 3 L61 35 L96 36 L68 57 L78 94 L50 73 L22 94 L32 57 L4 36 L39 35 Z",
  shield:"M50 4 L89 18 L85 62 Q78 84 50 97 Q22 84 15 62 L11 18 Z",
  round:"M50 4 C76 4 96 24 96 50 C96 76 76 96 50 96 C24 96 4 76 4 50 C4 24 24 4 50 4 Z"
 };
 const silhouette=shapes[pin.shape]||shapes.round;
 let art="";
 switch(id){
  case "fireworks-bronze-medal":
  case "fireworks-silver-medal":
  case "fireworks-gold-medal":
  case "fireworks-champion-pin":
   art='<circle cx="50" cy="45" r="28" fill="#223654" stroke="'+c[0]+'" stroke-width="4"/><path d="M50 19L56 37L75 38L60 49L65 67L50 56L35 67L40 49L25 38L44 37Z" fill="'+c[0]+'" stroke="#fff3c4" stroke-width="1.4"/><path d="M24 75H76L70 85H30Z" fill="'+c[0]+'"/><text x="50" y="82" font-size="6.8" text-anchor="middle" font-weight="bold" fill="#182b45">'+(pin.id.includes("champion")?"CHAMPION":pin.glyph)+'</text>';break;
  case "fireworks-treasure-pin":
   art='<path d="M21 48Q21 30 37 30H63Q79 30 79 48V74H21Z" fill="#6e478d" stroke="#f6d28b" stroke-width="3"/><path d="M21 49H79M32 31V74M68 31V74" stroke="#f6d28b" stroke-width="4"/><rect x="44" y="47" width="12" height="13" rx="3" fill="#f7d681"/><circle cx="50" cy="51" r="2.4" fill="#3a3557"/><path d="M50 53V57" stroke="#3a3557" stroke-width="2"/><path d="M30 17H70L63 25H37Z" fill="#f7d681"/><text x="50" y="82" font-size="7" text-anchor="middle" fill="#fae6a8" font-weight="bold">TREASURE</text>';break;
  case "castle-fireworks-game-pin":
   art='<path d="M21 77H79V70H74V51H68V41L64 34L60 41V50H55V31L50 19L45 31V50H40V41L36 34L32 41V51H26V70H21Z" fill="#d6c5e8" stroke="#f7d991" stroke-width="2"/><path d="M43 77V64Q50 55 57 64V77" fill="#182d57" stroke="#ecd18a" stroke-width="1.7"/><g stroke="#ffde8e" stroke-width="1.8" stroke-linecap="round"><path d="M29 11V24M23 17H35M25 13L33 21M33 13L25 21M72 13V29M64 21H80M67 16L77 26M77 16L67 26M50 4V14M45 9H55"/></g><path d="M19 79H81L73 88H27Z" fill="#e9c574" stroke="#fff2c3"/><text x="50" y="86" font-size="5.4" text-anchor="middle" font-weight="bold" fill="#243758">FIREWORKS</text>';break;
  case "disney-co-toy-pin":
   art='<path d="M50 12C28 12 20 30 28 45L43 60H57L72 45C80 30 72 12 50 12Z" fill="#e3b66a" stroke="#fce5a2" stroke-width="2.3"/><path d="M50 12C41 14 35 26 36 38L43 60H50V12M50 12C59 14 65 26 64 38L57 60H50V12" fill="#a64c53" stroke="#fce5a2" stroke-width="1.6"/><path d="M43 60L45 67M57 60L55 67M39 66H61L58 78H42Z" fill="#b8844f" stroke="#fce5a2" stroke-width="2"/><path d="M17 81H83L75 90H25Z" fill="#edca79"/><text x="50" y="87" font-size="6" text-anchor="middle" font-weight="bold" fill="#394455">DISNEY &amp; CO.</text>';break;
  case "candy-palace-pin":
   art='<circle cx="40" cy="36" r="23" fill="#f8e1c6" stroke="#f9d887" stroke-width="2.5"/><path d="M40 36c15-14 22 8 6 15-19 9-37-13-24-30 14-17 40-7 42 11" fill="none" stroke="#d56a88" stroke-width="6" stroke-linecap="round"/><path d="M43 57L51 77" stroke="#fff0d0" stroke-width="5" stroke-linecap="round"/><path d="M65 49l13-5-3 13-1 12-13-4-10 2 4-15z" fill="#d7b8e7" stroke="#f9d887" stroke-width="2"/><path d="M54 53l15-5 4 16-15 4z" fill="#44958d"/><path d="M14 79H86L78 89H22Z" fill="#f5d58c"/><text x="50" y="87" font-size="5.7" text-anchor="middle" font-weight="bold" fill="#663752">CANDY PALACE</text>';break;
  case "castle-holiday-pin":
   art='<path d="M22 76H78V49H65V38H58V49H54V29L50 18L46 29V49H42V38H35V49H22Z" fill="#f4ddd2" stroke="#bd8d50" stroke-width="2"/><path d="M13 72L30 41L47 72H39L44 81H16L21 72Z" fill="#245e47" stroke="#dbbd66" stroke-width="1.7"/><circle cx="28" cy="58" r="2.5" fill="#db3f50"/><circle cx="22" cy="69" r="2.8" fill="#eac46b"/><circle cx="36" cy="69" r="3" fill="#e35266"/><path d="M30 35l2 5h5l-4 3 1 5-4-3-4 3 1-5-4-3h5z" fill="#fbe091"/><path d="M54 74V64Q60 56 66 64V74" fill="#245e47"/><path d="M15 82H85L78 89H22Z" fill="#e5bf6c"/><text x="50" y="88" font-size="5" text-anchor="middle" font-weight="bold" fill="#542b35">CHRISTMAS</text>';break;
  case "character-master-pin":
   art='<path d="M20 31L50 17L80 31L75 62Q67 79 50 85Q33 79 25 62Z" fill="#2e538c" stroke="#f8d78d" stroke-width="2.6"/><path d="M50 23L56 39L73 40L60 50L65 66L50 56L35 66L40 50L27 40L44 39Z" fill="#f3c567" stroke="#fff0bd" stroke-width="1.7"/><circle cx="50" cy="46" r="10" fill="#394165" stroke="#f4d68d" stroke-width="1.4"/><circle cx="42" cy="37" r="5.5" fill="#394165" stroke="#f4d68d" stroke-width="1.4"/><circle cx="58" cy="37" r="5.5" fill="#394165" stroke="#f4d68d" stroke-width="1.4"/><path d="M20 68H80L73 78H27Z" fill="#e7ba66" stroke="#fff0c6" stroke-width="1.4"/><text x="50" y="75" font-family="Georgia,serif" font-size="5.0" textLength="50" lengthAdjust="spacingAndGlyphs" font-weight="bold" text-anchor="middle" fill="#283c66">CHARACTER MASTER</text>';break;
  case "disneyland-hotel-pin":
   art='<path d="M22 45L34 33L46 45L50 23L54 45L66 33L78 45V72H22Z" fill="#f3b8b6" stroke="#9c5d55" stroke-width="2"/><path d="M18 45L34 26L49 45M51 45L66 26L82 45M40 45L50 18L60 45" fill="#8c4359" stroke="#f7d98f" stroke-width="2" stroke-linejoin="round"/><path d="M25 46V71M43 46V71M57 46V71M75 46V71M22 57H78" stroke="#fff0d0" stroke-width="2.4"/><path d="M44 72V62Q50 53 56 62V72" fill="#455470" stroke="#f5d99b" stroke-width="2"/><circle cx="50" cy="42" r="5" fill="#fff1c2" stroke="#a46c3a" stroke-width="1.5"/><path d="M50 39V42L53 44M31 49H36V55H31ZM64 49H69V55H64ZM31 61H36V67H31ZM64 61H69V67H64Z" fill="#607690" stroke="#fff0d0" stroke-width="1.3"/><path d="M20 74H80L73 80H27Z" fill="#f1d090" stroke="#98663b" stroke-width="1.5"/><text x="50" y="78" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="5.7" fill="#7e3d4c">HOTEL</text>';
   break;
  case "castle-pin":
   art='<path d="M25 69V49L33 49V34L41 34V48H46V25L50 14L55 25V48H60V34H68V49H76V69Z" fill="#f5e8c9" stroke="#8b5d35" stroke-width="2"/><path d="M22 70H79V78H22Z" fill="#d6b46b" stroke="#8b5d35" stroke-width="2"/><path d="M40 78V61Q50 47 60 61V78" fill="#355b87" stroke="#8b5d35" stroke-width="2"/><path d="M48 14V7H53V14M31 34V27H36V34M65 34V27H70V34" fill="#c94e59" stroke="#8b5d35" stroke-width="1.5"/><path d="M50 9L55 12L50 15Z" fill="#f7d98a"/>';
   break;
  case "caseys-hotdog-pin":
   art=caseysPinArt;break;
  case "storybook-store-pin":
   art=storybookPinArt;break;
  case "esmeralda-pin":
   art=fortuneArt;break;
  case "cafe-pin":
   art='<path d="M27 37H66V64Q64 75 48 75H43Q29 73 27 64Z" fill="#fff0d2" stroke="#8c503b" stroke-width="3"/><path d="M66 43H75Q84 45 79 57Q76 63 66 61" fill="none" stroke="#fff0d2" stroke-width="6"/><path d="M32 33Q38 25 44 33Q50 25 56 33Q62 25 68 33" fill="none" stroke="#fff0d2" stroke-width="3" stroke-linecap="round"/><path d="M39 48Q47 42 55 48M47 48V61" fill="none" stroke="#b66b50" stroke-width="2.5" stroke-linecap="round"/><path d="M24 79H76" stroke="#f6d98f" stroke-width="4" stroke-linecap="round"/>';
   break;
  case "arcade-pin":
   art='<path d="M24 68V39Q50 10 76 39V68Z" fill="#f4d9a0" stroke="#80513d" stroke-width="3"/><path d="M31 67V42Q50 21 69 42V67Z" fill="#5c719e" stroke="#f9e7bd" stroke-width="2"/><path d="M38 67V46Q50 33 62 46V67Z" fill="#d9a85d" stroke="#f9e7bd" stroke-width="2"/><path d="M21 39H79M27 31L50 17L73 31" fill="none" stroke="#f8e6bd" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="52" r="5" fill="#fff0c5"/>';
   break;
  case "gifts-pin":
   art='<path d="M25 43H75V76H25Z" fill="#b94d58" stroke="#f5d995" stroke-width="3"/><path d="M21 36H79V47H21Z" fill="#e7c16e" stroke="#80512f" stroke-width="2"/><path d="M46 36V76H54V36Z" fill="#f8e8bb"/><path d="M50 36Q28 33 34 22Q43 14 50 36Q57 14 66 22Q72 33 50 36Z" fill="#f5d78c" stroke="#8e5c35" stroke-width="2"/><path d="M30 80H70" stroke="#f5d78c" stroke-width="3" stroke-linecap="round"/>';
   break;
  case "bakery-pin":
   art='<path d="M23 67Q18 54 31 48Q28 34 43 34Q51 23 61 35Q76 34 75 49Q86 57 75 68Q62 81 43 74Q29 78 23 67Z" fill="#e6a85c" stroke="#7d4c32" stroke-width="3"/><path d="M34 44Q42 48 40 61M48 36Q57 46 54 68M64 42Q70 51 65 64" fill="none" stroke="#fff0c9" stroke-width="4" stroke-linecap="round"/>';
   break;
  case "mouse-icon-pin":
   art='<circle cx="35" cy="35" r="16" fill="#222b3e" stroke="#f6d88c" stroke-width="3"/><circle cx="65" cy="35" r="16" fill="#222b3e" stroke="#f6d88c" stroke-width="3"/><circle cx="50" cy="59" r="25" fill="#222b3e" stroke="#f6d88c" stroke-width="3"/><ellipse cx="50" cy="65" rx="14" ry="10" fill="#f7e8c8"/><circle cx="43" cy="54" r="2.5" fill="#fff"/><circle cx="57" cy="54" r="2.5" fill="#fff"/><ellipse cx="50" cy="62" rx="4" ry="3" fill="#d65a62"/><path d="M43 72Q50 78 57 72" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
   break;
  case "fireworks-pin":
   art='<circle cx="50" cy="61" r="12" fill="#f6d98b"/><path d="M50 16V38M50 84V94M16 50H38M62 50H84M26 26L41 41M59 59L74 74M74 26L59 41M41 59L26 74" stroke="#fff0bc" stroke-width="4" stroke-linecap="round"/><path d="M50 25L54 39L68 32L61 46L77 50L61 54L68 68L54 61L50 77L46 61L32 68L39 54L23 50L39 46L32 32L46 39Z" fill="#7fa5d9" stroke="#f3d68a" stroke-width="1.5"/><circle cx="50" cy="50" r="5" fill="#fff6d7"/>';
   break;
  case "halloween-pin":
   art='<path d="M25 68V49L34 49V35L42 35V49H46V28L50 18L55 28V49H60V35H68V49H76V68Z" fill="#e7c9a0" stroke="#57345e" stroke-width="2"/><path d="M50 73C31 73 28 54 39 49Q50 42 61 49Q72 55 63 69Q58 75 50 73Z" fill="#ef9b45" stroke="#613a5b" stroke-width="2"/><path d="M50 45L54 39L58 45Z" fill="#547343"/><path d="M43 57L48 60L43 63ZM57 57L62 60L57 63Z" fill="#392a42"/>';
   break;
  case "winter-pin":
   art='<path d="M25 69V50L34 50V36L42 36V50H46V28L50 17L55 28V50H60V36H68V50H76V69Z" fill="#f1f5f7" stroke="#527ca7" stroke-width="2"/><path d="M21 72H79" stroke="#d6ecfa" stroke-width="5" stroke-linecap="round"/><path d="M50 18V8M50 8L45 13M50 8L55 13M50 42V31M50 31L45 36M50 31L55 36" stroke="#8cc5e8" stroke-width="2.5" stroke-linecap="round"/><circle cx="30" cy="28" r="3" fill="#fff"/><circle cx="72" cy="25" r="3" fill="#fff"/>';
   break;
 }
 const artId=id+"-"+(++artSequence),grad="pin-metal-"+artId, enamel="pin-enamel-"+artId;
 return '<div class="pin-art '+size+'"><svg viewBox="0 0 100 100" role="img" aria-label="'+pin.name+' collectible enamel badge"><defs><linearGradient id="'+grad+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff9d9"/><stop offset=".22" stop-color="#c28a3d"/><stop offset=".42" stop-color="#fff0b0"/><stop offset=".72" stop-color="#9b642b"/><stop offset="1" stop-color="#f7d98b"/></linearGradient><linearGradient id="'+enamel+'" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="'+c[0]+'"/><stop offset=".58" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></linearGradient><clipPath id="clip-'+artId+'"><path d="'+silhouette+'"/></clipPath></defs><path d="'+silhouette+'" fill="#050b14" transform="translate(0 3)"/><path d="'+silhouette+'" fill="url(#'+grad+')" stroke="#fff2c1" stroke-width="2.5"/><path d="'+silhouette+'" fill="url(#'+enamel+')" stroke="#80572d" stroke-width="1.5" transform="translate(0 0) scale(.86) translate(8 8)"/><g clip-path="url(#clip-'+artId+')">'+art+'<path d="M10 20Q38 1 73 15" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/></g><path d="'+silhouette+'" fill="none" stroke="#fff8d9" stroke-opacity=".7" stroke-width="1.2" transform="translate(0 0) scale(.94) translate(3 3)"/><circle cx="50" cy="50" r="2.2" fill="#fff1bd"/></svg></div>';
}
