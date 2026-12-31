// Original treasure presentation only. The caller must already hold a
// canonical successful server receipt. No random payout, scoring or economy.
export const TREASURE_REVEAL_KINDS=Object.freeze({
 normal:Object.freeze({duration:3.55,glow:.76,sparkles:6,coins:3,color:'#ffd383'}),
 rare:Object.freeze({duration:3.90,glow:.94,sparkles:11,coins:5,color:'#ffe4a0'}),
 ultra:Object.freeze({duration:4.30,glow:1.12,sparkles:18,coins:8,color:'#fff0c5'})
});
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
export function treasureRevealKind(kind){return Object.hasOwn(TREASURE_REVEAL_KINDS,kind)?kind:'normal';}
export function treasureRevealFrame(kind,time){
 const cfg=TREASURE_REVEAL_KINDS[treasureRevealKind(kind)],t=Math.max(0,Number(time)||0),p=smooth((t-.74)/1.57);
 const late=1-smooth((t-(cfg.duration-.68))/.68);
 return {kind:treasureRevealKind(kind),time:t,duration:cfg.duration,stage:t>=cfg.duration?'complete':t>=2.36?'item':t>=.74?'opening':'suspense',
  lid:p===0?0:-1.23*p,roll:t<.60?Math.sin(t*35)*.012*smooth(t/.15)*(1-smooth((t-.35)/.25)):0,
  glow:smooth((t-.29)/1.05)*cfg.glow*late,loot:p>.055,revealItem:t>=2.36,complete:t>=cfg.duration};
}
// One shared, room-owned effects rig instead of five particle systems.
// Materials/geometry are preallocated, disabled when idle, and explicitly
// disposed with the room. All motion is deterministic and purely cosmetic.
export function createTreasureRevealEffects(scene,{root,compact,coinMat,haloTexture,mat,add}){
 const B=BABYLON,M=B.MeshBuilder,V=B.Vector3,fx=new B.TransformNode('pirate-reveal-fx',scene);fx.parent=root;fx.setEnabled(false);
 const glowMat=mat('reveal-golden-halo','#ffffff',0);glowMat.disableLighting=true;glowMat.diffuseTexture=haloTexture;glowMat.emissiveTexture=haloTexture;glowMat.useAlphaFromDiffuseTexture=true;glowMat.emissiveColor.set(.8,.55,.20);glowMat.alphaMode=B.Engine.ALPHA_ADD;glowMat.backFaceCulling=false;glowMat.disableDepthWrite=true;glowMat.alpha=0;
 const poolMat=mat('reveal-floor-spill','#ffffff',0);poolMat.disableLighting=true;poolMat.diffuseTexture=haloTexture;poolMat.emissiveTexture=haloTexture;poolMat.useAlphaFromDiffuseTexture=true;poolMat.emissiveColor.set(.86,.48,.14);poolMat.alphaMode=B.Engine.ALPHA_ADD;poolMat.backFaceCulling=false;poolMat.disableDepthWrite=true;poolMat.alpha=0;
 const sparkMat=mat('reveal-starlight','#ffe7b2',0,1);sparkMat.disableLighting=true;sparkMat.backFaceCulling=false;sparkMat.emissiveColor=B.Color3.FromHexString('#ffe5a3');
 const halo=add(M.CreatePlane('pirate-reveal-plume',{width:2.4,height:2.8},scene),0,1.81,.1,glowMat,fx,false);halo.billboardMode=B.Mesh.BILLBOARDMODE_ALL;
 const spill=add(M.CreatePlane('pirate-reveal-floor-spill',{width:4.6,height:4.6},scene),0,-.485,1.20,poolMat,fx,false);spill.rotation.x=Math.PI/2;
 const sparks=Array.from({length:compact?12:18},(_,i)=>{
  // Four-point star silhouettes read as magic glints instead of confetti.
  const star=new B.Mesh('pirate-reveal-spark-'+i,scene),positions=[0,0,0],indices=[],normals=[0,0,1];
  for(let j=0;j<8;j++){const a=j*Math.PI/4,r=j%2?.24:1;positions.push(Math.sin(a)*r,Math.cos(a)*r,0);normals.push(0,0,1);indices.push(0,j+1,(j+1)%8+1);}
  const data=new B.VertexData();data.positions=positions;data.normals=normals;data.indices=indices;data.applyToMesh(star);
  const s=add(star,0,0,0,sparkMat,fx,false);s.billboardMode=B.Mesh.BILLBOARDMODE_ALL;s.isVisible=false;return s;
 });
 const coins=Array.from({length:compact?5:8},(_,i)=>{
  const c=add(M.CreateCylinder('pirate-reveal-coin-'+i,{height:.043,diameter:.20,tessellation:compact?9:12},scene),0,0,0,coinMat,fx,false);c.isVisible=false;return c;
 });
 const light=new B.PointLight('pirate-reveal-local-gold',new V(0,1.47,.42),scene);light.parent=fx;light.diffuse=B.Color3.FromHexString('#ffd58a');light.specular=light.diffuse.scale(.50);light.range=5;light.intensity=0;light.renderPriority=12;light.setEnabled(false);
 let active=false,kind='normal',sortBefore=false;
 function clear(){
  if(active)scene.sortLightsByPriority=sortBefore;active=false;light.intensity=0;light.setEnabled(false);light.includedOnlyMeshes=[];for(const p of [...sparks,...coins])p.isVisible=false;
  glowMat.alpha=poolMat.alpha=0;fx.setEnabled(false);fx.parent=root;
 }
 function begin(actor,k){clear();kind=treasureRevealKind(k);const cfg=TREASURE_REVEAL_KINDS[kind];active=true;fx.parent=actor.base;fx.position.setAll(0);fx.rotation.setAll(0);fx.scaling.setAll(1);fx.setEnabled(true);
  glowMat.emissiveColor=B.Color3.FromHexString(cfg.color).scale(.79);sparkMat.emissiveColor=B.Color3.FromHexString(cfg.color);
  light.diffuse=B.Color3.FromHexString(cfg.color);light.specular=light.diffuse.scale(.48);
  // The extra light is limited to the selected lid/body/treasure, not the
  // lagoon or other guests. Priority ensures its warm pool is visible.
  light.includedOnlyMeshes=actor.base.getChildMeshes().filter(m=>!m.name.startsWith('pirate-reveal-'));
  sortBefore=scene.sortLightsByPriority;scene.sortLightsByPriority=true;light.setEnabled(true);
 }
 function update(frame){
  if(!active)return;const t=frame.time,cfg=TREASURE_REVEAL_KINDS[kind],g=frame.glow;
  glowMat.alpha=clamp(g*.70,0,.84);poolMat.alpha=clamp(g*.40,0,.57);light.intensity=g*3.2;
  halo.scaling.set(1+g*.14,.72+g*.53,1);halo.position.y=1.40+g*.51;
  const limit=Math.min(sparks.length,cfg.sparkles),coinLimit=Math.min(coins.length,cfg.coins);
  for(let i=0;i<sparks.length;i++){
   const s=sparks[i],start=1.29+i*.062+(i%3)*.021,life=1.12+(i%4)*.13,f=(t-start)/life;
   s.isVisible=i<limit&&f>0&&f<1;if(!s.isVisible)continue;
   const a=i*2.399+f*(kind==='ultra'?2.0:.8),r=.11+f*(kind==='ultra'?1.26:.84),fade=Math.sin(Math.PI*f),size=(.045+(i%5)*.010)*(.55+fade*.82);
   s.position.set(Math.cos(a)*r,1.15+f*(kind==='ultra'?2.25:1.88),Math.sin(a)*r*.73+.16);s.scaling.set(size*(i%4===0?.7:1),size*(i%4===0?2.4:1.15),size);s.rotation.set(f*2+i,.6*i,f*1.8);
  }
  for(let i=0;i<coins.length;i++){
   const c=coins[i],f=(t-(1.66+i*.083))/1.30;c.isVisible=i<coinLimit&&f>0&&f<1;if(!c.isVisible)continue;
   const a=i*2.399+f*1.4,r=.20+f*.69,y=1.16+Math.sin(Math.PI*f)*(.88+(i%3)*.19)+f*.28;
   c.position.set(Math.cos(a)*r,y,Math.sin(a)*r*.62+.12);c.rotation.set(Math.PI*.43+f*7.3,i*1.4+f*5.1,f*2.5);c.scaling.setAll(.66+.34*Math.sin(Math.PI*f));
  }
 }
 function dispose(){clear();light.dispose();fx.dispose(false,false);}
 return {begin,update,clear,dispose,root:fx,light,halo,spill,sparks,coins,get active(){return active;}};
}
