// Browser-side social presence only: no authoritative economy, collisions,
// chat, trading or user-identifying metadata on the public visual scene.
// Supabase docs: https://supabase.com/docs/guides/realtime/presence
// https://supabase.com/docs/guides/realtime/broadcast
// https://supabase.com/docs/guides/realtime/authorization
const TOPICS=Object.freeze({esplanade:"vk:world:esplanade",park:"vk:world:park"});
const MOTION_MS=250,PRESENCE_MS=20000,EXPIRE_MS=46000,RETRY_MS=3500,MAX_PEERS=64,MAX_RIGS=16;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angle=v=>Math.atan2(Math.sin(v),Math.cos(v));
const finite=n=>typeof n==="number"&&Number.isFinite(n);
const keyOK=k=>typeof k==="string"&&/^vk-[0-9a-f-]{20,48}$/.test(k);
const palettes={
 skin:["#ffdbbf","#f1c7a5","#d6a27e","#ba7959","#a96f4f","#865238","#70452f","#472b24"],
 hair:["#241b18","#503a32","#a8753e","#d8c18a","#8b929c"],
 outfit:["#385b78","#21395c","#63633d","#b02132","#207577","#943843","#c39740","#465f44","#654076","#375570"],
 trousers:["#303b4a","#486987","#ac956a","#527295","#543854","#9c8c74"]
};
const lookDefault={skin:"#f1c7a5",hair:"#503a32",outfit:"#385b78",trousers:"#303b4a",hat:"none",hairStyle:"classic"};
export function publicNickname(value){
 // Only a short display nickname; no handles with @, emails, control chars,
 // markup, URLs or IDs. Render using textContent in any surrounding UI.
 if(typeof value!=="string"||value.length>64)return "Park Guest";
 const text=value.normalize("NFKC").trim().replace(/\s+/g," ");
 if(text.length>18||!/^\p{L}[\p{L}\p{N} '-]*$/u.test(text)||!text)return "Park Guest";
 return text;
}
export function publicLook(avatar){
 const safe={...lookDefault};
 for(const k of Object.keys(palettes))if(typeof avatar?.[k]==="string"&&palettes[k].includes(avatar[k].toLowerCase()))safe[k]=avatar[k].toLowerCase();
 if(["round ears","rose ears","stitch ears","none","safari","backwards cap","navy cap","red cap","green cap"].includes(avatar?.hat))safe.hat=avatar.hat;
 if(["classic","long","bun","spiky","curly","crop","bob","ponytail","side part","twin buns","curly bob","long curls","high curls"].includes(avatar?.hairStyle))safe.hairStyle=avatar.hairStyle;
 return safe;
}
export function worldZone(position,gateOpened,visible=true){
 if(!visible||!position||!finite(position.x)||!finite(position.z)||Math.abs(position.x)>40.5||position.z>145.5||position.z< -96.5)return null;
 if(position.z>54)return "esplanade";
 return gateOpened?"park":null;
}
function readPosition(position,zone){
 if(!position||!finite(position.x)||!finite(position.y)||!finite(position.z))return null;
 if(Math.abs(position.x)>40.5||position.y<-.1||position.y>3.1||position.z< -96.5||position.z>145.5)return null;
 if(zone==="esplanade"&&position.z<=54||zone==="park"&&position.z>54)return null;
 return {x:position.x,y:clamp(position.y,0,3),z:position.z};
}
const readSeq=n=>Number.isSafeInteger(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER?n:null;
function makeKey(){
 if(globalThis.crypto?.randomUUID)return "vk-"+crypto.randomUUID();
 const bytes=new Uint8Array(16);
 if(globalThis.crypto?.getRandomValues)crypto.getRandomValues(bytes);else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);
 return "vk-"+Array.from(bytes,n=>n.toString(16).padStart(2,"0")).join("");
}
function stampPosition(p){return {x:Math.round(p.x*100)/100,y:Math.round(p.y*100)/100,z:Math.round(p.z*100)/100};}
function poseChanged(a,b){
 return !b||Math.hypot(a.position.x-b.position.x,a.position.y-b.position.y,a.position.z-b.position.z)>.035||Math.abs(angle(a.yaw-b.yaw))>.035;
}
// Small articulated, deliberately simplified player surrogate; no cloning
// the expensive wardrobe/avatar creator. A guest's appearance is reduced to
// allowlisted colors, hair silhouettes and hats. No texture or mesh URL is
// ever accepted from a remote client.
export function buildOnlineRig(scene,look,onPick){
 const B=BABYLON,root=new B.TransformNode("online-guest",scene),materials=[],nodes=[];
 function mat(name,color){const m=new B.StandardMaterial("online-"+name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor.set(.045,.045,.045);materials.push(m);return m;}
 const skin=mat("skin",look.skin),hair=mat("hair",look.hair),shirt=mat("top",look.outfit),pants=mat("pants",look.trousers),shoes=mat("shoes","#29313d"),eyes=mat("eye","#2b2124"),cap=mat("hat","#26354b");
 const body=new B.TransformNode("online-torso",scene);body.parent=root;
 function o(name,parent,x,y,z,w,h,d,m,segments=8){
  const mesh=B.MeshBuilder.CreateSphere("online-"+name,{diameter:1,segments},scene);mesh.parent=parent;mesh.position.set(x,y,z);mesh.scaling.set(w,h,d);mesh.material=m;mesh.isPickable=!!onPick;nodes.push(mesh);return mesh;
 }
 o("trunk",body,0,1.80,0,.79,1.08,.48,shirt,10);
 const head=o("face",body,0,2.67,.015,.71,.78,.69,skin,12);
 const hairCap=o("hair",body,0,2.92,-.037,.73,.43,.72,hair,10);
 const longHair=o("long-hair",body,0,2.59,-.22,.72,.88,.31,hair);
 const bun=o("bun",body,0,3.147,-.175,.43,.40,.41,hair);
 for(const side of [-1,1]){o("eye",body,side*.135,2.70,.335,.064,.079,.034,eyes,5);o("ear",body,side*.347,2.64,0,.12,.19,.12,skin,6);}
 o("nose",body,0,2.61,.356,.11,.115,.095,skin,6);
 const hatTop=o("cap",body,0,3.04,-.026,.76,.28,.73,cap);
 const brim=o("brim",body,0,2.98,.348,.63,.08,.37,cap,6);
 const mouseEars=[-1,1].map(s=>o("round-ear",body,s*.38,3.19,0,.38,.39,.14,eyes,8));
 const stitchBlue=mat("stitch-blue","#417fc3"),stitchPink=mat("stitch-pink","#e7a0c7"),stitchEars=[];
 for(const s of [-1,1]){for(const [n,z,w,h,d,m] of [["shell",0,.235,.72,.145,stitchBlue],["inner",.081,.146,.545,.036,stitchPink]]){const ear=o("stitch-"+n,body,s*.575,3.22,z,w,h,d,m,8);ear.rotation.z=-s*1.04;stitchEars.push(ear);}}
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const arm=new B.TransformNode("online-arm",scene);arm.parent=body;arm.position.set(s*.42,2.12,0);
  o("sleeve",arm,s*.045,-.36,0,.26,.73,.28,shirt);
  o("hand",arm,s*.066,-.77,.035,.20,.24,.19,skin,6);
  arms.push(arm);
  const leg=new B.TransformNode("online-leg",scene);leg.parent=root;leg.position.set(s*.205,1.31,0);
  o("leg",leg,0,-.52,0,.33,1.09,.36,pants);
  o("shoe",leg,0,-1.17,.12,.37,.26,.53,shoes);
  legs.push(leg);
 }
 const action=onPick?new B.ActionManager(scene):null;
 if(action){action.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,onPick));for(const m of nodes)m.actionManager=action;}
 function applyLook(a){
  const l=publicLook(a);
  for(const [m,k] of [[skin,"skin"],[hair,"hair"],[shirt,"outfit"],[pants,"trousers"]])m.diffuseColor=B.Color3.FromHexString(l[k]);
  longHair.setEnabled(["long","bob","curly bob","long curls","ponytail"].includes(l.hairStyle));bun.setEnabled(["bun","twin buns","ponytail"].includes(l.hairStyle));hairCap.scaling.y=l.hairStyle==="crop"?.31:.43;
  const ears=l.hat==="round ears"||l.hat==="rose ears",stitch=l.hat==="stitch ears",isCap=!ears&&!stitch&&l.hat!=="none";stitchEars.forEach(m=>m.setEnabled(stitch));mouseEars.forEach(m=>m.setEnabled(ears));hatTop.setEnabled(isCap);brim.setEnabled(isCap);
  cap.diffuseColor=B.Color3.FromHexString(l.hat==="red cap"?"#a03b45":l.hat==="green cap"?"#366048":l.hat==="safari"?"#988363":"#26354b");
  brim.position.z=l.hat==="backwards cap"?-.348:.348;
 }
 let phase=0;
 function step(dt,moving,waving){
  phase+=dt*(moving?5.8:1.7);const swing=moving?Math.sin(phase)*.42:0;
  legs[0].rotation.x=swing;legs[1].rotation.x=-swing;
  arms[0].rotation.x=-swing*.7;arms[1].rotation.x=swing*.7;
  arms[0].rotation.z=-.05;arms[1].rotation.z=.05;
  if(waving){arms[1].rotation.z=2.30+Math.sin(phase*2)*.18;arms[1].rotation.x=-.25;}
 }
 function dispose(){root.dispose(false,false);action?.dispose();for(const m of materials)m.dispose();}
 applyLook(look);return {root,applyLook,step,dispose};
}

