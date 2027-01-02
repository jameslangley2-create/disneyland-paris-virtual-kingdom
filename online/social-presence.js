// Secure account-only polling transport. The legacy Realtime rollout stays
// disabled; the database RPC binds every write to auth.uid() and returns only
// canonical public profiles within the caller's active zone.
import {normalizePublicCharacter} from "./public-profile.js?v=peer-resident1";
import {normalizeTrade,tradeArguments} from './trade-protocol.js?v=1';
import {publicNickname} from './multiplayer.js?v=character-master1';
import {normalizePeerAppearance,createPeerAvatar} from "./peer-avatar.js?v=peer-resident1";
import {terraceSeatAt} from "../models/caseys/terrace-layout.js?v=caseystatue1";
import {knownRoom,inSocialRoom,maxSocialY,socialGroundY,socialAvatarScale,peerBlocksStep,freeArrival} from "./social-rooms.js?v=station-immersion1";
import {railroadSocialHeight,railroadWorldHeight} from '../models/railroad/station-layout.js?v=station-immersion1';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const idOK=v=>typeof v==='string'&&UUID.test(v);
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const angle=n=>Math.atan2(Math.sin(n),Math.cos(n));
const outdoorPark=(x,z)=>(x>=-40&&x<=40&&z>=-119.5&&z<=54)||(x>=-78&&x<=-31&&z>=-150&&z<=-93)||(x>=-31&&x<=40&&z>=-132&&z< -119.5);
// Two updates per 1.4s of walking, above the DB's 600ms write threshold.
const TICK=700,IDLE=2600,INDOOR=4200,RETRY=3000,TTL=18000;
export function socialZone(position,gateOpened,visible=true,room=null){
 if(!visible||!position||![position.x,position.y,position.z].every(finite))return null;
 if(room!=null)return knownRoom(room)&&(room==='hotel-lobby'||gateOpened)&&inSocialRoom(position,room)?room:null;
 const {x,y,z}=position,wireY=railroadSocialHeight(x,z,y);if(y<-.1||wireY>3.1)return null;
 if(x>40&&x<=124&&z>=113&&z<=129)return 'village';
 if(x>=-40&&x<=40&&z>54&&z<=145)return 'esplanade';
 return gateOpened&&outdoorPark(x,z)?'park':null;
}
function packetPosition(position,zone){
 if(knownRoom(zone))return inSocialRoom(position,zone)?position:null;
 if(!position||![position.x,position.y,position.z].every(finite)||position.y<0||position.y>3.1)return null;
 if(zone==='village')return position.x>40&&position.x<=124&&position.z>=113&&position.z<=129?position:null;
 if(zone==='esplanade')return position.x>=-40&&position.x<=40&&position.z>54&&position.z<=145?position:null;
 return zone==='park'&&outdoorPark(position.x,position.z)?{...position,y:railroadWorldHeight(position.x,position.z,position.y)}:null;
}
const shortPosition=(p,z)=>({x:Math.round(p.x*100)/100,y:Math.round(clamp(z==="park"?railroadSocialHeight(p.x,p.z,p.y):p.y,0,maxSocialY(z))*100)/100,z:Math.round(p.z*100)/100});
function profile(p){return idOK(p?.id)?{id:p.id.toLowerCase(),nickname:publicNickname(p.nickname)}:null;}
export function normalizeSocialData(input,zone){
 const self=profile(input?.self);if(!self)return null;
 const peers=[],seen=new Set();
 for(const raw of Array.isArray(input.peers)?input.peers.slice(0,24):[]){
  const p=profile(raw),position=packetPosition(raw?.position,zone);
  if(!zone||!p||p.id===self.id||seen.has(p.id)||!position||!finite(raw?.yaw))continue;
  seen.add(p.id);peers.push({...p,look:normalizePeerAppearance(raw.look),position:{x:position.x,y:position.y,z:position.z},yaw:angle(raw.yaw),wave:raw.wave===true});
 }
 const messages=[],messageIds=new Set();
 for(const m of Array.isArray(input.messages)?input.messages.slice(-30):[]){
  if(!zone||!idOK(m?.id)||!idOK(m?.senderId)||typeof m.text!=='string'||m.text.length>64||typeof m.createdAt!=='string'||!Number.isFinite(Date.parse(m.createdAt)))continue;
  if(messageIds.has(m.id))continue;
  messageIds.add(m.id);
  messages.push({id:m.id,senderId:m.senderId.toLowerCase(),nickname:publicNickname(m.nickname),text:m.text,createdAt:m.createdAt});
 }
 const friends=[];
 for(const f of Array.isArray(input.friends)?input.friends.slice(0,128):[]){const p=profile(f);if(!p||p.id===self.id||!['accepted','incoming','outgoing','blocked'].includes(f.status))continue;friends.push({...p,status:f.status,online:f.status==='accepted'&&f.online===true});}
 // Directory identities are public player codes only. Deliberately never
 // use this list to create remote avatars or determine message visibility.
 const directory=[],directorySeen=new Set(),blocked=new Set(friends.filter(f=>f.status==='blocked').map(f=>f.id));
 for(const raw of Array.isArray(input.directory)?input.directory:[]){const p=profile(raw);if(!p||p.id===self.id||blocked.has(p.id)||directorySeen.has(p.id))continue;directorySeen.add(p.id);directory.push(p);}
 const trading=!!zone&&input.trading===true;
 const trade=trading?normalizeTrade(input.trade,self,profile,idOK):null;
 return {self,peers,messages,friends,directory,trading,trade:trade&&!blocked.has(trade.peer.id)?trade:null,
  profileVersion:Number.isSafeInteger(input.profileVersion)&&input.profileVersion>=0?input.profileVersion:null};
}
export function createSocialPresence({client,user,world,roomSync=false,timeoutMs=6500,onStatus=()=>{},onSpeech=null,onPeer=()=>{},onData=()=>{},now=()=>performance.now(),autoHeartbeat=typeof window!=="undefined",rigFactory=createPeerAvatar,peerFavorites=false,compact=!!globalThis.window?.matchMedia?.('(pointer: coarse)')?.matches}={}){
 const authorized=!!(client?.rpc&&user?.id);
 const stream=globalThis.crypto?.randomUUID?.();
 let enhanced=!!(roomSync&&stream),sequence=0,flight=null,arrival=null,tradeBusy=false,connected=false;
 let favoriteFlight=null,nextFavoriteAt=-Infinity,heartbeatTimer=null,lastFrameAt=-Infinity;
 const peers=new Map();let latest=null,desired=null,activeScene=null,generation=0,destroyed=false,nextAt=-Infinity,lastStatus='',lastData=null,lastSent=null,pendingWave=false,lastWave=-Infinity,lastSuccess=-Infinity,initialized=false;
 function emit(state){connected=state==='online';const status={state,zone:desired,peers:peers.size};const s=JSON.stringify(status);if(s!==lastStatus){lastStatus=s;try{onStatus(status);}catch(_){}}}
 function deliver(data){lastData=data;try{onData(data);}catch(_){}}
 function disposePeer(p){try{p.rig?.dispose();}catch(_){}p.rig=null;p.lookPending=false;}
 function clearPeers(){favoriteFlight?.abort();favoriteFlight=null;nextFavoriteAt=-Infinity;for(const p of peers.values())disposePeer(p);peers.clear();}
 function clearVisible(){clearPeers();if(lastData)deliver({...lastData,transient:true,trade:null,trading:false,peers:[],messages:[],directory:[],friends:lastData.friends.map(f=>({...f,online:false}))});}
 function receive(data,t){
  const seen=new Set();
  for(const raw of data.peers){seen.add(raw.id);let p=peers.get(raw.id);if(!p){p={id:raw.id,nickname:raw.nickname,look:raw.look,position:{...raw.position},target:raw.position,yaw:raw.yaw,targetYaw:raw.yaw,rig:null,lastSeen:t,waveUntil:raw.wave?t+1650:0};peers.set(p.id,p);}else{
   p.nickname=raw.nickname;p.target={...raw.position};p.targetYaw=raw.yaw;p.lastSeen=t;
   if(JSON.stringify(p.look)!==JSON.stringify(raw.look)){
    p.look=raw.look;
    // A world peer keeps only its current wardrobe. Queue appearance
    // replacement alongside the existing one-avatar-per-frame build budget,
    // instead of rebuilding an entire crowd during a heartbeat callback.
    p.lookPending=!!p.rig;
   }
   if(raw.wave)p.waveUntil=t+1650;
  }}
  for(const [id,p] of peers)if(!seen.has(id)){disposePeer(p);peers.delete(id);}
  deliver(data);
 }
 // Do not let an unresponsive transport strand subsequent room updates.
 async function rpc(name,args={},controller=new AbortController()){
  let timer;
  const deadline=new Promise((_,reject)=>{
   controller.signal.addEventListener('abort',()=>reject(Error('Request ended')),{once:true});
   timer=setTimeout(()=>controller.abort(),timeoutMs);
  });
  try{
   const query=client.rpc(name,args);
   return await Promise.race([typeof query?.abortSignal==='function'?query.abortSignal(controller.signal):query,deadline]);
  }finally{clearTimeout(timer);}
 }
 // A browser network event is a hint. Keep the timed retry as a fallback
 // for devices that never send the corresponding online event.
 function networkChanged(online){
  if(destroyed||!authorized||!latest?.zone)return;
  retirePoll();
  pendingWave=false;
  emit('reconnecting');
  nextAt=online?-Infinity:now()+RETRY;
  if(online&&now()-lastFrameAt<TTL)void schedulePoll();
  else armHeartbeat();
 }
 function retirePoll(){
  const prior=flight;flight=null;prior?.abort();
 }
 // A foreground heartbeat must not depend on the GPU delivering another
 // animation frame. Never renew a visible room from an abandoned frame.
 function armHeartbeat(){
  if(!autoHeartbeat||destroyed||!authorized||!latest)return;
  clearTimeout(heartbeatTimer);heartbeatTimer=null;
  if(flight)return;
  const t=now(),freshUntil=lastFrameAt+TTL;
  if(t>=freshUntil){if(lastSent?.zone){lastSent=null;clearVisible();emit("reconnecting");}return;}
  heartbeatTimer=setTimeout(()=>{
   heartbeatTimer=null;
   if(destroyed)return;
   if(now()-lastFrameAt>=TTL){if(lastSent?.zone){lastSent=null;clearVisible();emit("reconnecting");}return;}
   if(now()<nextAt){armHeartbeat();return;}
   void schedulePoll();
  },Math.max(1,Math.ceil(Math.min(nextAt,freshUntil)-t)));
 }
 async function schedulePoll(){
  if(destroyed||!authorized||flight||!latest||now()<nextAt)return;
  clearTimeout(heartbeatTimer);heartbeatTimer=null;
  const request=flight=new AbortController(),sent=latest,z=sent.zone;
  const args={p_zone:z,p_position:sent.position,p_yaw:sent.yaw,p_wave:pendingWave&&!!z};
  pendingWave=false;
  try{
   let r;
   if(enhanced){
    r=await rpc('vk_social_room_sync',{...args,p_stream:stream,p_sequence:++sequence},request);
    if(flight!==request)return;
    // An older database still supports all existing social features.
    if(['PGRST202','42883'].includes(r?.error?.code))enhanced=false;
   }
   if(!enhanced)r=await rpc('vk_social_sync',args,request);
   if(destroyed||flight!==request)return;
   if(r?.error)throw r.error;
   const data=normalizeSocialData(r?.data,z);if(!data)throw Error('Invalid social response');
   initialized=true;lastSuccess=now();lastSent=sent;receive(data,lastSuccess);emit(z?'online':'indoors');
   const exchanging=data.trade&&data.trade.phase!=='completed';
   nextAt=lastSuccess+(!z?INDOOR:sent.moving?TICK:exchanging?950:IDLE);
  }catch(err){
   if(destroyed||flight!==request)return;
   const denied=['42501','22023'].includes(err?.code);
   if(denied||now()-lastSuccess>=TTL)clearVisible();
   emit(denied?'unavailable':'reconnecting');nextAt=now()+RETRY;
  }finally{if(flight===request){flight=null;armHeartbeat();}}
 }
 async function tradeAction(op,request){
  if(destroyed||!connected||tradeBusy||!lastData?.trading||now()-lastSuccess>=TTL)return {status:'unavailable'};
  const args=tradeArguments(op,request,lastData.trade,peers,idOK);
  if(!args)return {status:'changed'};
  tradeBusy=true;const token=generation;
  try{
   const r=await rpc('vk_pin_trade',args);
   if(destroyed||token!==generation)return {status:'unavailable'};
   // Read back the server's complete current terms before re-enabling buttons.
   // An older heartbeat may have started before the transaction committed.
   retirePoll();nextAt=-Infinity;await schedulePoll();
   if(r?.error&&!r.error.code)return {status:'unknown'};
   if(r?.error?.code==='PT409'&&!destroyed&&token===generation)return {status:'paused'};
   return !destroyed&&token===generation&&!r?.error&&typeof r?.data?.status==='string'?
    {status:r.data.status}:{status:'unavailable'};
  }catch{
   // A timeout can occur after a commit. Never replay a mutation or
   // accept an older in-flight snapshot as evidence of its outcome.
   if(!destroyed&&token===generation)networkChanged(true);
   return {status:'unknown'};
  }finally{tradeBusy=false;}
 }
 // Only fetch public five-pin selections for actual nearby rendered peers.
 // Never read other players' private inventories. One bounded request at a
 // time, room-generation guard, and cache across the high/low-detail swap.
 async function refreshPeerFavorites(p,t){
  if(!peerFavorites||!connected||favoriteFlight||t<nextFavoriteAt||t<(p.favoriteAt??-Infinity))return;
  const controller=favoriteFlight=new AbortController(),token=generation;
  nextFavoriteAt=t+500;p.favoriteAt=t+45000;
  try{
   const r=await rpc('vk_social_peer_profile',{p_player_id:p.id},controller);
   if(destroyed||token!==generation||peers.get(p.id)!==p||controller.signal.aborted)return;
   const sheet=!r?.error?normalizePublicCharacter(r?.data,p.id):null;
   p.favoritePins=sheet?.favoritePins||[];
   if(!sheet)p.favoriteAt=now()+8000;
   if(p.rig?.highDetail)p.rig.setFavoritePins?.(p.favoritePins);
  }catch{if(peers.get(p.id)===p)p.favoriteAt=now()+8000;}
  finally{if(favoriteFlight===controller)favoriteFlight=null;}
 }
 function animate(frame,t){
  if(!desired||!activeScene||!frame?.position)return;
  const near=[];
  for(const [id,p] of peers){if(t-p.lastSeen>TTL){disposePeer(p);peers.delete(id);continue;}near.push([p,Math.hypot(p.target.x-frame.position.x,p.target.z-frame.position.z)]);}
  // Avoid swapping two expensive avatars every frame when nearby guests
  // alternate across the distance cutoff. Keep the existing mobile limits.
  const rank=([p,d])=>d-(p.rig?1:0);
  near.sort((a,b)=>rank(a)-rank(b));
  const selected=near.filter(([p,d])=>d<(p.rig?57:56)).slice(0,compact?8:12);
  const visible=new Set(selected.map(x=>x[0]));
  const detailRank=([p,d])=>d-(p.rig?.highDetail?1:0);
  selected.sort((a,b)=>detailRank(a)-detailRank(b));
  const high=new Set(selected.filter(([p,d],i)=>i<(compact?3:5)&&d<(p.rig?.highDetail?19:14)).map(x=>x[0]));
  let built=false;
  for(const p of peers.values()){
   if(!visible.has(p)){disposePeer(p);continue;}
   if(p.rig&&typeof p.rig.highDetail==="boolean"&&p.rig.highDetail!==high.has(p)&&!built)disposePeer(p);
   if(p.rig&&p.lookPending&&!built){
    built=true;
    try{p.rig.applyLook(p.look);p.lookPending=false;}catch(error){disposePeer(p);p.retryAt=t+RETRY;continue;}
   }
   if(!p.rig){if(p.retryAt>t||built)continue;built=true;try{p.position={...p.target};p.yaw=p.targetYaw;p.rig=rigFactory(activeScene,p.look,()=>{if(!destroyed&&desired&&activeScene&&peers.get(p.id)===p&&p.rig&&now()-p.lastSeen<=TTL&&latest?.position)onPeer({id:p.id,nickname:p.nickname});},{highDetail:high.has(p),fixedAppearance:true,favoritePins:high.has(p)?p.favoritePins||[]:[],groundAt:(x,z)=>socialGroundY(desired,x,z)});p.rig.root.scaling?.setAll?.(socialAvatarScale(desired));}catch(error){console.warn("Peer avatar temporarily unavailable",error);p.retryAt=t+RETRY;continue;}}
   if(high.has(p))void refreshPeerFavorites(p,t);
   try{
   const dt=clamp(finite(frame.dt)?frame.dt:1/60,0,.1),d=Math.hypot(p.target.x-p.position.x,p.target.y-p.position.y,p.target.z-p.position.z);
   // Ease normal steps while closing larger gaps faster after a missed packet.
   const factor=1-Math.exp(-dt*(5.5+Math.min(5,Math.max(0,d-1))));
   if(d>12)p.position={...p.target};else for(const k of ['x','y','z'])p.position[k]+=(p.target[k]-p.position[k])*factor;
   p.yaw+=angle(p.targetYaw-p.yaw)*factor;p.rig.root.position.set(p.position.x,p.position.y,p.position.z);p.rig.root.rotation.y=p.yaw;const chair=desired==="park"?terraceSeatAt(p.target,p.targetYaw):null;if(chair){p.position={...p.target};p.yaw=p.targetYaw;p.rig.root.position.set(p.position.x,p.position.y,p.position.z);p.rig.root.rotation.y=p.yaw;}p.rig.step(dt,chair?false:d>.07,t<p.waveUntil,chair?.height??null);
   }catch(error){disposePeer(p);p.retryAt=t+RETRY;console.warn('Peer pose unavailable',error);}
  }
 }
 function update(frame={}){
  if(destroyed||!authorized)return;
  const t=now();lastFrameAt=t;const zone=socialZone(frame.position,frame.gateOpened,frame.visible!==false,frame.room),position=zone?shortPosition(frame.position,zone):null;
  const z=position&&packetPosition(position,zone)?zone:null,scene=z?(frame.scene||world.scene):null;
  const moving=!!(z&&z===lastSent?.zone&&lastSent.position&&(
   Math.hypot(position.x-lastSent.position.x,position.y-lastSent.position.y,position.z-lastSent.position.z)>.1||
   Math.abs(angle((frame.yaw||0)-lastSent.yaw))>.15));
  latest={zone:z,position:z?position:null,yaw:finite(frame.yaw)?angle(frame.yaw):0,moving};
  if(z!==desired||scene!==activeScene){
   retirePoll();desired=z;activeScene=scene;generation++;nextAt=-Infinity;lastSent=null;pendingWave=false;
   arrival=knownRoom(z)&&frame.moveArrival?{...position,until:t+6500,first:true}:null;
   clearVisible();emit(z?'connecting':'indoors');
  }
  if(!initialized&&lastSuccess===-Infinity&&nextAt===-Infinity)emit('connecting');
  if(lastSent?.zone&&t-lastSuccess>=TTL){
   lastSent=null;clearVisible();emit('reconnecting');
  }
  if(arrival&&lastSent?.zone===z&&arrival.poll!==lastSuccess){
   const origin=arrival;
   // On simultaneous joins, both initial snapshots can be empty. On a
   // later snapshot only one of the pair yields. Never reposition a walker.
   if(!frame.moveArrival||t>origin.until||Math.hypot(position.x-origin.x,position.y-origin.y,position.z-origin.z)>=.05){
    arrival=null;
   }else{
    const overlapping=lastData.peers.some(p=>(origin.first||lastData.self.id>p.id)&&
     Math.hypot(p.position.x-origin.x,p.position.z-origin.z)<.28&&Math.abs(p.position.y-origin.y)<1.5);
    origin.first=false;origin.poll=lastSuccess;
    if(overlapping){
     const point=freeArrival(z,position,lastData.peers,frame.blocksArrival);
     if(point){arrival=null;frame.moveArrival(point);}
    }
   }
  }
  // A failed poll must respect backoff even if the player keeps walking.
  if(connected&&moving&&t-lastSuccess>=TICK&&nextAt>t)nextAt=t;
  schedulePoll();if(!flight&&heartbeatTimer===null)armHeartbeat();animate(frame,t);
  if(activeScene&&desired&&onSpeech){
   onSpeech(activeScene,id=>id===lastData?.self?.id?frame.position:peers.get(id)?.rig?.root?.position,socialAvatarScale(desired));
  }
 }
 // Use the locally rendered poses and the current room identity, not stale
 // server targets or guests elsewhere. The optional scene is required for the
 // separate rooftop scene. No remote state is ever modified by collision.
 function blocksMove(from,to,{room=null,gateOpened=true,scene=world.scene}={}){
  if(destroyed||!connected||!desired||scene!==activeScene||socialZone(from,gateOpened,true,room)!==desired||socialZone(to,gateOpened,true,room)!==desired)return false;
  const t=now(),radius=.70*socialAvatarScale(desired);
  for(const p of peers.values())if(p.rig&&t-p.lastSeen<=TTL&&peerBlocksStep(from,to,p.position,radius))return true;
  return false;
 }
 function wave(){const t=now();if(!desired||t-lastWave<2000)return false;lastWave=t;pendingWave=true;nextAt=Math.min(nextAt,t);armHeartbeat();return true;}
 async function action(name,args){
  if(destroyed||!initialized)return {status:'unavailable'};
  try{const r=await rpc(name,args);if(destroyed||r?.error)return {status:'unavailable'};nextAt=-Infinity;armHeartbeat();return r?.data&&typeof r.data.status==='string'?{status:r.data.status}:{status:'unavailable'};}catch(_){return {status:'unavailable'};}
 }
 function sendChat(text){if(typeof text!=='string'||!text.trim()||text.length>64)return Promise.resolve({status:'invalid'});if(!desired||lastSent?.zone!==desired||now()-lastSuccess>=TTL||JSON.parse(lastStatus||'{}').state!=='online')return Promise.resolve({status:'unavailable'});return action('vk_park_chat',{p_text:text.trim()});}
 function friendAction(id,op){if(!idOK(id)||!['request','accept','decline','remove','block','unblock'].includes(op))return Promise.resolve({status:'invalid'});return action('vk_social_friend',{p_player_id:id,p_action:op});}
 function reportMessage(id){if(!idOK(id))return Promise.resolve({status:'not_found'});return action('vk_social_report',{p_message_id:id});}
 function destroy({leave=false}={}){if(destroyed)return;destroyed=true;generation++;clearTimeout(heartbeatTimer);heartbeatTimer=null;retirePoll();clearPeers();lastData=null;if(leave&&client.auth?.getSession)client.auth.getSession().then(r=>{if(r?.data?.session?.user?.id===user.id)return client.rpc('vk_social_leave',{});}).catch(()=>{});emit('offline');}
 function getMagicTarget(id){const p=peers.get(id);if(destroyed||!desired||!p?.rig||now()-p.lastSeen>TTL)return null;return {root:p.rig.root,pose:(elapsed,reduced)=>p.rig.magicPose?.(elapsed,reduced)};}
 return {update,networkChanged,blocksMove,wave,destroy,tradeAction,sendChat,friendAction,reportMessage,getMagicTarget,getState:()=>({zone:desired,peers:peers.size,data:lastData,ready:initialized})};
}
