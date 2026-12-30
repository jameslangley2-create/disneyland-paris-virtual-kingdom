import {motorsBuilder,touringCar,framedText} from './geometry.js?v=motors1';
// The real Main Street Motors features an automobile service bay, broad glass
// showroom, cream/red millwork, automobile wheel-sign and antique gas pump.
// This visible original recreation replaces only the existing Motors frontage.
export function buildMotorsExterior(scene,parent,{x,z,yaw,width}){
 const B=BABYLON,root=new B.TransformNode('main-street-motors-frontage',scene);root.parent=parent;root.position.set(x,0,z);root.rotation.y=yaw;
 const g=motorsBuilder(scene,root,'motors-exterior-'),{box,ball,rod,cylinder,ring,paint,plane,ground}=g;
 const w=width,door=-1.05,doorW=2.32,win=1.43,winW=2.27,top=4.85;
 box('oakDark',0,4.28,-.05,w,.95,.17);box('cream',0,4.87,.05,w,.20,.27);box('red',0,4.63,.08,w,.17,.25);
 for(const u of [-w/2+.12,.20,w/2-.14]){
  box('cream',u,2.14,.10,.21,4.10,.26);box('red',u,2.14,.245,.10,3.93,.10);box('cream',u,3.95,.19,.30,.21,.23);box('cream',u,.29,.18,.27,.33,.25);
 }
 // Open entrance with red brick threshold and glazed leaves visibly open.
 const brick=paint('brick-apron',512,256,(c,a,b)=>{c.fillStyle='#8c604e';c.fillRect(0,0,a,b);for(let j=0;j<8;j++)for(let i=-1;i<8;i++){c.fillStyle=(i+j)%2?'#a57058':'#b58062';c.fillRect(i*64+(j%2)*32+1,j*32+1,62,30);}});
 ground('auto-service-threshold',door,-.65,doorW,1.85,brick,.045);
 box('oakDark',door,1.91,-1.70,doorW,3.55,.06);
 for(const s of [-1,1]){
  const u=door+s*(doorW/2-.13);box('red',u,1.95,-.44,.19,3.82,1.03);box('glass',u,2.40,-.46,.075,2.45,.83);
  rod('brass',[u,1.30,-.015],[u,1.65,-.015],.036);
 }
 box('lamp',door,3.64,-.62,doorW-.2,.055,.85);
 const service=paint('service-210',512,160,(c,a,b)=>framedText(c,a,b,'AUTO SERVICE','210','#6f3031'));
 plane('service-210',door,3.93,.24,doorW+.08,.68,Math.PI,service);
 for(let j=0;j<11;j++)ball('lamp',door-doorW/2+.12+j*(doorW-.24)/10,3.55,.27,.040,.05,.04);
 // Display window: miniature scaled physical vintage touring car and a clothing
 // sample with a window-height plinth, all behind understated glazing.
 box('red',win,1.82,-1.55,winW,3.45,.12);box('oakDark',win,.32,-.6,winW,.50,1.65);
 box('cream',win,.59,-.54,winW,.13,1.64);box('lamp',win,3.46,-.6,winW-.12,.08,1.24);
 box('cream',win,3.67,.04,winW,.22,.22);box('cream',win,.48,.13,winW,.25,.28);
 for(const u of [win-winW/2,win+winW/2])box('cream',u,2.05,.14,.13,3.3,.27);
 const carRoot=new B.TransformNode('motors-window-touring-car',scene);carRoot.parent=root;carRoot.position.set(win,.66,-.64);carRoot.rotation.y=Math.PI*.5;
 const cg=motorsBuilder(scene,carRoot,'motors-window-car-');touringCar(cg,0,0,0,.53);cg.finish();
 box('glass',win,2.0,.205,winW-.10,2.98,.025);
 box('cream',win,2.0,.245,.038,2.98,.035);
 // Folded red canvas awning, matching the real garage frontage.
 box('red',win,3.92,.35,winW+.1,.31,.77);box('cream',win,3.76,.69,winW+.1,.13,.08);
 const awning=paint('awning-type',512,96,(c,a,b)=>framedText(c,a,b,'DEPENDABLE · ALL NEW · AFFORDABLE','','#8c3c37'));
 plane('awning-type',win,3.91,.758,winW,.29,Math.PI,awning);
 // Wheel sign with actual radial spokes. Lettering sits on distinct enamel.
 const logo=paint('wheel-sign',768,192,(c,a,b)=>framedText(c,a,b,'MAIN ST. MOTORS','THE FINEST IN MOTORCARS','#304f47'));
 ring('brass',[0,5.68,.31],.72,.045,'z',24);ring('oakDark',[0,5.68,.34],.59,.03,'z',24);
 for(let j=0;j<10;j++){const a=j*Math.PI/5;rod('oak',[0,5.68,.34],[.58*Math.cos(a),5.68+.58*Math.sin(a),.34],.031);}
 box('red',0,5.67,.41,w-.50,.65,.13);plane('wheel-sign',0,5.67,.49,w-.64,.58,Math.PI,logo);
 // Historic street gas pump, kept behind the existing collision face.
 const U=win+w*.12,px=Math.min(w*.43,U),d=.68;
 cylinder('oakDark',[px,.18,d],.25,.23);cylinder('red',[px,.78,d],.19,1.0);cylinder('cream',[px,1.35,d],.195,.18);
 cylinder('glass',[px,1.60,d],.15,.35);cylinder('brass',[px,1.81,d],.19,.08);rod('brass',[px,1.85,d],[px,1.98,d],.05);ball('ivory',px,2.10,d,.19,.19,.16);
 const pump=paint('pump-label',256,128,(c,a,b)=>framedText(c,a,b,'MOTOR OIL','GASOLINE','#e8d7b0','#8d3c30'));
 plane('pump-label',px,1.01,d+.20,.30,.17,Math.PI,pump);rod('black',[px+.19,1.32,d],[px+.33,.55,d],.031);rod('black',[px+.33,.55,d],[px+.14,.45,d],.031);
 const stats=g.finish();root.metadata={authored:true,openDoor:true,windowMotorcar:true,garage:210,...stats};return root;
}
