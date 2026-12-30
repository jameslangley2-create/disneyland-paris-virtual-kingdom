import {boxBlocks} from '../../park-collision.js?v=2';
export const dock={x:-4.8,z:-114.9,halfW:1.8,halfD:.65};
export const nearDock=(x,z)=>Math.abs(x-dock.x)<2.65&&z>dock.z+.95&&z<dock.z+3.7;
export const dockBlocks=(x,z,pad=.34)=>boxBlocks(dock,x,z,pad);
export function buildJungleDock(scene,onEnter){
 const B=BABYLON,M=B.MeshBuilder,root=new B.TransformNode('jungle-cruise-dock',scene);root.position.set(dock.x,0,dock.z);
 const mat=(name,hex)=>{const m=new B.StandardMaterial('safari-'+name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor.set(.09,.09,.09);return m;};
 const timber=mat('timber','#67452c'),wood=mat('plank','#99784b'),green=mat('green','#314e3c'),gold=mat('brass','#d9ac64'),canvas=mat('canvas','#d0b78a'),iron=mat('iron','#453c2f');
 function box(name,x,y,z,w,h,d,m){const n=M.CreateBox('safari-'+name,{width:w,height:h,depth:d},scene);n.parent=root;n.position.set(x,y,z);n.material=m;n.isPickable=false;return n;}
 for(const x of [-1.5,1.5]){box('post',x,1.55,0,.26,3.1,.28,timber);box('cap',x,3.04,0,.37,.18,.37,gold);box('foot',x,.09,0,.47,.18,.47,iron);}
 box('backboard',0,2.33,0,3.4,1.12,.2,wood);box('frontboard',0,2.33,.13,3.18,.92,.11,green);
 box('beam',0,3.2,0,3.6,.22,.5,timber);
 for(const x of [-1.8,-1.2,-.6,0,.6,1.2,1.8]){const p=box('awning-strip',x,3.33,.18,.59,.10,1.18,(Math.round(x/.6)%2!==0)?green:canvas);p.rotation.x=.15;}
 const t=new B.DynamicTexture('safari-dock-sign',{width:1024,height:340},scene,true),c=t.getContext();
 c.fillStyle='#224536';c.fillRect(0,0,1024,340);c.strokeStyle='#d2ac66';c.lineWidth=15;c.strokeRect(20,20,984,300);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e7c482';c.font='italic bold 100px Georgia';c.fillText('Jungle Cruise',512,130);c.font='bold 46px Georgia';c.fillText('PHOTO SAFARI  •  BOARD HERE',512,247);t.update();
 const sm=new B.StandardMaterial('safari-sign-material',scene);sm.diffuseTexture=t;sm.emissiveTexture=t;sm.disableLighting=true;const sign=M.CreatePlane('safari-sign',{width:3.13,height:.90},scene);sign.parent=root;sign.position.set(0,2.33,.201);sign.rotation.y=Math.PI;sign.material=sm;sign.isPickable=true;sign.actionManager=new B.ActionManager(scene);sign.actionManager.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,onEnter));
 for(const x of [-1.26,1.26]){box('crate',x,.32,.12,.52,.64,.44,wood);for(const y of [.1,.55])box('crate-bracing',x,y,.36,.52,.11,.08,timber);}
 return root;
}
