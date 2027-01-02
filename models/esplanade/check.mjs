// Run against a local checkout with Playwright installed. Supply GAME_URL
// if the static server is on a different port.
import assert from "node:assert/strict";
import {resolve} from "node:path";
import {chromium} from "playwright";
import {amongFlowers,beds} from "./court.js";

for(const bed of beds){
  assert(amongFlowers(bed.x,bed.z));
  assert(!amongFlowers(0,bed.z));
}
const url=new URL(process.env.GAME_URL||"http://127.0.0.1:8000/");
assert(["127.0.0.1","localhost"].includes(url.hostname));
const offline=process.argv.includes("--missing-model");
const browser=await chromium.launch({args:JSON.parse(process.env.CHROMIUM_ARGS_JSON||"[]"),
  executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  page.setDefaultTimeout(90000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{
    if(m.type()==="error"&&!m.text().includes("Failed to load resource"))errors.push(m.text());
  });
  if(process.env.BABYLON_LOCAL_JS)await page.route("https://cdn.babylonjs.com/babylon.js",r=>
    r.fulfill({path:resolve(process.env.BABYLON_LOCAL_JS),contentType:"text/javascript"}));
  await page.route("https://fonts.googleapis.com/**",r=>r.fulfill({contentType:"text/css",body:""}));
  if(offline)await page.route("**/fontaine.glb",r=>r.abort());
  await page.addInitScript(()=>{
    localStorage.setItem("vk-settings-v1",JSON.stringify({shadows:false,resolution:"0.6",motion:true}));
    localStorage.setItem("vk-avatar",JSON.stringify({starter:"park",name:"Visitor",hairStyle:"curly",gender:"male"}));
  });
  await page.goto(url.href);
  await page.locator("#click-to-play").click();
  await page.waitForFunction(()=>BABYLON.EngineStore.Instances[0]?.scenes[0]?.getFrameId()>3);
  const camera=await page.evaluate(()=>{
    window.scene=BABYLON.EngineStore.Instances[0].scenes[0];
    window.player=scene.getTransformNodeByName("player");
    return scene.activeCamera.name;
  });
  assert.equal(camera,"third-person-camera");
  const stone=offline?"fountain-course":"fountain-travertine";
  await page.waitForFunction(name=>!!scene.getMeshByName(name),stone);
  assert(await page.evaluate(()=>["station-clock","news-board-screen","pin-crest","fountain-pools","fountain-spill"]
    .every(n=>scene.getMeshByName(n)?.isReady(true))));
  assert(await page.evaluate(()=>["news-board-screen","pin-stall-header-face","guest-services-sign"]
    .every(n=>scene.getMeshByName(n)?.actionManager?.actions.length>0)));
  await page.touchscreen.tap(195,422);
  await page.waitForFunction(()=>player.getChildTransformNodes().some(n=>n.name==="avatar-arm-pivot"&&n.rotation.y>.6));
  if(!offline){
    await page.evaluate(()=>{player.position.set(-19.5,0,113);player.rotation.y=-Math.PI/2;});
    await page.locator("#guest-services").click();
    await page.locator("#guest-info-button").click();
    assert((await page.locator("#line").innerText()).includes("Esplanade"));
    await page.locator("#goodbye").click();
    await page.waitForFunction(()=>scene.activeCamera.name==="third-person-camera");
    await page.evaluate(()=>{player.position.set(0,0,136);scene.activeCamera.alpha=-Math.PI/2;});
    await page.locator("#read-news").click();
    await page.locator("#board-close").click();
    await page.waitForFunction(()=>scene.activeCamera.name==="third-person-camera");
    assert(await page.evaluate(()=>Math.abs(scene.activeCamera.radius-13)<.01));
  }
  assert.deepEqual(errors,[]);
  console.log("PASS",stone,"and Esplanade touch controls");
}finally{await browser.close();}
