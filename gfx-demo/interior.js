// Demo-only Emporium interior. Live room, fortune rewards, shop prices and
// Esmeralda audio files stay untouched; this scene only reads those catalogues.
import {emporiumRoom, emporiumKeeper, esmeralda, emporiumBlocks} from "../models/emporium/layout.js";
import {fortuneFor} from "../models/emporium/fortune.js";
import {catalogueFor, defaultShopTab} from "../ui/shop-catalogue.js";
import {pinById, pinArtwork} from "../models/pins/catalogue.js";
import {fortunePin} from "../models/emporium/fortune.js";
import {renderShopCatalogue} from "../ui/emporium-shop.js";

const ROOM = emporiumRoom;

function mat(scene, name, hex, extras = {}) {
  const m = new BABYLON.PBRMaterial(name, scene);
  m.albedoColor = BABYLON.Color3.FromHexString(hex);
  m.metallic = extras.metallic ?? 0.02;
  m.roughness = extras.roughness ?? 0.55;
  if (extras.emissive) {
    m.emissiveColor = BABYLON.Color3.FromHexString(extras.emissive);
    m.emissiveIntensity = extras.emissiveIntensity ?? 0.8;
  }
  if (extras.alpha != null) {
    m.alpha = extras.alpha;
    m.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND;
  }
  return m;
}

function box(scene, name, size, pos, material, root = null) {
  const mesh = BABYLON.MeshBuilder.CreateBox(name, {width: size[0], height: size[1], depth: size[2]}, scene);
  mesh.position.set(...pos);
  mesh.material = material;
  mesh.isPickable = false;
  if (root) mesh.parent = root;
  return mesh;
}

function paint(scene, name, w, h, draw) {
  const tex = new BABYLON.DynamicTexture(name, {width: w, height: h}, scene, true);
  draw(tex.getContext(), w, h);
  tex.update();
  const m = new BABYLON.StandardMaterial(name + "-mat", scene);
  m.diffuseTexture = tex;
  m.emissiveTexture = tex;
  m.emissiveColor = new BABYLON.Color3(0.15, 0.12, 0.1);
  return m;
}

function mosaicTexture(scene) {
  return paint(scene, "gfx-emp-mosaic", 1024, 1024, (c, w, h) => {
    c.fillStyle = "#d8bc90";
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
      c.fillStyle = (x + y) % 2 ? "#e6cda4" : "#cba97a";
      c.fillRect(x * 21 + 1, y * 21 + 1, 19, 19);
    }
    c.strokeStyle = "#8d2d3c";
    c.lineWidth = 18;
    c.strokeRect(36, 36, w - 72, h - 72);
    c.strokeStyle = "#f0d7a0";
    c.lineWidth = 4;
    for (let i = 0; i < 18; i++) {
      const a = 70 + i * 50;
      c.strokeRect(a, 48, 28, 18);
      c.strokeRect(a, h - 66, 28, 18);
    }
    c.fillStyle = "#8d2d3c";
    for (let i = 0; i < 8; i++) {
      c.fillRect(180 + i * 90, 220, 16, 16);
      c.fillRect(188 + i * 90, 228, 16, 16);
    }
  });
}

function rugTexture(scene) {
  return paint(scene, "gfx-emp-rug", 1024, 1024, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    const disk = (r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); };
    disk(500, "#6d2434");
    disk(470, "#d7b56a");
    disk(440, "#14386f");
    disk(300, "#1d4f96");
    disk(120, "#0f2f66");
    c.strokeStyle = "#e6c878";
    c.lineWidth = 4;
    for (const r of [455, 390, 250, 130]) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke(); }
    const signs = ["ARI", "TAU", "GEM", "CAN", "LEO", "VIR", "LIB", "SCO", "SAG", "CAP", "AQU", "PIS"];
    c.fillStyle = "#f0d48a";
    c.font = "bold 28px Georgia";
    c.textAlign = "center";
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 - Math.PI / 2;
      c.fillText(signs[i], Math.cos(a) * 330, Math.sin(a) * 330 + 8);
    }
    for (let i = 0; i < 80; i++) {
      const a = i * 2.4, r = 140 + (i * 37) % 220;
      c.fillStyle = "#dce6ff";
      c.beginPath();
      c.arc(Math.cos(a) * r, Math.sin(a) * r, i % 5 ? 1.6 : 3, 0, Math.PI * 2);
      c.fill();
    }
  });
}

