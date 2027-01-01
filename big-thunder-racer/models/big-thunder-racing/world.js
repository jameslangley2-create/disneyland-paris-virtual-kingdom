// Original Big Thunder scenery. Textures and meshes are generated here.
// Nothing is copied from the 2000 game.

function mat(scene, name, hex, emit) {
  const B = BABYLON;
  const m = new B.StandardMaterial(name, scene);
  m.diffuseColor = B.Color3.FromHexString(hex);
  m.specularColor = new B.Color3(0.05, 0.04, 0.03);
  if (emit) m.emissiveColor = B.Color3.FromHexString(emit);
  return m;
}

function texMat(scene, name, texture, hex) {
  const m = mat(scene, name, hex || "#ffffff");
  m.diffuseTexture = texture;
  m.specularColor = new BABYLON.Color3(0.03, 0.03, 0.03);
  return m;
}

function paint(scene, name, size, draw) {
  const tex = new BABYLON.DynamicTexture(name, {width: size, height: size}, scene, false);
  const ctx = tex.getContext();
  draw(ctx, size);
  tex.update();
  tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
  tex.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
  return tex;
}

function box(scene, name, w, h, d, material, x, y, z, ry = 0) {
  const mesh = BABYLON.MeshBuilder.CreateBox(name, {width: w, height: h, depth: d}, scene);
  mesh.material = material;
  mesh.position.set(x, y, z);
  mesh.rotation.y = ry;
  mesh.isPickable = false;
  return mesh;
}

function along(track, tag) {
  return track.samples.find(s => s.tag === tag) || track.samples[0];
}

function carveCanyon(ground, track) {
  const positions = ground.getVerticesData(BABYLON.VertexBuffer.PositionKind);
  const indices = ground.getIndices();
  const samples = track.samples.filter(s => s.tag === "bridge" || s.tag === "falls" || s.tag === "canyon");
  for (let i = 0; i < positions.length; i += 3) {
    const worldX = positions[i] + ground.position.x;
    const worldZ = positions[i + 2] + ground.position.z;
    let near = Infinity;
    for (const sample of samples) {
      const dist = Math.hypot(worldX - sample.x, worldZ - sample.z);
      if (dist < near) near = dist;
    }
    if (near < 28) {
      const t = Math.min(1, (28 - near) / 10);
      positions[i + 1] = -5.2 * t;
    }
  }
  ground.updateVerticesData(BABYLON.VertexBuffer.PositionKind, positions);
  const normals = [];
  BABYLON.VertexData.ComputeNormals(positions, indices, normals);
  ground.updateVerticesData(BABYLON.VertexBuffer.NormalKind, normals);
  ground.refreshBoundingInfo();
}

function yawOf(p) {
  return Math.atan2(p.tx, p.tz);
}

function atOffset(p, alongTrack, side, dist) {
  return {
    x: p.x + p.tx * alongTrack + p.nx * dist * side,
    z: p.z + p.tz * alongTrack + p.nz * dist * side
  };
}

