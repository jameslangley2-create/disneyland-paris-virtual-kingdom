// Optional owner-local visual adapter, not part of the released practice
// package. Input must be a manually reviewed vehicle-only GLB export.
// Never uses a source game's embedded driver, animation or physics.
import {parseEmbeddedGLB} from './imported-surface.mjs';
const finite=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
const vec=(v,min,max)=>Array.isArray(v)&&v.length===3&&v.every(x=>finite(x,min,max));
const key=n=>typeof n==='string'&&n.length>0&&n.length<=120&&!/[\x00-\x1f<>]/.test(n);
const sha256=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
export async function validateVehicleCalibration(manifest,bytes){
 // Socket coordinates are cart-local Babylon metres, +Z forward. Export must
 // contain only approved static body/wheels/steering pieces, no old driver.
 if(manifest?.schema!=='vk-owner-vehicle-v1'||!key(manifest.name)||manifest.geometrySha256!==await sha256(bytes))throw Error('Vehicle identity/fingerprint mismatch');
 const {doc}=parseEmbeddedGLB(bytes);
 if(doc.skins?.length||doc.animations?.length||doc.nodes?.some(n=>n.skin!==undefined)||doc.meshes?.some(m=>m.primitives?.some(p=>p.targets?.length)))throw Error('Export separated static vehicle, not original driver/animation rig');
 if(!vec(manifest.seat,-3,3)||!finite(manifest.seat[1],.2,1.6)||!finite(manifest.avatarScale,.38,1.0)||!finite(manifest.groundClearance,.02,.4))throw Error('Review seated avatar and ground contact');
 if(!Array.isArray(manifest.bodyNodes)||!manifest.bodyNodes.length||manifest.bodyNodes.length>32||!Array.isArray(manifest.wheels)||manifest.wheels.length!==4)throw Error('Select body and four separated wheel pivots');
 for(const w of manifest.wheels)if(!key(w.node)||!vec(w.axis,-1,1)||Math.abs(Math.hypot(...w.axis)-1)>.001||!finite(w.radius,.12,.8)||![-1,1].includes(w.direction))throw Error('Review wheel axle and radius');
 const names=[...manifest.bodyNodes,...manifest.wheels.map(w=>w.node),...(manifest.steering?[manifest.steering.node]:[])];
 if(names.some(n=>!key(n))||new Set(names).size!==names.length)throw Error('Vehicle node names must be unique');
 if(manifest.steering&&(!vec(manifest.steering.axis,-1,1)||Math.abs(Math.hypot(...manifest.steering.axis)-1)>.001||!finite(manifest.steering.maxAngle,0,1)))throw Error('Review steering axis');
 const meshNodes=(doc.nodes||[]).filter(n=>n.mesh!==undefined);
 if(meshNodes.length!==names.length||meshNodes.some(n=>!names.includes(n.name))||names.some(n=>meshNodes.filter(m=>m.name===n).length!==1))throw Error('Unreviewed mesh/driver in export or missing calibrated part');
 return Object.freeze({...manifest,bodyNodes:Object.freeze([...manifest.bodyNodes]),wheels:Object.freeze(manifest.wheels.map(w=>Object.freeze({...w,axis:Object.freeze([...w.axis])}))),seat:Object.freeze([...manifest.seat])});
}
// The original VK cart keeps its physics and driver; this wrapper swaps only
// approved visual mesh parts already loaded in Babylon. Not an automatic
// classifier. Require inspection of body/wheel/driver separation on real disc.
export function adoptVehicleVisual(B,cart,visualRoot,reviewed){
 if(!cart?.root||!cart.avatar||typeof cart.update!=='function'||!visualRoot||!reviewed?.wheels)throw Error('Existing race cart and reviewed visual required');
 const all=visualRoot.getChildMeshes(false),find=n=>{const q=all.filter(m=>m.name===n);if(q.length!==1)throw Error('Missing or ambiguous actual visual mesh '+n);return q[0];};
 const body=reviewed.bodyNodes.map(find),wheels=reviewed.wheels.map(w=>({...w,mesh:find(w.node)})),steering=reviewed.steering?{...reviewed.steering,mesh:find(reviewed.steering.node)}:null;
 if(all.filter(m=>m.getTotalVertices()>0).some(m=>![...body,...wheels.map(w=>w.mesh),...(steering?[steering.mesh]:[])].includes(m)))throw Error('Visual export contains unexpected driver or other mesh');
 const old=cart.root.getChildMeshes().filter(m=>{for(let n=m;n;n=n.parent)if(n===cart.avatar)return false;return true;});
 const before=old.map(m=>[m,m.isEnabled(false)]),vis=all.map(m=>[m,m.visibility]),pos=cart.avatar.position.clone(),scale=cart.avatar.scaling.clone();
 visualRoot.parent=cart.root;for(const [m] of before)m.setEnabled(false);for(const m of all)m.isPickable=false;
 // Existing seated rig has known local seated height .91/.72. Shift root
 // to put that pose at the reviewed seat, not rebind original game drivers.
 const sk=reviewed.avatarScale;cart.avatar.scaling.setAll(sk);cart.avatar.position.set(reviewed.seat[0],reviewed.seat[1]-(.91/.72)*sk,reviewed.seat[2]);
 const bind=m=>m.rotationQuaternion?.clone()||B.Quaternion.FromEulerVector(m.rotation);for(const w of wheels){w.bind=bind(w.mesh);w.angle=0;}if(steering)steering.bind=bind(steering.mesh);
 let detached=false;return {update(t,speed,steer,dt){if(detached)throw Error('Vehicle visual detached');cart.update(t,speed,steer,dt);
  // The visual ride height changes no authoritative lane/collision/state.
  visualRoot.position.y=reviewed.groundClearance-.11;
  for(const w of wheels){w.angle=(w.angle+speed*dt/w.radius*w.direction)%(Math.PI*2);w.mesh.rotationQuaternion=w.bind.multiply(B.Quaternion.RotationAxis(B.Vector3.FromArray(w.axis),w.angle));}
  if(steering)steering.mesh.rotationQuaternion=steering.bind.multiply(B.Quaternion.RotationAxis(B.Vector3.FromArray(steering.axis),steer*steering.maxAngle));
 },setCameraFade(a){cart.setCameraFade?.(a);for(const [m,base] of vis)m.visibility=base*Math.max(.09,Math.min(1,a));},get cameraFade(){return cart.cameraFade??1;},detach(){if(detached)return;detached=true;visualRoot.parent=null;for(const [m,on] of before)m.setEnabled(on);cart.avatar.position.copyFrom(pos);cart.avatar.scaling.copyFrom(scale);},root:cart.root,avatar:cart.avatar};
}
