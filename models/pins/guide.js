// Public, static read-only view built from the same registry and shop
// definitions the live game uses. No accounts, wallet, inventory, or RPCs.
import {PIRATE_TREASURE_PIN_IDS,PIRATE_TREASURE_SHORT_FILM_IDS} from '../pirates-treasure/protocol.js?v=treasure-hunt1';
import {pinCatalog,pinById} from './catalogue.js?v=authentic-review1';
import {catalogueFor,stores,shopFallbackOnly} from '../../ui/shop-catalogue.js?v=arcade-walkthrough1';
export const AVAILABILITY=Object.freeze({buyable:'In shops now',fallback:'Legacy / fallback shop',reward:'Earn in game',unavailable:'Not currently obtainable'});
const treasureRewardIds=new Set([...PIRATE_TREASURE_PIN_IDS,...PIRATE_TREASURE_SHORT_FILM_IDS]);
export function pinGuideEntries(now=Date.now()){
 const offersByPin=new Map();
 for(const [shopId,shop] of Object.entries(stores)){
  const c=catalogueFor(shopId,pinById,pinById('esmeralda-pin'),now);
  for(const item of c?.items??[]){
   if(item.kind!=='pin')continue;
   const offer={shopId,shop:shop.name,location:shop.location,price:item.price,detail:item.detail,fallbackOnly:shopFallbackOnly(shopId)};
   if(!offersByPin.has(item.id))offersByPin.set(item.id,[]);
   offersByPin.get(item.id).push(offer);
  }
 }
 return Object.values(pinCatalog).filter(pin=>!pin.retired).map(pin=>{
  const offers=offersByPin.get(pin.id)??[],a=pin.acquisition,treasureEligible=treasureRewardIds.has(pin.id);
  const availability=offers.some(o=>!o.fallbackOnly)?'buyable':offers.length?'fallback':a?.kind&&a.kind!=='unavailable'?'reward':'unavailable';
  const prices=[...new Set(offers.map(o=>o.price))].sort((a,b)=>a-b);
  const places=[...new Set([...(offers.length?offers.map(o=>o.shop):a?.location?[a.location]:[]),...(treasureEligible?['Pirates Treasure Room']:[])])];
  return {id:pin.id,pin,name:pin.name,rarity:pin.rarity,series:pin.series,release:pin.release,artReference:pin.artReference??null,source:pin.artReference?.sourceLabel??pin.source??(pin.artwork?.startsWith('./wiki-originals/')?'Wiki source artwork':'Virtual Kingdom artwork'),availability,offers,prices,places,treasureEligible,
   description:offers[0]?.detail??pin.subtitle??'',unlock:offers.length?null:a?.unlock??'No current shop or reward is listed.',rewardKind:availability==='reward'?a.kind:null};
 });
}
export function filterPins(entries,{query='',rarity='',series='',where='',origin='',availability='',sort='name'}={}){
 const words=String(query).toLocaleLowerCase('en-GB').trim().split(/\s+/).filter(Boolean);
 const list=entries.filter(e=>{
  if(rarity&&e.rarity!==rarity||series&&e.series!==series||where&&!e.places.includes(where)||origin&&e.source!==origin||availability&&e.availability!==availability&&!(availability==='reward'&&e.treasureEligible))return false;
  const text=[e.name,e.rarity,e.series,e.release,e.source,e.artReference?.name,e.artReference?.series,e.artReference?.relationship,e.description,e.unlock,e.places.join(' '),AVAILABILITY[e.availability],...e.offers.map(o=>o.location)].join(' ').toLocaleLowerCase('en-GB');return words.every(w=>text.includes(w));
 });
 const byName=(a,b)=>a.name.localeCompare(b.name,'en-GB');
 if(sort==='price-low'||sort==='price-high')return list.sort((a,b)=>{const x=a.prices[0],y=b.prices[0];if(x==null||y==null)return x==null&&y==null?byName(a,b):x==null?1:-1;return (sort==='price-low'?x-y:y-x)||byName(a,b)});
 if(sort==='series')return list.sort((a,b)=>a.series.localeCompare(b.series,'en-GB')||byName(a,b));
 if(sort==='rarity')return list.sort((a,b)=>a.rarity.localeCompare(b.rarity,'en-GB')||byName(a,b));
 return list.sort(sort==='name-desc'?(a,b)=>byName(b,a):byName);
}
