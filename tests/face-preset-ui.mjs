import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FACE_PRESET_IDS,FACE_PRESET_LABELS,normalizeFacePreset} from '../models/guest/face-presets.js';
import {normalizePeerAppearance} from '../online/peer-avatar.js';
import {normalizePublicCharacter} from '../online/public-profile.js';
import {normalizeProfile} from '../online/progress.js';
const ids=['oval','round','angular','heart','adventurer','charming'];
assert.deepEqual([...FACE_PRESET_IDS],ids);assert.deepEqual(ids.map(id=>FACE_PRESET_LABELS[id]),['Classic','Soft','Heroic','Heart','Adventurer','Charming']);
const avatar={gender:'female',skin:'#70452f',eyes:'green',hair:'#a8753e',hairStyle:'long curls',beard:'none',build:'slim',eyeShape:'lifted',eyeSize:'large',brows:'bold',nose:'broad',earrings:'hoops',freckles:'light',hat:'round ears',outfitStyle:'varsity',bottoms:'jeans',glasses:'none',shoes:'trainers'};
const publicId='12345678-1234-4123-8123-000000000001';
for(const face of ids){const p=normalizePeerAppearance({...avatar,face});assert.equal(p.face,face);for(const [k,v] of Object.entries(avatar))assert.equal(p[k],v,k);const pub=normalizePublicCharacter({status:'ok',id:publicId,nickname:'Guest',look:{...avatar,face,coins:999,email:'private@example.test'},displayedPins:[]},publicId);assert.equal(pub.avatar.face,face);assert.equal(pub.avatar.coins,undefined);assert.equal(pub.avatar.email,undefined);const saved=normalizeProfile({version:1,coins:250,avatar:{...avatar,face},pins:[],displayedPins:[]});assert.deepEqual(saved.avatar,{...avatar,face});}
assert.equal(normalizeFacePreset('unknown'),'oval');assert.equal(normalizePeerAppearance({face:'https://example.com'}).face,'oval');
const game=readFileSync(new URL('../game.js',import.meta.url),'utf8'),index=readFileSync(new URL('../index.html',import.meta.url),'utf8'),fitting=readFileSync(new URL('../models/guest/fitting.js',import.meta.url),'utf8'),profile=readFileSync(new URL('../ui/character-profile.js',import.meta.url),'utf8');
assert(game.includes('face:FACE_PRESET_IDS'));assert(game.includes('facePicker=createFacePresetPicker'));assert(game.includes('result.avatar?.face!==avatar.face'));assert(game.includes('facePicker?.sync();room?.sync()'));assert(index.includes('Previous face preset')&&index.includes('Next face preset'));assert(!fitting.includes('["face","nose"'));assert(profile.includes('FACE_PRESET_LABELS[normalizeFacePreset(a.face)]'));
console.log('PASS six stable IDs, labels, old/new profile and peer normalization, no private appearance data leaks, native creator integration and optional features retained');
