// River spline, scene beats, obstacles, wildlife, jokes and hippo windows.
export const TRIP_SECONDS=240;
export const REHEARSAL_SECONDS=52;
export const CHANNEL_HALF=5.4;
export const STEER_LIMIT=4.15;

export const PATH_POINTS=[
 [0,0],[8,18],[18,38],[12,58],[-6,78],[-22,98],
 [-14,120],[6,140],[24,160],[16,182],[-4,202],
 [-18,222],[-8,244],[6,264],[2,286],[0,308]
];

export const SCENES=[
 {id:"dock",name:"Adventure Dock",u:0.00,blurb:"Cast off from the thatched landing."},
 {id:"temple",name:"Temple Ruins",u:0.14,blurb:"Broken columns watch the river."},
 {id:"hippo",name:"Hippo Pool",u:0.30,blurb:"Keep the horn ready."},
 {id:"elephant",name:"Elephant Bathing Spot",u:0.46,blurb:"Spray, splash and a slow crossing."},
 {id:"gorilla",name:"Gorilla-Raided Camp",u:0.62,blurb:"The tents lost this argument."},
 {id:"falls",name:"Hidden Waterfall",u:0.80,blurb:"Mist thickens ahead."},
 {id:"grotto",name:"Behind the Falls",u:0.94,blurb:"A quiet lagoon beyond the curtain."}
];

export const JOKE_STOPS=[
 {id:"temple-joke",u:0.155,scene:"temple",title:"Temple Ruins",
  cards:[
   {id:"t1",text:"These ruins are so old, even the maps have retired.",laugh:0.72},
   {id:"t2",text:"The archaeologists left in a hurry. Too many unfinished columns.",laugh:0.58},
   {id:"t3",text:"Don't worry, the temple is structurally sound. That's just the boat.",laugh:0.90}
  ]},
 {id:"elephant-joke",u:0.475,scene:"elephant",title:"Elephant Bathing Spot",
  cards:[
   {id:"e1",text:"The elephants asked for extra bubbles. I told them this is a river, not a spa.",laugh:0.80},
   {id:"e2",text:"Please keep your arms inside the boat. The trunks already have that covered.",laugh:0.66},
   {id:"e3",text:"If anyone packed peanuts, now is a terrible time to share.",laugh:0.88}
  ]},
 {id:"gorilla-joke",u:0.635,scene:"gorilla",title:"Gorilla-Raided Camp",
  cards:[
   {id:"g1",text:"The last expedition left a note: gone bananas. Literally.",laugh:0.84},
   {id:"g2",text:"Those tents used to be khaki. Now they're mostly gorilla.",laugh:0.70},
   {id:"g3",text:"I'd offer a guided tour, but the gorillas already claimed the gift shop.",laugh:0.92}
  ]},
 {id:"falls-joke",u:0.805,scene:"falls",title:"Hidden Waterfall",
  cards:[
   {id:"f1",text:"Hold onto your hats. The waterfall is about to make a splash appearance.",laugh:0.76},
   {id:"f2",text:"If you hear thunder, that's the falls. If you hear me singing, that's worse.",laugh:0.86},
   {id:"f3",text:"We're going behind the curtain. No encore, just a lagoon.",laugh:0.62}
  ]}
];

export const HIPPO_WINDOWS=[
 {id:"hippo-a",u:0.285,window:0.028,side:-1},
 {id:"hippo-b",u:0.325,window:0.026,side:1},
 {id:"hippo-c",u:0.355,window:0.026,side:-0.4}
];

export const OBSTACLES=[
 {id:"rock-1",kind:"rock",u:0.08,lat:-2.4,r:1.15},
 {id:"log-1",kind:"log",u:0.11,lat:2.2,r:1.25},
 {id:"croc-1",kind:"croc",u:0.18,lat:-1.6,r:1.2},
 {id:"rock-2",kind:"rock",u:0.22,lat:2.6,r:1.05},
 {id:"log-2",kind:"log",u:0.26,lat:-2.8,r:1.2},
 {id:"rock-3",kind:"rock",u:0.34,lat:1.8,r:1.1},
 {id:"croc-2",kind:"croc",u:0.40,lat:-2.5,r:1.25},
 {id:"log-3",kind:"log",u:0.43,lat:2.4,r:1.15},
 {id:"rock-4",kind:"rock",u:0.52,lat:-2.1,r:1.2},
 {id:"croc-3",kind:"croc",u:0.56,lat:2.0,r:1.2},
 {id:"log-4",kind:"log",u:0.59,lat:-2.7,r:1.2},
 {id:"rock-5",kind:"rock",u:0.68,lat:2.5,r:1.1},
 {id:"croc-4",kind:"croc",u:0.72,lat:-1.8,r:1.25},
 {id:"log-5",kind:"log",u:0.76,lat:2.3,r:1.15},
 {id:"rock-6",kind:"rock",u:0.86,lat:-2.2,r:1.05}
];

