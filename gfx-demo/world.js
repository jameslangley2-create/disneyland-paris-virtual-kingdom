import {buildTownSquare} from "../models/town-square/town-square.js";
import {buildTownSquareStreetscape, prepareTownSquareStreetscapeShared} from "../models/town-square/streetscape.js";
import {buildMainStreetFacades} from "../models/main-street/facades.js";
import {buildMainStreetGround} from "../models/main-street/street-ground.js";
import {buildMainStreetArcades} from "../models/main-street/arcades.js";
import {buildParisCastle} from "../models/castle/castle.js";
import {buildCastlePlaza} from "../models/castle/plaza.js";
import {buildParkBoundaryFences} from "../models/main-street/park-boundary.js";
import {buildLandscapeGround, buildLandscapeBelts} from "../models/park-landscape/landscape.js";
import {buildCaseysTerrace} from "../models/caseys/terrace.js";
import {buildCastleGroundFloor} from "../models/castle/ground-floor.js";
import {buildFantasylandPortalPreview} from "../models/fantasyland/portal-preview.js";
import {buildHiddenMickeyMarkers} from "../models/hidden-mickey/markers.js";
import {buildBoutiqueEntrance} from "../models/castle-boutique/entrance.js";
import {buildMeetQueues} from "../models/meet-greets/queues.js";
import {buildMeetGreets} from "../models/meet-greets/meet-greets.js";
import {buildAdmission} from "../models/admission/admission.js";
import {buildStationPlaza} from "../models/admission/station-plaza.js";
import {buildRailwayDetail} from "../models/admission/railway-detail.js";
import {buildParkGuides} from "../models/park-guides/guides.js";
import {createExplorer} from "../avatar.js";
import {promenadeBenches, promenadeLampLayout} from "../park-collision.js";
import {prepareBespokeAsset} from "../models/bespoke/assets.js";

export async function buildShowpieceWorld(scene, shadows, onProgress = () => {}) {
  const B = BABYLON;
  const paving = new B.StandardMaterial("gfx-paving", scene);
  paving.diffuseColor = B.Color3.FromHexString("#c9c0ad");
  const built = [];
  const step = async (label, fn) => {
    onProgress(label);
    const result = await fn();
    built.push(label);
    return result;
  };

  await step("landscape", () => {
    buildLandscapeGround(scene);
    buildLandscapeBelts(scene, "horizon", {compact: false, enhancedCanopies: true});
    buildLandscapeBelts(scene, "front", {compact: false, village: false, enhancedCanopies: true});
  });
  let admission = null;
  try {
    admission = await step("park admission and station", () => buildAdmission(scene, shadows));
    admission?.setOpen?.(true);
  } catch (error) {
    console.warn("Admission and station skipped", error);
  }
  if (admission) {
    try {
      await step("station plaza", () => buildStationPlaza(scene, shadows));
    } catch (error) {
      console.warn("Station plaza skipped", error);
    }
  }
  await step("town square", () => buildTownSquare(scene, shadows));
  await step("town streetscape", () => {
    prepareTownSquareStreetscapeShared(scene);
    return buildTownSquareStreetscape(scene, shadows);
  });
  await step("Main Street facades", () => buildMainStreetFacades(scene, shadows, {
    enhancedArchitecture: true,
    richMaterials: true,
    architecturalLighting: true,
  }));
  await step("Main Street ground", () => buildMainStreetGround(scene, paving, shadows, () => false, {detailedCrowns: true}));
  await step("arcades", () => buildMainStreetArcades(scene, shadows));
  for (const mesh of scene.meshes.filter((item) => item.name === "main-street-kerb" && item.position.z < 20)) {
    mesh.dispose();
  }
  try {
    await step("Casey's terrace", () => buildCaseysTerrace(scene, shadows));
  } catch (error) {
    console.warn("Casey terrace skipped", error);
  }
  await step("castle", () => buildParisCastle(scene, shadows, {tourReady: true, walkThrough: true, boutiqueReady: true}));
  await step("castle plaza", () => buildCastlePlaza(scene, shadows));
  for (const name of ["ms-central-plaza", "ms-castle-approach"]) scene.getMeshByName(name)?.dispose(false, false);
  try {
    await step("castle ground floor", () => buildCastleGroundFloor(scene, shadows));
  } catch (error) {
    console.warn("Castle ground floor skipped", error);
  }
  // Live Main Street looks through the castle arch onto this Fantasyland vista.
  try {
    await step("castle arch vista", () => buildFantasylandPortalPreview(scene));
  } catch (error) {
    console.warn("Castle arch vista skipped", error);
  }
  try {
    await step("hidden Mickey inlays", () => buildHiddenMickeyMarkers(scene, "front"));
  } catch (error) {
    console.warn("Hidden Mickey inlays skipped", error);
  }
  if (admission) {
    try {
      await step("railway detail", () => buildRailwayDetail(scene, shadows, {
        boarding: true,
        compact: false,
        deferDetails: false,
        makeAvatar: (sc, node, look) => createExplorer(sc, node, look, true, null, {lanyard: false}),
      }));
    } catch (error) {
      console.warn("Railway detail skipped", error);
    }
  }
  try {
    await step("boutique entrance", () => buildBoutiqueEntrance(scene, shadows));
  } catch (error) {
    console.warn("Boutique entrance skipped", error);
  }
  try {
    await step("meet queues", () => buildMeetQueues(scene, shadows));
  } catch (error) {
    console.warn("Meet queues skipped", error);
  }
  let meetActors = [];
  try {
    meetActors = await step("meet and greet characters", () => buildMeetGreets(scene));
  } catch (error) {
    console.warn("Meet and greet characters skipped", error);
  }
  try {
    await step("park guides", () => buildParkGuides(scene, (sc, node, look) => createExplorer(sc, node, look, true), () => {}));
  } catch (error) {
    console.warn("Park guides skipped", error);
  }
  await step("park fences", () => buildParkBoundaryFences(scene, shadows, true));
  await step("live promenade lamps and benches", () => buildLivePromenadeDressing(scene, admission));
  await step("authored park models", () => waitForLiveBespoke(scene));
  return {built, paving, meetActors, admission};
}

