import {createPinTrading} from "./pin-trading.js?v=lanyard-utility1";
import {makeTradeOfferBoard} from "../ui/lanyard-editor.js?v=1";
import {makeFavoritePinCard} from "../ui/favorite-pins.js?v=1";
// PostgreSQL validates free-text, room, rate limits, and block/report rules.
// All incoming chat is rendered as plain text, never as HTML.
export const CHAT_MAX_LENGTH=64;
const chatText=value=>typeof value==='string'&&value.trim().length&&value.length<=CHAT_MAX_LENGTH?value.trim():null;
const validCode=value=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value||""));
const cleanName=value=>{
  const name=typeof value==="string"?value.normalize("NFKC").trim().replace(/\s+/g," "):"";
  return name.length<=32&&/^\p{L}[\p{L}\p{N} '-]*$/u.test(name)?name:"Park Guest";
};
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!=null)node.textContent=String(text);return node;};
const button=(text,cls,action,aria)=>{const node=el("button",cls,text);node.type="button";if(aria)node.setAttribute("aria-label",aria);node.addEventListener("click",action);return node;};
const svg=(kind)=>{
  const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("fill","none");s.setAttribute("stroke","currentColor");s.setAttribute("stroke-width","1.7");s.setAttribute("stroke-linecap","round");s.setAttribute("stroke-linejoin","round");s.setAttribute("aria-hidden","true");
  const d=kind==="chat"?"M4 5h16v11H9l-5 4z M8 9h8 M8 12h5":"M16 21v-3a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v3 M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M17 4a3 3 0 0 1 0 6 M18 14a5 5 0 0 1 3 4.5V21";
  const path=document.createElementNS(s.namespaceURI,"path");path.setAttribute("d",d);s.append(path);return s;
};
const safeTime=value=>{const date=new Date(value);return Number.isNaN(+date)?"":date.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});};
const statuses={sent:"Sent.",requested:"Friend request sent.",request_sent:"Friend request sent.",accepted:"You’re now friends.",declined:"Friend request declined.",removed:"Friend removed.",blocked:"Player blocked.",unblocked:"Player unblocked.",reported:"Message reported.",already_reported:"You’ve already reported this message.",rate_limited:"Please wait a moment before trying again.",not_found:"This guest or item is no longer available. To add a friend, both guests need to be online in the park.",invalid:"This action is unavailable; check your request.",unavailable:"Social features are unavailable here.",already_friends:"You’re already friends.",already_requested:"A friend request is already pending.",not_allowed:"This action is unavailable.",invalid_phrase:"Message was not accepted. Try a friendly message.",blocked_text:"That message contains disallowed language. Please rephrase.",private_information:"Please do not share contact details, personal information or links.",unsupported_text:"Use standard letters, numbers and punctuation.",invalid_player:"Check the player code and try again.",offline:"Connect to the park to use this feature.",error:"Something went wrong. Please try again."};
function resultMessage(result,fallback){return statuses[result?.status]||fallback;}

