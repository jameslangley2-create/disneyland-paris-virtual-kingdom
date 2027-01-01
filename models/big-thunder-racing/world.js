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

function yawOf(p) {
  return Math.atan2(p.tx, p.tz);
}

export function buildWorld(scene, track, compact) {
  const B = BABYLON;
  const size = compact ? 256 : 512;
  scene.clearColor = new B.Color4(0.45, 0.62, 0.86, 1);
  scene.fogMode = B.Scene.FOGMODE_EXP2;
  scene.fogDensity = compact ? 0.0024 : 0.0016;
  scene.fogColor = new B.Color3(0.72, 0.62, 0.48);
  scene.ambientColor = new B.Color3(0.28, 0.2, 0.16);

  const hemi = new B.HemisphericLight("sky", new B.Vector3(0.15, 1, 0.2), scene);
  hemi.intensity = 0.78;
  hemi.diffuse = new B.Color3(1, 0.9, 0.75);
  hemi.groundColor = new B.Color3(0.32, 0.16, 0.1);
  const sun = new B.DirectionalLight("sun", new B.Vector3(-0.45, -0.72, 0.35), scene);
  sun.intensity = 0.95;
  sun.diffuse = new B.Color3(1, 0.78, 0.52);

  const skyTex = paint(scene, "sky", size, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, "#163e86");
    g.addColorStop(0.28, "#3d78c4");
    g.addColorStop(0.48, "#8eb7e0");
    g.addColorStop(0.58, "#f0c56a");
    g.addColorStop(0.66, "#e8924a");
    g.addColorStop(1, "#c46a38");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "rgba(255, 236, 180, 0.95)";
    ctx.beginPath();
    ctx.arc(s * 0.72, s * 0.58, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
  });
  const sky = B.MeshBuilder.CreateSphere("sky", {diameter: 980, segments: 12, sideOrientation: B.Mesh.BACKSIDE}, scene);
  const skyMat = new B.StandardMaterial("sky-mat", scene);
  skyMat.emissiveTexture = skyTex;
  skyMat.disableLighting = true;
  skyMat.backFaceCulling = false;
  sky.material = skyMat;
  sky.infiniteDistance = true;
  sky.rotation.x = Math.PI;
  sky.isPickable = false;

  const rockTex = paint(scene, "rock", size, (ctx, s) => {
    ctx.fillStyle = "#a3442c";
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 7) {
      const shade = 120 + ((y * 13) % 50);
      ctx.fillStyle = `rgb(${shade + 40},${shade - 20},${shade - 40})`;
      ctx.fillRect(0, y, s, 4 + (y % 5));
    }
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 ? "rgba(70,24,16,0.28)" : "rgba(230,150,90,0.18)";
      ctx.fillRect((i * 47) % s, (i * 91) % s, 8, 3);
    }
  });
  const dirtTex = paint(scene, "dirt", size, (ctx, s) => {
    ctx.fillStyle = "#b56a38";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = i % 3 ? "rgba(90,42,20,0.18)" : "rgba(220,160,90,0.16)";
      ctx.fillRect((i * 29) % s, (i * 53) % s, 6, 4);
    }
  });
  const roadTex = paint(scene, "road", size, (ctx, s) => {
    ctx.fillStyle = "#8a4e2c";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 80; i++) {
      ctx.strokeStyle = "rgba(60,28,14,0.25)";
      ctx.beginPath();
      ctx.moveTo(0, (i * 17) % s);
      ctx.lineTo(s, ((i * 17) % s) + 8);
      ctx.stroke();
    }
  });
  const woodTex = paint(scene, "wood", size, (ctx, s) => {
    ctx.fillStyle = "#6d4326";
    ctx.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 18) {
      ctx.fillStyle = x % 36 ? "#7a4c2c" : "#5c381e";
      ctx.fillRect(x, 0, 16, s);
      ctx.strokeStyle = "rgba(30,16,8,0.35)";
      ctx.strokeRect(x, 0, 16, s);
    }
  });
  const plankTex = paint(scene, "plank", size, (ctx, s) => {
    ctx.fillStyle = "#8a5a34";
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 14) {
      ctx.fillStyle = y % 28 ? "#94643a" : "#7a4e2c";
      ctx.fillRect(0, y, s, 12);
      ctx.fillStyle = "rgba(40,22,10,0.35)";
      ctx.fillRect(0, y + 12, s, 2);
    }
  });
  const caveTex = paint(scene, "cave", size, (ctx, s) => {
    ctx.fillStyle = "#1d4a32";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 ? "rgba(10,30,20,0.4)" : "rgba(60,140,90,0.18)";
      ctx.beginPath();
      ctx.arc((i * 37) % s, (i * 61) % s, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const dirt = texMat(scene, "dirt", dirtTex, "#c4844a");
  const road = texMat(scene, "road", roadTex, "#8d5530");
  road.diffuseTexture.uScale = 8;
  road.diffuseTexture.vScale = 40;
  const rock = texMat(scene, "rock", rockTex, "#a33b28");
  const rockDark = texMat(scene, "rock-dark", rockTex, "#6e2a22");
  rockDark.diffuseColor = B.Color3.FromHexString("#8a4030");
  const wood = texMat(scene, "wood", woodTex, "#6b4226");
  const plank = texMat(scene, "plank", plankTex, "#8a5a34");
  const caveMat = texMat(scene, "cave-mat", caveTex, "#245c3c");
  caveMat.emissiveColor = new B.Color3(0.04, 0.12, 0.07);
  const rail = mat(scene, "rail", "#4a4642");
  const water = mat(scene, "water", "#3ec4d4", "#1a7f8c");
  water.alpha = 0.78;
  const cactus = mat(scene, "cactus", "#2f7a3a");
  const canvas = mat(scene, "canvas", "#e4d2a8");
  const gold = mat(scene, "gold", "#e0b040", "#8a6410");
  const crystal = mat(scene, "crystal", "#5dff9a", "#1d9a55");
  const checkA = mat(scene, "check-a", "#f4f0e6");
  const checkB = mat(scene, "check-b", "#1a1a1a");
  const dark = mat(scene, "dark", "#2a211c");
  const windowMat = mat(scene, "window", "#f0d48a", "#6a4a18");
  const reed = mat(scene, "reed", "#3f7a38");

  const ground = B.MeshBuilder.CreateGround("ground", {width: 780, height: 780, subdivisions: 2}, scene);
  ground.material = dirt;
  dirt.diffuseTexture.uScale = 28;
  dirt.diffuseTexture.vScale = 28;
  ground.position.set(20, -0.08, 160);
  ground.isPickable = false;

  ribbon(scene, track, road, 0.05, 0);
  rails(scene, track, rail);
  checkers(scene, track, checkA, checkB);
  dressTown(scene, track, wood, plank, canvas, dark, windowMat, gold);
  dressDesert(scene, track, rock, rockDark, wood, cactus, canvas, compact);
  dressBridge(scene, track, plank, wood, water, rock);
  dressCanyon(scene, track, rock, rockDark);
  dressRiver(scene, track, water, reed, gold, rock);
  const cave = dressCave(scene, track, caveMat, wood, gold, crystal, rail);
  const rubble = dressShortcut(scene, track, rockDark, wood);
  dressReturn(scene, track, wood, canvas, rock);

  const dust = makeDust(scene, compact);
  const spray = makeSpray(scene, along(track, "falls"), compact);

  return {
    rubble, cave, water, dust, spray, hemi, sun,
    setCave(inside) {
      hemi.intensity = inside ? 0.62 : 0.78;
      sun.intensity = inside ? 0.34 : 0.95;
      scene.fogColor = inside ? new B.Color3(0.1, 0.22, 0.14) : new B.Color3(0.72, 0.62, 0.48);
      scene.fogDensity = inside ? 0.01 : (compact ? 0.0024 : 0.0016);
      scene.clearColor = inside ? new B.Color4(0.06, 0.14, 0.09, 1) : new B.Color4(0.45, 0.62, 0.86, 1);
    }
  };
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
    railL.push(new B.Vector3(p.x + ox + p.nx * 0.38, p.y + 0.14, p.z + oz + p.nz * 0.38));
    railR.push(new B.Vector3(p.x + ox - p.nx * 0.38, p.y + 0.14, p.z + oz - p.nz * 0.38));
  }
  for (const path of [railL, railR]) {
    path.push(path[0].clone());
    const tube = B.MeshBuilder.CreateTube("rail", {path, radius: 0.08, tessellation: 5}, scene);
    tube.material = material;
    tube.isPickable = false;
  }
  const tieStep = 3;
  for (let i = 0; i < track.samples.length; i += tieStep) {
    const p = track.samples[i];
    const tie = box(scene, "tie", 1.3, 0.08, 0.28, material, p.x + p.nx * (p.w - 1.5), p.y + 0.08, p.z + p.nz * (p.w - 1.5), yawOf(p));
    tie.material = material;
  }
}

function checkers(scene, track, a, b) {
  const start = track.at(0);
  for (let row = 0; row < 2; row++) {
    for (let i = -5; i <= 5; i++) {
      const tile = box(scene, "check", 1.35, 0.05, 1.35, (i + row) % 2 ? a : b,
        start.x + start.tx * row * 1.35 + start.nx * i * 1.35, 0.09, start.z + start.tz * row * 1.35 + start.nz * i * 1.35, yawOf(start));
      tile.position.y = 0.09;
    }
  }
}

function dressTown(scene, track, wood, plank, canvas, dark, windowMat, gold) {
  const start = along(track, "start");
  const town = along(track, "town");
  const fronts = [
    {tag: start, along: -8, side: 1, w: 8, h: 6.2, d: 7, title: "ASSAY"},
    {tag: start, along: 6, side: 1, w: 9, h: 7.4, d: 7.5, title: "HOTEL"},
    {tag: town, along: 4, side: 1, w: 8, h: 5.6, d: 6.5, title: "GOODS"},
    {tag: town, along: 16, side: 1, w: 7, h: 6.8, d: 6, title: "MINE"},
    {tag: along(track, "finish"), along: 0, side: -1, w: 8, h: 5.4, d: 6, title: "DEPOT"}
  ];
  fronts.forEach((spec, i) => {
    const p = spec.tag;
    const x = p.x + p.tx * spec.along + p.nx * (p.w + 7) * spec.side;
    const z = p.z + p.tz * spec.along + p.nz * (p.w + 7) * spec.side;
    const yaw = yawOf(p);
    box(scene, "shop" + i, spec.w, spec.h, spec.d, wood, x, spec.h / 2, z, yaw);
    box(scene, "front" + i, spec.w + 0.4, spec.h + 1.3, 0.35, plank, x - p.nx * spec.side * (spec.d / 2), spec.h / 2 + 0.4, z - p.nz * spec.side * (spec.d / 2), yaw);
    box(scene, "roof" + i, spec.w + 0.8, 0.35, spec.d + 0.6, dark, x, spec.h + 0.2, z, yaw);
    box(scene, "door" + i, 1.3, 2.3, 0.12, dark, x - p.nx * spec.side * (spec.d / 2 + 0.2), 1.15, z - p.nz * spec.side * (spec.d / 2 + 0.2), yaw);
    box(scene, "win" + i, 1.1, 1.1, 0.1, windowMat, x - p.nx * spec.side * (spec.d / 2 + 0.2) + p.tx * 2.2, 3.4, z - p.nz * spec.side * (spec.d / 2 + 0.2) + p.tz * 2.2, yaw);
    box(scene, "porch" + i, spec.w, 0.18, 2.2, plank, x - p.nx * spec.side * (spec.d / 2 + 1.1), 0.2, z - p.nz * spec.side * (spec.d / 2 + 1.1), yaw);
  });

  const bannerAt = track.at(22);
  const bannerTex = new BABYLON.DynamicTexture("banner-tex", {width: 1024, height: 180}, scene, false);
  bannerTex.drawText("BIG THUNDER MOUNTAIN", null, 118, "bold 78px Trebuchet MS", "#8d1d12", "#f4e4bc", true);
  const bannerMat = mat(scene, "banner-mat", "#f4e4bc");
  bannerMat.diffuseTexture = bannerTex;
  bannerMat.emissiveColor = new BABYLON.Color3(0.18, 0.1, 0.04);
  const banner = box(scene, "banner", 18, 2.6, 0.2, bannerMat, bannerAt.x, 7.1, bannerAt.z, yawOf(bannerAt));
  box(scene, "banner-l", 0.4, 7.2, 0.4, wood, bannerAt.x + bannerAt.nx * 9.2, 3.6, bannerAt.z + bannerAt.nz * 9.2);
  box(scene, "banner-r", 0.4, 7.2, 0.4, wood, bannerAt.x - bannerAt.nx * 9.2, 3.6, bannerAt.z - bannerAt.nz * 9.2);
  banner.rotation.y = yawOf(bannerAt);

  const tower = BABYLON.MeshBuilder.CreateCylinder("tower", {height: 5.5, diameter: 3.4, tessellation: 10}, scene);
  tower.material = wood;
  tower.position.set(town.x + town.nx * 18, 8.2, town.z + town.nz * 18);
  for (const [dx, dz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) {
    box(scene, "leg", 0.28, 5.4, 0.28, wood, tower.position.x + dx, 2.7, tower.position.z + dz);
  }
  box(scene, "tower-roof", 4, 0.3, 4, wood, tower.position.x, 11.1, tower.position.z);

  for (let i = 0; i < 6; i++) {
    const barrel = BABYLON.MeshBuilder.CreateCylinder("barrel", {height: 1.1, diameter: 0.8, tessellation: 8}, scene);
    barrel.material = wood;
    barrel.position.set(start.x + start.nx * (start.w + 3.2) + start.tx * i * 1.1, 0.55, start.z + start.nz * (start.w + 3.2) + start.tz * i * 1.1);
  }
  box(scene, "crate", 1.1, 1.1, 1.1, plank, start.x - start.nx * (start.w + 3), 0.55, start.z - start.nz * (start.w + 3));
  void gold;
  void canvas;
}

function mesa(scene, x, z, h, radius, material, seed) {
  const layers = 4;
  for (let i = 0; i < layers; i++) {
    const t = i / layers;
    const cyl = BABYLON.MeshBuilder.CreateCylinder("mesa", {
      height: h / layers + 0.4,
      diameterTop: radius * (1.15 - t * 0.55),
      diameterBottom: radius * (1.35 - t * 0.45),
      tessellation: 7
    }, scene);
    cyl.material = material;
    cyl.position.set(x + Math.sin(seed + i) * 0.8, (h / layers) * i + h / layers / 2 - 0.4, z + Math.cos(seed + i) * 0.6);
    cyl.rotation.y = seed + i * 0.4;
    cyl.isPickable = false;
  }
}

function dressDesert(scene, track, rock, rockDark, wood, cactus, canvas, compact) {
  const spots = ["desert", "carts", "teepee", "warp1", "mine", "crystal", "warp3", "canyon", "items", "crest", "rocks"];
  spots.forEach((tag, i) => {
    const p = along(track, tag);
    const side = i % 2 ? 1 : -1;
    mesa(scene, p.x + p.nx * (p.w + 34 + (i % 3) * 6) * side, p.z + p.nz * (p.w + 34 + (i % 3) * 6) * side, 16 + (i % 4) * 4, 9 + (i % 3), i % 2 ? rock : rockDark, i);
    mesa(scene, p.x - p.nx * (p.w + 42) * side, p.z - p.nz * (p.w + 42) * side, 12 + (i % 3) * 3, 7, rockDark, i + 3);
  });
  const ring = compact ? 8 : 12;
  for (let i = 0; i < ring; i++) {
    const a = (i / ring) * Math.PI * 2;
    mesa(scene, 30 + Math.cos(a) * 280, 170 + Math.sin(a) * 280, 20 + (i % 4) * 5, 14, i % 2 ? rock : rockDark, i);
  }

  const tee = along(track, "teepee");
  for (let i = 0; i < 3; i++) {
    const cone = BABYLON.MeshBuilder.CreateCylinder("teepee", {height: 5.4, diameterTop: 0.15, diameterBottom: 4.4, tessellation: 8}, scene);
    cone.material = canvas;
    cone.position.set(tee.x + tee.nx * (13 + i * 5.2), 2.7, tee.z + tee.nz * (13 + i * 5.2));
    cone.isPickable = false;
    for (let p = 0; p < 3; p++) {
      const pole = box(scene, "pole", 0.08, 1.4, 0.08, wood, cone.position.x + (p - 1) * 0.25, 5.6, cone.position.z);
      pole.rotation.z = (p - 1) * 0.25;
    }
  }

  const mine = along(track, "mine");
  box(scene, "mine-house", 9, 4.6, 7, wood, mine.x - mine.nx * 16, 2.3, mine.z - mine.nz * 16, yawOf(mine));
  box(scene, "mine-door", 2.2, 2.8, 0.16, mat(scene, "mine-door", "#1f7a45", "#0d4a28"), mine.x - mine.nx * 12.4, 1.4, mine.z - mine.nz * 12.4, yawOf(mine));
  box(scene, "mine-roof", 9.6, 0.3, 7.6, wood, mine.x - mine.nx * 16, 4.7, mine.z - mine.nz * 16, yawOf(mine));

  const carts = along(track, "carts");
  for (let i = 0; i < 3; i++) {
    const cart = buildKartMesh(scene, "#6a4428");
    cart.root.position.set(carts.x - carts.nx * (carts.w + 4), 0, carts.z - carts.nz * (carts.w + 4) + i * 3.2);
    cart.root.rotation.y = yawOf(carts) + 0.4;
    cart.root.scaling.setAll(0.85);
  }

  const step = compact ? 7 : 4;
  for (let i = 0; i < track.samples.length; i += step) {
    const p = track.samples[i];
    if (p.cave || p.tag === "bridge" || p.tag === "falls" || p.tag === "start" || p.tag === "town") continue;
    const side = i % 2 ? 1 : -1;
    cactusAt(scene, cactus, p.x + p.nx * (p.w + 3.4) * side, p.z + p.nz * (p.w + 3.4) * side, 1.6 + (i % 3) * 0.4);
    if (i % (step * 2) === 0) fencePost(scene, wood, p, side);
  }

  const crystal = along(track, "crystal");
  for (let i = 0; i < 5; i++) {
    const shard = BABYLON.MeshBuilder.CreateCylinder("crystal", {height: 2.4 + (i % 3), diameterTop: 0.05, diameterBottom: 0.7, tessellation: 5}, scene);
    shard.material = mat(scene, "shard" + i, "#62f0a0", "#1d8a4c");
    shard.position.set(crystal.x + crystal.nx * (crystal.w + 2.2) - crystal.tx * i, 1.4, crystal.z + crystal.nz * (crystal.w + 2.2) - crystal.tz * i);
  }
  // Short crystal cut: rock walls and a dark roof over the tagged stretch.
  track.samples.filter(s => s.tag === "crystal").forEach((p, i) => {
    if (i % 2) return;
    box(scene, "cut-l", 1.6, 5.5, 4.2, rock, p.x + p.nx * (p.w + 1.2), p.y + 2.6, p.z + p.nz * (p.w + 1.2), yawOf(p));
    box(scene, "cut-r", 1.6, 5.5, 4.2, rock, p.x - p.nx * (p.w + 1.2), p.y + 2.6, p.z - p.nz * (p.w + 1.2), yawOf(p));
    box(scene, "cut-roof", p.w * 2 + 3, 0.8, 4.2, rock, p.x, p.y + 5.4, p.z, yawOf(p));
  });
}

function cactusAt(scene, material, x, z, h) {
  const body = BABYLON.MeshBuilder.CreateCylinder("cactus", {height: h, diameter: 0.42, tessellation: 7}, scene);
  body.material = material;
  body.position.set(x, h / 2, z);
  body.isPickable = false;
  const arm = BABYLON.MeshBuilder.CreateCylinder("arm", {height: h * 0.45, diameter: 0.22, tessellation: 6}, scene);
  arm.material = material;
  arm.position.set(x + 0.38, h * 0.62, z);
  arm.rotation.z = 0.9;
}

function fencePost(scene, wood, p, side) {
  const x = p.x + p.nx * (p.w + 2.1) * side;
  const z = p.z + p.nz * (p.w + 2.1) * side;
  box(scene, "post", 0.16, 1.3, 0.16, wood, x, 0.65, z);
  box(scene, "rail", 0.1, 0.1, 3.2, wood, x, 0.95, z, yawOf(p));
}

function dressBridge(scene, track, plank, wood, water, rock) {
  const samples = track.samples.filter(s => s.tag === "bridge" || s.tag === "falls");
  samples.forEach((p, i) => {
    const yaw = yawOf(p);
    box(scene, "deck", p.w * 2 + 0.2, 0.22, 1.7, plank, p.x, p.y + 0.08, p.z, yaw);
    if (i % 2 === 0) {
      box(scene, "bridge-rail-l", 0.14, 0.9, 1.8, wood, p.x + p.nx * (p.w + 0.35), p.y + 0.85, p.z + p.nz * (p.w + 0.35), yaw);
      box(scene, "bridge-rail-r", 0.14, 0.9, 1.8, wood, p.x - p.nx * (p.w + 0.35), p.y + 0.85, p.z - p.nz * (p.w + 0.35), yaw);
      box(scene, "bridge-post", 0.22, Math.max(1.4, p.y + 0.2), 0.22, wood, p.x + p.nx * (p.w + 0.5), p.y / 2, p.z + p.nz * (p.w + 0.5));
      box(scene, "bridge-post-r", 0.22, Math.max(1.4, p.y + 0.2), 0.22, wood, p.x - p.nx * (p.w + 0.5), p.y / 2, p.z - p.nz * (p.w + 0.5));
    }
  });
  const falls = along(track, "falls");
  const cliff = box(scene, "falls-cliff", 9, 14, 4, rock, falls.x - falls.nx * (falls.w + 8), falls.y + 4, falls.z - falls.nz * (falls.w + 8), yawOf(falls));
  cliff.scaling.y = 1;
  for (let i = 0; i < 3; i++) {
    const sheet = BABYLON.MeshBuilder.CreateBox("falls", {width: 7.5, height: 12, depth: 0.35}, scene);
    sheet.material = water;
    sheet.position.set(falls.x - falls.nx * (falls.w + 5.6) + falls.tx * (i - 1) * 1.6, falls.y + 2.6, falls.z - falls.nz * (falls.w + 5.6) + falls.tz * (i - 1) * 1.6);
  }
  const pool = BABYLON.MeshBuilder.CreateGround("pool", {width: 28, height: 18}, scene);
  pool.material = water;
  pool.position.set(falls.x - falls.nx * (falls.w + 14), 0.03, falls.z - falls.nz * (falls.w + 14));
}

function dressCanyon(scene, track, rock, rockDark) {
  ["canyon", "items", "crest", "arch"].forEach((tag, i) => {
    const p = along(track, tag);
    mesa(scene, p.x + p.nx * (p.w + 28), p.z + p.nz * (p.w + 28), 18 + i * 2, 8, rock, i + 8);
    mesa(scene, p.x - p.nx * (p.w + 30), p.z - p.nz * (p.w + 30), 15 + i, 7, rockDark, i + 11);
  });
  const arch = along(track, "arch");
  const yaw = yawOf(arch);
  box(scene, "arch-l", 4.2, 9, 5, rock, arch.x + arch.nx * (arch.w + 2.4), arch.y + 4.2, arch.z + arch.nz * (arch.w + 2.4), yaw);
  box(scene, "arch-r", 4.2, 9, 5, rock, arch.x - arch.nx * (arch.w + 2.4), arch.y + 4.2, arch.z - arch.nz * (arch.w + 2.4), yaw);
  const cap = box(scene, "arch-cap", arch.w * 2 + 10, 3.2, 5.4, rock, arch.x, arch.y + 8.4, arch.z, yaw);
  cap.rotation.z = 0.04;
  box(scene, "arch-butte", 5, 8, 5, rock, arch.x + arch.tx * 8, arch.y + 10, arch.z + arch.tz * 8);
}

function dressRiver(scene, track, water, reed, gold, rock) {
  const river = along(track, "river");
  const waterPlane = BABYLON.MeshBuilder.CreateGround("river", {width: 36, height: 16}, scene);
  waterPlane.material = water;
  waterPlane.position.set(river.x + river.nx * (river.w + 12), 0.02, river.z + river.nz * (river.w + 12));
  for (let i = 0; i < 10; i++) {
    const blade = BABYLON.MeshBuilder.CreateCylinder("reed", {height: 1.8, diameter: 0.08, tessellation: 4}, scene);
    blade.material = reed;
    blade.position.set(river.x + river.nx * (river.w + 4) + river.tx * (i - 5), 0.9, river.z + river.nz * (river.w + 4) + river.tz * (i - 5));
  }
  const fossil = along(track, "fossil");
  box(scene, "fossil-cliff", 8, 6, 2.2, rock, fossil.x + fossil.nx * (fossil.w + 7), 3, fossil.z + fossil.nz * (fossil.w + 7), yawOf(fossil));
  const bone = BABYLON.MeshBuilder.CreateTorus("fossil", {diameter: 2.4, thickness: 0.28, tessellation: 10}, scene);
  bone.material = gold;
  bone.position.set(fossil.x + fossil.nx * (fossil.w + 5.8), 3.1, fossil.z + fossil.nz * (fossil.w + 5.8));
  bone.rotation.y = yawOf(fossil);
}

function dressCave(scene, track, caveMat, wood, gold, crystal, rail) {
  const caveSamples = track.samples.filter(s => s.cave);
  caveSamples.forEach((p, i) => {
    const yaw = yawOf(p);
    box(scene, "cave-floor", p.w * 2 + 3, 0.08, 4.4, caveMat, p.x, p.y + 0.02, p.z, yaw);
    if (i % 2) return;
    box(scene, "cave-l", 1.8, 6.4, 4.6, caveMat, p.x + p.nx * (p.w + 1.3), p.y + 3.1, p.z + p.nz * (p.w + 1.3), yaw);
    box(scene, "cave-r", 1.8, 6.4, 4.6, caveMat, p.x - p.nx * (p.w + 1.3), p.y + 3.1, p.z - p.nz * (p.w + 1.3), yaw);
    box(scene, "cave-roof", p.w * 2 + 4.2, 1.1, 4.6, caveMat, p.x, p.y + 6.3, p.z, yaw);
    if (i % 4 === 0) {
      box(scene, "timber-l", 0.28, 5.6, 0.28, wood, p.x + p.nx * (p.w + 0.3), p.y + 2.8, p.z + p.nz * (p.w + 0.3));
      box(scene, "timber-r", 0.28, 5.6, 0.28, wood, p.x - p.nx * (p.w + 0.3), p.y + 2.8, p.z - p.nz * (p.w + 0.3));
      box(scene, "timber-top", p.w * 2 + 0.8, 0.28, 0.28, wood, p.x, p.y + 5.6, p.z, yaw);
      const lamp = BABYLON.MeshBuilder.CreateSphere("lamp", {diameter: 0.38}, scene);
      lamp.material = crystal;
      lamp.position.set(p.x + p.nx * (p.w - 0.2), p.y + 3.6, p.z + p.nz * (p.w - 0.2));
    }
  });
  const mouth = along(track, "caveMouth");
  box(scene, "mouth-l", 1.2, 6.2, 1.2, wood, mouth.x + mouth.nx * (mouth.w + 0.8), mouth.y + 3.1, mouth.z + mouth.nz * (mouth.w + 0.8));
  box(scene, "mouth-r", 1.2, 6.2, 1.2, wood, mouth.x - mouth.nx * (mouth.w + 0.8), mouth.y + 3.1, mouth.z - mouth.nz * (mouth.w + 0.8));
  box(scene, "mouth-top", mouth.w * 2 + 2.4, 0.7, 1.2, wood, mouth.x, mouth.y + 6.2, mouth.z, yawOf(mouth));
  const exit = along(track, "caveExit");
  box(scene, "exit-top", exit.w * 2 + 2.4, 0.7, 1.2, wood, exit.x, exit.y + 6.2, exit.z, yawOf(exit));

  const column = along(track, "column");
  const stal = BABYLON.MeshBuilder.CreateCylinder("column", {height: 5.6, diameterTop: 0.7, diameterBottom: 2.1, tessellation: 7}, scene);
  stal.material = caveMat;
  stal.position.set(column.x + column.nx * 1.6, column.y + 2.8, column.z + column.nz * 1.6);

  const cave = along(track, "cave");
  for (let i = 0; i < 3; i++) {
    const cart = buildKartMesh(scene, "#5a3a22");
    cart.root.position.set(cave.x - cave.nx * (cave.w + 0.2), cave.y, cave.z - cave.nz * (cave.w + 0.2) + i * 3);
    cart.root.scaling.setAll(0.8);
    const ore = BABYLON.MeshBuilder.CreateSphere("ore", {diameter: 0.7}, scene);
    ore.material = gold;
    ore.parent = cart.root;
    ore.position.y = 0.9;
  }
  void rail;
  return {samples: caveSamples};
}

function dressShortcut(scene, track, rock, wood) {
  const warp = along(track, "warp3");
  const pile = BABYLON.MeshBuilder.CreateSphere("rubble", {diameter: 7, segments: 6}, scene);
  pile.material = rock;
  pile.position.set(warp.x + warp.nx * (warp.w + 6), 1.5, warp.z + warp.nz * (warp.w + 6));
  pile.scaling.y = 0.5;
  const ramp = box(scene, "ramp", 6, 0.35, 12, wood, warp.x + warp.nx * (warp.w + 8), 1.1, warp.z + warp.nz * (warp.w + 10));
  ramp.rotation.x = -0.22;
  ramp.setEnabled(false);
  return {pile, ramp};
}

function dressReturn(scene, track, wood, canvas, rock) {
  const walk = along(track, "sidewalk");
  box(scene, "sidewalk", 3.4, 0.28, 24, wood, walk.x - walk.nx * (walk.w + 1.3), walk.y + 0.35, walk.z - walk.nz * (walk.w + 1.3), yawOf(walk));
  const tnt = along(track, "tnt");
  box(scene, "tnt", 4.2, 3.2, 4.2, wood, tnt.x + tnt.nx * 13, 1.6, tnt.z + tnt.nz * 13, yawOf(tnt));
  const sign = new BABYLON.DynamicTexture("tnt-sign", {width: 256, height: 128}, scene, false);
  sign.drawText("TNT", null, 90, "bold 72px Trebuchet MS", "#f4e4bc", "#8d1d12", true);
  const signMat = mat(scene, "tnt-mat", "#8d1d12");
  signMat.diffuseTexture = sign;
  box(scene, "tnt-sign", 2.2, 1, 0.1, signMat, tnt.x + tnt.nx * 10.8, 2.4, tnt.z + tnt.nz * 10.8, yawOf(tnt));
  box(scene, "boards", 0.28, 2.4, 5.2, wood, tnt.x - tnt.nx * (tnt.w + 2), 1.2, tnt.z - tnt.nz * (tnt.w + 2), yawOf(tnt));
  const rocks = along(track, "rocks");
  mesa(scene, rocks.x - rocks.nx * 32, rocks.z - rocks.nz * 32, 14, 8, rock, 2);
  void canvas;
}

function makeDust(scene, compact) {
  const ps = new BABYLON.ParticleSystem("dust", compact ? 40 : 90, scene);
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
  ps.maxSize = 0.8;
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
  const ps = new BABYLON.ParticleSystem("spray", compact ? 30 : 70, scene);
  ps.particleTexture = paint(scene, "spray-tex", 32, (ctx, s) => {
    ctx.fillStyle = "rgba(190,240,255,0.8)";
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s / 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ps.emitter = new BABYLON.Vector3(falls.x - falls.nx * (falls.w + 6), 0.4, falls.z - falls.nz * (falls.w + 6));
  ps.minSize = 0.08;
  ps.maxSize = 0.28;
  ps.minLifeTime = 0.4;
  ps.maxLifeTime = 0.9;
  ps.emitRate = compact ? 18 : 36;
  ps.direction1 = new BABYLON.Vector3(-1, 2, -1);
  ps.direction2 = new BABYLON.Vector3(1, 4, 1);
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
  bodyMat.specularColor = new B.Color3(0.25, 0.22, 0.18);
  const dark = new B.StandardMaterial("kart-dark", scene);
  dark.diffuseColor = B.Color3.FromHexString("#2a211c");
  const metal = new B.StandardMaterial("kart-metal", scene);
  metal.diffuseColor = B.Color3.FromHexString("#8d8680");
  metal.specularColor = new B.Color3(0.6, 0.58, 0.5);
  const lamp = new B.StandardMaterial("kart-lamp", scene);
  lamp.diffuseColor = B.Color3.FromHexString("#ffe6a0");
  lamp.emissiveColor = B.Color3.FromHexString("#c9a24a");

  const floor = B.MeshBuilder.CreateBox("floor", {width: 1.45, height: 0.12, depth: 2.15}, scene);
  floor.material = bodyMat;
  floor.parent = root;
  floor.position.y = 0.38;
  const sideL = B.MeshBuilder.CreateBox("side-l", {width: 0.1, height: 0.62, depth: 2.15}, scene);
  const sideR = sideL.clone("side-r");
  const nose = B.MeshBuilder.CreateBox("nose", {width: 1.45, height: 0.55, depth: 0.1}, scene);
  const tail = nose.clone("tail");
  for (const part of [sideL, sideR, nose, tail]) {
    part.material = bodyMat;
    part.parent = root;
  }
  sideL.position.set(-0.7, 0.7, 0);
  sideR.position.set(0.7, 0.7, 0);
  nose.position.set(0, 0.66, 1.05);
  tail.position.set(0, 0.66, -1.05);
  const band = B.MeshBuilder.CreateBox("band", {width: 1.52, height: 0.08, depth: 2.2}, scene);
  band.material = metal;
  band.parent = root;
  band.position.y = 0.95;
  const seat = B.MeshBuilder.CreateBox("seat", {width: 0.85, height: 0.12, depth: 0.62}, scene);
  seat.material = dark;
  seat.parent = root;
  seat.position.set(0, 0.52, -0.25);
  const lampMesh = B.MeshBuilder.CreateSphere("lamp", {diameter: 0.22}, scene);
  lampMesh.material = lamp;
  lampMesh.parent = root;
  lampMesh.position.set(0, 0.85, 1.12);
  for (const x of [-0.42, 0.42]) {
    const pipe = B.MeshBuilder.CreateCylinder("pipe", {height: 0.7, diameter: 0.1, tessellation: 6}, scene);
    pipe.material = metal;
    pipe.parent = root;
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(x, 0.42, -1.15);
  }
  for (const [x, z] of [[-0.82, 0.68], [0.82, 0.68], [-0.82, -0.68], [0.82, -0.68]]) {
    const wheel = B.MeshBuilder.CreateCylinder("wheel", {height: 0.28, diameter: 0.72, tessellation: 10}, scene);
    wheel.material = dark;
    wheel.parent = root;
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.36, z);
    const hub = B.MeshBuilder.CreateCylinder("hub", {height: 0.3, diameter: 0.28, tessellation: 8}, scene);
    hub.material = metal;
    hub.parent = root;
    hub.rotation.z = Math.PI / 2;
    hub.position.set(x, 0.36, z);
  }
  const seatNode = new B.TransformNode("seat-node", scene);
  seatNode.parent = root;
  seatNode.position.set(0, 0.48, -0.22);
  return {root, seatNode};
}

export function buildRivalDriver(scene, color, hat) {
  const root = new BABYLON.TransformNode("rival", scene);
  const cloth = new BABYLON.StandardMaterial("rival-cloth", scene);
  cloth.diffuseColor = BABYLON.Color3.FromHexString(color);
  const skin = new BABYLON.StandardMaterial("rival-skin", scene);
  skin.diffuseColor = BABYLON.Color3.FromHexString("#e0b089");
  const hatMat = new BABYLON.StandardMaterial("rival-hat", scene);
  hatMat.diffuseColor = BABYLON.Color3.FromHexString(hat);
  const torso = BABYLON.MeshBuilder.CreateBox("torso", {width: 0.55, height: 0.62, depth: 0.32}, scene);
  torso.material = cloth;
  torso.parent = root;
  torso.position.y = 0.7;
  const head = BABYLON.MeshBuilder.CreateSphere("head", {diameter: 0.38}, scene);
  head.material = skin;
  head.parent = root;
  head.position.y = 1.16;
  const brim = BABYLON.MeshBuilder.CreateCylinder("brim", {height: 0.04, diameter: 0.62, tessellation: 10}, scene);
  brim.material = hatMat;
  brim.parent = root;
  brim.position.y = 1.32;
  const crown = BABYLON.MeshBuilder.CreateCylinder("crown", {height: 0.22, diameter: 0.36, tessellation: 8}, scene);
  crown.material = hatMat;
  crown.parent = root;
  crown.position.y = 1.44;
  return root;
}