function buildEsmeraldaBooth(scene, root, profile) {
  const wood = mat(scene, "gfx-booth-wood", "#5a321c", {roughness: 0.48});
  const carve = mat(scene, "gfx-booth-carve", "#8a5430", {roughness: 0.42});
  const gold = mat(scene, "gfx-booth-gold", "#c6a056", {metallic: 0.85, roughness: 0.28});
  const glass = mat(scene, "gfx-booth-glass", "#9fd0ea", {alpha: 0.18, roughness: 0.06});
  const velvet = mat(scene, "gfx-booth-velvet", "#4a2048", {roughness: 0.7});
  const cz = -0.75;
  const parts = [];
  parts.push(box(scene, "gfx-booth-base", [2.05, 0.28, 1.7], [0, 0.14, cz], wood, root));
  parts.push(box(scene, "gfx-booth-cabinet", [1.92, 1.05, 1.58], [0, 0.72, cz], carve, root));
  parts.push(box(scene, "gfx-booth-top", [2.08, 0.12, 1.72], [0, 1.28, cz], wood, root));
  for (const x of [-0.9, 0.9]) for (const z of [cz - 0.74, cz + 0.74]) {
    parts.push(box(scene, `gfx-booth-post-${x}-${z}`, [0.12, 2.2, 0.12], [x, 2.38, z], wood, root));
    parts.push(box(scene, `gfx-booth-trim-${x}-${z}`, [0.04, 2.1, 0.16], [x, 2.38, z], gold, root));
  }
  parts.push(box(scene, "gfx-booth-back", [1.8, 2.05, 0.08], [0, 2.35, cz - 0.76], velvet, root));
  parts.push(box(scene, "gfx-booth-cornice", [2.15, 0.16, 1.82], [0, 3.52, cz], wood, root));
  parts.push(box(scene, "gfx-booth-crown", [1.7, 0.22, 1.3], [0, 3.74, cz], carve, root));
  const front = BABYLON.MeshBuilder.CreatePlane("gfx-booth-glass", {width: 1.7, height: 1.95}, scene);
  front.position.set(0, 2.35, cz + 0.76);
  front.material = glass;
  front.isPickable = false;
  front.parent = root;
  parts.push(front);

  // Stylised Esmeralda
  const figure = new BABYLON.TransformNode("gfx-esmeralda", scene);
  figure.parent = root;
  figure.position.set(0, 1.32, cz - 0.08);
  const skin = mat(scene, "gfx-esm-skin", "#c49274", {roughness: 0.48});
  const scarf = mat(scene, "gfx-esm-scarf", "#6a2f6e", {roughness: 0.55});
  const dress = mat(scene, "gfx-esm-dress", "#5a2a58", {roughness: 0.5});
  const jewel = mat(scene, "gfx-esm-jewel", "#d4b15a", {metallic: 0.8, roughness: 0.25, emissive: "#6a4a18", emissiveIntensity: 0.3});
  const body = BABYLON.MeshBuilder.CreateCylinder("gfx-esm-body", {height: 0.85, diameterTop: 0.42, diameterBottom: 0.62, tessellation: 12}, scene);
  body.position.y = 0.42;
  body.material = dress;
  body.parent = figure;
  const head = BABYLON.MeshBuilder.CreateSphere("gfx-esm-head", {diameter: 0.32, segments: 12}, scene);
  head.position.y = 1.02;
  head.material = skin;
  head.parent = figure;
  const wrap = BABYLON.MeshBuilder.CreateSphere("gfx-esm-scarf", {diameter: 0.38, segments: 12}, scene);
  wrap.position.set(0, 1.10, -0.02);
  wrap.scaling.set(1.05, 0.85, 1.1);
  wrap.material = scarf;
  wrap.parent = figure;
  const left = BABYLON.MeshBuilder.CreateSphere("gfx-esm-hand-l", {diameter: 0.12, segments: 8}, scene);
  left.position.set(-0.16, 0.55, 0.28);
  left.material = skin;
  left.parent = figure;
  const right = left.clone("gfx-esm-hand-r");
  right.position.x = 0.16;
  const crystal = BABYLON.MeshBuilder.CreateSphere("gfx-esm-crystal", {diameter: 0.28, segments: 16}, scene);
  crystal.position.set(0, 0.52, 0.38);
  const crystalMat = mat(scene, "gfx-esm-crystal-mat", "#7eb6e6", {alpha: 0.55, roughness: 0.05, emissive: "#4a8ad0", emissiveIntensity: 1.4});
  crystal.material = crystalMat;
  crystal.parent = figure;
  for (const x of [-0.12, 0.12]) {
    const earring = BABYLON.MeshBuilder.CreateSphere("gfx-esm-ear", {diameter: 0.05, segments: 8}, scene);
    earring.position.set(x, 0.96, 0.02);
    earring.material = jewel;
    earring.parent = figure;
  }
  const necklace = BABYLON.MeshBuilder.CreateTorus("gfx-esm-necklace", {diameter: 0.28, thickness: 0.025, tessellation: 16}, scene);
  necklace.position.y = 0.82;
  necklace.rotation.x = Math.PI / 2;
  necklace.material = jewel;
  necklace.parent = figure;

  const glow = new BABYLON.PointLight("gfx-esm-glow", new BABYLON.Vector3(0, 2.1, cz + 0.2), scene);
  glow.parent = root;
  glow.diffuse = new BABYLON.Color3(0.45, 0.7, 1);
  glow.intensity = profile.high ? 1.6 : 1.0;
  glow.range = 6;

  return {
    figure, left, right, head, crystal, crystalMat, glow,
    update(t, reduce) {
      if (reduce) return;
      figure.position.y = 1.32 + Math.sin(t * 1.1) * 0.012;
      head.rotation.y = Math.sin(t * 0.6) * 0.08;
      left.position.y = 0.55 + Math.sin(t * 1.4) * 0.02;
      right.position.y = 0.55 + Math.sin(t * 1.4 + 0.4) * 0.02;
      crystal.rotation.y = t * 0.4;
      crystalMat.emissiveIntensity = 1.2 + Math.sin(t * 1.8) * 0.35;
    },
  };
}

