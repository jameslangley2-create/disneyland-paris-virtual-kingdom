import {mainStreetBuildings} from "../models/main-street/facade-layout.js";
import {applyNamedPBR} from "./materials.js";

const SHOPS = [
  "walts", "lillys", "disney-co", "caseys",
  "floras", "candy", "clothiers", "motors",
  "market-deli", "harringtons", "cable-car", "cookie-kitchen", "gibson-girl", "victorias",
];

const HIDE = /main-street-west-plaza|main-street-east-town|main-street-east-plaza|main-street-caseys-hero|bespoke-caseysFacade|shopfront-|motors-exterior/;

function hideOldFacades(scene) {
  let hidden = 0;
  for (const mesh of scene.meshes) {
    if (HIDE.test(mesh.name || "")) {
      mesh.setEnabled(false);
      hidden++;
    }
  }
  return hidden;
}

function shopSign(scene, building) {
  const labels = {
    walts: ["WALT'S", "AN AMERICAN RESTAURANT"],
    lillys: ["LILLY'S", "HOME COLLECTION"],
    "disney-co": ["DISNEY & CO.", "TOYS · DOLLS · NOVELTIES"],
    caseys: ["CASEY'S CORNER", "BALLPARK CLASSICS"],
    floras: ["FLORA'S", "NEW CENTURY NOTIONS"],
    candy: ["CANDY PALACE", "SWEETS · CONFECTIONERY"],
    clothiers: ["CLOTHIERS", "FINE CLOTHING"],
    motors: ["MAIN ST. MOTORS", "AUTO SERVICE"],
    "market-deli": ["MARKET HOUSE", "DELICATESSEN"],
    harringtons: ["HARRINGTON'S", "FINE CHINA"],
    "cable-car": ["CABLE CAR", "PASTRIES & COFFEE"],
    "cookie-kitchen": ["COOKIE KITCHEN", "FRESH-BAKED COOKIES"],
    "gibson-girl": ["GIBSON GIRL", "ICE CREAM PARLOUR"],
    victorias: ["VICTORIA'S", "HOME-STYLE RESTAURANT"],
  };
  const [title, sub] = labels[building.id] || [building.name.toUpperCase(), building.subtitle];
  const tex = new BABYLON.DynamicTexture("gfx-sign-" + building.id, {width: 1024, height: 256}, scene, true);
  const ctx = tex.getContext();
  ctx.fillStyle = building.accent || "#6a3030";
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = "#f0d9a0";
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 988, 220);
  ctx.fillStyle = "#fff4d8";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 78px Georgia, serif";
  ctx.fillText(title, 512, 104, 940);
  ctx.font = "600 34px Georgia, serif";
  ctx.fillText(sub, 512, 180, 920);
  tex.update();
  const width = Math.min(building.halfD * 1.5, 3.6);
  const plane = BABYLON.MeshBuilder.CreatePlane("gfx-shop-sign-" + building.id, {width, height: 0.48}, scene);
  const x = building.side * 12.92;
  plane.position.set(x, 3.72, building.z);
  plane.rotation.y = building.side > 0 ? -Math.PI / 2 : Math.PI / 2;
  const mat = new BABYLON.PBRMaterial("gfx-shop-sign-mat-" + building.id, scene);
  mat.albedoTexture = tex;
  mat.emissiveTexture = tex;
  mat.emissiveColor = new BABYLON.Color3(0.18, 0.12, 0.06);
  mat.roughness = 0.45;
  plane.material = mat;
  plane.isPickable = false;
  return plane;
}

export async function installMainStreetFacades(scene, shadows, profile) {
  const cache = new Map();
  let meshes = 0;
  const suffix = profile.high ? "" : "-low";
  for (const id of SHOPS) {
    const result = await BABYLON.SceneLoader.ImportMeshAsync("", "./gfx-demo/models/facades/", `${id}${suffix}.glb`, scene);
    if (result.meshes[0]) result.meshes[0].scaling.x = -1;
    for (const mesh of result.meshes) {
      if (!mesh.getTotalVertices || mesh.getTotalVertices() === 0) continue;
      mesh.isPickable = false;
      mesh.receiveShadows = true;
      applyNamedPBR(mesh, profile, cache);
      if (shadows) shadows.addShadowCaster(mesh, true);
      meshes++;
    }
  }
  const hidden = hideOldFacades(scene);
  const buildings = mainStreetBuildings.filter((b) => SHOPS.includes(b.id));
  for (const building of buildings) shopSign(scene, building);
  return {meshes, hidden, shops: SHOPS.length};
}
