import {OPEN_EDITION_PIN_PRICE} from "../pins/main-street.js?v=1";
// A single souvenir, purchased with earned Park Coins at the counter.
export const caseysPin=Object.freeze({
 id:"caseys-hotdog-pin",name:"Casey’s Hot Dogs",subtitle:"Main Street · Dining",
 series:"Main Street Memories",rarity:"Open Edition",glyph:"🌭",shape:"round",
 colors:["#f7e8c4","#b33d38","#243d69"],tradeable:true,release:"Main Street Collection",price:OPEN_EDITION_PIN_PRICE
});
export const caseysAttendant=Object.freeze({
 id:"caseys-attendant",name:"Charlie",role:"Casey's Corner · Counter",caseys:true,inside:true,
 x:210,z:-4,yaw:0,r:.42,range:4.1,
 look:{gender:"male",skin:"#bd8b66",hair:"#51352a",hairStyle:"side part",eyes:"brown",outfit:"#b73536",outfitStyle:"varsity",trousers:"#263c5d",bottoms:"chinos",hat:"navy cap",shoes:"trainers"},
 greeting:"Step right up! Welcome to Casey’s Corner. Enjoy the ballpark atmosphere and take a little piece of Main Street home: our hot dog pin is 50 Park Coins.",
 directions:"Take your time and enjoy the restaurant. Select Return to Main Street when you're ready. Sleeping Beauty Castle is just along Main Street.",
 moreLabel:"Buy hot dog pin · 50 coins",more:"A colourful Casey’s Corner enamel souvenir."
});
export function purchaseCaseysPin(state){
 const {id,price}=caseysPin;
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
// Gold enamel outlines enclose a ballpark hot dog, stripes, and tiny baseball.
export const caseysPinArt=`<path d="M17 24H83V34H17Z" fill="#a73437" stroke="#f5d99b" stroke-width="1.6"/><path d="M26 24V34M38 24V34M50 24V34M62 24V34M74 24V34" stroke="#fff0cb" stroke-width="4"/><path d="M22 62Q15 52 25 44L68 38Q81 38 83 48Q85 59 72 67L35 74Q25 76 22 62Z" fill="#d9a059" stroke="#895a31" stroke-width="2.5"/><path d="M24 51Q21 44 30 42L70 35Q78 34 80 42Q81 48 72 52L34 61Q26 63 24 51Z" fill="#c84d39" stroke="#7f382b" stroke-width="2.3"/><path d="M29 47L35 49L42 42L49 45L56 39L63 41L70 37" fill="none" stroke="#ffe06f" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"/><path d="M26 61Q30 70 39 67L72 58Q79 56 80 51" fill="none" stroke="#ffe1a8" stroke-width="3.5" stroke-linecap="round"/><path d="M20 77H80L72 85H28Z" fill="#263d63" stroke="#f7d99a" stroke-width="2"/><text x="50" y="82.5" font-family="Georgia,serif" font-size="7" font-weight="bold" fill="#fff4cc" text-anchor="middle">HOT DOGS</text><circle cx="77" cy="67" r="8" fill="#fff0cc" stroke="#a7773c" stroke-width="1.2"/><path d="M72 61Q78 67 72 73M82 61Q76 67 82 73" fill="none" stroke="#b84942" stroke-width="1.5"/>`;