export function createMultiplayer({client,user,world,onStatus=()=>{},onPeer=null,now=()=>performance.now(),rigFactory=buildOnlineRig}={}){
 let destroyed=false,desired=null,ctx=null,generation=0,transition=Promise.resolve(),latest=null,seq=0,revision=0,tabKey=makeKey(),lastStatus="";
 const peers=new Map(),authorized=!!(client?.channel&&client?.auth?.getSession&&user?.id);
 let stateName="offline",lastWave=-Infinity,pendingWave=false;
 function liveCount(){let n=0;for(const p of peers.values())if(!p.expired)n++;return n;}
 function emit(name=stateName){
  stateName=name;const status={state:name,zone:desired,peers:liveCount()};const signature=JSON.stringify(status);
  if(signature!==lastStatus){lastStatus=signature;try{onStatus(status);}catch(_){}}
 }
 function disposePeer(p){if(p.rig){try{p.rig.dispose();}catch(_){}p.rig=null;}}
 function clearPeers(){for(const p of peers.values())disposePeer(p);peers.clear();}
 function validContext(c){return !destroyed&&ctx===c&&desired===c.zone;}
 async function retire(c){
  if(!c)return;
  try{if(c.channel?.untrack)await c.channel.untrack();}catch(_){}
  try{if(c.channel){if(client.removeChannel)await client.removeChannel(c.channel);else await c.channel.unsubscribe?.();}}catch(_){}
 }
 function profileSignature(a){return JSON.stringify([a.nickname,a.look]);}
 function statusPayload(c){
  if(!latest||latest.zone!==c.zone)return null;
  const {position,yaw,nickname,look}=latest;
  const payload={v:1,key:tabKey,rev:++revision,seq:++seq,nickname,look,position:stampPosition(position),yaw:Math.round(yaw*1000)/1000};
  c.profile=profileSignature(latest);c.lastTrack=now();c.lastMotion=now();c.sent={position:payload.position,yaw:payload.yaw};
  return payload;
 }
 function track(c){
  if(!validContext(c)||!c.connected||c.tracking)return;
  const p=statusPayload(c);if(!p)return;c.tracking=true;
  Promise.resolve().then(()=>c.channel.track(p)).then(result=>{
   if(!validContext(c))return;
   c.tracking=false;
   if(result!=="ok"&&result!==undefined){c.connected=false;c.retryAt=now()+RETRY_MS;clearPeers();emit("reconnecting");}
  }).catch(()=>{if(validContext(c)){c.tracking=false;c.connected=false;c.retryAt=now()+RETRY_MS;clearPeers();emit("reconnecting");}});
 }
 function sync(c){
  if(!validContext(c)||!c.connected)return;
  const all=c.channel.presenceState?.()||{},seen=new Set(),t=now();
  for(const [key,items] of Object.entries(all)){
   if(key===tabKey||!keyOK(key)||!Array.isArray(items)||seen.size>=MAX_PEERS)continue;
   // Choose the newest validated presence metadata for this unique tab.
   let packet=null,lastRev=-1;
   for(const raw of items.slice(0,8)){
    const rev=readSeq(raw?.rev),s=readSeq(raw?.seq),p=readPosition(raw?.position,c.zone);
    if(raw?.v!==1||raw.key!==key||rev===null||s===null||!p||!finite(raw.yaw)||Math.abs(raw.yaw)>Math.PI+.01)continue;
    if(rev>lastRev){packet={rev,seq:s,position:p,yaw:angle(raw.yaw),nickname:publicNickname(raw.nickname),look:publicLook(raw.look)};lastRev=rev;}
   }
   if(!packet)continue;
   seen.add(key);
   let p=peers.get(key);
   if(!p){
    p={key,revision:packet.rev,seq:packet.seq,lastSeen:t,lastMotion:-Infinity,target:packet.position,targetYaw:packet.yaw,position:{...packet.position},yaw:packet.yaw,nickname:packet.nickname,look:packet.look,rig:null,expired:false,waveUntil:0};
    peers.set(key,p);
   }else if(packet.rev>p.revision){
    p.revision=packet.rev;p.lastSeen=t;p.expired=false;p.nickname=packet.nickname;
    if(JSON.stringify(p.look)!==JSON.stringify(packet.look)){p.look=packet.look;p.rig?.applyLook(p.look);}
    if(packet.seq>p.seq){p.seq=packet.seq;p.target=packet.position;p.targetYaw=packet.yaw;}
   }
  }
  for(const [key,p] of peers)if(!seen.has(key)){disposePeer(p);peers.delete(key);}
  emit("online");
 }
 function motion(c,event){
  if(!validContext(c)||!c.connected)return;
  const raw=event?.payload,s=readSeq(raw?.seq),position=readPosition(raw?.position,c.zone);
  if(raw?.v!==1||!keyOK(raw?.key)||raw.key===tabKey||s===null||!position||!finite(raw.yaw)||Math.abs(raw.yaw)>Math.PI+.01)return;
  // Only a currently present tab may move an already-known proxy. Broadcast
  // is cosmetic and untrusted; cannot award currency or affect collisions.
  const p=peers.get(raw.key),t=now();if(!p||s<=p.seq||t-p.lastMotion<60)return;
  p.seq=s;p.target=position;p.targetYaw=angle(raw.yaw);p.lastMotion=t;p.lastSeen=t;p.expired=false;
  if(raw.wave===true)p.waveUntil=t+1850;
 }
 function sendMotion(c,wave=false){
  if(!validContext(c)||!c.connected||!latest||latest.zone!==c.zone)return false;
  const t=now();if(t-c.lastMotion<MOTION_MS)return false;
  const p={v:1,key:tabKey,seq:++seq,position:stampPosition(latest.position),yaw:Math.round(latest.yaw*1000)/1000};
  if(wave)p.wave=true;
  c.lastMotion=t;c.sent={position:p.position,yaw:p.yaw};
  try{Promise.resolve(c.channel.send({type:"broadcast",event:"motion",payload:p})).catch(()=>{});}catch(_){}
  return true;
 }
 function changeZone(zone){
  if(zone===desired&&!ctx?.retrying)return;
  desired=zone;pendingWave=false;const token=++generation,old=ctx;ctx=null;clearPeers();emit(zone?"connecting":"offline");
  transition=transition.catch(()=>{}).then(async()=>{
   await retire(old);
   if(destroyed||generation!==token||desired!==zone||!zone||!authorized)return;
   try{
    const auth=await client.auth.getSession();
    if(destroyed||generation!==token||desired!==zone)return;
    if(auth?.error||!auth?.data?.session||auth.data.session.user?.id!==user.id){ctx={zone,channel:null,connected:false,retryAt:now()+RETRY_MS};emit("reconnecting");return;}
    // supabase-js obtains the current session token through its accessToken
    // callback. Do not hard-code an old access token after refresh.
    await client.realtime?.setAuth?.();
    if(destroyed||generation!==token||desired!==zone)return;
    const c={zone,connected:false,channel:null,lastMotion:-Infinity,lastTrack:-Infinity,tracking:false,retryAt:now()+10000,profile:"",sent:null};
    const channel=client.channel(TOPICS[zone],{config:{private:true,presence:{key:tabKey},broadcast:{self:false,ack:false}}});
    c.channel=channel;ctx=c;
    channel.on("presence",{event:"sync"},()=>sync(c)).on("broadcast",{event:"motion"},event=>motion(c,event)).subscribe(status=>{
     if(!validContext(c))return;
     if(status==="SUBSCRIBED"){
      c.connected=true;c.retrying=false;c.retryAt=Infinity;c.tracking=false;c.sent=null;clearPeers();sync(c);track(c);emit("online");
     }else if(["CHANNEL_ERROR","TIMED_OUT","CLOSED"].includes(status)){
      c.connected=false;c.tracking=false;c.retryAt=now()+RETRY_MS;clearPeers();emit("reconnecting");
     }
    });
   }catch(_){if(generation===token&&!destroyed){ctx={zone,channel:null,connected:false,retryAt:now()+RETRY_MS};emit("reconnecting");}}
  });
 }
 function animate(frame,t){
  const nearby=[];
  for(const p of peers.values()){
   if(t-p.lastSeen>EXPIRE_MS){p.expired=true;disposePeer(p);}
   if(!p.expired)nearby.push([p,Math.hypot(p.target.x-frame.position.x,p.target.z-frame.position.z)]);
  }
  nearby.sort((a,b)=>a[1]-b[1]);const visible=new Set(nearby.filter(x=>x[1]<56).slice(0,MAX_RIGS).map(x=>x[0]));
  for(const p of peers.values()){
   if(!visible.has(p)){disposePeer(p);continue;}
   if(!p.rig){
    if(p.rigRetryAt>t)continue;
    try{
     p.position={...p.target};p.yaw=p.targetYaw;
     p.rig=rigFactory(world.scene,p.look,onPeer?()=>{
      if(!destroyed&&!p.expired&&latest&&Math.hypot(latest.position.x-p.position.x,latest.position.z-p.position.z)<5.5)onPeer({nickname:p.nickname});
     }:null);
    }catch(_){p.rig=null;p.rigRetryAt=t+RETRY_MS;continue;}
   }
   const dt=clamp(finite(frame.dt)?frame.dt:1/60,0,.1),factor=1-Math.exp(-dt*10);
   const distance=Math.hypot(p.target.x-p.position.x,p.target.y-p.position.y,p.target.z-p.position.z);
   if(distance>8)p.position={...p.target};else for(const k of ["x","y","z"])p.position[k]+=(p.target[k]-p.position[k])*factor;
   p.yaw+=angle(p.targetYaw-p.yaw)*factor;
   p.rig.root.position.set(p.position.x,p.position.y,p.position.z);p.rig.root.rotation.y=p.yaw;
   p.rig.step(dt,distance>.08,t<p.waveUntil);
  }
 }
 function update(frame={}){
  if(destroyed||!authorized)return;
  const zone=worldZone(frame.position,frame.gateOpened,frame.visible!==false);
  // The caller must request an actual public zone, and local world bounds
  // must agree. Interior/photo locations never join a public channel.
  const next=zone&&frame.zone===zone?zone:null;
  const pos=next?readPosition(frame.position,next):null;
  if(!next||!pos||!finite(frame.yaw)){latest=null;if(desired!==null)changeZone(null);return;}
  latest={zone:next,position:pos,yaw:angle(frame.yaw),nickname:publicNickname(frame.avatar?.name),look:publicLook(frame.avatar)};
  if(next!==desired){changeZone(next);return;}
  const c=ctx,t=now();
  if(c&&!c.connected&&t>=c.retryAt){c.retrying=true;changeZone(next);return;}
  if(c?.connected){
   if(t-c.lastTrack>=PRESENCE_MS||(t-c.lastTrack>=5000&&c.profile!==profileSignature(latest)))track(c);
   if(pendingWave){if(sendMotion(c,true))pendingWave=false;}else if(poseChanged(latest,c.sent))sendMotion(c);
   animate(frame,t);emit("online");
  }
 }
 function wave(){if(!ctx?.connected||!latest||now()-lastWave<1800)return false;lastWave=now();pendingWave=!sendMotion(ctx,true);return true;}
 function destroy(){
  if(destroyed)return transition;destroyed=true;generation++;const old=ctx;ctx=null;desired=null;latest=null;clearPeers();emit("offline");
  transition=transition.catch(()=>{}).then(()=>retire(old));return transition;
 }
 emit("offline");
 return {update,destroy,wave,get status(){return {state:stateName,zone:desired,peers:liveCount()};}};
}
