import {detectQuality, qualityProfile, BABYLON_VERSION} from "./quality.js";
import {buildShowpieceWorld} from "./world.js";
import {convertMaterialsToPBR, upgradeGround, applyEnvironment, applyPost, dressShadows} from "./upgrade.js";
import {plantDemoTrees, softenExistingCrowns} from "./foliage.js";
import {placeStreetProps} from "./props.js";
import {installEmporiumShowpiece, nearEmporiumDemoDoor} from "./emporium.js";
import {installMainStreetFacades} from "./facades.js";
import {dressMainStreet} from "./street.js";
import {buildDemoInterior, createInteriorSession} from "./interior.js";
import {mainStreetFacadeBlocks} from "../models/main-street/facade-layout.js";
import {streetGroundBlocks} from "../models/main-street/street-ground.js";
import {townSquareBlocks} from "../models/town-square/layout.js";
import {castleApproachBlocks} from "../models/castle/plaza-layout.js";
import {townSquareStreetscapeBlocks} from "../models/town-square/streetscape.js";

export const SHOTS = {
  "main-street": {pos: [0, 2.15, 8.4], target: [0, 7.5, -72], fov: 0.92},
  "castle-approach": {pos: [7.6, 2.35, -36.5], target: [0, 11.5, -77], fov: 0.88},
  "town-square": {pos: [6.8, 2.35, 28.4], target: [-1.5, 4.2, 18.5], fov: 0.95},
  "reference-main-street": {pos: [0.35, 1.82, 3.6], target: [0, 6.4, -70], fov: 1.02},
  "emporium-corner": {pos: [4.8, 2.35, 17.6], target: [14.6, 6.8, 10.2], fov: 0.88},
  "emporium-interior": {pos: [440.2, 2.05, 6.4], target: [440.0, 1.8, -0.6], fov: 0.95},
  "esmeralda": {pos: [440.15, 1.85, 1.55], target: [440.0, 1.9, -0.7], fov: 0.8},
  "margot": {pos: [435.2, 1.85, -1.55], target: [435.1, 1.45, -5.05], fov: 0.82},
};

const loading = document.getElementById("gfx-loading");
const loadingDetail = document.getElementById("gfx-loading-detail");
const statsEl = document.getElementById("gfx-stats");
const qualitySelect = document.getElementById("gfx-quality");

function setProgress(text) {
  if (loadingDetail) loadingDetail.textContent = text;
}

function blocked(x, z) {
  if (Math.abs(x) > 26 || z > 33.5 || z < -64.2) return true;
  return mainStreetFacadeBlocks(x, z) || streetGroundBlocks(x, z) || townSquareBlocks(x, z)
    || castleApproachBlocks(x, z) || townSquareStreetscapeBlocks(x, z);
}

