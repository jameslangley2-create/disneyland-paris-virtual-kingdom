// Original resort souvenir; the edition has no artificial countdown, stock
// number or real-money mechanism. All purchases use earned Park Coins.
import {room} from './layout.js?v=1';
export const hotelPin=Object.freeze({
 id:"disneyland-hotel-pin",name:"Disneyland Hotel",subtitle:"Resort Memories · Hotel Exclusive",
 series:"Resort Memories",rarity:"Limited Edition",glyph:"🏰",shape:"round",
 colors:["#f8e3c0","#cf9b9c","#813d51"],tradeable:true,release:"Hotel Collection",price:150
});
export const hotelReceptionist=Object.freeze({
 id:"hotel-reception",name:"Élodie",role:"Hotel Reception",lobby:true,
 x:room.x-8.55,z:room.z-2.6,yaw:0,r:.42,
 look:{gender:"female",skin:"#a96f4f",hair:"#503a32",hairStyle:"bun",eyes:"brown",outfit:"#773551",
  outfitStyle:"classic",trousers:"#2b263a",bottoms:"chinos"},
 greeting:"Bonjour et bienvenue! Welcome to the Disneyland Hotel. I hope you have a magical stay with us. We have a special limited edition hotel pin for 150 Park Coins.",
 directions:"Enjoy the royal library and lobby. When you're ready for a park visit, select Return to Gardens, then head towards the central canopy of the hotel. Admission to Disneyland Park is free in Virtual Kingdom.",
 moreLabel:"Buy hotel pin · 150 coins",more:"A keepsake from the Disneyland Hotel."
});
export function purchaseHotelPin(state){
 const id=hotelPin.id,price=hotelPin.price;
 if(state.pins.includes(id))return {status:"owned"};
 if(!Number.isFinite(state.coins)||state.coins<price)return {status:"insufficient"};
 state.coins-=price;
 state.pins.push(id);
 if(!state.ownedItems.includes(id))state.ownedItems.push(id);
 const displayed=state.displayedPins.length<15;
 if(displayed){
  state.displayedPins.push(id);
  if(!state.activePin)state.activePin=id;
 }
 return {status:"purchased",displayed};
}
