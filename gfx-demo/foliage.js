function leafAtlas(scene) {
  const size = 512;
  const tex = new BABYLON.DynamicTexture("gfx-leaf-atlas", {width: size, height: size}, scene, true);
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, size, size);
  const greens = ["#2f6a32", "#3f7d38", "#548c3d", "#6b9a45", "#24582c", "#87a84e"];
  for (let cluster = 0; cluster < 7; cluster++) {
    const cx = 70 + (cluster % 3) * 160;
    const cy = 90 + Math.floor(cluster / 3) * 170;
    for (let i = 0; i < 38; i++) {
      const a = i * 0.9;
      const r = 8 + (i % 9) * 5;
      ctx.fillStyle = greens[(cluster + i) % greens.length];
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, 11, 6, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  tex.hasAlpha = true;
  tex.update();
  return tex;
}

function makeCardTree(scene, material, x, z, scale, seed) {
  const root = new BABYLON.TransformNode("gfx-tree-" + seed, scene);
  root.position.set(x, 0, z);
  const trunk = BABYLON.MeshBuilder.CreateCylinder("gfx-trunk", {
    height: 3.1 * scale,
    diameterBottom: 0.28 * scale,
    diameterTop: 0.16 * scale,
    tessellation: 8,
  }, scene);
  trunk.position.y = 1.55 * scale;
  const bark = new BABYLON.PBRMaterial("gfx-bark-" + seed, scene);
  bark.albedoColor = new BABYLON.Color3(0.28, 0.2, 0.14);
  bark.roughness = 0.86;
  bark.metallic = 0;
  trunk.material = bark;
  trunk.parent = root;
  trunk.isPickable = false;

  const cards = [];
  const count = 22;
  for (let i = 0; i < count; i++) {
    const card = BABYLON.MeshBuilder.CreatePlane("gfx-leaf-card", {width: 2.35 * scale, height: 2.05 * scale}, scene);
    const a = (i / count) * Math.PI * 2 + seed;
    const r = 0.42 * scale + (i % 3) * 0.16;
    card.position.set(Math.cos(a) * r, (3.15 + (i % 4) * 0.22) * scale, Math.sin(a) * r);
    card.rotation.y = a;
    card.rotation.x = -0.18;
    card.material = material;
    card.parent = root;
    card.isPickable = false;
    cards.push(card);
  }
  return {root, trunk, cards};
}

export function plantDemoTrees(scene, shadows, profile) {
  const atlas = leafAtlas(scene);
  const leaves = new BABYLON.PBRMaterial("gfx-leaf-pbr", scene);
  atlas.hasAlpha = true;
  leaves.albedoTexture = atlas;
  leaves.useAlphaFromAlbedoTexture = true;
  leaves.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_ALPHATEST;
  leaves.alphaCutOff = 0.42;
  leaves.backFaceCulling = false;
  leaves.metallic = 0;
  leaves.roughness = 0.8;
  leaves.twoSidedLighting = true;
  leaves.environmentIntensity = 0.65;

  const spots = [];
  for (const side of [-1, 1]) {
    for (const z of [8.5, -2, -11, -27, -36, -46]) spots.push([side * 10.15, z, 1]);
    for (const z of [-54, -61]) spots.push([side * 16.5, z, 1.15]);
    spots.push([side * 22, 24, 1.05], [side * 26, -58, 1.2]);
  }
  const used = spots.filter((_, i) => profile.high || i % 2 === 0);
  const trees = used.map((s, i) => makeCardTree(scene, leaves, s[0], s[1], s[2] * (0.92 + (i % 5) * 0.04), i + 1));
  if (shadows) {
    for (const tree of trees) {
      shadows.addShadowCaster(tree.trunk);
      for (const card of tree.cards) shadows.addShadowCaster(card);
    }
  }
  return trees.length;
}

export function softenExistingCrowns(scene) {
  let hidden = 0;
  for (const mesh of scene.meshes) {
    const n = (mesh.name || "").toLowerCase();
    if (/crown|canopy|tree-crown|street-trees|ms-street-wood/.test(n) && !n.startsWith("gfx-")) {
      mesh.setEnabled(false);
      hidden++;
    }
  }
  return hidden;
}
