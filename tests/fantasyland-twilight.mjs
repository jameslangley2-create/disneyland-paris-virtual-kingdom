import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {daylightSky} from '../park-sky.js';
import {createFantasylandTwilight,bakeFantasylandTwilight} from '../models/fantasyland/twilight.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const engine=new B.NullEngine(),scene=new B.Scene(engine);
scene.fogColor=new B.Color3(.67,.79,.87);scene.clearColor=new B.Color4(.67,.79,.87,1);
const hemi=new B.HemisphericLight('sky-light',B.Vector3.Up(),scene);hemi.intensity=.746;hemi.diffuse.set(.83,.91,1);hemi.groundColor.set(.57,.48,.41);
const sun=new B.DirectionalLight('sun',new B.Vector3(-.96,-1,-.47),scene);sun.intensity=1.06;sun.diffuse.set(1,.905,.76);
const sky=daylightSky(scene,sun,true),snapshot=()=>({sun:sun.intensity,sunRGB:sun.diffuse.asArray(),hemi:hemi.intensity,hemiRGB:hemi.diffuse.asArray(),ground:hemi.groundColor.asArray(),fog:scene.fogColor.asArray(),clear:scene.clearColor.asArray(),texture:sky.material.emissiveTexture,enabled:sky.isEnabled()});
const day=snapshot(),twilight=createFantasylandTwilight(scene,{compact:true});
assert.equal(twilight.set(true),true);const dusk=snapshot();assert(twilight.active&&dusk.sun<day.sun&&dusk.hemi<day.hemi&&dusk.texture!==day.texture);
assert.equal(dusk.texture.getSize().width,256,'compact sky width');assert.equal(dusk.texture.getSize().height,128);assert.equal(twilight.set(true),false);assert.deepEqual(snapshot(),dusk);
// Managed room/ride backups temporarily adjust the dusk lighting, and the
// external zone's idempotent "active" mode must not overwrite those values.
const darkSun=sun.intensity*.04,darkHemi=hemi.intensity*.18;sun.intensity=darkSun;hemi.intensity=darkHemi;sky.setEnabled(false);scene.clearColor=new B.Color4(.012,.012,.027,1);
assert.equal(twilight.set(true),false);assert.equal(sun.intensity,darkSun);assert.equal(hemi.intensity,darkHemi);assert(!sky.isEnabled());
sun.intensity=dusk.sun;hemi.intensity=dusk.hemi;sky.setEnabled(true);scene.clearColor.copyFromFloats(...dusk.clear);assert.deepEqual(snapshot(),dusk);
assert.equal(twilight.set(false),true);assert.deepEqual(snapshot(),day,'exact day restored');
assert(twilight.set(true));assert.deepEqual(snapshot(),dusk,'exact dusk restored on repeat');assert(twilight.set(false));assert.deepEqual(snapshot(),day);
twilight.dispose();assert.deepEqual(snapshot(),day);
const tex=bakeFantasylandTwilight(64,32,sun.direction.negate().normalize());assert.equal(tex.length,64*32*4);assert(tex.every(Number.isFinite));
scene.dispose();engine.dispose();console.log('PASS reversible Twilight sky, exact room-backup idempotence/day restore/repeat and compact texture');
