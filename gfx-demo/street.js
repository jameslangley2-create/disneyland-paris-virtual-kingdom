import {pbrSet} from "./materials.js";

export function dressMainStreet(scene, profile) {
  const stone = pbrSet(scene, profile, "gfx-kerb-stone", "sandstone_blocks_05", new BABYLON.Color3(0.86, 0.8, 0.7), 3.4);
  const iron = new BABYLON.PBRMaterial("gfx-gutter-iron", scene);
  iron.albedoColor = new BABYLON.Color3(0.16, 0.16, 0.15);
  iron.metallic = 0.72;
  iron.roughness = 0.42;
  const rail = new BABYLON.PBRMaterial("gfx-rail-steel", scene);
  rail.albedoColor = new BABYLON.Color3(0.42, 0.40, 0.38);
  rail.metallic = 0.9;
  rail.roughness = 0.28;
  rail.environmentIntensity = 1.2;

  const made = [];
  for (const side of [-1, 1]) {
    const kerb = BABYLON.MeshBuilder.CreateBox("gfx-kerb-" + side, {width: 0.34, height: 0.18, depth: 61}, scene);
    kerb.position.set(side * 9.08, 0.16, -18.5);
    kerb.material = stone;
    kerb.receiveShadows = true;
    kerb.isPickable = false;
    made.push(kerb);

    const gutter = BABYLON.MeshBuilder.CreateBox("gfx-gutter-" + side, {width: 0.28, height: 0.04, depth: 61}, scene);
    gutter.position.set(side * 8.78, 0.125, -18.5);
    gutter.material = iron;
    gutter.receiveShadows = true;
    gutter.isPickable = false;
    made.push(gutter);
  }

  for (const x of [-3.37, -2.43, 2.43, 3.37]) {
    const head = BABYLON.MeshBuilder.CreateBox("gfx-rail-head-" + x, {width: 0.055, height: 0.035, depth: 56}, scene);
    head.position.set(x, 0.165, -21);
    head.material = rail;
    head.isPickable = false;
    made.push(head);
    if (profile.high) {
      const groove = BABYLON.MeshBuilder.CreateBox("gfx-rail-groove-" + x, {width: 0.12, height: 0.012, depth: 56}, scene);
      groove.position.set(x, 0.128, -21);
      groove.material = iron;
      groove.isPickable = false;
      made.push(groove);
    }
  }
  return made.length;
}
