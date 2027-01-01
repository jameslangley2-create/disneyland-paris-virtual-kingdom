const TEX = "./gfx-demo/assets/textures";

export function textureFile(profile, file) {
  return profile.high ? `${file}.webp` : `${file}-512.webp`;
}

export function loadTex(scene, set, file, profile) {
  const t = new BABYLON.Texture(`${TEX}/${set}/${textureFile(profile, file)}`, scene, false, true, BABYLON.Texture.TRILINEAR_SAMPLINGMODE);
  t.anisotropicFilteringLevel = profile.anisotropy;
  t.wrapU = t.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
  return t;
}

export function pbrSet(scene, profile, name, set, tint, scale, extras = {}) {
  const m = new BABYLON.PBRMaterial(name, scene);
  m.albedoTexture = loadTex(scene, set, "diff", profile);
  m.bumpTexture = loadTex(scene, set, "nor_gl", profile);
  m.metallicTexture = loadTex(scene, set, "rough", profile);
  m.useRoughnessFromMetallicTextureGreen = false;
  m.useRoughnessFromMetallicTextureAlpha = false;
  m.useMetallnessFromMetallicTextureBlue = false;
  m.albedoColor = tint || new BABYLON.Color3(1, 1, 1);
  m.metallic = extras.metallic ?? 0.02;
  m.roughness = extras.roughness ?? 1;
  m.environmentIntensity = extras.environmentIntensity ?? 0.95;
  for (const tex of [m.albedoTexture, m.bumpTexture, m.metallicTexture]) {
    tex.uScale = scale;
    tex.vScale = scale;
  }
  return m;
}

export function applyNamedPBR(mesh, profile, cache) {
  const n = (mesh.material?.name || mesh.name || "").toLowerCase();
  const src = mesh.material?.albedoColor;
  const tintKey = src ? `${src.r.toFixed(2)}-${src.g.toFixed(2)}-${src.b.toFixed(2)}` : "none";
  const key = `${n.replace(/[^a-z0-9-]/g, "")}-${tintKey}`;
  if (cache.has(key)) {
    mesh.material = cache.get(key);
    return;
  }
  let mat = null;
  if (/emp-butter/.test(n)) {
    mat = pbrSet(mesh.getScene(), profile, key, "painted_plaster_wall", new BABYLON.Color3(1.05, 0.92, 0.68), 1.6, {roughness: 0.72});
  } else if (/emp-cream/.test(n)) {
    mat = pbrSet(mesh.getScene(), profile, key, "painted_plaster_wall", new BABYLON.Color3(1.08, 1.0, 0.84), 1.6, {roughness: 0.7});
  } else if (/facade-paint/.test(n)) {
    const src = mesh.material?.albedoColor;
    const tint = src ? new BABYLON.Color3(Math.min(1.15, src.r * 1.35 + 0.18), Math.min(1.1, src.g * 1.3 + 0.16), Math.min(1.05, src.b * 1.25 + 0.14)) : new BABYLON.Color3(0.95, 0.88, 0.72);
    mat = pbrSet(mesh.getScene(), profile, key, "painted_plaster_wall", tint, 2.0, {roughness: 0.74});
  } else if (/emp-white|emp-ivory|facade-trim/.test(n)) {
    mat = new BABYLON.PBRMaterial(key, mesh.getScene());
    mat.albedoColor = new BABYLON.Color3(0.96, 0.93, 0.84);
    mat.metallic = 0.02;
    mat.roughness = 0.48;
    mat.environmentIntensity = 0.9;
  } else if (/emp-roof|emp-slate/.test(n)) {
    mat = pbrSet(mesh.getScene(), profile, key, "roof_slates_02", new BABYLON.Color3(0.95, 0.62, 0.52), 2.8);
  } else if (/roof|slate/.test(n)) {
    mat = pbrSet(mesh.getScene(), profile, key, "roof_slates_02", new BABYLON.Color3(0.78, 0.62, 0.55), 3.2);
  } else if (/brick/.test(n)) {
    mat = pbrSet(mesh.getScene(), profile, key, "brick_wall_02", new BABYLON.Color3(0.9, 0.72, 0.64), 2.8);
  } else if (/wood/.test(n)) {
    mat = pbrSet(mesh.getScene(), profile, key, "wood_planks", new BABYLON.Color3(0.7, 0.55, 0.4), 2.2);
  } else if (/glass/.test(n)) {
    mat = new BABYLON.PBRMaterial(key, mesh.getScene());
    mat.albedoColor = new BABYLON.Color3(0.55, 0.68, 0.74);
    mat.metallic = 0.05;
    mat.roughness = 0.08;
    mat.alpha = 0.38;
    mat.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND;
    mat.environmentIntensity = 1.3;
  } else if (/glow|lamp/.test(n)) {
    mat = new BABYLON.PBRMaterial(key, mesh.getScene());
    mat.albedoColor = new BABYLON.Color3(1, 0.82, 0.48);
    mat.emissiveColor = new BABYLON.Color3(1, 0.74, 0.36);
    mat.emissiveIntensity = 1.4;
    mat.roughness = 0.35;
  } else if (/gold|brass/.test(n)) {
    mat = new BABYLON.PBRMaterial(key, mesh.getScene());
    mat.albedoColor = new BABYLON.Color3(0.74, 0.56, 0.24);
    mat.metallic = 0.88;
    mat.roughness = 0.28;
  } else if (/iron|metal/.test(n)) {
    mat = new BABYLON.PBRMaterial(key, mesh.getScene());
    mat.albedoColor = new BABYLON.Color3(0.12, 0.14, 0.14);
    mat.metallic = 0.8;
    mat.roughness = 0.36;
  }
  if (mat) {
    cache.set(key, mat);
    mesh.material = mat;
  }
}
