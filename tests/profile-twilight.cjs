// Isolated profile layout and wardrobe shortcut checks with a local Babylon bundle.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-profile-visual'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');fs.mkdirSync(out,{recursive:true});
const fixture=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/ui/lanyard-editor.css"><link rel="stylesheet" href="/ui/character-profile.css"><style>html,body{margin:0;background:#09162a;color:#fff}#host{width:min(600px,100%);box-sizing:border-box;margin:auto;padding:10px}.vkln-preview{height:240px}.vkln-inventory{max-height:230px}</style><script src="/babylon.js"></script><div id="host"></div><script type="module">
import {createExplorer} from '/avatar.js';
import * as studio from '/models/guest/stylised.js';
import {createCharacterProfile} from '/ui/character-profile.js';import {pinArtwork,pinById} from '/models/pins/catalogue.js';
const B=BABYLON,ids=['castle-pin','main-street-usa-pin','winter-pin','bakery-pin','cafe-pin','gifts-pin','fireworks-gold-medal'];
const state={pins:ids,favoritePins:ids.slice(0,5),tradeOfferPins:['cafe-pin','gifts-pin']};
let engine,scene,rig,camera;
const avatar={...studio.defaults,name:'Jim',gender:'male',face:'oval',hairStyle:'classic',hair:'#87898d',skin:'#f1c7a5',eyes:'blue',outfitStyle:'vintage mickey tee',outfit:'#f5f2e9',bottoms:'jeans',trousers:'#486987',hat:'round ears',shoes:'trainers',glasses:'square',beard:'moustache'};
const editor=createCharacterProfile({host:document.querySelector('#host'),onWardrobe:key=>window.chosen=key,onEdit(){},onSettings(){},onLanyardToggle(){},renderPin:id=>pinArtwork(pinById(id),'small'),onPreview:canvas=>{
 engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true});engine.setHardwareScalingLevel(1);scene=new B.Scene(engine);scene.clearColor=new B.Color4(0,0,0,0);
 const player=new B.TransformNode('preview',scene),hemi=new B.HemisphericLight('hemi',new B.Vector3(0,1,0),scene);hemi.intensity=.8;hemi.groundColor=new B.Color3(.4,.38,.34);
 const key=new B.DirectionalLight('key',new B.Vector3(-.4,-.7,-.8),scene);key.intensity=.6;
 rig=createExplorer(scene,player,avatar,false,studio,{lanyard:true,lanyardVisible:true,favoritePins:state.favoritePins});
 camera=new B.ArcRotateCamera('camera',Math.PI/2+.16,1.46,5.6,new B.Vector3(0,1.55,0),scene);camera.fov=.65;scene.activeCamera=camera;
 engine.resize();scene.render();
 }});
editor.open({...state,avatar,coins:35});
camera.radius=Math.max(5.6,2.15/Math.max(.38,engine.getAspectRatio(camera)));camera.attachControl(document.querySelector('.vkcp-canvas'),true);
engine.runRenderLoop(()=>{rig.updatePose?.(.016,0,false,false);scene.render();if(scene.getFrameId()>4)window.qa={ready:true};});
</script>`;
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);if(u.pathname==='/babylon.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(bundle));const p=path.resolve(root,'.'+u.pathname);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'}).end(fs.readFileSync(p));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
let browser;try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 for(const [width,height] of [[390,844],[1280,800],[320,568],[844,390]]){
 const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500});
 const errors=[];page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await page.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 await page.goto(origin);await page.waitForFunction(()=>window.qa?.ready);
 await page.screenshot({path:path.join(out,'profile-'+width+'.png')});
 assert.equal(await page.locator('.vkcp-slot').count(),6);
 assert.equal(await page.locator('.vkcp-pin').count(),5);
 assert.equal(await page.getByText('Face preset').count(),0);
 const pin=await page.locator('.vkcp-pin').last().boundingBox(),nav=await page.locator('.vkcp-nav').boundingBox();
 console.log(width,pin.y+pin.height,nav.y);assert.ok(pin.y+pin.height<=nav.y);
 await page.locator('.vkcp-slot').first().click();assert.equal(await page.evaluate(()=>window.chosen),'hat');
 assert.deepEqual(errors,[]);await page.close();
 }
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
