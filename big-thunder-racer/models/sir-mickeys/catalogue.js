// One authoritative client definition for each individually equippable,
// premium Fantasyland garment. The server migration mirrors these exact
// IDs/styles/slots/colors/prices. Sets are inspiration only, not bundles.
export const SIR_MICKEYS_ITEMS=Object.freeze({
 "sir-mickeys-royal-coat": ["outfitStyle","fantasy royal coat","Storytale Royal embroidered coat",150,"#294d72"],
 "sir-mickeys-royal-trousers": ["bottoms","fantasy ivory trousers","Storytale Royal ivory trousers",150,"#e8dbc0"],
 "sir-mickeys-royal-circlet": ["hat","fantasy royal circlet","Storytale Royal golden circlet",150],
 "sir-mickeys-sorcerer-tunic": ["outfitStyle","fantasy sorcerer tunic","Sorcerer Apprentice red velvet robe",500,"#b02132"],
 "sir-mickeys-sorcerer-trousers": ["bottoms","fantasy indigo trousers","Sorcerer Apprentice black trousers",400,"#303b4a"],
 "sir-mickeys-sorcerer-hat": ["hat","fantasy pointed hat","Sorcerer Apprentice plush hat",700],
 "sir-mickeys-knight-tabard": ["outfitStyle","fantasy knight tabard","Carousel Knight heraldic tabard",150,"#8e293e"],
 "sir-mickeys-knight-trousers": ["bottoms","fantasy charcoal trousers","Carousel Knight charcoal trousers",150,"#454551"],
 "sir-mickeys-knight-helm": ["hat","fantasy knight helm","Carousel Knight open helm",150],
 "sir-mickeys-tailor-doublet": ["outfitStyle","fantasy tailor doublet","Brave Tailor embroidered doublet",150,"#426747"],
 "sir-mickeys-tailor-trousers": ["bottoms","fantasy russet trousers","Brave Tailor russet trousers",150,"#885945"],
 "sir-mickeys-tailor-cap": ["hat","fantasy feather cap","Brave Tailor feather cap",150],
 "sir-mickeys-rose-jacket": ["outfitStyle","fantasy rose jacket","Enchanted Rose brocade jacket",150,"#b48ba9"],
 "sir-mickeys-rose-skirt": ["bottoms","fantasy lavender skirt","Enchanted Rose lavender skirt",150,"#b49ac5"],
 "sir-mickeys-rose-tiara": ["hat","fantasy rose tiara","Enchanted Rose floral tiara",150],
});
export const SIR_MICKEYS_SETS=Object.freeze([
 {name:"Storytale Royal",items:["sir-mickeys-royal-coat","sir-mickeys-royal-trousers","sir-mickeys-royal-circlet"]},
 {name:"Sorcerer Apprentice",items:["sir-mickeys-sorcerer-tunic","sir-mickeys-sorcerer-trousers","sir-mickeys-sorcerer-hat"]},
 {name:"Carousel Knight",items:["sir-mickeys-knight-tabard","sir-mickeys-knight-trousers","sir-mickeys-knight-helm"]},
 {name:"Brave Tailor",items:["sir-mickeys-tailor-doublet","sir-mickeys-tailor-trousers","sir-mickeys-tailor-cap"]},
 {name:"Enchanted Rose",items:["sir-mickeys-rose-jacket","sir-mickeys-rose-skirt","sir-mickeys-rose-tiara"]},
].map(s=>Object.freeze({...s,total:s.items.reduce((n,id)=>n+SIR_MICKEYS_ITEMS[id][3],0)})));
export const FANTASY_TOPS=Object.freeze(Object.values(SIR_MICKEYS_ITEMS).filter(x=>x[0]==="outfitStyle").map(x=>x[1]));
export const FANTASY_BOTTOMS=Object.freeze(Object.values(SIR_MICKEYS_ITEMS).filter(x=>x[0]==="bottoms").map(x=>x[1]));
export const FANTASY_HATS=Object.freeze(Object.values(SIR_MICKEYS_ITEMS).filter(x=>x[0]==="hat").map(x=>x[1]));
export const isFantasyHat=style=>FANTASY_HATS.includes(style);
export const isFantasyHardHat=style=>["fantasy pointed hat","fantasy knight helm","fantasy feather cap"].includes(style);
export const isFantasyTallHat=style=>style==="fantasy pointed hat";
const descriptions=[
 ["Soft navy velvet, gilded embroidery and a short royal cape.","Ivory tailoring with subtle woven gold details.","An open gold circlet with a blue jewel; wears over your chosen hairstyle."],
 ["Flowing red velvet robe with gathered bell sleeves, golden rope bow, costume gloves and golden shoes. Black trousers pictured are sold separately.","Soft black tailored trousers to wear beneath the red robe.","Royal-blue plush velvet, padded brim, silver embroidered crescent and three stars, with classic black rounded ears."],
 ["A ruby heraldic tabard with quilted sleeves, shield crest and belt.","Dark tailored trousers with stitched panel accents.","An open-faced costume helm, so your character's face is still visible."],
 ["Forest doublet with cream sleeves, embroidery and a laced front.","Warm russet cloth and fine stitched seams.","A soft green cap with a burgundy feather."],
 ["Lavender and rose brocade, pearly collar, floral gold trim and petal peplum.","Calf-length lavender silk with a soft folded hem and floral lace.","An open gold flower tiara, made to accompany your hairstyle."]
];
export const sirMickeysCatalogue=()=>SIR_MICKEYS_SETS.flatMap((set,i)=>set.items.map((id,j)=>{
 const [slot,style,name,price,color]=SIR_MICKEYS_ITEMS[id];
 return {id,kind:"clothing",slot,style,name,price,color,detail:descriptions[i][j]+" Each item is sold separately. "+set.name+" three-piece collection: "+set.total+" Park Coins total.",
  art:new URL("../guest/sir-mickeys/"+id+".webp?v=sorcerer2",import.meta.url).href,detailArt:new URL("../guest/sir-mickeys/"+id+".webp?v=sorcerer2",import.meta.url).href};
}));
