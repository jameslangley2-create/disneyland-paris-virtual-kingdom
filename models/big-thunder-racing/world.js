// Original Big Thunder scenery. Shapes are procedural; nothing is ripped from the 2000 game.

function mat(scene, name, hex, emit) {
  const B = BABYLON;
  const m = new B.StandardMaterial(name, scene);
  m.diffuseColor = B.Color3.FromHexString(hex);
  m.specularColor = new B.Color3(0.04, 0.04, 0.04);
  if (emit) m.emissiveColor = B.Color3.FromHexString(emit);
  return m;
}

function box(scene, name, w, h, d, material, x, y, z, ry = 0) {
  const mesh = BABYLON.MeshBuilder.CreateBox(name, {width: w, height: h, depth: d}, scene);
  mesh.material = material;
  mesh.position.set(x, y, z);
  mesh.rotation.y = ry;
  mesh.isPickable = false;
  return mesh;
}

export function buildWorld(scene, track, compact) {
  const B = BABYLON;
  scene.clearColor = new B.Color4(0.93, 0.62, 0.32, 1);
  scene.fogMode = B.Scene.FOGMODE_EXP2;
  scene.fogDensity = compact ? 0.0045 : 0.0032;
  scene.fogColor = new B.Color3(0.86, 0.55, 0.32);

  const hemi = new B.HemisphericLight("sky", new B.Vector3(0.2, 1, 0.1), scene);
  hemi.intensity = 0.72;
  hemi.groundColor = new B.Color3(0.35, 0.18, 0.12);
  const sun = new B.DirectionalLight("sun", new B.Vector3(-0.4, -0.8, 0.3), scene);
  sun.intensity = 0.85;
  sun.diffuse = new B.Color3(1, 0.78, 0.55);

  const dirt = mat(scene, "dirt", "#c4844a");
  const road = mat(scene, "road", "#8d5530");
  const rock = mat(scene, "rock", "#a33b28");
  const rockDark = mat(scene, "rock-dark", "#6e2a22");
  const wood = mat(scene, "wood", "#6b4226");
  const woodLight = mat(scene, "wood-light", "#8d5a32");
  const rail = mat(scene, "rail", "#3d3a38");
  const water = mat(scene, "water", "#2f8f9a", "#1d6d78");
  water.alpha = 0.82;
  const cactus = mat(scene, "cactus", "#2f7a3a");
  const canvas = mat(scene, "canvas", "#d8c39a");
  const gold = mat(scene, "gold", "#e0b040", "#8a6410");
  const green = mat(scene, "crystal", "#3dcc7a", "#1d7a44");
  const checkA = mat(scene, "check-a", "#f4f0e6");
  const checkB = mat(scene, "check-b", "#1a1a1a");

  const ground = B.MeshBuilder.CreateGround("ground", {width: 520, height: 520, subdivisions: 2}, scene);
  ground.material = dirt;
  ground.position.set(40, -0.05, 140);
  ground.isPickable = false;

  const left = [], right = [];
  for (const p of track.samples) {
    left.push(new B.Vector3(p.x + p.nx * p.w, p.y + 0.04, p.z + p.nz * p.w));
    right.push(new B.Vector3(p.x - p.nx * p.w, p.y + 0.04, p.z - p.nz * p.w));
  }
  left.push(left[0].clone());
  right.push(right[0].clone());
  const ribbon = B.MeshBuilder.CreateRibbon("road", {pathArray: [left, right], closeArray: false, closePath: true}, scene);
  ribbon.material = road;
  ribbon.isPickable = false;

  // Rails down the left edge of the road.
  const railL = [], railR = [];
  for (const p of track.samples) {
    const ox = p.nx * (p.w - 1.3), oz = p.nz * (p.w - 1.3);
    railL.push(new B.Vector3(p.x + ox + p.nx * 0.35, p.y + 0.12, p.z + oz + p.nz * 0.35));
    railR.push(new B.Vector3(p.x + ox - p.nx * 0.35, p.y + 0.12, p.z + oz - p.nz * 0.35));
  }
  for (const path of [railL, railR]) {
    path.push(path[0].clone());
    const tube = B.MeshBuilder.CreateTube("rail", {path, radius: 0.07, tessellation: 5}, scene);
    tube.material = rail;
    tube.isPickable = false;
  }

  // Start checkers.
  const start = track.at(0);
  for (let i = -4; i <= 4; i++) {
    const tile = box(scene, "check", 1.5, 0.06, 1.5, i % 2 ? checkA : checkB,
      start.x + start.nx * i * 1.5, 0.08, start.z + start.nz * i * 1.5, Math.atan2(start.tx, start.tz));
    tile.position.y = 0.08;
  }

  // Mesas around the circuit.
  const mesaCount = compact ? 10 : 16;
  for (let i = 0; i < mesaCount; i++) {
    const a = (i / mesaCount) * Math.PI * 2;
    const r = 150 + (i % 3) * 28;
    const x = 40 + Math.cos(a) * r;
    const z = 150 + Math.sin(a) * r;
    const h = 16 + (i % 5) * 5;
    const mesa = B.MeshBuilder.CreateCylinder("mesa" + i, {height: h, diameterTop: 10 + (i % 4) * 3, diameterBottom: 22 + (i % 3) * 6, tessellation: 7}, scene);
    mesa.material = i % 2 ? rock : rockDark;
    mesa.position.set(x, h / 2 - 1, z);
    mesa.isPickable = false;
  }

  placeTown(scene, track, wood, woodLight, canvas);
  placeProps(scene, track, wood, cactus, canvas, gold, green, water, rock, compact);
  const rubble = placeShortcut(scene, track, rockDark, wood);
  const cave = placeCave(scene, track, rockDark, wood, green);

  return {rubble, cave, water};
}

