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

export async function placeStreetProps(scene, shadows, profile, options = {}) {
  const files = {
    tram: await loadTemplate(scene, profile.high ? "horse-tram.glb" : "horse-tram-low.glb"),
  };
  const placed = [];
  const add = (kind, x, z, yaw = 0, scale = 1) => {
    const item = placeClone(files[kind], `gfx-${kind}-${placed.length}`, x, z, yaw, scale);
    placed.push(item);
    if (shadows) for (const mesh of item.meshes) if (mesh.getTotalVertices?.() > 0) shadows.addShadowCaster(mesh);
  };

  // Live Main Street already has lamps, benches, planters, bins and trees.
  // Only add the horse tram, which the live street does not include.
  // Yaw 0 keeps the horse toward Town Square so the street cameras see the horse and car.
  if (options.additiveOnly !== false) add("tram", 2.90, -16.4, 0, 1);
  return placed.length;
}