export function buildWorld(scene, track, compact) {
  const B = BABYLON;
  const size = compact ? 256 : 512;
  scene.clearColor = new B.Color4(0.93, 0.55, 0.28, 1);
  scene.fogMode = B.Scene.FOGMODE_EXP2;
  scene.fogDensity = compact ? 0.0018 : 0.0012;
  scene.fogColor = new B.Color3(0.93, 0.62, 0.38);
  scene.ambientColor = new B.Color3(0.42, 0.26, 0.16);

  const hemi = new B.HemisphericLight("sky", new B.Vector3(0.2, 1, 0.15), scene);
  hemi.intensity = 0.72;
  hemi.diffuse = new B.Color3(1, 0.86, 0.62);
  hemi.groundColor = new B.Color3(0.42, 0.2, 0.1);
  const sun = new B.DirectionalLight("sun", new B.Vector3(-0.35, -0.55, 0.55), scene);
  sun.intensity = 0.92;
  sun.diffuse = new B.Color3(1, 0.72, 0.42);
  sun.shadowMinZ = 1;
  sun.shadowMaxZ = 80;
  const rim = new B.DirectionalLight("rim", new B.Vector3(0.55, -0.15, -0.7), scene);
  rim.intensity = 0.38;
  rim.diffuse = new B.Color3(1, 0.62, 0.32);
  rim.specular = new B.Color3(1, 0.78, 0.45);

  paintSky(scene, track, size);

  const rockTex = paint(scene, "rock", size, (ctx, s) => {
    const bands = ["#8d3424", "#b24a2c", "#c46234", "#9a3c28", "#d4783c", "#7a2e22", "#c05630", "#a84428"];
    const bandH = Math.max(6, Math.floor(s / 18));
    for (let y = 0, i = 0; y < s; y += bandH, i++) {
      ctx.fillStyle = bands[i % bands.length];
      ctx.fillRect(0, y, s, bandH);
      ctx.fillStyle = "rgba(60, 22, 12, 0.28)";
      ctx.fillRect(0, y + bandH - 2, s, 2);
    }
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 2 ? "rgba(70, 24, 14, 0.22)" : "rgba(240, 170, 100, 0.16)";
      ctx.fillRect((i * 47) % s, (i * 91) % s, 10, 3);
    }
  });
  const dirtTex = paint(scene, "dirt", size, (ctx, s) => {
    ctx.fillStyle = "#b56a38";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i % 2 ? "rgba(92, 48, 24, 0.28)" : "rgba(168, 112, 58, 0.22)";
      ctx.beginPath();
      ctx.ellipse((i * 67) % s, (i * 39) % s, 18, 8, i, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = i % 4 === 0 ? "rgba(92, 58, 28, 0.28)" : i % 4 === 1 ? "rgba(214, 164, 96, 0.28)" : "rgba(120, 78, 36, 0.16)";
      ctx.fillRect((i * 29) % s, (i * 53) % s, 5 + (i % 4), 3 + (i % 3));
    }
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = "rgba(78, 96, 42, 0.35)";
      ctx.beginPath();
      ctx.ellipse((i * 73) % s, (i * 41) % s, 8, 4, i, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const sandTex = paint(scene, "sand", size, (ctx, s) => {
    ctx.fillStyle = "#d7a066";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = i % 2 ? "rgba(168, 104, 52, 0.2)" : "rgba(236, 196, 130, 0.22)";
      ctx.fillRect((i * 19) % s, (i * 37) % s, 4, 3);
    }
  });
  const roadTex = paint(scene, "road", size, (ctx, s) => {
    ctx.fillStyle = "#7a4326";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "rgba(42, 22, 12, 0.35)";
    ctx.lineWidth = 7;
    for (const x of [s * 0.28, s * 0.72]) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      for (let y = 0; y < s; y += 18) ctx.lineTo(x + Math.sin(y * 0.08) * 6, y);
      ctx.stroke();
    }
    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = "rgba(60, 28, 14, 0.28)";
      ctx.beginPath();
      ctx.moveTo(0, (i * 17) % s);
      ctx.lineTo(s, ((i * 17) % s) + 10);
      ctx.stroke();
    }
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = "rgba(40, 22, 12, 0.18)";
      ctx.fillRect((i * 31) % s, (i * 47) % s, 7, 3);
    }
  });
  const woodTex = paint(scene, "wood", size, (ctx, s) => {
    ctx.fillStyle = "#6d4326";
    ctx.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 16) {
      ctx.fillStyle = x % 32 ? "#7c4e2c" : "#5a361c";
      ctx.fillRect(x, 0, 14, s);
      ctx.strokeStyle = "rgba(30, 16, 8, 0.35)";
      ctx.strokeRect(x, 0, 14, s);
    }
  });
  const plankTex = paint(scene, "plank", size, (ctx, s) => {
    ctx.fillStyle = "#8d5a32";
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 12) {
      ctx.fillStyle = y % 24 ? "#9a663a" : "#7a4c2a";
      ctx.fillRect(0, y, s, 10);
      ctx.fillStyle = "rgba(40, 22, 10, 0.4)";
      ctx.fillRect(0, y + 10, s, 2);
    }
  });
  const caveTex = paint(scene, "cave", size, (ctx, s) => {
    ctx.fillStyle = "#1a4630";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = i % 2 ? "rgba(8, 28, 18, 0.45)" : "rgba(48, 120, 78, 0.22)";
      ctx.beginPath();
      ctx.arc((i * 37) % s, (i * 61) % s, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const canvasTex = paint(scene, "canvas", size, (ctx, s) => {
    ctx.fillStyle = "#efe0b8";
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 28) {
      ctx.fillStyle = y % 56 ? "#c4452d" : "#2f5f9a";
      ctx.fillRect(0, y, s, 10);
    }
  });

  const dirt = texMat(scene, "dirt", dirtTex, "#c99258");
  dirt.diffuseTexture.uScale = 36;
  dirt.diffuseTexture.vScale = 36;
  const sand = texMat(scene, "sand", sandTex, "#d7a066");
  sand.diffuseTexture.uScale = 10;
  sand.diffuseTexture.vScale = 48;
  const road = texMat(scene, "road", roadTex, "#8d5530");
  road.diffuseTexture.uScale = 6;
  road.diffuseTexture.vScale = 48;
  const rock = texMat(scene, "rock", rockTex, "#ffffff");
  rock.diffuseTexture.uScale = 2;
  rock.diffuseTexture.vScale = 3;
  const rockDark = texMat(scene, "rock-dark", rockTex, "#d8b0a0");
  rockDark.diffuseTexture.uScale = 2;
  rockDark.diffuseTexture.vScale = 3;
  const wood = texMat(scene, "wood", woodTex, "#6b4226");
  const plank = texMat(scene, "plank", plankTex, "#8a5a34");
  const caveMat = texMat(scene, "cave-mat", caveTex, "#2a6a44");
  caveMat.emissiveColor = new B.Color3(0.05, 0.14, 0.08);
  const canvas = texMat(scene, "canvas", canvasTex, "#ffffff");
  const rail = mat(scene, "rail", "#4a4642");
  const water = mat(scene, "water", "#3ad0e0", "#1aa0b0");
  water.alpha = 0.82;
  const cactus = mat(scene, "cactus", "#2f7a3a");
  const gold = mat(scene, "gold", "#e0b040", "#8a6410");
  const crystal = mat(scene, "crystal", "#5dff9a", "#1d9a55");
  const dark = mat(scene, "dark", "#2a211c");
  const reed = mat(scene, "reed", "#3f7a38");
  const scrub = mat(scene, "scrub", "#6d7a38");

  const ground = B.MeshBuilder.CreateGround("ground", {width: 820, height: 820, subdivisions: compact ? 64 : 96, updatable: true}, scene);
  ground.material = dirt;
  ground.position.set(20, -0.08, 160);
  ground.isPickable = false;
  carveCanyon(ground, track);

  ribbon(scene, track, sand, 0.02, 2.4);
  ribbon(scene, track, road, 0.06, 0);
  rails(scene, track, rail);
  checkers(scene, track);
  dressTown(scene, track, wood, plank, dark, compact);
  dressDesert(scene, track, rock, rockDark, wood, cactus, canvas, scrub, crystal, compact);
  dressBridge(scene, track, plank, wood, water, rock);
  dressCanyon(scene, track, rock, rockDark);
  dressRiver(scene, track, water, reed, gold, rock);
  const cave = dressCave(scene, track, caveMat, wood, gold, crystal);
  const rubble = dressShortcut(scene, track, rockDark, wood);
  dressReturn(scene, track, wood, rock);
  scatterGround(scene, track, rock, scrub, compact);

  const dust = makeDust(scene, compact);
  const fallsAnim = dressFalls(scene, track, water, compact);
  const spray = makeSpray(scene, along(track, "falls"), compact);

  return {
    rubble, cave, water, dust, spray, hemi, sun, rim,
    update(dt) { fallsAnim.update(dt); },
    setCave(inside) {
      hemi.intensity = inside ? 0.58 : 0.72;
      sun.intensity = inside ? 0.28 : 0.85;
      scene.fogColor = inside ? new B.Color3(0.08, 0.2, 0.12) : new B.Color3(0.93, 0.62, 0.38);
      scene.fogDensity = inside ? 0.012 : (compact ? 0.0018 : 0.0012);
      scene.clearColor = inside ? new B.Color4(0.05, 0.12, 0.08, 1) : new B.Color4(0.93, 0.55, 0.28, 1);
    }
  };
}

function paintSky(scene, track, size) {
  const B = BABYLON;
  const skyTex = paint(scene, "sky", size, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, "#1c3f86");
    g.addColorStop(0.28, "#3d6eb4");
    g.addColorStop(0.46, "#f0c56a");
    g.addColorStop(0.58, "#ef8a3c");
    g.addColorStop(0.7, "#d45a2c");
    g.addColorStop(1, "#8d3a28");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    const sun = ctx.createRadialGradient(s * 0.62, s * 0.52, 4, s * 0.62, s * 0.52, s * 0.12);
    sun.addColorStop(0, "rgba(255, 244, 190, 1)");
    sun.addColorStop(0.45, "rgba(255, 196, 80, 0.85)");
    sun.addColorStop(1, "rgba(255, 160, 60, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, s, s);
  });
  const sky = B.MeshBuilder.CreateSphere("sky", {diameter: 980, segments: 16, sideOrientation: B.Mesh.BACKSIDE}, scene);
  const skyMat = new B.StandardMaterial("sky-mat", scene);
  skyMat.emissiveTexture = skyTex;
  skyMat.disableLighting = true;
  skyMat.backFaceCulling = false;
  sky.material = skyMat;
  sky.infiniteDistance = true;
  sky.rotation.x = Math.PI;
  sky.isPickable = false;

  const start = track.at(0);
  const disc = B.MeshBuilder.CreateDisc("sun-disc", {radius: 18, tessellation: 20}, scene);
  const sunMat = mat(scene, "sun-disc", "#ffe7a0", "#ffd27a");
  sunMat.disableLighting = true;
  sunMat.emissiveColor = new B.Color3(1, 0.86, 0.45);
  disc.material = sunMat;
  disc.position.set(start.x + start.tx * 220 + start.nx * 40, 48, start.z + start.tz * 220 + start.nz * 40);
  disc.billboardMode = B.Mesh.BILLBOARDMODE_ALL;
  disc.isPickable = false;
}

function ribbon(scene, track, material, yOff, lateral) {
  const B = BABYLON;
  const left = [], right = [];
  for (const p of track.samples) {
    left.push(new B.Vector3(p.x + p.nx * (p.w + lateral), p.y + yOff, p.z + p.nz * (p.w + lateral)));
    right.push(new B.Vector3(p.x - p.nx * (p.w + lateral), p.y + yOff, p.z - p.nz * (p.w + lateral)));
  }
  left.push(left[0].clone());
  right.push(right[0].clone());
  const mesh = B.MeshBuilder.CreateRibbon("road", {pathArray: [left, right], closePath: true}, scene);
  mesh.material = material;
  mesh.isPickable = false;
}

function rails(scene, track, material) {
  const B = BABYLON;
  const railL = [], railR = [];
  for (const p of track.samples) {
    const ox = p.nx * (p.w - 1.5), oz = p.nz * (p.w - 1.5);
    railL.push(new B.Vector3(p.x + ox + p.nx * 0.38, p.y + 0.16, p.z + oz + p.nz * 0.38));
    railR.push(new B.Vector3(p.x + ox - p.nx * 0.38, p.y + 0.16, p.z + oz - p.nz * 0.38));
  }
  for (const path of [railL, railR]) {
    path.push(path[0].clone());
    const tube = B.MeshBuilder.CreateTube("rail", {path, radius: 0.07, tessellation: 5}, scene);
    tube.material = material;
    tube.isPickable = false;
  }
  for (let i = 0; i < track.samples.length; i += 3) {
    const p = track.samples[i];
    box(scene, "tie", 1.35, 0.08, 0.26, material, p.x + p.nx * (p.w - 1.5), p.y + 0.1, p.z + p.nz * (p.w - 1.5), yawOf(p));
  }
}

