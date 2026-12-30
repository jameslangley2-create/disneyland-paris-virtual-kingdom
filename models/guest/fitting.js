// Keep the native selects as the source of truth. Each colour sample
// dispatches the same change as the keyboard-accessible named option.
export function fittingRoom(el,focus){
  const looks=el("looks"),scroll=looks.closest(".fitting-scroll");
  const appearance=looks.querySelector(".creator-grid"),features=document.createElement("div"),
    grooming=document.createElement("div"),accessories=document.createElement("div");
  features.className=grooming.className=accessories.className="creator-grid";
  features.id="guest-details";grooming.id="guest-grooming";accessories.id="guest-accessories";
  looks.append(features,grooming,accessories);
  const tabs=document.createElement("nav");
  tabs.className="fitting-tabs";
  tabs.setAttribute("aria-label","Character options");
  scroll.prepend(tabs);
  const sections=["Body","Face","Hair","Accessories","Wardrobe"];
  const buttons=sections.map((name,i)=>{
    const b=document.createElement("button");
    b.type="button";b.textContent=name;
    b.onclick=()=>choose(i);
    tabs.append(b);
    return b;
  });
  const get=id=>el("creator-"+id);
  for(const id of ["face","nose","eyeShape","eyeSize","brows","eyes","freckles"]){
    features.append(get(id).parentElement);
  }
  for(const id of ["hair-style","hair","beard"])grooming.append(get(id).parentElement);
  for(const id of ["earrings","lanyard"])accessories.append(get(id).parentElement);
  const sets=[];
  for(const id of ["skin","hair"]){
    const select=get(id),label=select.parentElement;
    const palette=document.createElement("div");
    palette.className="guest-colours";
    const swatches=document.createElement("div");
    swatches.className="guest-swatches";
    label.before(palette);
    palette.append(label,swatches);
    const samples=[...select.options].map(opt=>{
      const b=document.createElement("button");
      b.type="button";b.title=opt.text;
      b.setAttribute("aria-label",(id==="skin"?"Skin tone ":"Hair colour ")+opt.text);
      b.style.setProperty("--swatch",opt.value);
      b.onclick=()=>{
        select.value=opt.value;
        select.dispatchEvent(new Event("change",{bubbles:true}));
      };
      swatches.append(b);
      return b;
    });
    sets.push(()=>samples.forEach((button,i)=>button.setAttribute("aria-pressed",String(i===select.selectedIndex))));
  }
  // Actual rendered avatar examples (neutral brown, same geometry as the game).
  // Atlas cells are stable across future option reordering.
  const hairPreviewStyles=["classic","long","bun","spiky","curly","crop","bob","ponytail","side part","twin buns","curly bob","long curls","high curls","textured crop","taper fade","slick back","layered waves","buzz cut","bald"];
  // Native selects are retained for keyboard and screen-reader users. Cards
  // offer direct one-tap selection and show the result on the live model.
  for(const id of ["gender","build","face","hair-style","beard","lanyard"]){
    const select=get(id),label=select.parentElement;
    const cards=document.createElement("div");cards.className="guest-choice-cards";
    cards.setAttribute("role","group");cards.setAttribute("aria-label",label.firstChild.textContent);
    if(id==="hair-style"){cards.classList.add("guest-hair-cards");label.classList.add("guest-native-hair");}
    label.after(cards);
    const choices=[...select.options].map(opt=>{
      const button=document.createElement("button");button.type="button";
      button.title=opt.text;
      if(id==="hair-style"){
        const n=hairPreviewStyles.indexOf(opt.value);
        if(n>=0){
          const preview=document.createElement("span");
          preview.className="guest-hair-preview";
          preview.style.backgroundPosition=`${(n%5)*25}% ${Math.floor(n/5)*100/3}%`;
          preview.setAttribute("aria-hidden","true");button.append(preview);
        }
        const caption=document.createElement("span");caption.className="guest-hair-caption";caption.textContent=opt.text;button.append(caption);
      }else button.textContent=opt.text;
      button.onclick=()=>{select.value=opt.value;select.dispatchEvent(new Event("change",{bubbles:true}));};
      cards.append(button);return button;
    });
    sets.push(()=>choices.forEach((button,i)=>button.setAttribute("aria-pressed",String(i===select.selectedIndex))));
  }
  const note=document.createElement("small");note.className="guest-lanyard-note";
  note.textContent="Wear your decorative park pin lanyard. Your collected pins remain safely in your inventory.";
  accessories.append(note);
  const sync=()=>sets.forEach(update=>update());
  function choose(n){
    for(let i=0;i<buttons.length;i++)buttons[i].setAttribute("aria-pressed",String(i===n));
    appearance.hidden=n!==0;features.hidden=n!==1;grooming.hidden=n!==2;accessories.hidden=n!==3;
    el("closet").hidden=n!==4;
    el("identity").hidden=n!==4;
    looks.hidden=n===4;
    scroll.scrollTop=0;
    focus(n===1||n===2);
  }
  function show(active,editing,mode="both"){
    tabs.hidden=!active;
    buttons[4].hidden=!editing;
    sync();
    if(active)choose(editing&&mode==="wardrobe"?4:0);
  }
  return {sync,show};
}

// Soft contact on the studio floor. The surrounding gradient stays fixed
// when the visitor rotates the model or changes the viewing angle.
export function lightRoom(scene,hemi,key,rim,floor){
  hemi.intensity=.53;
  hemi.groundColor.set(.34,.30,.26);
  key.intensity=.60;key.diffuse.set(1,.957,.91);
  rim.intensity=.47;rim.diffuse.set(.79,.89,1);
  softShadow(scene,floor);
}

export function contactShadow(scene,player,parts){
  const B=BABYLON;
  const ground=B.MeshBuilder.CreateGround("guest-contact",{width:30,height:30},scene);
  ground.material=new B.StandardMaterial("guest-shadow",scene);
  softShadow(scene,ground);
  scene.onBeforeRenderObservable.add(()=>{
    const {x,y,z}=player.position;
    ground.position.set(x,.103,z);
    ground.visibility=(scene.shadowsEnabled?.62:.92)*parts.torso.visibility/(1+2.6*y);
  });
}

function softShadow(scene,floor){
  const B=BABYLON;
  const tex=new B.DynamicTexture("footfall",{width:256,height:256},scene,false);
  const ctx=tex.getContext(),gradient=ctx.createRadialGradient(128,128,2,128,128,127);
  gradient.addColorStop(0,"#213833bd");
  gradient.addColorStop(.45,"#263f3963");
  gradient.addColorStop(1,"#263f3900");
  ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);tex.hasAlpha=true;tex.update();
  floor.scaling.set(.078,1,.060);
  floor.receiveShadows=false;
  const shadow=floor.material;
  shadow.disableLighting=true;
  shadow.emissiveTexture=tex;
  shadow.opacityTexture=tex;
  floor.isPickable=false;
}