function buildMargot(scene, root) {
  const figure = new BABYLON.TransformNode("gfx-margot", scene);
  figure.parent = root;
  // Live keeper is at world (435.1, -5.1); room origin is (440, 0).
  figure.position.set(emporiumKeeper.x - ROOM.x, 0, emporiumKeeper.z - ROOM.z);
  const skin = mat(scene, "gfx-margot-skin", "#f1c7a5", {roughness: 0.5});
  const dress = mat(scene, "gfx-margot-dress", "#375570", {roughness: 0.52});
  const hair = mat(scene, "gfx-margot-hair", "#503a32", {roughness: 0.55});
  const skirt = mat(scene, "gfx-margot-skirt", "#543854", {roughness: 0.55});
  const body = BABYLON.MeshBuilder.CreateCylinder("gfx-margot-body", {height: 0.7, diameterTop: 0.34, diameterBottom: 0.4, tessellation: 12}, scene);
  body.position.y = 1.15;
  body.material = dress;
  body.parent = figure;
  const hips = BABYLON.MeshBuilder.CreateCylinder("gfx-margot-skirt", {height: 0.55, diameterTop: 0.38, diameterBottom: 0.52, tessellation: 12}, scene);
  hips.position.y = 0.62;
  hips.material = skirt;
  hips.parent = figure;
  const head = BABYLON.MeshBuilder.CreateSphere("gfx-margot-head", {diameter: 0.28, segments: 12}, scene);
  head.position.y = 1.62;
  head.material = skin;
  head.parent = figure;
  const bun = BABYLON.MeshBuilder.CreateSphere("gfx-margot-bun", {diameter: 0.16, segments: 10}, scene);
  bun.position.set(0, 1.76, -0.08);
  bun.material = hair;
  bun.parent = figure;
  const hairCap = BABYLON.MeshBuilder.CreateSphere("gfx-margot-hair", {diameter: 0.30, segments: 10}, scene);
  hairCap.position.set(0, 1.68, -0.02);
  hairCap.scaling.set(1, 0.7, 1);
  hairCap.material = hair;
  hairCap.parent = figure;
  return figure;
}

