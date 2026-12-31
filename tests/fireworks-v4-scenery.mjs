// Static integrity of original V4 land scenery; the live browser test is
// an independent render check. No production services or external assets.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {SHOW_VISTAS} from '../models/fireworks/show-scene-v4.js';
import {SHOW_VISTAS as V3_VISTAS} from '../models/fireworks/show-scene.js';
import {LAND_SKIES,LAND_PALETTES} from '../models/fireworks/land-scenery-v4.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../models/fireworks/vistas'),v4=path.join(root,'backdrops-v4');
assert.equal(SHOW_VISTAS.length,5);assert.deepEqual(SHOW_VISTAS[0],V3_VISTAS[0]);assert.deepEqual(SHOW_VISTAS[4],V3_VISTAS[4]);
assert.ok(SHOW_VISTAS[1].name.includes('Jungle falls'));assert.ok(SHOW_VISTAS[2].name.includes('Space Mountain'));assert.ok(SHOW_VISTAS[3].name.includes('Big Thunder'));
assert.equal(new Set(Object.values(LAND_SKIES).map(p=>p.join('/'))).size,3);for(const p of Object.values(LAND_SKIES)){assert.equal(p.length,5);for(const color of p)assert.match(color,/^#[0-9a-f]{6}$/i);}for(const p of Object.values(LAND_PALETTES))for(const color of Object.values(p))assert.ok(color.length===3&&color.every(c=>Number.isFinite(c)&&c>=0&&c<=1));
const meta=JSON.parse(fs.readFileSync(path.join(v4,'land-meta.json'),'utf8')),old=JSON.parse(fs.readFileSync(path.join(root,'backdrops/glows.json'),'utf8'));assert.equal(meta.version,4);
const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1;
let bytes=0;
for(const variant of ['wide','portrait']){
 assert.equal(meta[variant].length,5);assert.deepEqual(meta[variant][0].glows,old[variant][0]);assert.deepEqual(meta[variant][4].glows,old[variant][4]);
 for(let i=1;i<=3;i++){
  const b=fs.readFileSync(path.join(v4,variant+'-'+i+'.webp'));bytes+=b.length;assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.toString('ascii',12,16),'VP8X');assert.ok(b[20]&0x10,'alpha layer');
  assert.deepEqual([1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)],variant==='wide'?[1280,550]:[640,880]);
  const row=meta[variant][i];assert.ok(row.glows.length>0&&row.glows.length<=130&&row.glows.every(p=>point(p)&&Number.isFinite(p.r)&&p.r>0&&p.r<=.04));
  assert.equal(row.falls.length,i===1?2:0);for(const q of row.falls)assert.ok(q.length===4&&q.every(point));assert.ok(row.river.every(point));assert.ok(i===2?row.river.length===0:row.river.length>=8&&row.river.length<=16);
 }
}
assert.ok(bytes<240000,'six new fallback render layers under 240 KB');console.log('PASS V4 scenery: preserve reference castle/final cameras and glow metadata; distinct middle land names, palettes and six alpha layers; fall/river projection bounds; '+bytes+' new image bytes');