function along(track, tag) {
  return track.samples.find(s => s.tag === tag) || track.samples[0];
}

function placeTown(scene, track, wood, woodLight, canvas) {
  const spots = [along(track, "start"), along(track, "town"), along(track, "finish")];
  spots.forEach((p, i) => {
    const side = i === 2 ? -1 : 1;
    const x = p.x + p.nx * (p.w + 8) * side;
    const z = p.z + p.nz * (p.w + 8) * side;
    box(scene, "cabin", 7, 4.2, 6, woodLight, x, 2.1, z, Math.atan2(p.tx, p.tz));
    box(scene, "roof", 7.6, 0.4, 6.6, wood, x, 4.4, z, Math.atan2(p.tx, p.tz));
    box(scene, "door", 1.2, 2.2, 0.2, wood, x - p.nx * 3.1 * side, 1.1, z - p.nz * 3.1 * side);
  });
  const bannerAt = track.at(28);
  const bannerTex = new BABYLON.DynamicTexture("banner-tex", {width: 1024, height: 160}, scene, false);
  bannerTex.drawText("BIG THUNDER MOUNTAIN", null, 108, "bold 72px Trebuchet MS", "#7a1d12", "#f3e2b8", true);
  const bannerMat = mat(scene, "banner-mat", "#f3e2b8");
  bannerMat.diffuseTexture = bannerTex;
  bannerMat.emissiveColor = new BABYLON.Color3(0.25, 0.16, 0.08);
  const banner = box(scene, "banner", 16, 2.2, 0.25, bannerMat, bannerAt.x, 6.4, bannerAt.z);
  banner.rotation.y = Math.atan2(bannerAt.tx, bannerAt.tz);
  box(scene, "banner-post-l", 0.35, 6.4, 0.35, wood, bannerAt.x + bannerAt.nx * 8, 3.2, bannerAt.z + bannerAt.nz * 8);
  box(scene, "banner-post-r", 0.35, 6.4, 0.35, wood, bannerAt.x - bannerAt.nx * 8, 3.2, bannerAt.z - bannerAt.nz * 8);
  // Water tower
  const town = along(track, "town");
  const tx = town.x + town.nx * 16, tz = town.z + town.nz * 16;
  const tower = BABYLON.MeshBuilder.CreateCylinder("tower", {height: 7, diameter: 3.2, tessellation: 8}, scene);
  tower.material = wood;
  tower.position.set(tx, 6.2, tz);
  box(scene, "tower-leg", 0.3, 4, 0.3, wood, tx - 1, 2, tz);
  box(scene, "tower-leg2", 0.3, 4, 0.3, wood, tx + 1, 2, tz);
}

