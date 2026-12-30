import assert from 'node:assert/strict';
import {createCaseysChallenge,biteMarker,evaluateCaseysBites} from '../models/caseys/challenge.js';
class Element{
 constructor(){this.children=[];this.listeners={};this.style={};this.classList={toggle(){}};this.disabled=false;this.hidden=false;this.open=false;this.textContent="";this.parts={};}
 querySelector(s){if(!this.parts[s]){this.parts[s]=new Element();if(s===".cc-balls")this.parts[s].children=[new Element(),new Element(),new Element()];}return this.parts[s];}
 setAttribute(){}addEventListener(n,f){this.listeners[n]=f;}append(e){this.child=e;}showModal(){this.open=true;}close(){this.open=false;}remove(){}focus(){}click(){if(!this.disabled)this.listeners.click?.({});}event(n,e={}){this.listeners[n]?.({preventDefault(){},stopPropagation(){},...e});}
}
let time=0,spent=0,wins=0,starts=0,aborts=0,closed=0,cb=null;
const host=new Element();host.ownerDocument={createElement:()=>new Element()};const seed=123;
const ui=createCaseysChallenge({host,start:async()=>{starts++;spent+=100;return {status:"started",token:"tok",seed,progress:{completed:wins,pinOwned:false}};},finish:async(token,bites)=>{const r=evaluateCaseysBites(seed,bites);if(r.status!=="completed")return {status:"failed",successful:false,progress:{completed:wins,pinOwned:false}};wins++;return {status:"completed",successful:true,progress:{completed:wins,pinOwned:false}};},abort:async()=>{aborts++;return {status:"aborted",progress:{completed:wins,pinOwned:false}};},progress:async()=>({completed:wins,pinOwned:false}),balance:()=>250-spent,onClose:()=>closed++,clock:()=>time,frame:f=>(cb=f,1),cancelFrame:()=>cb=null});
const flush=async()=>{for(let i=0;i<6;i++)await Promise.resolve();};
await ui.open();const d=host.child,main=d.querySelector(".cc-main"),alt=d.querySelector(".cc-alt"),message=d.querySelector(".cc-message");
assert.equal(spent,0);main.click();await flush();assert.equal(spent,100);assert.equal(starts,1);assert(ui.isOpen());
let r=evaluateCaseysBites(seed,[]),events=[];for(let i=0;i<5;i++){let t=r.start;while(Math.abs(biteMarker(seed,i,r.perfect,t,r.start).marker-biteMarker(seed,i,r.perfect,t,r.start).center)>105)t++;time=t;cb?.();if(i===0)d.event("keydown",{code:"Space"});else main.click();events.push({t});r=evaluateCaseysBites(seed,events);await flush();}
assert.equal(wins,1);assert.match(message.textContent,/Home run/);
main.click();await flush();assert.equal(spent,200);assert.equal(starts,2);d.event("cancel");assert.match(message.textContent,/Leave/);alt.click();assert.match(message.textContent,/Continue/);d.event("cancel");main.click();await flush();assert.equal(aborts,1);assert.equal(closed,1);assert(!ui.isOpen());
console.log("PASS real UI controller with DOM fixture: explicit charging, Space/click perfect bites, replay, Escape confirm/resume and forfeit cancellation.");

// The challenge is accessible through both the counter menu and a seated terrace prompt.
const game=(await import("node:fs")).readFileSync(new URL("../game.js",import.meta.url),"utf8");
assert.match(game,/caseys-challenge-menu/);assert.match(game,/caseys-terrace-challenge/);assert.match(game,/if\(outdoor\)\{if\(!world.caseysTerrace\|\|!seated\?\.bench\?\.terrace/);
