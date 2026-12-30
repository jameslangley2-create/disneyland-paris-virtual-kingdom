// The six original photographs remain in the catalogue permanently. Only the
// offer is time-limited; the database enforces the same cutoff independently.
export const ANNIVERSARY_PRICE=500;
export const ANNIVERSARY_END_ISO="2027-01-14T00:00:00Z";
export const ANNIVERSARY_END_LABEL="13 January 2027 (UK time)";
export const anniversarySaleActive=(now=Date.now())=>Number(now)<Date.parse(ANNIVERSARY_END_ISO);
const collection="25th Anniversary Collection";
const designs=[["mickey-mouse","Mickey Mouse"],["minnie-mouse","Minnie Mouse"],["chip-and-dale","Chip & Dale"],["stitch","Stitch"],["goofy","Goofy"],["donald-duck","Donald Duck"]];
export const anniversaryPins=Object.freeze(designs.map(([slug,name])=>Object.freeze({
 id:"anniversary-25-"+slug+"-pin",name:"25th Anniversary · "+name,subtitle:collection+" · "+name,
 series:collection,rarity:"Timed Exclusive · Limited Edition",price:ANNIVERSARY_PRICE,tradeable:true,
 release:"30 December 2026–13 January 2027",source:"Player-supplied original photographed pin artwork",artwork:"./anniversary/"+slug+".png",
 acquisition:{kind:"unavailable",location:"Esplanade Pin Shop",unlock:"Limited offer ended "+ANNIVERSARY_END_LABEL+". Previously available for 500 credits each; existing owners keep their pins."}
})));
export const anniversaryPinsById=Object.freeze(Object.fromEntries(anniversaryPins.map(p=>[p.id,p])));
export function anniversaryStock(now=Date.now()){
 return anniversarySaleActive(now)?anniversaryPins.map(p=>[p.id,p.price,"Timed exclusive · 500 credits each · Available through "+ANNIVERSARY_END_LABEL+". One of six individually sold designs; yours to keep permanently.",true]):[];
}
export function anniversaryDialogue(now=Date.now()){
 return anniversarySaleActive(now)?{
 greeting:"Bonjour! A special offer for collectors today! Look at my pin board: six 25th Anniversary pins, each for 500 credits. They're only here for two weeks, through 13 January!",
 details:"Choose Mickey, Minnie, Chip & Dale, Stitch, Goofy or Donald individually at 500 credits each. Collect the whole set for 3,000 credits! The offer ends after 13 January, UK time. Anything you buy stays in your collection forever."
 }:{greeting:"Bonjour! Welcome to the Pin Shop. The 25th Anniversary offer has now retired, but our regular collection is still available.",details:"The anniversary pins are no longer on sale. Guests who collected them get to keep them. Browse the shop to see current pin releases."};
}
let sequence=0;
export function anniversaryPinArt(pin,size=""){
 const id="anniversary-card-"+(++sequence),url=new URL(pin.artwork+"?v=1",import.meta.url).href;
 // Match the in-game blue glow and rounded gold border. Original photo only.
 return '<div class="pin-art '+(size==="small"?"small":"")+'"><svg viewBox="0 0 100 100" role="img" aria-label="'+pin.name.replaceAll("&","&amp;")+' collectible enamel pin"><defs><radialGradient id="'+id+'"><stop stop-color="#dcf9e8"/><stop offset=".30" stop-color="#70c5dd"/><stop offset=".63" stop-color="#367cb6"/><stop offset="1" stop-color="#193662"/></radialGradient></defs><rect x="2" y="2" width="96" height="96" rx="7" fill="url(#'+id+')" stroke="#eed079" stroke-width="3"/><path d="M50 6L55 36L81 19L64 44L96 50L65 55L82 81L55 65L50 95L45 65L18 81L35 55L5 50L36 44L19 19L45 36Z" fill="#e7ffff" opacity=".22"/><image href="'+url+'" x="9" y="9" width="82" height="82" preserveAspectRatio="xMidYMid meet"/></svg></div>';
}
