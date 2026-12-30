import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {caseysStatuePlacement as p,caseysStatueBody,terraceBlocks,terraceSeats} from '../models/caseys/terrace-layout.js';
import {buildCaseysStatue} from '../models/caseys/statue.js';
import {boxBlocks,standPosition} from '../park-collision.js';
import {mainStreetFacadeBlocks} from '../models/main-street/facade-layout.js';
import {arcadeBlocks} from '../models/main-street/arcade-layout.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.BABYLON_LOCAL_JS?resolve(process.env.BABYLON_LOCAL_JS):'babylonjs');
const eng=new B.NullEngine(),scene=new B.Scene(eng),parent=new B.TransformNode('terrace',scene);
const statue=buildCaseysStatue(scene,p,null,parent);assert(statue.metadata.authored);assert(statue.metadata.batchCount<=26);assert.equal(statue.parent,parent);
const bounds={min:new B.Vector3(Infinity,Infinity,Infinity),max:new B.Vector3(-Infinity,-Infinity,-Infinity)};let vertices=0,triangles=0;
for(const m of statue.getChildMeshes()){m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;bounds.min.minimizeInPlace(b.minimumWorld);bounds.max.maximizeInPlace(b.maximumWorld);const data=m.getVerticesData(B.VertexBuffer.PositionKind);assert(data.every(Number.isFinite));vertices+=data.length/3;triangles+=m.getTotalIndices()/3;assert.equal(m.subMeshes.length,1);assert(!m.isPickable);}
assert(bounds.min.y>=.20&&bounds.max.y<3.7);assert(bounds.max.x-p.x<.75&&p.x-bounds.min.x<.75&&bounds.max.z-p.z<.8&&p.z-bounds.min.z<.8);
assert(terraceBlocks(p.x,p.z));assert(terraceBlocks(bounds.min.x+.02,p.z));assert(terraceBlocks(p.x,bounds.max.z-.02));assert(!mainStreetFacadeBlocks(p.x,p.z));assert(!arcadeBlocks(p.x,p.z));
for(const s of terraceSeats){const st=standPosition(s,0);assert(!boxBlocks(p,st.x,st.z)&&!boxBlocks(caseysStatueBody,st.x,st.z),s.id);}
assert(vertices>2000&&vertices<15000&&triangles<25000);console.log('PASS original Casey statue real Babylon mesh',statue.metadata.batchCount,'material batches',vertices,'vertices',triangles,'triangles',bounds.min.asArray(),bounds.max.asArray());eng.dispose();
