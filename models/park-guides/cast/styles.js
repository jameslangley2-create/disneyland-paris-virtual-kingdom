// Uniform art direction for existing cast placements. All cashiers and guides
// keep their existing skin/hair tones, names, dialogue, position and rewards.
const style=(coat,trim,trousers,scarf,shirt="#f1ead7",extras=[])=>Object.freeze({coat,trim,trousers,scarf,shirt,extras});
export const CAST_UNIFORMS=Object.freeze({
 guestServices:style("#28645d","#153d40","#24374b","#b5a469","#f0e5cc"),
 garden:style("#255e67","#173e4a","#26364b","#c8a45d","#f3e6c7"),
 admission:style("#215560","#173d48","#26364b","#dfc88a","#f4e8cc",["reader","flashes"]),
 station:style("#27545f","#152f40","#354255","#b5915a","#f2e6cf",["flashes"]),
 hotel:style("#783b55","#492b41","#302b40","#cfaa69","#f3e9d0",["flashes"]),
 caseys:style("#ad383d","#273651","#273b54","#263b5b","#fff3d9",["apron","cap"]),
 storybook:style("#73414d","#492d3a","#372f3f","#c09b65","#f1e2bd"),
 emporium:style("#375571","#233a54","#393348","#b8915d","#f0e3c7"),
 boutique:style("#305d4e","#1d443e","#523640","#a64248","#f3e7ce"),
 disneyCo:style("#984a40","#593735","#343b4b","#d5a457","#f4e8ce"),
 candy:style("#bb7d84","#773e57","#685766","#79a3a6","#f9e9d4",["apron"]),
 meetMickey:style("#27596a","#173d4b","#283d48","#d1a64e","#f3e5c9"),
 meetMinnie:style("#804659","#52303f","#343747","#e2aab5","#f3e5cf"),
 meetDonald:style("#325772","#203e56","#2b4154","#a74346","#f2e5ce")
});
export function staffStyle(p){
 if(p.fortune)return null;
 if(p.id==="phoebe")return CAST_UNIFORMS.guestServices;
 if(p.admissionStaff)return CAST_UNIFORMS.admission;
 if(p.id==="station")return CAST_UNIFORMS.station;
 if(p.lobby)return CAST_UNIFORMS.hotel;
 if(p.caseys)return CAST_UNIFORMS.caseys;
 if(p.storybook)return CAST_UNIFORMS.storybook;
 if(p.emporium)return CAST_UNIFORMS.emporium;
 if(p.boutique)return CAST_UNIFORMS.boutique;
 if(p.disneyCo||p.disneyco)return CAST_UNIFORMS.disneyCo;
 if(p.candy)return CAST_UNIFORMS.candy;
 if(p.meetHandler)return CAST_UNIFORMS[p.meetId==="minnie"?"meetMinnie":p.meetId==="donald"?"meetDonald":"meetMickey"];
 return CAST_UNIFORMS.garden;
}
export function staffVariant(look={}){return look.gender==="female"?"female":"male";}
export function staffAccessoryVisible(name,placement){
 const m=name.match(/Optional(Reader|Flashes|Apron|Cap|Bun|Ponytail|Skirt)/);
 if(!m)return true;
 const style=staffStyle(placement),look=placement.look||{},part=m[1].toLowerCase();
 if(part==="skirt")return staffVariant(look)==="female"&&look.bottoms==="skirt";
 if(part==="bun")return staffVariant(look)==="female"&&look.hairStyle!=="ponytail";
 if(part==="ponytail")return staffVariant(look)==="female"&&look.hairStyle==="ponytail";
 return !!style?.extras.includes(part);
}
