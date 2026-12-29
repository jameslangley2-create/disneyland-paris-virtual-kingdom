// Exercise the actual dialogue controller without launching a heavy WebGL
// world in parallel with the integration browser tests.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {guideLayout,guideDirections,guideInRange} from '../models/park-guides/layout.js';
import {storybookPin,purchaseStorybookPin} from "../models/storybook/attendant.js";
import {storyBookseller} from '../models/storybook/layout.js';
import {atAdmission} from '../models/fantasia-gardens/layout.js';
const require=createRequire(import.meta.url),B=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):"babylonjs");
const source=readFileSync(new URL("../game.js",import.meta.url),"utf8");
const dialogue=source.slice(source.indexOf("const byId=id=>document.getElementById(id);"),source.indexOf('byId("close-panel").addEventListener("click",closePanel);'));
const result=new Function("assert","B","guideLayout","guideDirections","atAdmission","storybookPin","storyBookseller","purchaseStorybookPin","guideInRange",`
  class FakeElement{
    constructor(hidden=false){const names=new Set(hidden?["hidden"]:[]);this.listeners={};this.textContent="";this.classList={add:k=>names.add(k),remove:k=>names.delete(k),contains:k=>names.has(k)};}
    addEventListener(k,fn){this.listeners[k]=fn;} click(){this.listeners.click?.();}
    focus(){document.activeElement=this;}
    querySelector(){return span;}
  }
  const span=new FakeElement(),elements={};
  for(const id of ["conversation","board-reader","board-title","board-copy","board-close","speaker","line","guest-map-button","guest-quest-button","guest-info-button","goodbye","game-shell","close-panel","hotel-pin-offer"])elements[id]=new FakeElement(["conversation","board-reader"].includes(id));
  const document={getElementById:id=>elements[id],activeElement:null},el=id=>elements[id],canvas=new FakeElement(),
    ui={panel:new FakeElement(true),coins:new FakeElement()},prefs={motion:true},window={innerHeight:844};
  let releases=0,openedPanel="",seated=false,previewEngine=null,jumpQueued=false,meetGreets=null,onlineMode=false;
  const state={gateOpened:true,coins:250,pins:[],ownedItems:[],displayedPins:[],activePin:null};
  let saves=0; function saveProgress(){saves++;} function pinArtwork(){return "<svg>BOOK</svg>";}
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
  const world={camera,player,storybook:{inside:true},scene:{activeCamera:camera},avatarParts:{root,meshes:[{visibility:1}]}};
  ${dialogue}
  const guide=storyBookseller;
  player.position.set(guide.x,0,-1.5);
  const enter=()=>{beginInteraction("guide",guide);updateInteraction(.05);};
  const exit=()=>{leaveInteraction();updateInteraction(.05);};
  enter();assert.equal(elements.speaker.textContent,"Clara");assert.match(span.textContent,/Bookseller/);
  assert.match(elements["hotel-pin-offer"].innerHTML,/Open Edition/);assert.match(replies[1].textContent,/100/);
  assert(!elements.conversation.classList.contains("hidden"));
  replies[2].click();assert.match(elements.line.textContent,/Return to Town Square/);
  replies[1].click();assert.equal(state.coins,150);assert.equal(ui.coins.textContent,150);
  assert.equal(saves,1);assert(state.pins.includes(storybookPin.id));assert.equal(state.activePin,storybookPin.id);
  assert.match(elements.line.textContent,/lanyard/);assert.match(replies[1].textContent,/owned/);
  replies[1].click();assert.equal(state.coins,150);assert.equal(saves,1);assert.match(elements.line.textContent,/already got/);
  replies[0].click();assert.equal(openedPanel,"map");closePanel();assert(!elements.conversation.classList.contains("hidden"));
  exit();assert(camera.attached);assert(root.enabled);assert.equal(interaction,null);
  // Insufficient earned coins must not change inventory or stored balance.
  Object.assign(state,{coins:99,pins:[],ownedItems:[],displayedPins:[],activePin:null});enter();replies[1].click();
  assert.equal(state.coins,99);assert.equal(state.pins.length,0);assert.equal(saves,1);assert.match(elements.line.textContent,/enough/);exit();
  // A forged/stale dialogue cannot buy the lobby exclusive outdoors.
  world.storybook.inside=false;state.coins=250;enter();replies[1].click();assert.equal(state.coins,250);assert.equal(saves,1);exit();
  world.storybook.inside=true;state.gateOpened=false;enter();replies[1].click();assert.equal(state.coins,250);assert.equal(saves,1);exit();
  beginInteraction("host");updateInteraction(.05);assert.equal(elements.speaker.textContent,"Phoebe");assert(elements["hotel-pin-offer"].classList.contains("hidden"));exit();
  return releases;
`)(assert,B,guideLayout,guideDirections,atAdmission,storybookPin,storyBookseller,purchaseStorybookPin,guideInRange);
console.log("PASS actual Storybook dialogue: pin preview, purchase and persistence callback, duplicate/insufficient funds guard, outside guard, map/escape and host restore",result);