export function createSocialUI({host,tradeAction,getPins,sendChat,friendAction,reportMessage,getPeerProfile,viewCharacter,renderPin,pinName,onOpen=()=>{},onClose=()=>{},onTyping=()=>{},onLeaveComposer=()=>{},toast=()=>{}}){
  if(!host)throw Error("Social UI requires a host");
  let enabled=false,mode=null,activeTab="online",selectedPeer=null,lastFocus=null,unread=0,revision=0,rooftopHost=null,priorRooftopInert=false;
  let selectedProfile=null,peerLoading=false,peerUnavailable=false,peerEpoch=0;
  let self=null,peers=[],directory=[],messages=[],friends=[],latest=new Set(),started=false,chatSignature="",friendsSignature="";
  const pending=new Set(),reports=new Set();
  let chatConnection={state:"connecting",zone:null},chatRevision=0;
  const wrapper=el("section","vk-social");wrapper.hidden=true;wrapper.setAttribute("aria-label","Park social");
  const rail=el("div","vk-social-rail");rail.setAttribute("role","group");rail.setAttribute("aria-label","Social menu");rail.hidden=true;
  // Integrated dock navigation: guests retain the original five game controls.
  const dock=host.querySelector(".toolbar");
  if(dock){rail.classList.add("vk-social-dock");dock.append(rail);}
  // One persistent inline composer; the Chat panel is history only.
  const preview=el("form","vk-social-preview vk-social-inline");preview.setAttribute("aria-label","Send a zone chat message");
  const previewMark=svg("chat"),search=el("input","vk-social-inline-input"),submit=el("button","vk-social-inline-send","Send"),previewStatus=el("small","vk-social-preview-status","Connecting…");
  search.type="text";search.maxLength=CHAT_MAX_LENGTH;search.placeholder="Say hello to the park";search.setAttribute("aria-label","Zone chat message");search.autocomplete="off";search.autocapitalize="sentences";search.enterKeyHint="send";search.spellcheck=true;search.id="vk-social-inline-message";
  submit.type="submit";submit.disabled=true;submit.setAttribute("aria-label","Send zone chat message");previewStatus.setAttribute("aria-live","polite");
  const inlineFeedback=el("div","vk-social-inline-feedback");inlineFeedback.setAttribute("role","status");inlineFeedback.setAttribute("aria-live","polite");inlineFeedback.id="vk-social-inline-feedback";search.setAttribute("aria-describedby",inlineFeedback.id);
  preview.append(previewMark,search,previewStatus,submit,inlineFeedback);
  const chatBtn=button("", "vk-social-launch",()=>mode==="chat"?close():openChat(),"Park chat");
  const friendsBtn=button("", "vk-social-launch",()=>mode==="friends"?close():openFriends(),"Friends list");
  const chatBadge=el("span","vk-social-badge"),friendBadge=el("span","vk-social-badge");
  for(const [target,kind,label,badge] of [[chatBtn,"chat","Chat",chatBadge],[friendsBtn,"friends","Friends",friendBadge]]){
    target.append(svg(kind),el("span","vk-social-launch-label",label),badge);badge.hidden=true;target.setAttribute("aria-expanded","false");target.setAttribute("aria-controls","vk-social-panel");
  }
  rail.append(chatBtn,friendsBtn);
  const panel=el("section","vk-social-panel");panel.id="vk-social-panel";panel.hidden=true;panel.setAttribute("role","dialog");panel.setAttribute("aria-label","Park social");panel.tabIndex=-1;
  const header=el("header","vk-social-header"),titleBlock=el("div","vk-social-heading");
  const kicker=el("span","vk-social-kicker","VIRTUAL KINGDOM  ·  SOCIAL"),title=el("h2","","Park Chat");
  titleBlock.append(kicker,title);
  const closeBtn=button("×","vk-social-close",close,"Close social panel");
  header.append(titleBlock,closeBtn);
  const chatView=el("section","vk-social-chat"),friendsView=el("section","vk-social-friends");
  const context=el("div","vk-social-context"),nearbyCount=el("small","","0 nearby");
  context.append(el("span","vk-social-dot"),el("span","","Zone chat"),nearbyCount);
  const panelTabs=el("nav","vk-social-mode-tabs");panelTabs.setAttribute("aria-label","Social sections");
  const panelChat=button("Chat","vk-social-mode-tab",()=>openChat()),panelFriends=button("Friends","vk-social-mode-tab",()=>openFriends());
  panelChat.prepend(svg("chat"));panelFriends.prepend(svg("friends"));panelTabs.append(panelChat,panelFriends);
  const log=el("div","vk-social-log");log.setAttribute("role","log");log.setAttribute("aria-label","Recent zone messages");
  const chatHelp=el("small","vk-social-help vk-social-chat-policy","Zone chat is filtered. Be kind. Never share personal information, contact details or links. No private messages; use Report or Block if needed.");
  const friendSummary=el("div","vk-social-friend-summary");
  const feedback=el("div","vk-social-feedback");feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");
  chatView.append(context,log,chatHelp);
  const tabs=el("nav","vk-social-tabs");tabs.setAttribute("aria-label","Friend list sections");
  const tabButtons={};
  for(const [id,label] of [["online","Online"],["friends","Friends"],["requests","Requests"],["blocked","Blocked"]]){
    const t=button(label,"vk-social-tab",()=>{clearPeerFavorites();selectedPeer=null;activeTab=id;renderFriends(true);});t.setAttribute("aria-pressed","false");tabs.append(t);tabButtons[id]=t;
  }
  const friendList=el("div","vk-social-friend-list");
  const codeArea=el("details","vk-social-codes"),yourLabel=el("div","vk-social-code-label","Your player code"),codeRow=el("div","vk-social-code-row"),codeDisplay=el("input","vk-social-input vk-social-code");
  codeDisplay.readOnly=true;codeDisplay.setAttribute("aria-label","Your public player code");
  const copyBtn=button("Copy","vk-social-secondary",async()=>{
    if(!validCode(self?.id))return say("Your player code is not available yet.");
    try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(self.id);say("Player code copied.");return;}}catch{}
    codeDisplay.focus();codeDisplay.select();try{if(document.execCommand("copy")){say("Player code copied.");return;}}catch{}
    say("Select and copy your player code.");
  });
  codeRow.append(codeDisplay,copyBtn);
  const addForm=el("form","vk-social-code-row"),addInput=el("input","vk-social-input"),addButton=el("button","vk-social-primary","Add");
  addInput.placeholder="Paste a friend's player code";addInput.maxLength=36;addInput.setAttribute("aria-label","Friend’s public player code");addInput.autocomplete="off";addInput.autocapitalize="none";addInput.spellcheck=false;
  addButton.type="submit";addButton.disabled=true;addForm.append(addInput,addButton);
  const codeNote=el("small","vk-social-help","Share only your public park code. Both guests must be online in the park to add each other.");
  const codeSummary=el("summary","vk-social-code-summary","Add friend by player code");
  codeArea.append(codeSummary,yourLabel,codeRow,addForm,codeNote);
  friendsView.append(friendSummary,tabs,friendList,codeArea);
  const trading=createPinTrading({el,button,tradeAction,getPins,open:()=>open("trade"),close,isOpen:()=>mode==="trade",say,toast,
    openChat,friendAction:friendAction&&runFriend,friendState:id=>pending.has("friend:"+id)?"pending":friends.find(f=>f.id===id)?.status});
  panel.append(header,panelTabs,chatView,friendsView,trading.view,feedback);
  if(!dock)wrapper.append(rail);
  wrapper.append(preview,panel,trading.notice);host.append(wrapper);

  function say(message){feedback.textContent=message;}
  function empty(text,detail){const d=el("div","vk-social-empty");d.append(el("strong","",text),el("small","",detail));return d;}
  function setBadge(node,count){node.hidden=!count;node.textContent=count>99?"99+":String(count||"");}
  function refreshBadges(){
    const incoming=friends.filter(f=>f.status==="incoming").length,accepted=friends.filter(f=>f.status==="accepted"),connected=accepted.filter(f=>f.online).length,blocked=new Set(friends.filter(f=>f.status==="blocked").map(f=>f.id));
    const nearby=peers.filter(p=>validCode(p.id)&&p.id!==self?.id&&!blocked.has(p.id)).length;
    setBadge(chatBadge,unread);setBadge(friendBadge,incoming);
    chatBtn.title=unread?unread+" unread messages":"Open park chat";friendsBtn.title=incoming?incoming+" pending friend requests":connected+" online friends";
    chatBtn.setAttribute("aria-label",unread?"Park chat, "+unread+" unread":"Park chat");
    friendsBtn.setAttribute("aria-label",incoming?"Friends list, "+incoming+" requests":"Friends list");
    nearbyCount.textContent=nearby+" nearby";
    const directoryCount=directory.filter(p=>validCode(p.id)&&p.id!==self?.id&&!blocked.has(p.id)).length;
    const connectedToPark=["online","indoors"].includes(chatConnection.state);
    const stateLabel=connectedToPark?"Online":chatConnection.state==="connecting"?"Connecting…":chatConnection.state==="reconnecting"?"Reconnecting…":"Offline";
    const indicator=el("strong",connectedToPark?"vk-social-directory-online":"vk-social-directory-offline",stateLabel);
    friendSummary.replaceChildren(indicator,el("span","",directoryCount+" other players online"),el("span","",connected+" friends online"));
    previewStatus.textContent=chatConnection.state!=="online"?chatConnection.state==="connecting"?"Connecting…":chatConnection.state==="reconnecting"?"Reconnecting…":"Chat offline":unread?unread+" new":"Zone chat";
    preview.title="Send filtered zone chat";
  }
  const viewport=globalThis.window?.visualViewport;
  function updateKeyboardInset(){const focused=document.activeElement===search;const inset=focused&&viewport?Math.max(0,Math.round(window.innerHeight-viewport.height-viewport.offsetTop)):0;wrapper.style.setProperty("--vk-chat-keyboard-inset",inset+"px");}
  viewport?.addEventListener("resize",updateKeyboardInset);viewport?.addEventListener("scroll",updateKeyboardInset);
  let noticeTimer;
  function chatNotice(message){
    clearTimeout(noticeTimer);inlineFeedback.textContent=message;
    if(message==="Message sent."||message==="Connected. You can send your draft now."){
      noticeTimer=setTimeout(()=>{inlineFeedback.textContent="";},2000);
    }
  }
  function refreshChatInputs(){submit.disabled=!enabled||chatConnection.state!=="online"||!chatConnection.zone||!chatText(search.value)||pending.has("chat");}
  search.addEventListener("input",()=>{chatNotice("");refreshChatInputs();});
  search.addEventListener("focus",()=>{onTyping(true);updateKeyboardInset();if(chatConnection.state!=="online")chatNotice("Chat is disconnected or connecting. You may type a draft, then send when connected.");});
  search.addEventListener("blur",()=>{onTyping(false);updateKeyboardInset();});
  search.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();search.blur();if(!mode)onLeaveComposer();}else if(e.key==="Enter"&&e.isComposing){e.preventDefault();e.stopPropagation();}});
  preview.addEventListener("submit",async event=>{
    event.preventDefault();if(event.isComposing)return;
    const text=chatText(search.value);if(!text||pending.has("chat"))return;
    if(chatConnection.state!=="online"||!chatConnection.zone){chatNotice("Chat is disconnected or connecting. Your draft is kept.");return;}
    const token=revision,roomToken=chatRevision,draft=search.value,wasFocused=document.activeElement===search||document.activeElement===submit;
    pending.add("chat");refreshChatInputs();chatNotice("Sending…");
    try{
      const result=await sendChat(text);if(token!==revision||roomToken!==chatRevision)return;
      const success=["sent","ok","created"].includes(result?.status);
      if(success){if(search.value===draft)search.value="";chatNotice("Message sent.");if(wasFocused&&!search.value&&(document.activeElement===search||document.activeElement===submit)){search.blur();submit.blur();if(!mode)onLeaveComposer();}}
      else chatNotice(result?.status==="invalid"?"Message was not accepted. Try a short, friendly message.":resultMessage(result,"Your message wasn't sent. Please try again."));
    }catch{if(token===revision&&roomToken===chatRevision)chatNotice("Chat is unavailable. Your draft is kept.");}
    finally{if(token===revision&&roomToken===chatRevision){pending.delete("chat");refreshChatInputs();}}
  });
  addInput.addEventListener("input",()=>{addButton.disabled=!validCode(addInput.value.trim())||pending.has("code");});
  addForm.addEventListener("submit",async event=>{
    event.preventDefault();const code=addInput.value.trim().toLowerCase();
    if(!validCode(code)||pending.has("code"))return;
    if(code===self?.id?.toLowerCase()){say("This is your own player code.");return;}
    const token=revision;pending.add("code");addButton.disabled=true;
    try{const result=await friendAction(code,"request");if(token!==revision)return;
      say(resultMessage(result,"Friend request could not be completed."));
      if(["requested","request_sent","outgoing","accepted","ok"].includes(result?.status))addInput.value="";
    }catch{if(token===revision)say("Could not send the friend request.");}
    finally{if(token===revision){pending.delete("code");addButton.disabled=!validCode(addInput.value.trim());}}
  });
  function actionsFor(id,status){
    if(status==="accepted")return [["Remove","remove"],["Block","block"]];
    if(status==="incoming")return [["Accept","accept"],["Decline","decline"],["Block","block"]];
    if(status==="outgoing")return [["Cancel","remove"],["Block","block"]];
    if(status==="blocked")return [["Unblock","unblock"]];
    return [["Add friend","request"],["Block","block"]];
  }
  async function runFriend(id,action){
    if(!validCode(id)||id===self?.id||pending.has("friend:"+id))return;
    const token=revision;pending.add("friend:"+id);renderFriends(true);trading.draw();say("");
    try{const result=await friendAction(id,action);if(token!==revision)return;say(resultMessage(result,"Friend action could not be completed."));
      if(action==="block"&&["blocked","ok"].includes(result?.status)){directory=directory.filter(p=>p.id!==id);refreshBadges();clearPeerFavorites();selectedPeer=null;activeTab="blocked";}
    }catch{if(token===revision)say("This friend action is unavailable. Please try again.");}
    finally{if(token===revision){pending.delete("friend:"+id);renderFriends(true);renderChat();trading.draw();}}
  }
  async function runReport(m){
    if(!m.id||reports.has(m.id)||pending.has("report:"+m.id))return;
    const token=revision;pending.add("report:"+m.id);renderChat();
    try{const result=await reportMessage(m.id);if(token!==revision)return;if(["reported","already_reported"].includes(result?.status))reports.add(m.id);say(resultMessage(result,"Report could not be completed."));}
    catch{if(token===revision)say("Could not send the report. Try again later.");}
    finally{if(token===revision){pending.delete("report:"+m.id);renderChat(true);}}
  }
  function rowFor(friend,nearby=false){
    const row=el("div","vk-social-player");
    const avatar=el("div","vk-social-player-icon",cleanName(friend.nickname).trim().slice(0,1).toUpperCase()||"?");
    const detail=el("div","vk-social-player-info"),name=el("strong","",cleanName(friend.nickname));name.title=cleanName(friend.nickname);
    const line=el("small","vk-social-player-state");
    const status=friend.status,online=status==="accepted"?!!friend.online:nearby;
    const stateLabel=status==="blocked"?"Blocked":status==="incoming"?"Friend request received":status==="outgoing"?"Request pending":online?"Online":"Offline";
    line.append(el("span","vk-social-presence"+(online?" online":"")),el("span","",stateLabel));detail.append(name,line);
    const controls=el("div","vk-social-row-actions");
    for(const [label,action] of actionsFor(friend.id,status)){
      const control=button(label,["request","accept"].includes(action)?"vk-social-primary":"vk-social-secondary",()=>runFriend(friend.id,action),label+" "+cleanName(friend.nickname));
      control.disabled=pending.has("friend:"+friend.id)||!validCode(friend.id);controls.append(control);
    }
    row.append(avatar,detail,controls);return row;
  }
  function clearPeerFavorites(){peerEpoch++;selectedProfile=null;peerLoading=false;peerUnavailable=false;}
  async function loadPeerFavorites(id){
    const epoch=++peerEpoch;selectedProfile=null;peerLoading=true;peerUnavailable=false;renderFriends(true);
    try{
      if(!getPeerProfile||!peers.some(p=>p.id===id)||friends.some(f=>f.id===id&&f.status==="blocked"))throw Error("not nearby");
      const profile=await getPeerProfile(id);
      if(epoch!==peerEpoch||mode!=="friends"||selectedPeer?.id!==id)return;
      if(!profile||profile.id!==id||!peers.some(p=>p.id===id)||friends.some(f=>f.id===id&&f.status==="blocked"))throw Error("not nearby");
      selectedProfile=profile;
    }catch{if(epoch===peerEpoch&&mode==="friends"&&selectedPeer?.id===id)peerUnavailable=true;}
    finally{if(epoch===peerEpoch&&mode==="friends"&&selectedPeer?.id===id){peerLoading=false;renderFriends(true);}}
  }
  async function openPeerCharacter(id){
    if(!enabled||mode!=="friends"||selectedPeer?.id!==id||!validCode(id)||!peers.some(p=>p.id===id)||pending.has("profile:"+id))return;
    const token=revision;pending.add("profile:"+id);renderFriends(true);say("Loading character…");
    try{
      const profile=await getPeerProfile?.(id);
      if(token!==revision||mode!=="friends"||selectedPeer?.id!==id)return;
      if(!profile||profile.id!==id||!peers.some(p=>p.id===id)||friends.some(f=>f.id===id&&f.status==="blocked")){say("This guest is no longer nearby.");return;}
      say("");viewCharacter?.(profile);
    }catch{if(token===revision&&selectedPeer?.id===id)say("Unable to view this character. Try again.");}
    finally{if(token===revision){pending.delete("profile:"+id);if(mode==="friends")renderFriends(true);}}
  }
  function renderFriends(force=false){
    const sig=JSON.stringify([self?.id,activeTab,selectedPeer,selectedProfile?.favoritePins,selectedProfile?.tradeOfferPins,peerLoading,peerUnavailable,peers.map(p=>p.id),directory,friends,trading.menuState(),[...pending]]);
    if(!force&&sig===friendsSignature)return;friendsSignature=sig;
    const scroll=friendList.scrollTop;friendList.replaceChildren();
    const incoming=friends.filter(f=>f.status==="incoming"),known=new Map(friends.map(f=>[f.id,f]));
    for(const [key,b] of Object.entries(tabButtons)){b.setAttribute("aria-pressed",String(key===activeTab));b.textContent=key==="requests"&&incoming.length?"Requests ("+incoming.length+")":key[0].toUpperCase()+key.slice(1);}
    if(selectedPeer){
      const knownPeer=known.get(selectedPeer.id),peer=knownPeer||peers.find(p=>p.id===selectedPeer.id)||selectedPeer;
      const nearby=peers.some(p=>p.id===peer.id);
      const visibleProfile=nearby&&peer.status!=="blocked"?selectedProfile:null;
      friendList.append(el("div","vk-social-section-label","Player menu"),rowFor({...peer,nickname:visibleProfile?.avatar?.name||peer.nickname},nearby));
      friendList.append(makeFavoritePinCard({favorites:visibleProfile?.favoritePins,renderPin,pinName,loading:nearby&&peerLoading,unavailable:!nearby||peer.status==="blocked"||peerUnavailable}));
      if(visibleProfile&&!peerLoading)friendList.append(makeTradeOfferBoard(visibleProfile.tradeOfferPins,{pinName}));
      if(getPeerProfile&&viewCharacter&&peer.status!=="blocked"){
        const view=button(pending.has("profile:"+peer.id)?"Loading character…":"View Character","vk-social-secondary vk-social-character-button",()=>openPeerCharacter(peer.id),"View Character: "+cleanName(peer.nickname));
        view.disabled=!nearby||pending.has("profile:"+peer.id);friendList.append(view);
        if(!nearby)friendList.append(el("small","vk-social-help","Character details are available when this player is nearby."));
      }
      if(nearby&&peer.status!=="blocked"){
        const trade=trading.inviteButton(peer);
        if(trade)friendList.append(trade);
      }
      const code=el("p","vk-social-help","Public code: "+(validCode(peer.id)?peer.id:"Unavailable"));friendList.append(code);
      friendList.append(button("Back to online players","vk-social-secondary",()=>{clearPeerFavorites();selectedPeer=null;activeTab="online";renderFriends(true);}));
    }else if(activeTab==="friends"){
      const list=friends.filter(f=>f.status==="accepted").sort((a,b)=>Number(!!b.online)-Number(!!a.online)||cleanName(a.nickname).localeCompare(cleanName(b.nickname)));
      if(!list.length)friendList.append(empty("Your park friends","Add an online player or share your player code."));
      else list.forEach(f=>friendList.append(rowFor(f)));
    }else if(activeTab==="requests"){
      const outgoing=friends.filter(f=>f.status==="outgoing");
      friendList.append(el("div","vk-social-section-label","Incoming requests"));
      if(incoming.length)incoming.forEach(f=>friendList.append(rowFor(f)));else friendList.append(empty("No new requests","Requests from other guests will appear here."));
      friendList.append(el("div","vk-social-section-label","Sent requests"));
      if(outgoing.length)outgoing.forEach(f=>friendList.append(rowFor(f)));else friendList.append(empty("No pending requests","You can add any online guest."));
    }else if(activeTab==="online"){
      const list=directory.filter(p=>validCode(p.id)&&p.id!==self?.id&&known.get(p.id)?.status!=="blocked").sort((a,b)=>cleanName(a.nickname).localeCompare(cleanName(b.nickname))||a.id.localeCompare(b.id));
      if(!list.length)friendList.append(empty("No other players online","Signed-in guests from across the park will appear here."));
      else list.forEach(p=>{
        const row=rowFor(known.get(p.id)||p,true);
        if(getPeerProfile&&viewCharacter&&peers.some(q=>q.id===p.id)){const open=button("View","vk-social-secondary",()=>showPeer(p),"View player "+cleanName(p.nickname));row.querySelector(".vk-social-row-actions")?.prepend(open);}
        friendList.append(row);
      });
    }else{
      const list=friends.filter(f=>f.status==="blocked");
      if(!list.length)friendList.append(empty("No blocked players","Blocked players won't appear in your online list or chat."));
      else list.forEach(f=>friendList.append(rowFor(f)));
    }
    codeDisplay.value=validCode(self?.id)?self.id:"Unavailable";copyBtn.disabled=!validCode(self?.id);
    friendList.scrollTop=scroll;
  }
  function visibleMessages(){
    const blocked=new Set(friends.filter(f=>f.status==="blocked").map(f=>f.id));
    return messages.filter(m=>!blocked.has(m.senderId)).slice(-80);
  }
  function renderTradingChat(){
    if(mode!=="trade"||trading.chat.hidden)return;
    trading.setMessages(visibleMessages().map(m=>({id:m.id,name:m.senderId===self?.id?"You":cleanName(m.nickname),text:chatText(m.text)||"Message unavailable"})));
  }
  function renderChat(force=false){
    const rows=visibleMessages();
    const sig=JSON.stringify([rows,[...reports],[...pending]]);
    if(!force&&sig===chatSignature)return;chatSignature=sig;
    const scroll=log.scrollTop,bottom=log.scrollHeight-log.clientHeight-scroll<45;
    log.replaceChildren();
    if(!rows.length)log.append(empty("Say hello to the park","Messages from signed-in players in your zone will appear here."));
    rows.forEach(m=>{
      const row=el("article","vk-social-message"+(m.senderId===self?.id?" self":""));
      const meta=el("div","vk-social-message-meta"),sender=el("strong","",m.senderId===self?.id?"You":cleanName(m.nickname));
      meta.append(sender,el("time","",safeTime(m.createdAt)));
      const copy=el("p","",chatText(m.text)||"Message unavailable");row.append(meta,copy);
      if(m.senderId!==self?.id){
        const controls=el("div","vk-social-message-actions");
        const profile=button("Player","vk-social-text-button",()=>showPeer({id:m.senderId,nickname:m.nickname}),"View player "+cleanName(m.nickname));
        profile.disabled=!validCode(m.senderId);
        const report=button(reports.has(m.id)?"Reported":"Report","vk-social-text-button",()=>runReport(m),"Report message from "+cleanName(m.nickname));
        report.disabled=reports.has(m.id)||pending.has("report:"+m.id)||!m.id;controls.append(profile,report);
        const block=button("Block","vk-social-text-button",()=>runFriend(m.senderId,"block"),"Block "+cleanName(m.nickname));block.disabled=!validCode(m.senderId)||pending.has("friend:"+m.senderId);controls.append(block);row.append(controls);
      }
      log.append(row);
    });
    log.scrollTop=bottom||force?log.scrollHeight:scroll;
  }
  function open(next){
    if(!enabled)return false;
    if(!mode){lastFocus=document.activeElement;if(onOpen(next)===false){lastFocus=null;return false;}}
    mode=next;wrapper.dataset.mode=next;wrapper.classList.add("is-open");panel.hidden=false;chatView.hidden=next!=="chat";friendsView.hidden=next!=="friends";
    chatBtn.setAttribute("aria-expanded",String(next==="chat"));friendsBtn.setAttribute("aria-expanded",String(next==="friends"));
    trading.view.hidden=next!=="trade";panelTabs.hidden=next==="trade";
    title.textContent=next==="trade"?"Trading":next==="chat"?"Park Chat":"Park Friends";panelChat.setAttribute("aria-current",next==="chat"?"page":"false");panelFriends.setAttribute("aria-current",next==="friends"?"page":"false");say("");
    // Keep one room composer so filtering, rate limits and drafts work identically.
    search.placeholder=next==="trade"?"Message the room":"Say hello to the park";
    if(next==="trade")trading.chat.append(preview);
    else if(preview.parentNode!==wrapper)wrapper.insertBefore(preview,panel);
    trading.draw(true);
    renderTradingChat();
    if(next==="chat"){unread=0;refreshBadges();renderChat(true);}else if(next==="friends")renderFriends(true);
    panel.focus({preventScroll:true});return true;
  }
  function openChat(){return open("chat");}
  function openFriends(){clearPeerFavorites();selectedPeer=null;activeTab="online";return open("friends");}
  function showPeer(peer){if(!enabled||!validCode(peer?.id)||peer.id===self?.id)return false;clearPeerFavorites();selectedPeer={id:peer.id,nickname:cleanName(peer.nickname)};activeTab="online";const opened=open("friends");if(opened)loadPeerFavorites(peer.id);return opened;}
  function close(){
    if(!mode)return;
    if(preview.parentNode!==wrapper)wrapper.insertBefore(preview,panel);
    search.placeholder="Say hello to the park";
    clearPeerFavorites();mode=null;trading.draw();delete wrapper.dataset.mode;panel.hidden=true;wrapper.classList.remove("is-open");chatBtn.setAttribute("aria-expanded","false");friendsBtn.setAttribute("aria-expanded","false");onClose();
    if(lastFocus?.isConnected&&(wrapper.contains(lastFocus)||rail.contains(lastFocus)))lastFocus.focus({preventScroll:true});
    lastFocus=null;
  }
  function setRooftopHost(next=null){
    if(rooftopHost===next)return;
    close();
    if(next&&!rooftopHost)priorRooftopInert=wrapper.inert;
    rooftopHost=next;
    wrapper.classList.toggle("vk-social-rooftop",!!next);
    if(next){wrapper.inert=false;rail.classList.remove("vk-social-dock");wrapper.prepend(rail);next.append(wrapper);context.children[1].textContent="Rooftop chat";}
    else{wrapper.inert=priorRooftopInert;if(dock){rail.classList.add("vk-social-dock");dock.append(rail);}host.append(wrapper);context.children[1].textContent="Zone chat";}
  }
  function setConnection(status={}){
    const next={state:typeof status.state==="string"?status.state:"offline",zone:typeof status.zone==="string"?status.zone:null};
    const changedRoom=chatConnection.zone!==next.zone;
    if(changedRoom){chatRevision++;pending.delete("chat");if(chatConnection.zone&&search.value){search.value="";chatNotice("You changed chat rooms. Type a new message for this zone.");}else if(!search.value)chatNotice("");}
    if(!changedRoom&&chatConnection.state==="online"&&next.state!=="online")chatNotice("Chat is disconnected or connecting. Your draft is kept.");
    if(!changedRoom&&chatConnection.state!=="online"&&next.state==="online"&&inlineFeedback.textContent.includes("disconnected"))chatNotice(search.value?"Connected. You can send your draft now.":"");
    chatConnection=next;trading.setOnline(next.state==="online");
    if(mode==="friends")renderFriends();refreshBadges();refreshChatInputs();
  }
  function setEnabled(value){
    const next=!!value;if(next===enabled)return;
    if(!next){revision++;close();trading.reset();self=null;peers=[];directory=[];messages=[];friends=[];latest.clear();started=false;unread=0;reports.clear();pending.clear();chatSignature=friendsSignature="";refreshBadges();search.value="";search.blur();chatRevision++;chatConnection={state:"connecting",zone:null};chatNotice("");addInput.value="";codeDisplay.value="";codeArea.open=false;selectedPeer=null;activeTab="online";refreshChatInputs();addButton.disabled=true;say("");}
    enabled=next;wrapper.hidden=!enabled;rail.hidden=!enabled;if(dock)dock.classList.toggle("vk-social-enabled",enabled);refreshChatInputs();
  }
  function setData(update={}){
    if(Object.hasOwn(update,"self")){
      if(self?.id&&self.id!==update.self?.id){const wasEnabled=enabled;setEnabled(false);if(wasEnabled)setEnabled(true);}
      self=update.self||null;
    }
    if(Array.isArray(update.peers))peers=update.peers.slice(0,100);
    if(Array.isArray(update.directory))directory=update.directory;
    if(Array.isArray(update.friends))friends=update.friends.slice(0,400);
    if(selectedPeer&&(!peers.some(p=>p.id===selectedPeer.id)||friends.some(f=>f.id===selectedPeer.id&&f.status==="blocked"))){clearPeerFavorites();peerUnavailable=true;}
    if(Array.isArray(update.messages)){
      messages=update.messages.slice(-80);const next=new Set(messages.map(m=>m.id));
      if(started&&mode!=="chat"&&(mode!=="trade"||trading.chat.hidden)){
        const blocked=new Set(friends.filter(f=>f.status==="blocked").map(f=>f.id));
        unread=Math.min(99,unread+messages.filter(m=>!latest.has(m.id)&&m.senderId!==self?.id&&!blocked.has(m.senderId)).length);
      }
      latest=next;started=true;
    }
    trading.setData(update);
    renderTradingChat();
    refreshBadges();if(mode==="chat")renderChat();if(mode==="friends")renderFriends();
  }
  const keyHandler=e=>{
    if(!mode)return;
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();return;}
    if(e.key==="Tab"){
      const controls=[...panel.querySelectorAll("button:not(:disabled),input:not(:disabled),select:not(:disabled),summary"),...(mode==="chat"?[search,submit].filter(n=>!n.disabled):[])].filter(n=>n.getClientRects().length);
      if(!controls.length)return;
      const first=controls[0],last=controls.at(-1);
      if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel)){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===panel)){e.preventDefault();first.focus();}
    }
  };
  wrapper.addEventListener("keydown",keyHandler);rail.addEventListener("keydown",keyHandler); // panel-specific, not global
  for(const type of ["pointerdown","pointerup","click","touchstart","touchmove","wheel"]){
    wrapper.addEventListener(type,e=>e.stopPropagation(),{passive:true});rail.addEventListener(type,e=>e.stopPropagation(),{passive:true});
  }
  return {setEnabled,setConnection,setData,refreshInventory:()=>trading.draw(),setRooftopHost,isTyping:()=>enabled&&document.activeElement===search,openFriends,openChat,showPeer,focusPeerMenu:()=>{if(mode==="friends")(friendList.querySelector(".vk-social-character-button:not(:disabled)")||panel).focus({preventScroll:true});},close,isOpen:()=>mode!==null,destroy(){close();setEnabled(false);viewport?.removeEventListener("resize",updateKeyboardInset);viewport?.removeEventListener("scroll",updateKeyboardInset);rail.remove();wrapper.remove();}};
}
