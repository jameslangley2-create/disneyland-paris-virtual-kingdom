import {buildAnniversaryBoard} from "./anniversary-board.js?v=1";
import {guideLayout} from './layout.js?v=station-immersion1';
import {buildEsmeralda} from './esmeralda.js?v=1';
import {attachCastMember} from './cast/actor.js?v=2';
import {isAdultOutdoorCast,applyCartoonWinterUniform,applyCartoonIndoorUniform} from './cartoon-wardrobe.js?v=vintage1';
// Build guides from the same joint-local explorer rig used by guests. Only
// the visible neutral-pose mesh is retained, batched by material, avoiding a
// duplicate dressing room, animated limbs, inactive styles or shadow casters.
export function buildParkGuides(scene,makeAvatar,onTalk,{withHotelLobby=false,placements=guideLayout,castModels=false,onCastReady=null,cartoonLive=false}={}){
  const B=BABYLON, guides=[];
  for(const placement of placements){
    const before={materials:new Set(scene.materials),textures:new Set(scene.textures),lights:new Set(scene.lights),
      meshes:new Set(scene.meshes),nodes:new Set(scene.transformNodes),skeletons:new Set(scene.skeletons)};
    const source=new B.TransformNode("park-guide-source",scene);
    const root=new B.TransformNode("park-guide-"+placement.id,scene);
    try{
      if(placement.fortune){
        // A cabinet-bound clockwork automaton rather than a generic cast
        // member. Keep the same action/interaction contract and fixed root.
        const actor=buildEsmeralda(scene,root);
        source.dispose(false,false);
        root.position.set(placement.x,0,placement.z);root.rotation.y=placement.yaw;
        const guide={...placement,root,meshes:actor.meshes,clockwork:actor};
        const action=new B.ActionManager(scene);
        action.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,()=>onTalk(guide)));
        for(const m of actor.meshes){m.isPickable=true;m.actionManager=action;}
        guides.push(guide);
        continue;
      }
      const look={face:"oval",outfitStyle:"classic",trousers:"#26364b",bottoms:"chinos",
        shoes:"boots",hat:"none",glasses:"none",beard:"none",earrings:"none",freckles:"none",build:"average",
        eyeShape:"almond",eyeSize:"medium",brows:"natural",nose:"classic",...placement.look};
      const winter=isAdultOutdoorCast(placement);
      if(winter)Object.assign(look,{outfit:"#45474b",outfitStyle:"classic",trousers:"#27292d",bottoms:"chinos",shoes:"boots"});
      const parts=makeAvatar(scene,source,look);
      parts.updatePose?.(0);
      if(winter)applyCartoonWinterUniform(scene,parts,placement);
      else applyCartoonIndoorUniform(scene,parts,placement);
      const tailored=!!(parts.cartoonWinter||parts.cartoonIndoor);
      const anniversaryBoard=placement.anniversaryHost?buildAnniversaryBoard(scene,parts):null;
      const active=parts.meshes.filter(m=>m.isEnabled()&&m.getTotalVertices()>0);
      if(!active.length)throw Error("guide avatar has no visible geometry");
      const merged=[];
      if(cartoonLive){
        // The same stylised sculpt/face as guests; retain its existing joint
        // controllers for stationary idle, friendly dialogue and gentle turns.
        source.parent=root;
        merged.push(...active);
      }else{
      const groups=new Map();
      for(const mesh of active){
        // Baking at the scene origin keeps the world left/right orientation.
        // Compact actors are never skeleton-driven.
        mesh.computeWorldMatrix(true);
        const m=mesh.material,key=m?.uniqueId+":"+mesh.getVerticesDataKinds().sort().join(",");
        if(!groups.has(key))groups.set(key,{material:m,pieces:[]});
        groups.get(key).pieces.push(mesh);
      }
      for(const {material,pieces} of groups.values()){
        // Babylon bakes each mesh's complete world transform into the batch.
        const batch=B.Mesh.MergeMeshes(pieces,true,true);
        if(!batch)throw Error("Guide material batch failed");
        batch.name="park-guide-"+placement.id+"-"+(material?.name||"body");
        batch.parent=root;batch.material=material;batch.isPickable=true;
        merged.push(batch);
      }
      // The original avatar contains unused styles; dispose their geometry and
      // dedicated lights/materials/textures, retaining only the merged look.
      source.dispose(false,false);
      for(const l of scene.lights.filter(l=>!before.lights.has(l)))l.dispose();
      for(const s of scene.skeletons.filter(s=>!before.skeletons.has(s)))s.dispose();
      }
      // Legacy décor is retained only if a custom role wardrobe did not
      // construct it on the cartoon torso. Avoid duplicate badges/collars.
      if(!tailored){
      const badgeMaterial=new B.StandardMaterial("park-guide-badge-"+placement.id,scene);
      badgeMaterial.diffuseColor=B.Color3.FromHexString("#e9c681");badgeMaterial.specularPower=100;
      const badge=B.MeshBuilder.CreateSphere("park-guide-name-badge-"+placement.id,{diameter:1,segments:10},scene);
      badge.parent=root;badge.position.set(-.15,2.01,.23);badge.scaling.set(.13,.074,.025);badge.material=badgeMaterial;
      merged.push(badge);
      if(winter){
        const red=new B.StandardMaterial("outdoor-fallback-scarf-"+placement.id,scene);red.diffuseColor=B.Color3.FromHexString("#c41b36");
        const scarf=B.MeshBuilder.CreateSphere("outdoor-fallback-scarf",{diameter:1,segments:12},scene);
        scarf.parent=root;scarf.scaling.set(.27,.14,.17);scarf.position.set(0,2.16,.067);scarf.material=red;merged.push(scarf);
      }
      if(placement.admissionStaff){
        // Cast members share a distinct dark teal uniform, cream shirt
        // accents, brass badge and a small park pass reader on the belt.
        const shirt=new B.StandardMaterial("admission-shirt-"+placement.id,scene);
        shirt.diffuseColor=B.Color3.FromHexString("#f2e6cc");
        const readerMat=new B.StandardMaterial("admission-reader-"+placement.id,scene);
        readerMat.diffuseColor=B.Color3.FromHexString("#182c3d");
        for(const side of [-1,1]){
          const shoulder=B.MeshBuilder.CreateBox("admission-shoulder-flash",{width:.14,height:.027,depth:.105},scene);
          shoulder.parent=root;shoulder.position.set(side*.245,2.08,.022);shoulder.rotation.z=-side*.10;shoulder.material=badgeMaterial;merged.push(shoulder);
          const collar=B.MeshBuilder.CreateBox("admission-cream-collar",{width:.055,height:.12,depth:.022},scene);
          collar.parent=root;collar.position.set(side*.037,2.14,.22);collar.rotation.z=side*.35;collar.material=shirt;merged.push(collar);
        }
        const reader=B.MeshBuilder.CreateBox("park-staff-ticket-reader",{width:.12,height:.19,depth:.05},scene);
        reader.parent=root;reader.position.set(.285,1.63,.14);reader.rotation.z=.09;reader.material=readerMat;merged.push(reader);
        const readerBadge=B.MeshBuilder.CreateBox("park-staff-reader-label",{width:.077,height:.046,depth:.01},scene);
        readerBadge.parent=root;readerBadge.position.set(.285,1.675,.169);readerBadge.material=badgeMaterial;merged.push(readerBadge);
      }
      if(placement.meetHandler){
        const ribbon=new B.StandardMaterial("meet-handler-ribbon-"+placement.id,scene);ribbon.diffuseColor=B.Color3.FromHexString("#a83b49");
        const knot=B.MeshBuilder.CreateSphere("meet-handler-bow",{diameter:.12,segments:8},scene);knot.parent=root;knot.position.set(0,2.12,.23);knot.scaling.set(1.6,.55,.36);knot.material=ribbon;merged.push(knot);
        const card=B.MeshBuilder.CreateBox("meet-handler-pass",{width:.115,height:.18,depth:.024},scene);card.parent=root;card.position.set(-.12,1.74,.24);card.rotation.z=.10;card.material=badgeMaterial;merged.push(card);
      }
      if(placement.storybook){
        // Bookshop costume: burgundy tailored jacket, cream collar & cravat.
        const linen=new B.StandardMaterial("storybook-linen",scene);linen.diffuseColor=B.Color3.FromHexString("#f0e3c7");
        const collar=B.MeshBuilder.CreateBox("storybook-cravat",{width:.12,height:.17,depth:.028},scene);
        collar.parent=root;collar.position.set(0,2.13,.225);collar.rotation.z=Math.PI/4;collar.material=linen;merged.push(collar);
        for(const y of [1.68,1.81,1.94]){const button=B.MeshBuilder.CreateSphere("storybook-brass-button",{diameter:.039,segments:6},scene);button.parent=root;button.position.set(0,y,.222);button.scaling.z=.4;button.material=badgeMaterial;merged.push(button);}
      }
      if(placement.lobby){
        // Distinct formal hotel uniform: brass shoulder flashes and a
        // cream-gold cravat, not a real-world branded costume.
        const cream=new B.StandardMaterial("hotel-reception-cravat",scene);
        cream.diffuseColor=B.Color3.FromHexString("#f3ead0");
        const tie=B.MeshBuilder.CreateBox("hotel-reception-cravat",{width:.096,height:.15,depth:.037},scene);
        tie.parent=root;tie.position.set(0,2.14,.219);tie.rotation.z=Math.PI/4;tie.material=cream;merged.push(tie);
        for(const side of [-1,1]){
          const trim=B.MeshBuilder.CreateBox("hotel-reception-epaulette",{width:.16,height:.032,depth:.112},scene);
          trim.parent=root;trim.position.set(side*.25,2.08,.014);trim.rotation.z=side*-.1;trim.material=badgeMaterial;merged.push(trim);
        }
      }
      }
      if(!cartoonLive){
      const used=new Set(merged.map(m=>m.material));
      for(const m of scene.materials.filter(m=>!before.materials.has(m)&&!used.has(m)))m.dispose(false,false);
      const textures=new Set([...used].flatMap(m=>m?.getActiveTextures?.()||[]));
      for(const t of scene.textures.filter(t=>!before.textures.has(t)&&!textures.has(t)))t.dispose();
      }
      root.position.set(placement.x,0,placement.z);root.rotation.y=placement.yaw;
      const guide={...placement,root,meshes:merged,cartoonParts:cartoonLive?parts:null,anniversaryBoard:cartoonLive?anniversaryBoard:null};
      // Don't advertise a door when the independently loaded lobby model is
      // unavailable (e.g. an older cached build or fallback recovery scene).
      if(!withHotelLobby&&!guide.pinStall&&!guide.lobby&&!guide.caseys&&!guide.storybook&&!guide.emporium&&!guide.motors&&!guide.imports&&!guide.sirMickeys&&!guide.meetHandler&&!guide.admissionStaff&&guide.id!=="station"){
        guide.moreLabel="Where should I go next?";
        guide.more="Follow the central approach beneath the hotel to the park entrance.";
      }
      const action=new B.ActionManager(scene);
      action.registerAction(new B.ExecuteCodeAction(B.ActionManager.OnPickTrigger,()=>onTalk(guide)));
      for(const m of merged){m.isPickable=true;m.actionManager=action;}
      // Keep the known-good material-batched uniform until the authored cast
      // asset is ready. Picking, location, dialogue and merchandise are unchanged.
      if(cartoonLive)onCastReady?.(guide,merged);
      else if(castModels&&!tailored){
        const fallback=merged.slice();
        guide.actor=attachCastMember(scene,root,placement,{legacyMeshes:fallback,action,enabled:castModels,onReady:meshes=>{
          guide.meshes.push(...meshes);onCastReady?.(guide,meshes);
        }});
      }
      guides.push(guide);
    }catch(error){
      // If a browser loses graphics resources, no invisible helper collision
      // is left behind and the rest of the park remains usable.
      for(const n of scene.transformNodes.filter(n=>!before.nodes.has(n)))if(!n.isDisposed())n.dispose(false,false);
      for(const m of scene.meshes.filter(m=>!before.meshes.has(m)))if(!m.isDisposed())m.dispose(false,false);
      for(const l of scene.lights.filter(l=>!before.lights.has(l)))l.dispose();
      for(const s of scene.skeletons.filter(s=>!before.skeletons.has(s)))s.dispose();
      for(const m of scene.materials.filter(m=>!before.materials.has(m)))m.dispose(false,false);
      for(const t of scene.textures.filter(t=>!before.textures.has(t)))t.dispose();
      console.warn("Park guide unavailable:",placement.id,error);
    }
  }
  return guides;
}

