import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {bakeParkSky,daylightSky} from '../park-sky.js';
const B=globalThis.BABYLON=createRequire(import.meta.url)(process.env.VKBABYLON||'babylonjs');
const horizon=[.67*255,.79*255,.87*255],sun={x:.60,y:.68,z:.37};
for(const width of [512,1024]){
 const height=width/2,p=bakeParkSky(width,height,horizon,sun);
 assert.equal(p.length,width*height*4);
 let maxSeam=0;
 for(let y=0;y<height;y++){for(let k=0;k<3;k++)maxSeam=Math.max(maxSeam,Math.abs(p[y*width*4+k]-p[(y*width+width-1)*4+k]));}
 assert(maxSeam<=18,'sky seam '+maxSeam);
 for(const y of [0,height/4,height/2-1,height/2])for(let x=0;x<width;x+=13){
  const i=(y*width+x)*4;
  for(let k=0;k<3;k++)assert(Math.abs(p[i+k]-horizon[k])<2,'horizon mismatch');
  assert.equal(p[i+3],255);
 }
 const engine=new B.NullEngine(),scene=new B.Scene(engine);scene.fogColor=new B.Color3(.67,.79,.87);
 const light=new B.DirectionalLight('sun',new B.Vector3(-.96,-1,-.47),scene),before=[scene.meshes.length,scene.materials.length,scene.textures.length,scene.lights.length],mesh=daylightSky(scene,light,width===512);
 assert.equal(scene.getMeshByName('park-sky'),mesh);assert(mesh.infiniteDistance&&mesh.alwaysSelectAsActiveMesh&&!mesh.isPickable&&!mesh.applyFog);
 assert.equal(scene.lights.length,before[3]);assert.deepEqual(mesh.metadata.resolution,[width,height]);assert(mesh.getTotalIndices()/3<4200);
 mesh.setEnabled(false);assert(!mesh.isEnabled());mesh.setEnabled(true);assert(mesh.isEnabled());
 mesh.dispose();assert.equal(scene.meshes.length,before[0]);assert.equal(scene.materials.length,before[1]);assert.equal(scene.textures.length,before[2]);
 scene.dispose();engine.dispose();
 console.log('PASS',width,'opaque gradient, seamless periodic clouds, fog horizon, sky toggle, resource disposal; max adjacent seam byte difference',maxSeam);
}
