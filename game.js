const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true, adaptToDeviceRatio: true });
const ui = {
  coins: document.getElementById("coin-count"),
  panel: document.getElementById("panel-backdrop"),
  panelTitle: document.getElementById("panel-title"),
  panelContent: document.getElementById("panel-content"),
  toast: document.getElementById("toast")
};
const state = { mapZoom:0.7, coins: 250, discoveries: new Set(), pins: [], displayedPins: [], activePin: null, inventoryItems: [], purchased: false, ownedItems: [], activeShop: "emporium", nearStore: null, near: null, toastTimer: 0, moveX: 0, moveZ: 0, running: false, gateOpened: false, avatar: { name: "Park Guest", gender:"male", skin: "#d6a27e", hair: "#503a32", outfit: "#385b78", trousers: "#303b4a", hairStyle: "classic", outfitStyle: "adventurer" } };

// Initialise the character creator before constructing the 3D world.
// This keeps the selectors usable even if a scenery/graphics component fails.
const hairStyles=["classic","long","bun","spiky","curly"];
const outfitStyles=["adventurer","royal","classic"];
const avatarPalettes={skin:["#f1c7a5","#d6a27e","#a96f4f","#70452f"],hair:["#241b18","#503a32","#a8753e","#d8c18a","#8b929c"],outfit:["#385b78","#7b3541","#3e704d","#6b548b","#d0a64c","#252b36"],trousers:["#303b4a","#51433a","#263d36","#343044"]};
const avatarColourNames={
 skin:{"#f1c7a5":"Porcelain","#d6a27e":"Warm Beige","#a96f4f":"Golden Tan","#70452f":"Deep Brown"},
 hair:{"#241b18":"Midnight Black","#503a32":"Espresso Brown","#a8753e":"Chestnut","#d8c18a":"Honey Blonde","#8b929c":"Silver Grey"},
 outfit:{"#385b78":"Royal Blue","#7b3541":"Burgundy","#3e704d":"Forest Green","#6b548b":"Amethyst","#d0a64c":"Golden Yellow","#252b36":"Midnight Navy"},
 trousers:{"#303b4a":"Charcoal","#51433a":"Cocoa Brown","#263d36":"Forest Green","#343044":"Plum"}
};
function setupCharacterCreator(){
  const creator=document.getElementById("character-creator");
  const touchControls=document.getElementById("touch-controls");
  const configs=[["creator-gender","gender",["male","female"]],["creator-skin","skin",avatarPalettes.skin],["creator-hair","hair",avatarPalettes.hair],["creator-outfit","outfit",avatarPalettes.outfit],["creator-trousers","trousers",avatarPalettes.trousers],["creator-hair-style","hairStyle",hairStyles],["creator-outfit-style","outfitStyle",outfitStyles]];
  configs.forEach(([id,key,values])=>{
    const select=document.getElementById(id);
    if(!select)return;
    select.innerHTML=values.map(v=>'<option value="'+v+'">'+(v.startsWith("#")?(avatarColourNames[key]?.[v]||v.toUpperCase()):v.charAt(0).toUpperCase()+v.slice(1))+'</option>').join("");
    select.value=state.avatar[key];
    select.addEventListener("change",()=>{state.avatar[key]=select.value;applyAvatarAppearance();});
  });
  document.getElementById("creator-name").value=state.avatar.name;
  const continueButton=document.getElementById("create-character");
  continueButton.addEventListener("click",()=>{
    state.avatar.name=document.getElementById("creator-name").value.trim().slice(0,18)||"Park Guest";
    saveAvatar();
    try{localStorage.setItem("vk-avatar-creator-v03","done");}catch(_){}
    creator.classList.add("hidden");
    touchControls?.classList.remove("hidden");
    showToast("Welcome, "+state.avatar.name+"!");
  });
  creator.classList.add("hidden");
  touchControls?.classList.add("hidden");
  const splash=document.getElementById("splash-screen");
  document.getElementById("click-to-play")?.addEventListener("click",()=>{
    splash?.classList.add("splash-dismissed");
    window.setTimeout(()=>splash?.classList.add("hidden"),650);
    creator.classList.remove("hidden");
  });
}
try{const saved=JSON.parse(localStorage.getItem("vk-avatar")||"null");if(saved){for(const key of Object.keys(state.avatar)){if(key==="name"&&typeof saved[key]==="string")state.avatar[key]=saved[key].slice(0,18);else if(key==="gender"&&["male","female"].includes(saved[key]))state.avatar[key]=saved[key];else if(key==="hairStyle"&&hairStyles.includes(saved[key]))state.avatar[key]=saved[key];else if(key==="outfitStyle"&&outfitStyles.includes(saved[key]))state.avatar[key]=saved[key];else if(avatarPalettes[key]?.includes(saved[key]))state.avatar[key]=saved[key];}}}catch(_){}
setupCharacterCreator();

const pinCatalog={
 "castle-pin":{id:"castle-pin",name:"Sleeping Beauty Castle",subtitle:"Disneyland Paris · Park Icon",series:"Park Icons",rarity:"Open Edition",glyph:"🏰",shape:"shield",colors:["#f8dc91","#b67b35","#3e6a9d"],tradeable:true,release:"Core Collection"},
 "cafe-pin":{id:"cafe-pin",name:"Café Belle",subtitle:"Main Street · Dining",series:"Main Street Memories",rarity:"Open Edition",glyph:"☕",shape:"round",colors:["#f4d28b","#a95b43","#f8e8c7"],tradeable:true,release:"Core Collection"},
 "arcade-pin":{id:"arcade-pin",name:"Discovery Arcade",subtitle:"Main Street · Attraction",series:"Main Street Memories",rarity:"Limited Release",glyph:"🎠",shape:"star",colors:["#f8d77d","#9a4f63","#4d6598"],tradeable:true,release:"Launch Celebration"},
 "gifts-pin":{id:"gifts-pin",name:"Castle Gifts",subtitle:"Castle Courtyard · Souvenir",series:"Park Icons",rarity:"Open Edition",glyph:"🎁",shape:"shield",colors:["#f2d18a","#8c3f4d","#d7aa58"],tradeable:true,release:"Core Collection"},
 "bakery-pin":{id:"bakery-pin",name:"Market Street Bakery",subtitle:"Main Street · Dining",series:"Main Street Memories",rarity:"Open Edition",glyph:"🥐",shape:"round",colors:["#f5d38a","#9b6241","#f7e6c7"],tradeable:true,release:"Core Collection"},
 "mouse-icon-pin":{id:"mouse-icon-pin",name:"Classic Mouse Icon",subtitle:"Character Collection · A timeless friend",series:"Character Classics",rarity:"Limited Edition",glyph:"🐭",shape:"round",colors:["#f7d77c","#b43d42","#202b42"],tradeable:true,release:"Character Classics"},
 "fireworks-pin":{id:"fireworks-pin",name:"Castle Fireworks",subtitle:"Night-time Spectacular · Park Event",series:"Park Icons",rarity:"Limited Edition",glyph:"🎆",shape:"star",colors:["#f5d77f","#5b69a8","#263a6a"],tradeable:true,release:"Night-time Collection"},
 "halloween-pin":{id:"halloween-pin",name:"Not-So-Spooky Castle",subtitle:"Halloween at the Kingdom",series:"Seasonal Celebrations",rarity:"Seasonal",glyph:"🎃",shape:"shield",colors:["#f5b35b","#743d83","#25223c"],tradeable:true,release:"Halloween"},
 "winter-pin":{id:"winter-pin",name:"Enchanted Winter Main Street",subtitle:"Winter Celebration",series:"Seasonal Celebrations",rarity:"Seasonal",glyph:"❄️",shape:"star",colors:["#e7f4ff","#5487bd","#d7b76d"],tradeable:true,release:"Winter"}
};
function pinById(id){return pinCatalog[id]||null;}
function pinArtwork(pin,size=""){
 const c=pin.colors||["#f5d58c","#a34b50","#263c60"];
 const id=pin.id;
 const shapes={
  star:"M50 3 L61 35 L96 36 L68 57 L78 94 L50 73 L22 94 L32 57 L4 36 L39 35 Z",
  shield:"M50 4 L89 18 L85 62 Q78 84 50 97 Q22 84 15 62 L11 18 Z",
  round:"M50 4 C76 4 96 24 96 50 C96 76 76 96 50 96 C24 96 4 76 4 50 C4 24 24 4 50 4 Z"
 };
 const silhouette=shapes[pin.shape]||shapes.round;
 let art="";
 switch(id){
  case "castle-pin":
   art='<path d="M25 69V49L33 49V34L41 34V48H46V25L50 14L55 25V48H60V34H68V49H76V69Z" fill="#f5e8c9" stroke="#8b5d35" stroke-width="2"/><path d="M22 70H79V78H22Z" fill="#d6b46b" stroke="#8b5d35" stroke-width="2"/><path d="M40 78V61Q50 47 60 61V78" fill="#355b87" stroke="#8b5d35" stroke-width="2"/><path d="M48 14V7H53V14M31 34V27H36V34M65 34V27H70V34" fill="#c94e59" stroke="#8b5d35" stroke-width="1.5"/><path d="M50 9L55 12L50 15Z" fill="#f7d98a"/>';
   break;
  case "cafe-pin":
   art='<path d="M27 37H66V64Q64 75 48 75H43Q29 73 27 64Z" fill="#fff0d2" stroke="#8c503b" stroke-width="3"/><path d="M66 43H75Q84 45 79 57Q76 63 66 61" fill="none" stroke="#fff0d2" stroke-width="6"/><path d="M32 33Q38 25 44 33Q50 25 56 33Q62 25 68 33" fill="none" stroke="#fff0d2" stroke-width="3" stroke-linecap="round"/><path d="M39 48Q47 42 55 48M47 48V61" fill="none" stroke="#b66b50" stroke-width="2.5" stroke-linecap="round"/><path d="M24 79H76" stroke="#f6d98f" stroke-width="4" stroke-linecap="round"/>';
   break;
  case "arcade-pin":
   art='<path d="M24 68V39Q50 10 76 39V68Z" fill="#f4d9a0" stroke="#80513d" stroke-width="3"/><path d="M31 67V42Q50 21 69 42V67Z" fill="#5c719e" stroke="#f9e7bd" stroke-width="2"/><path d="M38 67V46Q50 33 62 46V67Z" fill="#d9a85d" stroke="#f9e7bd" stroke-width="2"/><path d="M21 39H79M27 31L50 17L73 31" fill="none" stroke="#f8e6bd" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="52" r="5" fill="#fff0c5"/>';
   break;
  case "gifts-pin":
   art='<path d="M25 43H75V76H25Z" fill="#b94d58" stroke="#f5d995" stroke-width="3"/><path d="M21 36H79V47H21Z" fill="#e7c16e" stroke="#80512f" stroke-width="2"/><path d="M46 36V76H54V36Z" fill="#f8e8bb"/><path d="M50 36Q28 33 34 22Q43 14 50 36Q57 14 66 22Q72 33 50 36Z" fill="#f5d78c" stroke="#8e5c35" stroke-width="2"/><path d="M30 80H70" stroke="#f5d78c" stroke-width="3" stroke-linecap="round"/>';
   break;
  case "bakery-pin":
   art='<path d="M23 67Q18 54 31 48Q28 34 43 34Q51 23 61 35Q76 34 75 49Q86 57 75 68Q62 81 43 74Q29 78 23 67Z" fill="#e6a85c" stroke="#7d4c32" stroke-width="3"/><path d="M34 44Q42 48 40 61M48 36Q57 46 54 68M64 42Q70 51 65 64" fill="none" stroke="#fff0c9" stroke-width="4" stroke-linecap="round"/>';
   break;
  case "mouse-icon-pin":
   art='<circle cx="35" cy="35" r="16" fill="#222b3e" stroke="#f6d88c" stroke-width="3"/><circle cx="65" cy="35" r="16" fill="#222b3e" stroke="#f6d88c" stroke-width="3"/><circle cx="50" cy="59" r="25" fill="#222b3e" stroke="#f6d88c" stroke-width="3"/><ellipse cx="50" cy="65" rx="14" ry="10" fill="#f7e8c8"/><circle cx="43" cy="54" r="2.5" fill="#fff"/><circle cx="57" cy="54" r="2.5" fill="#fff"/><ellipse cx="50" cy="62" rx="4" ry="3" fill="#d65a62"/><path d="M43 72Q50 78 57 72" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
   break;
  case "fireworks-pin":
   art='<circle cx="50" cy="61" r="12" fill="#f6d98b"/><path d="M50 16V38M50 84V94M16 50H38M62 50H84M26 26L41 41M59 59L74 74M74 26L59 41M41 59L26 74" stroke="#fff0bc" stroke-width="4" stroke-linecap="round"/><path d="M50 25L54 39L68 32L61 46L77 50L61 54L68 68L54 61L50 77L46 61L32 68L39 54L23 50L39 46L32 32L46 39Z" fill="#7fa5d9" stroke="#f3d68a" stroke-width="1.5"/><circle cx="50" cy="50" r="5" fill="#fff6d7"/>';
   break;
  case "halloween-pin":
   art='<path d="M25 68V49L34 49V35L42 35V49H46V28L50 18L55 28V49H60V35H68V49H76V68Z" fill="#e7c9a0" stroke="#57345e" stroke-width="2"/><path d="M50 73C31 73 28 54 39 49Q50 42 61 49Q72 55 63 69Q58 75 50 73Z" fill="#ef9b45" stroke="#613a5b" stroke-width="2"/><path d="M50 45L54 39L58 45Z" fill="#547343"/><path d="M43 57L48 60L43 63ZM57 57L62 60L57 63Z" fill="#392a42"/>';
   break;
  case "winter-pin":
   art='<path d="M25 69V50L34 50V36L42 36V50H46V28L50 17L55 28V50H60V36H68V50H76V69Z" fill="#f1f5f7" stroke="#527ca7" stroke-width="2"/><path d="M21 72H79" stroke="#d6ecfa" stroke-width="5" stroke-linecap="round"/><path d="M50 18V8M50 8L45 13M50 8L55 13M50 42V31M50 31L45 36M50 31L55 36" stroke="#8cc5e8" stroke-width="2.5" stroke-linecap="round"/><circle cx="30" cy="28" r="3" fill="#fff"/><circle cx="72" cy="25" r="3" fill="#fff"/>';
   break;
 }
 const grad="pin-metal-"+id, enamel="pin-enamel-"+id;
 return '<div class="pin-art '+size+'"><svg viewBox="0 0 100 100" role="img" aria-label="'+pin.name+' collectible enamel badge"><defs><linearGradient id="'+grad+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff9d9"/><stop offset=".22" stop-color="#c28a3d"/><stop offset=".42" stop-color="#fff0b0"/><stop offset=".72" stop-color="#9b642b"/><stop offset="1" stop-color="#f7d98b"/></linearGradient><linearGradient id="'+enamel+'" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="'+c[0]+'"/><stop offset=".58" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></linearGradient><clipPath id="clip-'+id+'"><path d="'+silhouette+'"/></clipPath></defs><path d="'+silhouette+'" fill="#050b14" transform="translate(0 3)"/><path d="'+silhouette+'" fill="url(#'+grad+')" stroke="#fff2c1" stroke-width="2.5"/><path d="'+silhouette+'" fill="url(#'+enamel+')" stroke="#80572d" stroke-width="1.5" transform="translate(0 0) scale(.86) translate(8 8)"/><g clip-path="url(#clip-'+id+')">'+art+'<path d="M10 20Q38 1 73 15" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/></g><path d="'+silhouette+'" fill="none" stroke="#fff8d9" stroke-opacity=".7" stroke-width="1.2" transform="translate(0 0) scale(.94) translate(3 3)"/><circle cx="50" cy="50" r="2.2" fill="#fff1bd"/></svg></div>';
}
const keys = new Set();
const mat = (scene, name, color, roughness = 0.8) => {
  const m = new BABYLON.StandardMaterial(name, scene);
  m.diffuseColor = BABYLON.Color3.FromHexString(color);
  m.specularColor = new BABYLON.Color3(0.12,0.12,0.12);
  m.roughness = roughness;
  return m;
};

// 0.6 — procedural surface maps add masonry, paving, slate and plaster detail.
function surfaceMap(scene,name,base,kind,repeatU=2,repeatV=2){
  const tex=new BABYLON.DynamicTexture(name,{width:512,height:512},scene,false);
  const c=tex.getContext(); c.fillStyle=base; c.fillRect(0,0,512,512);
  const seeded=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
  if(kind==="brick"||kind==="stone"){
    const row=kind==="brick"?64:86,cell=kind==="brick"?128:104;
    for(let y=0;y<512;y+=row)for(let x=-cell;x<512+cell;x+=cell){
      const offset=(Math.floor(y/row)%2)*cell/2,n=seeded(x,y);
      c.fillStyle="rgba(255,255,255,"+(.025+n*.035)+")";c.fillRect(x+offset+3,y+3,cell-6,row-6);
      c.strokeStyle="rgba(45,35,28,.22)";c.lineWidth=4;c.strokeRect(x+offset+2,y+2,cell-4,row-4);
    }
  }else if(kind==="paving"){
    for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=96){
      const n=seeded(x,y);c.fillStyle="rgba(255,255,255,"+(.025+n*.035)+")";
      c.fillRect(x+3+(Math.floor(y/64)%2)*18,y+3,90,58);
      c.strokeStyle="rgba(75,65,52,.2)";c.lineWidth=3;c.strokeRect(x+2+(Math.floor(y/64)%2)*18,y+2,92,60);
    }
  }else if(kind==="roof"){
    for(let y=0;y<512;y+=42)for(let x=-40;x<560;x+=64){
      const ox=(Math.floor(y/42)%2)*32,n=seeded(x,y);
      c.fillStyle="rgba(255,255,255,"+(.04+n*.07)+")";c.beginPath();c.roundRect(x+ox+2,y+2,60,40,8);c.fill();
      c.strokeStyle="rgba(12,22,40,.28)";c.lineWidth=3;c.stroke();
    }
  }else{
    for(let i=0;i<1800;i++){
      const x=seeded(i,7)*512,y=seeded(i,19)*512,a=.025+seeded(i,29)*.09;
      c.fillStyle="rgba(255,255,255,"+a+")";c.fillRect(x,y,1+seeded(i,41)*3,1+seeded(i,53)*3);
    }
  }
  tex.update();tex.wrapU=BABYLON.Texture.WRAP_ADDRESSMODE;tex.wrapV=BABYLON.Texture.WRAP_ADDRESSMODE;
  tex.uScale=repeatU;tex.vScale=repeatV;return tex;
}
function applySurface(material,scene,name,base,kind,u=2,v=2){
  material.diffuseTexture=surfaceMap(scene,name,base,kind,u,v);
  material.specularColor=new BABYLON.Color3(.18,.17,.15);material.specularPower=48;return material;
}

