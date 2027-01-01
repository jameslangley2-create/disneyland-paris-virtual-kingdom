const TEX = "./gfx-demo/assets/textures";

function loadTex(scene, name, file, anisotropy) {
  const t = new BABYLON.Texture(`${TEX}/${name}/${file}.webp`, scene, false, true, BABYLON.Texture.TRILINEAR_SAMPLINGMODE);
  t.anisotropicFilteringLevel = anisotropy;
  t.wrapU = t.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
  return t;
}

function pbrFromStandard(scene, mat, profile) {
  const pbr = new BABYLON.PBRMaterial(mat.name + "-pbr", scene);
  pbr.albedoColor = mat.diffuseColor?.clone?.() || new BABYLON.Color3(1, 1, 1);
  pbr.albedoTexture = mat.diffuseTexture || null;
  pbr.bumpTexture = mat.bumpTexture || null;
  if (pbr.bumpTexture) pbr.bumpTexture.level = mat.bumpTexture.level ?? 0.6;
  pbr.opacityTexture = mat.opacityTexture || null;
  pbr.alpha = mat.alpha ?? 1;
  pbr.backFaceCulling = mat.backFaceCulling;
  if (mat.emissiveTexture) {
    pbr.emissiveTexture = mat.emissiveTexture;
    pbr.emissiveColor = mat.emissiveColor?.clone?.() || new BABYLON.Color3(1, 1, 1);
  } else if (mat.emissiveColor && (mat.emissiveColor.r + mat.emissiveColor.g + mat.emissiveColor.b) > 0.05) {
    pbr.emissiveColor = mat.emissiveColor.clone();
    pbr.emissiveIntensity = 0.85;
  }
  if (mat.diffuseTexture?.hasAlpha || mat.useAlphaFromDiffuseTexture) {
    pbr.useAlphaFromAlbedoTexture = true;
    pbr.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_ALPHATEST;
    pbr.alphaCutOff = mat.alphaCutOff ?? 0.35;
  }
  const n = (mat.name || "").toLowerCase();
  if (/glass|window|glazing|display|water/.test(n)) {
    pbr.metallic = 0.02;
    pbr.roughness = /water/.test(n) ? 0.06 : 0.08;
    pbr.environmentIntensity = 1.35;
    if ((mat.alpha ?? 1) < 0.98 || /glass|water/.test(n)) {
      pbr.alpha = /water/.test(n) ? 0.72 : Math.min(mat.alpha ?? 0.42, 0.55);
      pbr.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND;
    }
  } else if (/gold|brass|metal|iron|rail|bronze/.test(n)) {
    pbr.metallic = 0.88;
    pbr.roughness = /gold|brass/.test(n) ? 0.28 : 0.38;
    pbr.environmentIntensity = 1.15;
  } else if (/roof|slate/.test(n)) {
    pbr.metallic = 0.04;
    pbr.roughness = 0.7;
  } else if (/leaf|foliage|hedge|grass|crown/.test(n)) {
    pbr.metallic = 0;
    pbr.roughness = 0.78;
    pbr.environmentIntensity = 0.7;
  } else {
    pbr.metallic = 0.03;
    pbr.roughness = 0.64;
  }
  pbr.environmentIntensity = pbr.environmentIntensity || (profile.high ? 0.95 : 0.8);
  pbr.maxSimultaneousLights = profile.high ? 6 : 3;
  return pbr;
}

export function convertMaterialsToPBR(scene, profile) {
  const map = new Map();
  for (const mat of [...scene.materials]) {
    if (mat instanceof BABYLON.StandardMaterial) map.set(mat, pbrFromStandard(scene, mat, profile));
  }
  for (const mesh of scene.meshes) {
    const mat = mesh.material;
    if (!mat) continue;
    if (map.has(mat)) mesh.material = map.get(mat);
    else if (mat instanceof BABYLON.MultiMaterial) {
      mat.subMaterials = mat.subMaterials.map((sub) => map.get(sub) || sub);
    }
  }
  return map.size;
}

function groundMaterial(scene, profile, name, set, tint, scale) {
  const m = new BABYLON.PBRMaterial(name, scene);
  m.albedoTexture = loadTex(scene, set, "diff", profile.anisotropy);
  m.bumpTexture = loadTex(scene, set, "nor_gl", profile.anisotropy);
  m.metallicTexture = loadTex(scene, set, "rough", profile.anisotropy);
  m.useRoughnessFromMetallicTextureGreen = false;
  m.useRoughnessFromMetallicTextureAlpha = false;
  m.useMetallnessFromMetallicTextureBlue = false;
  m.roughness = 1;
  m.metallic = 0.02;
  m.albedoColor = tint;
  m.environmentIntensity = 0.85;
  const applyScale = (tex) => {
    if (!tex) return;
    tex.uScale = scale;
    tex.vScale = scale;
  };
  applyScale(m.albedoTexture);
  applyScale(m.bumpTexture);
  applyScale(m.metallicTexture);
  return m;
}

