import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {buildVillageRoute} from '../models/disney-village/route.js';
const req=createRequire(import.meta.url);globalThis.BABYLON=req('babylonjs');const B=BABYLON;
const ctx=new Proxy({}, {get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h;}getContext(){return ctx;}};
const e=new B.NullEngine(),s=new B.Scene(e),root=buildVillageRoute(s,null);assert(root.metadata.continuousPath);let verts=0;
for(const m of root.getChildMeshes()){const p=m.getVerticesData(B.VertexBuffer.PositionKind);assert(p.every(Number.isFinite),m.name);for(const k of [B.VertexBuffer.NormalKind,B.VertexBuffer.UVKind])assert(m.getVerticesData(k)?.every(Number.isFinite),m.name+' '+k);verts+=m.getTotalVertices();}
assert(verts<65000);assert(s.getMeshByName('village-entry-sign'));assert(s.getMeshByName('village-return-sign'));assert(s.getMeshByName('village-street-paving'));console.log('PASS Village original route geometry and signage',verts,'vertices');s.dispose();e.dispose();