export const WILDLIFE=[
 {id:"temple-ibis",name:"Scarlet Ibis",page:"temple",u:0.13,lat:-6.4,rare:true},
 {id:"temple-macaque",name:"Temple Macaque",page:"temple",u:0.16,lat:6.5,rare:false},
 {id:"hippo-river",name:"River Hippo",page:"hippo",u:0.31,lat:6.6,rare:false},
 {id:"hippo-croc",name:"Sunning Crocodile",page:"hippo",u:0.33,lat:-6.5,rare:true},
 {id:"elephant-cow",name:"Bathing Elephant",page:"elephant",u:0.45,lat:-7.0,rare:false},
 {id:"elephant-egret",name:"Cattle Egret",page:"elephant",u:0.48,lat:6.3,rare:true},
 {id:"gorilla-silver",name:"Silverback",page:"gorilla",u:0.61,lat:-6.8,rare:true},
 {id:"gorilla-hornbill",name:"Hornbill",page:"gorilla",u:0.64,lat:6.6,rare:false},
 {id:"falls-kingfisher",name:"Malachite Kingfisher",page:"falls",u:0.81,lat:-6.2,rare:true},
 {id:"falls-frog",name:"Golden Reed Frog",page:"falls",u:0.90,lat:5.8,rare:true}
];

export const JOURNAL_PAGES=[
 {id:"temple",title:"Temple Ruins",need:["temple-ibis","temple-macaque"]},
 {id:"hippo",title:"Hippo Pool",need:["hippo-river","hippo-croc"]},
 {id:"elephant",title:"Elephant Bath",need:["elephant-cow","elephant-egret"]},
 {id:"gorilla",title:"Raided Camp",need:["gorilla-silver","gorilla-hornbill"]},
 {id:"falls",title:"Waterfall Grotto",need:["falls-kingfisher","falls-frog"]}
];

const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;

function catmull(p0,p1,p2,p3,t){
 const t2=t*t,t3=t2*t;
 return 0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3);
}

export function samplePath(u,points=PATH_POINTS){
 const n=points.length-1,x=clamp(u,0,1)*n,i=Math.min(n-1,Math.floor(x)),t=x-i;
 const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(n,i+2)];
 return {x:catmull(p0[0],p1[0],p2[0],p3[0],t),z:catmull(p0[1],p1[1],p2[1],p3[1],t)};
}

export function pathFrame(u){
 const a=samplePath(Math.max(0,u-0.002)),b=samplePath(Math.min(1,u+0.002));
 let tx=b.x-a.x,tz=b.z-a.z;const len=Math.hypot(tx,tz)||1;tx/=len;tz/=len;
 return {x:samplePath(u).x,z:samplePath(u).z,tx,tz,nx:-tz,nz:tx,yaw:Math.atan2(tx,tz)};
}

export function sceneAt(u){
 let current=SCENES[0];
 for(const scene of SCENES)if(u>=scene.u)current=scene;
 return current;
}

export function journalComplete(found){
 const set=found instanceof Set?found:new Set(found);
 return JOURNAL_PAGES.every(page=>page.need.every(id=>set.has(id)));
}

export function pageComplete(page,found){
 const set=found instanceof Set?found:new Set(found);
 return page.need.every(id=>set.has(id));
}

export function pickHippoPlan(seed=1){
 let s=seed>>>0||1;
 const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 return HIPPO_WINDOWS.map(win=>({...win,u:win.u+(rnd()-0.5)*0.012,delay:0.35+rnd()*0.4}));
}

export {clamp,lerp,TAU};
