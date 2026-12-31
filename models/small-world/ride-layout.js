// Compact, original route for the Virtual Kingdom boat experience. Distances
// reflect a deliberately condensed virtual adaptation, not a measured physical ride.
export const SMALL_WORLD_CHAPTERS=Object.freeze([
 {id:"boarding",title:"Bienvenue · Welcome aboard",subtitle:"The happiest cruise",duration:12,look:0,curve:.07},
 {id:"europe",title:"Europe",subtitle:"Clockwork villages, flowers and alpine peaks",duration:29,look:-.26,curve:.76},
 {id:"asia",title:"Asia",subtitle:"Lanterns, gardens and palace roofs",duration:30,look:.25,curve:.84},
 {id:"africa",title:"Africa",subtitle:"Golden sunlight and patterned celebrations",duration:29,look:-.25,curve:.70},
 {id:"latin-america",title:"Latin America",subtitle:"Colourful courtyards and a festival of friendship",duration:28,look:.25,curve:.78},
 {id:"north-america",title:"North America",subtitle:"Mountains, cities and welcoming villages",duration:26,look:-.2,curve:.68},
 {id:"oceania",title:"Oceania",subtitle:"Sailing boats, reefs and island waters",duration:27,look:.27,curve:.70},
 {id:"finale",title:"One beautiful world",subtitle:"A celebration together",duration:34,look:-.14,curve:.47},
 {id:"unloading",title:"Au revoir · See you again",subtitle:"Welcome back to Fantasyland",duration:12,look:0,curve:.05}
].map(Object.freeze));
export const SMALL_WORLD_DURATION=SMALL_WORLD_CHAPTERS.reduce((sum,c)=>sum+c.duration,0);
const TAU=Math.PI*2;
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export function sampleSmallWorld(elapsed,{reducedMotion=false,lookOffset=0}={}){
 const e=Number.isFinite(elapsed)?clamp(elapsed,0,SMALL_WORLD_DURATION):0;
 let start=0,index=0;
 while(index<SMALL_WORLD_CHAPTERS.length-1&&e>=start+SMALL_WORLD_CHAPTERS[index].duration){start+=SMALL_WORLD_CHAPTERS[index++].duration;}
 const chapter=SMALL_WORLD_CHAPTERS[index],local=clamp(e-start,0,chapter.duration),p=local/chapter.duration;
 // Curved but gentle passage: a slight sinusoidal deviation never approaches
 // the channel banks. Embarking and disembarking ease in and out.
 const travel=(index===0||index===SMALL_WORLD_CHAPTERS.length-1)?smooth(p):p;
 const x=chapter.curve*Math.sin(travel*Math.PI*2),z=-15.5+31*travel;
 const tangent=Math.atan2(chapter.curve*Math.PI*2*Math.cos(travel*Math.PI*2),31);
 const autoLook=reducedMotion?0:Math.sign(chapter.look)*.98*Math.sin(Math.PI*travel)*Math.cos(travel*Math.PI*.70)+(chapter.id==="finale"?.60*Math.sin(TAU*travel):0);
 const look=tangent+autoLook+clamp(lookOffset,-1.15,1.15);
 const bob=reducedMotion?0:.018*Math.sin(e*1.4);
 // A curtain hides the one-room-at-a-time replacement. The boat's
 // motion is continuous across the dark passage; no extra loading screen.
 const transition=index===0&&local<.7?0:index===0?0:1-smooth(local/.72);
 const fadeOut=index===SMALL_WORLD_CHAPTERS.length-1?0:1-smooth((chapter.duration-local)/.72);
 return {chapter,index,local,p,progress:e/SMALL_WORLD_DURATION,elapsed:e,duration:SMALL_WORLD_DURATION,
  x,z,yaw:tangent,look,bob,fade:Math.max(transition,fadeOut),finished:e>=SMALL_WORLD_DURATION};
}
