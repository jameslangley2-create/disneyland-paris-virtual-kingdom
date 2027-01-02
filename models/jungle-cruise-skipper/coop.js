// Online co-op for the photo safari. One player steers, the other photographs.
// Signed-in park play rides the existing private park realtime topic, because
// the live backend only authorizes vk:world:esplanade and vk:world:park.
// Room codes stay in the payload so two cruises can share that topic.
// The standalone demo also uses BroadcastChannel so two tabs can share a room.
const PARK_TOPIC="vk:world:park";
const LOCAL_TOPIC=code=>"vk:safari:"+String(code||"").toUpperCase();

export function makeRoomCode(){
 const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
 let code="";
 for(let i=0;i<4;i++)code+=alphabet[Math.floor(Math.random()*alphabet.length)];
 return code;
}

export function normalizeRoomCode(value){
 const code=String(value||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4);
 return code.length===4?code:"";
}

function topicOf(channel){
 return String(channel?.topic||channel?.subTopic||"");
}

function existingParkChannel(client){
 const channels=client.getChannels?.()||[];
 return channels.find(channel=>topicOf(channel).includes(PARK_TOPIC))||null;
}

async function signedIn(client){
 try{
  await client.realtime?.setAuth?.();
  const session=await client.auth?.getSession?.();
  const user=session?.data?.session?.user;
  return !!user&&user.is_anonymous!==true;
 }catch{return false;}
}

export function createSafariCoop({client=null,code,role,name="Guest",onRemote,onStatus}={}){
 const room=normalizeRoomCode(code);
 if(!room)throw Error("A co-op room needs a 4-character code.");
 if(role!=="steer"&&role!=="photo")throw Error("A co-op room needs a steer or photo role.");
 let channel=null,local=null,closed=false,ready=false,borrowed=false,attaching=false;
 const status=text=>onStatus?.(text);
 function emit(payload){
  if(closed||!payload||payload.role===role||payload.code!==room)return;
  onRemote?.(payload);
 }
 function send(payload){
  if(closed)return;
  const message={...payload,role,name,code:room,at:Date.now()};
  if(channel)channel.send({type:"broadcast",event:"safari",payload:message}).catch?.(()=>{});
  local?.postMessage(message);
 }
 function listen(next){
  channel=next;
  channel.on("broadcast",{event:"safari"},event=>emit(event.payload));
 }
 async function attach(next){
  if(closed||channel||attaching||!next?.channel)return;
  attaching=true;
  try{
   if(!await signedIn(next)){
    status("Room "+room+" is open on this browser. Sign in to the park for an online partner.");
    return;
   }
   const shared=existingParkChannel(next);
   if(shared){
    borrowed=true;
    listen(shared);
    ready=true;
    send({kind:"hello"});
    status("Room "+room+" is open.");
    return;
   }
   const owned=next.channel(PARK_TOPIC,{config:{private:true,broadcast:{self:false,ack:false}}});
   listen(owned);
   owned.subscribe(state=>{
    if(closed)return;
    if(state==="SUBSCRIBED"){
     ready=true;
     send({kind:"hello"});
     status("Room "+room+" is open.");
    }else if(["CHANNEL_ERROR","TIMED_OUT","CLOSED"].includes(state))status("The co-op room lost its connection.");
   });
  }finally{attaching=false;}
 }
 if(client?.channel)attach(client);
 else status("Room "+room+" is open on this browser.");
 if(typeof BroadcastChannel!=="undefined"){
  local=new BroadcastChannel(LOCAL_TOPIC(room));
  local.onmessage=event=>emit(event.data);
  ready=true;
  send({kind:"hello"});
 }
 const hello=setInterval(()=>{if(!closed)send({kind:"hello"});},1200);
 return {
  role,code:room,
  get ready(){return ready;},
  send,attach,
  close(){
   closed=true;clearInterval(hello);
   if(!borrowed){
    try{channel?.unsubscribe();}catch{}
   }
   try{local?.close();}catch{}
  }
 };
}
