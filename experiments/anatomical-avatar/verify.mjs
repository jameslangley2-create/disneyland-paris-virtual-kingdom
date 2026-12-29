// Optional developer QA; not loaded by the game. Requires Playwright.
import {chromium} from "playwright";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../../",import.meta.url));
const fallback=process.argv.includes("--fallback");
const localBabylon=process.env.BABYLON_LOCAL_JS;
const mime={".js":"text/javascript",".glb":"model/gltf-binary",".html":"text/html",".webp":"image/webp",".css":"text/css",".json":"application/json"};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://localhost"),p=path.resolve(root,"."+u.pathname);
 if(!p.startsWith(root)){res.writeHead(403);res.end();return;}
 try{
  if(fallback&&u.pathname.endsWith("explorer.glb")){res.writeHead(404);res.end();return;}
  res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream"});res.end(fs.readFileSync(p));
 }catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const url="http://127.0.0.1:"+server.address().port+"/experiments/anatomical-avatar/index.html";
let browser;
try{
 browser=await chromium.launch({headless:true,args:JSON.parse(process.env.CHROMIUM_ARGS_JSON||"[]"),...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
 const page=await browser.newPage({viewport:{width:1200,height:800}});
 const pageErrors=[];page.on("pageerror",e=>pageErrors.push(e.message));
 if(localBabylon)await page.route("https://cdn.babylonjs.com/babylon.js",route=>route.fulfill({path:localBabylon,contentType:"text/javascript"}));
 await page.goto(url,{timeout:90000});
 await page.waitForFunction(()=>window.ready===true,{timeout:90000});
 const result=await page.evaluate(async()=>{
 const {avatars,anatomical,look,apply,scene}=window.test;scene.getEngine().stopRenderLoop();
 const {kits,equip,clothing}=await import('/wardrobe.js');
 const genders=['male','female'],faces=['oval','angular','round'],styles=['classic','long','bun','spiky','curly','crop','bob','ponytail','side part','twin buns','curly bob','long curls'];
 const skins=['#ffdbbf','#f1c7a5','#d6a27e','#ba7959','#a96f4f','#865238','#70452f','#472b24'];
 const eyes=['blue','brown','green','grey','hazel'],hair=['#241b18','#503a32','#a8753e','#d8c18a','#8b929c'];
 const hats=['none',...Object.values(clothing).filter(x=>x[0]==='hat').map(x=>x[1])],glasses=['none','round','square','sunglasses'];
 let count=0,errors=[],maxNormalError=0;
 for(const gender of genders)for(const face of faces)for(const kit of kits)for(let i=0;i<styles.length;i++){
   const a={...look,skinMaterial:i%2?"textured":"sculpt",eyeModel:i%3===0?"simple":"authored",expression:i%2?"friendly":"neutral",hairModel:i%3===1?"sculpt":"authored",gender,face,hairStyle:styles[i],skin:skins[i%skins.length],eyes:eyes[i%eyes.length],hair:hair[i%hair.length],beard:gender==='male'?['none','stubble','moustache','goatee','full beard'][i%5]:'none'};
   equip(a,kit.items);if(i%2===1)a.hat=hats[i%hats.length];a.glasses=glasses[i%glasses.length];
   apply(a);
   for(const speed of [0,4,8]){avatars.anatomical.updatePose(.05,speed,speed===8,false);anatomical.deformNeck()}
   avatars.anatomical.updatePose(.05,0,false,true);anatomical.deformNeck(1);
   for(const mesh of [...avatars.anatomical.meshes,...anatomical.meshes].filter(m=>m.isEnabled())){
    const pos=mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind);
    if(!pos||!pos.length||pos.some(x=>!Number.isFinite(x)))errors.push(mesh.name);
    if(!mesh.computeWorldMatrix(true).m.every(Number.isFinite))errors.push(mesh.name+' matrix');
   }
   if(avatars.anatomical.meshes.find(m=>m.name==='avatar-head').isEnabled())errors.push('procedural face not hidden');
   if(!anatomical.head.isEnabled())errors.push('anatomical face hidden');
   if(anatomical.meshes.filter(m=>m.name==='anatomical-authored-eye-surface'&&m.isEnabled()).length!==(a.eyeModel==='simple'?0:2))errors.push('eye mode');
   const expected=a.hairModel!=="sculpt"&&["none","round ears","rose ears"].includes(a.hat)&&["classic","bob","long"].includes(a.hairStyle);
   const active=anatomical.meshes.filter(m=>/^anatomical-hair-(short02|bob02|long01)$/.test(m.name)&&m.isEnabled());
   if(active.length!==(expected?1:0))errors.push('hair toggle');
   if(anatomical.meshes.find(m=>m.name==='anatomical-hair-eyebrow001').isEnabled()!==(a.hairModel!=='sculpt'))errors.push('brow toggle');
   if(expected&&avatars.anatomical.meshes.find(m=>m.name==='avatar-hair-cap').isEnabled())errors.push('sculpt hair cap still enabled');
   maxNormalError=Math.max(maxNormalError,anatomical.normalError());
   anatomical.deformNeck(.5);maxNormalError=Math.max(maxNormalError,anatomical.normalError());anatomical.deformNeck(0);maxNormalError=Math.max(maxNormalError,anatomical.normalError());
   count++;
 }
 for(let i=0;i<120;i++){avatars.anatomical.updatePose(.045,0,false,false);anatomical.animateFace(.045);for(const m of anatomical.meshes){if(!m.computeWorldMatrix(true).m.every(Number.isFinite))errors.push(m.name+" animation matrix")}}
 if(maxNormalError>1e-4)errors.push("partial normals diverged");
 return {count,errors,maxNormalError,eyeTexturesReady:scene.textures.filter(t=>t.name.includes("eye-")).every(t=>t.isReady()),hairTexturesReady:scene.textures.filter(t=>t.name.includes("hair-short02")||t.name.includes("hair-bob02")||t.name.includes("hair-long01")||t.name.includes("hair-eyebrow001")).every(t=>t.isReady()),skinTextureReady:scene.textures.filter(t=>t.name.includes("skin-")).every(t=>t.isReady()),headMesh:anatomical.head.getTotalVertices(),meshCount:avatars.anatomical.meshes.length+anatomical.meshes.length};
 });
 console.log(JSON.stringify(result));if(result.errors.length||result.count!==216||!result.skinTextureReady||!result.hairTexturesReady||!result.eyeTexturesReady||pageErrors.length)process.exitCode=1;

 if(pageErrors.length)throw Error(pageErrors.join("; "));
}finally{await browser?.close();server.close();}
