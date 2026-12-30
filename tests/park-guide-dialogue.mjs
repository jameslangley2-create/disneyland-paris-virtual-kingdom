// Exercise the actual dialogue controller without launching a heavy WebGL
// world in parallel with the integration browser tests.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {guideLayout,guideDirections} from '../models/park-guides/layout.js';
import {atAdmission} from '../models/fantasia-gardens/layout.js';
const require=createRequire(import.meta.url),B=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):"babylonjs");
const source=readFileSync(new URL("../game.js",import.meta.url),"utf8");
const dialogue=source.slice(source.indexOf("const byId=id=>document.getElementById(id);"),source.indexOf('byId("close-panel").addEventListener("click",closePanel);'));
const result=new Function("assert","B","guideLayout","guideDirections","atAdmission",`
  class FakeElement{
    constructor(hidden=false){const names=new Set(hidden?["hidden"]:[]);this.listeners={};this.textContent="";this.classList={add:k=>names.add(k),remove:k=>names.delete(k),contains:k=>names.has(k),toggle:(k,f)=>{if(f??!names.has(k))names.add(k);else names.delete(k)}};}
    addEventListener(k,fn){this.listeners[k]=fn;} click(){this.listeners.click?.();}
    focus(){document.activeElement=this;}
    querySelector(){return span;}
  }
  const span=new FakeElement(),elements={};
  for(const id of ["conversation","board-reader","board-title","board-copy","board-close","speaker","line","guest-map-button","guest-quest-button","guest-info-button","goodbye","game-shell","close-panel"])elements[id]=new FakeElement(["conversation","board-reader"].includes(id));
  const document={getElementById:id=>elements[id],activeElement:null},el=id=>elements[id],canvas=new FakeElement(),
    ui={panel:new FakeElement(true)},prefs={motion:true},window={innerHeight:844};
  let releases=0,openedPanel="",seated=false,previewEngine=null,jumpQueued=false,meetGreets=null,onlineMode=false,snowWhiteSession=null,fireworksUI=null,characterProfile=null,socialUI=null;const activeShopOverview=()=>null;
  const state={gateOpened:false};const parkNews={headline:"Castle & Station",body:"Latest news"};
  const engine={getRenderWidth:()=>390,getRenderHeight:()=>844};
  function releaseAllControls(){releases++;}
  function openPanel(type){openedPanel=type;ui.panel.classList.remove("hidden");}
  const enterButton={click(){state.gateOpened=true;canvas.focus();}};
  class Camera{
    constructor(name,alpha,beta,radius,target){Object.assign(this,{name,alpha,beta,radius,target,position:new B.Vector3(0,2,5),fov:1,attached:true});}
    detachControl(){this.attached=false;} attachControl(){this.attached=true;} setTarget(t){this.target=t;}
    getViewMatrix(){} dispose(){this.disposed=true;}
  }
  const BABYLON={...B,ArcRotateCamera:Camera};
  const camera=new Camera("game",Math.PI/2,1.35,13,new B.Vector3(0,1.5,53));
  const player={position:new B.Vector3(4.4,0,54)};
  const root={parent:player,position:new B.Vector3(0,0,0),rotation:new B.Vector3(0,0,0),enabled:true,setEnabled(v){this.enabled=v;}};
  const world={camera,player,scene:{activeCamera:camera},avatarParts:{root,meshes:[{visibility:1}]}};
  ${dialogue}
  const admission=guideLayout.find(g=>g.id==="admission");
  const enter=()=>{beginInteraction("guide",admission);updateInteraction(.05);};
  const exit=()=>{leaveInteraction();updateInteraction(.05);};
  // Valid free-entry assistance only while the player is near the gate.
  enter();assert.equal(elements.speaker.textContent,"Louis");assert.match(span.textContent,/Park Guide/);
  assert(!elements.conversation.classList.contains("hidden"));assert.equal(world.scene.activeCamera.name,"interaction");assert(!camera.attached);assert(!root.enabled);
  replies[2].click();assert(state.gateOpened);assert.match(elements.line.textContent,/lanes are opening/);assert.equal(document.activeElement,replies[2]);
  // Map opens from NPC, returning to same reply without releasing dialogue.
  replies[0].click();assert.equal(openedPanel,"map");assert(elements.conversation.classList.contains("hidden"));
  closePanel();assert(!elements.conversation.classList.contains("hidden"));assert.equal(document.activeElement,replies[0]);assert(interaction);
  // Escape restores gameplay camera, original player transform and visibility.
  interactionKeys({key:"Escape",preventDefault(){}});updateInteraction(.05);
  assert.equal(interaction,null);assert.equal(world.scene.activeCamera,camera);assert(camera.attached);assert(root.enabled);
  assert.deepEqual(player.position.asArray(),[4.4,0,54]);assert.equal(world.avatarParts.meshes[0].visibility,1);
  // Nearby but outside the footprint: advice only, no gate opening by helper.
  state.gateOpened=false;player.position.set(8,0,54);enter();replies[2].click();assert(!state.gateOpened);assert.match(elements.line.textContent,/Walk beneath/);exit();
  // Both new scanner attendants offer exactly the same guarded admission.
  for(const cast of guideLayout.filter(g=>g.id.startsWith("admission-"))){
    state.gateOpened=false;player.position.set(cast.x,0,cast.z+.9);
    beginInteraction("guide",cast);updateInteraction(.05);
    assert.equal(elements.speaker.textContent,cast.name);
    assert.equal(replies[2].textContent,"Help me enter the park");
    replies[2].click();assert(state.gateOpened);assert.match(elements.line.textContent,/lanes are opening/);exit();
  }
  // Existing Guest Services remains unchanged after talking with a guide.
  beginInteraction("host");updateInteraction(.05);assert.equal(elements.speaker.textContent,"Phoebe");
  assert.equal(span.textContent,"Guest Services");assert.match(replies[1].textContent,/quests/);replies[1].click();assert.equal(openedPanel,"quest");
  closePanel();replies[3].click();updateInteraction(.05);assert.equal(interaction,null);assert(camera.attached);
  return releases;
`)(assert,B,guideLayout,guideDirections,atAdmission);
console.log("PASS actual guide dialogue controller: free entry guard, map return, Escape, Phoebe preservation, control releases:",result);