function checkers(scene, track) {
  // The starting karts sit on the grid, matching the original start frame.
  const light = mat(scene, "check-light", "#f7f3ea");
  const dark = mat(scene, "check-dark", "#141414");
  const cols = 8;
  for (let row = 0; row < 10; row++) {
    const p = track.at(track.length - 28 + row * 2.15);
    for (let col = 0; col < cols; col++) {
      const lat = (col - (cols - 1) / 2) * (p.w * 2 / cols);
      box(scene, "check", p.w * 2 / cols - 0.04, 0.05, 2.05, (col + row) % 2 ? light : dark,
        p.x + p.nx * lat, 0.15, p.z + p.nz * lat, yawOf(p));
    }
  }
}

function signTexture(scene, name, title, bg, fg) {
  const tex = new BABYLON.DynamicTexture(name, {width: 512, height: 128}, scene, false);
  tex.drawText(title, null, 86, "bold 64px Trebuchet MS", fg, bg, true);
  return tex;
}

function falseFront(scene, spec, wood, plank, dark) {
  const p = spec.at;
  const yaw = yawOf(p);
  const face = atOffset(p, spec.along, spec.side, p.w + 6.4);
  const body = atOffset(p, spec.along, spec.side, p.w + 9.2);
  const wall = mat(scene, spec.title + "-wall", spec.wall);
  const trim = mat(scene, spec.title + "-trim", spec.trim);
  box(scene, spec.title + "-body", spec.w, spec.h, 6.2, wall, body.x, spec.h / 2, body.z, yaw);
  box(scene, spec.title + "-front", spec.w + 0.6, spec.h + 1.8, 0.38, trim, face.x, (spec.h + 1.8) / 2, face.z, yaw);
  box(scene, spec.title + "-roof", spec.w + 1.1, 0.28, 7, dark, body.x, spec.h + 0.2, body.z, yaw);
  const signMat = mat(scene, spec.title + "-sign", spec.trim);
  signMat.diffuseTexture = signTexture(scene, spec.title + "-tex", spec.title, spec.trim, spec.ink);
  signMat.emissiveColor = new BABYLON.Color3(0.08, 0.05, 0.03);
  const signPos = atOffset(p, spec.along, spec.side, p.w + 6.15);
  box(scene, spec.title + "-board", spec.w - 0.6, 1.15, 0.12, signMat, signPos.x, spec.h + 0.55, signPos.z, yaw);
  const doorPos = atOffset(p, spec.along, spec.side, p.w + 6.05);
  box(scene, spec.title + "-door", 1.25, 2.35, 0.1, dark, doorPos.x, 1.2, doorPos.z, yaw);
  for (const shift of [-2.1, 2.1]) {
    const win = atOffset(p, spec.along + shift, spec.side, p.w + 6.05);
    const glass = mat(scene, spec.title + "-glass" + shift, "#f3d48a", "#8a6230");
    box(scene, spec.title + "-win", 1.15, 1.15, 0.08, glass, win.x, 3.3, win.z, yaw);
  }
  const porch = atOffset(p, spec.along, spec.side, p.w + 4.7);
  box(scene, spec.title + "-porch", spec.w + 0.4, 0.16, 2.4, plank, porch.x, 0.22, porch.z, yaw);
  const awning = mat(scene, spec.title + "-awning", spec.awning);
  const awn = atOffset(p, spec.along, spec.side, p.w + 5.15);
  const shade = box(scene, spec.title + "-shade", spec.w + 0.2, 0.1, 1.8, awning, awn.x, 3.55, awn.z, yaw);
  shade.rotation.x = spec.side > 0 ? 0.18 : -0.18;
  for (const shift of [-spec.w / 2 + 0.4, spec.w / 2 - 0.4]) {
    const post = atOffset(p, spec.along + shift, spec.side, p.w + 3.7);
    box(scene, spec.title + "-post", 0.18, 3.3, 0.18, wood, post.x, 1.65, post.z);
  }
  for (let i = 0; i < 3; i++) {
    const barrelAt = atOffset(p, spec.along - spec.w / 2 + 0.8 + i * 0.95, spec.side, p.w + 3.3);
    const barrel = BABYLON.MeshBuilder.CreateCylinder(spec.title + "-barrel", {height: 1.05, diameter: 0.78, tessellation: 8}, scene);
    barrel.material = wood;
    barrel.position.set(barrelAt.x, 0.55, barrelAt.z);
    barrel.isPickable = false;
  }
  const crateAt = atOffset(p, spec.along + spec.w / 2 - 0.7, spec.side, p.w + 3.4);
  box(scene, spec.title + "-crate", 0.9, 0.9, 0.9, plank, crateAt.x, 0.5, crateAt.z, yaw);
}

function dressTown(scene, track, wood, plank, dark) {
  const start = along(track, "start");
  const town = along(track, "town");
  const finish = along(track, "finish");
  const shops = [
    {at: finish, along: -6, side: 1, w: 7.4, h: 5.6, title: "DEPOT", wall: "#3d6f8c", trim: "#f0e2c0", ink: "#1d3d55", awning: "#d9c27a"},
    {at: start, along: -10, side: 1, w: 8.2, h: 6.4, title: "SALOON", wall: "#a33a32", trim: "#f3e0b4", ink: "#7a1d16", awning: "#e8d7a4"},
    {at: start, along: 2, side: 1, w: 8.6, h: 7.1, title: "HOTEL", wall: "#d8b56a", trim: "#7a3b28", ink: "#f6e7c4", awning: "#c4523a"},
    {at: town, along: 2, side: 1, w: 8.0, h: 6.0, title: "GENERAL", wall: "#2f6f78", trim: "#f2e4bc", ink: "#1c454c", awning: "#e7c56a"},
    {at: town, along: 14, side: 1, w: 7.2, h: 5.8, title: "ASSAY", wall: "#8a5a34", trim: "#efe0b4", ink: "#5a3018", awning: "#c47a3a"},
    {at: start, along: 8, side: -1, w: 6.4, h: 5.2, title: "STABLE", wall: "#6e4a30", trim: "#e6d3a4", ink: "#3d2818", awning: "#b08958"}
  ];
  shops.forEach(spec => falseFront(scene, spec, wood, plank, dark));

  const bannerAt = track.at(26);
  const bannerTex = new BABYLON.DynamicTexture("banner-tex", {width: 1024, height: 220}, scene, false);
  const ctx = bannerTex.getContext();
  ctx.fillStyle = "#f6e7c4";
  ctx.fillRect(0, 0, 1024, 220);
  ctx.strokeStyle = "#8d1d12";
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 1000, 196);
  bannerTex.drawText("BIG THUNDER MOUNTAIN", null, 148, "bold 78px Trebuchet MS", "#b42318", null, true);
  const bannerMat = mat(scene, "banner-mat", "#f6e7c4");
  bannerMat.diffuseTexture = bannerTex;
  bannerMat.emissiveColor = new BABYLON.Color3(0.22, 0.12, 0.05);
  box(scene, "banner", 22, 3.4, 0.22, bannerMat, bannerAt.x, 7.6, bannerAt.z, yawOf(bannerAt));
  box(scene, "banner-l", 0.45, 8.4, 0.45, wood, bannerAt.x + bannerAt.nx * 11.2, 4.2, bannerAt.z + bannerAt.nz * 11.2);
  box(scene, "banner-r", 0.45, 8.4, 0.45, wood, bannerAt.x - bannerAt.nx * 11.2, 4.2, bannerAt.z - bannerAt.nz * 11.2);

  const towerAt = atOffset(town, 8, 1, 20);
  const tower = BABYLON.MeshBuilder.CreateCylinder("tower", {height: 5.2, diameterTop: 3.1, diameterBottom: 3.6, tessellation: 10}, scene);
  tower.material = wood;
  tower.position.set(towerAt.x, 8.4, towerAt.z);
  tower.isPickable = false;
  for (const [dx, dz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) {
    box(scene, "leg", 0.26, 5.6, 0.26, wood, tower.position.x + dx, 2.8, tower.position.z + dz);
  }
  box(scene, "tower-roof", 4.2, 0.28, 4.2, dark, tower.position.x, 11.2, tower.position.z);

  // Mesas sit behind the banner so the start straight opens onto red rock.
  const vista = track.at(70);
  mesa(scene, vista.x + vista.tx * 36 + vista.nx * 8, vista.z + vista.tz * 36, 22, 11, null, 1, scene.getMaterialByName("rock"));
  mesa(scene, vista.x + vista.tx * 48 - vista.nx * 18, vista.z + vista.tz * 48, 28, 13, null, 2, scene.getMaterialByName("rock"));
  mesa(scene, vista.x + vista.tx * 54 + vista.nx * 28, vista.z + vista.tz * 54, 18, 9, null, 3, scene.getMaterialByName("rock-dark"));
}