function createDetailedAvatar(scene,player){
  const mm=(n,c)=>mat(scene,"avatar-"+n,c);
  const skin=mm("skin","#d6a27e"),hair=mm("hair","#503a32"),outfit=mm("outfit","#385b78"),trousers=mm("trousers","#303b4a"),shoe=mm("shoe","#242a34"),sole=mm("sole","#171d27"),gold=mm("trim","#d6ad58"),shirt=mm("shirt","#f3e7d1"),white=mm("eye-white","#fffaf0"),iris=mm("iris","#6a8a91"),pupil=mm("pupil","#202b3b"),brow=mm("brow","#49352e"),lip=mm("mouth","#8e4f4b");
  const sph=(n,x,y,z,sx,sy,sz,m,seg=20,parent=player)=>{const o=BABYLON.MeshBuilder.CreateSphere("avatar-"+n,{diameter:1,segments:seg},scene);o.position.set(x,y,z);o.scaling.set(sx,sy,sz);o.material=m;o.parent=parent;return o;};
  const bx=(n,x,y,z,w,h,d,m,parent=player)=>{const o=BABYLON.MeshBuilder.CreateBox("avatar-"+n,{width:w,height:h,depth:d},scene);o.position.set(x,y,z);o.material=m;o.parent=parent;return o;};
  const cap=(n,parent,x,y,z,h,r,m)=>{const o=BABYLON.MeshBuilder.CreateCapsule("avatar-"+n,{height:h,radius:r,tessellation:18},scene);o.position.set(x,y,z);o.material=m;o.parent=parent;return o;};
  const body=cap("tailored-jacket",player,0,1.53,0,1.3,.39,outfit);body.scaling.x=.94;body.scaling.z=.84;
  const waist=sph("waist",0,1.13,0,.68,.48,.58,outfit),hips=sph("hips",0,.91,0,.76,.48,.59,trousers);
  const neck=cap("neck",player,0,2.23,0,.34,.17,skin);
  const head=sph("head",0,2.72,.015,.78,.91,.72,skin,28);
  const ears=[sph("ear-left",-.39,2.7,0,.2,.25,.13,skin),sph("ear-right",.39,2.7,0,.2,.25,.13,skin)];
  sph("nose",0,2.57,.365,.13,.18,.12,skin,16);
  for(const x of [-.16,.16]){
    sph("eye-white",x,2.76,.337,.145,.19,.075,white);
    sph("iris",x,2.755,.402,.083,.11,.035,iris,16);
    sph("pupil",x,2.755,.43,.043,.065,.022,pupil,12);
    sph("eye-glint",x-.018,2.79,.449,.025,.03,.012,white,10);
    const b=bx("eyebrow",x,2.91,.365,.19,.045,.055,brow);b.rotation.z=x<0?-.12:.12;
  }
  const smile=BABYLON.MeshBuilder.CreateTube("avatar-smile",{path:[new BABYLON.Vector3(-.105,2.43,.342),new BABYLON.Vector3(0,2.405,.37),new BABYLON.Vector3(.105,2.43,.342)],radius:.018,tessellation:8},scene);smile.material=lip;smile.parent=player;
  const hairCap=sph("hair-cap",0,3.03,-.015,.83,.46,.76,hair,24),fringe=sph("hair-fringe",0,2.91,.31,.48,.2,.22,hair);
  const sides=[sph("hair-left",-.36,2.69,.08,.2,.47,.24,hair),sph("hair-right",.36,2.69,.08,.2,.47,.24,hair)];
  const bun=sph("hair-bun",0,3.22,-.35,.24,.25,.24,hair);
  const longHair=[sph("long-hair-left",-.37,2.37,-.08,.22,.65,.24,hair),sph("long-hair-right",.37,2.37,-.08,.22,.65,.24,hair)];
  const curls=[];for(let r=0;r<2;r++)for(let c=0;c<5;c++)curls.push(sph("curl",(c-2)*.17,3.12-(r*.11),r? .18:-.13,.15,.16,.15,hair,12));
  const spikes=[];for(let n=0;n<7;n++){const a=n/7*Math.PI*2,o=BABYLON.MeshBuilder.CreateCylinder("avatar-hair-spike",{height:.34,diameterTop:.015,diameterBottom:.19,tessellation:10},scene);o.position.set(Math.cos(a)*.28,3.28,Math.sin(a)*.23);o.rotation.z=Math.cos(a)*-.48;o.rotation.x=Math.sin(a)*.48;o.material=hair;o.parent=player;spikes.push(o);}
  const armPivots=[],arms=[],shoulderParts=[],skinParts=[neck,...ears];
  for(const side of [-1,1]){
    const pivot=new BABYLON.TransformNode("avatar-arm-pivot",scene);pivot.position.set(side*.5,1.96,0);pivot.parent=player;armPivots.push(pivot);
    shoulderParts.push(sph("shoulder",side*.52,1.94,0,.39,.4,.4,outfit));
    cap("upper-arm",pivot,0,-.29,0,.66,.145,outfit);
    sph("elbow",side*.5,1.37,0,.25,.25,.25,outfit);
    cap("forearm",pivot,0,-.78,.015,.58,.12,outfit);
    bx("cuff",0,-1.02,.015,.27,.1,.27,gold);
    const hand=sph("hand",0,-1.18,.04,.25,.27,.2,skin,16,pivot);skinParts.push(hand);
    for(let f=0;f<4;f++)skinParts.push(cap("finger-"+f,pivot,(f-1.5)*.052,-1.31,.075,.16,.035,skin));
    arms.push(pivot);
  }
  const legPivots=[],legs=[],shoes=[];
  for(const side of [-1,1]){
    const pivot=new BABYLON.TransformNode("avatar-leg-pivot",scene);pivot.position.set(side*.2,1.22,0);pivot.parent=player;legPivots.push(pivot);
    legs.push(cap("thigh",pivot,0,-.32,0,.72,.17,trousers),cap("calf",pivot,0,-.79,.015,.64,.135,trousers),cap("ankle",pivot,0,-1.1,.035,.25,.12,trousers));
    legs.push(sph("knee",side*.2,.56,.015,.29,.28,.3,trousers));
    shoes.push(sph("shoe-upper",0,-1.11,.15,.34,.2,.53,shoe,18,pivot));
    bx("shoe-sole",0,-1.205,.16,.36,.075,.56,sole,pivot);
    sph("shoe-toe",0,-1.11,.34,.29,.15,.22,shoe,16,pivot);
  }
  bx("shirt-front",0,1.58,.326,.28,.72,.035,shirt);bx("jacket-placket",0,1.57,.36,.055,.72,.035,gold);
  for(const y of [1.78,1.57,1.36])sph("jacket-button",.055,y,.386,.045,.045,.025,gold,10);
  bx("jacket-pocket",.23,1.47,.34,.2,.19,.045,outfit);bx("pocket-trim",.23,1.57,.37,.22,.035,.025,gold);
  bx("belt",0,1.03,.3,.68,.12,.08,gold);bx("belt-buckle",0,1.03,.35,.13,.13,.045,shirt);
  const collar=[bx("collar-left",-.13,2.08,.27,.24,.18,.1,shirt),bx("collar-right",.13,2.08,.27,.24,.18,.1,shirt)];
  const cape=bx("royal-cape",0,1.38,-.43,.95,1.45,.13,mm("cape","#8b3545"));const capeHem=bx("cape-hem",0,.66,-.43,.96,.09,.15,gold);
  const sash=bx("adventurer-sash",.23,1.46,.38,.16,1.05,.08,gold);sash.rotation.z=-.18;
  const stripe=bx("classic-stripe",0,1.45,.37,.65,.13,.035,shirt);
  const nameTagTexture=new BABYLON.DynamicTexture("avatar-name-tag-texture",{width:512,height:128},scene,false);nameTagTexture.uScale=-1;nameTagTexture.uOffset=1;nameTagTexture.drawText(state.avatar.name||"Park Guest",null,82,"bold 48px Arial","#fff5df","#182438",true);
  const nameTag=BABYLON.MeshBuilder.CreatePlane("avatar-name-tag",{width:2.8,height:.55},scene);nameTag.position.y=3.8;nameTag.parent=player;nameTag.isVisible=false;
  const nameTagMaterial=new BABYLON.StandardMaterial("avatar-name-tag-material",scene);nameTagMaterial.diffuseTexture=nameTagTexture;nameTagMaterial.emissiveColor=new BABYLON.Color3(.55,.55,.55);nameTagMaterial.backFaceCulling=false;nameTag.material=nameTagMaterial;
  return {body,head,hair:hairCap,legs,arms:armPivots,hairBun:bun,hairLocks:longHair,cape,capeHem,sash,collar:collar[0],collarParts:collar,nameTagTexture,skinParts:[...skinParts,nose],legPivots,armPivots,shoulderParts,
    waist,hips,hairStyleParts:{bun:[bun],long:longHair,curly:curls,spiky:spikes},alwaysHair:[hairCap,fringe,...sides],outfitDetails:[stripe]};
}

