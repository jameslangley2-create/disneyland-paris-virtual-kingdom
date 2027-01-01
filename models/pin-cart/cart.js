// Photo-inspired, original Main Street merchandise cart. The optional geometry
// never blocks scene creation. Coordinates and collision footprint are shared.
import {loadExplorer} from '../../avatar.js?v=premium-avatar-0053';
export const cart={x:27,z:91,scale:.84,halfX:1.94,halfZ:3.28};
const geometry=loadExplorer(new URL('./pin-cart.glb',import.meta.url),15000).catch(err=>{console.warn('Pin cart geometry unavailable; using compact fallback',err);return null});
const palette={cream:['#f4dfb4',.12],red:['#9e3829',.36],gold:['#b8914a',.62],wood:['#79513b',.18],canvas:['#086a56',.07],canvasDark:['#07574b',.04],navy:['#263546',.04],rubber:['#292724',.03],iron:['#3b3e3b',.32],lanyard:['#9f3a30',.04]};
export function buildPinCart(scene,shadows,openShop){
  const B=BABYLON,M=B.MeshBuilder,root=new B.TransformNode('esplanade-pin-trading-stall',scene);
  root.position.set(cart.x,0,cart.z);root.rotation.y=Math.PI/2;root.scaling.setAll(cart.scale);
  const mats={};for(const [key,[hex,gloss]] of Object.entries(palette)){
    const m=new B.StandardMaterial('cart-'+key,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(gloss,gloss,gloss);m.specularPower=gloss>.3?55:20;m.backFaceCulling=false;mats[key]=m;
  }
  const action=new B.ActionManager(scene);action.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,openShop));
  function attach(m,key,cast=true){m.parent=root;m.material=mats[key];m.isPickable=true;m.actionManager=action;m.receiveShadows=true;if(cast)shadows.addShadowCaster(m);return m;}
  function box(name,c,s,key){let m=M.CreateBox(name,{width:s[0],height:s[1],depth:s[2]},scene);m.position.set(...c);return attach(m,key);}
  const fallback=[];const add=(...args)=>fallback.push(box(...args));
  add('cart-base',[0,1.33,0],[5.72,1.25,2.55],'cream');add('cart-counter',[0,2.09,0],[6.16,.15,2.96],'wood');add('cart-trim',[0,.76,0],[5.94,.19,2.73],'red');
  for(let x of [-2.67,2.67])for(let z of [-1.15,1.15])add('cart-column',[x,3.39,z],[.16,2.47,.16],'cream');
  add('cart-awning',[0,5.04,0],[6.7,.6,3.64],'canvas');add('cart-display',[0,3.38,.88],[4.83,2.23,.20],'cream');
  for(let z of [-1.48,1.48]){const wheel=M.CreateCylinder('cart-wheel',{diameter:2,height:.22,tessellation:32},scene);wheel.rotation.x=Math.PI/2;wheel.position.set(-1.91,1.04,z);fallback.push(attach(wheel,'red'));}
  // Artwork is original, not copied Disney pin imagery. Dense backed cards,
  // foil silhouettes, small hooks and price bands read as merchandise at close range.
  function paint(name,w,h,draw){const tex=new B.DynamicTexture(name,{width:w,height:h},scene,false);const c=tex.getContext();draw(c,w,h);tex.update();const m=new B.StandardMaterial(name+'-material',scene);m.diffuseTexture=tex;m.emissiveColor=new B.Color3(.12,.12,.12);m.specularColor=new B.Color3(.05,.05,.05);m.backFaceCulling=false;return {tex,m};}
  function art(name,x,y,z,w,h,texture,angle=0){const p=M.CreatePlane(name,{width:w,height:h},scene);p.parent=root;p.position.set(x,y,z);p.rotation.y=angle;p.material=texture.m;p.isPickable=true;p.actionManager=action;return p;}
  const hues=['#c5a245','#4b84a2','#b74538','#467c65','#ae6488','#ede1c2','#606d9e','#e19e55'];
  const shape=(c,k,x,y,r)=>{c.beginPath();if(k%4===0){for(let j=0;j<10;j++){let a=j*Math.PI/5-Math.PI/2,R=j%2?r*.43:r;c.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}c.closePath();}else if(k%4===1)c.arc(x,y,r,0,Math.PI*2);else if(k%4===2){c.moveTo(x-r,y-r*.7);c.lineTo(x+r,y-r*.7);c.lineTo(x+r*.8,y+r*.3);c.lineTo(x,y+r);c.lineTo(x-r*.8,y+r*.3);c.closePath();}else{c.moveTo(x-r,y+r*.6);c.lineTo(x-r,y-r*.2);c.lineTo(x-r*.58,y-r*.2);c.lineTo(x-r*.3,y-r);c.lineTo(x,y-r*.28);c.lineTo(x+r*.3,y-r);c.lineTo(x+r*.58,y-r*.2);c.lineTo(x+r,y-r*.2);c.lineTo(x+r,y+r*.6);c.closePath();}c.fill();c.stroke();};
  for(let panel=0;panel<3;panel++){
    const t=paint('cart-card-display-'+panel,320,448,(c,w,h)=>{c.fillStyle='#182c39';c.fillRect(0,0,w,h);c.fillStyle='#ede3c9';c.font='bold 21px Georgia';c.textAlign='center';c.fillText(['PARK ICONS','NEW RELEASES','COLLECTORS'][panel],w/2,25);
      for(let row=0;row<4;row++)for(let col=0;col<4;col++){let index=row*4+col+panel*16,x=col*76+10,y=row*97+40;let card=['#ede8db','#849da1','#e5d9c2','#9c3e43'][index%4];c.shadowColor='#0007';c.shadowBlur=3;c.fillStyle=card;c.fillRect(x,y,62,83);c.shadowBlur=0;c.fillStyle='#273745';c.fillRect(x+23,y+4,16,3);c.strokeStyle='#e8c174';c.lineWidth=3;c.fillStyle=hues[index%8];shape(c,index,x+31,y+40,18);c.fillStyle='#fff8dc';c.globalAlpha=.8;c.beginPath();c.ellipse(x+26,y+34,5,3,-.5,0,Math.PI*2);c.fill();c.globalAlpha=1;c.fillStyle='#253644';c.fillRect(x+7,y+65,48,9);c.fillStyle='#f5e6bc';c.font='bold 7px Arial';c.fillText('VK • PIN',x+31,y+72);}});
    art('pin-stall-display-cards-'+panel,[-1.65,0,1.65][panel],3.42,.596,1.36,1.93,t);
  }
  const emblem=paint('cart-pin-shop-sign',256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#a73e31';c.beginPath();c.arc(128,128,124,0,Math.PI*2);c.fill();c.strokeStyle='#f9df9a';c.lineWidth=8;c.stroke();c.strokeStyle='#e2b959';c.lineWidth=2;c.beginPath();c.arc(128,128,110,0,Math.PI*2);c.stroke();c.fillStyle='#fff1cd';c.font='bold 35px Georgia';c.textAlign='center';c.fillText('PIN',128,88);c.fillText('SHOP',128,185);c.fillStyle='#153e53';c.strokeStyle='#f9d78d';c.lineWidth=4;shape(c,0,128,128,33);});emblem.tex.hasAlpha=true;emblem.m.opacityTexture=emblem.tex;
  art('pin-stall-header-face',0,4.91,-1.98,.92,.92,emblem);art('pin-stall-rear-emblem',0,4.91,1.98,.92,.92,emblem,Math.PI);
  const small=paint('cart-counter-lettering',512,100,(c,w,h)=>{c.fillStyle='#f3dfb4';c.fillRect(0,0,w,h);c.strokeStyle='#9d372b';c.lineWidth=8;c.strokeRect(4,4,w-8,h-8);c.fillStyle='#762c25';c.font='bold 39px Georgia';c.textAlign='center';c.fillText('PINS · COLLECTIONS',256,63);});
  art('pin-stall-counter-sign',0,1.33,-1.43,1.31,.29,small);
  geometry.then(parts=>{if(!parts||scene.isDisposed)return;const made=[];try{for(const name of Object.keys(mats)){
      const p=parts[name];if(!p?.positions.length||!p?.indices.length)throw new Error('Incomplete cart '+name);const v=new B.VertexData();v.positions=p.positions;v.indices=Array.from(p.indices);for(let i=0;i<v.indices.length;i+=3)[v.indices[i],v.indices[i+1]]=[v.indices[i+1],v.indices[i]];v.normals=[];B.VertexData.ComputeNormals(v.positions,v.indices,v.normals);const m=new B.Mesh('pin-cart-'+name,scene);made.push(m);v.applyToMesh(m);attach(m,name,name!=='canvasDark');}
      for(const m of fallback){shadows.removeShadowCaster(m);m.actionManager=null;m.dispose();}root.metadata={authored:true};
    }catch(err){console.warn('Using simplified pin cart',err);for(const m of made){shadows.removeShadowCaster(m);m.actionManager=null;m.dispose();}}});
  return root;
}