function mesa(scene, x, z, h, radius, _unused, seed, material) {
  const rock = material || scene.getMaterialByName("rock");
  const layers = 5;
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1);
    const chunk = BABYLON.MeshBuilder.CreatePolyhedron("mesa", {type: 1 + (i % 3), size: radius * (0.95 - t * 0.38)}, scene);
    chunk.material = rock;
    chunk.scaling.y = (h / layers) / Math.max(1, radius * 0.7);
    chunk.scaling.x = 1.15 + (i % 2) * 0.12;
    chunk.scaling.z = 0.92 + ((seed + i) % 3) * 0.08;
    chunk.position.set(x + Math.sin(seed + i * 1.3) * 1.4, (h / layers) * i + h / layers / 2, z + Math.cos(seed * 0.7 + i) * 1.2);
    chunk.rotation.y = seed + i * 0.55;
    chunk.isPickable = false;
  }
}

function scatterGround(scene, track, rock, scrub, compact) {
  const step = compact ? 9 : 6;
  for (let i = 0; i < track.samples.length; i += step) {
    const p = track.samples[i];
    if (p.cave || p.tag === "bridge" || p.tag === "falls") continue;
    const side = i % 2 ? 1 : -1;
    const rockMesh = BABYLON.MeshBuilder.CreatePolyhedron("ground-rock", {type: 2, size: 0.45 + (i % 3) * 0.18}, scene);
    rockMesh.material = rock;
    rockMesh.position.set(p.x + p.nx * (p.w + 1.6) * side, 0.2, p.z + p.nz * (p.w + 1.6) * side);
    rockMesh.rotation.y = i;
    rockMesh.isPickable = false;
    if (i % (step * 2) === 0) {
      const bush = BABYLON.MeshBuilder.CreateSphere("scrub", {diameter: 1.3, segments: 4}, scene);
      bush.material = scrub;
      bush.position.set(p.x - p.nx * (p.w + 2.8) * side, 0.32, p.z - p.nz * (p.w + 2.8) * side);
      bush.scaling.y = 0.5;
      bush.isPickable = false;
    }
  }
}

function dressDesert(scene, track, rock, rockDark, wood, cactus, canvas, scrub, crystalMat, compact) {
  const spots = ["desert", "carts", "teepee", "warp1", "mine", "crystal", "warp3", "canyon", "items", "crest", "rocks"];
  spots.forEach((tag, i) => {
    const p = along(track, tag);
    const side = i % 2 ? 1 : -1;
    mesa(scene, p.x + p.nx * (p.w + 52 + (i % 3) * 6) * side, p.z + p.nz * (p.w + 52 + (i % 3) * 6) * side, 16 + (i % 4) * 4, 8 + (i % 3), null, i, i % 2 ? rock : rockDark);
    mesa(scene, p.x - p.nx * (p.w + 62) * side, p.z - p.nz * (p.w + 62) * side, 13 + (i % 3) * 3, 7, null, i + 4, rockDark);
  });
  const ring = compact ? 7 : 10;
  for (let i = 0; i < ring; i++) {
    const a = (i / ring) * Math.PI * 2;
    mesa(scene, 30 + Math.cos(a) * 290, 170 + Math.sin(a) * 290, 20 + (i % 4) * 5, 13, null, i, i % 2 ? rock : rockDark);
  }

  const tee = along(track, "teepee");
  for (let i = 0; i < 3; i++) {
    const cone = BABYLON.MeshBuilder.CreateCylinder("teepee", {height: 5.6, diameterTop: 0.2, diameterBottom: 4.6, tessellation: 8}, scene);
    cone.material = canvas;
    cone.position.set(tee.x + tee.nx * (14 + i * 5.4), 2.8, tee.z + tee.nz * (14 + i * 5.4));
    cone.isPickable = false;
    const flap = mat(scene, "flap" + i, "#6a3a22");
    box(scene, "flap", 0.9, 1.6, 0.08, flap, cone.position.x - tee.nx * 2.1, 0.9, cone.position.z - tee.nz * 2.1, yawOf(tee));
    for (let p = 0; p < 3; p++) {
      const pole = box(scene, "pole", 0.08, 1.5, 0.08, wood, cone.position.x + (p - 1) * 0.28, 5.8, cone.position.z);
      pole.rotation.z = (p - 1) * 0.28;
    }
  }

  const mine = along(track, "mine");
  const mineWall = mat(scene, "mine-wall", "#7a4e2c");
  box(scene, "mine-house", 9.2, 4.8, 7.2, mineWall, mine.x - mine.nx * 16, 2.4, mine.z - mine.nz * 16, yawOf(mine));
  box(scene, "mine-front", 9.6, 6.2, 0.3, wood, mine.x - mine.nx * 12.3, 3.1, mine.z - mine.nz * 12.3, yawOf(mine));
  const door = mat(scene, "mine-door", "#1f8a4c", "#0d4a28");
  box(scene, "mine-door", 2.3, 2.9, 0.16, door, mine.x - mine.nx * 12.1, 1.45, mine.z - mine.nz * 12.1, yawOf(mine));
  box(scene, "mine-roof", 10, 0.3, 7.8, wood, mine.x - mine.nx * 16, 4.9, mine.z - mine.nz * 16, yawOf(mine));

  const carts = along(track, "carts");
  for (let i = 0; i < 3; i++) {
    const cart = buildKartMesh(scene, "#6a4428");
    cart.root.position.set(carts.x - carts.nx * (carts.w + 4.2), 0, carts.z - carts.nz * (carts.w + 4.2) + i * 3.2);
    cart.root.rotation.y = yawOf(carts) + 0.5;
    cart.root.scaling.setAll(0.82);
  }

  const step = compact ? 8 : 5;
  for (let i = 0; i < track.samples.length; i += step) {
    const p = track.samples[i];
    if (p.cave || p.tag === "bridge" || p.tag === "falls" || p.tag === "start" || p.tag === "town") continue;
    const side = i % 2 ? 1 : -1;
    cactusAt(scene, cactus, p.x + p.nx * (p.w + 3.6) * side, p.z + p.nz * (p.w + 3.6) * side, 1.7 + (i % 3) * 0.35);
    if (i % (step * 2) === 0) fenceRun(scene, wood, p, side);
    if (i % (step * 3) === 0) {
      const bush = BABYLON.MeshBuilder.CreateSphere("scrub", {diameter: 1.1, segments: 4}, scene);
      bush.material = scrub;
      bush.position.set(p.x - p.nx * (p.w + 2.6) * side, 0.35, p.z - p.nz * (p.w + 2.6) * side);
      bush.scaling.y = 0.55;
      bush.isPickable = false;
    }
  }

  const crystal = along(track, "crystal");
  for (let i = 0; i < 6; i++) {
    const shard = BABYLON.MeshBuilder.CreateCylinder("crystal", {height: 2.6 + (i % 3), diameterTop: 0.05, diameterBottom: 0.75, tessellation: 5}, scene);
    shard.material = crystalMat;
    shard.position.set(crystal.x + crystal.nx * (crystal.w + 2.4) - crystal.tx * i * 0.8, 1.5, crystal.z + crystal.nz * (crystal.w + 2.4) - crystal.tz * i * 0.8);
    shard.isPickable = false;
  }
  track.samples.filter(s => s.tag === "crystal").forEach((p, i) => {
    if (i % 2) return;
    box(scene, "cut-l", 1.7, 5.8, 3.6, rock, p.x + p.nx * (p.w + 1.2), p.y + 2.7, p.z + p.nz * (p.w + 1.2), yawOf(p));
    box(scene, "cut-r", 1.7, 5.8, 3.6, rock, p.x - p.nx * (p.w + 1.2), p.y + 2.7, p.z - p.nz * (p.w + 1.2), yawOf(p));
    box(scene, "cut-roof", p.w * 2 + 3.2, 0.8, 3.6, rockDark, p.x, p.y + 5.6, p.z, yawOf(p));
  });
}

