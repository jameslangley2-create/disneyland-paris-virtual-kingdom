// Exercise the actual dialogue controller without launching a heavy WebGL
// world in parallel with the integration browser tests.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {shopForGuide} from "../ui/shop-catalogue.js";
import {guideLayout,guideDirections,guideInRange} from '../models/park-guides/layout.js';
import {storybookPin,purchaseStorybookPin} from "../models/storybook/attendant.js";
import {meetHandlers,meetQueues} from '../models/meet-greets/queues.js';
const storyBookseller=meetHandlers[0];
import {atAdmission} from '../models/fantasia-gardens/layout.js';
const require=createRequire(import.meta.url),B=require(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):"babylonjs");
const source=readFileSync(new URL("../game.js",import.meta.url),"utf8");
const dialogue=source.slice(source.indexOf("const byId=id=>document.getElementById(id);"),source.indexOf('byId("close-panel").addEventListener("click",closePanel);'));
const result=new Function("assert","B","shopForGuide","guideLayout","guideDirections","atAdmission","storybookPin","storyBookseller","purchaseStorybookPin","guideInRange","meetQueues",`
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
  let releases=0,openedPanel="",seated=false,previewEngine=null,jumpQueued=false,meetGreets={active:false,checkIn(id){assert.equal(id,"mickey");checked++;return true;}},onlineMode=false,snowWhiteSession=null,fireworksUI=null,admissionScan=null,jungleUI=null;let checked=0;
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
  player.position.set(guide.x,0,guide.z);
  const enter=()=>{beginInteraction("guide",guide);updateInteraction(.05);};
  const exit=()=>{leaveInteraction();updateInteraction(.05);};
  enter();assert.equal(elements.speaker.textContent,"Julien");assert.match(span.textContent,/Character attendant/);
  assert.match(replies[1].textContent,/Check in/);assert(replies[0].classList.contains("hidden"));assert(replies[0].disabled);replies[0].click();assert.equal(openedPanel,"");
  replies[1].click();assert.equal(checked,1);assert.match(elements.line.textContent,/checked in/);assert.match(elements.line.textContent,/Mickey Mouse/);
  exit();assert.equal(interaction,null);assert(camera.attached);
  return releases;
`)(assert,B,shopForGuide,guideLayout,guideDirections,atAdmission,storybookPin,storyBookseller,purchaseStorybookPin,guideInRange,meetQueues);
console.log("PASS actual character handler dialogue controller calls checkIn and returns controls",result);