function placeProps(scene, track, wood, cactusMat, canvas, gold, green, water, rock, compact) {
  const tee = along(track, "teepee");
  for (let i = 0; i < 3; i++) {
    const cone = BABYLON.MeshBuilder.CreateCylinder("teepee", {height: 5, diameterTop: 0.2, diameterBottom: 4.2, tessellation: 7}, scene);
    cone.material = canvas;
    cone.position.set(tee.x + tee.nx * (12 + i * 5), 2.5, tee.z + tee.nz * (12 + i * 5) + i);
    cone.isPickable = false;
  }
  const mine = along(track, "mine");
  box(scene, "mine", 8, 4, 6, wood, mine.x - mine.nx * 14, 2, mine.z - mine.nz * 14);
  const door = box(scene, "mine-door", 2, 2.6, 0.2, green, mine.x - mine.nx * 11, 1.3, mine.z - mine.nz * 11);

  const carts = along(track, "carts");
  for (let i = 0; i < 3; i++) {
    box(scene, "parked-cart", 1.6, 0.8, 2.2, wood, carts.x - carts.nx * (carts.w + 3), 0.6, carts.z - carts.nz * (carts.w + 3) + i * 3);
  }

  const step = compact ? 8 : 5;
  for (let i = 0; i < track.samples.length; i += step) {
    const p = track.samples[i];
    if (p.cave) continue;
    const c = BABYLON.MeshBuilder.CreateCylinder("cactus", {height: 2.2, diameter: 0.45, tessellation: 6}, scene);
    c.material = cactusMat;
    const side = i % 2 ? 1 : -1;
    c.position.set(p.x + p.nx * (p.w + 4) * side, 1.1, p.z + p.nz * (p.w + 4) * side);
    c.isPickable = false;
  }

  // Raised wooden bridge with rails, and a cyan waterfall off the right edge.
  const bridgeSamples = track.samples.filter(s => s.tag === "bridge" || s.tag === "falls");
  bridgeSamples.forEach((p, i) => {
    const yaw = Math.atan2(p.tx, p.tz);
    box(scene, "plank", p.w * 2 + 0.6, 0.16, 4.4, wood, p.x, p.y + 0.02, p.z, yaw);
    if (i % 2 === 0) {
      box(scene, "rail-l", 0.16, 0.9, 4.4, wood, p.x + p.nx * (p.w + 0.2), p.y + 0.85, p.z + p.nz * (p.w + 0.2), yaw);
      box(scene, "rail-r", 0.16, 0.9, 4.4, wood, p.x - p.nx * (p.w + 0.2), p.y + 0.85, p.z - p.nz * (p.w + 0.2), yaw);
    }
  });
  const falls = along(track, "falls");
  const cliff = BABYLON.MeshBuilder.CreateBox("falls-cliff", {width: 8, height: 12, depth: 3}, scene);
  cliff.material = mat(scene, "falls-rock", "#8d3424");
  cliff.position.set(falls.x - falls.nx * (falls.w + 7.2), falls.y + 3.2, falls.z - falls.nz * (falls.w + 7.2));
  const fall = BABYLON.MeshBuilder.CreateBox("falls", {width: 5.5, height: 10, depth: 0.45}, scene);
  fall.material = water;
  fall.position.set(falls.x - falls.nx * (falls.w + 5.4), falls.y + 2.4, falls.z - falls.nz * (falls.w + 5.4));
  const pool = BABYLON.MeshBuilder.CreateGround("pool", {width: 26, height: 16}, scene);
  pool.material = water;
  pool.position.set(falls.x - falls.nx * (falls.w + 12), 0.04, falls.z - falls.nz * (falls.w + 12));

  // Rock arch over the jump.
  const arch = along(track, "arch");
  const left = box(scene, "arch-l", 3, 8, 4, rock, arch.x + arch.nx * (arch.w + 2), arch.y + 3, arch.z + arch.nz * (arch.w + 2));
  const right = box(scene, "arch-r", 3, 8, 4, rock, arch.x - arch.nx * (arch.w + 2), arch.y + 3, arch.z - arch.nz * (arch.w + 2));
  const cap = box(scene, "arch-cap", arch.w * 2 + 8, 2.4, 4, rock, arch.x, arch.y + 7.2, arch.z, Math.atan2(arch.tx, arch.tz));
  left.rotation.y = right.rotation.y = cap.rotation.y;

  // Fossil block on the river cliff.
  const fossil = along(track, "fossil");
  box(scene, "fossil", 6, 3, 1.2, gold, fossil.x + fossil.nx * (fossil.w + 6), 2.2, fossil.z + fossil.nz * (fossil.w + 6));

  // TNT shack and boarded path, guide-sourced landmark.
  const tnt = along(track, "tnt");
  box(scene, "tnt", 4, 3, 4, wood, tnt.x + tnt.nx * 12, 1.5, tnt.z + tnt.nz * 12);
  box(scene, "boards", 0.3, 2.4, 5, wood, tnt.x - tnt.nx * (tnt.w + 2), 1.2, tnt.z - tnt.nz * (tnt.w + 2));

  // Wooden sidewalk shortcut after the cave.
  const walk = along(track, "sidewalk");
  box(scene, "sidewalk", 3.2, 0.35, 22, wood, walk.x - walk.nx * (walk.w + 1.2), walk.y + 0.4, walk.z - walk.nz * (walk.w + 1.2), Math.atan2(walk.tx, walk.tz));
}

