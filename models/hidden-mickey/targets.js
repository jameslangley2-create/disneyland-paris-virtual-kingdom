// Camera-only collectible locations. No runtime marker, arrow, waypoint,
// textual clue or location list is exposed to the player. Stable IDs are
// also the server's allowlist. World coordinates are authored against the
// existing outdoor park, including the streamed Fantasyland district.
const U=[0,1,0],PX=[1,0,0],NX=[-1,0,0],PZ=[0,0,1],NZ=[0,0,-1];
const entries=[
 // id   zone        district             x      y      z       normal style      radius turn (floor)
 ['hm01','esplanade','Esplanade',         -8,     .064, 118,    U,     'mosaic',    .28, .22],
 ['hm02','esplanade','Esplanade',        -21.6,   .42,  109.5,  PX,    'limestone', .19, 0],
 ['hm03','esplanade','Esplanade',         25.5,   .064, 116.8,  U,     'stone',     .23, -.65],
 ['hm04','village',  'Disney Village',    58,     .60,  128.4,  NZ,    'bronze',    .19, 0],
 ['hm05','village',  'Disney Village',    92.4,   .11,  116.8,  U,     'mosaic',    .275, .42],
 ['hm06','esplanade','Fantasia Gardens',  12.2,   .10,  80.4,   U,     'stone',     .24, -.33],
 ['hm07','esplanade','Fantasia Gardens',  14.7,   .10,  62.3,   U,     'limestone', .245, 1.10],
 ['hm08','esplanade','Fantasia Gardens',   7.76,  1.12, 56.38,  NX,    'bronze',    .16, 0],
 ['hm09','park',     'Station Plaza',     12.7,   .15,  36.85,  U,     'stone',     .13, .3],
 ['hm10','park',     'Station Plaza',      5.2,   .148, 34.6,   U,     'mosaic',    .24, .4],
 ['hm11','park',     'Town Square',       -2.95,  .45,  20,     NX,    'limestone', .18, 0],
 ['hm12','park',     'Main Street',       12.95,  .64,  -1,     NX,    'bronze',    .17, 0],
 ['hm13','park',     'Main Street',       -6.9,   .125, -17,    U,     'mosaic',    .25, -.38],
 ['hm14','park',     'Liberty Arcade',    31.52,  .58,   3.4,   NX,    'iron',      .175, 0],
 ['hm15','park',     'Discovery Arcade', -31.52,  1.32, -28.7,  PX,    'bronze',    .18, 0],
 ['hm16','park',     'Castle Plaza',       3.0,   .165, -64.5,  U,     'stone',     .23, .10],
 ['hm17','park',     'Castle Plaza',      -6.8,   .15,  -54.4,  U,     'limestone', .15, -.4],
 ['hm18','park',     'Fantasyland',       12.8,   .145, -103.1, U,     'mosaic',    .24, -.25],
 ['hm19','park',     'Fantasyland',        4.9,   .146, -114.5, U,     'bronze',    .25, .62],
 ['hm20','park',     'Small World',      -51.0,   .152, -112.1, U,     'tile',      .26, -.6],
];
// Two low curb motifs are inset on the adjacent paved lip so all ears can
// be photographed above the planter. Server anchors stay fixed; offsets
// are under one metre, within the 7.5m server/6.5m optical envelope.
const pavingOffsets=Object.freeze({hm09:-.8,hm17:.9});
export const HIDDEN_MICKEY_TARGETS=Object.freeze(entries.map(([id,zone,district,x,y,z,normal,style,radius,turn])=>Object.freeze({
 id,zone,district,scope:z< -91?'rear':'front',anchor:Object.freeze([x,y,z]),surfaceAnchor:Object.freeze([x+(pavingOffsets[id]||0),y,z]),normal:Object.freeze([...normal]),style,radius,turn
})));
export const HIDDEN_MICKEY_IDS=Object.freeze(HIDDEN_MICKEY_TARGETS.map(t=>t.id));
export const HIDDEN_MICKEY_TOTAL=HIDDEN_MICKEY_IDS.length;
export const hiddenMickeyById=id=>HIDDEN_MICKEY_TARGETS.find(t=>t.id===id)||null;
export const HIDDEN_MICKEY_REWARDS=Object.freeze([
 Object.freeze({count:10,pinId:'hm-2019-barnyard-concert-pin',label:'Barnyard Concert'}),
 Object.freeze({count:20,pinId:'hm-2019-steamboat-willie-pin',label:'Steamboat Willie'})
]);