export function buildDemoInterior(scene, profile) {
  const root = new BABYLON.TransformNode("gfx-emporium-interior", scene);
  root.position.set(ROOM.x, 0, ROOM.z);
  const walnut = mat(scene, "gfx-int-walnut", "#4a2a1c", {roughness: 0.5});
  const velvet = mat(scene, "gfx-int-velvet", "#6a1830", {roughness: 0.72});
  const cream = mat(scene, "gfx-int-cream", "#d8bd86", {roughness: 0.6});
  const gold = mat(scene, "gfx-int-gold", "#c6a056", {metallic: 0.8, roughness: 0.3});
  const blue = mat(scene, "gfx-int-blue", "#245caa", {emissive: "#1a4a9a", emissiveIntensity: 0.35});

  const floor = BABYLON.MeshBuilder.CreateGround("gfx-int-floor", {width: 20, height: 18}, scene);
  floor.parent = root;
  floor.position.y = 0.02;
  floor.material = mosaicTexture(scene);
  const rug = BABYLON.MeshBuilder.CreateGround("gfx-int-rug", {width: 7.6, height: 7.6}, scene);
  rug.parent = root;
  rug.position.set(0, 0.04, -0.75);
  const rugMat = rugTexture(scene);
  rugMat.diffuseTexture.hasAlpha = true;
  rug.material = rugMat;

  const walls = [
      box(scene, "gfx-int-wall-s", [20, 7.4, 0.28], [0, 3.7, 9], walnut, root),
    box(scene, "gfx-int-wall-e", [0.28, 7.4, 18], [10, 3.7, 0], walnut, root),
    box(scene, "gfx-int-wall-w", [0.28, 7.4, 18], [-10, 3.7, 0], walnut, root),
    box(scene, "gfx-int-wall-n2", [20, 7.4, 0.28], [0, 3.7, -9], walnut, root),
    box(scene, "gfx-int-ceil", [20, 0.2, 18], [0, 7.4, 0], mat(scene, "gfx-int-ceil", "#302337"), root),
  ];
  void walls;

  // curtains and arched windows
  for (const [x, z, yaw] of [[-4.5, -8.6, 0], [3.6, -8.6, 0], [9.5, -2.2, -Math.PI / 2]]) {
    const win = BABYLON.MeshBuilder.CreatePlane("gfx-int-window", {width: 4.4, height: 4.8}, scene);
    win.parent = root;
    win.position.set(x, 3.5, z);
    win.rotation.y = yaw;
    win.material = paint(scene, "gfx-int-win-" + x, 512, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#2a5aa0");
      g.addColorStop(1, "#8eb7dc");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#dce9f5";
      for (let i = 0; i < 18; i++) c.fillRect((i * 47) % w, 40 + (i * 29) % 180, 3, 3);
      c.save();
      c.translate(w, 0);
      c.scale(-1, 1);
      c.fillStyle = "#14325c";
      c.font = "bold 54px Georgia";
      c.textAlign = "center";
      c.fillText("EMPORIUM", w / 2, 360);
      c.restore();
    });
    for (const side of [-1, 1]) {
      box(scene, "gfx-int-curtain", [0.7, 5.4, 0.12], [x + Math.cos(yaw) * side * 2.1, 3.3, z - Math.sin(yaw) * side * 2.1], velvet, root);
    }
  }

  // counter, cup, train hint, cards, cauldron, crystal balls
  box(scene, "gfx-int-counter", [4.3, 1.2, 1.25], [-4.9, 0.62, -3.55], walnut, root);
  box(scene, "gfx-int-counter-top", [4.4, 0.1, 1.32], [-4.9, 1.26, -3.55], gold, root);
  const roomLight = new BABYLON.HemisphericLight("gfx-int-hemi", new BABYLON.Vector3(0, 1, 0), scene);
  roomLight.intensity = 0.85;
  roomLight.parent = root;
  const warm = new BABYLON.PointLight("gfx-int-warm", new BABYLON.Vector3(-4.6, 3.2, -3.2), scene);
  warm.diffuse = new BABYLON.Color3(1, 0.82, 0.62);
  warm.intensity = 1.8;
  warm.range = 12;
  warm.parent = root;
  const blueLight = new BABYLON.PointLight("gfx-int-blue", new BABYLON.Vector3(3.2, 3.6, -5.4), scene);
  blueLight.diffuse = new BABYLON.Color3(0.45, 0.68, 1);
  blueLight.intensity = 1.5;
  blueLight.range = 14;
  blueLight.parent = root;
  const cup = BABYLON.MeshBuilder.CreateCylinder("gfx-int-cup", {height: 1.1, diameterTop: 1.7, diameterBottom: 1.2, tessellation: 20}, scene);
  cup.parent = root;
  cup.position.set(3.9, 0.85, -6.7);
  cup.material = blue;
  const cards = [];
  for (const [i, x, y, z] of [[0, -6.4, 5.1, -5.6], [1, -3.1, 5.6, -5.3], [2, 4.4, 5.5, -4.6], [3, 7.0, 5.2, -0.8]]) {
    const card = BABYLON.MeshBuilder.CreatePlane("gfx-int-card-" + i, {width: 1.15, height: 1.7}, scene);
    card.parent = root;
    card.position.set(x, y, z);
    card.material = paint(scene, "gfx-int-cardart-" + i, 256, 384, (c, w, h) => {
      c.fillStyle = ["#dfbc79", "#b0bbc1", "#bf9279", "#a6bca3"][i];
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#583c38";
      c.lineWidth = 8;
      c.strokeRect(10, 10, w - 20, h - 20);
      c.fillStyle = "#4a3030";
      c.font = "bold 28px Georgia";
      c.textAlign = "center";
      c.fillText(["THE SUN", "THE MOON", "THE STAR", "THE WORLD"][i], w / 2, 330);
    });
    cards.push(card);
  }
  for (const [x, z] of [[3.75, 5.6], [5.1, 5.2], [2.6, 5.9]]) {
    const orb = BABYLON.MeshBuilder.CreateSphere("gfx-int-orb", {diameter: 0.42, segments: 12}, scene);
    orb.parent = root;
    orb.position.set(x, 1.15, z);
    orb.material = mat(scene, "gfx-int-orb-mat-" + x, "#6aa8e0", {alpha: 0.6, emissive: "#3a78c0", emissiveIntensity: 1.1, roughness: 0.08});
  }
  const sign = BABYLON.MeshBuilder.CreatePlane("gfx-int-fortune-sign", {width: 3.4, height: 0.7}, scene);
  sign.parent = root;
  sign.position.set(-1.6, 5.3, -6.8);
  sign.material = paint(scene, "gfx-int-fortune-sign", 768, 160, (c, w, h) => {
    c.fillStyle = "#1d4f96";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#d6f0ff";
    c.font = "bold 42px Georgia";
    c.textAlign = "center";
    c.fillText("ESMERALDA'S SHOP OF FORTUNES", w / 2, 98);
  });

  const booth = buildEsmeraldaBooth(scene, root, profile);
  const margot = buildMargot(scene, root);
  root.setEnabled(false);
  return {root, booth, margot, cards, blocks: (x, z) => emporiumBlocks(x, z)};
}

