import * as legacy from './track.mjs';
import {buildImportedCourse,verifyImportedGeometry} from './imported-course.mjs';
import {buildRoadSurface} from './imported-surface.mjs';
// Existing fallback layout is still supported without a commercial file.
export const FALLBACK_ID='fallback';
export const FALLBACK_FINGERPRINT='vk-original-thunder-v2';
export const SYNTHETIC_ID='synthetic-calibration';
export const DEFAULT_HANDLING=Object.freeze({steering:6.6,centrifugal:.11,slowAssist:.26,edgeScrub:18,edgeCap:17.0,topSpeed:29.5,boostSpeed:36});
const handlingRanges={steering:[5,8],centrifugal:[.075,.16],slowAssist:[0,.45],edgeScrub:[12,28],edgeCap:[12,22],topSpeed:[22,33],boostSpeed:[26,40]};
export function validatedHandling(input){
 const h={...DEFAULT_HANDLING};if(input===undefined)return DEFAULT_HANDLING;if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid reviewed handling tune');
 for(const [k,v] of Object.entries(input)){const r=handlingRanges[k];if(!r||!Number.isFinite(v)||v<r[0]||v>r[1])throw Error('Handling tune outside reviewed range: '+k);h[k]=v;}
 if(h.boostSpeed<=h.topSpeed||h.edgeCap>=h.topSpeed-2)throw Error('Invalid handling speed limits');return Object.freeze(h);
}
export const fallbackCourse=Object.freeze({id:FALLBACK_ID,fingerprint:FALLBACK_FINGERPRINT,name:'Original mine-cart rally',imported:false,handling:DEFAULT_HANDLING,
 trackLength:legacy.TRACK_LENGTH,halfWidth:legacy.HALF_WIDTH,laps:legacy.LAPS,checkpoints:legacy.CHECKPOINTS,boosts:legacy.BOOSTS,sections:legacy.SECTIONS,trackAt:legacy.trackAt,signedTrackDelta:legacy.signedTrackDelta,wrap:legacy.wrap,sectionAt:legacy.sectionAt});
export const validCourseId=id=>typeof id==='string'&&/^[a-z0-9-]{1,48}$/.test(id);
const cleanName=n=>typeof n==='string'&&n.trim().length>0&&n.length<=90&&!/[\x00-\x1f<>]/.test(n);
const unit=n=>Number.isFinite(n)&&n>=0&&n<=1;
const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
export async function compileImportedCourse(manifestBytes,glbBytes,{expectedId}={}){
 const raw=manifestBytes instanceof Uint8Array?manifestBytes:new Uint8Array(manifestBytes);
 if(raw.byteLength<30||raw.byteLength>6*1024*1024)throw Error('Invalid route manifest size');
 const m=JSON.parse(new TextDecoder().decode(raw));if(m.schema!=='vk-race-course-v1'||!validCourseId(m.id)||m.id===FALLBACK_ID||expectedId&&m.id!==expectedId||!cleanName(m.name))throw Error('Invalid reviewed course identity');
 if(!Number.isFinite(m.width)||m.width<4.2||m.width>25||!Number.isInteger(m.laps)||m.laps<1||m.laps>5)throw Error('Invalid course width or lap count');
 if(!Array.isArray(m.checkpoints)||m.checkpoints.length<3||m.checkpoints.length>64||m.checkpoints.at(-1)!==1||m.checkpoints.some((x,i)=>!unit(x)||x<=0||i>0&&x-m.checkpoints[i-1]<.008))throw Error('Ordered checkpoints ending at finish required');
 if(!Array.isArray(m.sections)||!m.sections.length||m.sections.length>30||m.sections[0].start!==0||m.sections.at(-1).end!==1||m.sections.some((s,i)=>!cleanName(s.name)||!unit(s.start)||!unit(s.end)||s.start>=s.end||i>0&&Math.abs(s.start-m.sections[i-1].end)>1e-7))throw Error('Sections must cover course without gaps');
 const boosts=m.boosts??[];if(!Array.isArray(boosts)||boosts.length>20||boosts.some(b=>!unit(b.fraction)||b.fraction<=0||b.fraction>=1||!Number.isFinite(b.lane)||Math.abs(b.lane)>m.width/2-1.03))throw Error('Invalid boost placement');
 await verifyImportedGeometry(glbBytes,m);const surface=buildRoadSurface(glbBytes,m.roadNodes),route=buildImportedCourse(m,{width:m.width,originIndex:m.originIndex??0,reverse:m.reverse===true,surface,requireSurface:true});
 if(route.trackLength<60||route.trackLength>4000||route.trackLength*m.laps>10000)throw Error('Configured race length outside reviewed prototype bounds');
 const checkpoints=Object.freeze(m.checkpoints.map(f=>f*route.trackLength)),sections=Object.freeze(m.sections.map((s,i)=>Object.freeze({id:'imported-'+i,name:s.name,start:s.start,end:s.end}))),zones=Object.freeze(boosts.map(b=>Object.freeze({s:b.fraction*route.trackLength,lane:b.lane})));
 // Validate start grid and actual checkpoint surfaces at lane edges. Every
 // driving probe uses the road-derived altitude, not a guessed bank.
 for(const s of [...checkpoints,-3.2,-6.4,-9.6,-12.8])for(const lane of [-m.width/2+1.03,0,m.width/2-1.03]){const p=route.trackAt(s,lane);if(!surface.query(p.x,p.z,p.y,.6))throw Error('Start/checkpoint not on reviewed road');}
 const handling=validatedHandling(m.handling);const fingerprint=await sha(raw);return Object.freeze({...route,handling,id:m.id,name:m.name,fingerprint,geometrySha256:m.glbSha256,roadNodes:Object.freeze([...m.roadNodes]),imported:true,laps:m.laps,checkpoints,boosts:zones,sections,sectionAt:s=>sections.find(q=>route.wrap(s)/route.trackLength<q.end)??sections[0]});
}
export function publicCourse(c){return {id:c.id,name:c.name,fingerprint:c.fingerprint,trackLength:c.trackLength,laps:c.laps,imported:c.imported,synthetic:c.provenance?.synthetic===true};}