// Render only actors within the surrounding arrival zone. A subtle turn
// towards a nearby visitor makes the hosts attentive without full animation
// rigs ticking all over the park.
export function updateParkGuides(guides,p,dt,{gateOpened=false,reduceMotion=false,talking=null,inLobby=false,inCaseys=false,inStorybook=false,inEmporium=false,inBoutique=false,inDisneyCo=false,inCandy=false,inMotors=false,inImports=false,inSirMickeys=false}={}){
  for(const g of guides){
    const dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz);
    const visible=!!g.lobby===inLobby&&!!g.caseys===inCaseys&&!!g.storybook===inStorybook&&!!g.emporium===inEmporium&&!!g.boutique===inBoutique&&!!g.disneyCo===inDisneyCo&&!!g.candy===inCandy&&!!g.motors===inMotors&&!!g.imports===inImports&&!!g.sirMickeys===inSirMickeys&&(!g.inside||gateOpened)&&d<(g.cartoonParts?34:54);
    if(g.root.isEnabled()!==visible)g.root.setEnabled(visible);
    g.actor?.update(visible,talking===g.id,reduceMotion);
    if(g.cartoonParts){
      const parts=g.cartoonParts;
      parts.fill?.setEnabled(visible);
      // Skip offscreen and distant animation; no hidden skeletons ticking.
      if(visible&&(d<15||talking===g.id)){
        const greeting=talking===g.id;
        if(greeting&&!g.wasTalking&&!reduceMotion&&!parts.cartoonWinter)parts.wave?.();
        parts.updatePose?.(reduceMotion?0:dt,0,false,false);
        g.anniversaryBoard?.pose(dt,greeting,reduceMotion);
        g.wasTalking=greeting;
      }else if(!visible)g.wasTalking=false;
    }
    if(!visible)continue;
    const angle=Math.atan2(dx,dz)-g.yaw;
    const toward=Math.max(-.52,Math.min(.52,Math.atan2(Math.sin(angle),Math.cos(angle))));
    if(g.clockwork){
      g.root.rotation.y=g.yaw;
      g.clockwork.update(dt,d<6?toward:0,reduceMotion,talking===g.id);
      continue;
    }
    const target=g.yaw+(d<6&&!reduceMotion&&talking!==g.id?toward:0);
    if(talking===g.id||reduceMotion)g.root.rotation.y=target;
    else g.root.rotation.y+=(target-g.root.rotation.y)*Math.min(1,dt*3.6);
  }
}