function makeScene() {
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.67,0.79,0.87,1);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.0028;
  scene.fogColor = new BABYLON.Color3(0.67,0.79,0.87);
  const hemi = new BABYLON.HemisphericLight("sky-light", new BABYLON.Vector3(0,1,0), scene);
  hemi.intensity = 0.85;
  const sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.45,-1,0.3), scene);
  sun.position = new BABYLON.Vector3(35,55,-25); sun.intensity = 1.15;
  // 0.4 visual pass: directional shadows and warmer, more dimensional daylight.
  const shadows = new BABYLON.ShadowGenerator(1024, sun);
  shadows.usePercentageCloserFiltering = true;
  shadows.filteringQuality = BABYLON.ShadowGenerator.QUALITY_MEDIUM;
  shadows.bias = 0.0005;
  shadows.normalBias = 0.025;
  scene.imageProcessingConfiguration.toneMappingEnabled = true;
  scene.imageProcessingConfiguration.toneMappingType = BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;
  scene.imageProcessingConfiguration.exposure = 1.05;
  scene.imageProcessingConfiguration.contrast = 1.12;
  const grass = mat(scene,"grass","#64866a"), paving = mat(scene,"paving","#c9c0ad"), stone = mat(scene,"castle-stone","#e8d9b8"), roof = mat(scene,"castle-roof","#3c527b"), roofLight = mat(scene,"roof-light","#536a91"), red = mat(scene,"shop-red","#9d5144"), cream = mat(scene,"shop-cream","#f0dfbd"), dark = mat(scene,"dark-wood","#503a32"), gold = mat(scene,"gold","#d6ad58"), skin = mat(scene,"avatar-skin","#d6a27e"), coat = mat(scene,"avatar-coat","#385b78");
  applySurface(grass,scene,"surface-grass","#64866a","grain",9,9);
  applySurface(paving,scene,"surface-mainstreet-stone","#c9c0ad","paving",5,9);
  applySurface(stone,scene,"surface-castle-limestone","#e8d9b8","stone",3,3);
  applySurface(roof,scene,"surface-blue-slate","#3c527b","roof",3,3);
  applySurface(roofLight,scene,"surface-light-slate","#536a91","roof",3,3);
  applySurface(red,scene,"surface-painted-red","#9d5144","grain",2,2);
  applySurface(cream,scene,"surface-painted-cream","#f0dfbd","grain",2,2);
  const ground = BABYLON.MeshBuilder.CreateGround("park-ground",{width:220,height:220},scene); ground.material=grass;
  const plaza = BABYLON.MeshBuilder.CreateGround("plaza",{width:54,height:62},scene); plaza.position.y=.025; plaza.material=paving;
  const path = BABYLON.MeshBuilder.CreateGround("main-street",{width:22,height:112},scene); path.position.set(0,.04,38); path.material=paving;
  // Stone kerbs define the edges of the Main Street promenade.
  const kerbMat=applySurface(mat(scene,"street-kerb","#9c927f"),scene,"street-kerb-texture","#9c927f","stone",2,8);
  for(const side of [-1,1]){
    const kerb=BABYLON.MeshBuilder.CreateBox("main-street-kerb",{width:.55,height:.22,depth:108},scene);
    kerb.position.set(side*11.25,.13,38);kerb.material=kerbMat;
  }
  const hubLeaves=mat(scene,"hub-shrubs","#3d704d");
  try{
  {
  // Arrival Hub — a broad, welcoming courtyard and the start of the arrival sequence.
  const hubIron=mat(scene,"hub-iron","#263d42"),hubBorder=mat(scene,"hub-border","#b6a17c"),hubBlue=mat(scene,"hub-blue","#344d68");
  const hubOuter=BABYLON.MeshBuilder.CreateGround("arrival-hub-outer-court",{width:88,height:66},scene);hubOuter.position.set(0,.018,112);hubOuter.material=grass;
  const arrivalHubSurface=BABYLON.MeshBuilder.CreateGround("arrival-hub",{width:78,height:58},scene);arrivalHubSurface.position.set(0,.035,112);arrivalHubSurface.material=paving;
  const hubInset=BABYLON.MeshBuilder.CreateGround("arrival-hub-inner-stone",{width:72,height:52},scene);hubInset.position.set(0,.045,112);hubInset.material=applySurface(mat(scene,"esplanade-cut-stone","#c9c0ad"),scene,"esplanade-cut-stone-joints","#c9c0ad","paving",11,8);
  // A large, tiered central fountain anchors the hub.
  const fountainBase=BABYLON.MeshBuilder.CreateCylinder("hub-fountain-base",{height:1,diameter:14,tessellation:48},scene);fountainBase.position.set(0,.52,112);fountainBase.material=hubBorder;
  const fountainRim=BABYLON.MeshBuilder.CreateCylinder("hub-fountain-rim",{height:.55,diameter:12.2,tessellation:48},scene);fountainRim.position.set(0,1.25,112);fountainRim.material=gold;
  const fountainBowl=BABYLON.MeshBuilder.CreateCylinder("hub-fountain-bowl",{height:.65,diameter:11.4,tessellation:48},scene);fountainBowl.position.set(0,1.52,112);fountainBowl.material=hubBlue;
  const fountainWater=mat(scene,"fountain-water","#6eabc0");fountainWater.alpha=.84;
  const water=BABYLON.MeshBuilder.CreateCylinder("fountain-water",{height:.09,diameter:10.2,tessellation:48},scene);water.position.set(0,1.88,112);water.material=fountainWater;
  const fountainStem=BABYLON.MeshBuilder.CreateCylinder("fountain-stem",{height:2.3,diameter:.48,tessellation:16},scene);fountainStem.position.set(0,3.02,112);fountainStem.material=hubBorder;
  const fountainJet=BABYLON.MeshBuilder.CreateCylinder("fountain-jet",{height:2.4,diameter:.2,tessellation:12},scene);fountainJet.position.set(0,3.65,112);fountainJet.material=gold;
  const fountainTop=BABYLON.MeshBuilder.CreateSphere("fountain-top",{diameter:1.25,segments:16},scene);fountainTop.position.set(0,4.45,112);fountainTop.material=gold;
   // 0.7 Esplanade art pass: richer stonework, ornamental planting and architectural lighting.
   const hubFoliageLight=mat(scene,"esplanade-foliage-light","#527c50");
   const hubFoliageDark=mat(scene,"esplanade-foliage-dark","#294f3c");
   const hubFlowerPink=mat(scene,"esplanade-flower-pink","#d66f91");
   const hubFlowerCream=mat(scene,"esplanade-flower-cream","#f4e6c7");
   const hubFlowerGold=mat(scene,"esplanade-flower-gold","#e6bd61");
   const hubFlowerCentre=mat(scene,"esplanade-flower-centre","#9a6737");
   const hubBronze=mat(scene,"esplanade-bronze","#80603a");
   const hubWaterHighlight=mat(scene,"esplanade-water-highlight","#b9e4e9");
   hubWaterHighlight.alpha=.68;
   function hubFlower(x,z,scale=1,colour=hubFlowerPink){
     const stem=BABYLON.MeshBuilder.CreateCylinder("esplanade-flower-stem",{height:.72*scale,diameter:.055*scale,tessellation:6},scene);
     stem.position.set(x,.52*scale,z);stem.material=hubFoliageDark;
     const leaf=BABYLON.MeshBuilder.CreateSphere("esplanade-flower-leaf",{diameter:.42*scale,segments:7},scene);
     leaf.position.set(x+.18*scale,.48*scale,z);leaf.scaling.set(1.5,.28,.55);leaf.rotation.z=-.28;leaf.material=hubFoliageLight;
     for(let p=0;p<5;p++){
       const a=p*Math.PI*2/5;
       const petal=BABYLON.MeshBuilder.CreateSphere("esplanade-flower-petal",{diameter:.3*scale,segments:7},scene);
       petal.position.set(x+Math.cos(a)*.19*scale,.91*scale,z+Math.sin(a)*.19*scale);
       petal.scaling.set(1,.55,.72);petal.material=colour;
     }
     const centre=BABYLON.MeshBuilder.CreateSphere("esplanade-flower-centre",{diameter:.16*scale,segments:7},scene);
     centre.position.set(x,.94*scale,z);centre.material=hubFlowerCentre;
   }
   function hubTopiary(x,z,scale=1){
     const shapes=[[0,.85,1.8],[0,2.05,1.45],[0,3.05,1.05]];
     shapes.forEach(([ox,y,d],n)=>{
       const crown=BABYLON.MeshBuilder.CreateIcoSphere("esplanade-clipped-topiary",{radius:d*.5, subdivisions:2},scene);
       crown.position.set(x+ox,y*scale,z);crown.scaling.y=1.08;crown.material=n===1?hubFoliageLight:hubLeaves;
     });
     const trunk=BABYLON.MeshBuilder.CreateCylinder("esplanade-topiary-trunk",{height:1.05*scale,diameter:.38*scale,tessellation:8},scene);
     trunk.position.set(x,.52*scale,z);trunk.material=dark;
   }
   // Circular stone and brass inlay gives the fountain a designed architectural setting.
   for(const radius of [8.2,8.55,9.35,9.62]){
     const ring=BABYLON.MeshBuilder.CreateTorus("fountain-plaza-inlay",{diameter:radius*2,thickness:radius===8.55||radius===9.62?.12:.075,tessellation:72},scene);
     ring.position.set(0,.105,112);ring.rotation.x=Math.PI/2;ring.material=radius===8.55||radius===9.62?hubBronze:hubBorder;
   }
   for(let n=0;n<20;n++){
     const a=n*Math.PI*2/20;
     const tile=BABYLON.MeshBuilder.CreateBox("fountain-radial-paving-detail",{width:.16,height:.025,depth:.62},scene);
     tile.position.set(Math.sin(a)*10.45,.105,112+Math.cos(a)*10.45);tile.rotation.y=a;tile.material=hubBorder;
   }
   // Fine water highlights and a more ornate fountain crown.
   const fountainCrown=BABYLON.MeshBuilder.CreateTorus("fountain-crown-ring",{diameter:2.15,thickness:.16,tessellation:32},scene);
   fountainCrown.position.set(0,4.18,112);fountainCrown.material=hubBronze;
   for(let n=0;n<8;n++){
     const a=n*Math.PI/4;
     const spout=BABYLON.MeshBuilder.CreateSphere("fountain-spout",{diameter:.24,segments:8},scene);
     spout.position.set(Math.sin(a)*4.9,1.96,112+Math.cos(a)*4.9);spout.material=hubWaterHighlight;
   }
   // Formal flower borders and clipped topiary replace the impression of bare, empty planters.
   for(const side of [-1,1]){
     for(const z of [94,130])hubTopiary(side*34,z,.9);
     for(const z of [58,68,78])hubTopiary(side*29,z,.82);
   }
   for(let n=0;n<18;n++){
     const a=n*Math.PI*2/18;
     hubFlower(Math.sin(a)*8.8,112+Math.cos(a)*8.8,.8,n%3===0?hubFlowerCream:n%2?hubFlowerPink:hubFlowerGold);
   }
   // Brass lanterns, stone plinth details and wall sconces add scale to the enclosed Esplanade.
   const sconceGlass=mat(scene,"esplanade-sconce-glass","#f5d99b");
   sconceGlass.emissiveColor=new BABYLON.Color3(.42,.29,.12);
   for(const side of [-1,1])for(const z of [68,91,114,137]){
     const bracket=BABYLON.MeshBuilder.CreateBox("esplanade-wall-lantern-bracket",{width:.9,height:.16,depth:.8},scene);
     bracket.position.set(side*40.05,3.45,z);bracket.material=hubBronze;
     const lantern=BABYLON.MeshBuilder.CreateBox("esplanade-wall-lantern",{width:.62,height:1.05,depth:.62},scene);
     lantern.position.set(side*39.65,4.05,z);lantern.material=sconceGlass;
     const cap=BABYLON.MeshBuilder.CreateCylinder("esplanade-wall-lantern-cap",{height:.18,diameter:.9,tessellation:8},scene);
     cap.position.set(side*39.65,4.68,z);cap.material=hubBronze;
   }

  // Guest Services pavilion on the player's left as they arrive.
  const serviceMat=applySurface(mat(scene,"guest-services-pink","#c98e87"),scene,"guest-services-plaster","#c98e87","grain",2,2);
  const serviceCream=mat(scene,"guest-services-cream","#f2e2c9"),serviceRoof=mat(scene,"guest-services-roof","#754653");
  const serviceRoot=new BABYLON.TransformNode("guest-services-pavilion",scene);serviceRoot.position.set(-27,0,113);serviceRoot.rotation.y=Math.PI/2;
  const serviceBody=BABYLON.MeshBuilder.CreateBox("guest-services-body",{width:15,height:6.5,depth:10},scene);serviceBody.position.y=3.25;serviceBody.material=serviceMat;serviceBody.parent=serviceRoot;
  const serviceBase=BABYLON.MeshBuilder.CreateBox("guest-services-plinth",{width:15.8,height:.7,depth:10.8},scene);serviceBase.position.y=.35;serviceBase.material=serviceCream;serviceBase.parent=serviceRoot;
  const serviceRoofMesh=BABYLON.MeshBuilder.CreateBox("guest-services-roof",{width:16.2,height:.8,depth:11.2},scene);serviceRoofMesh.position.y=6.9;serviceRoofMesh.material=serviceRoof;serviceRoofMesh.parent=serviceRoot;
  const serviceCanopy=BABYLON.MeshBuilder.CreateBox("guest-services-canopy",{width:11,height:.45,depth:2.3},scene);serviceCanopy.position.set(0,4.8,5.7);serviceCanopy.material=mat(scene,"service-teal","#2f7774");serviceCanopy.parent=serviceRoot;
  const serviceSign=BABYLON.MeshBuilder.CreatePlane("guest-services-sign",{width:9,height:1.8},scene);serviceSign.position.set(0,5.8,5.13);serviceSign.parent=serviceRoot;
  const serviceTex=new BABYLON.DynamicTexture("guest-services-sign-texture",{width:768,height:160},scene,false); serviceTex.uScale=-1; serviceTex.uOffset=1;serviceTex.drawText("GUEST SERVICES",null,108,"bold 66px Georgia","#fff4df","transparent",true);
  const serviceSignMat=new BABYLON.StandardMaterial("guest-services-sign-material",scene);serviceSignMat.diffuseTexture=serviceTex;serviceSignMat.emissiveColor=new BABYLON.Color3(.55,.48,.38);serviceSignMat.backFaceCulling=false;serviceSign.material=serviceSignMat;
  serviceSign.isPickable=true;serviceSign.actionManager=new BABYLON.ActionManager(scene);serviceSign.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger,()=>openPanel("guest-services")));
  for(const x of [-5.2,5.2]){const win=BABYLON.MeshBuilder.CreateBox("guest-services-window",{width:2.8,height:2.5,depth:.18},scene);win.position.set(x,2.8,5.12);win.material=mat(scene,"guest-services-glass-"+x,"#91b9c3");win.material.alpha=.45;win.parent=serviceRoot;const frame=BABYLON.MeshBuilder.CreateBox("guest-services-window-frame",{width:3.1,height:2.8,depth:.22},scene);frame.position.copyFrom(win.position);frame.position.z+=.08;frame.material=gold;frame.parent=serviceRoot;}
  const serviceCounter=BABYLON.MeshBuilder.CreateBox("guest-services-counter",{width:7.8,height:1.1,depth:1.1},scene);serviceCounter.position.set(0,1.25,5.6);serviceCounter.material=dark;serviceCounter.parent=serviceRoot;
   const serviceCornice=BABYLON.MeshBuilder.CreateBox("guest-services-cornice",{width:16.5,height:.32,depth:11.5},scene);
   serviceCornice.position.y=6.48;serviceCornice.material=serviceCream;serviceCornice.parent=serviceRoot;
   const serviceRoofRidge=BABYLON.MeshBuilder.CreateBox("guest-services-roof-ridge",{width:16.4,height:.22,depth:.32},scene);
   serviceRoofRidge.position.set(0,7.38,0);serviceRoofRidge.material=gold;serviceRoofRidge.parent=serviceRoot;
   for(const x of [-7,7]){
     const pilaster=BABYLON.MeshBuilder.CreateBox("guest-services-facade-pilaster",{width:.55,height:5.6,depth:.38},scene);
     pilaster.position.set(x,3.45,5.16);pilaster.material=serviceCream;pilaster.parent=serviceRoot;
     const capital=BABYLON.MeshBuilder.CreateBox("guest-services-pilaster-capital",{width:.9,height:.24,depth:.5},scene);
     capital.position.set(x,6.18,5.16);capital.material=gold;capital.parent=serviceRoot;
   }
   for(const x of [-1.4,1.4]){
     const mullion=BABYLON.MeshBuilder.CreateBox("guest-services-window-mullion",{width:.12,height:2.45,depth:.24},scene);
     mullion.position.set(x,2.8,5.24);mullion.material=serviceCream;mullion.parent=serviceRoot;
   }
   for(let n=0;n<7;n++){
     const valance=BABYLON.MeshBuilder.CreateBox("guest-services-canopy-stripe",{width:1.55,height:.42,depth:.12},scene);
     valance.position.set(-4.65+n*1.55,4.55,6.84);valance.material=n%2?serviceCream:mat(scene,"guest-services-awning-stripe-"+n,"#2f7774");valance.parent=serviceRoot;
   }

  // Interactive in-world news board opposite Guest Services.
  const newsRoot=new BABYLON.TransformNode("park-news-board",scene);newsRoot.position.set(27,0,113);newsRoot.rotation.y=-Math.PI/2;
  const newsPosts=mat(scene,"news-board-posts","#49372e"),newsFrame=mat(scene,"news-board-frame","#c59a55"),newsBack=mat(scene,"news-board-back","#23384d");
  for(const x of [-4.8,4.8]){const post=BABYLON.MeshBuilder.CreateBox("news-board-post",{width:.45,height:7.8,depth:.55},scene);post.position.set(x,3.9,0);post.material=newsPosts;post.parent=newsRoot;}
  const newsPanel=BABYLON.MeshBuilder.CreateBox("news-board-panel",{width:10.2,height:5.8,depth:.45},scene);newsPanel.position.y=5.5;newsPanel.material=newsBack;newsPanel.parent=newsRoot;
  const newsScreen=BABYLON.MeshBuilder.CreatePlane("news-board-screen",{width:9.3,height:4.9},scene);newsScreen.position.set(0,5.55,.47);newsScreen.parent=newsRoot;
  const newsTex=new BABYLON.DynamicTexture("park-news-texture",{width:1024,height:560},scene,false); newsTex.uScale=-1; newsTex.uOffset=1;
  const nctx=newsTex.getContext();nctx.fillStyle="#17283b";nctx.fillRect(0,0,1024,560);nctx.fillStyle="#e7c77f";nctx.font="bold 54px Georgia";nctx.fillText("VIRTUAL KINGDOM",52,86);nctx.fillStyle="#fff4dc";nctx.font="bold 38px Georgia";nctx.fillText("PARK NEWS",52,164);nctx.fillStyle="#d7e1e8";nctx.font="28px Arial";nctx.fillText("Welcome to the Esplanade!",52,245);nctx.fillText("Discover new places, collect pins",52,300);nctx.fillText("and make memories in the Kingdom.",52,345);nctx.fillStyle="#e7c77f";nctx.font="bold 25px Arial";nctx.fillText("TOUCH OR CLICK TO READ MORE",52,475);newsTex.update();
  const newsMat=new BABYLON.StandardMaterial("park-news-screen-material",scene);newsMat.diffuseTexture=newsTex;newsMat.emissiveColor=new BABYLON.Color3(.65,.65,.65);newsMat.backFaceCulling=false;newsScreen.material=newsMat;
  const newsTrim=BABYLON.MeshBuilder.CreateBox("news-board-trim",{width:10.7,height:6.3,depth:.2},scene);newsTrim.position.set(0,5.5,.34);newsTrim.material=newsFrame;newsTrim.parent=newsRoot;
  newsScreen.isPickable=true;newsScreen.actionManager=new BABYLON.ActionManager(scene);
  newsScreen.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger,()=>openPanel("news")));
  const newsCanopy=BABYLON.MeshBuilder.CreateBox("news-board-canopy",{width:11.2,height:.45,depth:1.2},scene);newsCanopy.position.set(0,8.8,0);newsCanopy.material=newsFrame;newsCanopy.parent=newsRoot;
  // Benches, planters and warm lanterns give the courtyard scale and life.
  for(const x of [-34,34])for(const z of [94,130]){const planter=BABYLON.MeshBuilder.CreateBox("hub-planter",{width:5,height:.8,depth:5},scene);planter.position.set(x,.4,z);planter.material=hubBorder;const shrub=BABYLON.MeshBuilder.CreateSphere("hub-shrub",{diameter:3.6,segments:10},scene);shrub.position.set(x,2.2,z);shrub.material=hubLeaves;}
  function hubBench(x,z){const seat=BABYLON.MeshBuilder.CreateBox("hub-bench-seat",{width:5,height:.35,depth:1.1},scene);seat.position.set(x,.8,z);seat.material=dark;const back=BABYLON.MeshBuilder.CreateBox("hub-bench-back",{width:5,height:1.5,depth:.3},scene);back.position.set(x,1.65,z-.42);back.material=dark;for(const dx of [-1.8,1.8]){const leg=BABYLON.MeshBuilder.CreateBox("hub-bench-leg",{width:.25,height:.8,depth:.8},scene);leg.position.set(x+dx,.4,z);leg.material=hubIron;}}
  hubBench(-15,132);hubBench(15,132);hubBench(-15,91);hubBench(15,91);
  const hubLampMat=mat(scene,"hub-lamp-metal","#263d42"),hubGlow=mat(scene,"hub-lamp-glass","#f8e4ad");hubGlow.emissiveColor=new BABYLON.Color3(.8,.62,.3);
  for(const x of [-34,34])for(const z of [91,108,132]){const pole=BABYLON.MeshBuilder.CreateCylinder("hub-lamp-post",{height:6,diameter:.22,tessellation:10},scene);pole.position.set(x,3,z);pole.material=hubLampMat;const globe=BABYLON.MeshBuilder.CreateSphere("hub-lamp-globe",{diameter:1.1,segments:12},scene);globe.position.set(x,6.3,z);globe.material=hubGlow;}
  // Esplanade promenade: a landscaped transition from the social plaza to the park gates.
   const esplanadeCourt=BABYLON.MeshBuilder.CreateGround("esplanade-approach-court",{width:72,height:36},scene);esplanadeCourt.position.set(0,.04,67);esplanadeCourt.material=paving;
   const esplanadeWalk=BABYLON.MeshBuilder.CreateGround("esplanade-processional-walk",{width:26,height:36},scene);esplanadeWalk.position.set(0,.065,67);esplanadeWalk.material=hubBorder;
   const walkInset=BABYLON.MeshBuilder.CreateGround("esplanade-walk-inset",{width:20,height:34},scene);walkInset.position.set(0,.08,67);walkInset.material=paving;
   const forecourtFlowerPink=mat(scene,"floral-pink","#d77a9b"),forecourtFlowerGold=mat(scene,"floral-gold","#e7c66d"),forecourtFlowerWhite=mat(scene,"floral-white","#f4e9d6");
   for(const side of [-1,1]){for(const z of [56,68,80]){const bed=BABYLON.MeshBuilder.CreateBox("esplanade-avenue-planter",{width:5.5,height:.65,depth:4.2},scene);bed.position.set(side*29,.34,z);bed.material=hubBorder;const hedge=BABYLON.MeshBuilder.CreateSphere("esplanade-avenue-topiary",{diameter:3.4,segments:12},scene);hedge.position.set(side*29,1.95,z);hedge.scaling.y=.8;hedge.material=hubLeaves;}const lamp=BABYLON.MeshBuilder.CreateCylinder("esplanade-avenue-lamp",{height:6.5,diameter:.22,tessellation:10},scene);lamp.position.set(side*19,3.25,65);lamp.material=hubIron;const lampTop=BABYLON.MeshBuilder.CreateSphere("esplanade-avenue-lamp-globe",{diameter:1,segments:12},scene);lampTop.position.set(side*19,6.7,65);lampTop.material=hubGlow;const rail=BABYLON.MeshBuilder.CreateBox("esplanade-avenue-rail",{width:.18,height:1.05,depth:31},scene);rail.position.set(side*36,.55,67);rail.material=hubIron;}
   // Park-style pin trading kiosk with canopy, counter and enamel pin display.