async function main() {
  const B = BABYLON;
  if (!B?.Engine) throw new Error("Babylon.js " + BABYLON_VERSION + " failed to load");
  const canvas = document.getElementById("gfx-canvas");
  const level = detectQuality();
  const profile = qualityProfile(level);
  qualitySelect.value = level;
  qualitySelect.onchange = () => {
    const url = new URL(location.href);
    url.searchParams.set("quality", qualitySelect.value);
    location.replace(url);
  };

  const engine = new B.Engine(canvas, true, {preserveDrawingBuffer: true, stencil: true, adaptToDeviceRatio: profile.high});
  engine.setHardwareScalingLevel(profile.hardwareScaling);
  const scene = new B.Scene(engine);
  scene.skipPointerMovePicking = true;

  const hemi = new B.HemisphericLight("gfx-hemi", new B.Vector3(0, 1, 0), scene);
  hemi.intensity = profile.high ? 0.34 : 0.42;
  hemi.diffuse = new B.Color3(0.78, 0.86, 1);
  hemi.groundColor = new B.Color3(0.42, 0.34, 0.26);
  const sun = new B.DirectionalLight("gfx-sun", new B.Vector3(-0.55, -1, -0.28), scene);
  sun.position.set(48, 72, 36);
  const shadows = profile.cascaded
    ? new B.CascadedShadowGenerator(profile.shadowSize, sun)
    : new B.ShadowGenerator(profile.shadowSize, sun);
  shadows.usePercentageCloserFiltering = true;
  shadows.filteringQuality = profile.high ? B.ShadowGenerator.QUALITY_HIGH : B.ShadowGenerator.QUALITY_MEDIUM;
  shadows.bias = 0.0008;
  shadows.normalBias = 0.02;
  if (profile.cascaded) {
    shadows.lambda = 0.7;
    shadows.stabilizeCascades = true;
    shadows.shadowMaxZ = 160;
    shadows.depthClamp = true;
  }

  const t0 = performance.now();
  await buildShowpieceWorld(scene, shadows, setProgress);
  setProgress("Upgrading materials and lighting…");
  const converted = convertMaterialsToPBR(scene, profile);
  const grounds = upgradeGround(scene, profile);
  const hiddenCrowns = softenExistingCrowns(scene);
  await applyEnvironment(scene, sun, profile);
  const trees = plantDemoTrees(scene, shadows, profile);
  setProgress("Building the Emporium showpiece…");
  let emporium = null;
  try {
    emporium = await installEmporiumShowpiece(scene, shadows, profile);
  } catch (error) {
    console.warn("Emporium showpiece unavailable", error);
  }
  setProgress("Dressing Main Street facades…");
  let facades = null;
  try {
    facades = await installMainStreetFacades(scene, shadows, profile);
  } catch (error) {
    console.warn("Facade upgrade unavailable", error);
  }
  const streetBits = dressMainStreet(scene, profile);
  setProgress("Placing street furniture…");
  let props = 0;
  try {
    props = await placeStreetProps(scene, shadows, profile);
  } catch (error) {
    console.warn("Street props unavailable", error);
  }
  for (const mesh of scene.meshes) {
    if (/ms-lamp|lantern/.test(mesh.name || "")) mesh.setEnabled(false);
  }
  const interior = buildDemoInterior(scene, profile);
  const casters = dressShadows(scene, shadows, profile);

  const camera = new B.FreeCamera("gfx-camera", new B.Vector3(0, 1.72, 10.5), scene);
  camera.setTarget(new B.Vector3(0, 2.4, -20));
  camera.fov = 0.95;
  camera.minZ = 0.08;
  camera.maxZ = 900;
  camera.speed = 0;
  camera.inertia = 0;
  camera.angularSensibility = 900;
  scene.activeCamera = camera;
  applyPost(scene, camera, profile);
  const visit = createInteriorSession(scene, camera, interior);

  const keys = new Set();
  let yaw = Math.PI;
  let pitch = 0.08;
  let photo = false;
  const look = () => {
    camera.rotation.x = pitch;
    camera.rotation.y = yaw;
  };
  look();

  canvas.addEventListener("click", () => {
    if (!photo) canvas.requestPointerLock?.();
  });
  document.addEventListener("pointerlockchange", () => {
    canvas.dataset.locked = document.pointerLockElement === canvas ? "1" : "0";
  });
  document.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement !== canvas || photo) return;
    yaw += event.movementX * 0.0022;
    pitch += event.movementY * 0.0022;
    pitch = Math.max(-1.2, Math.min(1.2, pitch));
    look();
  });
  window.addEventListener("keydown", (event) => {
    keys.add(event.code);
    if (event.code === "Escape") document.exitPointerLock?.();
  });
  window.addEventListener("keyup", (event) => keys.delete(event.code));

  document.getElementById("gfx-shot").onclick = () => {
    photo = !photo;
    document.body.classList.toggle("photo", photo);
    if (photo) {
      document.exitPointerLock?.();
      applyShot("reference-main-street");
    }
  };

  function applyShot(name) {
    const shot = SHOTS[name];
    if (!shot) return;
    camera.position.set(...shot.pos);
    camera.setTarget(new B.Vector3(...shot.target));
    camera.fov = shot.fov;
    yaw = camera.rotation.y;
    pitch = camera.rotation.x;
  }

  let last = performance.now();
  let fps = 0;
  let frames = 0;
  let fpsClock = last;
  scene.onBeforeRenderObservable.add(() => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frames++;
    if (now - fpsClock > 400) {
      fps = Math.round((frames * 1000) / (now - fpsClock));
      frames = 0;
      fpsClock = now;
      statsEl.textContent = `${profile.level.toUpperCase()} · ${fps} fps · ${scene.meshes.length} meshes · Babylon ${BABYLON_VERSION}`;
    }
    if (photo) return;
    const run = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 2.15 : 1;
    const speed = 6.2 * run * dt;
    let dx = 0, dz = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp")) { dx += Math.sin(yaw); dz += Math.cos(yaw); }
    if (keys.has("KeyS") || keys.has("ArrowDown")) { dx -= Math.sin(yaw); dz -= Math.cos(yaw); }
    if (keys.has("KeyA") || keys.has("ArrowLeft")) { dx += Math.sin(yaw - Math.PI / 2); dz += Math.cos(yaw - Math.PI / 2); }
    if (keys.has("KeyD") || keys.has("ArrowRight")) { dx += Math.sin(yaw + Math.PI / 2); dz += Math.cos(yaw + Math.PI / 2); }
    if (dx || dz) {
      const len = Math.hypot(dx, dz) || 1;
      const nx = camera.position.x + (dx / len) * speed;
      const nz = camera.position.z + (dz / len) * speed;
      if (visit.inside) {
        if (!visit.blocked(nx, camera.position.z)) camera.position.x = nx;
        if (!visit.blocked(camera.position.x, nz)) camera.position.z = nz;
      } else {
        if (!blocked(nx, camera.position.z)) camera.position.x = nx;
        if (!blocked(camera.position.x, nz)) camera.position.z = nz;
      }
    }
    camera.position.y = 1.72;
    visit.update(dt, now / 1000);
  });

  window.addEventListener("keydown", (event) => {
    if (event.code !== "KeyE") return;
    if (visit.inside) {
      if (!visit.tryTalk(camera.position.x, camera.position.z)) visit.exit();
    } else if (nearEmporiumDemoDoor(camera.position.x, camera.position.z)) {
      visit.enter();
    }
  });
  document.getElementById("gfx-enter")?.addEventListener("click", () => {
    if (visit.inside) visit.exit();
    else visit.enter();
  });

  engine.runRenderLoop(() => scene.render());
  window.addEventListener("resize", () => engine.resize());
  loading.classList.add("hidden");

  const loadMs = Math.round(performance.now() - t0);
  window.__gfxDemo = {
    scene, engine, camera, profile, SHOTS,
    applyShot,
    hideHud() { document.body.classList.add("photo"); photo = true; },
    stats() {
      return {
        quality: profile.level,
        fps,
        loadMs,
        meshes: scene.meshes.length,
        materials: scene.materials.length,
        converted,
        grounds,
        hiddenCrowns,
        trees,
        props,
        casters,
        emporium,
        facades,
        streetBits,
        inside: visit.inside,
        babylon: BABYLON_VERSION,
        loadBytes: performance.getEntriesByType("resource").reduce((sum, entry) => sum + (entry.transferSize || entry.encodedBodySize || 0), 0),
      };
    },
    enterEmporium() { visit.enter(); },
    exitEmporium() { visit.exit(); },
  };
}

main().catch((error) => {
  console.error(error);
  setProgress(error.message || "The graphics demo could not start.");
});
