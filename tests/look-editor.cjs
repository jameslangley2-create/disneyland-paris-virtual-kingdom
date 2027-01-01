// Local Babylon editor checks with simulated save responses and no external requests.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-editor'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');fs.mkdirSync(out,{recursive:true});
const source=fs.readFileSync(path.join(root,'game.js'),'utf8');
const section=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8">
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/ui/character-profile.css"><link rel="stylesheet" href="/ui/look-editor.css">
<script src="/babylon.js"></script><main id="game-shell"><div class="character-creator" id="character-creator"><section class="fitting"></section></div></main><script type="module">
import {openLookEditor} from '/ui/look-editor.js';
import {FACE_PRESET_IDS} from '/models/guest/face-presets.js';
import {equip,kits} from '/wardrobe.js';
import {createExplorer} from '/avatar.js';
import * as studio from '/models/guest/stylised.js';
const B=BABYLON,ids=['castle-pin','main-street-usa-pin','winter-pin','bakery-pin','cafe-pin','gifts-pin','fireworks-gold-medal'];
const state={pins:ids,favoritePins:ids.slice(0,5),tradeOfferPins:['cafe-pin','gifts-pin']};
let engine,scene,rig,camera;
const avatar={...studio.defaults,name:'Jim',gender:'male',face:'oval',hairStyle:'classic',hair:'#87898d',skin:'#f1c7a5',eyes:'blue',outfitStyle:'vintage mickey tee',outfit:'#f5f2e9',bottoms:'jeans',trousers:'#486987',hat:'round ears',shoes:'trainers',glasses:'square',beard:'moustache'};
state.avatar=avatar;state.coins=35;state.discoveries=new Set();
state.ownedItems=['square','motors-vintage-mickey-tee','stripes','field','letter','hoodie','royal','knit'].map(id=>'wear:'+id);
${section('const hairStyles=', 'const el=id=>')}
Object.assign(avatar,{starter:'park',hat:'round ears',glasses:'square',eyes:'blue',outfitStyle:'vintage mickey tee',outfit:'#f5f2e9',hair:'#8b929c'});
const creator=document.querySelector('#character-creator'),onlineUserId='test',onlineMode=true,worldEntered=true,accountSuspended=false;
let previewEngine,previewScene,previewParts;
function initAvatarPreview(canvas){
 engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true});engine.setHardwareScalingLevel(1);scene=new B.Scene(engine);scene.clearColor=new B.Color4(0,0,0,0);
 const player=new B.TransformNode('preview',scene),hemi=new B.HemisphericLight('hemi',new B.Vector3(0,1,0),scene);hemi.intensity=.8;hemi.groundColor=new B.Color3(.4,.38,.34);
 const key=new B.DirectionalLight('key',new B.Vector3(-.4,-.7,-.8),scene);key.intensity=.6;
 rig=createExplorer(scene,player,avatar,false,studio,{lanyard:true,lanyardVisible:true,favoritePins:state.favoritePins});
 camera=new B.ArcRotateCamera('camera',Math.PI/2+.16,1.46,5.6,new B.Vector3(0,1.55,0),scene);camera.fov=.65;scene.activeCamera=camera;
 previewEngine=engine;previewScene=scene;previewParts=rig;
}
function disposeAvatarPreview(){engine.dispose()}
function openCharacterProfile(){window.closedEditor=true}
function hasTallWearableHat(){return false}
async function onlineSaveLook(d){window.saved=d;return !!window.allowSave}
${section('let lookEditor=null;', 'function openCreator(')}
editLook(location.search.slice(1));
window.draw=async()=>{engine.resize();lookEditor.resize();scene.render();await scene.whenReadyAsync();scene.render()};
await window.draw();window.ready=true;
</script>`;
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);if(u.pathname==='/babylon.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(bundle));const p=path.resolve(root,'.'+u.pathname);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'}).end(fs.readFileSync(p));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
let browser;try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
for(const mode of ['appearance','wardrobe']){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin+'/?'+mode);await page.waitForFunction(()=>window.ready,null,{timeout:90000});
 for(const [width,height] of [[390,844],[320,568],[844,390],[1280,800]]){
  if(width!==390){await page.setViewportSize({width,height});await page.evaluate(()=>window.draw())}
  await page.screenshot({path:path.join(out,mode+width+'.png')});
  assert.equal(await page.locator('.le-drawer nav button').count(),5);
  const save=await page.locator('.le-actions button:last-child').boundingBox();
  assert.ok(save.y+save.height<=height+1);
  console.log('PASS',mode,width);
 }
 for(const tab of await page.locator(".le-drawer nav button").all()){await tab.click();assert.ok(await page.locator(".le-options button").count()>0)}
 await page.locator(".le-drawer nav button[value="+(mode==="appearance"?"hairStyle":"outfitStyle")+"]").click();
 const choice=mode==='appearance'?'bob':'letter';
 await page.click('.le-grid button[value="'+choice+'"]');
 await page.click('.le-actions button:first-child');
 assert.equal(await page.locator('.le-grid [aria-pressed=true]').getAttribute('value'),mode==='appearance'?'classic':'vintage mickey tee');
 await page.click('.le-grid button[value="'+choice+'"]');
 await page.click('.le-actions button:last-child');await page.waitForSelector('.le-error:not(:empty)');
 await page.evaluate(()=>window.allowSave=true);
 await page.click('.le-actions button:last-child');await page.waitForFunction(()=>window.closedEditor);
 const saved=await page.evaluate(()=>window.saved);
 assert.equal(saved.hat,'round ears');assert.equal(saved[mode==='appearance'?'hairStyle':'outfitStyle'],choice);
 assert.deepEqual(errors,[]);console.log('PASS reset, retry and save',mode);await page.close();
}
}finally{await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1})