const pinStall=new BABYLON.TransformNode("esplanade-pin-trading-stall",scene);pinStall.position.set(27,0,91);
const stallWood=applySurface(mat(scene,"pin-stall-wood","#704b32"),scene,"pin-stall-grain","#704b32","grain",2,2);
const stallCream=mat(scene,"pin-stall-cream","#f3e3c8"),stallGold=mat(scene,"pin-stall-gold","#c79c55"),stallTeal=mat(scene,"pin-stall-teal","#2c6b70"),stallRed=mat(scene,"pin-stall-red","#9b4c4c");
const stallBase=BABYLON.MeshBuilder.CreateBox("pin-stall-base",{width:11.5,height:.35,depth:9.2},scene);stallBase.position.y=.18;stallBase.material=stallCream;stallBase.parent=pinStall;
const stallCounter=BABYLON.MeshBuilder.CreateBox("pin-stall-counter",{width:10.4,height:1.25,depth:1.55},scene);stallCounter.position.set(0,1.05,-2.85);stallCounter.material=stallWood;stallCounter.parent=pinStall;
const stallCounterTop=BABYLON.MeshBuilder.CreateBox("pin-stall-countertop",{width:10.8,height:.18,depth:1.85},scene);stallCounterTop.position.set(0,1.76,-2.85);stallCounterTop.material=stallGold;stallCounterTop.parent=pinStall;
const counterFront=BABYLON.MeshBuilder.CreateBox("pin-stall-counter-front",{width:9.5,height:.8,depth:.12},scene);counterFront.position.set(0,1.05,-3.64);counterFront.material=stallTeal;counterFront.parent=pinStall;
const stallHeader=BABYLON.MeshBuilder.CreateBox("pin-stall-header",{width:9.7,height:1.05,depth:.45},scene);stallHeader.position.set(0,4.95,3.65);stallHeader.material=stallWood;stallHeader.parent=pinStall;
const headerFace=BABYLON.MeshBuilder.CreatePlane("pin-stall-header-face",{width:9.2,height:.78},scene);headerFace.position.set(0,4.95,3.4);headerFace.rotation.y=Math.PI;headerFace.parent=pinStall;
const headerTex=new BABYLON.DynamicTexture("pin-stall-header-texture",{width:900,height:120},scene,false);headerTex.uScale=-1;headerTex.uOffset=1;headerTex.drawText("PIN TRADING",null,83,"bold 64px Georgia","#fff0d4","transparent",true);
const headerMat=new BABYLON.StandardMaterial("pin-stall-header-material",scene);headerMat.diffuseTexture=headerTex;headerMat.emissiveColor=new BABYLON.Color3(.55,.48,.38);headerMat.backFaceCulling=false;headerFace.material=headerMat;
const stallDisplay=BABYLON.MeshBuilder.CreateBox("pin-stall-display-board",{width:9.6,height:3.6,depth:.42},scene);stallDisplay.position.set(0,3.25,3.45);stallDisplay.material=stallCream;stallDisplay.parent=pinStall;
const displayInner=BABYLON.MeshBuilder.CreateBox("pin-stall-display-inner",{width:8.9,height:2.95,depth:.12},scene);displayInner.position.set(0,3.25,3.18);displayInner.material=stallTeal;displayInner.parent=pinStall;
const pinDisplayColours=["#d9a83f","#b84e58","#4e8498","#8b6a9d","#5c986f","#d18b4e"];
for(let i=0;i<6;i++){const badge=BABYLON.MeshBuilder.CreateCylinder("pin-stall-sample-pin",{diameter:1.05,height:.2,tessellation:24},scene);badge.position.set(-3.25+i*1.3,3.05,3.05);badge.rotation.x=Math.PI/2;badge.material=mat(scene,"pin-stall-sample-"+i,pinDisplayColours[i]);badge.parent=pinStall;}
const roof=BABYLON.MeshBuilder.CreateBox("pin-stall-canopy-roof",{width:12.2,height:.55,depth:9.8},scene);roof.position.set(0,6.05,0);roof.material=stallRed;roof.parent=pinStall;
for(const x of [-5.1,5.1])for(const z of [-3.9,3.9]){const post=BABYLON.MeshBuilder.CreateBox("pin-stall-canopy-post",{width:.38,height:5.8,depth:.38},scene);post.position.set(x,2.9,z);post.material=stallWood;post.parent=pinStall;}
for(let i=0;i<6;i++){const stripe=BABYLON.MeshBuilder.CreateBox("pin-stall-canopy-valance",{width:2,height:.75,depth:.22},scene);stripe.position.set(-5+i*2,5.68,-4.9);stripe.material=i%2?stallCream:stallRed;stripe.parent=pinStall;}
 const stallRoofEdge=BABYLON.MeshBuilder.CreateBox("pin-stall-roof-edge",{width:12.5,height:.24,depth:10.05},scene);stallRoofEdge.position.set(0,5.72,0);stallRoofEdge.material=stallGold;stallRoofEdge.parent=pinStall;
 for(const x of [-5.1,5.1]){
   const postFoot=BABYLON.MeshBuilder.CreateCylinder("pin-stall-post-foot",{height:.35,diameter:.72,tessellation:12},scene);postFoot.position.set(x,.2,3.9);postFoot.material=stallGold;postFoot.parent=pinStall;
   const postCapital=BABYLON.MeshBuilder.CreateBox("pin-stall-post-capital",{width:.72,height:.24,depth:.72},scene);postCapital.position.set(x,5.7,3.9);postCapital.material=stallGold;postCapital.parent=pinStall;
 }

const stallCounterSign=BABYLON.MeshBuilder.CreatePlane("pin-stall-counter-sign",{width:5.8,height:.55},scene);stallCounterSign.position.set(0,1.05,-3.72);stallCounterSign.rotation.y=Math.PI;stallCounterSign.parent=pinStall;
const counterTex=new BABYLON.DynamicTexture("pin-stall-counter-texture",{width:700,height:100},scene,false);counterTex.uScale=-1;counterTex.uOffset=1;counterTex.drawText("COLLECT · DISPLAY · TRADE",null,70,"bold 42px Arial","#fff2d9","transparent",true);
const counterMat=new BABYLON.StandardMaterial("pin-stall-counter-material",scene);counterMat.diffuseTexture=counterTex;counterMat.emissiveColor=new BABYLON.Color3(.5,.5,.5);counterMat.backFaceCulling=false;stallCounterSign.material=counterMat;
[stallDisplay,displayInner,stallCounterTop,headerFace,...scene.meshes.filter(mesh=>mesh.name==="pin-stall-sample-pin")].forEach(mesh=>{mesh.isPickable=true;mesh.actionManager=new BABYLON.ActionManager(scene);mesh.actionManager.registerAction(new BABYLON.ExecuteCodeAction(BABYLON.ActionManager.OnPickTrigger,()=>openPanel("lanyard")));});
// Removed the redundant Welcome to the Park directory sign near the gates.
   // Formal themed walls frame the courtyard but keep the southern approach open.
   const wallStone=applySurface(mat(scene,"hub-perimeter-stone","#d7c7a8"),scene,"hub-perimeter-stonework","#d7c7a8","stone",3,2);
   const wallTrim=mat(scene,"hub-perimeter-trim","#b8955b"),wallIron=mat(scene,"hub-perimeter-iron","#29444a");
   for(const side of [-1,1]){
     const wall=BABYLON.MeshBuilder.CreateBox("hub-themed-side-wall",{width:.9,height:2.5,depth:88},scene);wall.position.set(side*40.8,1.25,99);wall.material=wallStone;
     const cap=BABYLON.MeshBuilder.CreateBox("hub-side-wall-cap",{width:1.25,height:.22,depth:88.5},scene);cap.position.set(side*40.8,2.62,99);cap.material=wallTrim;
     for(const z of [58,78,98,118,138]){
       const pier=BABYLON.MeshBuilder.CreateBox("hub-wall-pier",{width:1.45,height:3.25,depth:1.45},scene);pier.position.set(side*40.8,1.62,z);pier.material=serviceCream;
       const pierCap=BABYLON.MeshBuilder.CreateBox("hub-wall-pier-cap",{width:1.8,height:.28,depth:1.8},scene);pierCap.position.set(side*40.8,3.38,z);pierCap.material=wallTrim;
       const finial=BABYLON.MeshBuilder.CreateSphere("hub-wall-finial",{diameter:.48,segments:10},scene);finial.position.set(side*40.8,3.72,z);finial.material=wallTrim;
     }
     const rail=BABYLON.MeshBuilder.CreateBox("hub-wall-rail",{width:.16,height:.12,depth:85},scene);rail.position.set(side*40.8,3.05,99);rail.material=wallIron;
   }
   for(const side of [-1,1]){const segment=BABYLON.MeshBuilder.CreateBox("hub-front-wall-segment",{width:27,height:2.5,depth:.9},scene);segment.position.set(side*26.5,1.25,84.5);segment.material=wallStone;const segmentCap=BABYLON.MeshBuilder.CreateBox("hub-front-wall-cap",{width:27.5,height:.22,depth:1.25},scene);segmentCap.position.set(side*26.5,2.62,84.5);segmentCap.material=wallTrim;}
for(const x of [-13.5,13.5]){const entryPier=BABYLON.MeshBuilder.CreateBox("esplanade-entry-pier",{width:1.6,height:4.4,depth:1.6},scene);entryPier.position.set(x,2.2,84.5);entryPier.material=serviceCream;const entryCap=BABYLON.MeshBuilder.CreateBox("esplanade-entry-pier-cap",{width:2,height:.3,depth:2},scene);entryCap.position.set(x,4.55,84.5);entryCap.material=wallTrim;}
const entryHeader=BABYLON.MeshBuilder.CreateBox("esplanade-entry-header",{width:27.5,height:1.1,depth:1.5},scene);entryHeader.position.set(0,5.1,84.5);entryHeader.material=wallStone;
const entryLabel=BABYLON.MeshBuilder.CreatePlane("esplanade-entry-label",{width:20,height:.7},scene);entryLabel.position.set(0,5.1,85.28);entryLabel.rotation.y=Math.PI;
const entryTex=new BABYLON.DynamicTexture("esplanade-entry-texture",{width:1000,height:100},scene,false);entryTex.uScale=-1;entryTex.uOffset=1;entryTex.drawText("THE ESPLANADE",null,72,"bold 48px Georgia","#59442a","transparent",true);
const entryMat=new BABYLON.StandardMaterial("esplanade-entry-material",scene);entryMat.diffuseTexture=entryTex;entryMat.emissiveColor=new BABYLON.Color3(.5,.45,.35);entryMat.backFaceCulling=false;entryLabel.material=entryMat;
const backWall=BABYLON.MeshBuilder.CreateBox("hub-themed-back-wall",{width:82,height:2.5,depth:.9},scene);backWall.position.set(0,1.25,143.5);backWall.material=wallStone;
   const backCap=BABYLON.MeshBuilder.CreateBox("hub-back-wall-cap",{width:82.5,height:.22,depth:1.25},scene);backCap.position.set(0,2.62,143.5);backCap.material=wallTrim;
