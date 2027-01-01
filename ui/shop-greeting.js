// Local dialogue only. No social identity, message history or network traffic.
const greetings = {
  storybook: "Bonjour! I’m Clara.",
  emporium: "Welcome to the Emporium!",
  boutique: "Joyeux Noël! It’s Christmas all year here.",
  disneyCo: "Step right up! Come see our toys.",
  candy: "Bonjour! Fancy something sweet?",
  motors: "Welcome! Come try on a new outfit.",
  sirMickeys: "Bonjour! Shall we find you a royal outfit?"
};

export function createShopGreeting(host) {
  const bubble = document.createElement('div');
  bubble.className = 'shop-greeting';
  bubble.setAttribute('role','status');
  bubble.hidden = true;
  host.append(bubble);
  let id, timer, started;
  function clear(){
    clearTimeout(timer);
    id = null;
    bubble.hidden = true;
    bubble.textContent = '';
  }
  function enter(shop){
    clear();
    if (!Object.hasOwn(greetings,shop)) return;
    id = shop;
    started = false;
    timer = setTimeout(clear,15000);
  }
  function update(world,available){
    if (!id) return;
    if (!world[id]?.inside) return clear();
    if (!available) { if (started) clear(); return; }
    const guide = world.parkGuides?.find(g=>g[id] && !g.fortune && g.root.isEnabled());
    const scene = world.scene, camera = scene.activeCamera;
    if (!guide || !camera) { bubble.hidden=true; return; }
    const B = globalThis.BABYLON, w=host.clientWidth, h=host.clientHeight;
    const head = guide.root.position.add(new B.Vector3(0,3.25,0));
    const p = B.Vector3.Project(head,B.Matrix.IdentityReadOnly,scene.getTransformMatrix(),camera.viewport.toGlobal(w,h));
    if (!(p.z>0 && p.z<1 && p.x>0 && p.x<w && p.y>0 && p.y<h)) {
      bubble.hidden=true; return;
    }
    if (!bubble.textContent) bubble.textContent=greetings[id];
    bubble.hidden=false;
    const width=bubble.offsetWidth, height=bubble.offsetHeight;
    const obstacles = [...host.querySelectorAll('.inside-lobby:not(.hidden),.wallet,.mini-map-toggle:not(.hidden)')]
      .map(el=>el.getBoundingClientRect()).filter(box=>box.width);
    const fits = (x,y) => x>=7 && x+width<=w-7 && y>=5 && y+height<h-5 &&
      obstacles.every(box=>x>=box.right+4 || x+width<=box.left-4 || y>=box.bottom+5 || y+height<=box.top-5);
    const centre=Math.max(8,Math.min(w-width-8,p.x-width/2));
    const candidates=[
      [centre,p.y-height-10,'above'],
      ...obstacles.filter(box=>box.top<p.y).map(box=>[centre,box.top-height-6,'above']),
      [p.x-34-width,p.y,'left'],[p.x+34,p.y,'right']
    ];
    const place=candidates.find(([x,y])=>fits(x,y));
    if(!place){bubble.hidden=true;return;}
    const [x,y,side]=place;
    bubble.dataset.side=side;
    bubble.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)';
    bubble.style.setProperty('--tail',Math.min(width-15,Math.max(15,p.x-x))+'px');
    if (!started) {
      started=true;
      clearTimeout(timer);
      timer=setTimeout(clear,4500);
    }
  }
  return {enter,update,clear};
}
