import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {staffAssetVariant,staffStyle} from "../models/park-guides/cast/styles.js";
import {guideLayout} from "../models/park-guides/layout.js";
import {meetHandlers} from "../models/meet-greets/queues.js";
import {hotelReceptionist} from "../models/hotel-lobby/reception.js";
import {caseysAttendant} from "../models/caseys/attendant.js";
import {storyBookseller} from "../models/storybook/layout.js";
import {emporiumKeeper,esmeralda} from "../models/emporium/layout.js";
import {boutiqueKeeper} from "../models/castle-boutique/layout.js";
import {disneyCoKeeper} from "../models/disney-co/layout.js";
import {candyAttendant} from "../models/candy-palace/layout.js";
const adult=[...guideLayout,...meetHandlers];
assert.equal(adult.length,8);
for(const p of adult){assert(staffStyle(p).outdoor);assert(staffAssetVariant(p).endsWith("-outdoor"),p.id)}
const indoor=[hotelReceptionist,caseysAttendant,storyBookseller,emporiumKeeper,boutiqueKeeper,disneyCoKeeper,candyAttendant,{id:"phoebe",look:{gender:"female"}}];
for(const p of indoor){assert(!staffStyle(p).outdoor);assert(!staffAssetVariant(p).endsWith("-outdoor"),p.id)}
assert.equal(staffStyle(esmeralda),null);
for(const sex of ["male","female"]){const b=readFileSync(new URL("../models/park-guides/cast/"+sex+"-outdoor-staff.glb",import.meta.url));assert.equal(b.toString("ascii",0,4),"glTF");assert.equal(b.readUInt32LE(8),b.length);const d=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString("utf8"));
assert.deepEqual(d.animations.map(a=>a.name).sort(),["Idle","Wave"]);assert.equal(d.skins.length,1);assert.equal(d.skins[0].joints.length,61);
for(const detail of ["full-length charcoal greatcoat","draped shoulder capelet","crimson wrapped wool scarf","black turn-down collar","gold oval name badge"])assert(d.nodes.some(n=>n.name.includes(detail)),detail);
assert(!d.nodes.some(n=>n.name?.startsWith("OptionalApron")||n.name?.startsWith("OptionalSkirt")));
assert(b.length<4e6);console.log("PASS",sex,"winter outfit: coat/cape/scarf/collar/badge, 61 joints, Idle/Wave")}
console.log("PASS eight adults outdoors use winter wardrobe; seven indoor variants and Phoebe unchanged");
