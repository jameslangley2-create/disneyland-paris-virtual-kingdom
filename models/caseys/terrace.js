// Original 3D terrace meshes. Referenced the current Paris Victorian canopy
// and older uncovered café terrace. No external imagery or recording used.
import {installBespokeAsset} from "../bespoke/assets.js?v=caseyshero1";
import {builder,border,title,ball} from './room.js?v=caseysterrace1';
import {terraceBounds,terraceTables,terraceSeats,terracePosts,terraceRails,caseysStatuePlacement} from './terrace-layout.js?v=caseystatue1';
import {buildCaseysStatue} from './statue.js?v=1';
export function buildCaseysTerrace(scene,shadows){
 const B=BABYLON,root=new B.TransformNode('caseys-outdoor-terrace',scene);
 const palette={
 ivory:'#f2e6cd',cream:'#e5d3ad',stone:'#bca38a',paveA:'#c4ab90',paveB:'#d4bba0',paveC:'#ccaf94',red:['#963e32',.24],wine:'#6e2928',green:['#315245',.32],iron:['#264b40',.35],gold:['#bc9355',.45],
 wood:'#99784e',dark:'#574237',bat:'#d3b678',baseball:'#fff0d3',glass:['#ffedc3',.16,.58],paper:'#f9eac8',ketchup:'#b64730',mustard:'#dcb43c',bread:'#d9a45c',sausage:'#a44937',roof:['#667c70',.17],roofDark:'#405d52',roofHighlight:'#82968a',flower:'#bf6255',leaf:'#5e8248',black:'#30372a'
 };
 const d=builder(scene,root,'caseys-terrace-',palette,4);
 const {box,cylinder,rod,sphere,ring,plane,paint,floor}=d;
 // A small patterned stone patio; its floor is flush with existing plaza.
 const pavers=paint('patterned-paving',512,512,(c,w,h)=>{
   c.fillStyle='#a68f77';c.fillRect(0,0,w,h);
   for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=i*64,y=j*64;c.fillStyle=['#c5ad91','#d4b99a','#cdb396','#d7bda0'][(i*7+j*11)%4];c.fillRect(x+2,y+2,60,60);
    if((i+j)%2===0){c.fillStyle='#b18b72';c.beginPath();c.moveTo(x+32,y+22);c.lineTo(x+42,y+32);c.lineTo(x+32,y+42);c.lineTo(x+22,y+32);c.closePath();c.fill();}}
 });pavers.diffuseTexture.uScale=3;pavers.diffuseTexture.vScale=3;const paving=floor('paving',terraceBounds.x,terraceBounds.z,terraceBounds.halfW*2,terraceBounds.halfD*2,pavers,.19);paving.receiveShadows=true;
 // Thin individual pavers ensure the pattern remains visible even on low-detail devices.
 const cols=17,rows=15,tw=terraceBounds.halfW*2/cols,td=terraceBounds.halfD*2/rows;
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=terraceBounds.x-terraceBounds.halfW+(i+.5)*tw,z=terraceBounds.z-terraceBounds.halfD+(j+.5)*td;box(['paveA','paveB','paveC'][(i*7+j*11)%3],x,.200,z,tw-.024,.025,td-.024);}
 // Two elegant Victorian gabled canopies: green roof, ivory timber and spun
 // brass globes. All posts have collision footprints. Open sides preserve
 // castle views; the roof stands above the normal walking camera.
 const canopyFallback=new B.TransformNode('caseys-canopy-fallback',scene);canopyFallback.parent=root;
 const canopyBuilder=builder(scene,canopyFallback,'caseys-canopy-fallback-',palette,4);
 {
 const {box,cylinder,rod,sphere}=canopyBuilder;
 const eave=4.32,roofH=1.17,spanX=14.35;
 for(const post of terracePosts){
  const {x,z}=post;cylinder('stone',x,.30,z,.235,.27,8,.86);cylinder('green',x,.63,z,.17,.43,12,.68);
  cylinder('ivory',x,2.33,z,.13,3.14,12,.86);cylinder('red',x,1.0,z,.154,.12,12);cylinder('green',x,3.91,z,.175,.25,12,1.25);
  box('ivory',x,4.15,z,.43,.23,.43);box('red',x,4.25,z,.52,.11,.52);
  for(const s of [-1,1]){rod('ivory',[x,3.68,z],[x+s*.72,4.21,z],.065,8);rod('ivory',[x,3.68,z],[x,4.21,z+s*.72],.065,8);}
 }
 for(const [z,a,b] of [[-54.45,-51.35,-57.55],[-60.55,-57.45,-63.8]]){
  const run=(a-b)/2,length=Math.hypot(run,roofH),pitch=Math.atan2(roofH,run);
  for(const s of [-1,1]){
   const roof=B.MeshBuilder.CreateBox('caseys-terrace-pitched-roof',{width:spanX,height:.13,depth:length+.27},scene);
   roof.position.set(24,eave+roofH/2,z+s*run/2);roof.rotation.x=s*pitch;roof.parent=canopyFallback;roof.material=canopyBuilder.materials.roof;roof.isPickable=false;roof.receiveShadows=true;
   const end=z+s*run;box('ivory',24,eave-.06,end,spanX,.22,.17);box('red',24,eave+.09,end,spanX,.095,.21);
   for(let x=17.2;x<=30.8;x+=.29){
    rod('roofDark',[x,eave+.112,end],[x,eave+roofH+.112,z],.028,5);
    // Turned spindle frieze, including rounded central bead.
    rod('ivory',[x,eave-.67,end],[x,eave-.16,end],.038,6);sphere('ivory',x,eave-.38,end,.065,1.3);
   }
   box('ivory',24,eave-.72,end,spanX,.12,.12);
  }
  box('roofDark',24,eave+roofH+.06,z,spanX,.13,.22);
  // Open fan-shaped timber gables. Decorative bat rafters evoke the real
  // restaurant's baseball details rather than a generic café canopy.
  for(const s of [-1,1]){
   const x=24+s*spanX/2;
   for(const dSide of [-1,1]){
     const end=z+dSide*run;
     rod('ivory',[x,eave,end],[x,eave+roofH,z],.100,8);
     rod('bat',[x,eave+.12,end],[x,eave+.94,z],.069,9);
     rod('green',[x,eave-.54,end],[x,eave-.54,z],.043,8);
     for(let t=.15;t<=.90;t+=.18){const zz=z+dSide*run*t;rod('ivory',[x,eave-.46,zz],[x,eave+roofH*(1-t)-.08,zz],.035,6);}
   }
   sphere('baseball',x+Math.sign(s)*.065,eave+.37,z,.17);
   box('ivory',x,eave-.66,z,.16,.12,run*2);
  }
  for(const x of [20.3,27.6]){
   rod('gold',[x,eave+.51,z],[x,3.81,z],.045);cylinder('gold',x,3.83,z,.17,.10,12);sphere('glass',x,3.55,z,.25,1.04);cylinder('gold',x,3.31,z,.10,.09,12);
  }
 }
 canopyBuilder.finish();
 }
 // Low wrought iron gate panels; repeated slender bat motif and baseball.
 for(const r of terraceRails){
  const horizontal=r.halfW>r.halfD,L=2*Math.max(r.halfW,r.halfD);
  const a=(t,y)=>[r.x+(horizontal?t:0),y,r.z+(horizontal?0:t)];
  for(const y of [.28,1.14])rod('green',a(-L/2,y),a(L/2,y),.045,8);
  for(let i=-L/2+.15;i<L/2;i+=.32){rod('iron',a(i,.31),a(i,1.09),.024,6);sphere('gold',...a(i,1.16),.035);}
  for(let i=-L/2+.60;i<L/2-.25;i+=1.35){
   const A=a(i-.20,.39),C=a(i+.20,.95);rod('bat',A,C,.045,8);rod('bat',a(i+.20,.39),a(i-.20,.95),.045,8);sphere('baseball',...a(i,.67),.10);
  }
 }
 // Individual tables and genuinely usable chairs. Their low, open backs
 // show crossed bats, baseball rondels and seat contours.
 for(const t of terraceTables){
  cylinder('wine',t.x,.27,t.z,.38,.12,16);cylinder('wine',t.x,.65,t.z,.075,.73,12);cylinder('gold',t.x,.39,t.z,.105,.09,12);
  cylinder('wine',t.x,1.10,t.z,t.r,.13,28);cylinder('ivory',t.x,1.178,t.z,t.r-.035,.035,28);
  cylinder('gold',t.x,1.205,t.z,t.r-.16,.014,28);cylinder('cream',t.x,1.225,t.z,t.r-.19,.02,28);
  // A tray with period paper sleeves, mustard and ketchup; leave open
  // table space for players to eat without occluding the character.
  box('dark',t.x+.21,1.256,t.z,.38,.025,.26);box('paper',t.x+.21,1.275,t.z,.32,.02,.21);
  for(const [dx,k] of [[-.22,'ketchup'],[-.34,'mustard']]){cylinder(k,t.x+dx,1.36,t.z,.055,.22,9);cylinder('paper',t.x+dx,1.49,t.z,.023,.04,8);}
 }
 for(const chair of terraceSeats){
  const s=chair.yaw===0?-1:1,{x,z}=chair;
  cylinder('red',x,.77,z,.40,.073,20);cylinder('cream',x,.822,z,.37,.047,20);
  for(const dx of [-.25,.25])for(const dz of [-.25,.25]){
   rod('red',[x+dx*.91,.75,z+dz*.91],[x+dx*1.22,.20,z+dz*1.22],.043,7);
   sphere('gold',x+dx*1.22,.21,z+dz*1.22,.046);
  }
  const backZ=z+s*.40;
  for(const dx of [-.33,.33]){rod('red',[x+dx,.81,backZ],[x+dx,1.49,backZ+s*.025],.047,8);sphere('gold',x+dx,1.49,backZ+s*.025,.05);}
  rod('red',[x-.33,1.46,backZ],[x+.33,1.46,backZ],.053,10);rod('red',[x-.30,.92,backZ],[x+.30,.92,backZ],.037);
  rod('bat',[x-.22,.94,backZ],[x+.22,1.42,backZ],.043,9);rod('bat',[x+.22,.94,backZ],[x-.22,1.42,backZ],.043,9);
  sphere('baseball',x,1.18,backZ,.11);
 }
 // Discreet elegant sign on the open Main Street side of the terrace;
 // original red/cream baseball motif, readable from the incoming path.
 const sign=paint('terrace-sign',768,256,(c,w,h)=>{border(c,w,h,'#983d32','#e9c891');ball(c,81,128,45);ball(c,687,128,45);title(c,"CASEY'S CORNER",w/2,100,70,'#fff4d4');title(c,'TERRACE • HOT DOGS',w/2,182,34,'#f5d59a');});
 box('red',17.09,3.26,-57.51,.12,1.04,3.35);plane('terrace-sign',16.99,3.26,-57.51,3.24,.95,Math.PI/2,sign);
 const statue=buildCaseysStatue(scene,caseysStatuePlacement,shadows,root);
 root.metadata={authored:true,caseysTerrace:true,statue:statue.metadata,tables:terraceTables.length,seats:terraceSeats.length,batches:d.finish()};
 root.caseysHeroReady=installBespokeAsset(scene,root,'caseysCanopy',[{x:0,z:0}],canopyFallback.getChildMeshes(),shadows).then(ok=>{if(!root.isDisposed()){root.metadata.caseysHero=ok;if(ok)canopyFallback.dispose(false,false);}return ok;});
 return root;
}
