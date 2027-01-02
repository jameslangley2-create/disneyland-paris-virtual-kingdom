// Demo-only Emporium visit. The room, Margot and Esmeralda are the live
// models. This file only adds detail on top and reads the live catalogues.
import {buildEmporiumRoom} from "../models/emporium/room.js";
import {buildParkGuides} from "../models/park-guides/guides.js";
import {createExplorer} from "../avatar.js";
import {emporiumRoom, emporiumKeeper, esmeralda, emporiumBlocks} from "../models/emporium/layout.js";
import {fortuneFor, fortunePin} from "../models/emporium/fortune.js";
import {catalogueFor, defaultShopTab} from "../ui/shop-catalogue.js";
import {pinById, pinArtwork} from "../models/pins/catalogue.js";
import {renderShopCatalogue} from "../ui/emporium-shop.js";

const ROOM = emporiumRoom;

function mat(scene, name, hex, extras = {}) {
  const m = new BABYLON.StandardMaterial(name, scene);
  m.diffuseColor = BABYLON.Color3.FromHexString(hex);
  m.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);
  if (extras.emissive) m.emissiveColor = BABYLON.Color3.FromHexString(extras.emissive);
  if (extras.alpha != null) {
    m.alpha = extras.alpha;
    m.transparencyMode = BABYLON.Material.MATERIAL_ALPHABLEND;
  }
  return m;
}

function addVmKDetails(scene, root, profile) {
  const wood = mat(scene, "gfx-add-wood", "#5a321c");
  const brass = mat(scene, "gfx-add-brass", "#c6a056");
  const iron = mat(scene, "gfx-add-iron", "#2a2422");
  const sail = mat(scene, "gfx-add-sail", "#f3e6c4");
  // Hanging ship, clear of the live windows and fortune booth.
  const ship = new BABYLON.TransformNode("gfx-add-ship", scene);
  ship.parent = root;
  ship.position.set(-7.4, 5.35, -6.4);
  const hull = BABYLON.MeshBuilder.CreateCylinder("gfx-add-hull", {height: 1.5, diameterTop: 0.28, diameterBottom: 0.42, tessellation: 10}, scene);
  hull.rotation.z = Math.PI / 2;
  hull.material = wood;
  hull.parent = ship;
  const mast = BABYLON.MeshBuilder.CreateCylinder("gfx-add-mast", {height: 1.15, diameter: 0.05, tessellation: 8}, scene);
  mast.position.y = 0.7;
  mast.material = brass;
  mast.parent = ship;
  const canvas = BABYLON.MeshBuilder.CreatePlane("gfx-add-sail", {width: 0.7, height: 0.85}, scene);
  canvas.position.set(0.05, 0.72, 0);
  canvas.material = sail;
  canvas.parent = ship;
  for (const mesh of [hull, mast, canvas]) mesh.isPickable = false;

  // Cauldron beside the rear window, without covering the live glass.
  const pot = BABYLON.MeshBuilder.CreateSphere("gfx-add-cauldron", {diameter: 0.72, segments: 12}, scene);
  pot.parent = root;
  pot.position.set(7.6, 4.55, -7.3);
  pot.scaling.y = 0.78;
  pot.material = iron;
  pot.isPickable = false;
  const handle = BABYLON.MeshBuilder.CreateTorus("gfx-add-cauldron-handle", {diameter: 0.62, thickness: 0.035, tessellation: 16}, scene);
  handle.parent = root;
  handle.position.set(7.6, 4.95, -7.3);
  handle.material = brass;
  handle.isPickable = false;
  const chain = BABYLON.MeshBuilder.CreateCylinder("gfx-add-cauldron-chain", {height: 1.3, diameter: 0.03, tessellation: 6}, scene);
  chain.parent = root;
  chain.position.set(7.6, 5.7, -7.3);
  chain.material = iron;
  chain.isPickable = false;
  return {ship};
}

export async function buildDemoInterior(scene, profile) {
  const root = buildEmporiumRoom(scene);
  const guides = buildParkGuides(scene, (sc, node, look) => createExplorer(sc, node, look, true), () => {}, {
    placements: [esmeralda, emporiumKeeper],
  });
  for (const guide of guides) guide.root?.setEnabled(false);
  const extras = addVmKDetails(scene, root, profile);
  const fortune = guides.find((guide) => guide.fortune);
  root.setEnabled(false);
  return {
    root,
    guides,
    extras,
    booth: {
      update(dt) {
        fortune?.clockwork?.update?.(dt, 0, false, false);
        root.update?.(dt, false);
      },
    },
    cards: [],
    blocks: (x, z) => emporiumBlocks(x, z),
  };
}

