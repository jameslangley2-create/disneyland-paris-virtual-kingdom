import assert from "node:assert/strict";
import {shouldPlayArrivalCinematic,cinematicQuery,cinematicStorageKey,markArrivalCinematicSeen,hasSeenArrivalCinematic,ARRIVAL_MUSIC_PATH} from "../ui/cinematic/policy.js";

const store=new Map();
const storage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))};

assert.equal(cinematicQuery(""),null);
assert.equal(cinematicQuery("?cinematic=1"),"on");
assert.equal(cinematicQuery("?guestLab=1&cinematic=1"),"on");
assert.equal(cinematicQuery("?cinematic=0"),"off");
assert.equal(ARRIVAL_MUSIC_PATH,"./audio/arrival-cinematic.mp3");

assert.equal(shouldPlayArrivalCinematic({search:"",storage,userId:null}),true);
markArrivalCinematicSeen(storage,null);
assert.equal(hasSeenArrivalCinematic(storage,null),true);
assert.equal(shouldPlayArrivalCinematic({search:"",storage,userId:null}),false);
assert.equal(shouldPlayArrivalCinematic({search:"?cinematic=1",storage,userId:null}),true);
assert.equal(shouldPlayArrivalCinematic({search:"?cinematic=0",storage,userId:null}),false);
assert.equal(shouldPlayArrivalCinematic({search:"",storage,userId:"abc",studio:true}),false);
assert.equal(cinematicStorageKey("abc"),"vk-arrival-cinematic-v1:abc");
assert.equal(shouldPlayArrivalCinematic({search:"",storage,userId:"abc"}),true);
assert.equal(shouldPlayArrivalCinematic({search:"",storage,reducedMotion:true}),false);
assert.equal(shouldPlayArrivalCinematic({search:"?cinematic=1",storage,reducedMotion:true}),true);

console.log("arrival cinematic policy ok");
