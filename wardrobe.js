import {SIR_MICKEYS_ITEMS} from "./models/sir-mickeys/catalogue.js?v=outfit-knight-0049";
// Slot, mesh style, label, coin price and optional fabric colour.
// A zero price denotes a quest item, never a free shop purchase.
export const clothing={
 ...SIR_MICKEYS_ITEMS,
 "motors-gent-top":["outfitStyle", "main street gent", "Main Street Gent waistcoat", 150, "#deca9e"],
 "motors-gent-trousers":["bottoms", "main street navy trousers", "Main Street navy trousers", 150, "#253653"],
 "motors-gent-boater":["hat", "gent boater", "Gent straw boater", 150],
 "motors-victorian-top":["outfitStyle", "victorian promenade", "Victorian Promenade jacket", 150, "#28616a"],
 "motors-victorian-skirt":["bottoms", "victorian teal skirt", "Victorian teal skirt", 150, "#28616a"],
 "motors-victorian-boater":["hat", "victorian boater", "Victorian promenade hat", 150],
 "motors-dapper-top":["outfitStyle", "dapper day", "Dapper Day striped jacket", 150, "#b62d3b"],
 "motors-dapper-trousers":["bottoms", "dapper ivory trousers", "Dapper Day ivory trousers", 150, "#e8ddc3"],
 "motors-dapper-boater":["hat", "dapper boater", "Dapper Day red-ribbon boater", 150],
 "motors-railroad-top":["outfitStyle", "railroad crew", "Railroad Crew overalls top", 150, "#344d70"],
 "motors-railroad-trousers":["bottoms", "railroad denim trousers", "Railroad denim trousers", 150, "#344d70"],
 "motors-railroad-cap":["hat", "railroad engineer cap", "Railroad engineer cap", 50],
 "motors-caseys-top":["outfitStyle", "caseys all-star", "Casey's All-Star baseball jersey", 150, "#eadcc4"],
 "motors-caseys-trousers":["bottoms", "caseys pinstripe trousers", "Casey's pinstripe trousers", 150, "#eadcc4"],
 "motors-caseys-cap":["hat", "caseys baseball cap", "Casey's All-Star cap", 50],
 "motors-vintage-mickey-tee":["outfitStyle", "vintage mickey tee", "Vintage Mickey Tee", 150, "#f5f2e9"],
 "sorcerer-fleece":["outfitStyle", "sorcerer fleece", "Sorcerer's Apprentice fleece jacket", 150, "#e6dfd1"],
 ears:["hat","round ears","Classic black ears",150],
 varsity:["outfitStyle","varsity","Navy varsity jacket",150,"#21395c"],
 denim:["bottoms","jeans","Blue jeans",50,"#486987"],
 white:["shoes","trainers","White trainers",50],
 safari:["hat","safari","Safari hat",150],
 field:["outfitStyle","field","Olive field jacket",150,"#63633d"],
 cargo:["bottoms","cargo trousers","Khaki cargos",150,"#ac956a"],
 boots:["shoes","boots","Walking boots",50],
 reverse:["hat","backwards cap","Backwards blue cap",150],
 letter:["outfitStyle","letter","Classic D ringer tee",150,"#b02132"],
 shorts:["bottoms","shorts","Denim shorts",50,"#527295"],
 red:["shoes","high tops","Red high-tops",50],
 "stitch-ears":["hat","stitch ears","Stitch ears · Character Master",0],
 "fireworks-champion-hat":["hat","fireworks champion hat","Fireworks Champion Hat",0],
 "pirate-treasure-hat":["hat","pirate tricorn","Pirate Treasure Hat",0],
 hoodie:["outfitStyle","hoodie","Esplanade hoodie",0,"#207577"],
 roses:["hat","rose ears","Rose ears",150],
 navy:["hat","navy cap","Navy cap",50],
 crimson:["hat","red cap","Red cap",50],
 green:["hat","green cap","Green cap",50],
 specs:["glasses","round","Round glasses",50],
 square:["glasses","square","Square glasses",50],
 sun:["glasses","sunglasses","Sunglasses",50],
 stripes:["outfitStyle","breton","Striped pullover",50,"#943843"],
 knit:["outfitStyle","sweater","Honey sweater",50,"#c39740"],
 adventure:["outfitStyle","adventurer","Expedition coat",150,"#465f44"],
 royal:["outfitStyle","royal","Royal cape coat",150,"#654076"],
 coat:["outfitStyle","classic","Tailored jacket",150,"#375570"],
 skirt:["bottoms","skirt","Plum skirt",50,"#543854"],
 chinos:["bottoms","chinos","Stone chinos",50,"#9c8c74"]
};
export const kits=[
 {id:"park",name:"Park Varsity",items:["ears","varsity","denim","white"]},
 {id:"explorer",name:"Explorer",items:["safari","field","cargo","boots"]},
 {id:"classic",name:"VMK Classic",items:["reverse","letter","shorts","red"]}
];
export const slots={hat:"Hat",glasses:"Glasses",outfitStyle:"Top",bottoms:"Bottoms",shoes:"Shoes"};
export function owned(state){
  const kit=kits.find(k=>k.id===state.avatar.starter);
  const items=new Set(kit?.items||[]);
  for(const id of Object.keys(clothing))if(state.ownedItems.includes("wear:"+id))items.add(id);
  if(state.discoveries.has("castle")&&state.discoveries.has("emporium"))items.add("hoodie");
  return [...items];
}
export function equip(avatar,items,selection={}){
  for(const slot of Object.keys(slots)){
    const ids=items.filter(id=>clothing[id][0]===slot);
    const optional=slot==="hat"||slot==="glasses";
    const id=ids.find(id=>clothing[id][1]===selection[slot])||
      (optional&&selection[slot]==="none"?null:ids[0]);
    avatar[slot]=id?clothing[id][1]:"none";
    if(slot==="outfitStyle")avatar.outfit=clothing[id][4];
    if(slot==="bottoms")avatar.trousers=clothing[id][4];
  }
}
export function buyClothing(state,id){
  if(!Object.hasOwn(clothing,id))return false;
  const price=clothing[id][3];
  if(!state.avatar.starter||!price||owned(state).includes(id)||state.coins<price)return false;
  state.coins-=price;state.ownedItems.push("wear:"+id);
  return true;
}
