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
  try {
    await step("Casey's terrace", () => buildCaseysTerrace(scene, shadows));
  } catch (error) {
    console.warn("Casey terrace skipped", error);
  }
  await step("castle", () => buildParisCastle(scene, shadows, {tourReady: true, walkThrough: false, boutiqueReady: false}));
  await step("castle plaza", () => buildCastlePlaza(scene, shadows));
  await step("park fences", () => buildParkBoundaryFences(scene, shadows, true));
  return {built, paving};
}
