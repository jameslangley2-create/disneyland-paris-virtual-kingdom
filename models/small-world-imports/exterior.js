// Distinct, original Small World-inspired clock pavilion; front faces promenade.
import {importsExterior} from './layout.js';
import {builder} from './builder.js?v=royal-gardens-final';
import {colors,clock,panel,star,tower,sign} from './motifs.js';
export function buildImportsExterior(scene,{lowMemory=false}={}){
 const B=BABYLON,r=new B.TransformNode('small-world-imports-exterior',scene);r.position.set(importsExterior.x,0,importsExterior.z);r.rotation.y=Math.PI/2;
 const d=builder(scene,r,'imports-facade-',colors,{lowMemory}),{box,rod,cylinder,sphere,arch,plane}=d;
 // Rectangular facade envelope (local X runs along promenade, front local +z).
 box('cream',0,3.15,-.35,12.8,6.3,9.3);
 box('ivory',0,.22,0,13,.44,9.92);
 box('gold',0,6.22,0,12.92,.18,9.94);
 box('aqua',0,6.47,0,12.7,.36,9.7);
 for(const s of [-1,1]){
  box('white',s*4.9,3.03,4.47,3.18,6.05,.5);
  box('lilac',s*4.9,5.25,4.83,2.75,1.23,.18);
  // Display windows with lower glazed panels.
  box('gold',s*4.62,2.80,4.77,2.9,2.85,.2);
  box('deep',s*4.62,2.80,4.92,2.68,2.61,.05);
  for(let x=-1;x<=1;x++)box('glass',s*4.62+x*.82,2.8,4.956,.74,2.4,.03);
  box('gold',s*4.62,2.3,4.97,2.75,.075,.025);box('gold',s*4.62,3.3,4.97,2.75,.075,.025);
  for(const x of [s*3.16,s*6.3]){box('ivory',x,3.3,4.73,.27,6.55,.45);box('gold',x,5.98,4.77,.42,.14,.45);}
  for(let j=0;j<3;j++)panel(d,s*(3.83+j*.81),5.25,4.79,.55,.91,['pink','aqua','mint'][j]);
  for(let j=0;j<3;j++)tower(d,s*(3.43+j*1.13),3.9,.74,[1.23,1.85,1.5][j],['pink','aqua','lilac'][j],6.45);
  // Side wall treatment remains within footprint.
  for(let j=0;j<4;j++){
    box('lilac',s*6.34,3.15,-3.4+j*2.25,.14,4.85,1.72);
    box('ivory',s*6.42,3.15,-3.4+j*2.25,.06,4.3,1.38);
    box('aqua',s*6.46,3.15,-3.4+j*2.25,.06,1.8,1.04);
  }
 }
 // Recessed dark doorway with cream arch and gold surround.
 box('navy',0,2.06,4.35,3.65,4.12,.12);
 for(const s of [-1,1]){
   box('teal',s*1.84,1.67,4.69,.29,3.34,.45);
   box('gold',s*1.84,1.66,4.94,.10,3.32,.10);
   box('gold',s*.94,1.75,4.51,1.78,3.42,.12);
   box('deep',s*.94,1.78,4.60,1.58,3.17,.05);
   box('glass',s*.94,2.12,4.65,1.35,2.25,.035);
   box('gold',s*.24,1.45,4.72,.14,.46,.09);
 }
 arch('ivory',0,3.18,4.69,1.94,1.19,.16,0,24);
 arch('gold',0,3.18,4.88,1.76,1.04,.075,0,24);
 box('navy',0,5.22,4.77,5.9,1.27,.15);
 plane('name',0,5.22,4.863,5.72,1.13,Math.PI,sign(d,'shop-name','it’s a small world','I M P O R T S'));
 // Crown of the little clock tower with contrasting pastel geometric insets.
 box('white',0,7.95,3.8,5.15,3.0,1.85);box('aqua',0,9.46,3.8,5.35,.18,1.95);
 box('gold',0,9.62,3.8,4.98,.09,1.83);
 for(const s of [-1,1]){
  panel(d,s*1.79,7.88,4.76,.85,2.21,'lilac');
  star(d,'gold',s*2.31,9.91,4.79,.48,4,.038);
  tower(d,s*1.8,3.8,1.02,1.02,'pink',9.67);
 }
 clock(d,0,7.98,4.81,1.27);tower(d,0,3.8,1.28,1.73,'aqua',9.65);
 d.finish();return r;
}