export function createInteriorSession(scene, camera, interior) {
  const audio = new Audio("./audio/emporium-room-loop.mp3");
  audio.loop = true;
  audio.volume = 0.55;
  let inside = false;
  let talking = null;
  const panel = document.getElementById("gfx-talk");
  const shopHost = document.getElementById("gfx-shop");
  const line = document.getElementById("gfx-talk-line");
  const speaker = document.getElementById("gfx-talk-name");
  const role = document.getElementById("gfx-talk-role");
  const more = document.getElementById("gfx-talk-more");
  const close = document.getElementById("gfx-talk-close");
  let coins = 250;
  const owned = new Set();
  const selection = {tab: defaultShopTab("emporium"), id: null, page: 0};

  function openShop() {
    const store = catalogueFor("emporium", pinById, fortunePin);
    shopHost.classList.remove("hidden");
    renderShopCatalogue({
      host: shopHost,
      items: store.items,
      coins,
      shopName: store.name,
      location: store.location,
      intro: store.intro,
      selection,
      owned: (id) => owned.has(id),
      renderPin: (id) => pinById(id) ? pinArtwork(pinById(id)) : "",
      pending: false,
      onBuy: (item) => {
        if (item.kind === "reward" || owned.has(item.id) || coins < item.price) return;
        coins -= item.price;
        owned.add(item.id);
        openShop();
      },
    });
  }

  function showTalk(guide) {
    talking = guide;
    panel.classList.remove("hidden");
    speaker.textContent = guide.name;
    role.textContent = guide.role;
    line.textContent = guide.greeting;
    more.textContent = guide.shopkeeper ? "Browse Shop" : guide.moreLabel;
    more.classList.remove("hidden");
  }

  more.onclick = () => {
    if (!talking) return;
    if (talking.shopkeeper) {
      panel.classList.add("hidden");
      openShop();
      return;
    }
    if (talking.fortune) {
      line.textContent = fortuneFor() + " The live game still awards Esmeralda's coins and pin; this demo only reads her fortune.";
    } else {
      line.textContent = talking.directions || talking.more;
    }
  };
  close.onclick = () => {
    talking = null;
    panel.classList.add("hidden");
    shopHost.classList.add("hidden");
  };

  return {
    get inside() { return inside; },
    enter() {
      inside = true;
      interior.root.setEnabled(true);
      camera.position.set(ROOM.x, 1.72, ROOM.z + 5.8);
      audio.play().catch(() => {});
    },
    exit() {
      inside = false;
      interior.root.setEnabled(false);
      audio.pause();
      panel.classList.add("hidden");
      shopHost.classList.add("hidden");
      camera.position.set(12.4, 1.72, 10.2);
    },
    update(dt, t) {
      if (!inside) return;
      interior.booth.update(t, false);
      interior.cards.forEach((card, i) => {
        card.position.y = (5.1 + i * 0.12) + Math.sin(t * 0.5 + i) * 0.07;
      });
    },
    tryTalk(x, z) {
      if (!inside) return false;
      const localX = x, localZ = z;
      if (Math.hypot(localX - esmeralda.x, localZ - esmeralda.z) < esmeralda.range) {
        showTalk(esmeralda);
        return true;
      }
      if (Math.hypot(localX - emporiumKeeper.x, localZ - emporiumKeeper.z) < emporiumKeeper.range) {
        showTalk(emporiumKeeper);
        return true;
      }
      return false;
    },
    blocked(x, z) {
      return interior.blocks(x, z);
    },
  };
}