const welcomeSignRoot=new BABYLON.TransformNode("esplanade-welcome-sign",scene);welcomeSignRoot.position.set(0,0,142.82);
const welcomeBacking=BABYLON.MeshBuilder.CreateBox("esplanade-welcome-backing",{width:29,height:9.4,depth:.75},scene);welcomeBacking.position.y=8.2;welcomeBacking.material=hubBlue;welcomeBacking.parent=welcomeSignRoot;
for(const x of [-15.1,15.1]){const support=BABYLON.MeshBuilder.CreateBox("esplanade-welcome-support",{width:.9,height:9.5,depth:1.1},scene);support.position.set(x,4.75,0);support.material=wallTrim;support.parent=welcomeSignRoot;}
const welcomeFace=BABYLON.MeshBuilder.CreatePlane("esplanade-welcome-face",{width:28,height:8.7},scene);welcomeFace.position.set(0,8.2,-.42);welcomeFace.rotation.y=Math.PI;welcomeFace.parent=welcomeSignRoot;
const welcomeTex=new BABYLON.DynamicTexture("esplanade-welcome-texture",{width:1400,height:440},scene,false);welcomeTex.uScale=-1;welcomeTex.uOffset=1;
const wc=welcomeTex.getContext();wc.fillStyle="#20384c";wc.fillRect(0,0,1400,440);const grad=wc.createLinearGradient(0,0,1400,440);grad.addColorStop(0,"#294e64");grad.addColorStop(.5,"#172d42");grad.addColorStop(1,"#3d5262");wc.fillStyle=grad;wc.fillRect(0,0,1400,440);
wc.strokeStyle="#d7b66d";wc.lineWidth=9;wc.strokeRect(18,18,1364,404);wc.strokeStyle="#8d754b";wc.lineWidth=2;wc.strokeRect(34,34,1332,372);
wc.beginPath();wc.arc(700,126,76,0,Math.PI*2);wc.fillStyle="#e1c17b";wc.fill();wc.strokeStyle="#fff0cb";wc.lineWidth=7;wc.stroke();
wc.fillStyle="#263e52";wc.beginPath();wc.moveTo(655,163);wc.lineTo(655,115);wc.lineTo(678,115);wc.lineTo(678,89);wc.lineTo(700,62);wc.lineTo(722,89);wc.lineTo(722,115);wc.lineTo(745,115);wc.lineTo(745,163);wc.closePath();wc.fill();
wc.fillStyle="#fff0cb";wc.beginPath();wc.arc(700,126,9,0,Math.PI*2);wc.fill();
wc.fillStyle="#f3dfb7";wc.textAlign="center";wc.font="bold 65px Georgia";wc.fillText("VIRTUAL KINGDOM",700,265);wc.fillStyle="#e6c77f";wc.font="bold 43px Georgia";wc.fillText("WELCOME TO THE GAME",700,328);wc.fillStyle="#e6e1d5";wc.font="27px Arial";wc.fillText("YOUR ADVENTURE STARTS HERE",700,378);welcomeTex.update();
const welcomeMat=new BABYLON.StandardMaterial("esplanade-welcome-material",scene);welcomeMat.diffuseTexture=welcomeTex;welcomeMat.emissiveColor=new BABYLON.Color3(.45,.45,.45);welcomeMat.backFaceCulling=false;welcomeFace.material=welcomeMat;

   for(const x of [-34,-22,-10,10,22,34]){
     const planter=BABYLON.MeshBuilder.CreateBox("hub-perimeter-flower-planter",{width:7.5,height:.65,depth:2.8},scene);planter.position.set(x,.34,139.5);planter.material=hubBorder;
     for(let i=0;i<7;i++){
       const shrub=BABYLON.MeshBuilder.CreateSphere("hub-perimeter-shrub",{diameter:1.45,segments:8},scene);shrub.position.set(x-2.7+i*.9,1.05,139.5);shrub.scaling.y=.78;shrub.material=hubLeaves;
       const bloom=BABYLON.MeshBuilder.CreateSphere("hub-perimeter-flower",{diameter:.48,segments:8},scene);bloom.position.set(x-2.7+i*.9,1.65,139.5);bloom.material=i%3===0?forecourtFlowerWhite:i%2?forecourtFlowerPink:forecourtFlowerGold;
     }
   }
   for(const side of [-1,1])for(const z of [58,76,112,130]){
     const bed=BABYLON.MeshBuilder.CreateBox("hub-side-flower-bed",{width:3.6,height:.55,depth:7.5},scene);bed.position.set(side*37.2,.28,z);bed.material=hubBorder;
     for(let i=0;i<5;i++){
       const shrub=BABYLON.MeshBuilder.CreateSphere("hub-side-shrub",{diameter:1.45,segments:8},scene);shrub.position.set(side*37.2,.9,z-2.7+i*1.35);shrub.scaling.y=.72;shrub.material=hubLeaves;
       const flower=BABYLON.MeshBuilder.CreateSphere("hub-side-flower",{diameter:.5,segments:8},scene);flower.position.set(side*37.2,1.45,z-2.7+i*1.35);flower.material=i%2?forecourtFlowerPink:forecourtFlowerGold;
     }
   }
  }
  }catch(error){console.error("Arrival Hub scenery section:",error);}
  // Grand entrance gates between the arrival hub and Main Street.
  const gateStone=mat(scene,"entrance-stone","#e4d4b4"), gateMetal=mat(scene,"entrance-metal","#34485b");
  for(const x of [-10,10]){
    const pier=BABYLON.MeshBuilder.CreateBox("entrance-pier",{width:2.4,height:10,depth:2.4},scene);pier.position.set(x,5,47);pier.material=gateStone;
    const cap=BABYLON.MeshBuilder.CreateBox("entrance-pier-cap",{width:3.2,height:.8,depth:3.2},scene);cap.position.set(x,10.4,47);cap.material=gold;
    const finial=BABYLON.MeshBuilder.CreateSphere("entrance-finial",{diameter:1.1,segments:10},scene);finial.position.set(x,11.3,47);finial.material=gold;
  }
  const gateHeader=BABYLON.MeshBuilder.CreateBox("entrance-header",{width:18,height:1.8,depth:1.8},scene);gateHeader.position.set(0,10,47);gateHeader.material=gateStone;
  const gateLabel=BABYLON.MeshBuilder.CreatePlane("entrance-title",{width:13,height:1.2},scene);gateLabel.position.set(0,10,46.05);
  const gateTex=new BABYLON.DynamicTexture("entrance-title-texture",{width:1024,height:160},scene,false); gateTex.uScale=-1; gateTex.uOffset=1;gateTex.drawText("DISNEYLAND PARK",null,106,"bold 76px Georgia","#59442a","transparent",true);
  const gateTextMat=new BABYLON.StandardMaterial("entrance-title-material",scene);gateTextMat.diffuseTexture=gateTex;gateTextMat.emissiveColor=new BABYLON.Color3(.6,.5,.3);gateTextMat.backFaceCulling=false;gateLabel.material=gateTextMat;
  const leftGatePivot=new BABYLON.TransformNode("left-gate-pivot",scene);leftGatePivot.position.set(-8.8,0,47);
  const rightGatePivot=new BABYLON.TransformNode("right-gate-pivot",scene);rightGatePivot.position.set(8.8,0,47);
  for(const [pivot,sign] of [[leftGatePivot,1],[rightGatePivot,-1]]){
    const leaf=BABYLON.MeshBuilder.CreateBox("ornate-gate-leaf",{width:8.8,height:5.5,depth:.45},scene);leaf.position.set(sign*4.4,3.2,0);leaf.material=gateMetal;leaf.parent=pivot;
    for(let y=1;y<=5;y++){const rail=BABYLON.MeshBuilder.CreateBox("gate-rail",{width:8.2,height:.16,depth:.65},scene);rail.position.set(sign*4.4,y,0);rail.material=gold;rail.parent=pivot;}
  }
    {
  // Park gates mark the transition from the Esplanade to Disneyland Park.
   }
   // Main Street buildings
  function building(x,z,w,d,baseColor,accentColor,sign) {
    const root = new BABYLON.TransformNode("street-building",scene); root.position.set(x,0,z);
    // Ground floor is built as an open-front shop shell so its interior can be seen from Main Street.
    const wallMat=applySurface(mat(scene,"shop-interior-wall-"+x+"-"+z,"#e8d9c2"),scene,"interior-plaster-"+x+"-"+z,"#e8d9c2","grain",2,2);
    const floorMat=mat(scene,"shop-interior-floor-"+x+"-"+z,"#9a8065");
    const floor=BABYLON.MeshBuilder.CreateBox("shop-interior-floor",{width:w-.5,height:.18,depth:d-.5},scene);floor.position.set(0,.12,0);floor.material=floorMat;floor.parent=root;
    for(const side of [-1,1]){const wall=BABYLON.MeshBuilder.CreateBox("shop-side-wall",{width:.35,height:7.8,depth:d},scene);wall.position.set(side*(w/2-.15),3.9,0);wall.material=applySurface(mat(scene,"shop-side-wall-mat-"+x+"-"+z+"-"+side,baseColor),scene,"facade-brick-"+x+"-"+z+"-"+side,baseColor,"brick",2,2);wall.parent=root;}
    const rearWall=BABYLON.MeshBuilder.CreateBox("shop-rear-wall",{width:w,height:7.8,depth:.35},scene);rearWall.position.set(0,3.9,-d/2+.15);rearWall.material=wallMat;rearWall.parent=root;
    const lintel=BABYLON.MeshBuilder.CreateBox("shop-front-lintel",{width:w,height:.65,depth:.55},scene);lintel.position.set(0,7.65,d/2-.1);lintel.material=mat(scene,"shop-lintel-"+x+"-"+z,baseColor);lintel.parent=root;
    const frontLeft=BABYLON.MeshBuilder.CreateBox("shop-front-pier",{width:1.05,height:7.6,depth:.6},scene);frontLeft.position.set(-w/2+.5,3.8,d/2-.1);frontLeft.material=cream;frontLeft.parent=root;
    const frontRight=BABYLON.MeshBuilder.CreateBox("shop-front-pier",{width:1.05,height:7.6,depth:.6},scene);frontRight.position.set(w/2-.5,3.8,d/2-.1);frontRight.material=cream;frontRight.parent=root;
    const upper = BABYLON.MeshBuilder.CreateBox("upper-floor",{width:w*.94,height:3.3,depth:d*.92},scene); upper.position.y=9.2; upper.material=applySurface(mat(scene,"upper-"+x+"-"+z,accentColor),scene,"upper-plaster-"+x+"-"+z,accentColor,"grain",3,2); upper.parent=root;
    const awning = BABYLON.MeshBuilder.CreateBox("awning",{width:w*.55,height:.35,depth:2.2},scene); awning.position.set(0,3.5,d/2+.8); awning.material=red; awning.parent=root;
    const roofBox = BABYLON.MeshBuilder.CreateBox("roofline",{width:w+0.6,height:.6,depth:d+.5},scene); roofBox.position.y=11.1; roofBox.material=applySurface(mat(scene,"roofline-material-"+x+"-"+z,"#503a32"),scene,"roofline-grain-"+x+"-"+z,"#503a32","grain",3,2); roofBox.parent=root;
    for(let i=0;i<Math.max(2,Math.floor(w/3));i++){
      const win=BABYLON.MeshBuilder.CreateBox("window",{width:1.25,height:1.8,depth:.18},scene); win.position.set(-w/2+1.6+i*(w-2.8)/Math.max(1,Math.floor(w/3)-1),7.8,d/2+.12); win.material=roof; win.parent=root;
    }
    // Ground-floor shop windows, entrance door and facade trim.
    const doorFrameMat=mat(scene,"door-frame-"+x+"-"+z,"#6b4937");
    for(const dx of [-1,1]){const jamb=BABYLON.MeshBuilder.CreateBox("shop-door-jamb",{width:.18,height:3.7,depth:.3},scene);jamb.position.set(dx*.98,1.85,d/2+.18);jamb.material=doorFrameMat;jamb.parent=root;}
    const doorTop=BABYLON.MeshBuilder.CreateBox("door-transom",{width:2.15,height:.22,depth:.3},scene);doorTop.position.set(0,3.7,d/2+.18);doorTop.material=gold;doorTop.parent=root;
    const doorThreshold=BABYLON.MeshBuilder.CreateBox("door-threshold",{width:2.1,height:.12,depth:.65},scene);doorThreshold.position.set(0,.08,d/2+.25);doorThreshold.material=gold;doorThreshold.parent=root;
    for(const wx of [-w*.29,w*.29]){
      const lowerWin=BABYLON.MeshBuilder.CreateBox("shop-window-lower",{width:2.2,height:2.5,depth:.2},scene);lowerWin.position.set(wx,2.2,d/2+.14);lowerWin.material=mat(scene,"shop-glass-"+x+"-"+z+"-"+wx,"#91b6c2");lowerWin.material.alpha=.22;lowerWin.parent=root;
      const sill=BABYLON.MeshBuilder.CreateBox("shop-window-sill",{width:2.5,height:.22,depth:.45},scene);sill.position.set(wx,.95,d/2+.22);sill.material=gold;sill.parent=root;
    }
    for(const px of [-w/2+.35,w/2-.35]){const pilaster=BABYLON.MeshBuilder.CreateBox("shop-pilaster",{width:.45,height:8.3,depth:.5},scene);pilaster.position.set(px,4.1,d/2+.2);pilaster.material=cream;pilaster.parent=root;}
    // Furnished interiors: counters, display cases, shelving, wall art and warm ambient lights.
    const wood=mat(scene,"interior-wood-"+x+"-"+z,"#684632"), brass=mat(scene,"interior-brass-"+x+"-"+z,"#c49a50"), rug=mat(scene,"interior-rug-"+x+"-"+z,"#7d3e43");
    const rugMesh=BABYLON.MeshBuilder.CreateBox("shop-rug",{width:5.2,height:.06,depth:4.2},scene);rugMesh.position.set(0,.25,1.15);rugMesh.material=rug;rugMesh.parent=root;
    const counter=BABYLON.MeshBuilder.CreateBox("shop-counter",{width:6.1,height:1.15,depth:1.15},scene);counter.position.set(0,.78,-1.55);counter.material=wood;counter.parent=root;
    const counterTop=BABYLON.MeshBuilder.CreateBox("shop-counter-top",{width:6.3,height:.13,depth:1.3},scene);counterTop.position.set(0,1.42,-1.55);counterTop.material=brass;counterTop.parent=root;
    for(const side of [-1,1]){
      const shelf=BABYLON.MeshBuilder.CreateBox("shop-display-shelf",{width:2.6,height:.18,depth:1.0},scene);shelf.position.set(side*3.6,2.1,-4.3);shelf.material=wood;shelf.parent=root;
      const shelfTop=BABYLON.MeshBuilder.CreateBox("shop-display-shelf",{width:2.6,height:.18,depth:1.0},scene);shelfTop.position.set(side*3.6,3.45,-4.3);shelfTop.material=wood;shelfTop.parent=root;
      for(let i=0;i<3;i++){const display=BABYLON.MeshBuilder.CreateBox("shop-merchandise-display",{width:.48,height:.62,depth:.42},scene);display.position.set(side*3.6+(i-1)*.72,2.48,-4.3);display.material=i===1?brass:cream;display.parent=root;}
      const bracket=BABYLON.MeshBuilder.CreateBox("shop-shelf-support",{width:.12,height:1.2,depth:.12},scene);bracket.position.set(side*3.6,2.8,-4.72);bracket.material=brass;bracket.parent=root;
    }
    const rearDisplay=BABYLON.MeshBuilder.CreateBox("shop-rear-display",{width:3.8,height:1.8,depth:.35},scene);rearDisplay.position.set(0,2.5,-6.0);rearDisplay.material=wood;rearDisplay.parent=root;
    const interiorSign=BABYLON.MeshBuilder.CreatePlane("shop-interior-sign",{width:3.2,height:.75},scene);interiorSign.position.set(0,4.2,-5.77);interiorSign.parent=root;
    const interiorTexture=new BABYLON.DynamicTexture("shop-interior-sign-texture-"+x+"-"+z,{width:512,height:128},scene,false); interiorTexture.uScale=-1; interiorTexture.uOffset=1;interiorTexture.drawText(sign,null,86,"bold 56px Georgia","#f8e8c9","transparent",true);
    const interiorSignMat=new BABYLON.StandardMaterial("shop-interior-sign-material-"+x+"-"+z,scene);interiorSignMat.diffuseTexture=interiorTexture;interiorSignMat.emissiveColor=new BABYLON.Color3(.45,.34,.2);interiorSignMat.backFaceCulling=false;interiorSign.material=interiorSignMat;
    const ceilingLight=BABYLON.MeshBuilder.CreateSphere("shop-pendant-light",{diameter:.42,segments:10},scene);ceilingLight.position.set(0,6.65,0);ceilingLight.material=brass;ceilingLight.parent=root;
    const glow=new BABYLON.PointLight("shop-warm-light-"+x+"-"+z,new BABYLON.Vector3(x,5,z+1),scene);glow.diffuse=new BABYLON.Color3(1,.72,.43);glow.intensity=.42;glow.range=19;
    const signBoard=BABYLON.MeshBuilder.CreateBox("shop-sign",{width:w*.7,height:.85,depth:.25},scene); signBoard.position.set(0,5.2,d/2+.3); signBoard.material=gold; signBoard.parent=root;
    const label=BABYLON.MeshBuilder.CreatePlane("sign-text",{width:w*.66,height:.7},scene); label.position.set(0,5.2,d/2+.45); label.parent=root;
    const tex=new BABYLON.DynamicTexture("sign-texture",{width:512,height:128},scene,false); tex.uScale=-1; tex.uOffset=1; tex.hasAlpha=true; tex.drawText(sign, null, 88, "bold 58px Georgia", "#35271d", "transparent", true); const tm=new BABYLON.StandardMaterial("sign-mat",scene); tm.diffuseTexture=tex; tm.emissiveColor=new BABYLON.Color3(.5,.4,.25); tm.backFaceCulling=false; label.material=tm;
    return root;
  }
  building(-17,22,12,13,"#d7b99a","#f0d7b7","CAFÉ");
  building(17,22,12,13,"#c18c70","#e9c8a5","ARCADE");
  building(-17,39,12,13,"#c7a47d","#f2dfc2","GIFTS");
  building(17,39,12,13,"#b77e68","#ead2b5","BAKERY");
  // Castle: layered keep, wings, conical blue roofs and gold finials
  const castle = new BABYLON.TransformNode("castle",scene); castle.position.set(0,0,-23);
  function box(name,w,h,d,x,y,z,material,parent=castle){const m=BABYLON.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.material=material;m.parent=parent;return m;}
  function tower(x,z,r,h,material=roof){
    const shaft=BABYLON.MeshBuilder.CreateCylinder("turret",{height:h,diameter: r*1.45,tessellation:12},scene); shaft.position.set(x,h/2+2,z); shaft.material=stone; shaft.parent=castle;
    const cone=BABYLON.MeshBuilder.CreateCylinder("spire",{height:h*.75,diameterTop:0,diameterBottom:r*2,tessellation:12},scene); cone.position.set(x,h+2+h*.36,z); cone.material=material; cone.parent=castle;
    const fin=BABYLON.MeshBuilder.CreateSphere("finial",{diameter:.45,segments:8},scene);fin.position.set(x,h*1.75+2,z);fin.material=gold;fin.parent=castle;
  }
  box("castle-main",18,17,12,0,8.5,0,stone);
  box("castle-central",10,24,10,0,12,0,stone);
  box("castle-left-wing",8,12,9,-10,6,-1,stone); box("castle-right-wing",8,12,9,10,6,-1,stone);
  box("gate-shadow",5,8,.4,0,4,6.1,dark);
  const arch=BABYLON.MeshBuilder.CreateCylinder("gate-arch",{height:7,diameter:5,tessellation:24},scene); arch.rotation.z=Math.PI/2;arch.scaling.y=.5;arch.position.set(0,4,6.15);arch.material=gold;arch.parent=castle;
  tower(0,0,5,15,roofLight); tower(-8,-1,3.4,10); tower(8,-1,3.4,10); tower(-12,1,2.5,8,roofLight); tower(12,1,2.5,8,roofLight); tower(-5,-5,2.3,13); tower(5,-5,2.3,13);
  for(let x=-7;x<=7;x+=3.5){const win=BABYLON.MeshBuilder.CreateBox("castle-window",{width:.9,height:2.2,depth:.2},scene);win.position.set(x,9,6.12);win.material=roof;win.parent=castle;}
  // Castle entrance, balcony, decorative buttresses and banners.
  box("castle-great-door",3.2,5.2,.45,0,2.7,6.28,dark);
  box("castle-door-frame",4.1,.45,.65,0,5.4,6.28,gold);
  box("castle-balcony-floor",9,.45,2.1,0,13,6.8,stone);
  box("castle-balcony-front",8.6,1.15,.28,0,13.75,7.75,gold);
  for(let x=-3.8;x<=3.8;x+=1.25){const baluster=BABYLON.MeshBuilder.CreateCylinder("balcony-baluster",{height:1,diameter:.16,tessellation:8},scene);baluster.position.set(x,13.72,7.72);baluster.material=gold;baluster.parent=castle;}
  for(const x of [-9.2,9.2]){const buttress=BABYLON.MeshBuilder.CreateBox("castle-buttress",{width:2.2,height:9,depth:2.2},scene);buttress.position.set(x,4.5,5.2);buttress.material=stone;buttress.parent=castle;}
  for(const x of [-8,8]){const pole=BABYLON.MeshBuilder.CreateCylinder("castle-banner-pole",{height:5,diameter:.12},scene);pole.position.set(x,19,1);pole.material=gold;pole.parent=castle;const banner=BABYLON.MeshBuilder.CreatePlane("castle-banner",{width:1.8,height:2.6},scene);banner.position.set(x+.8,18.1,1);banner.material=red;banner.parent=castle;}

  // Trees and ornamental lamps
  const trunk=mat(scene,"tree-trunk","#604535"), leaves=mat(scene,"tree-leaves","#3d704d"), lampMat=mat(scene,"lamp-metal","#283342");
  for(let i=0;i<24;i++){
    const side=i%2===0?-1:1, z=-45+Math.floor(i/2)*7.5;
    const t=BABYLON.MeshBuilder.CreateCylinder("tree-trunk",{height:3,diameter:.55},scene);t.position.set(side*(19+Math.sin(i)*2),1.5,z);t.material=trunk;
    const crown=BABYLON.MeshBuilder.CreateSphere("tree-crown",{diameter:4.3,segments:8},scene);crown.position.set(t.position.x,4,z);crown.material=leaves;
  }
  for(let z=-8;z<65;z+=12){for(const x of [-12,12]){const pole=BABYLON.MeshBuilder.CreateCylinder("lamp-post",{height:4,diameter:.22},scene);pole.position.set(x,2,z);pole.material=lampMat;const bulb=BABYLON.MeshBuilder.CreateSphere("lamp",{diameter:.8},scene);bulb.position.set(x,4.2,z);bulb.material=gold;}}
  // 0.4 world dressing: benches, formal flower beds and richer park edges.
  const benchWood=mat(scene,"bench-wood","#76513b"), benchMetal=mat(scene,"bench-metal","#263746"), planterStone=mat(scene,"garden-planter-stone","#b7a88e"), flowerPink=mat(scene,"flower-pink","#d77d91"), flowerGold=mat(scene,"flower-gold","#e6bd61"), flowerWhite=mat(scene,"flower-white","#f3ead5");
  function parkBench(x,z,rotation=0){
    const root=new BABYLON.TransformNode("park-bench",scene);root.position.set(x,0,z);root.rotation.y=rotation;
    const seat=BABYLON.MeshBuilder.CreateBox("bench-seat",{width:3.2,height:.18,depth:.72},scene);seat.position.set(0,.75,0);seat.material=benchWood;seat.parent=root;
    const back=BABYLON.MeshBuilder.CreateBox("bench-back",{width:3.2,height:.85,depth:.16},scene);back.position.set(0,1.22,-.28);back.material=benchWood;back.parent=root;
    for(const lx of [-1.25,1.25]){const support=BABYLON.MeshBuilder.CreateBox("bench-support",{width:.16,height:.72,depth:.58},scene);support.position.set(lx,.38,0);support.material=benchMetal;support.parent=root;}
  }
  parkBench(-9,60,Math.PI/2);parkBench(9,60,-Math.PI/2);parkBench(-8,31,Math.PI/2);parkBench(8,31,-Math.PI/2);
  function flowerBed(x,z,width,depth){
    const bed=BABYLON.MeshBuilder.CreateBox("flower-bed",{width:width,height:.42,depth:depth},scene);bed.position.set(x,.21,z);bed.material=planterStone;
    const soil=mat(scene,"flower-soil-"+x+"-"+z,"#594638");const top=BABYLON.MeshBuilder.CreateBox("flower-bed-soil",{width:width-.22,height:.12,depth:depth-.22},scene);top.position.set(x,.45,z);top.material=soil;
    const colours=[flowerPink,flowerGold,flowerWhite];
    for(let i=0;i<9;i++){
      const fx=x-width*.38+(i%3)*width*.38,fz=z-depth*.3+Math.floor(i/3)*depth*.3;
      const stem=BABYLON.MeshBuilder.CreateCylinder("flower-stem",{height:.42,diameter:.055},scene);stem.position.set(fx,.7,fz);stem.material=leaves;
      const bloom=BABYLON.MeshBuilder.CreateSphere("flower-bloom",{diameter:.34,segments:8},scene);bloom.position.set(fx,.94,fz);bloom.material=colours[i%colours.length];
    }
  }
  flowerBed(-18,66,4.5,3);flowerBed(18,66,4.5,3);flowerBed(-18,52,4.5,3);flowerBed(18,52,4.5,3);
  flowerBed(-10,12,3.5,2.5);flowerBed(10,12,3.5,2.5);
  // Low decorative hedges soften the hub edges and frame the central approach.
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const hedge=BABYLON.MeshBuilder.CreateSphere("formal-hedge",{diameter:2.1,segments:8},scene);
      hedge.scaling.set(1.25,.62,.8);hedge.position.set(side*(18.5+i*.15),.78,59-i*3.1);hedge.material=leaves;
    }
  }
  // Additional facade quoins and moulded horizontal bands.
  for(const x of [-17,17])for(const z of [22,39]){
    for(const side of [-1,1])for(let y=1.1;y<=10.4;y+=1.65){
      const quoin=BABYLON.MeshBuilder.CreateBox("facade-stone-quoin",{width:.42,height:.72,depth:.34},scene);
      quoin.position.set(x+side*5.75,y,z+6.72);quoin.material=cream;
    }
    for(const y of [4.05,7.95,10.95]){
      const band=BABYLON.MeshBuilder.CreateBox("facade-moulding",{width:12.2,height:.14,depth:.28},scene);
      band.position.set(x,y,z+6.78);band.material=gold;
    }
  }
  // Cornices and roof-edge details give the Main Street facades more depth.
  for(const x of [-17,17]){
    for(const z of [22,39]){
      const cornice=BABYLON.MeshBuilder.CreateBox("facade-cornice",{width:12.7,height:.32,depth:13.5},scene);cornice.position.set(x,8.12,z);cornice.material=gold;
      const upperCornice=BABYLON.MeshBuilder.CreateBox("upper-cornice",{width:12.9,height:.24,depth:13.7},scene);upperCornice.position.set(x,11.35,z);upperCornice.material=cream;
      for(const wx of [-3.2,3.2]){
        const sill=BABYLON.MeshBuilder.CreateBox("upper-window-sill",{width:2.0,height:.18,depth:.45},scene);sill.position.set(x+wx,6.82,z+6.65);sill.material=gold;
      }
    }
  }
  // Detailed stylised-realistic player model.
  const player=new BABYLON.TransformNode("player",scene);player.position.set(0,0,132);
  let avatarParts;try{avatarParts=createDetailedAvatar(scene,player);}catch(error){console.error("Avatar model fallback:",error);avatarParts=createFallbackAvatar(scene,player);}
  const camera=new BABYLON.ArcRotateCamera("third-person-camera",-Math.PI/2,1.15,13,new BABYLON.Vector3(0,1.5,132),scene);camera.attachControl(canvas,true);camera.lowerRadiusLimit=7;camera.upperRadiusLimit=20;camera.lowerBetaLimit=.55;camera.upperBetaLimit=1.48;camera.wheelPrecision=45;camera.panningSensibility=0;camera.inertia=.82;scene.activeCamera=camera;
  const castleMarker=BABYLON.MeshBuilder.CreateTorus("castle-discovery-ring",{diameter:5,thickness:.12,tessellation:32},scene);castleMarker.position.set(0,.16,-11);castleMarker.rotation.x=Math.PI/2;castleMarker.material=gold;
  const shopMarker=BABYLON.MeshBuilder.CreateTorus("emporium-discovery-ring",{diameter:4,thickness:.12,tessellation:32},scene);shopMarker.position.set(-17,.16,11);shopMarker.rotation.x=Math.PI/2;shopMarker.material=gold;
  // Receive soft contact shadows across the main walkable surfaces.
  [ground,plaza,path].forEach(m=>m.receiveShadows=true);
  // Hub floor is created inside the isolated hub block; retrieve it by name here.
  const hubFloorMesh=scene.getMeshByName("arrival-hub");if(hubFloorMesh)hubFloorMesh.receiveShadows=true;
  // Keep the shadow map focused on the landmark silhouettes and player for browser performance.
  scene.meshes.forEach(m=>{
    if(m.name.startsWith("facade") || m.name.startsWith("upper-floor") || m.name==="roofline" || m.name==="tree-trunk" || m.name==="tree-crown" || ["turret","spire","castle-main","castle-central","castle-left-wing","castle-right-wing","entrance-pier"].includes(m.name)){
      shadows.addShadowCaster(m);
    }
  });
  player.getChildMeshes().filter(m=>/avatar-(tailored-jacket|head|hair-cap|upper-arm|forearm|thigh|calf|shoe-upper)$/.test(m.name)).forEach(m=>shadows.addShadowCaster(m));
  // Fine architectural trim makes the shopfronts read as built structures rather than plain blocks.
  scene.meshes.filter(m=>m.name==="shop-window-lower" || m.name==="window").forEach((m,i)=>{
    const frame=BABYLON.MeshBuilder.CreateBox("window-frame-detail",{width:m.getBoundingInfo().boundingBox.extendSize.x*2+.24,height:m.getBoundingInfo().boundingBox.extendSize.y*2+.24,depth:.12},scene);
    frame.position.copyFrom(m.position); frame.position.z+=.13; frame.parent=m.parent; frame.material=gold;
  });
  // Small paving joints add scale and definition to the arrival plaza and Main Street.
  const jointMat=mat(scene,"paving-joints","#b6aa96");
  for(let z=-14;z<=82;z+=4){
    const joint=BABYLON.MeshBuilder.CreateBox("paving-joint",{width:21.7,height:.018,depth:.035},scene);
    joint.position.set(0,.065,z); joint.material=jointMat;
  }
  for(let x=-34;x<=34;x+=4){
    const joint=BABYLON.MeshBuilder.CreateBox("plaza-joint",{width:.035,height:.018,depth:50},scene);
    joint.position.set(x,.061,112); joint.material=jointMat;
  }
  return {scene,player,camera,castleMarker,shopMarker,leftGatePivot,rightGatePivot,avatarParts};
}

