import {OPEN_EDITION_PIN_PRICE} from "../pins/main-street.js?v=1";
// An original enamel souvenir exclusive to the Storybook Store.
export const storybookPin=Object.freeze({id:'storybook-store-pin',name:'The Storybook Store',subtitle:'Main Street · Bookshop',series:'Main Street Memories',rarity:'Open Edition',glyph:'📖',shape:'shield',colors:['#efd8a5','#793e49','#2d6b68'],tradeable:true,release:'Main Street Collection',price:OPEN_EDITION_PIN_PRICE});
export function purchaseStorybookPin(state){
 const {id,price}=storybookPin;
 if(state.pins.includes(id))return {status:'owned'};
 if(!Number.isFinite(state.coins)||state.coins<price)return {status:'insufficient'};
 state.coins-=price;state.pins.push(id);if(!state.ownedItems.includes(id))state.ownedItems.push(id);
 const displayed=state.displayedPins.length<15;
 if(displayed){state.displayedPins.push(id);if(!state.activePin)state.activePin=id;}
 return {status:'purchased',displayed};
}
export const storybookPinArt=`<path d="M19 31Q36 26 50 37Q64 26 81 31V68Q64 65 50 76Q36 65 19 68Z" fill="#a5534f" stroke="#f6d98f" stroke-width="3.5" stroke-linejoin="round"/><path d="M23 34Q38 29 50 40Q62 29 77 34V65Q63 62 50 71Q37 62 23 65Z" fill="#fff0c8" stroke="#b3864f" stroke-width="1.7"/><path d="M50 39V71M29 43Q39 40 46 45M29 50Q39 47 46 52M29 57Q39 54 46 59M54 45Q61 40 71 43M54 52Q61 47 71 50M54 59Q61 54 71 57" fill="none" stroke="#a78a59" stroke-width="1.8" stroke-linecap="round"/><path d="M43 32V20L50 15L57 20V32L50 27Z" fill="#477f79" stroke="#f9dc8d" stroke-width="2"/><path d="M24 77H76L71 85H29Z" fill="#315f5c" stroke="#f9df9d" stroke-width="2"/><text x="50" y="82.6" font-family="Georgia,serif" font-size="6.1" font-weight="bold" fill="#fff0cd" text-anchor="middle">STORYBOOK</text>`;