function cactusAt(scene, material, x, z, h) {
  const body = BABYLON.MeshBuilder.CreateCylinder("cactus", {height: h, diameter: 0.46, tessellation: 7}, scene);
  body.material = material;
  body.position.set(x, h / 2, z);
  body.isPickable = false;
  const arm = BABYLON.MeshBuilder.CreateCylinder("arm", {height: h * 0.42, diameter: 0.22, tessellation: 6}, scene);
  arm.material = material;
  arm.position.set(x + 0.4, h * 0.58, z);
  arm.rotation.z = 0.95;
  arm.isPickable = false;
  const arm2 = BABYLON.MeshBuilder.CreateCylinder("arm2", {height: h * 0.32, diameter: 0.18, tessellation: 6}, scene);
  arm2.material = material;
  arm2.position.set(x - 0.34, h * 0.7, z);
  arm2.rotation.z = -0.9;
  arm2.isPickable = false;
}

function fenceRun(scene, wood, p, side) {
  const x = p.x + p.nx * (p.w + 2.3) * side;
  const z = p.z + p.nz * (p.w + 2.3) * side;
  box(scene, "post", 0.16, 1.35, 0.16, wood, x, 0.68, z);
  box(scene, "rail", 0.1, 0.1, 4.2, wood, x, 0.72, z, yawOf(p));
  box(scene, "rail-hi", 0.1, 0.1, 4.2, wood, x, 1.12, z, yawOf(p));
}

function dressBridge(scene, track, plank, wood, water, rock) {
  const rope = mat(scene, "rope", "#c4a46a");
  const worn = mat(scene, "worn-plank", "#6a4328");
  const samples = track.samples.filter(s => s.tag === "bridge" || s.tag === "falls");
  const fallsAt = along(track, "falls");
  samples.forEach((p, i) => {
    const yaw = yawOf(p);
    const deckW = p.w * 1.7;
    for (let k = -3; k <= 3; k++) {
      const shade = (i + k) % 3 === 0 ? worn : (i + k) % 2 ? plank : wood;
      const plankMesh = box(scene, "deck", deckW, 0.12, 0.42, shade,
        p.x + p.tx * k * 0.46, p.y + 0.2, p.z + p.tz * k * 0.46, yaw);
      plankMesh.position.y += ((i + k) % 2) * 0.015;
    }
    box(scene, "deck-beam", 0.28, 0.28, 2.8, wood, p.x + p.nx * (deckW * 0.48), p.y - 0.02, p.z + p.nz * (deckW * 0.48), yaw);
    box(scene, "deck-beam-r", 0.28, 0.28, 2.8, wood, p.x - p.nx * (deckW * 0.48), p.y - 0.02, p.z - p.nz * (deckW * 0.48), yaw);
    const wallTop = p.y - 0.15;
    const wallBottom = -5.1;
    const wallH = wallTop - wallBottom;
    box(scene, "canyon-wall-l", 2.2, wallH, 3.2, rock, p.x + p.nx * (p.w + 2.6), (wallTop + wallBottom) / 2, p.z + p.nz * (p.w + 2.6), yaw);
    if (Math.hypot(p.x - fallsAt.x, p.z - fallsAt.z) > 16) {
      box(scene, "canyon-wall-r", 2.2, wallH, 3.2, rock, p.x - p.nx * (p.w + 2.6), (wallTop + wallBottom) / 2, p.z - p.nz * (p.w + 2.6), yaw);
    }
    if (i % 2 === 0) {
      for (const side of [-1, 1]) {
        const px = p.x + p.nx * (deckW * 0.5) * side;
        const pz = p.z + p.nz * (deckW * 0.5) * side;
        box(scene, "bridge-post", 0.2, 1.45, 0.2, wood, px, p.y + 0.95, pz);
        box(scene, "bridge-rail", 0.08, 0.08, 2.5, rope, px, p.y + 1.42, pz, yaw);
        box(scene, "bridge-rail-low", 0.07, 0.07, 2.5, rope, px, p.y + 1.05, pz, yaw);
      }
      const legH = Math.max(3.2, p.y + 4.4);
      box(scene, "bridge-leg", 0.32, legH, 0.32, wood, p.x + p.nx * (deckW * 0.42), p.y - legH / 2 + 0.1, p.z + p.nz * (deckW * 0.42));
      box(scene, "bridge-leg-r", 0.32, legH, 0.32, wood, p.x - p.nx * (deckW * 0.42), p.y - legH / 2 + 0.1, p.z - p.nz * (deckW * 0.42));
    }
  });
  const mid = samples[Math.floor(samples.length / 2)] || along(track, "bridge");
  const floor = BABYLON.MeshBuilder.CreateGround("canyon-floor", {width: 42, height: 70}, scene);
  floor.material = rock;
  floor.position.set(mid.x, -5.15, mid.z);
  floor.isPickable = false;
  void water;
}

