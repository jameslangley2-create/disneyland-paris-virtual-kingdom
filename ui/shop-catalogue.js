import {mickeyKnightStock} from '../models/pins/medieval-magic.js?v=outfit-knight-0049';
import {SIR_MICKEYS_ITEMS,sirMickeysCatalogue} from "../models/sir-mickeys/catalogue.js?v=outfit-knight-0049";
import {anniversaryStock,anniversarySaleActive} from "../models/pins/anniversary.js?v=1";
// Shop placement and existing merchandise; authoritative prices match the
// previous stores and backend. Only the catalogue presentation changes.
import {clothing,slots} from "../wardrobe.js?v=outfit-knight-0049";
import {alphaTesterPin,ALPHA_TESTER_ON_SALE} from "../models/pins/alpha-tester.js?v=1";
import {mainStreetPin,OPEN_EDITION_PIN_PRICE} from "../models/pins/main-street.js?v=1";
import {buyableStock,isRetiredPin} from "../models/pins/buyable-collection.js?v=pin-retirement1";
const openPrice=OPEN_EDITION_PIN_PRICE;
const core=[
 ["castle-pin",openPrice,"A golden souvenir of Sleeping Beauty Castle.",true],
 ["mouse-icon-pin",150,"A classic character collectible.",true],
 ["fireworks-pin",150,"A sparkling keepsake of park fireworks.",false]
];
export const stores=Object.freeze({
 emporium:{name:"The Emporium",location:"Main Street, U.S.A.",intro:"Park classics, Hong Kong Main Street and retro attraction treasures. Visit Esmeralda for her fortune reward.",pins:[[mainStreetPin.id,mainStreetPin.price,"A classic Main Street U.S.A. collectible, exclusively at the Emporium.",true],...core,["arcade-pin",150,"A limited launch celebration pin of Discovery Arcade.",true],...buyableStock("emporium")],clothes:"all"},
 "pin-stall":{name:"Pin Shop",location:"Esplanade",intro:ALPHA_TESTER_ON_SALE?"Collect beautiful enamel souvenirs. The exclusive Alpha Tester pin is available only during alpha.":"Collect beautiful enamel souvenirs at the park’s pin cart.",pins:[...(ALPHA_TESTER_ON_SALE?[[alphaTesterPin.id,alphaTesterPin.price,"Founding Collection · Rare limited edition. Available only during the alpha period, one per player.",true]]:[]),...core,...buyableStock("pin-stall")]},
 hotel:{name:"Disneyland Hotel",location:"Disneyland Hotel · Reception",intro:"A limited edition hotel keepsake and destination pins from Disney parks around the world.",pins:[["disneyland-hotel-pin",150,"Limited edition hotel souvenir.",true],...buyableStock("hotel")]},
 caseys:{name:"Casey’s Corner",location:"Main Street, U.S.A.",intro:"Ballpark souvenirs and American retro transportation pins.",pins:[["caseys-hotdog-pin",openPrice,"Open edition Casey's Corner souvenir.",true],...buyableStock("caseys")]},
 storybook:{name:"The Storybook Store",location:"Town Square",intro:"Victorian bookshop souvenirs and illustrated fairytale collectibles.",pins:[["storybook-store-pin",openPrice,"Storybook Store enamel souvenir.",true],...buyableStock("storybook")]},
 disneyCo:{name:"Disney & Co.",location:"Main Street, U.S.A.",intro:"Old-fashioned toys, fairground treasures, favourite characters and clothing.",pins:[["disney-co-toy-pin",openPrice,"A golden fairground balloon enamel pin.",true],...buyableStock("disneyCo")],clothes:["ears","roses","crimson","royal"]},
 motors:{name:"Main Street Motors",location:"Main Street, U.S.A.",intro:"Adult clothing and accessories in our historic motorcar showroom.",pins:[],clothes:["motors-vintage-mickey-tee", "motors-gent-top", "motors-gent-trousers", "motors-gent-boater", "motors-victorian-top", "motors-victorian-skirt", "motors-victorian-boater", "motors-dapper-top", "motors-dapper-trousers", "motors-dapper-boater", "motors-railroad-top", "motors-railroad-trousers", "motors-railroad-cap", "motors-caseys-top", "motors-caseys-trousers", "motors-caseys-cap", "sorcerer-fleece", "varsity", "denim", "white"]},
 sirMickeys:{name:"Sir Mickey’s Boutique",location:"Fantasyland · Royal tailoring",intro:"Premium enchanted clothing and the Medieval Magic Mickey Knight pin. Purchase and equip each garment separately from your Character page, or browse Pins.",pins:[mickeyKnightStock],clothes:Object.keys(SIR_MICKEYS_ITEMS)},
 imports:{name:"It’s a Small World Imports",location:"Fantasyland · Small World promenade",intro:"Explore the VMK-inspired World Bazaar for classic Fantasyland pins and colourful themed clothing.",pins:buyableStock("imports"),clothes:["royal","roses","knit"]},
 candy:{name:"Boardwalk Candy Palace",location:"Main Street, U.S.A.",intro:"Sweet treats, colourful confectionery and Halloween keepsakes.",pins:[["candy-palace-pin",openPrice,"A bright candy swirl enamel pin.",true],...buyableStock("candy")]},
 boutique:{name:"La Boutique du Château",location:"Sleeping Beauty Castle",intro:"Seasonal treasures, castle and magic-themed collectibles, and festive clothing.",pins:[["castle-holiday-pin",150,"An exclusive castle holiday enamel pin.",true],...buyableStock("boutique")],clothes:["knit","royal","coat","roses"]},
 cafe:{name:"Café Belle",location:"Main Street, U.S.A.",intro:"A little Main Street dining memory.",pins:[["cafe-pin",openPrice,"A Main Street dining souvenir.",false]]},
 arcade:{name:"Discovery Arcade",location:"Main Street, U.S.A.",intro:"Celebrate the charming covered arcade.",pins:[["arcade-pin",150,"A limited launch celebration pin.",true]]},
 gifts:{name:"Castle Gifts",location:"Castle Courtyard",intro:"Bring home a royal park keepsake.",pins:[["gifts-pin",openPrice,"A castle courtyard souvenir.",false]],clothes:"all"},
 bakery:{name:"Market Street Bakery",location:"Main Street, U.S.A.",intro:"A sweet little keepsake.",pins:[["bakery-pin",openPrice,"A bakery enamel pin.",false]]}
});
export const defaultShopTab=id=>["motors","sirMickeys"].includes(id)?"clothing":"pins";
export function catalogueFor(id,pinById,fortunePin,now=Date.now()){
 const store=stores[id];if(!store)return null;
 const offered=id==="pin-stall"?[...anniversaryStock(now),...store.pins]:store.pins;
 const pins=offered.filter(([id])=>!isRetiredPin(id)).map(([pid,price,detail,featured])=>{const p=pinById(pid);return p?{id:pid,name:p.name,kind:"pin",price,detail,featured,rarity:p.rarity}:null}).filter(Boolean);
 const garments=id==="sirMickeys"?sirMickeysCatalogue():Object.entries(clothing).filter(([cid,c])=>c[3]>0&&((store.clothes==="all"&&!cid.startsWith("motors-")&&!cid.startsWith("sir-mickeys-")&&cid!=="sorcerer-fleece")||store.clothes?.includes(cid))).map(([cid,[slot,style,name,price,color]])=>({id:cid,kind:"clothing",slot,style,name,price,color,featured:["royal","letter","roses","coat","sorcerer-fleece","motors-vintage-mickey-tee"].includes(cid),art:cid.startsWith("motors-")?"models/guest/motors/"+cid+".webp":cid==="sorcerer-fleece"?"models/guest/sorcerer-fleece/merch-front.webp":null,detailArt:cid==="sorcerer-fleece"?"models/guest/sorcerer-fleece/merch-detail.webp":null,detail:(slots[slot]||"Clothing")+" · Wear from your Character page."}));
 if(id==="motors")garments.sort((a,b)=>(b.id==="motors-vintage-mickey-tee")-(a.id==="motors-vintage-mickey-tee"));
 const rewards=id==="emporium"&&fortunePin?[{id:fortunePin.id,name:fortunePin.name,kind:"reward",featured:true,detail:"Esmeralda’s first-visit reward. Speak to her for a fortune, 50 Park Coins and this exclusive enamel pin."}]:[];
 return {...store,intro:id==="pin-stall"&&anniversarySaleActive(now)?"Special two-week 25th Anniversary release · 500 credits per individual pin. Available through 13 January (UK time). "+store.intro:store.intro,items:[...pins,...garments,...rewards]};
}
export function shopForGuide(g){
 if(!g||g.fortune)return null;
 if(g.pinStall)return "pin-stall";if(g.lobby)return "hotel";if(g.caseys)return "caseys";if(g.storybook)return "storybook";
 if(g.sirMickeys)return "sirMickeys";if(g.motors)return "motors";if(g.imports)return "imports";
 if(g.shopkeeper)return g.boutique?"boutique":g.disneyCo?"disneyCo":g.candy?"candy":"emporium";
 return null;
}

// The full Main Street arcades are walk-through routes, not outdoor shops.
// The Discovery Arcade pin is sold by the Emporium at its existing price.
const fullOutdoor=Object.freeze([]);
const fallbackOutdoor=Object.freeze([{id:"cafe",x:-17,z:22,name:"Café Belle"},{id:"arcade",x:17,z:22,name:"Discovery Arcade"},{id:"gifts",x:-17,z:39,name:"Castle Gifts"},{id:"bakery",x:17,z:39,name:"Market Street Bakery"}]);
export const outdoorShopPoints=fullMainStreet=>fullMainStreet?fullOutdoor:fallbackOutdoor;
export const shopFallbackOnly=id=>fallbackOutdoor.some(s=>s.id===id)&&!fullOutdoor.some(s=>s.id===id);