function createFallbackAvatar(scene,player){
 const mm=(n,c)=>mat(scene,"fallback-"+n,c);
 const skin=mm("skin",state.avatar.skin),hair=mm("hair",state.avatar.hair),outfit=mm("outfit",state.avatar.outfit),trousers=mm("trousers",state.avatar.trousers),dark=mm("dark","#242a34"),gold=mm("gold","#d6ad58");
 const sph=(n,x,y,z,sx,sy,sz,m,parent=player)=>{const o=BABYLON.MeshBuilder.CreateSphere(n,{diameter:1,segments:12},scene);o.position.set(x,y,z);o.scaling.set(sx,sy,sz);o.material=m;o.parent=parent;return o;};
 const box=(n,x,y,z,w,h,d,m)=>{const o=BABYLON.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);o.position.set(x,y,z);o.material=m;o.parent=player;return o;};
 const body=sph("fallback-body",0,1.48,0,.9,1.12,.54,outfit),head=sph("fallback-head",0,2.55,.02,.78,.88,.72,skin),hairCap=sph("fallback-hair",0,2.91,-.03,.84,.42,.78,hair),neck=sph("fallback-neck",0,2.02,0,.3,.35,.3,skin);
 sph("fallback-eye-left",-.16,2.59,.34,.09,.12,.05,dark);sph("fallback-eye-right",.16,2.59,.34,.09,.12,.05,dark);
 const waist=sph("fallback-waist",0,1.02,0,.7,.35,.5,outfit),hips=sph("fallback-hips",0,.82,0,.75,.4,.54,trousers);
 const legPivots=[],legs=[],armPivots=[],shoulderParts=[];
 for(const side of [-1,1]){
  const leg=new BABYLON.TransformNode("fallback-leg-pivot",scene);leg.position.set(side*.2,1.05,0);leg.parent=player;legPivots.push(leg);
  legs.push(sph("fallback-leg",0,-.42,0,.3,.9,.34,trousers,leg),sph("fallback-shoe",0,-.9,.12,.38,.2,.55,dark,leg));
  const arm=new BABYLON.TransformNode("fallback-arm-pivot",scene);arm.position.set(side*.52,1.85,0);arm.parent=player;armPivots.push(arm);
  sph("fallback-arm",0,-.38,0,.3,.9,.32,outfit,arm);sph("fallback-hand",0,-.83,.04,.23,.24,.22,skin,arm);
  shoulderParts.push(sph("fallback-shoulder",side*.5,1.85,0,.36,.36,.36,outfit));
 }
 const cape=box("fallback-cape",0,1.35,-.32,.9,1.2,.1,gold),capeHem=box("fallback-cape-hem",0,.73,-.32,.92,.08,.12,gold),sash=box("fallback-sash",.2,1.4,.28,.12,.9,.08,gold),collar=box("fallback-collar",0,2.02,.25,.4,.12,.1,gold),stripe=box("fallback-stripe",0,1.5,.28,.6,.12,.04,gold);
 const nameTagTexture=new BABYLON.DynamicTexture("fallback-name-tag",{width:256,height:64},scene,false);
 return {body,head,hair:hairCap,legs,arms:armPivots,hairBun:sph("fallback-bun",0,3.1,-.3,.25,.25,.25,hair),hairLocks:[],cape,capeHem,sash,collar,collarParts:[collar],nameTagTexture,skinParts:[neck],legPivots,armPivots,shoulderParts,waist,hips,hairStyleParts:{bun:[],long:[],curly:[],spiky:[]},alwaysHair:[hairCap],outfitDetails:[stripe]};
}


function makeEmergencyScene(){
 const scene=new BABYLON.Scene(engine);scene.clearColor=new BABYLON.Color4(.58,.72,.82,1);
 const light=new BABYLON.HemisphericLight("emergency-light",new BABYLON.Vector3(0,1,0),scene);light.intensity=1;
 const floor=BABYLON.MeshBuilder.CreateGround("emergency-ground",{width:100,height:100},scene);floor.material=mat(scene,"emergency-floor","#8b9c86");
 const player=new BABYLON.TransformNode("emergency-player",scene);player.position.set(0,0,10);const avatarParts=createFallbackAvatar(scene,player);
 const camera=new BABYLON.ArcRotateCamera("emergency-camera",-Math.PI/2,1.15,10,new BABYLON.Vector3(0,1.5,10),scene);camera.attachControl(canvas,true);scene.activeCamera=camera;
 const marker=BABYLON.MeshBuilder.CreateTorus("emergency-castle-marker",{diameter:2,thickness:.15},scene);marker.position.set(0,.2,-12);marker.material=mat(scene,"emergency-marker","#e8c77b");
 const shopMarker=BABYLON.MeshBuilder.CreateTorus("emergency-shop-marker",{diameter:2,thickness:.15},scene);shopMarker.position.set(-8,.2,0);shopMarker.material=mat(scene,"emergency-shop","#e8c77b");
 const leftGatePivot=new BABYLON.TransformNode("emergency-left-gate",scene),rightGatePivot=new BABYLON.TransformNode("emergency-right-gate",scene);
 const jet=BABYLON.MeshBuilder.CreateCylinder("fountain-jet",{height:1,diameter:.1},scene);jet.position.y=2;
 const top=BABYLON.MeshBuilder.CreateSphere("fountain-top",{diameter:.4},scene);top.position.y=2.7;
 return {scene,player,camera,avatarParts,castleMarker:marker,shopMarker,leftGatePivot,rightGatePivot};
}

function makeRecoveryScene(){
  const scene=new BABYLON.Scene(engine);
  scene.clearColor=new BABYLON.Color4(.58,.72,.82,1);
  const light=new BABYLON.HemisphericLight("recovery-light",new BABYLON.Vector3(0,1,0),scene);light.intensity=1;
  const ground=BABYLON.MeshBuilder.CreateGround("recovery-ground",{width:180,height:180},scene);ground.material=mat(scene,"recovery-grass","#64866a");
  const plaza=BABYLON.MeshBuilder.CreateGround("recovery-plaza",{width:78,height:58},scene);plaza.position.set(0,.03,112);plaza.material=mat(scene,"recovery-paving","#c9c0ad");
  const fountain=BABYLON.MeshBuilder.CreateCylinder("fountain-base",{height:1,diameter:12,tessellation:32},scene);fountain.position.set(0,.5,112);fountain.material=mat(scene,"recovery-stone","#b6a17c");
  const water=BABYLON.MeshBuilder.CreateCylinder("fountain-water",{height:.3,diameter:10,tessellation:32},scene);water.position.set(0,1,112);water.material=mat(scene,"recovery-water","#6eabc0");
  const fountainJet=BABYLON.MeshBuilder.CreateCylinder("fountain-jet",{height:2,diameter:.18,tessellation:12},scene);fountainJet.position.set(0,2.5,112);fountainJet.material=mat(scene,"recovery-jet","#e8c77b");
  const fountainTop=BABYLON.MeshBuilder.CreateSphere("fountain-top",{diameter:.8,segments:12},scene);fountainTop.position.set(0,3.5,112);fountainTop.material=mat(scene,"recovery-top","#e8c77b");
  const player=new BABYLON.TransformNode("player",scene);player.position.set(0,0,132);
  let avatarParts;try{avatarParts=createDetailedAvatar(scene,player);}catch(error){console.error("Avatar model fallback:",error);avatarParts=createFallbackAvatar(scene,player);}
  const camera=new BABYLON.ArcRotateCamera("recovery-third-person-camera",-Math.PI/2,1.15,13,new BABYLON.Vector3(0,1.5,132),scene);camera.attachControl(canvas,true);camera.lowerRadiusLimit=7;camera.upperRadiusLimit=20;camera.lowerBetaLimit=.55;camera.upperBetaLimit=1.48;camera.panningSensibility=0;camera.inertia=.82;
  const marker=BABYLON.MeshBuilder.CreateTorus("recovery-marker",{diameter:3,thickness:.25},scene);marker.position.set(0,.4,-18);marker.material=mat(scene,"recovery-marker-mat","#e8c77b");
  const shopMarker=BABYLON.MeshBuilder.CreateTorus("recovery-shop-marker",{diameter:2,thickness:.2},scene);shopMarker.position.set(-17,.4,11);shopMarker.material=mat(scene,"recovery-shop-mat","#e8c77b");
  const leftGatePivot=new BABYLON.TransformNode("recovery-left-gate",scene),rightGatePivot=new BABYLON.TransformNode("recovery-right-gate",scene);
  return {scene,player,camera,castleMarker:marker,shopMarker,leftGatePivot,rightGatePivot,avatarParts};
}
let sceneRecoveryError=null;
let world;
try{world=makeScene();}catch(error){sceneRecoveryError=error;console.error("Virtual Kingdom scene recovery:",error);try{world=makeRecoveryScene();}catch(recoveryError){console.error("Recovery scene failed:",recoveryError);world=makeEmergencyScene();}}



let previewEngine=null,previewScene=null,previewParts=null;
function applyAvatarPreview(){
 if(!previewParts)return;
 const p=previewParts;
 const colours={skin:BABYLON.Color3.FromHexString(state.avatar.skin),hair:BABYLON.Color3.FromHexString(state.avatar.hair),outfit:BABYLON.Color3.FromHexString(state.avatar.outfit),trousers:BABYLON.Color3.FromHexString(state.avatar.trousers)};
 p.head.material.diffuseColor=colours.skin;p.skinParts.forEach(m=>m.material.diffuseColor=colours.skin);
 p.hair.material.diffuseColor=colours.hair;p.alwaysHair.forEach(m=>m.material.diffuseColor=colours.hair);
 Object.values(p.hairStyleParts).flat().forEach(m=>m.setEnabled(false));
 if(p.hairStyleParts[state.avatar.hairStyle])p.hairStyleParts[state.avatar.hairStyle].forEach(m=>m.setEnabled(true));
 p.body.material.diffuseColor=colours.outfit;p.legs.forEach(m=>m.material.diffuseColor=colours.trousers);
 p.armPivots.forEach(pivot=>pivot.getChildMeshes().forEach(m=>{if(m.material&&!m.name.includes("hand")&&!m.name.includes("finger"))m.material.diffuseColor=colours.outfit;}));
 p.shoulderParts.forEach(m=>m.material.diffuseColor=colours.outfit);p.waist.material.diffuseColor=colours.outfit;p.hips.material.diffuseColor=colours.trousers;
 p.body.scaling.x=state.avatar.gender==="female"?.88:.94;p.waist.scaling.x=state.avatar.gender==="female"?.64:.68;p.hips.scaling.x=state.avatar.gender==="female"?.84:.76;
 p.cape.setEnabled(state.avatar.outfitStyle==="royal");p.capeHem.setEnabled(state.avatar.outfitStyle==="royal");p.sash.setEnabled(state.avatar.outfitStyle==="adventurer");
 p.collarParts.forEach(m=>m.setEnabled(state.avatar.outfitStyle==="royal"));p.outfitDetails[0].setEnabled(state.avatar.outfitStyle==="classic");
}
function initAvatarPreview(){
 const canvas=document.getElementById("creator-preview-canvas");if(!canvas||!BABYLON.Engine.isSupported())return;
 try{
  previewEngine=new BABYLON.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,adaptToDeviceRatio:true});
  previewScene=new BABYLON.Scene(previewEngine);previewScene.clearColor=new BABYLON.Color4(.09,.15,.23,1);
  const hemi=new BABYLON.HemisphericLight("preview-hemi",new BABYLON.Vector3(0,1,0),previewScene);hemi.intensity=1.05;
  const key=new BABYLON.DirectionalLight("preview-key",new BABYLON.Vector3(-.4,-1,.5),previewScene);key.intensity=.65;
  const ground=BABYLON.MeshBuilder.CreateGround("preview-floor",{width:8,height:8},previewScene);const gm=mat(previewScene,"preview-floor-mat","#34495d");ground.material=gm;ground.position.y=-.04;
  const root=new BABYLON.TransformNode("preview-avatar-root",previewScene);
  try{previewParts=createDetailedAvatar(previewScene,root);}catch(error){console.warn("Detailed preview fallback:",error);previewParts=createFallbackAvatar(previewScene,root);}
  const camera=new BABYLON.ArcRotateCamera("preview-camera",-Math.PI/2,1.22,5.9,new BABYLON.Vector3(0,1.65,0),previewScene);camera.lowerRadiusLimit=4.8;camera.upperRadiusLimit=7.2;camera.wheelPrecision=70;camera.panningSensibility=0;camera.attachControl(canvas,true);previewScene.activeCamera=camera;
  applyAvatarPreview();
  previewEngine.runRenderLoop(()=>{if(!document.getElementById("character-creator")?.classList.contains("hidden"))previewScene.render();});
  window.addEventListener("resize",()=>previewEngine?.resize());
 }catch(error){console.error("Avatar preview unavailable:",error);}
}