export function createInteriorSession(scene, camera, interior, post = null) {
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
  let outdoor = null;

  function setRoomLights(entering) {
    const sun = scene.getLightByName("gfx-sun");
    const hemi = scene.getLightByName("gfx-hemi");
    if (entering) {
      outdoor = {
        sun: sun?.intensity,
        hemi: hemi?.intensity,
        clear: scene.clearColor.clone(),
        fog: scene.fogMode,
        exposure: post?.pipeline?.imageProcessing?.exposure,
        contrast: post?.pipeline?.imageProcessing?.contrast,
        toneMapping: post?.pipeline?.imageProcessing?.toneMappingEnabled,
        bloom: post?.pipeline?.bloomEnabled,
        sharpen: post?.pipeline?.sharpenEnabled,
        fxaa: post?.pipeline?.fxaaEnabled,
        samples: post?.pipeline?.samples,
        imageProcessing: post?.pipeline?.imageProcessingEnabled,
        vignette: post?.pipeline?.imageProcessing?.vignetteEnabled,
        applyByPost: scene.imageProcessingConfiguration.applyByPostProcess,
        sunDiffuse: sun?.diffuse?.clone?.(),
        environment: scene.environmentIntensity,
      };
      // Live applies ACES in the scene, not through the demo pipeline. Matching
      // that path keeps tarot cards, window lettering and shop signs as sharp
      // as the live Emporium.
      if (post?.pipeline) {
        post.pipeline.bloomEnabled = false;
        post.pipeline.sharpenEnabled = false;
        post.pipeline.fxaaEnabled = false;
        post.pipeline.samples = 1;
        post.pipeline.imageProcessingEnabled = false;
        if (post.pipeline.imageProcessing) post.pipeline.imageProcessing.vignetteEnabled = false;
      }
      scene.imageProcessingConfiguration.applyByPostProcess = false;
      scene.imageProcessingConfiguration.toneMappingEnabled = true;
      scene.imageProcessingConfiguration.toneMappingType = BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;
      scene.imageProcessingConfiguration.exposure = 1.09;
      scene.imageProcessingConfiguration.contrast = 0.988;
      // Match the live Emporium indoor levels so cards, signs and NPCs keep
      // the same contrast. Outdoor demo lights are brighter than live.
      scene.environmentIntensity = 0;
      if (sun) {
        sun.intensity = 1.06 * 0.14;
        sun.diffuse = new BABYLON.Color3(1, 0.905, 0.76);
      }
      if (hemi) hemi.intensity = 0.746 * 0.55;
      scene.clearColor = new BABYLON.Color4(0.062, 0.045, 0.09, 1);
      scene.fogMode = BABYLON.Scene.FOGMODE_NONE;
      scene.getMeshByName("gfx-hdri-sky")?.setEnabled(false);
    } else if (outdoor) {
      if (sun) sun.intensity = outdoor.sun;
      if (hemi) hemi.intensity = outdoor.hemi;
      if (sun && outdoor.sunDiffuse) sun.diffuse = outdoor.sunDiffuse;
      scene.clearColor = outdoor.clear;
      scene.fogMode = outdoor.fog;
      scene.getMeshByName("gfx-hdri-sky")?.setEnabled(true);
      if (outdoor.applyByPost != null) scene.imageProcessingConfiguration.applyByPostProcess = outdoor.applyByPost;
      if (post?.pipeline?.imageProcessing) {
        if (outdoor.exposure != null) post.pipeline.imageProcessing.exposure = outdoor.exposure;
        if (outdoor.contrast != null) post.pipeline.imageProcessing.contrast = outdoor.contrast;
        if (outdoor.toneMapping != null) post.pipeline.imageProcessing.toneMappingEnabled = outdoor.toneMapping;
        if (outdoor.vignette != null) post.pipeline.imageProcessing.vignetteEnabled = outdoor.vignette;
      }
      if (post?.pipeline) {
        if (outdoor.bloom != null) post.pipeline.bloomEnabled = outdoor.bloom;
        if (outdoor.sharpen != null) post.pipeline.sharpenEnabled = outdoor.sharpen;
        if (outdoor.fxaa != null) post.pipeline.fxaaEnabled = outdoor.fxaa;
        if (outdoor.samples != null) post.pipeline.samples = outdoor.samples;
        if (outdoor.imageProcessing != null) post.pipeline.imageProcessingEnabled = outdoor.imageProcessing;
      }
      if (outdoor.environment != null) scene.environmentIntensity = outdoor.environment;
      outdoor = null;
    }
    const guideMeshes = interior.guides.flatMap((guide) => guide.meshes || guide.root?.getChildMeshes?.() || []);
    for (const light of scene.lights) {
      if (["emporium-warm-cabinet", "emporium-blue-window", "emporium-candle-counter"].includes(light.name)) {
        light.setEnabled(entering);
        if (entering) light.includedOnlyMeshes = [...new Set([...(light.includedOnlyMeshes || []), ...guideMeshes])];
      }
    }
  }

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
      for (const guide of interior.guides) guide.root?.setEnabled(true);
      setRoomLights(true);
      camera.position.set(ROOM.x, 1.72, ROOM.z + 5.8);
      audio.play().catch(() => {});
    },
    exit() {
      inside = false;
      interior.root.setEnabled(false);
      for (const guide of interior.guides) guide.root?.setEnabled(false);
      setRoomLights(false);
      audio.pause();
      panel.classList.add("hidden");
      shopHost.classList.add("hidden");
      camera.position.set(12.4, 1.72, 10.2);
    },
    update(dt) {
      if (!inside) return;
      interior.booth.update(dt);
    },
    tryTalk(x, z) {
      if (!inside) return false;
      if (Math.hypot(x - esmeralda.x, z - esmeralda.z) < esmeralda.range) {
        showTalk(esmeralda);
        return true;
      }
      if (Math.hypot(x - emporiumKeeper.x, z - emporiumKeeper.z) < emporiumKeeper.range) {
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
