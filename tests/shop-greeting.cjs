const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']});
 try{
 const page=await browser.newPage();
 await page.route('**/*',r=>{
  const u=new URL(r.request().url());
  if(u.hostname!=='localhost')return r.abort();
  if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:`<!doctype html><link rel="stylesheet" href="/style.css"><script src="/babylon.js"></script>
   <main id="game-shell"><header class="topbar"><div class="wallet">35 COINS</div></header><button class="hotel-lobby-action inside-lobby">RETURN TO TOWN SQUARE · E</button></main>`});
  return r.fulfill({path:u.pathname==='/babylon.js'?process.env.BABYLON_JS||require.resolve('babylonjs'):path.join(root,u.pathname)});
 });
 await page.goto('http://localhost/');
 for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]]){
  await page.setViewportSize({width,height});
  const result=await page.evaluate(async()=>{
   const {createShopGreeting}=await import('/ui/shop-greeting.js');
   const {SHOP_FOLLOW,enterShopFollow}=await import('/models/shop-camera/follow.js');
   const B=BABYLON,engine=new B.NullEngine({renderWidth:innerWidth,renderHeight:innerHeight});
   const scene=new B.Scene(engine),camera=new B.ArcRotateCamera('shop',1,1,5,B.Vector3.Zero(),scene);
   const host=document.querySelector('main'),speech=createShopGreeting(host),node=host.lastChild;
   const results=[];
   for(const [id,dir,who,spawn] of [
    ['storybook','storybook','storyBookseller','storySpawn'],['emporium','emporium','emporiumKeeper','emporiumSpawn'],
    ['boutique','castle-boutique','boutiqueKeeper','boutiqueSpawn'],['disneyCo','disney-co','disneyCoKeeper','disneyCoSpawn'],
    ['motors','motors','motorsAttendant','motorsSpawn'],['candy','candy-palace','candyAttendant','candySpawn'],
    ['sirMickeys','sir-mickeys','sirMickeysAttendant','sirMickeysSpawn']]){
    const layout=await import('/models/'+dir+'/layout.js'),g=layout[who],p=layout[spawn];
    const world={scene,[id]:{inside:true},parkGuides:[]};
    camera.fov=.8;
    enterShopFollow(camera,{},SHOP_FOLLOW[id],new B.Vector3(p.x,0,p.z),B.Camera.PERSPECTIVE_CAMERA,innerWidth/innerHeight);
    scene.render();speech.enter(id);speech.update(world,true);
    if(!node.hidden)throw Error('No guide');
    world.parkGuides.push({[id]:true,root:{position:new B.Vector3(g.x,0,g.z),isEnabled:()=>true}});
    speech.update(world,true);
    const initial=!node.hidden;
    if(!initial&&id==="storybook")throw Error("Missing Clara greeting on entry");
    if(!initial){camera.upperRadiusLimit=null;camera.setTarget(new B.Vector3(g.x,1.5,g.z));camera.radius=12;camera.beta=1.4;scene.render();speech.update(world,true)}
    const b=node.getBoundingClientRect();
    const range=document.createRange();range.selectNodeContents(node);const text=range.getBoundingClientRect();
    if(node.hidden||b.left<0||b.right>innerWidth||b.top<0||text.left<b.left||text.right>b.right||text.bottom>b.bottom)throw Error('Bad bubble '+id+' '+innerWidth+JSON.stringify([b,node.hidden,node.scrollWidth,node.clientWidth,camera.position.asArray(),document.querySelector('button').getBoundingClientRect()]));
    if(id==='storybook'&&!node.textContent.includes('Clara'))throw Error('Wrong shop');
    results.push(initial);
    speech.update(world,false);if(!node.hidden)throw Error('Dialogue overlap');
    speech.enter(id);speech.update(world,true);speech.clear();if(!node.hidden)throw Error('Exit cleanup');
   }
   node.remove();engine.dispose();return results;
  });
  assert.equal(result.length,7);console.log('PASS',width,height,'visible on entry',result);
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
