import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {jungleDockStaff} from "../models/jungle-cruise/dock-layout.js";
import {safariCastLook} from "../models/jungle-cruise/dock-uniform.js";
const looks=jungleDockStaff.map(safariCastLook);
assert.equal(looks.filter(l=>l.hat==="safari").length,1);
assert.equal(looks.filter(l=>l.bottoms==="shorts").length,2);
for(const l of looks){assert.equal(l.outfitStyle,"letter","uses existing skinned short sleeve/bare arm variant");assert.equal(l.shoes,"boots");assert.equal(l.outfit,"#bfa878");}
const uniform=readFileSync(new URL("../models/jungle-cruise/dock-uniform.js",import.meta.url),"utf8");
for(const detail of ["pointed-folded-collar","box-pleat-chest-pocket","pointed-flap","shoulder-epaulet","oval-badge-enamel","tucked-waist-belt","side-cargo-pocket","dark-mid-calf-sock"])assert(uniform.includes(detail),detail);
assert(uniform.includes("parts.armPivots")&&uniform.includes("parts.legPivots")&&uniform.includes("parts.kneePivots"));
const room=readFileSync(new URL("../models/jungle-cruise/dock.js",import.meta.url),"utf8");
assert(room.includes("applySafariUniform(scene,parts,def)"));assert(room.includes("w.parts.wave?.()"));assert(room.includes("sunset.setEnabled(on)"));
console.log("PASS safari cast-only short sleeves, two cargo shorts, one hat, bespoke tailored details and rig attachment");
