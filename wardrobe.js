// Slot, mesh style, label, coin price and optional fabric colour.
// A zero price denotes a quest item, never a free shop purchase.
export const clothing={
 ears:["hat","round ears","Classic black ears",70],
 varsity:["outfitStyle","varsity","Navy varsity jacket",105,"#21395c"],
 denim:["bottoms","jeans","Blue jeans",55,"#486987"],
 white:["shoes","trainers","White trainers",45],
 safari:["hat","safari","Safari hat",70],
 field:["outfitStyle","field","Olive field jacket",105,"#63633d"],
 cargo:["bottoms","cargo trousers","Khaki cargos",60,"#ac956a"],
 boots:["shoes","boots","Walking boots",50],
 reverse:["hat","backwards cap","Backwards blue cap",60],
 letter:["outfitStyle","letter","Classic D ringer tee",90,"#b02132"],
 shorts:["bottoms","shorts","Denim shorts",50,"#527295"],
 red:["shoes","high tops","Red high-tops",50],
 "stitch-ears":["hat","stitch ears","Stitch ears · Character Master",0],
 "fireworks-champion-hat":["hat","fireworks champion hat","Fireworks Champion Hat",0],
 "pirate-treasure-hat":["hat","pirate tricorn","Pirate Treasure Hat",0],
 hoodie:["outfitStyle","hoodie","Esplanade hoodie",0,"#207577"],
 roses:["hat","rose ears","Rose ears",85],
 navy:["hat","navy cap","Navy cap",35],
 crimson:["hat","red cap","Red cap",35],
 green:["hat","green cap","Green cap",35],
 specs:["glasses","round","Round glasses",30],
 square:["glasses","square","Square glasses",30],
 sun:["glasses","sunglasses","Sunglasses",40],
 stripes:["outfitStyle","breton","Striped pullover",55,"#943843"],
 knit:["outfitStyle","sweater","Honey sweater",50,"#c39740"],
 adventure:["outfitStyle","adventurer","Expedition coat",95,"#465f44"],
 royal:["outfitStyle","royal","Royal cape coat",125,"#654076"],
 coat:["outfitStyle","classic","Tailored jacket",80,"#375570"],
 skirt:["bottoms","skirt","Plum skirt",55,"#543854"],
 chinos:["bottoms","chinos","Stone chinos",45,"#9c8c74"]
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
