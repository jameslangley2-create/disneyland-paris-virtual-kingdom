import {railroadStation} from './routes.js?v=1';
import {railwayKit,seededRailway} from './scenery-kit.js?v=1';
// The rear station is a small, solid storybook railway lodge within the
// existing Small World district. Its doorway is a grade-level transport
// entry; no player can walk onto decorative elevated rail or outside bounds.
export function buildFantasylandRailroadStation(scene,parent,{compact=false}={}){
 const B=BABYLON,r=seededRailway(66),p=railroadStation('fantasyland').platform,root=new B.TransformNode('fantasyland-railroad-station',scene);root.parent=parent;root.position.set(p.x,0,p.z);root.rotation.y=Math.PI;
 const k=railwayKit(scene,root,{compact,prefix:'fantasy-rail-station'}),{box,cyl,ball,rod,arch,sign,gableRoof,lamp}=k;
 // Raised coursed stone plinth, pale plaster and protected dark timber
 // entrance. Ground-level footprint stays within the collision envelope.
 box('stone',0,.18,0,4.47,.36,3.45);box('cream',0,1.78,0,4.24,2.88,3.26);
 box('sand',0,.51,1.66,4.22,.32,.16);box('woodDark',0,2.85,1.70,4.35,.18,.12);
 for(const x of [-2.06,2.06]){box('woodDark',x,1.68,1.67,.18,2.68,.15);box('woodDark',x,1.68,-1.67,.18,2.68,.15);}
 for(const x of [-1.63,1.63]){box('glass',x,1.66,1.675,.76,1.12,.07);box('woodDark',x,1.08,1.70,.92,.12,.10);box('woodDark',x,2.25,1.70,.92,.12,.10);for(const dx of [-.43,.43])box('woodDark',x+dx,1.66,1.72,.11,1.19,.10);for(const dy of [-.18,.18])box('brass',x,1.66+dy,1.735,.78,.035,.05);box('brass',x,1.66,1.735,.04,1.05,.05);}
 // Proud arched door surround with recessed panelling; the sign above is
 // interactive by proximity, not a collision bypass through the solid lodge.
 box('dark',0,1.34,1.69,1.48,1.90,.13);cyl('dark',0,2.28,1.69,.74,.13,'z',1,18);
 for(const x of [-.82,.82])box('stone',x,1.33,1.73,.16,1.92,.20);arch('stone',0,2.28,1.74,.74,.13,.19,13);
 for(const x of [-.43,.43]){box('wood',x,1.24,1.77,.60,1.52,.065);box('red',x,1.37,1.81,.46,.72,.04);ball('brass',x*.65,.95,1.85,.06,.06,.04,5);}
 sign('FANTASYLAND','RAILROAD STATION',0,3.13,1.75,3.62,.62);
 // Cross-braced gable and tile roof keep the same material family as the
 // existing fairy-tale buildings, with a slightly nautical station trim.
 gableRoof(0,3.28,0,4.43,3.48,.99);
 for(const s of [-1,1]){rod('wood',[s*.2,3.33,1.75],[s*1.65,3.33+s*0,1.75],.055,6);rod('woodDark',[s*1.72,3.34,1.76],[0,4.17,1.76],.055,6);}
 box('brick',-1.26,4.15,-.58,.48,.96,.51);box('stone',-1.26,4.64,-.58,.61,.14,.63);
 for(const x of [-1.58,1.58]){box('woodDark',x,.83,1.79,.78,.30,.31);for(let i=0;i<9;i++){const X=x-.31+i*.077;ball('leaf',X,.99+r()*.07,1.81,.095,.10,.10,4);ball(i%3?'rose':'flower',X,1.08+r()*.09,1.79,.065,.065,.065,4);}}
 // Mounted lanterns stay inside the wall footprint.
 for(const x of [-1.06,1.06]){rod('iron',[x,2.45,1.70],[x,2.45,1.79],.035,6);box('iron',x,2.39,1.79,.18,.11,.12);box('lamp',x,2.23,1.79,.14,.25,.11);box('iron',x,2.07,1.79,.20,.055,.13);}
 k.batchAll();root.metadata={railroadStation:'fantasyland',operational:true,gradeLevel:true,vertices:root.getChildMeshes().reduce((n,m)=>n+m.getTotalVertices(),0),compact};return root;
}