function material(scene, name, hex, specular = 0.08) {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.diffuseColor = BABYLON.Color3.FromHexString(hex);
  mat.specularColor = new BABYLON.Color3(specular, specular, specular);
  return mat;
}

// The live park still places these globe lamps, benches, kerbs and paving
// joints from game.js. Keep the same meshes so the demo never drops them.
function buildLivePromenadeDressing(scene, admission) {
  const lampMat = material(scene, "lamp-metal", "#283342");
  const gold = material(scene, "gold", "#d6ad58", 0.24);
  const benchWood = material(scene, "bench-wood", "#76513b");
  const benchMetal = material(scene, "bench-metal", "#263746");
  const kerbMat = material(scene, "street-kerb", "#9c927f");
  const jointMat = material(scene, "paving-joints", "#b6aa96");

  for (const {x, z} of promenadeLampLayout) {
    if (admission && z === 40) continue;
    const pole = BABYLON.MeshBuilder.CreateCylinder("lamp-post", {height: 4, diameter: 0.22}, scene);
    pole.position.set(x, 2, z);
    pole.material = lampMat;
    const bulb = BABYLON.MeshBuilder.CreateSphere("lamp", {diameter: 0.8, segments: 9}, scene);
    bulb.position.set(x, 4.2, z);
    bulb.material = gold;
  }

  for (const bench of promenadeBenches) {
    const root = new BABYLON.TransformNode("park-bench", scene);
    root.position.set(bench.x, 0, bench.z);
    root.rotation.y = bench.yaw;
    const seat = BABYLON.MeshBuilder.CreateBox("bench-seat", {width: 3.2, height: 0.18, depth: 0.72}, scene);
    seat.position.set(0, bench.height - 0.09, 0);
    seat.material = benchWood;
    seat.parent = root;
    const back = BABYLON.MeshBuilder.CreateBox("bench-back", {width: 3.2, height: 0.85, depth: 0.16}, scene);
    back.position.set(0, 1.22, -0.28);
    back.material = benchWood;
    back.parent = root;
    for (const lx of [-1.25, 1.25]) {
      const support = BABYLON.MeshBuilder.CreateBox("bench-support", {width: 0.16, height: 0.72, depth: 0.58}, scene);
      support.position.set(lx, 0.38, 0);
      support.material = benchMetal;
      support.parent = root;
    }
  }

  for (const side of [-1, 1]) {
    for (const [z0, z1] of [[-16, 13.8], [32.5, 92]]) {
      const kerb = BABYLON.MeshBuilder.CreateBox("main-street-kerb", {width: 0.55, height: 0.22, depth: z1 - z0}, scene);
      kerb.position.set(side * 11.25, 0.13, (z0 + z1) / 2);
      kerb.material = kerbMat;
    }
  }
  for (const mesh of scene.meshes.filter((item) => item.name === "main-street-kerb" && item.position.z < 20)) {
    mesh.dispose();
  }

  for (let z = -14; z <= 82; z += 4) {
    const joint = BABYLON.MeshBuilder.CreateBox("paving-joint", {width: 21.7, height: 0.018, depth: 0.035}, scene);
    joint.position.set(0, 0.065, z);
    joint.material = jointMat;
  }
}

async function waitForLiveBespoke(scene) {
  await Promise.all(["lantern", "bench", "bandstand", "station"].map((kind) => prepareBespokeAsset(kind)));
  const started = performance.now();
  while (performance.now() - started < 8000) {
    const lamps = scene.meshes.filter((mesh) => mesh.name === "bespoke-lantern-glass" && mesh.isEnabled());
    if (lamps.length >= 3) return lamps.length;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return scene.meshes.filter((mesh) => /bespoke-lantern/.test(mesh.name)).length;
}
