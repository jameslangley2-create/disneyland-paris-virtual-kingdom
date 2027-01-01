// Only these public destinations can appear in Join. The service never
// supplies coordinates, a scene name, an executable route or an unlock.
const destinations=Object.freeze({
 esplanade:'Esplanade',village:'Disney Village',park:'Main Street',fantasyland:'Fantasyland',
 'hotel-lobby':'Hotel Lobby',caseys:'Casey’s Corner',storybook:'Storybook Store',
 'castle-gallery':'Castle Gallery','castle-cavern':'Dragon’s Lair',emporium:'Emporium',
 boutique:'Castle Boutique','disney-co':'Disney & Co.','candy-palace':'Candy Palace',
 motors:'Main Street Motors','sir-mickeys':'Sir Mickey’s','small-world-imports':'Small World Imports',
 'pirates-treasure-room':'Pirate Treasure Room','jungle-cruise-dock':'Jungle Cruise Dock',
 'fireworks-rooftop':'Fireworks Rooftop'
});
export function roomLabel(place){
 const key=place?.area;
 if(!Object.hasOwn(destinations,key)||place.room!==(key==='fantasyland'?'park':key))return null;
 return destinations[key];
}
export function travelRule(place,gateOpened){
 if(!roomLabel(place))return null;
 if(!gateOpened&&!['esplanade','village','hotel-lobby'].includes(place.area))return null;
 return {rear:['fantasyland','sir-mickeys','small-world-imports','pirates-treasure-room','jungle-cruise-dock'].includes(place.area)};
}
export function freeMeetingPoint(target,bodies,valid){
 for(const distance of [1.65,2.4,3.25]){
  for(let i=0;i<12;i++){
   const angle=Math.PI*i/6,point={x:target.x+distance*Math.sin(angle),z:target.z+distance*Math.cos(angle),yaw:Math.PI+angle};
   if(!bodies.some(p=>Math.hypot(p.position.x-point.x,p.position.z-point.z)<.85)&&valid(point))return point;
  }
 }
 return null;
}