function dressFalls(scene, track, water, compact) {
  const falls = along(track, "falls");
  const tex = paint(scene, "falls-tex", compact ? 128 : 256, (ctx, s) => {
    const wash = ctx.createLinearGradient(0, 0, s, 0);
    wash.addColorStop(0, "#1d8ea0");
    wash.addColorStop(0.45, "#3ec4d4");
    wash.addColorStop(1, "#187888");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = i % 2 ? "rgba(236, 252, 255, 0.55)" : "rgba(12, 84, 108, 0.28)";
      ctx.fillRect((i * 11) % s, 0, 3 + (i % 3), s);
    }
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    for (let y = 0; y < s; y += 36) ctx.fillRect(0, y, s, 2);
  });
  const fallMat = texMat(scene, "falls-mat", tex, "#ffffff");
  fallMat.emissiveColor = new BABYLON.Color3(0.16, 0.42, 0.46);
  fallMat.alpha = 0.9;
  const side = -1;
  const cliffX = falls.x + falls.nx * (falls.w + 7.2) * side;
  const cliffZ = falls.z + falls.nz * (falls.w + 7.2) * side;
  const cliff = BABYLON.MeshBuilder.CreatePolyhedron("falls-cliff", {type: 2, size: 5.4}, scene);
  cliff.material = scene.getMaterialByName("rock") || fallMat;
  cliff.scaling.set(0.9, 1.35, 0.7);
  cliff.position.set(
    falls.x + falls.nx * (falls.w + 9.4) * side,
    falls.y + 2.2,
    falls.z + falls.nz * (falls.w + 9.4) * side
  );
  cliff.rotation.y = yawOf(falls);
  cliff.isPickable = false;
  for (let i = 0; i < 6; i++) {
    const sheet = BABYLON.MeshBuilder.CreateBox("falls", {width: 1.85, height: 11.2, depth: 0.22}, scene);
    sheet.material = fallMat;
    sheet.position.set(
      falls.x + falls.nx * (falls.w + 2.8) * side + falls.tx * (i - 2.5) * 1.55,
      falls.y - 1.2,
      falls.z + falls.nz * (falls.w + 2.8) * side + falls.tz * (i - 2.5) * 1.55
    );
    sheet.rotation.y = yawOf(falls) + Math.PI / 2;
    sheet.isPickable = false;
  }
  const lip = BABYLON.MeshBuilder.CreateBox("falls-lip", {width: 10.5, height: 0.45, depth: 1.1}, scene);
  lip.material = fallMat;
  lip.position.set(
    falls.x + falls.nx * (falls.w + 4.2) * side,
    falls.y + 3.3,
    falls.z + falls.nz * (falls.w + 4.2) * side
  );
  lip.rotation.y = yawOf(falls) + Math.PI / 2;
  lip.isPickable = false;
  const foam = mat(scene, "foam", "#e8fbff", "#b7eef5");
  foam.alpha = 0.8;
  const foamMesh = BABYLON.MeshBuilder.CreateGround("foam", {width: 14, height: 7}, scene);
  foamMesh.material = foam;
  foamMesh.position.set(
    falls.x + falls.nx * (falls.w + 6.4) * side,
    -4.85,
    falls.z + falls.nz * (falls.w + 6.4) * side
  );
  foamMesh.isPickable = false;
  const pool = BABYLON.MeshBuilder.CreateGround("falls-pool", {width: 16, height: 10}, scene);
  pool.material = water;
  pool.position.set(foamMesh.position.x, -4.98, foamMesh.position.z);
  pool.isPickable = false;
  let scroll = 0;
  return {
    update(dt) {
      scroll = (scroll + dt * 0.7) % 1;
      tex.vOffset = scroll;
      foamMesh.position.y = -4.85 + Math.sin(scroll * Math.PI * 2) * 0.08;
    }
  };
}

function dressCanyon(scene, track, rock, rockDark) {
  ["canyon", "items", "crest", "arch"].forEach((tag, i) => {
    const p = along(track, tag);
    mesa(scene, p.x + p.nx * (p.w + 48), p.z + p.nz * (p.w + 48), 20 + i * 2, 8, null, i + 8, rock);
    mesa(scene, p.x - p.nx * (p.w + 52), p.z - p.nz * (p.w + 52), 16 + i, 7, null, i + 12, rockDark);
  });
  const arch = along(track, "arch");
  const yaw = yawOf(arch);
  box(scene, "arch-l", 5.2, 10.2, 6.2, rock, arch.x + arch.nx * (arch.w + 3.0), arch.y + 4.6, arch.z + arch.nz * (arch.w + 3.0), yaw);
  box(scene, "arch-r", 5.2, 10.2, 6.2, rockDark, arch.x - arch.nx * (arch.w + 3.0), arch.y + 4.6, arch.z - arch.nz * (arch.w + 3.0), yaw);
  box(scene, "arch-cap", arch.w * 2 + 12.4, 3.8, 6.6, rock, arch.x, arch.y + 9.4, arch.z, yaw);
  box(scene, "arch-cap-low", arch.w * 2 + 8.2, 1.4, 5.4, rockDark, arch.x, arch.y + 7.2, arch.z, yaw);
  mesa(scene, arch.x + arch.tx * 10, arch.z + arch.tz * 10, 14, 6, null, 9, rockDark);
}

function dressRiver(scene, track, water, reed, gold, rock) {
  const river = along(track, "river");
  const waterPlane = BABYLON.MeshBuilder.CreateGround("river", {width: 40, height: 18}, scene);
  waterPlane.material = water;
  waterPlane.position.set(river.x + river.nx * (river.w + 13), 0.03, river.z + river.nz * (river.w + 13));
  waterPlane.isPickable = false;
  for (let i = 0; i < 12; i++) {
    const blade = BABYLON.MeshBuilder.CreateCylinder("reed", {height: 1.9, diameter: 0.08, tessellation: 4}, scene);
    blade.material = reed;
    blade.position.set(river.x + river.nx * (river.w + 4.2) + river.tx * (i - 6), 0.95, river.z + river.nz * (river.w + 4.2) + river.tz * (i - 6));
    blade.isPickable = false;
  }
  const fossil = along(track, "fossil");
  mesa(scene, fossil.x + fossil.nx * (fossil.w + 12), fossil.z + fossil.nz * (fossil.w + 12), 12, 7, null, 5, rock);
  const boneMat = gold;
  const spine = BABYLON.MeshBuilder.CreateTorus("fossil", {diameter: 3.2, thickness: 0.32, tessellation: 12}, scene);
  spine.material = boneMat;
  spine.position.set(fossil.x + fossil.nx * (fossil.w + 6.2), 3.4, fossil.z + fossil.nz * (fossil.w + 6.2));
  spine.rotation.y = yawOf(fossil);
  spine.isPickable = false;
  for (let i = 0; i < 4; i++) {
    const rib = BABYLON.MeshBuilder.CreateTorus("rib", {diameter: 1.6, thickness: 0.16, tessellation: 8}, scene);
    rib.material = boneMat;
    rib.position.set(spine.position.x + fossil.tx * (i - 1.5) * 0.7, 2.6, spine.position.z + fossil.tz * (i - 1.5) * 0.7);
    rib.rotation.y = yawOf(fossil);
    rib.isPickable = false;
  }
}

function dressCave(scene, track, caveMat, wood, gold, crystal) {
  const caveSamples = track.samples.filter(s => s.cave);
  caveSamples.forEach((p, i) => {
    const yaw = yawOf(p);
    box(scene, "cave-floor", p.w * 2 + 1.2, 0.1, 3.6, caveMat, p.x, p.y + 0.12, p.z, yaw);
    if (i % 2) return;
    const caveRock = scene.getMaterialByName("rock-dark") || caveMat;
    box(scene, "cave-l", 1.8, 6.4, 3.6, caveRock, p.x + p.nx * (p.w + 1.3), p.y + 3.0, p.z + p.nz * (p.w + 1.3), yaw);
    box(scene, "cave-r", 1.8, 6.4, 3.6, caveRock, p.x - p.nx * (p.w + 1.3), p.y + 3.0, p.z - p.nz * (p.w + 1.3), yaw);
    box(scene, "cave-roof", p.w * 2 + 4.4, 1.2, 3.6, caveRock, p.x, p.y + 6.3, p.z, yaw);
    if (i % 3 === 0) {
      const hang = BABYLON.MeshBuilder.CreatePolyhedron("hang-rock", {type: 1, size: 0.7}, scene);
      hang.material = caveRock;
      hang.position.set(p.x + p.nx * 1.4, p.y + 5.2, p.z + p.nz * 1.4);
      hang.isPickable = false;
    }
    if (i % 4 === 0) {
      box(scene, "timber-l", 0.3, 5.5, 0.3, wood, p.x + p.nx * (p.w + 0.25), p.y + 2.75, p.z + p.nz * (p.w + 0.25));
      box(scene, "timber-r", 0.3, 5.5, 0.3, wood, p.x - p.nx * (p.w + 0.25), p.y + 2.75, p.z - p.nz * (p.w + 0.25));
      box(scene, "timber-top", p.w * 2 + 0.7, 0.28, 0.28, wood, p.x, p.y + 5.5, p.z, yaw);
      const lamp = BABYLON.MeshBuilder.CreateSphere("lamp", {diameter: 0.42}, scene);
      lamp.material = crystal;
      lamp.position.set(p.x + p.nx * (p.w - 0.15), p.y + 3.7, p.z + p.nz * (p.w - 0.15));
      lamp.isPickable = false;
    }
  });
  const mouth = along(track, "caveMouth");
  box(scene, "mouth-l", 1.1, 6.4, 1.1, wood, mouth.x + mouth.nx * (mouth.w + 0.7), mouth.y + 3.2, mouth.z + mouth.nz * (mouth.w + 0.7));
  box(scene, "mouth-r", 1.1, 6.4, 1.1, wood, mouth.x - mouth.nx * (mouth.w + 0.7), mouth.y + 3.2, mouth.z - mouth.nz * (mouth.w + 0.7));
  box(scene, "mouth-top", mouth.w * 2 + 2.2, 0.7, 1.1, wood, mouth.x, mouth.y + 6.3, mouth.z, yawOf(mouth));
  const exit = along(track, "caveExit");
  box(scene, "exit-l", 1.1, 6.4, 1.1, wood, exit.x + exit.nx * (exit.w + 0.7), exit.y + 3.2, exit.z + exit.nz * (exit.w + 0.7));
  box(scene, "exit-r", 1.1, 6.4, 1.1, wood, exit.x - exit.nx * (exit.w + 0.7), exit.y + 3.2, exit.z - exit.nz * (exit.w + 0.7));
  box(scene, "exit-top", exit.w * 2 + 2.2, 0.7, 1.1, wood, exit.x, exit.y + 6.3, exit.z, yawOf(exit));

  const column = along(track, "column");
  const stal = BABYLON.MeshBuilder.CreateCylinder("column", {height: 5.8, diameterTop: 0.6, diameterBottom: 2.2, tessellation: 7}, scene);
  stal.material = caveMat;
  stal.position.set(column.x + column.nx * 1.7, column.y + 2.9, column.z + column.nz * 1.7);
  stal.isPickable = false;

  const cave = along(track, "cave");
  for (let i = 0; i < 3; i++) {
    const cart = buildKartMesh(scene, "#5a3a22");
    cart.root.position.set(cave.x - cave.nx * (cave.w - 0.4), cave.y, cave.z - cave.nz * (cave.w - 0.4) + i * 3.1);
    cart.root.rotation.y = yawOf(cave);
    cart.root.scaling.setAll(0.78);
    const ore = BABYLON.MeshBuilder.CreateSphere("ore", {diameter: 0.85}, scene);
    ore.material = gold;
    ore.parent = cart.root;
    ore.position.y = 0.95;
  }
  return {samples: caveSamples};
}