function placeShortcut(scene, track, rock, wood) {
  const warp = along(track, "warp3");
  const pile = BABYLON.MeshBuilder.CreateSphere("rubble", {diameter: 7, segments: 6}, scene);
  pile.material = rock;
  pile.position.set(warp.x + warp.nx * (warp.w + 6), 1.6, warp.z + warp.nz * (warp.w + 6));
  pile.scaling.y = 0.55;
  const ramp = box(scene, "ramp", 6, 0.4, 12, wood, warp.x + warp.nx * (warp.w + 8), 1.2, warp.z + warp.nz * (warp.w + 10));
  ramp.rotation.x = -0.25;
  ramp.setEnabled(false);
  return {pile, ramp};
}

function placeCave(scene, track, rock, wood, green) {
  const caveSamples = track.samples.filter(s => s.cave);
  const roofs = [];
  for (let i = 0; i < caveSamples.length; i += 2) {
    const p = caveSamples[i];
    const roof = box(scene, "cave-roof", p.w * 2 + 4, 1.2, 6, rock, p.x, p.y + 6.2, p.z, Math.atan2(p.tx, p.tz));
    const wallL = box(scene, "cave-l", 1.4, 6, 6, rock, p.x + p.nx * (p.w + 1.4), p.y + 3, p.z + p.nz * (p.w + 1.4));
    const wallR = box(scene, "cave-r", 1.4, 6, 6, rock, p.x - p.nx * (p.w + 1.4), p.y + 3, p.z - p.nz * (p.w + 1.4));
    roofs.push(roof, wallL, wallR);
  }
  const mouth = along(track, "caveMouth");
  box(scene, "cave-frame", mouth.w * 2 + 2, 0.6, 1, wood, mouth.x, mouth.y + 5.4, mouth.z, Math.atan2(mouth.tx, mouth.tz));
  const column = along(track, "column");
  const stal = BABYLON.MeshBuilder.CreateCylinder("column", {height: 5, diameterTop: 0.6, diameterBottom: 1.8, tessellation: 6}, scene);
  stal.material = rock;
  stal.position.set(column.x + column.nx * 1.5, column.y + 2.5, column.z + column.nz * 1.5);
  caveSamples.forEach((p, i) => {
    if (i % 4) return;
    const lamp = BABYLON.MeshBuilder.CreateSphere("cave-lamp", {diameter: 0.55}, scene);
    lamp.material = green;
    lamp.position.set(p.x + p.nx * (p.w - 0.4), p.y + 3.4, p.z + p.nz * (p.w - 0.4));
    const glow = new BABYLON.PointLight("cave-glow", lamp.position.clone(), scene);
    glow.diffuse = new BABYLON.Color3(0.35, 0.95, 0.55);
    glow.intensity = 0.55;
    glow.range = 16;
  });
  return {samples: caveSamples};
}

export function buildKartMesh(scene, color) {
  const B = BABYLON;
  const root = new B.TransformNode("kart", scene);
  const bodyMat = new B.StandardMaterial("kart-body", scene);
  bodyMat.diffuseColor = B.Color3.FromHexString(color);
  const dark = new B.StandardMaterial("kart-dark", scene);
  dark.diffuseColor = B.Color3.FromHexString("#2a211c");
  const body = B.MeshBuilder.CreateBox("body", {width: 1.55, height: 0.28, depth: 2.35}, scene);
  body.material = bodyMat;
  body.parent = root;
  body.position.y = 0.42;
  const sideL = B.MeshBuilder.CreateBox("side-l", {width: 0.12, height: 0.55, depth: 2.35}, scene);
  const sideR = sideL.clone("side-r");
  const nose = B.MeshBuilder.CreateBox("nose", {width: 1.55, height: 0.5, depth: 0.12}, scene);
  const tail = nose.clone("tail");
  for (const part of [sideL, sideR, nose, tail]) {
    part.material = bodyMat;
    part.parent = root;
  }
  sideL.position.set(-0.74, 0.72, 0);
  sideR.position.set(0.74, 0.72, 0);
  nose.position.set(0, 0.68, 1.12);
  tail.position.set(0, 0.68, -1.12);
  const seat = B.MeshBuilder.CreateBox("seat", {width: 0.9, height: 0.22, depth: 0.7}, scene);
  seat.material = dark;
  seat.parent = root;
  seat.position.set(0, 0.62, -0.2);
  for (const [x, z] of [[-0.85, 0.7], [0.85, 0.7], [-0.85, -0.7], [0.85, -0.7]]) {
    const wheel = B.MeshBuilder.CreateCylinder("wheel", {height: 0.28, diameter: 0.7, tessellation: 8}, scene);
    wheel.material = dark;
    wheel.parent = root;
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.35, z);
  }
  const seatNode = new B.TransformNode("seat-node", scene);
  seatNode.parent = root;
  seatNode.position.set(0, 0.7, -0.1);
  return {root, seatNode};
}
