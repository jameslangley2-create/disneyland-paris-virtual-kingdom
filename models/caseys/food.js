export const CASEYS_HOT_DOG=Object.freeze({id:'caseys-classic-hot-dog',name:'Classic Hot Dog',price:100});
export const caseysFoodStatuses=Object.freeze(['purchased','already_purchased','insufficient','invalid']);
export function purchaseGuestHotDog(state){
 if(!Number.isSafeInteger(state?.coins)||state.coins<CASEYS_HOT_DOG.price)return {status:'insufficient'};
 state.coins-=CASEYS_HOT_DOG.price;return {status:'purchased'};
}
// Plain English menu, separate from the existing collectible pin shop.
export function renderCaseysMenu({coins,pending=false,message=''}){
 return `<section aria-label="Casey’s Corner food menu" style="color:#ffefcf"><p class="pin-collection-intro">BALLPARK CLASSICS · Served fresh at the counter</p><div style="display:flex;align-items:center;gap:16px;padding:14px;border-radius:12px;border:1px solid #c8a66b;background:#17293a"><svg viewBox="0 0 150 100" width="128" role="img" aria-label="Hot dog in a toasted bun"><ellipse cx="75" cy="82" rx="59" ry="8" fill="#0b1520"/><g transform="rotate(-12 75 55)"><rect x="16" y="39" width="118" height="42" rx="21" fill="#d79747" stroke="#edc68e" stroke-width="3"/><rect x="21" y="32" width="109" height="26" rx="13" fill="#b65036" stroke="#75341d" stroke-width="2"/><path d="M31 42l12 7 11-9 11 9 11-9 11 9 11-9 12 9 12-8" stroke="#ffd54e" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 58Q27 75 44 77H105Q125 77 130 58" stroke="#f4c479" stroke-width="4" fill="none"/></g></svg><div><strong style="font-size:1.15rem">Classic Hot Dog</strong><p>Ballpark favourite in a soft toasted bun, with mustard.</p><strong>${CASEYS_HOT_DOG.price} Park Coins</strong></div></div><p class="pin-collection-intro">Your balance: ${Number.isSafeInteger(coins)?coins:0} Park Coins. Served immediately; no item is added to your backpack.</p><button class="pin-action" id="caseys-buy-hot-dog" ${pending?'disabled':''}>${pending?'Ordering…':'Buy & eat · 100 coins'}</button><p id="caseys-food-message" role="status" aria-live="polite">${message}</p></section>`;
}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function eatPose(t){
 const lift=ease(t/.65)*ease((3.35-t)/.65),bite=lift*(.5+.5*Math.sin((t-.7)*Math.PI*2.5));
 return {lift,bite,remaining:t<1.25?1:t<2.15?.68:t<2.85?.35:0};
}
export function createCaseysEating(scene,parts,{B=globalThis.BABYLON,reducedMotion=false}={}){
 const hand=parts.wrists?.[1],arm=parts.armPivots?.[1],elbow=parts.elbowPivots?.[1];
 if(!hand||!arm||!elbow||!B)return null;
 const root=new B.TransformNode('caseys-held-hotdog',scene);root.parent=hand;root.position.set(-.04,-.14,.04);root.rotation.z=Math.PI/2;
 const mats=[];function mat(name,hex){let m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(.15,.12,.06);mats.push(m);return m;}
 const bun=mat('caseys-bun','#d8974e'),sausage=mat('caseys-sausage','#a4472e'),mustard=mat('caseys-mustard','#f3bd31');
 function ell(name,x,y,z,scale,m){let b=B.MeshBuilder.CreateSphere(name,{diameter:1,segments:12},scene);b.parent=root;b.position.set(x,y,z);b.scaling.set(...scale);b.material=m;b.isPickable=false;return b;}
 ell('caseys-bun',0,0,0,[.38,.15,.16],bun);ell('caseys-frank',0,.065,0,[.34,.085,.09],sausage);
 for(let i=0;i<7;i++)ell('caseys-mustard-dot',-.126+i*.042,.104,i%2?.018:-.018,[.062,.017,.025],mustard);
 let t=0,done=false;
 function dispose(){if(done)return;done=true;root.dispose(false,false);mats.forEach(m=>m.dispose());}
 return {get active(){return !done},update(dt){if(done)return false;t+=Math.min(Math.max(dt,0),.15);if(t>=3.35){dispose();return false;}
 const {lift,bite,remaining}=eatPose(t),l=reducedMotion?ease(t/.35)*ease((3.35-t)/.35):lift;
 arm.rotation.x=arm.rotation.x*(1-l)-1.35*l;arm.rotation.y=-1.0*l;arm.rotation.z=0;
 elbow.rotation.x=elbow.rotation.x*(1-l)-1.50*l;hand.rotation.z=-.18*l;
 parts.head&&(parts.head.rotation.x+=reducedMotion?0:.07*bite);
 parts.syncPoseJoints?.();root.scaling.set(remaining,remaining,remaining);root.setEnabled(remaining>0);return true;},dispose};
}