export function upgradeGround(scene, profile) {
  const brick = {
    albedo: loadTex(scene, "brick_wall_02", "diff", profile.anisotropy),
    bump: loadTex(scene, "brick_wall_02", "nor_gl", profile.anisotropy),
    rough: loadTex(scene, "brick_wall_02", "rough", profile.anisotropy),
  };
  const walkMaps = {
    albedo: loadTex(scene, "cobblestone_floor_08", "diff", profile.anisotropy),
    bump: loadTex(scene, "cobblestone_floor_08", "nor_gl", profile.anisotropy),
    rough: loadTex(scene, "cobblestone_floor_08", "rough", profile.anisotropy),
  };
  const plazaMaps = {
    albedo: loadTex(scene, "sandstone_blocks_05", "diff", profile.anisotropy),
    bump: loadTex(scene, "sandstone_blocks_05", "nor_gl", profile.anisotropy),
    rough: loadTex(scene, "sandstone_blocks_05", "rough", profile.anisotropy),
  };
  for (const maps of [brick, walkMaps, plazaMaps]) {
    for (const tex of Object.values(maps)) {
      tex.uScale = 4.5;
      tex.vScale = 4.5;
    }
  }
  const enrich = (mesh, maps, tint, roughness) => {
    const mat = mesh.material;
    if (!(mat instanceof BABYLON.PBRMaterial)) return false;
    mat.bumpTexture = maps.bump;
    mat.metallicTexture = maps.rough;
    mat.useRoughnessFromMetallicTextureGreen = false;
    mat.metallic = 0.02;
    mat.roughness = roughness;
    if (tint) mat.albedoColor = tint;
    mesh.receiveShadows = true;
    return true;
  };
  let count = 0;
  for (const mesh of scene.meshes) {
    const n = (mesh.name || "").toLowerCase();
    if (/ms-rose-brick-road|track-bed/.test(n)) {
      if (enrich(mesh, brick, new BABYLON.Color3(1.05, 0.86, 0.78), 0.78)) count++;
    } else if (/sidewalk|kerb/.test(n)) {
      if (enrich(mesh, walkMaps, new BABYLON.Color3(1, 0.97, 0.92), 0.7)) count++;
    } else if (/plaza-pavers|town-streetscape-paving/.test(n)) {
      if (enrich(mesh, plazaMaps, new BABYLON.Color3(1.02, 0.97, 0.9), 0.66)) count++;
    }
  }
  return count;
}

export async function applyEnvironment(scene, sun, profile) {
  const hdr = await new Promise((resolve, reject) => {
    const texture = new BABYLON.HDRCubeTexture(
      profile.hdri,
      scene,
      profile.hdriSize,
      false,
      true,
      false,
      true,
      () => resolve(texture),
      (message) => reject(new Error(message || "HDRI failed to load")),
    );
  });
  scene.environmentTexture = hdr;
  scene.environmentIntensity = profile.high ? 1.0 : 0.88;

  const sky = BABYLON.MeshBuilder.CreateBox("gfx-hdri-sky", {size: 1000}, scene);
  const skyMat = new BABYLON.StandardMaterial("gfx-hdri-sky-mat", scene);
  skyMat.backFaceCulling = false;
  skyMat.disableLighting = true;
  skyMat.fogEnabled = false;
  skyMat.reflectionTexture = hdr;
  skyMat.reflectionTexture.coordinatesMode = BABYLON.Texture.SKYBOX_MODE;
  sky.material = skyMat;
  sky.infiniteDistance = true;
  sky.isPickable = false;
  sky.applyFog = false;

  scene.clearColor = new BABYLON.Color4(0.45, 0.66, 0.88, 1);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = profile.high ? 0.0022 : 0.0034;
  scene.fogColor = new BABYLON.Color3(0.62, 0.76, 0.9);
  sun.diffuse = new BABYLON.Color3(1, 0.9, 0.74);
  sun.intensity = profile.high ? 2.45 : 2.05;
  return hdr;
}

export function applyPost(scene, camera, profile) {
  const pipeline = new BABYLON.DefaultRenderingPipeline("gfx-pipeline", true, scene, [camera]);
  pipeline.fxaaEnabled = profile.fxaa;
  pipeline.samples = profile.samples;
  pipeline.bloomEnabled = profile.bloom;
  pipeline.bloomThreshold = 0.82;
  pipeline.bloomWeight = profile.high ? 0.18 : 0.1;
  pipeline.bloomKernel = 64;
  pipeline.bloomScale = 0.5;
  pipeline.imageProcessingEnabled = true;
  pipeline.imageProcessing.toneMappingEnabled = true;
  pipeline.imageProcessing.toneMappingType = BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;
  pipeline.imageProcessing.exposure = profile.high ? 1.18 : 1.1;
  pipeline.imageProcessing.contrast = 1.16;
  pipeline.imageProcessing.vignetteEnabled = profile.high;
  pipeline.imageProcessing.vignetteWeight = 1.4;
  pipeline.imageProcessing.vignetteColour = new BABYLON.Color4(0.12, 0.1, 0.08, 0);
  pipeline.sharpenEnabled = profile.high;
  if (pipeline.sharpen) pipeline.sharpen.edgeAmount = 0.22;
  pipeline.chromaticAberrationEnabled = false;
  pipeline.grainEnabled = false;

  let ssao = null;
  if (profile.ssao && BABYLON.SSAO2RenderingPipeline) {
    ssao = new BABYLON.SSAO2RenderingPipeline("gfx-ssao", scene, {ssaoRatio: 0.5, blurRatio: 0.5}, [camera]);
    ssao.radius = 1.4;
    ssao.totalStrength = 0.95;
    ssao.expensiveBlur = false;
    ssao.samples = 8;
    ssao.maxZ = 140;
  }
  return {pipeline, ssao};
}

export function dressShadows(scene, shadows, profile) {
  let casters = 0;
  for (const mesh of scene.meshes) {
    if (!mesh.getTotalVertices || mesh.getTotalVertices() === 0) continue;
    const n = (mesh.name || "").toLowerCase();
    if (/sky|ground|road|sidewalk|plaza|paving|water|fog/.test(n)) {
      mesh.receiveShadows = true;
      continue;
    }
    mesh.receiveShadows = true;
    if (/facade|castle|roof|lamp|tree|turret|bandstand|planter|gfx-|main-street|paris-|town-|ms-lamp|batch/.test(n)) {
      shadows.addShadowCaster(mesh, true);
      casters++;
    }
  }
  return casters;
}
