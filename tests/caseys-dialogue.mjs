// Exercise the actual dialogue controller without launching a heavy WebGL
// world in parallel with the integration browser tests.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {shopForGuide} from "../ui/shop-catalogue.js";
import {guideLayout,guideDirections,guideInRange} from '../models/park-guides/layout.js';
import {renderCaseysMenu,purchaseGuestHotDog} from "../models/caseys/food.js";
import {caseysPin,caseysAttendant,purchaseCaseysPin} from "../models/caseys/attendant.js";
import {atAdmission} from '../models/fantasia-gardens/layout.js';
const require=createRequire(import.meta.url),B=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):"babylonjs");
const source=readFileSync(new URL("../game.js",import.meta.url),"utf8");
const dialogue=source.slice(source.indexOf("const byId=id=>document.getElementById(id);"),source.indexOf('byId("close-panel").addEventListener("click",closePanel);'));
const result=new Function("assert","B","shopForGuide","guideLayout","guideDirections","atAdmission","caseysPin","caseysAttendant","purchaseCaseysPin","guideInRange","renderCaseysMenu","purchaseGuestHotDog",`
  class FakeElement{
    constructor(hidden=false){const names=new Set(hidden?["hidden"]:[]);this.listeners={};this.textContent="";this.classList={add:k=>names.add(k),remove:k=>names.delete(k),contains:k=>names.has(k),toggle:(k,f)=>{if(f??!names.has(k))names.add(k);else names.delete(k)}};}
    addEventListener(k,fn){this.listeners[k]=fn;} click(){this.listeners.click?.();}
    focus(){document.activeElement=this;}
    querySelector(){return span;}
  }
  const span=new FakeElement(),elements={};
  for(const id of ["conversation","board-reader","board-title","board-copy","board-close","speaker","line","guest-treasure-button","guest-quest-button","guest-info-button","goodbye","game-shell","close-panel","hotel-pin-offer"])elements[id]=new FakeElement(["conversation","board-reader"].includes(id));
  const document={getElementById:id=>elements[id],activeElement:null},el=id=>elements[id],canvas=new FakeElement(),
    ui={panel:new FakeElement(true),coins:new FakeElement()},prefs={motion:true},window={innerHeight:844};
  let admissionScan=null,jungleUI=null;
  let releases=0,openedPanel="",seated=false,previewEngine=null,jumpQueued=false,meetGreets=null,onlineMode=false,snowWhiteSession=null,fireworksUI=null;
  const state={gateOpened:true,coins:250,pins:[],ownedItems:[],displayedPins:[],activePin:null};
  let saves=0; function saveProgress(){saves++;} function pinArtwork(){return "<svg>HOTDOG</svg>";}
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
  const world={camera,player,caseys:{inside:true},scene:{activeCamera:camera},avatarParts:{root,meshes:[{visibility:1}]}};
  ${dialogue}
  const guide=caseysAttendant;
  player.position.set(guide.x,0,-.6);
  const enter=()=>{beginInteraction("guide",guide);updateInteraction(.05);};
  const exit=()=>{leaveInteraction();updateInteraction(.05);};
  enter();assert.equal(elements.speaker.textContent,"Charlie");assert.match(span.textContent,/Counter/);
  assert(elements["hotel-pin-offer"].classList.contains("hidden"));assert.equal(replies[1].textContent,"Browse Shop");
  assert(!elements.conversation.classList.contains("hidden"));assert(!replies[0].classList.contains("hidden"));assert.equal(replies[0].disabled,false);assert.equal(replies[0].textContent,"View Casey’s Menu");
  replies[0].click();assert.equal(openedPanel,"caseys-food");closePanel();
  replies[2].click();assert.match(elements.line.textContent,/Return to Main Street/);
  replies[1].click();assert.equal(openedPanel,"shop");assert.equal(state.activeShop,"caseys");assert(elements.conversation.classList.contains("hidden"));
  // Opening a catalogue does not buy anything. Closing returns to the shopkeeper.
  assert.equal(state.coins,250);assert.equal(saves,0);assert.equal(state.pins.length,0);
  closePanel();assert(!elements.conversation.classList.contains("hidden"));assert.equal(document.activeElement,replies[1]);assert(!replies[0].classList.contains("hidden"));
  exit();assert(camera.attached);assert(root.enabled);assert.equal(interaction,null);
  beginInteraction("host");updateInteraction(.05);assert.equal(elements.speaker.textContent,"Phoebe");assert(!replies[0].classList.contains("hidden"));assert(elements["hotel-pin-offer"].classList.contains("hidden"));exit();
  return releases;
`)(assert,B,shopForGuide,guideLayout,guideDirections,atAdmission,caseysPin,caseysAttendant,purchaseCaseysPin,guideInRange,renderCaseysMenu,purchaseGuestHotDog);
console.log("PASS actual Casey’s dialogue: Browse Shop route and return, directions, no NPC Map reply, and Phoebe restore",result);