function applyAvatarAppearance(){
  const p=world.avatarParts,skin=BABYLON.Color3.FromHexString(state.avatar.skin),hair=BABYLON.Color3.FromHexString(state.avatar.hair),outfit=BABYLON.Color3.FromHexString(state.avatar.outfit),trousers=BABYLON.Color3.FromHexString(state.avatar.trousers);
  p.head.material.diffuseColor=skin;p.skinParts.forEach(part=>part.material.diffuseColor=skin);
  p.hair.material.diffuseColor=hair;p.alwaysHair.forEach(part=>part.material.diffuseColor=hair);
  Object.values(p.hairStyleParts).flat().forEach(part=>{part.material.diffuseColor=hair;part.setEnabled(false);});
  if(p.hairStyleParts[state.avatar.hairStyle])p.hairStyleParts[state.avatar.hairStyle].forEach(part=>part.setEnabled(true));
  p.body.material.diffuseColor=outfit;p.legs.forEach(part=>part.material.diffuseColor=trousers);
  p.armPivots.forEach(pivot=>pivot.getChildMeshes().forEach(part=>{if(part.material&&!part.name.includes("avatar-hand")&&!part.name.includes("avatar-finger"))part.material.diffuseColor=outfit;}));p.shoulderParts.forEach(part=>part.material.diffuseColor=outfit);
  p.waist.material.diffuseColor=outfit;p.hips.material.diffuseColor=trousers;
  p.body.scaling.x=state.avatar.gender==="female"?.88:.94;p.waist.scaling.x=state.avatar.gender==="female"?.64:.68;p.hips.scaling.x=state.avatar.gender==="female"?.84:.76;
  p.cape.setEnabled(state.avatar.outfitStyle==="royal");p.capeHem.setEnabled(state.avatar.outfitStyle==="royal");p.sash.setEnabled(state.avatar.outfitStyle==="adventurer");
  p.collarParts.forEach(part=>part.setEnabled(state.avatar.outfitStyle==="royal"));p.outfitDetails[0].setEnabled(state.avatar.outfitStyle==="classic");
  p.nameTagTexture.clear();p.nameTagTexture.drawText(state.avatar.name||"Park Guest",null,82,"bold 48px Arial","#fff5df","#182438",true);
  applyAvatarPreview();
}

applyAvatarAppearance();
initAvatarPreview();
try{const progress=JSON.parse(localStorage.getItem("vk-progress")||"null");if(progress){if(Number.isFinite(progress.coins))state.coins=Math.max(0,progress.coins);if(Array.isArray(progress.ownedItems))state.ownedItems=progress.ownedItems.filter(x=>typeof x==="string");if(Array.isArray(progress.discoveries))progress.discoveries.forEach(x=>{if(["castle","emporium"].includes(x))state.discoveries.add(x);});ui.coins.textContent=state.coins;updateQuest();}}catch(_){}
try{const inv=JSON.parse(localStorage.getItem("vk-inventory")||"null");if(inv){if(Array.isArray(inv.pins))state.pins=inv.pins.filter(id=>!!pinById(id));if(Array.isArray(inv.displayedPins))state.displayedPins=inv.displayedPins.filter(id=>state.pins.includes(id)).slice(0,15);if(state.displayedPins.length===0&&state.pins.length)state.displayedPins=state.pins.slice(0,Math.min(3,state.pins.length));if(state.pins.includes(inv.activePin))state.activePin=inv.activePin;if(Array.isArray(inv.items))state.inventoryItems=inv.items;}}catch(_){}
if(!state.pins.length){const legacy={"Castle Discovery Pin":"castle-pin","Café Belle Pin":"cafe-pin","Discovery Arcade Pin":"arcade-pin","Castle Gifts Pin":"gifts-pin","Bakery Treat Pin":"bakery-pin"};try{const old=JSON.parse(localStorage.getItem("vk-progress")||"null");if(Array.isArray(old?.pins)){state.pins=old.pins.map(x=>legacy[x]).filter(Boolean);state.displayedPins=state.pins.slice(0,Math.min(3,state.pins.length));}}catch(_){}}
if(!state.activePin&&state.displayedPins.length)state.activePin=state.displayedPins[0];

const enterButton=document.getElementById("enter-park");
const visitShopButton=document.getElementById("visit-shop");
const readNewsButton=document.getElementById("read-news");
const guestServicesButton=document.getElementById("guest-services");
guestServicesButton.addEventListener("click",()=>openPanel("guest-services"));
readNewsButton.addEventListener("click",()=>openPanel("news"));
visitShopButton.addEventListener("click",()=>{if(state.nearStore){state.activeShop=state.nearStore;openPanel("shop");}});
enterButton.addEventListener("click",()=>{
  if(state.gateOpened)return;
  state.gateOpened=true;
  showToast("The gates are opening. Welcome to Disneyland Paris!");
  enterButton.classList.add("hidden");
});
function showToast(message){ui.toast.textContent=message;ui.toast.classList.remove("hidden");clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>ui.toast.classList.add("hidden"),2300);}
if(sceneRecoveryError)setTimeout(()=>showToast("Scenery recovery: "+String(sceneRecoveryError.message||sceneRecoveryError).slice(0,90)),1000);
function updateQuest(){
  // Quest progress lives in the Quest Journal, never as a permanent HUD card.
  if(!ui.panel.classList.contains("hidden")&&ui.panelTitle.textContent==="Quest Journal")openPanel("quest");
}
function discover(id,label){if(state.discoveries.has(id))return;state.discoveries.add(id);updateQuest();showToast("Discovery unlocked: "+label+" · +50 coins");state.coins+=50;ui.coins.textContent=state.coins;saveProgress();}
function saveAvatar(){try{localStorage.setItem("vk-avatar",JSON.stringify(state.avatar));}catch(_){}}
function saveProgress(){try{localStorage.setItem("vk-progress",JSON.stringify({coins:state.coins,ownedItems:state.ownedItems,discoveries:[...state.discoveries]}));}catch(_){}saveInventory();}
function saveInventory(){try{localStorage.setItem("vk-inventory",JSON.stringify({pins:state.pins,displayedPins:state.displayedPins,activePin:state.activePin,items:state.inventoryItems}));}catch(_){}}

