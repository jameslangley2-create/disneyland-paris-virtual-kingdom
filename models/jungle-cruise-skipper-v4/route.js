// River path, scenes, rock patterns, pickups and fixed animal spots.
export const CHANNEL_HALF=6.2;
export const STEER_LIMIT=4.7;
// Circuit count is fuel-limited, not a forced round count.
export const ROUND_COUNT=Infinity;

export const PATH_POINTS=[
 [0,0],[10,22],[20,46],[8,70],[-12,94],[-24,118],
 [-10,142],[12,166],[26,190],[14,214],[-8,238],
 [-20,262],[-6,286],[8,308],[2,330]
];

export const SCENES=[
 {id:"tiki",name:"Tiki Island",u:0.00,blurb:"Drums, torches and a painted landing."},
 {id:"temple",name:"Temple Ruin",u:0.20,blurb:"Broken columns lean over the channel."},
 {id:"hippo",name:"Hippo Pool",u:0.40,blurb:"Wide water, slow animals, big points."},
 {id:"falls",name:"Waterfall",u:0.60,blurb:"Mist hides the next bend."},
 {id:"savanna",name:"Savanna Bank",u:0.80,blurb:"Open grass, lions and a last fuel can."}
];

export const ANIMALS={
 toucan:{name:"Toucan",value:420,radius:1.15,life:4.6,ideal:"look",hint:"Wait until it turns to look at you."},
 monkey:{name:"Monkey",value:780,radius:.72,life:3.5,ideal:"late",hint:"Small monkeys pay well if you catch them late."},
 hippo:{name:"Hippo",value:1280,radius:1.7,life:5.2,ideal:"early",hint:"Frame the entire animal as it surfaces."},
 elephant:{name:"Elephant",value:1460,radius:1.9,life:5.4,ideal:"late",hint:"Biggest prize on the river."},
 hyena:{name:"Hyena",value:560,radius:1.05,life:2.15,ideal:"late",hint:"Vanishes fast. Be ready."},
 flamingo:{name:"Flamingo",value:380,radius:1.2,life:6.8,ideal:"late",hint:"Slow. Aim just in front of the head."},
 crocodile:{name:"Crocodile",value:640,radius:1.25,life:4.1,ideal:"late",hint:"Low in the water. Centre the snout."},
 lion:{name:"Lion",value:980,radius:1.35,life:3.9,ideal:"late",hint:"Mane shot. Hold for the late pose."},
 rhino:{name:"Rhino",value:1180,radius:1.55,life:4.5,ideal:"late",hint:"Rare and heavy. Centre the horn."},
 snake:{name:"Snake",value:500,radius:.9,life:3.3,ideal:"late",hint:"Coiled on the bank. Wait for the rise."}
};

// Four repeating rock layouts. Hitting one costs fuel.
export const ROCK_PATTERNS=[
 [{u:.07,lat:-1.6,r:1.05},{u:.11,lat:2.1,r:.9},{u:.16,lat:-.4,r:1.15},{u:.27,lat:1.8,r:1},{u:.33,lat:-2.2,r:1.1},{u:.46,lat:.6,r:.95},{u:.52,lat:-1.9,r:1.05},{u:.67,lat:2.0,r:1},{u:.73,lat:-1.2,r:1.2},{u:.86,lat:1.4,r:.9},{u:.92,lat:-2.0,r:1.1}],
 [{u:.06,lat:1.9,r:1},{u:.12,lat:-2.0,r:1.1},{u:.18,lat:.8,r:.85},{u:.25,lat:-1.4,r:1.15},{u:.31,lat:2.2,r:.95},{u:.44,lat:-.5,r:1.2},{u:.50,lat:1.7,r:1},{u:.65,lat:-2.1,r:1.05},{u:.71,lat:.3,r:.9},{u:.84,lat:-1.6,r:1.1},{u:.90,lat:2.0,r:1}],
 [{u:.08,lat:.2,r:1.2},{u:.13,lat:-2.3,r:.9},{u:.19,lat:2.2,r:1},{u:.28,lat:-.8,r:1.05},{u:.35,lat:1.5,r:1.15},{u:.47,lat:-2.0,r:.95},{u:.54,lat:1.1,r:1.1},{u:.66,lat:-1.7,r:1},{u:.74,lat:2.1,r:.9},{u:.85,lat:-.3,r:1.2},{u:.93,lat:1.6,r:1}],
 [{u:.05,lat:-2.1,r:.95},{u:.10,lat:1.3,r:1.1},{u:.17,lat:-.6,r:1},{u:.26,lat:2.3,r:.9},{u:.34,lat:-1.8,r:1.15},{u:.45,lat:.9,r:1},{u:.53,lat:-2.2,r:1.05},{u:.64,lat:1.6,r:1.2},{u:.72,lat:-.9,r:.9},{u:.83,lat:2.0,r:1},{u:.91,lat:-1.5,r:1.1}]
];

