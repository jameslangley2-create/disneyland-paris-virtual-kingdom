// Stationary Cast Member-inspired hosts stand beside, not across, guest paths.
// Positions use the same footprint for the visible actors and walking collision.
export const guideLayout=Object.freeze([
  {id:"arrival",name:"Camille",role:"Fantasia Gardens",x:-4,z:82,yaw:0,r:.42,
    look:{gender:"female",skin:"#a96f4f",hair:"#241b18",hairStyle:"bun",eyes:"brown",outfit:"#215b68"},
    greeting:"Bonjour! Welcome to Fantasia Gardens. You're on the way to Disneyland Park.",
    directions:"Follow either paved path around the fountain and flower beds. Rejoin the central approach beneath the pink Disneyland Hotel.",
    moreLabel:"Where is the hotel lobby?",
    more:"The separate hotel lobby entrance is on your right as you face the hotel, towards the end of the wing. You can return here and enter the park afterwards."},
  {id:"admission",name:"Louis",role:"Park Admission",x:4.4,z:55.9,yaw:0,r:.42,
    look:{gender:"male",skin:"#f1c7a5",hair:"#503a32",hairStyle:"side part",eyes:"hazel",outfit:"#1e5262"},
    greeting:"Bienvenue! I'm here to help you through the park entrance.",
    directions:"Walk beneath the hotel's central canopy and select Enter Disneyland Park. Admission is free in Virtual Kingdom. The entrance lanes will open.",
    openedDirections:"The entrance lanes are open! Pass through any clear lane, then continue beneath Main Street Station.",
    moreLabel:"Can I visit the hotel?",
    more:"Yes. The hotel lobby has its own entrance on the right-hand side of the hotel as you face it. Visiting the lobby does not require entering the park."},
  {id:"station",name:"Amélie",role:"Main Street Welcome",x:-6.1,z:30.2,yaw:0,r:.42,inside:true,
    look:{gender:"female",skin:"#f1c7a5",hair:"#a8753e",hairStyle:"ponytail",eyes:"blue",outfit:"#245666"},
    greeting:"Bienvenue dans le parc! Welcome to Town Square.",
    directions:"Take either side of the gazebo and follow the tram tracks towards the castle. For covered routes, take Liberty Arcade on your left or Discovery Arcade on your right. Both lead towards Central Plaza.",
    moreLabel:"Where is City Hall?",
    more:"Face the castle: City Hall is on your left, near the station. It's the building with the clock tower."}
]);
export const guideRange=4.7;
// Collision uses the player body radius and the actual uniform footprint.
export function guideBlocks(guides,x,z,pad=.34){
  return guides.some(g=>Math.hypot(x-g.x,z-g.z)<g.r+pad);
}
export function guideInRange(g,p,gateOpened,range=guideRange){
  return (!g.inside||gateOpened)&&Math.abs(p.y||0)<.8&&Math.hypot(p.x-g.x,p.z-g.z)<=Math.min(range,g.range??range);
}
export function nearestGuide(guides,p,gateOpened,range=guideRange){
  let best=null,distance=Infinity;
  for(const g of guides){
    if(!guideInRange(g,p,gateOpened,range))continue;
    const d=Math.hypot(p.x-g.x,p.z-g.z);
    if(d<distance){distance=d;best=g;}
  }
  return best;
}
export function guideDirections(g,gateOpened){
  return gateOpened&&g.openedDirections?g.openedDirections:g.directions;
}
