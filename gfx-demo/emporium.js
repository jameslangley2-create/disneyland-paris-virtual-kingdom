import {applyNamedPBR} from "./materials.js";

const HIDE = /main-street-west-town|shopfront-.*emporium|shopfront-open-emporium/;

function hideOldEmporium(scene) {
  let hidden = 0;
  for (const mesh of scene.meshes) {
    if (HIDE.test(mesh.name || "")) {
      mesh.setEnabled(false);
      hidden++;
    }
  }
  return hidden;
}

function signTexture(scene, title, subtitle) {
  const tex = new BABYLON.DynamicTexture("gfx-emp-sign-" + title, {width: 1024, height: 256}, scene, true);
  const ctx = tex.getContext();
  ctx.fillStyle = "#8d1d28";
  ctx.fillRect(0, 0, 1024, 256);
  ctx.strokeStyle = "#e0c27a";
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, 992, 224);
  ctx.fillStyle = "#f0d48a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 92px Georgia, serif";
  ctx.fillText(title, 512, 108);
  ctx.font = "600 36px Georgia, serif";
  ctx.fillText(subtitle, 512, 186);
  tex.update();
  return tex;
}

function placeSign(scene, name, pos, size, yaw, title, subtitle) {
  const plane = BABYLON.MeshBuilder.CreatePlane(name, {width: size[0], height: size[1]}, scene);
  plane.position.set(...pos);
  plane.rotation.y = yaw;
  const mat = new BABYLON.PBRMaterial(name + "-mat", scene);
  mat.albedoTexture = signTexture(scene, title, subtitle);
  mat.emissiveTexture = mat.albedoTexture;
  mat.emissiveColor = new BABYLON.Color3(0.35, 0.22, 0.08);
  mat.metallic = 0.15;
  mat.roughness = 0.42;
  plane.material = mat;
  plane.isPickable = false;
  return plane;
}

export async function installEmporiumShowpiece(scene, shadows, profile) {
  const file = profile.high ? "emporium.glb" : "emporium-low.glb";
  const result = await BABYLON.SceneLoader.ImportMeshAsync("", "./gfx-demo/models/", file, scene);
  // Authored world-space GLBs arrive mirrored on X in Babylon; flip them back
  // onto the west Town Square Emporium footprint.
  const root = result.meshes[0];
  root.scaling.x = -1;
  const cache = new Map();
  const meshes = result.meshes.filter((mesh) => mesh.getTotalVertices?.() > 0);
  for (const mesh of meshes) {
    mesh.isPickable = false;
    mesh.receiveShadows = true;
    applyNamedPBR(mesh, profile, cache);
    if (shadows) shadows.addShadowCaster(mesh, true);
  }
  const hidden = hideOldEmporium(scene);
  const signs = [
    placeSign(scene, "gfx-emp-sign-street", [12.18, 4.18, 7.6], [5.4, 0.62], -Math.PI / 2, "EMPORIUM", "DRY GOODS  ·  FANCY GOODS"),
    placeSign(scene, "gfx-emp-sign-square", [17.4, 4.18, 12.72], [5.2, 0.62], 0, "EMPORIUM", "MAIN STREET"),
    placeSign(scene, "gfx-emp-sign-flower", [18.0, 4.15, -14.08], [4.6, 0.52], Math.PI, "EMPORIUM", "BANGLES & BEADS"),
  ];
  return {meshes: meshes.length, hidden, signs: signs.length, file};
}

export const EMPORIUM_ENTRY = {x: 12.15, z: 8.55};
export const nearEmporiumDemoDoor = (x, z) => Math.abs(x - EMPORIUM_ENTRY.x) < 1.7 && Math.abs(z - EMPORIUM_ENTRY.z) < 2.2;