function dressShortcut(scene, track, rock, wood) {
  const warp = along(track, "warp3");
  const pile = BABYLON.MeshBuilder.CreateSphere("rubble", {diameter: 7, segments: 6}, scene);
  pile.material = rock;
  pile.position.set(warp.x + warp.nx * (warp.w + 6), 1.5, warp.z + warp.nz * (warp.w + 6));
  pile.scaling.y = 0.5;
  pile.isPickable = false;
  const ramp = box(scene, "ramp", 6, 0.35, 12, wood, warp.x + warp.nx * (warp.w + 8), 1.1, warp.z + warp.nz * (warp.w + 10));
  ramp.rotation.x = -0.22;
  ramp.setEnabled(false);
  return {pile, ramp};
}

function dressReturn(scene, track, wood, rock) {
  const walk = along(track, "sidewalk");
  box(scene, "sidewalk", 3.4, 0.28, 24, wood, walk.x - walk.nx * (walk.w + 1.3), walk.y + 0.35, walk.z - walk.nz * (walk.w + 1.3), yawOf(walk));
  const tnt = along(track, "tnt");
  box(scene, "tnt", 4.4, 3.4, 4.4, wood, tnt.x + tnt.nx * 13, 1.7, tnt.z + tnt.nz * 13, yawOf(tnt));
  const sign = new BABYLON.DynamicTexture("tnt-sign", {width: 256, height: 128}, scene, false);
  sign.drawText("TNT", null, 90, "bold 72px Trebuchet MS", "#f4e4bc", "#8d1d12", true);
  const signMat = mat(scene, "tnt-mat", "#8d1d12");
  signMat.diffuseTexture = sign;
  box(scene, "tnt-sign", 2.2, 1, 0.1, signMat, tnt.x + tnt.nx * 10.8, 2.5, tnt.z + tnt.nz * 10.8, yawOf(tnt));
  box(scene, "boards", 0.28, 2.4, 5.2, wood, tnt.x - tnt.nx * (tnt.w + 2), 1.2, tnt.z - tnt.nz * (tnt.w + 2), yawOf(tnt));
  const rocks = along(track, "rocks");
  mesa(scene, rocks.x - rocks.nx * 30, rocks.z - rocks.nz * 30, 15, 8, null, 2, rock);
}

