// Serve the repository first, then run this file with Playwright installed.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {resolve} from "node:path";

const mode=process.argv[2]||"desktop";
assert(["desktop","mobile","existing","studio","blocked","classic","construction"].includes(mode));
const mobile=mode==="mobile",separate=mode==="studio",classic=mode==="classic";
const fallback=["blocked","construction"].includes(mode);
const returning=["existing","studio","blocked","classic","construction"].includes(mode);
const url=new URL(process.env.GAME_URL||"http://127.0.0.1:8000/");
assert(["localhost","127.0.0.1"].includes(url.hostname),"Run against a local build");
if(separate||classic)url.searchParams.set("avatarLab",mode);
const browser=await chromium.launch({headless:true,args:JSON.parse(process.env.CHROMIUM_ARGS_JSON||"[]"),
  executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
try{
  const page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:
    {viewport:{width:1180,height:760}});
  page.setDefaultTimeout(90000);
  const errors=[],assets=[];
  page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
  page.on("request",r=>{if(new URL(r.url()).pathname.endsWith(".glb"))assets.push(new URL(r.url()).pathname)});
  if(process.env.BABYLON_LOCAL_JS)await page.route("https://cdn.babylonjs.com/babylon.js",r=>
    r.fulfill({path:resolve(process.env.BABYLON_LOCAL_JS),contentType:"text/javascript"}));
  await page.route("https://fonts.googleapis.com/**",r=>r.fulfill({contentType:"text/css",body:""}));
  if(mode==="blocked")await page.route("**/stylised.glb",r=>r.abort());
  if(mode==="construction")await page.route("**/stylised.js",async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace("function createFace(api){",'function createFace(api){throw Error("Forced construction failure");');
    await route.fulfill({response,body});
  });
  const old={name:"Park regular",gender:"female",skin:"#70452f",hairStyle:fallback||classic?"high curls":"long",
    starter:"explorer",hat:"safari",hair:"#503a32",eyes:"grey",face:"round"};
  if(fallback||classic)Object.assign(old,{build:"average",freckles:"none",earrings:"hoops",brows:"fine"});
  await page.addInitScript(({returning,old,mobile})=>{
    localStorage.setItem("vk-settings-v1",JSON.stringify({shadows:!mobile&&!returning,resolution:"1"}));
    if(returning){
      localStorage.setItem("vk-avatar",JSON.stringify(old));
      localStorage.setItem("vk-progress",JSON.stringify({coins:81,ownedItems:["wear:specs","wear:navy"]}));
      localStorage.setItem("vk-inventory",JSON.stringify({pins:["castle-pin"],displayedPins:["castle-pin"]}));
    }
  },{returning,old,mobile});
  const click=sel=>page.locator(sel).click(),select=(id,v)=>page.locator("#"+id).selectOption(v);
  const shot=async label=>{
    if(!process.env.QA_DIR)return;
    await page.waitForTimeout(500);
    await page.screenshot({path:resolve(process.env.QA_DIR,mode+"-"+label+".png")});
  };
  const preview=()=>page.waitForFunction(()=>BABYLON.EngineStore.Instances.some(e=>e.scenes.some(s=>
    s.activeCamera?.name==="preview-camera"&&s.getFrameId()>2)));
  const enter=()=>page.waitForFunction(()=>document.querySelector("#character-creator").classList.contains("hidden")
    &&document.getElementById("loading").classList.contains("done")
    &&BABYLON.EngineStore.Instances.some(e=>e.scenes.some(s=>s.getTransformNodeByName("player")&&s.getFrameId()>1)));
  await page.goto(url.href,{waitUntil:"domcontentloaded"});
  await click("#click-to-play");
  const status=await page.evaluate(()=>({...document.documentElement.dataset}));
  assert.equal(status.guestModel,!classic&&!fallback?"ready":undefined);
  if(fallback)assert.equal(status.avatarLab,"fallback");
  assert(assets.includes(classic?"/models/explorer.glb":"/models/guest/stylised.glb"));
  assert(assets.includes("/models/esplanade/fontaine.glb"));
  if(returning&&!separate){
    await enter();
    await click("#avatar-button");
  }
  await preview();
  assert(await page.locator("#touch-controls").isHidden());
  await shot("initial");
  if(returning)assert.equal(await page.inputValue("#creator-skin"),old.skin);
  if(!classic&&!fallback){
    if(!returning){
      assert.equal(await page.inputValue("#creator-skin"),"#f1c7a5");
      assert.equal(await page.locator("#creator-earrings").count(),0);
      if(mobile){
        await select("creator-gender","female");
        assert.equal(await page.inputValue("#creator-hair-style"),"classic");
        assert.equal(await page.locator("#creator-earrings").count(),0);
      }
      await click('[aria-label="Skin tone Chestnut"]');
      assert.equal(await page.inputValue("#creator-skin"),"#865238");
      await select("creator-build",mobile?"slim":"athletic");
    }
    assert.equal(await page.getByRole("button",{name:"Features",exact:true}).count(),0);
    await select("creator-eyes","green");
    for(const k of ["nose","eyeShape","eyeSize","brows","freckles","earrings"])assert.equal(await page.locator("#creator-"+k).count(),0);
    await shot("features");
    await select("studio-motion","Wave");
    await page.waitForFunction(()=>BABYLON.EngineStore.Instances.some(e=>e.scenes.some(s=>
      s.getTransformNodeByName("preview-avatar-root")?.getChildTransformNodes().some(
        n=>n.name==="avatar-arm-pivot"&&n.rotation.y>.65))));
    await shot("wave");
    await select("studio-motion","Run");
    await shot("running");
    await select("studio-motion","Jump");
    await click("#turn-preview");
    assert.equal(await page.getAttribute("#turn-preview","aria-pressed"),"true");
    await click("#turn-preview");
    if(returning){
      await page.getByRole("button",{name:"Wardrobe",exact:true}).click();
      await select("wear-glasses","round");
      await select("wear-hat","navy cap");
      await shot("wardrobe");
    }
  }
  if(!returning){
    await click("#create-character");
    await click("#kit-list button:first-child");
    await shot("kit");
    await click("#create-character");
    await page.fill("#creator-name","Guest");
  }
  await click("#create-character");
  await enter();
  const {original,studio,coins,pins,eyes,emblem}=await page.evaluate(()=>{
    const s=BABYLON.EngineStore.Instances[0].scenes[0];
    s.onAfterRenderObservable.add(()=>{if(s.getTransformNodeByName("player").position.y>.02)window.jumpSeen=true});
    const meshes=s.getTransformNodeByName("player").getChildMeshes().filter(m=>m.isEnabled());
    const save=k=>JSON.parse(localStorage.getItem(k));
    return {original:save("vk-avatar"),studio:save("vk-avatar-studio"),coins:save("vk-progress")?.coins,
      pins:save("vk-inventory")?.pins,eyes:meshes.filter(m=>m.name==="stylised-eye").length,
      emblem:meshes.some(m=>m.name==="avatar-jacket-embroidery")};
  });
  const saved=separate?studio:original;
  if(separate)assert.deepEqual(original,old);else assert.equal(studio,null);
  if(returning){assert.equal(coins,81);assert.deepEqual(pins,["castle-pin"]);assert.equal(saved.name,old.name)}
  if(fallback||classic){for(const [k,v] of Object.entries(old))assert.equal(saved[k],v)}
  else{
    assert.equal(saved.eyes,"green");assert.equal(saved.nose,"button");
    assert.equal(saved.skin,returning?old.skin:"#865238");
    assert.equal(saved.hat,returning?"navy cap":"round ears");
    if(mobile)assert.equal(saved.gender,"female");
    if(!returning)assert(emblem);
  }
  assert.equal(eyes,fallback||classic?0:2);
  if(mobile){
    const jump=page.locator("#jump-button");
    for(const event of ["pointerdown","pointerup"])await jump.dispatchEvent(event,{pointerId:1,pointerType:"touch"});
  }else{
    await page.keyboard.down("d");
    await page.waitForTimeout(700);
    await page.keyboard.up("d");
    await page.keyboard.press("Space");
  }
  await page.waitForFunction(()=>window.jumpSeen);
  await page.waitForTimeout(1800);await shot("world");
  await click("#avatar-button");await preview();
  assert.equal(await page.inputValue("#creator-skin"),saved.skin);
  assert.deepEqual(errors,[]);
  console.log("PASS",mode,JSON.stringify({assets,skin:saved.skin,build:saved.build,starter:saved.starter}));
}finally{await browser.close()}
