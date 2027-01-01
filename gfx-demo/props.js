async function loadTemplate(scene, file) {
  const result = await BABYLON.SceneLoader.ImportMeshAsync("", "./gfx-demo/models/", file, scene);
  const root = result.meshes[0];
  root.setEnabled(false);
  for (const mesh of result.meshes) {
    mesh.isPickable = false;
    if (mesh.material && mesh.material instanceof BABYLON.PBRMaterial) {
      mesh.material.environmentIntensity = 1;
    }
  }
  return result;
}

function placeClone(template, name, x, z, yaw = 0, scale = 1) {
  const clone = template.meshes[0].clone(name, null);
  clone.setEnabled(true);
  clone.position.set(x, 0, z);
  clone.rotationQuaternion = null;
  clone.rotation.y = yaw;
  clone.scaling.setAll(scale);
  const meshes = clone.getChildMeshes ? clone.getChildMeshes() : [];
  for (const mesh of meshes) {
    mesh.setEnabled(true);
    mesh.isPickable = false;
  }
  return {clone, meshes: [clone, ...meshes]};
}

export async function placeStreetProps(scene, shadows, profile) {
  const files = {
    lamp: await loadTemplate(scene, "lamp-post.glb"),
    planter: await loadTemplate(scene, "planter.glb"),
    bench: await loadTemplate(scene, "bench.glb"),
    bin: await loadTemplate(scene, "bin.glb"),
    fence: await loadTemplate(scene, "fence.glb"),
    tram: await loadTemplate(scene, profile.high ? "horse-tram.glb" : "horse-tram-low.glb"),
    basket: await loadTemplate(scene, "hanging-basket.glb"),
  };
  const placed = [];
  const add = (kind, x, z, yaw = 0, scale = 1) => {
    const item = placeClone(files[kind], `gfx-${kind}-${placed.length}`, x, z, yaw, scale);
    placed.push(item);
    if (shadows) for (const mesh of item.meshes) if (mesh.getTotalVertices?.() > 0) shadows.addShadowCaster(mesh);
  };

  const lampZ = profile.high ? [10, 2, -6, -14, -22, -30, -38, -46] : [10, -6, -22, -38];
  for (const side of [-1, 1]) {
    for (const z of lampZ) add("lamp", side * 9.55, z, 0, 1);
    if (profile.high) for (const z of [4, -12, -28, -44]) add("basket", side * 12.55, z, 0, 1);
    for (const z of profile.high ? [6, -10, -26, -42] : [6, -26]) add("planter", side * 8.55, z, 0, 1);
    for (const z of profile.high ? [-1, -18, -34] : [-18]) add("bin", side * 8.7, z, 0, 1);
    for (const z of profile.high ? [-8, -24, -40] : [-24]) add("bench", side * 12.15, z, side > 0 ? -Math.PI / 2 : Math.PI / 2, 1);
    add("bench", side * 12.4, -52.5, side > 0 ? Math.PI : 0, 1);
  }
  if (profile.extraProps) {
    for (const side of [-1, 1]) {
      for (const z of [-50, -54, -58]) add("fence", side * 14.8, z, Math.PI / 2, 1);
    }
  }
  add("tram", 2.90, -16.4, Math.PI, 1);
  return placed.length;
}
