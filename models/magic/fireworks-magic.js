// Original cosmetic-only particle choreography. No lights, score, currency,
// collision or combat effects. Every client uses the same event ID and clock.
export const FIREWORKS_MAGIC_LIFETIME_MS=5800,FIREWORKS_MAGIC_COOLDOWN_MS=60000;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
const colours=['#ffd36e','#6bdce9','#ed81ba','#b999f7','#9be4ae'];
const hash=s=>Array.from(String(s)).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
function random(seed){let n=seed||1;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function magicEnvelope(elapsed,reduced=false){const t=clamp(Number.isFinite(elapsed)?elapsed:0,0,FIREWORKS_MAGIC_LIFETIME_MS)/1000;
 const lift=ease(t/.55)*(1-ease((t-2.35)/.75));
 const launch=ease((t-.36)/1.35),tail=(1-ease((t-3.9)/1.8));
 const mickey=ease((t-2.25)/.8)*tail;
 return {t,lift,launch,tail,mickey,done:t>=FIREWORKS_MAGIC_LIFETIME_MS/1000,burst:reduced?.45:1};}
// Apply after the standard animator, not on top of stale cumulative offsets.
// The ordinary pose is recalculated each frame and restored automatically.
export function applyFireworksMagicPose(parts,elapsed,reduced=false){const lift=magicEnvelope(elapsed,reduced).lift;if(!parts?.armPivots?.length||lift<=.001)return false;
 for(let i=0;i<Math.min(2,parts.armPivots.length);i++){
  const arm=parts.armPivots[i],elbow=parts.elbowPivots?.[i],wrist=parts.wrists?.[i],side=i?1:-1;
  if(arm?.rotation){arm.rotation.x=mix(arm.rotation.x,-2.42,lift);arm.rotation.y=mix(arm.rotation.y,side*.13,lift);arm.rotation.z=mix(arm.rotation.z,side*.34,lift);}
  if(elbow?.rotation)elbow.rotation.x=mix(elbow.rotation.x,-.36,lift);
  if(wrist?.rotation){wrist.rotation.x=mix(wrist.rotation.x,.18,lift);wrist.rotation.y=mix(wrist.rotation.y,side*.11,lift);}
 }
 parts.syncPoseJoints?.();return true;
}
function createStar(B,scene,name){const p=[0,0,0],ind=[];for(let i=0;i<10;i++){const angle=-Math.PI/2+i*Math.PI/5,r=i%2?.40:1;p.push(Math.cos(angle)*r,Math.sin(angle)*r,0);ind.push(0,i+1,(i+1)%10+1);}const normals=[];B.VertexData.ComputeNormals(p,ind,normals);const m=new B.Mesh(name,scene),v=new B.VertexData();Object.assign(v,{positions:p,indices:ind,normals});v.applyToMesh(m,true);return m;}
export function buildFireworksMagicEffect(B,scene,{seed='preview',compact=false,reduced=false}={}){
 const root=new B.TransformNode('fireworks-magic-cosmetic-root',scene);root.metadata={fireworksMagic:true,compact,reduced};const mats=[];let disposed=false;
 const mat=(name,hex,alpha=1)=>{const m=new B.StandardMaterial('fireworks-magic-'+name,scene);const c=B.Color3.FromHexString(hex);m.diffuseColor=c;m.emissiveColor=c;m.specularColor.set(0,0,0);m.disableLighting=true;m.backFaceCulling=false;m.alpha=alpha;mats.push(m);return m;};
 const sparkleMats=colours.map((c,i)=>mat('spark-'+i,c)),gold=mat('mickey-gold','#ffdc7c'),halo=mat('mickey-halo','#ffc969',.27),outline=mat('mickey-star-outline','#fff3c7');
 const rng=random(hash(seed)),particleCount=reduced?10:compact?22:38,ringDetail=reduced?0:compact?12:22,stars=[];
 for(let i=0;i<particleCount;i++){const m=createStar(B,scene,'fireworks-magic-star-'+i);m.parent=root;m.material=sparkleMats[i%sparkleMats.length];m.isPickable=false;m.billboardMode=B.Mesh.BILLBOARDMODE_ALL;stars.push({m,phase:rng(),spin:rng()*TAU,angle:rng()*TAU,speed:.6+rng()*.7,rad:.3+rng()*.85,side:i%2?1:-1,size:.045+rng()*.09});}
 const crowns=[{x:0,y:4.13,r:.66},{x:-.57,y:4.72,r:.38},{x:.57,y:4.72,r:.38}],discs=[];
 for(const [i,c] of crowns.entries()){
  for(const [type,r,material,z] of [['halo',c.r*1.16,halo,-.022],['face',c.r,gold,0]]){const m=B.MeshBuilder.CreateDisc('fireworks-magic-mickey-'+type+'-'+i,{radius:r,tessellation:compact?20:36,sideOrientation:B.Mesh.DOUBLESIDE},scene);m.parent=root;m.position.set(c.x,c.y,z);m.material=material;m.isPickable=false;discs.push({m,c});}
 }
 const ring=[];for(let i=0;i<ringDetail;i++){const c=crowns[i%3],j=Math.floor(i/3),n=Math.ceil(ringDetail/3),theta=TAU*j/n+i%3*.28;const m=createStar(B,scene,'fireworks-magic-mickey-outline-star');m.parent=root;m.material=outline;m.isPickable=false;m.billboardMode=B.Mesh.BILLBOARDMODE_ALL;ring.push({m,c,theta});}
 // Avoid material/light allocations per frame. No mesh has any physical or
 // selection role, and the compact profile caps the number of spark meshes.
 function update(elapsed,position,camera){if(disposed)return;const f=magicEnvelope(elapsed,reduced);root.position.set(position.x,position.y??0,position.z);const cp=camera?.position;if(cp)root.rotation.y=Math.atan2(cp.x-position.x,cp.z-position.z);const t=f.t;
  for(const s of stars){const born=.42+s.phase*.92,age=(t-born)/1.72,q=clamp(age),fade=(age>=0?ease(age*7)*(1-ease((age-1.0)/.85)):0)*f.tail;
   const path=q*q*(3-2*q),arc=Math.sin(q*Math.PI),burst=Math.max(0,age-1),a=s.angle+q*s.speed*1.15;
   const x=s.side*.45*(1-path)+Math.cos(a)*s.rad*(arc*.90+burst*.78*f.burst),z=Math.sin(a)*s.rad*(arc*.56+burst*.63*f.burst),y=2.62+1.48*path+.68*arc+.28*Math.cos(a)*burst;
   s.m.position.set(x,y,z);s.m.rotation.z=s.spin+t*.56;s.m.scaling.setAll(s.size*(.7+.55*Math.sin(q*Math.PI)));s.m.visibility=clamp(fade);s.m.setEnabled(fade>.002);
  }
  const grow=.55+.45*ease((t-2.25)/.82);gold.alpha=.92*f.mickey;halo.alpha=.22*f.mickey;outline.alpha=.95*f.mickey;
  for(const d of discs){d.m.position.x=d.c.x*grow;d.m.position.y=4.13+(d.c.y-4.13)*grow;d.m.scaling.setAll(grow);d.m.setEnabled(f.mickey>.003);}
  for(const s of ring){const a=s.theta+(reduced?0:t*.045),r=s.c.r*grow;const x=(s.c.x+Math.cos(a)*s.c.r)*grow,y=4.13+(s.c.y-4.13+Math.sin(a)*s.c.r)*grow;s.m.position.set(x,y,.012);s.m.scaling.setAll(.036+.012*Math.cos(a));s.m.rotation.z=a;s.m.setEnabled(f.mickey>.008);}
  root.setEnabled(!f.done);
 }
 function dispose(){if(disposed)return;disposed=true;root.dispose(false,false);for(const m of mats)m.dispose(false,false);}
 root.setEnabled(false);return {root,update,dispose,counts:{particles:stars.length,discs:discs.length,outline:ring.length,materials:mats.length}};
}
// Nearby event director: immutable server timestamps anchor elapsed time;
// repeated polling never replays an event. A disappearing peer cannot leave
// effects behind; unsafe context immediately clears all visuals.
export function createFireworksMagicDirector({B,scene,localTarget,peerTarget,compact=()=>false,reduced=()=>false,now=()=>performance.now()}={}){
 const active=new Map(),seen=new Map();let closed=false;
 function accept(event,{serverNow,local=false}={}){if(closed||!event?.eventId||seen.has(event.eventId)||!local&&!event.playerId)return false;const start=Date.parse(event.startedAt),server=Date.parse(serverNow);if(!Number.isFinite(start)||!Number.isFinite(server))return false;const age=Math.max(0,server-start);if(age>=FIREWORKS_MAGIC_LIFETIME_MS)return false;seen.set(event.eventId,now());active.set(event.eventId,{...event,local,start:now()-age,visual:null,target:null});return true;}
 function remove(id,event){event.visual?.dispose();active.delete(id);}
 function update(safe=true,camera=scene?.activeCamera){if(closed)return;const t=now();for(const [id,when] of seen)if(t-when>90000)seen.delete(id);if(!safe){suspend();return;}
  const limit=compact()?3:6;let built=0;const ordered=[...active.entries()].sort((a,b)=>Number(b[1].local)-Number(a[1].local)||a[1].start-b[1].start);
  for(const [id,e] of ordered){const age=t-e.start;if(age>=FIREWORKS_MAGIC_LIFETIME_MS){remove(id,e);continue;}
   const target=e.local?localTarget?.():peerTarget?.(e.playerId);if(!target?.root||target.root.isDisposed?.()||target.root.isEnabled&&!target.root.isEnabled()){if(e.visual){e.visual.dispose();e.visual=null;}continue;}
   if(built>=limit){if(e.visual){e.visual.dispose();e.visual=null;}continue;}built++;
   if(!e.visual)e.visual=buildFireworksMagicEffect(B,scene,{seed:id,compact:compact(),reduced:reduced()});
   e.target=target;const p=target.root.getAbsolutePosition?.()||target.root.position;if(!p)continue;e.visual.update(age,p,camera);target.pose?.(age,reduced());
  }
 }
 function suspend(){for(const [id,e] of active)remove(id,e);}
 function dispose(){if(closed)return;suspend();seen.clear();closed=true;}
 return {accept,update,suspend,dispose,get activeCount(){return [...active.values()].filter(e=>e.visual).length;}};
}
