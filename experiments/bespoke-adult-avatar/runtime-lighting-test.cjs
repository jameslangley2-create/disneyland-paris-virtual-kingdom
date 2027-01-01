/* CPU material scope/ownership regression. Only RawCubeTexture allocation
 * is replaced because Babylon NullEngine has no GL context; the actual park
 * context browser test verifies the real cubemap/shader and rendered pixels. */
const path=require('path'),assert=require('node:assert/strict');
const B=require(path.join(process.env.VK_BABYLON_LOADERS_DEPS||'/workspace/scratch/45272f3e6b57/bespoke-avatar-viewer-deps/node_modules','babylonjs'));
(async()=>{const {createLegacyParkMaterialLighting}=await import('./runtime-preview.mjs');const e=new B.NullEngine(),s=new B.Scene(e),p=new B.PBRMaterial('prototype',s),old=new B.StandardMaterial('unrelated',s),base=s.textures.length;let releases=0;
 const NullProbe=class extends B.BaseTexture{constructor(scene){super(scene);this.isCube=true}dispose(){releases++;super.dispose()}};
 const injected=new Proxy(B,{get:(obj,prop)=>prop==='RawCubeTexture'?NullProbe:Reflect.get(obj,prop)});const env=s.environmentTexture,lights=s.lights.length,profile=createLegacyParkMaterialLighting(injected,s);
 assert.equal(profile.apply([p,old,p]),1);assert.equal(p.reflectionTexture,profile.probe);assert.equal(p.directIntensity,1.28);assert.equal(p.environmentIntensity,.94);assert.equal(old.reflectionTexture,null);assert.equal(s.environmentTexture,env);assert.equal(s.lights.length,lights);
 profile.dispose();profile.dispose();assert.equal(p.reflectionTexture,null);assert.equal(p.directIntensity,1);assert.equal(p.environmentIntensity,1);assert.equal(releases,1);assert.equal(s.textures.length,base);s.dispose();e.dispose();console.log('CPU material ownership/restore/dispose PASS; actual raw cubemap requires separate browser verification')
})().catch(e=>{console.error(e);process.exitCode=1});
