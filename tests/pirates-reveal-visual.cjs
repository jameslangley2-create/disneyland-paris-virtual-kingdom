// Actual Babylon room + avatar + production reveal UI, local synthetic
// canonical receipt only. Capture deterministic stages without a live account.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.env.QA_ARTIFACT_DIR||'qa-treasure-reveal'),bundle=process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js');
const fixture=()=>`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/ui/pirates-treasure.css"><style>html,body,#game-shell,canvas{width:100%;height:100%;margin:0;overflow:hidden;background:#10121c;display:block}#game-shell{position:relative}canvas{position:absolute;inset:0}.pin-art{object-fit:contain}#visual-qa-label{position:absolute;bottom:6px;right:9px;z-index:99;font:9px system-ui;color:#fff1d0;background:#1a2235b0;padding:3px 6px;pointer-events:none}</style><main id="game-shell"><canvas id="renderCanvas"></canvas></main><span id="visual-qa-label">PRIVATE TEST · SYNTHETIC RECEIPT</span><script src="/babylon.js"></script><script type=module>
import {buildPiratesTreasureRoom} from '/models/pirates-treasure/room.js';
import {piratesRoom,piratesChests} from '/models/pirates-treasure/layout.js';
import {createPiratesTreasureUI} from '/ui/pirates-treasure.js';
import {createExplorer} from '/avatar.js';import * as studio from '/models/guest/stylised.js';
import {pinById,pinArtwork} from '/models/pins/catalogue.js';import {pirateHatThumb} from '/models/guest/pirate-treasure-hat-art.js';
const B=BABYLON,canvas=document.querySelector('canvas'),engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true,adaptToDeviceRatio:false}),scene=new B.Scene(engine);
const compact=matchMedia('(pointer:coarse)').matches;scene.metadata={vkLowMemory:compact};engine.setHardwareScalingLevel(compact?1.05:1.19);
scene.clearColor.set(.67,.79,.87,1);scene.fogMode=B.Scene.FOGMODE_NONE;scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.toneMappingType=B.ImageProcessingConfiguration.TONEMAPPING_ACES;scene.imageProcessingConfiguration.exposure=1.09;scene.imageProcessingConfiguration.contrast=.988;
const hemi=new B.HemisphericLight('sky-light',new B.Vector3(0,1,0),scene);hemi.intensity=.746;hemi.diffuse.set(.83,.91,.99);hemi.groundColor.set(.57,.48,.41);
const sun=new B.DirectionalLight('sun',new B.Vector3(-.96,-1,-.47),scene);sun.diffuse.set(1,.905,.76);sun.intensity=1.06;
const c=piratesChests[2],camera=new B.ArcRotateCamera('park-camera',Math.PI/2-(compact?.12:.30),1.22,compact?8.7:7.3,new B.Vector3(c.x-1.69*(compact?.30:.08),1.82,c.z+2.40*(compact?.30:.08)),scene);camera.minZ=.05;camera.maxZ=600;camera.fov=compact?1.00:.8;scene.activeCamera=camera;
const p=new B.TransformNode('synthetic-guest',scene);p.position.set(c.x-1.69,0,c.z+2.40);p.rotation.y=Math.atan2(c.x-p.position.x,c.z-p.position.z);const look={...studio.defaults,gender:'male',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',shoes:'trainers',hat:'none',glasses:'none',beard:'none'};
createExplorer(scene,p,look,false,studio,{lanyard:false});
const room=buildPiratesTreasureRoom(scene);room.enable(true);let kind='rare',elapsed=0,progress=null,opens=0,ui=null;
const rewardFor=(kind,id)=>kind==='ultra'?{kind,chestNumber:id,coins:0,wearId:'pirate-treasure-hat'}:kind==='rare'?{kind,chestNumber:id,coins:250,pinId:'hm-2019-barn-dance-pin'}:{kind,chestNumber:id,coins:100};
const finishArt=r=>{if(r.wearId)return pirateHatThumb(document);if(r.pinId){const pin=pinById(r.pinId);if(pin){const d=document.createElement('div');d.innerHTML=pinArtwork(pin,'small');return d;}}return null;};
const render=async()=>{engine.resize();scene.render();await scene.whenReadyAsync();scene.render();};
function begin(k){kind=k;opens=0;elapsed=0;room.reset();progress={keys:2,openedToday:false,available:true,opening:null,nextAt:null};if(!ui)ui=createPiratesTreasureUI({host:document.getElementById('game-shell'),onRead:()=>Promise.resolve(progress),onOpen:async id=>{opens++;const reward=rewardFor(kind,id);progress={keys:1,openedToday:true,available:false,opening:reward,nextAt:null};return {status:'opened',progress,reward};},onAnimate:(r,phase)=>new Promise(resolve=>room.open(r.chestNumber,false,resolve,{kind:r.kind,onPhase:phase})),pinLabel:id=>pinById(id)?.name||'Collectible pin',wearLabel:()=> 'Pirate Treasure Hat',rewardArtwork:finishArt,soundVolume:()=>0});else{ui.exit();}
 ui.enter();ui.select(3);return render();}
window.qa={begin,async advance(t){while(elapsed+1e-7<t){const step=Math.min(.04,t-elapsed);room.update(step);elapsed+=step;const q=Math.min(1,elapsed/1.45),e=q*q*(3-2*q);camera.radius=(compact?8.7:7.3)+((compact?8.15:6.2)-(compact?8.7:7.3))*e;}await Promise.resolve();await render();return {elapsed,lid:room.actors[2].lid.rotation.x,phase:room.reveal?.stage||'complete',sparkles:room.revealFX.sparks.filter(s=>s.isVisible).length,coins:room.revealFX.coins.filter(s=>s.isVisible).length,glow:room.revealFX.light.intensity,opens,busy:ui.isBusy,card:!document.querySelector('.pirates-reward-visual').hidden,item:!document.querySelector('.pirates-reveal-item').hidden,avatar:p.isEnabled()};},meta:{webGL:engine.webGLVersion,compact}};window.ready=true;
</script>`;
const types={'.js':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(fixture());if(u.pathname==='/babylon.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(bundle));const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f));});
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{for(const [profile,viewport] of [['mobile',{width:390,height:844}],['desktop',{width:1100,height:760}]]){
  if(process.env.QA_PROFILE&&profile!==process.env.QA_PROFILE)continue;
  const page=await browser.newPage({viewport,hasTouch:profile==='mobile',isMobile:profile==='mobile',deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());await page.goto(url);await page.waitForFunction(()=>window.ready,{},{timeout:180000});assert((await page.evaluate(()=>qa.meta)).webGL);
  const kinds=process.env.QA_KIND?[process.env.QA_KIND]:['rare','ultra'];for(const kind of kinds){
   await page.evaluate(k=>qa.begin(k),kind);await page.locator('.pirates-primary').click();await page.waitForFunction(()=>document.querySelector('.pirates-revealing'));
   if(process.env.QA_SEQUENCE==='1'&&profile==='mobile'&&kind==='rare'){
    const captures={6:'suspense',20:'opening',26:'glow',34:'item',49:'receipt'};
    for(let i=0;i<60;i++){const t=i/12,info=await page.evaluate(t=>qa.advance(t),t);assert(info.avatar&&info.opens===1);const file=path.join(out,'sequence-'+String(i).padStart(3,'0')+'.png');await page.screenshot({path:file,timeout:120000});
      if(captures[i]){fs.copyFileSync(file,path.join(out,profile+'-'+kind+'-'+captures[i]+'.png'));console.log('CAPTURE',profile,kind,captures[i],JSON.stringify(info));}
      if(i>=49)assert(info.card&&!info.item&&!info.busy&&info.glow===0);
    }
    await page.locator('.pirates-secondary').click();continue;
   }
   const frames=kind==='rare'?[['suspense',.48],['opening',1.65],['glow',2.20],['item',2.82],['receipt',4.05]]:[['item',2.82],['receipt',4.42]];
   for(const [label,t] of frames){const info=await page.evaluate(t=>qa.advance(t),t);if(label==='item'){await page.waitForTimeout(550);assert(info.item&&info.lid<-1.22&&!info.card);}if(label==='receipt'){assert(info.card&&!info.item&&!info.busy&&info.opens===1&&info.glow===0);}if(label==='opening'){assert(info.lid<-.20&&info.lid>-1.23&&info.glow>0);}assert(info.avatar);await page.screenshot({path:path.join(out,profile+'-'+kind+'-'+label+'.png'),timeout:120000});console.log('CAPTURE',profile,kind,label,JSON.stringify(info));}
   await page.locator('.pirates-secondary').click();
  }assert.deepEqual(errors,[]);await page.close();
 }console.log('PASS actual room/guest/golden light/physical hinge/item and receipt staged visual render');}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