// Simple illustrated zone map shared by the mini-map and full-screen map.
function drawZoneMap(canvas,zoom=1,mini=false){
  if(!canvas||!world)return;
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
  const bounds={minX:-44,maxX:44,minZ:-64,maxZ:150};
  const base=Math.min(w/(bounds.maxX-bounds.minX),h/(bounds.maxZ-bounds.minZ)),scale=base*zoom;
  const centerZ=zoom<=.72?43:world.player.position.z;
  const sx=x=>w/2+x*scale,sy=z=>h/2-(z-centerZ)*scale;
  const line=(pts,color,width)=>{ctx.beginPath();pts.forEach(([x,z],i)=>i?ctx.lineTo(sx(x),sy(z)):ctx.moveTo(sx(x),sy(z)));ctx.strokeStyle=color;ctx.lineWidth=Math.max(width,scale*width);ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();};
  const label=(t,x,z,size=11,color="#f4e7ca")=>{ctx.font="700 "+Math.max(mini?7:9,Math.min(size,scale*1.15))+"px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=3;ctx.strokeStyle="#172a38";ctx.strokeText(t,sx(x),sy(z));ctx.fillStyle=color;ctx.fillText(t,sx(x),sy(z));};
  const dot=(x,z,r,color,stroke="#fff2d5")=>{ctx.beginPath();ctx.arc(sx(x),sy(z),Math.max(mini?2.5:4,scale*r),0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.lineWidth=Math.max(1,scale*.12);ctx.strokeStyle=stroke;ctx.stroke();};
  const block=(x,z,bw,bd,color,stroke="#e8d4ad")=>{ctx.fillStyle=color;ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(sx(x-bw/2),sy(z+bd/2),bw*scale,bd*scale,Math.max(3,scale*.6));ctx.fill();ctx.stroke();};
  ctx.fillStyle="#29483d";ctx.fillRect(0,0,w,h);
  for(let i=0;i<50;i++){const x=-41+(i*17%83),z=-59+(i*29%205);dot(x,z,.3,"#3d6249","#3d6249");}
  // VMK-inspired Esplanade: social hub, services, quests, pins and central fountain.
   block(0,112,78,58,"#b6a98f","#e1d3b7");block(0,112,72,52,"#c7baa1","#e8dcc6");dot(0,112,6.2,"#5d9ab0","#e2c77f");dot(-27,113,2.1,"#c98e87");dot(27,113,2.1,"#c59a55");
   label("VIRTUAL KINGDOM ESPLANADE",0,137,13);if(!mini){label("GUEST SERVICES",-27,103,9);label("PARK NEWS",27,103,9);label("PIN TRADING STALL",27,82,9);label("WELCOME",0,143,8);}
   block(0,67,72,36,"#c7baa1","#e8dcc6");block(0,67,26,36,"#b6a17c","#e1d3b7");
   for(const side of [-1,1]){for(const z of [56,68,80])dot(side*29,z,1.8,"#3d704d","#d0bd91");line([[side*36,52],[side*36,82]],"#9a855e",1.5);}
    line([[-40,84],[-13.5,84]],"#d4c19d",2);line([[13.5,84],[40,84]],"#d4c19d",2);line([[-40,84],[-40,143],[40,143],[40,84]],"#d4c19d",2);
   block(0,61,13,2,"#344d68","#d0ad69");label("PARK DIRECTORY",0,57,8);
   line([[-13,47],[-9,47],[0,47],[9,47],[13,47]],"#e4c77e",3.4);dot(-10,47,1.3,"#d8c59f");dot(10,47,1.3,"#d8c59f");label("DISNEYLAND PARK GATES",0,53,10,"#f5d88f");
   block(0,0,22,92,"#c4b69a","#e1d4bb");line([[-11,39],[-11,22],[-11,5]],"#dfd0b1",1.2);line([[11,39],[11,22],[11,5]],"#dfd0b1",1.2);label("MAIN STREET U.S.A.",0,4,13);
   const buildings=[[-17,39,"CASTLE GIFTS"],[17,39,"MARKET BAKERY"],[-17,22,"CAFÉ BELLE"],[17,22,"DISCOVERY ARCADE"],[-17,11,"EMPORIUM"]];buildings.forEach(([x,z,name])=>{block(x,z,9.5,7.5,"#d7b987");dot(x,z,.95,"#f0d7a2");if(!mini&&scale>2.1)label(name,x,z-6,9,"#fff1d5");});
   block(0,-18,28,22,"#52745a","#9cb08a");dot(0,-18,6.5,"#d9d1bd","#f2dfb8");ctx.fillStyle="#547aa3";ctx.beginPath();ctx.moveTo(sx(0),sy(-18)-scale*8);ctx.lineTo(sx(0)-scale*5,sy(-18)+scale*1.5);ctx.lineTo(sx(0)+scale*5,sy(-18)+scale*1.5);ctx.closePath();ctx.fill();
   if(!mini){label("SLEEPING BEAUTY CASTLE",0,-30,12);block(0,-49,16,5,"#455b72","#a7b7c4");label("FUTURE PARK EXPANSION",0,-49,9,"#d7e2e9");ctx.save();ctx.translate(w-35,34);ctx.fillStyle="#f4e5c6";ctx.font="bold 13px sans-serif";ctx.textAlign="center";ctx.fillText("N",0,-12);ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(-5,4);ctx.lineTo(0,1);ctx.lineTo(5,4);ctx.closePath();ctx.fillStyle="#d9b86f";ctx.fill();ctx.restore();}
   const px=sx(world.player.position.x),py=sy(world.player.position.z);ctx.beginPath();ctx.arc(px,py,mini?6:9,0,Math.PI*2);ctx.fillStyle="#f8df91";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=mini?2:3;ctx.stroke();ctx.beginPath();ctx.arc(px,py,mini?2:3,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();
}
function openPanel(type){
  ui.panel.classList.remove("hidden");
  ui.panel.classList.remove("map-panel");
  if(type==="shop"){
    const stores={
      emporium:{name:"The Emporium",intro:"Collect beautiful enamel-style keepsake pins for your lanyard.",items:[{id:"castle-pin",name:"Sleeping Beauty Castle",detail:"A golden park icon pin.",price:100},{id:"mouse-icon-pin",name:"Classic Mouse Icon",detail:"A character collection pin.",price:125},{id:"fireworks-pin",name:"Castle Fireworks",detail:"A night-time spectacular pin.",price:110}]},
      cafe:{name:"Café Belle",intro:"A little Main Street memory, finished in colourful enamel.",items:[{id:"cafe-pin",name:"Café Belle",detail:"A Main Street dining pin.",price:75}]},
      arcade:{name:"Discovery Arcade",intro:"A collectible from the charm of Main Street.",items:[{id:"arcade-pin",name:"Discovery Arcade",detail:"A limited launch celebration pin.",price:90}]},
      gifts:{name:"Castle Gifts",intro:"Bring home a royal park keepsake.",items:[{id:"gifts-pin",name:"Castle Gifts",detail:"A castle courtyard pin.",price:85}]},
      bakery:{name:"Market Street Bakery",intro:"A sweet little souvenir from Main Street.",items:[{id:"bakery-pin",name:"Market Street Bakery",detail:"A Main Street dining pin.",price:80}]}
    };
    const store=stores[state.activeShop]||stores.emporium;ui.panelTitle.textContent=store.name;
    ui.panelContent.innerHTML='<p class="empty-note">'+store.intro+'</p>'+store.items.map(item=>{const pin=pinById(item.id);return '<div class="shop-item">'+pinArtwork(pin,"small")+'<div class="item-info"><strong>'+item.name+'</strong><small>'+item.detail+' · '+item.price+' Park Coins</small></div><button class="gold-button" data-buy-item="'+item.id+'">'+(state.pins.includes(item.id)?"OWNED":item.price+' ✧')+'</button></div>';}).join('')+'<p class="empty-note">Your balance: <strong>'+state.coins+' Park Coins</strong></p>';
    store.items.forEach(item=>{const button=ui.panelContent.querySelector('[data-buy-item="'+item.id+'"]');button.disabled=state.pins.includes(item.id)||state.coins<item.price;button.addEventListener("click",()=>{if(state.pins.includes(item.id)||state.coins<item.price)return;state.coins-=item.price;state.ownedItems.push(item.id);state.pins.push(item.id);if(state.displayedPins.length<15)state.displayedPins.push(item.id);if(!state.activePin)state.activePin=item.id;ui.coins.textContent=state.coins;saveProgress();showToast(item.name+" added to your pin collection!");openPanel("lanyard");});});
  }else if(type==="lanyard"){
    ui.panelTitle.textContent="My Pin Lanyard";
    const slots=Array.from({length:15},(_,i)=>{const id=state.displayedPins[i],pin=pinById(id);return pin?'<div class="lanyard-slot '+(state.activePin===id?"pin-slot-active":"")+'">'+pinArtwork(pin,"small")+'<span class="pin-label">'+pin.name+'</span></div>':'<div class="lanyard-slot empty">+<br>Empty slot</div>';}).join("");
    const cards=state.pins.map(id=>{const pin=pinById(id);if(!pin)return "";const worn=state.displayedPins.includes(id);return '<article class="pin-card">'+pinArtwork(pin)+'<strong>'+pin.name+'</strong><small>'+pin.subtitle+'</small><span class="pin-rarity">'+pin.rarity+'</span><div class="pin-card-actions"><button class="pin-action" data-pin-active="'+id+'" '+(!worn?"disabled":"")+'>'+(state.activePin===id?"ACTIVE":"Set active")+'</button><button class="pin-action secondary" data-pin-toggle="'+id+'">'+(worn?"Remove":"Display")+'</button></div></article>';}).join("");
    ui.panelContent.innerHTML='<p class="pin-collection-intro">Your lanyard is your public collection. Display up to 15 pins and select one active pin for future abilities.</p><div class="lanyard-board"><div class="lanyard-strap"></div><div class="lanyard-grid">'+slots+'</div></div><div class="pin-detail">'+(state.activePin&&pinById(state.activePin)?pinArtwork(pinById(state.activePin),"small"):"")+'<div class="pin-detail-copy"><strong>Active pin</strong><small>'+(state.activePin&&pinById(state.activePin)?pinById(state.activePin).name:"Choose a displayed pin")+' · Special abilities are planned for a later phase.</small></div></div>'+(cards?'<div class="pin-grid">'+cards+'</div>':'<p class="empty-note">Your lanyard is waiting for its first enamel pin. Visit the Emporium to start collecting.</p>')+'<div class="pin-trade-note">VMK-inspired display: up to 15 visible pins. Player-to-player trading and pin powers will be added as dedicated systems.</div>';
    ui.panelContent.querySelectorAll("[data-pin-toggle]").forEach(btn=>btn.addEventListener("click",()=>{const id=btn.dataset.pinToggle;if(state.displayedPins.includes(id)){state.displayedPins=state.displayedPins.filter(x=>x!==id);if(state.activePin===id)state.activePin=state.displayedPins[0]||null;}else if(state.displayedPins.length<15)state.displayedPins.push(id);else showToast("Your lanyard is full. Remove a pin first.");saveInventory();openPanel("lanyard");}));
    ui.panelContent.querySelectorAll("[data-pin-active]").forEach(btn=>btn.addEventListener("click",()=>{if(!state.displayedPins.includes(btn.dataset.pinActive))return;state.activePin=btn.dataset.pinActive;saveInventory();openPanel("lanyard");}));
  }else if(type==="backpack"){
    ui.panelTitle.textContent="My Backpack";const stored=state.pins.filter(id=>!state.displayedPins.includes(id));
    const cards=stored.map(id=>{const pin=pinById(id);return '<article class="pin-card">'+pinArtwork(pin)+'<strong>'+pin.name+'</strong><small>'+pin.subtitle+'</small><span class="pin-rarity">'+pin.rarity+'</span><div class="pin-card-actions"><button class="pin-action" data-pin-wear="'+id+'">Add to lanyard</button></div></article>';}).join("");
    ui.panelContent.innerHTML='<p class="pin-collection-intro">Your backpack stores collected pins that are not currently displayed. General items and souvenirs will live here too.</p><div class="backpack-section"><h3>Pin storage · '+stored.length+' stored</h3>'+(cards?'<div class="pin-grid">'+cards+'</div>':'<p class="empty-note">No stored pins. Remove a pin from your lanyard to store it here.</p>')+'</div><div class="backpack-section"><h3>Items</h3><p class="empty-note">Park items, souvenirs and useful objects will be added in a future update.</p></div>';
    ui.panelContent.querySelectorAll("[data-pin-wear]").forEach(btn=>btn.addEventListener("click",()=>{if(state.displayedPins.length>=15){showToast("Your lanyard is full. Remove a pin first.");return;}state.displayedPins.push(btn.dataset.pinWear);if(!state.activePin)state.activePin=btn.dataset.pinWear;saveInventory();openPanel("backpack");}));
  }else if(type==="avatar"){
    ui.panelTitle.textContent="My Avatar";
    const fields=[["gender","Character style"],["skin","Skin tone"],["hair","Hair colour"],["outfit","Outfit colour"],["trousers","Trousers"]];
    ui.panelContent.innerHTML='<p class="empty-note">Update your character. Changes appear on the 3D avatar and save automatically.</p><label class="avatar-field"><span>Character name</span><input id="avatar-name" maxlength="18" value="'+state.avatar.name+'"></label>'+fields.map(([key,label])=>'<label class="avatar-field"><span>'+label+'</span><select data-avatar-choice="'+key+'">'+(key==="gender"?["male","female"].map(v=>'<option value="'+v+'" '+(state.avatar.gender===v?"selected":"")+'>'+(v==="male"?"Male":"Female")+'</option>').join(""):avatarPalettes[key].map(color=>'<option value="'+color+'" '+(state.avatar[key]===color?"selected":"")+'>'+(avatarColourNames[key]?.[color]||color.toUpperCase())+'</option>').join(""))+'</select></label>').join("")+'<label class="avatar-field"><span>Hairstyle</span><select data-avatar-choice="hairStyle">'+hairStyles.map(v=>'<option value="'+v+'" '+(state.avatar.hairStyle===v?"selected":"")+'>'+v+'</option>').join("")+'</select></label><label class="avatar-field"><span>Outfit style</span><select data-avatar-choice="outfitStyle">'+outfitStyles.map(v=>'<option value="'+v+'" '+(state.avatar.outfitStyle===v?"selected":"")+'>'+v+'</option>').join("")+'</select></label><div class="avatar-preview-note">✦ Appearance updates instantly</div>';
    document.getElementById("avatar-name").addEventListener("change",e=>{state.avatar.name=e.target.value.trim().slice(0,18)||"Park Guest";saveAvatar();});
    ui.panelContent.querySelectorAll("[data-avatar-choice]").forEach(select=>select.addEventListener("change",()=>{const key=select.dataset.avatarChoice;const valid=key==="gender"?["male","female"].includes(select.value):key==="hairStyle"?hairStyles.includes(select.value):key==="outfitStyle"?outfitStyles.includes(select.value):avatarPalettes[key]?.includes(select.value);if(!valid)return;state.avatar[key]=select.value;applyAvatarAppearance();saveAvatar();showToast("Avatar updated!");}));
  }else if(type==="guest-services"){
    ui.panelTitle.textContent="Guest Services";
    ui.panelContent.innerHTML='<p class="map-intro">Welcome to the Kingdom. The Guest Services pavilion is your starting point for help around the park.</p><article class="news-story"><span class="quest-journal-kicker">PARK INFORMATION</span><h3>Make the most of your visit</h3><p>Use the zone map to find your way around, visit the shops along Main Street and check the Quest Journal for your current objectives.</p></article><article class="news-story"><span class="quest-journal-kicker">GUEST SUPPORT</span><h3>Services coming soon</h3><p>Lost property, accessibility information, park help and player support will be available here as the world develops.</p></article><button class="gold-button" id="guest-map-button">OPEN PARK MAP</button>';
    document.getElementById("guest-map-button").addEventListener("click",()=>openPanel("map"));
  }else if(type==="news"){
    ui.panelTitle.textContent="Virtual Kingdom News";
    ui.panelContent.innerHTML='<p class="map-intro">The latest announcements from around the Kingdom. This noticeboard will become the in-game news and event hub.</p><article class="news-story"><span class="quest-journal-kicker">WELCOME · KINGDOM UPDATE</span><h3>The Esplanade is your home base</h3><p>Meet other players, check park-wide quests, show off your pins and head through the gates into Disneyland Park.</p><small>Virtual Kingdom Team · Today</small></article><article class="news-story"><span class="quest-journal-kicker">COMING SOON</span><h3>More to discover</h3><p>New park areas, pin releases, community events and ride-inspired coin challenges are planned for future updates.</p><small>Development Roadmap</small></article>';
  }else if(type==="quest"){
    ui.panelTitle.textContent="Quest Journal";
    const count=state.discoveries.size;
    ui.panelContent.innerHTML='<div class="quest-journal-card"><span class="quest-journal-kicker">CURRENT STORY · ESPLANADE</span><h3>Welcome to the Kingdom</h3><p>Explore the Esplanade, then pass through the Disneyland Park gates and discover Main Street and Sleeping Beauty Castle.</p><div class="quest-journal-progress"><span style="width:'+Math.min(100,count/2*100)+'%"></span></div><strong>'+count+' / 2 discoveries</strong><ul><li class="'+(count>=1?'complete':'')+'">Discover Sleeping Beauty Castle</li><li class="'+(count>=2?'complete':'')+'">Discover the Main Street Emporium</li></ul></div><p class="empty-note">More quests, rewards, objectives and quest tracking will be added here in a future update.</p>';
  }else if(type==="map"){
    ui.panelTitle.textContent="Esplanade & Disneyland Park";
    ui.panel.classList.add("map-panel");
    ui.panelContent.innerHTML='<p class="map-intro">Explore the VMK-inspired Esplanade, its fountain, Guest Services, park-news board and pin-trading stall. Walk down the promenade, pass through the Disneyland Park gates and enter Main Street. Zoom out to see the whole route.</p><div class="zone-map-wrap"><canvas id="zone-map-canvas" width="760" height="650" aria-label="Full map of the Esplanade and Disneyland Park"></canvas></div><div class="map-zoom-row"><label for="map-zoom">MAP ZOOM</label><input id="map-zoom" type="range" min="0.55" max="2.2" step="0.05" value="0.7"><span id="map-zoom-value">70%</span></div><div class="map-legend"><span><i class="legend-player"></i>You</span><span><i class="legend-castle"></i>Castle</span><span><i class="legend-shop"></i>Shops</span><span><i class="legend-hub"></i>Esplanade</span><span><i class="legend-gate"></i>Park Gates</span><span><i class="legend-path"></i>Paths</span></div>';
    const zoom=document.getElementById("map-zoom");
    zoom.addEventListener("input",()=>{state.mapZoom=Number(zoom.value);document.getElementById("map-zoom-value").textContent=Math.round(state.mapZoom*100)+"%";drawZoneMap(document.getElementById("zone-map-canvas"),state.mapZoom,false);});
    requestAnimationFrame(()=>drawZoneMap(document.getElementById("zone-map-canvas"),state.mapZoom,false));
  }
}
// Centralised toolbar routing: stop bubbling and map each button to its own panel.
const toolbar=document.querySelector(".toolbar");
document.getElementById("mini-map-open").addEventListener("click",()=>openPanel("map"));
toolbar.addEventListener("click",e=>{
 const button=e.target.closest("button[data-panel]");
 if(!button||!toolbar.contains(button))return;
 e.preventDefault();e.stopPropagation();
 const panel=button.dataset.panel;
 if(panel==="shop")state.activeShop="emporium";
 openPanel(panel);
});

document.getElementById("close-panel").addEventListener("click",()=>ui.panel.classList.add("hidden"));
ui.panel.addEventListener("click",e=>{if(e.target===ui.panel)ui.panel.classList.add("hidden");});
// Unified keyboard + multi-touch controls. Movement is camera-relative on every device.
let jumpQueued=false;
const isTypingTarget=target=>target instanceof HTMLElement && (target.isContentEditable || /INPUT|TEXTAREA|SELECT|BUTTON/.test(target.tagName));
window.addEventListener("keydown",e=>{
  const key=e.key.toLowerCase();
  if(isTypingTarget(e.target))return;
  if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","shift"," "].includes(key))e.preventDefault();
  if(key===" "&&!e.repeat)jumpQueued=true;
  keys.add(key);
});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
const stick=document.getElementById("stick"),knob=document.getElementById("stick-knob");
const runButton=document.getElementById("run-button"),jumpButton=document.getElementById("jump-button");
let stickPointer=null,runPointer=null,jumpPointer=null;
function moveStick(e){
  const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;
  const max=Math.max(1,(Math.min(r.width,r.height)-knob.offsetWidth)/2-4);
  const len=Math.hypot(dx,dy);
  if(len>max){dx=dx/len*max;dy=dy/len*max;}
  let x=dx/max,y=dy/max;
  const magnitude=Math.hypot(x,y),deadZone=.1;
  if(magnitude<deadZone){x=0;y=0;}else{const scaled=(magnitude-deadZone)/(1-deadZone);x=x/magnitude*scaled;y=y/magnitude*scaled;}
  state.moveX=x;state.moveZ=-y;
  knob.style.transform="translate("+dx+"px,"+dy+"px)";
}
function resetStick(){
  const id=stickPointer;stickPointer=null;state.moveX=0;state.moveZ=0;
  knob.style.transform="translate(0px,0px)";
  if(id!==null&&stick.hasPointerCapture?.(id))stick.releasePointerCapture(id);
}
stick.addEventListener("pointerdown",e=>{
  if(stickPointer!==null)return;
  e.preventDefault();stickPointer=e.pointerId;
  try{stick.setPointerCapture(e.pointerId);}catch(_){}
  moveStick(e);
});
stick.addEventListener("pointermove",e=>{if(e.pointerId===stickPointer){e.preventDefault();moveStick(e);}});
["pointerup","pointercancel","lostpointercapture"].forEach(ev=>stick.addEventListener(ev,()=>{if(stickPointer!==null)resetStick();}));
runButton.addEventListener("pointerdown",e=>{
  if(runPointer!==null)return;e.preventDefault();runPointer=e.pointerId;state.running=true;
  try{runButton.setPointerCapture(e.pointerId);}catch(_){}
});
["pointerup","pointercancel","lostpointercapture"].forEach(ev=>runButton.addEventListener(ev,()=>{runPointer=null;state.running=false;}));
jumpButton.addEventListener("pointerdown",e=>{
  if(jumpPointer!==null)return;e.preventDefault();jumpPointer=e.pointerId;jumpQueued=true;
  try{jumpButton.setPointerCapture(e.pointerId);}catch(_){}
});
["pointerup","pointercancel","lostpointercapture"].forEach(ev=>jumpButton.addEventListener(ev,()=>{jumpPointer=null;}));
function releaseAllControls(){
  keys.clear();resetStick();runPointer=null;jumpPointer=null;state.running=false;
}
window.addEventListener("blur",releaseAllControls);
document.addEventListener("visibilitychange",()=>{if(document.hidden)releaseAllControls();});
let verticalVelocity=0;
const gravity=-24,jumpImpulse=9;
engine.runRenderLoop(()=>{
  const dt=Math.min(engine.getDeltaTime()/1000,.05);
  const forwardInput=(keys.has("w")?1:0)-(keys.has("s")?1:0)+state.moveZ;
  const sideInput=(keys.has("d")?1:0)-(keys.has("a")?1:0)+state.moveX;
  const inputLength=Math.hypot(forwardInput,sideInput);
  if(inputLength>.04){
    const camera=world.camera;
    const viewForward=camera.getDirection(BABYLON.Axis.Z);
    viewForward.y=0;viewForward.normalize();
    const viewRight=camera.getDirection(BABYLON.Axis.X);
    viewRight.y=0;viewRight.normalize();
    const moveX=(viewForward.x*forwardInput+viewRight.x*sideInput)/Math.max(1,inputLength);
    const moveZ=(viewForward.z*forwardInput+viewRight.z*sideInput)/Math.max(1,inputLength);
    const speed=(state.running||keys.has("shift")?10:6)*dt;
    const nextX=BABYLON.Scalar.Clamp(world.player.position.x+moveX*speed,-40,40);
    const nextZ=BABYLON.Scalar.Clamp(world.player.position.z+moveZ*speed,-58,145);
    world.player.position.x=nextX;
    if(state.gateOpened||nextZ>=47.5)world.player.position.z=nextZ;
    world.player.rotation.y=Math.atan2(moveX,moveZ);
    const gait=Math.sin(performance.now()*.012)*.48;
    world.avatarParts.legPivots.forEach((leg,i)=>{leg.rotation.x=gait*(i===0?1:-1);});
    world.avatarParts.armPivots.forEach((arm,i)=>{arm.rotation.x=-gait*(i===0?1:-1)*.72;});
  }else{
    world.avatarParts.legPivots.forEach(leg=>leg.rotation.x*=.78);
    world.avatarParts.armPivots.forEach(arm=>arm.rotation.x*=.78);
  }
  if(jumpQueued&&world.player.position.y<=.001){verticalVelocity=jumpImpulse;}
  jumpQueued=false;
  if(world.player.position.y>0||verticalVelocity>0){
    verticalVelocity+=gravity*dt;
    world.player.position.y=Math.max(0,world.player.position.y+verticalVelocity*dt);
    if(world.player.position.y===0)verticalVelocity=0;
  }
  const gateDistance=Math.hypot(world.player.position.x,world.player.position.z-49);
  const canEnter=!state.gateOpened&&gateDistance<12;
  enterButton.classList.toggle("hidden",!canEnter);
  const gateOpenTarget=state.gateOpened?Math.PI/1.9:0;
  const gateEase=Math.min(1,dt*2.8);
  world.leftGatePivot.rotation.y+=((gateOpenTarget)-world.leftGatePivot.rotation.y)*gateEase;
  world.rightGatePivot.rotation.y+=((-gateOpenTarget)-world.rightGatePivot.rotation.y)*gateEase;
  const p=world.player.position;
  // Keep the third-person camera target locked to the avatar every frame.
  world.camera.setTarget(new BABYLON.Vector3(p.x,p.y+1.5,p.z));
  if(Math.hypot(p.x,p.z+(-18))<12){discover("castle","Sleeping Beauty Castle");}
  if(Math.hypot(p.x+17,p.z-11)<10){discover("emporium","Main Street Emporium");}
  world.castleMarker.rotation.z+=dt*.5;world.shopMarker.rotation.z-=dt*.5;
  drawZoneMap(document.getElementById("mini-map-canvas"),.7,true);
  const fullMap=document.getElementById("zone-map-canvas");if(fullMap&&!ui.panel.classList.contains("hidden"))drawZoneMap(fullMap,state.mapZoom,false);
  world.scene.getMeshByName("fountain-jet").position.y=3.65+Math.sin(performance.now()*.003)*.16;
  world.scene.getMeshByName("fountain-top").position.y=4.45+Math.sin(performance.now()*.003)*.08;
  const nearCastle=Math.hypot(p.x,p.z+18)<16,nearShop=Math.hypot(p.x+17,p.z-11)<13;
  const nearNews=Math.hypot(p.x-27,p.z-113)<12;
   const nearPinStall=Math.hypot(p.x-27,p.z-91)<11;
   const nearServices=Math.hypot(p.x+27,p.z-113)<12;
   guestServicesButton.classList.toggle("hidden",!nearServices);
  readNewsButton.classList.toggle("hidden",!nearNews);
  const shops=[{id:"cafe",x:-17,z:22,name:"Café Belle"},{id:"arcade",x:17,z:22,name:"Discovery Arcade"},{id:"gifts",x:-17,z:39,name:"Castle Gifts"},{id:"bakery",x:17,z:39,name:"Market Street Bakery"}];
  const nearby=shops.find(shop=>Math.hypot(p.x-shop.x,p.z-(shop.z+8))<9);
  state.nearStore=nearby?nearby.id:null;visitShopButton.classList.toggle("hidden",!nearby);if(nearby)visitShopButton.innerHTML="VISIT "+nearby.name.toUpperCase()+" <span>✦</span>";
  document.getElementById("hint").textContent=nearServices?"✦ Guest Services · Park information and help":canEnter?"✦ Disneyland Park entrance · Ready to enter?":nearNews?"✦ Park News · Read the latest Kingdom updates":nearPinStall?"✦ Pin Trading Stall · Tap the display to view your lanyard":nearby?"✦ "+nearby.name+" · Visit to browse keepsakes":p.z>88?"✦ Esplanade · Fountain, Guest Services, quests and pin trading":p.z>49?"✦ Esplanade promenade · Continue towards the Disneyland Park gates":nearCastle?"✦ Sleeping Beauty Castle":nearShop?"✦ Main Street Emporium":"WASD / arrows to explore · Walk up to places to discover them";
  world.scene.render();
});
window.addEventListener("resize",()=>engine.resize());
setTimeout(()=>document.getElementById("loading")?.classList.add("done"),850);
window.addEventListener("error",()=>document.getElementById("loading")?.classList.add("done"));
window.addEventListener("unhandledrejection",()=>document.getElementById("loading")?.classList.add("done"));