export const PICKUPS=[
 {id:"fuel-tiki",kind:"fuel",u:.09,lat:2.4},
 {id:"film-tiki",kind:"film",u:.14,lat:-2.5},
 {id:"fuel-temple",kind:"fuel",u:.28,lat:-2.3},
 {id:"film-temple",kind:"film",u:.34,lat:2.6},
 {id:"fuel-hippo",kind:"fuel",u:.48,lat:2.2},
 {id:"film-hippo",kind:"film",u:.54,lat:-2.4},
 {id:"fuel-falls",kind:"fuel",u:.68,lat:-2.1},
 {id:"film-falls",kind:"film",u:.74,lat:2.5},
 {id:"fuel-savanna",kind:"fuel",u:.87,lat:2.3},
 {id:"film-savanna",kind:"film",u:.93,lat:-2.2}
];

// Fixed spots. Round 2 uses the second list and shorter animal lives.
export const SPAWNS=[
 [
  {id:"r1-toucan",species:"toucan",u:.068,lat:-6.62},
  {id:"r1-monkey",species:"monkey",u:.084,lat:6.68},
  {id:"r1-snake",species:"snake",u:.175,lat:-6.58},
  {id:"r1-croc",species:"crocodile",u:.24,lat:4.25},
  {id:"r1-flamingo",species:"flamingo",u:.31,lat:-6.7},
  {id:"r1-hippo",species:"hippo",u:.43,lat:4.35},
  {id:"r1-elephant",species:"elephant",u:.449,lat:-6.85},
  {id:"r1-hyena",species:"hyena",u:.63,lat:6.72},
  {id:"r1-lion",species:"lion",u:.82,lat:-6.78},
  {id:"r1-rhino",species:"rhino",u:.842,lat:6.88}
 ],
 [
  {id:"r2-monkey",species:"monkey",u:.055,lat:6.7},
  {id:"r2-snake",species:"snake",u:.128,lat:-6.6},
  {id:"r2-toucan",species:"toucan",u:.140,lat:6.74},
  {id:"r2-flamingo",species:"flamingo",u:.23,lat:-6.68},
  {id:"r2-croc",species:"crocodile",u:.247,lat:-4.25},
  {id:"r2-elephant",species:"elephant",u:.41,lat:6.86},
  {id:"r2-hippo",species:"hippo",u:.431,lat:-4.35},
  {id:"r2-lion",species:"lion",u:.62,lat:6.76},
  {id:"r2-hyena",species:"hyena",u:.78,lat:-6.7},
  {id:"r2-rhino",species:"rhino",u:.80,lat:-6.84}
 ]
];

export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

export function samplePath(u){
 const pts=PATH_POINTS,n=pts.length-1;
 if(u<0){const dx=pts[1][0]-pts[0][0],dz=pts[1][1]-pts[0][1];return {x:pts[0][0]+dx*u*n,z:pts[0][1]+dz*u*n};}
 if(u>1){const dx=pts[n][0]-pts[n-1][0],dz=pts[n][1]-pts[n-1][1];return {x:pts[n][0]+dx*(u-1)*n,z:pts[n][1]+dz*(u-1)*n};}
 const t=u*n,i=Math.min(n-1,Math.floor(t)),f=t-i;
 const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(n,i+2)];
 const cr=(a,b,c,d)=>.5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f*f*f);
 return {x:cr(p0[0],p1[0],p2[0],p3[0]),z:cr(p0[1],p1[1],p2[1],p3[1])};
}

export function pathFrame(u){
 const a=samplePath(u-.004),b=samplePath(u+.004);
 let tx=b.x-a.x,tz=b.z-a.z;const len=Math.hypot(tx,tz)||1;tx/=len;tz/=len;
 return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,tx,tz,nx:-tz,nz:tx,yaw:Math.atan2(tx,tz)};
}

export function sceneAt(u){
 let scene=SCENES[0];
 for(const item of SCENES)if(u>=item.u)scene=item;
 return scene;
}

export function rockPattern(round,sceneIndex){
 return ROCK_PATTERNS[(round+sceneIndex)%ROCK_PATTERNS.length];
}

export function animalLife(species,round){
 const base=ANIMALS[species].life;
 return base*(round===0?1:round===1?.80:.62);
}

export function timingScore(species,phase){
 // phase 0..1 across the animal's visible life. Peak sits just before smoke.
 if(phase<=0||phase>=1)return 0;
 if(species==="toucan"){
  const look=1-Math.abs(phase-.68)/.16;
  return clamp(look,0,1);
 }
 const peak=.86;
 if(phase<peak)return clamp(.28+(phase/peak)*.72,0,1);
 return clamp(1-(phase-peak)/.14,0,1);
}

export function shotRating(quality){
 if(quality>=.9)return "Awesome";
 if(quality>=.74)return "Great";
 if(quality>=.56)return "Good";
 if(quality>=.36)return "OK";
 return "Oops";
}
