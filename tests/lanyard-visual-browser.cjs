// Fast isolated real production wearable+editor view for texture orientation
// and memory checks before the full local-authenticated game harness.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bundle=process.env.BABYLON_JS,out=path.resolve(process.env.QA_ARTIFACT_DIR||path.join(root,'qa-lanyard-visual'));
if(!bundle||!fs.existsSync(bundle))throw Error('Set BABYLON_JS');fs.mkdirSync(out,{recursive:true});
const fixture=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/ui/lanyard-editor.css"><style>html,body{margin:0;background:#09162a;color:#fff}#host{width:min(600px,100%);box-sizing:border-box;margin:auto;padding:10px}.vkln-preview{height:240px}.vkln-inventory{max-height:230px}</style><script src="/babylon.js"></script><div id="host"></div><script type="module">
import {createExplorer} from '/avatar.js';
import * as studio from '/models/guest/stylised.js';
import {createLanyardEditor} from '/ui/lanyard-editor.js';
const B=BABYLON,ids=['castle-pin','main-street-usa-pin','medieval-magic-mickey-knight-pin','hm-2019-barnyard-concert-pin','hm-2019-barn-dance-pin','cafe-pin','gifts-pin','fireworks-gold-medal'];
const state={pins:ids,favoritePins:ids.slice(0,5),tradeOfferPins:['cafe-pin','gifts-pin']};
let engine,scene,rig,camera;
const editor=createLanyardEditor({host:document.querySelector('#host'),getState:()=>state,onSave:async(kind,next)=>{state[kind==='favorites'?'favoritePins':'tradeOfferPins']=next;rig.setLanyardPins(state.favoritePins);return {status:'saved'};},onPreview:canvas=>{
 engine=new B.Engine(canvas,true,{preserveDrawingBuffer:true,stencil:true});engine.setHardwareScalingLevel(1);scene=new B.Scene(engine);scene.clearColor=new B.Color4(.08,.12,.18,1);
 const player=new B.TransformNode('preview',scene),hemi=new B.HemisphericLight('hemi',new B.Vector3(0,1,0),scene);hemi.intensity=.8;hemi.groundColor=new B.Color3(.4,.38,.34);
 const key=new B.DirectionalLight('key',new B.Vector3(-.4,-.7,-.8),scene);key.intensity=.6;
 const look={...studio.defaults,gender:'male',face:'oval',hairStyle:'classic',hair:'#503a32',skin:'#f1c7a5',eyes:'brown',outfitStyle:'varsity',outfit:'#21395c',bottoms:'jeans',trousers:'#486987',hat:'round ears',shoes:'trainers'};
 rig=createExplorer(scene,player,look,false,studio,{lanyard:true,lanyardVisible:true,favoritePins:state.favoritePins});
 camera=new B.ArcRotateCamera('camera',Math.PI/2+.045,1.52,2.5,new B.Vector3(0,2.18,0),scene);camera.fov=.65;scene.activeCamera=camera;
 engine.resize();scene.render();
 }});
editor.open();
window.qa={state,editor,scene,engine,rig,camera,render(){scene.render();scene.render();return document.querySelector('.vkln-avatar').toDataURL('image/png');},
 closeup(){const canvas=document.querySelector('.vkln-avatar');canvas.style.width='320px';canvas.style.height='400px';engine.resize();camera.setTarget(new B.Vector3(0,1.955,0));camera.alpha=Math.PI/2+.015;camera.beta=1.54;camera.radius=1.34;scene.render();scene.render();return canvas.toDataURL('image/png');},
 atlas(){const mesh=scene.meshes.find(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled()),tex=mesh?.material?.diffuseTexture,c=tex?.getContext();return c?Array.from({length:5},(_,i)=>{const pix=c.getImageData(i*96,32,96,96).data;let filled=0;const colors=new Set();for(let j=0;j<pix.length;j+=4)if(pix[j+3]>50){filled++;colors.add((pix[j]>>4)*256+(pix[j+1]>>4)*16+(pix[j+2]>>4));}return {filled,colors:colors.size};}):[];},
 counts(){return {enabled:scene.meshes.filter(m=>m.name.startsWith('collector-favorite-pin-')&&m.isEnabled()).length,atlases:scene.textures.filter(t=>t.name==='collector-pin-atlas').length,materials:scene.materials.filter(m=>m.name==='collector-pin-art').length}}};
</script>`;
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);if(u.pathname==='/babylon.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(fs.readFileSync(bundle));const p=path.resolve(root,'.'+u.pathname);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'}).end(fs.readFileSync(p));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
let browser;try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());await page.goto(origin,{waitUntil:'commit',timeout:120000});
 await page.waitForFunction(()=>window.qa?.counts().enabled===5,{},{timeout:120000});
 const before=await page.evaluate(()=>({counts:qa.counts(),art:qa.atlas()}));assert.deepEqual(before.counts,{enabled:5,atlases:1,materials:1});assert(before.art.every(x=>x.filled>200&&x.colors>8));
 const capture=async label=>{const data=await page.evaluate(()=>qa.render());fs.writeFileSync(path.join(out,label+'-avatar.png'),Buffer.from(data.split(',')[1],'base64'));await page.screenshot({path:path.join(out,label+'-editor.png'),timeout:30000});};
 if(process.env.QA_PIN_CLOSEUP_ONLY==='1'){
  const data=await page.evaluate(()=>qa.closeup());fs.writeFileSync(path.join(out,'worn-five-chest-detail.png'),Buffer.from(data.split(',')[1],'base64'));assert.deepEqual(errors,[]);console.log('PASS actual close-up five-pin artwork',before.art);await ctx.close();return;
 }
 await capture('worn-five');
 await page.locator('.vkln-slot').nth(0).tap();await page.locator('.vkln-pin').filter({hasText:'Mickey Knight'}).tap();await page.waitForFunction(()=>qa.state.favoritePins[0]==='medieval-magic-mickey-knight-pin'&&qa.counts().enabled===5);
 await capture('swapped');await page.getByRole('button',{name:'Trade offers · 15',exact:true}).tap();assert.equal(await page.locator('.vkln-slot').count(),15);assert.equal(await page.locator('.vkln-pin').filter({hasText:'Barnyard Concert'}).count(),0);
 await page.locator('.vkln-slot').nth(2).tap();await page.locator('.vkln-pin').filter({hasText:'Mickey Knight'}).tap();await page.waitForFunction(()=>qa.state.tradeOfferPins.length===3);await capture('trade-offers');
 const after=await page.evaluate(()=>({counts:qa.counts(),art:qa.atlas(),state:qa.state}));assert.deepEqual(after.counts,before.counts);assert.deepEqual(after.state.pins,before.state?.pins||['castle-pin','main-street-usa-pin','medieval-magic-mickey-knight-pin','hm-2019-barnyard-concert-pin','hm-2019-barn-dance-pin','cafe-pin','gifts-pin','fireworks-gold-medal']);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'visual-report.json'),JSON.stringify({before,after,errors},null,2));console.log('PASS actual wearable atlas 5 selected art, touch swap, explicit offers and single texture/material',after.counts,before.art);
 await ctx.close();
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exit(1)});