function makeDust(scene, compact) {
  const ps = new BABYLON.ParticleSystem("dust", compact ? 36 : 80, scene);
  const tex = paint(scene, "dust-tex", 64, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(210,160,100,0.8)");
    g.addColorStop(1, "rgba(210,160,100,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
  ps.particleTexture = tex;
  ps.emitter = new BABYLON.Vector3(0, 0.3, 0);
  ps.minSize = 0.25;
  ps.maxSize = 0.75;
  ps.minLifeTime = 0.25;
  ps.maxLifeTime = 0.55;
  ps.emitRate = 0;
  ps.direction1 = new BABYLON.Vector3(-0.4, 0.4, -0.4);
  ps.direction2 = new BABYLON.Vector3(0.4, 1.1, 0.4);
  ps.color1 = new BABYLON.Color4(0.72, 0.5, 0.28, 0.45);
  ps.color2 = new BABYLON.Color4(0.55, 0.34, 0.18, 0.2);
  ps.gravity = new BABYLON.Vector3(0, -0.4, 0);
  ps.start();
  return ps;
}

function makeSpray(scene, falls, compact) {
  const ps = new BABYLON.ParticleSystem("spray", compact ? 28 : 64, scene);
  ps.particleTexture = paint(scene, "spray-tex", 32, (ctx, s) => {
    ctx.fillStyle = "rgba(190,240,255,0.85)";
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s / 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ps.emitter = new BABYLON.Vector3(falls.x - falls.nx * (falls.w + 6.4), -4.4, falls.z - falls.nz * (falls.w + 6.4));
  ps.minSize = 0.08;
  ps.maxSize = 0.3;
  ps.minLifeTime = 0.4;
  ps.maxLifeTime = 0.9;
  ps.emitRate = compact ? 22 : 48;
  ps.minSize = 0.12;
  ps.maxSize = 0.42;
  ps.direction1 = new BABYLON.Vector3(-1, 2, -1);
  ps.direction2 = new BABYLON.Vector3(1, 4.2, 1);
  ps.color1 = new BABYLON.Color4(0.7, 0.95, 1, 0.55);
  ps.color2 = new BABYLON.Color4(0.4, 0.8, 0.9, 0.15);
  ps.gravity = new BABYLON.Vector3(0, -3, 0);
  ps.start();
  return ps;
}

export function buildKartMesh(scene, color) {
  const B = BABYLON;
  const root = new B.TransformNode("kart", scene);
  const bodyMat = new B.StandardMaterial("kart-body", scene);
  bodyMat.diffuseColor = B.Color3.FromHexString(color);
  bodyMat.specularColor = new B.Color3(0.28, 0.22, 0.16);
  const dark = new B.StandardMaterial("kart-dark", scene);
  dark.diffuseColor = B.Color3.FromHexString("#2a211c");
  const wood = new B.StandardMaterial("kart-wood", scene);
  wood.diffuseColor = B.Color3.FromHexString("#8a5a34");
  const metal = new B.StandardMaterial("kart-metal", scene);
  metal.diffuseColor = B.Color3.FromHexString("#9a9288");
  metal.specularColor = new B.Color3(0.65, 0.6, 0.5);
  const lamp = new B.StandardMaterial("kart-lamp", scene);
  lamp.diffuseColor = B.Color3.FromHexString("#ffe6a0");
  lamp.emissiveColor = B.Color3.FromHexString("#c9a24a");

  const floor = B.MeshBuilder.CreateBox("floor", {width: 1.7, height: 0.16, depth: 2.45}, scene);
  floor.material = wood;
  floor.parent = root;
  floor.position.y = 0.48;
  const sideL = B.MeshBuilder.CreateBox("side-l", {width: 0.16, height: 1.12, depth: 2.5}, scene);
  const sideR = sideL.clone("side-r");
  const nose = B.MeshBuilder.CreateBox("nose", {width: 1.7, height: 1.02, depth: 0.16}, scene);
  const tail = nose.clone("tail");
  for (const part of [sideL, sideR, nose, tail]) {
    part.material = bodyMat;
    part.parent = root;
  }
  sideL.position.set(-0.84, 1.02, 0);
  sideR.position.set(0.84, 1.02, 0);
  nose.position.set(0, 0.96, 1.22);
  tail.position.set(0, 0.96, -1.22);
  const trim = B.MeshBuilder.CreateBox("wood-trim", {width: 1.86, height: 0.12, depth: 2.58}, scene);
  trim.material = wood;
  trim.parent = root;
  trim.position.y = 1.52;
  for (const [x, z] of [[-0.86, 1.18], [0.86, 1.18], [-0.86, -1.18], [0.86, -1.18]]) {
    const bracket = B.MeshBuilder.CreateBox("bracket", {width: 0.18, height: 0.55, depth: 0.18}, scene);
    bracket.material = metal;
    bracket.parent = root;
    bracket.position.set(x, 1.15, z);
  }
  for (const y of [0.52, 0.98]) {
    const band = B.MeshBuilder.CreateBox("band", {width: 1.58, height: 0.07, depth: 2.26}, scene);
    band.material = metal;
    band.parent = root;
    band.position.y = y;
  }
  for (const [x, z] of [[-0.68, 0.95], [0.68, 0.95], [-0.68, -0.95], [0.68, -0.95]]) {
    const rivet = B.MeshBuilder.CreateSphere("rivet", {diameter: 0.1}, scene);
    rivet.material = metal;
    rivet.parent = root;
    rivet.position.set(x, 0.98, z);
  }
  const seat = B.MeshBuilder.CreateBox("seat", {width: 0.9, height: 0.12, depth: 0.66}, scene);
  seat.material = dark;
  seat.parent = root;
  seat.position.set(0, 0.54, -0.22);
  const back = B.MeshBuilder.CreateBox("seat-back", {width: 0.9, height: 0.42, depth: 0.1}, scene);
  back.material = dark;
  back.parent = root;
  back.position.set(0, 0.78, -0.52);
  const lampMesh = B.MeshBuilder.CreateSphere("lamp", {diameter: 0.32}, scene);
  lampMesh.material = lamp;
  lampMesh.parent = root;
  lampMesh.position.set(0, 1.18, 1.28);
  const lampCap = B.MeshBuilder.CreateCylinder("lamp-cap", {height: 0.12, diameter: 0.28, tessellation: 8}, scene);
  lampCap.material = metal;
  lampCap.parent = root;
  lampCap.position.set(0, 1.36, 1.28);
  const bumper = B.MeshBuilder.CreateBox("bumper", {width: 1.35, height: 0.1, depth: 0.12}, scene);
  bumper.material = metal;
  bumper.parent = root;
  bumper.position.set(0, 0.42, 1.16);
  for (const x of [-0.4, 0.4]) {
    const pipe = B.MeshBuilder.CreateCylinder("pipe", {height: 0.72, diameter: 0.11, tessellation: 6}, scene);
    pipe.material = metal;
    pipe.parent = root;
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(x, 0.44, -1.2);
  }
  for (const [x, z] of [[-0.98, 0.78], [0.98, 0.78], [-0.98, -0.78], [0.98, -0.78]]) {
    const wheel = B.MeshBuilder.CreateCylinder("wheel", {height: 0.32, diameter: 1.02, tessellation: 12}, scene);
    wheel.material = dark;
    wheel.parent = root;
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.5, z);
    const hub = B.MeshBuilder.CreateCylinder("hub", {height: 0.34, diameter: 0.38, tessellation: 8}, scene);
    hub.material = metal;
    hub.parent = root;
    hub.rotation.z = Math.PI / 2;
    hub.position.set(x, 0.5, z);
  }
  const flameMat = new B.StandardMaterial("boost-flame", scene);
  flameMat.diffuseColor = B.Color3.FromHexString("#ffb24a");
  flameMat.emissiveColor = B.Color3.FromHexString("#ff7a22");
  flameMat.alpha = 0.85;
  const flames = [];
  for (const x of [-0.4, 0.4]) {
    const flame = B.MeshBuilder.CreateCylinder("flame", {height: 0.7, diameterTop: 0.02, diameterBottom: 0.22, tessellation: 6}, scene);
    flame.material = flameMat;
    flame.parent = root;
    flame.rotation.x = Math.PI / 2;
    flame.position.set(x, 0.5, -1.55);
    flame.setEnabled(false);
    flames.push(flame);
  }
  const seatNode = new B.TransformNode("seat-node", scene);
  seatNode.parent = root;
  seatNode.position.set(0, 0.62, -0.12);
  return {root, seatNode, flames};
}

export function buildRivalDriver(scene, color, hat, look = {}) {
  const root = new BABYLON.TransformNode("rival", scene);
  const cloth = new BABYLON.StandardMaterial("rival-cloth", scene);
  cloth.diffuseColor = BABYLON.Color3.FromHexString(color);
  const skin = new BABYLON.StandardMaterial("rival-skin", scene);
  skin.diffuseColor = BABYLON.Color3.FromHexString(look.skin || "#e0b089");
  const hatMat = new BABYLON.StandardMaterial("rival-hat", scene);
  hatMat.diffuseColor = BABYLON.Color3.FromHexString(hat);
  const pants = new BABYLON.StandardMaterial("rival-pants", scene);
  pants.diffuseColor = BABYLON.Color3.FromHexString(look.pants || "#3d4a62");
  const torso = BABYLON.MeshBuilder.CreateBox("torso", {width: 0.58, height: 0.58, depth: 0.34}, scene);
  torso.material = cloth;
  torso.parent = root;
  torso.position.y = 0.62;
  const legs = BABYLON.MeshBuilder.CreateBox("legs", {width: 0.46, height: 0.28, depth: 0.42}, scene);
  legs.material = pants;
  legs.parent = root;
  legs.position.set(0, 0.28, 0.08);
  const head = BABYLON.MeshBuilder.CreateSphere("head", {diameter: 0.4}, scene);
  head.material = skin;
  head.parent = root;
  head.position.y = 1.08;
  const brim = BABYLON.MeshBuilder.CreateCylinder("brim", {height: 0.045, diameter: look.brim || 0.66, tessellation: 10}, scene);
  brim.material = hatMat;
  brim.parent = root;
  brim.position.y = 1.26;
  const crown = BABYLON.MeshBuilder.CreateCylinder("crown", {height: look.crown || 0.24, diameter: 0.36, tessellation: 8}, scene);
  crown.material = hatMat;
  crown.parent = root;
  crown.position.y = 1.38;
  if (look.bandana) {
    const band = BABYLON.MeshBuilder.CreateBox("bandana", {width: 0.42, height: 0.1, depth: 0.08}, scene);
    const bandMat = new BABYLON.StandardMaterial("bandana", scene);
    bandMat.diffuseColor = BABYLON.Color3.FromHexString(look.bandana);
    band.material = bandMat;
    band.parent = root;
    band.position.set(0, 0.92, 0.16);
  }
  for (const side of [-1, 1]) {
    const arm = BABYLON.MeshBuilder.CreateBox("arm", {width: 0.14, height: 0.42, depth: 0.14}, scene);
    arm.material = cloth;
    arm.parent = root;
    arm.position.set(side * 0.38, 0.58, 0.12);
    arm.rotation.x = -0.7;
  }
  return root;
}
