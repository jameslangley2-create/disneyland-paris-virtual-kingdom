import {buildTrack} from "./track.js";
import {buildWorld, buildKartMesh} from "./world.js";
import {createKart, stepKart, hitKart, rankKarts, medalFor, snapshot, ITEMS} from "./kart.js";
import {stepAi, driveAi} from "./ai.js";
import {loadDriverStudio, readGuestLook, seatGuest, poseDriver} from "./driver.js";
import {createAudio} from "./audio.js";
import {openRaceChannel} from "./net.js";

const RIVALS = [
  {name: "Chip", color: "#c4452d"},
  {name: "Dale", color: "#d4892a"},
  {name: "Goofy", color: "#2f6f4e"},
  {name: "Donald", color: "#2c5f9e"},
  {name: "Daisy", color: "#8d3d78"}
];

export async function startRace(root) {
  const B = BABYLON;
  const params = new URLSearchParams(location.search);
  const compact = matchMedia("(pointer:coarse)").matches || innerWidth < 800;
  const canvas = document.createElement("canvas");
  canvas.id = "race-canvas";
  root.appendChild(canvas);
  const engine = new B.Engine(canvas, true, {preserveDrawingBuffer: true, stencil: false, antialias: !compact});
  const scene = new B.Scene(engine);
  const track = buildTrack();
  const world = buildWorld(scene, track, compact);
  const camera = new B.FreeCamera("chase", new B.Vector3(0, 6, -12), scene);
  camera.minZ = 0.2;
  camera.fov = 0.9;

  const audio = createAudio();
  const look = readGuestLook();
  const studioPack = await loadDriverStudio();

  const race = {phase: "grid", time: 0, count: 3.2, warpsOpen: false};
  const karts = [];
  const views = [];

  // Player starts mid-grid so the opening shot shows the pack ahead.
  RIVALS.forEach((rival, i) => {
    const spawned = spawn("ai" + i, rival.name, "ai", rival.color, i);
    karts.push(spawned.kart);
    views.push(spawned);
  });
  const player = spawn("you", "You", "player", "#3d6ea8", 4);
  karts.push(player.kart);
  views.push(player);

  const guest = seatGuest(scene, player.mesh.seatNode, look, studioPack);
  const pickups = placePickups(scene, track);
  const shots = [];
  const mines = [];

  const hud = buildHud(root);
  const input = bindInput(hud);
  const room = params.get("room");
  const net = room ? await openRaceChannel(room) : null;

  if (params.get("shot") === "race") teleport(player.kart, track, 0.42);
  if (params.get("shot") === "cave") teleport(player.kart, track, 0.68);
  if (params.get("shot") === "race" || params.get("shot") === "cave" || params.get("shot") === "bridge") {
    race.phase = "race";
    race.count = 0;
  }
  if (params.get("shot") === "bridge") {
    const bridge = track.samples.find(s => s.tag === "bridge");
    teleport(player.kart, track, bridge.s / track.length);
  }
  if (params.get("shot") === "results") {
    race.phase = "results";
    race.time = 96;
    karts.forEach((k, i) => {
      k.finished = true;
      k.finishTime = k.kind === "player" ? 96 : 100 + i * 2;
      k.lap = 3;
      k.checkpoint = 24;
    });
  } else {
    race.phase = "count";
  }

  let last = performance.now();
  engine.runRenderLoop(() => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tick(dt);
    scene.render();
  });
  addEventListener("resize", () => engine.resize());
  window.raceReady = true;
  window.raceShot = () => ({phase: race.phase, place: player.kart.place, lap: player.kart.lap, tag: track.nearest(player.kart.x, player.kart.z, player.kart.hint).sample.tag});

  function spawn(id, name, kind, color, slot) {
    const start = track.at(track.length - 6 - slot * 3.4);
    const lane = (slot % 2 ? 1 : -1) * 1.7;
    const kart = createKart({
      id, name, kind, color,
      x: start.x + start.nx * lane,
      y: start.y,
      z: start.z + start.nz * lane,
      yaw: Math.atan2(start.tx, start.tz),
      hint: start.index
    });
    kart.progress = start.s;
    const mesh = buildKartMesh(scene, color);
    return {kart, mesh, rig: null};
  }

  function tick(dt) {
    if (race.phase === "count") {
      race.count -= dt;
      if (race.count <= 0) {
        race.phase = "race";
        audio.start();
      }
    }
    if (race.phase === "race") race.time += dt;

    let playerInput = readPlayerInput(input, params);
    if (params.get("shot") === "race" || params.get("shot") === "cave") {
      playerInput = driveAi(player.kart, track, karts, dt, race);
    }
    if (race.phase === "race") stepKart(player.kart, playerInput, dt, track, race);
    for (const kart of karts) {
      if (kart.kind === "ai") stepAi(kart, track, karts, dt, race);
    }
    if (race.phase === "race") {
      collect(player.kart);
      for (const kart of karts) if (kart.kind === "ai") collect(kart);
      fireWeapons(dt);
      bumpKarts();
      if (player.kart.warps >= 3 && !race.warpsOpen) {
        race.warpsOpen = true;
        world.rubble.pile.setEnabled(false);
        world.rubble.ramp.setEnabled(true);
      }
    }
    rankKarts(karts, track);
    for (const view of views) syncView(view, dt);
    poseDriver(guest, dt, player.kart);
    followCamera(dt);
    drawHud(hud, race, player.kart, karts, track, pickups);
    if (net && race.phase === "race") {
      net.send({t: race.time, karts: karts.filter(k => k.kind === "player").map(snapshot)});
    }
    if (race.phase === "race" && player.kart.finished) race.phase = "results";
    if (params.get("shot") === "results") race.phase = "results";
  }

  function collect(kart) {
    for (const coin of pickups.coins) {
      if (coin.taken) continue;
      if (Math.hypot(kart.x - coin.x, kart.z - coin.z) < 2.2 && Math.abs(kart.y - coin.y) < 2.5) {
        coin.taken = true;
        coin.mesh.setEnabled(false);
        kart.coins = Math.min(10, kart.coins + 1);
        if (kart.kind === "player") audio.blip("coin");
      }
    }
    for (const box of pickups.items) {
      if (box.cool > 0) { box.cool -= 0.016; continue; }
      if (Math.hypot(kart.x - box.x, kart.z - box.z) < 2.4) {
        box.cool = 4;
        if (!kart.item) {
          kart.item = ITEMS[(Math.random() * ITEMS.length) | 0];
          kart.itemCount = kart.item === "acorn" ? 3 : 1;
          if (kart.kind === "player") audio.blip("item");
        }
      }
    }
    for (const warp of pickups.warps) {
      if (warp.takenBy.has(kart.id)) continue;
      if (Math.hypot(kart.x - warp.x, kart.z - warp.z) < 3.2) {
        warp.takenBy.add(kart.id);
        kart.warps++;
        kart.boost = Math.max(kart.boost, 0.4);
      }
    }
  }

  function fireWeapons(dt) {
    for (const kart of karts) {
      const pressed = kart.input.fire && !kart._fireHeld;
      kart._fireHeld = kart.input.fire;
      if (!pressed || !kart.item) continue;
      const item = kart.item;
      kart.itemCount--;
      if (kart.itemCount <= 0) kart.item = null;
      if (item === "turbo") kart.boost = 1.6;
      else if (item === "star") kart.invincible = 4;
      else if (item === "frog") {
        for (const other of karts) if (other !== kart) other.frog = 3.2;
      } else if (item === "teacup") {
        mines.push({x: kart.x - Math.sin(kart.yaw) * 3, z: kart.z - Math.cos(kart.yaw) * 3, owner: kart.id, life: 12});
      } else {
        shots.push({
          x: kart.x, z: kart.z, y: kart.y + 0.8,
          yaw: kart.yaw, life: item === "rocket" ? 2.4 : 1.6,
          owner: kart.id, homing: item === "homing" || item === "rocket"
        });
      }
      if (kart.kind === "player") audio.blip("item");
    }
    for (const shot of shots) {
      shot.life -= dt;
      if (shot.homing) {
        const target = karts.find(k => k.id !== shot.owner && !k.finished);
        if (target) shot.yaw = Math.atan2(target.x - shot.x, target.z - shot.z);
      }
      shot.x += Math.sin(shot.yaw) * 32 * dt;
      shot.z += Math.cos(shot.yaw) * 32 * dt;
      for (const kart of karts) {
        if (kart.id === shot.owner) continue;
        if (Math.hypot(kart.x - shot.x, kart.z - shot.z) < 1.8) {
          hitKart(kart);
          shot.life = 0;
          if (kart.kind === "player" || kart.kind === "ai") audio.blip("hit");
        }
      }
    }
    for (let i = shots.length - 1; i >= 0; i--) if (shots[i].life <= 0) shots.splice(i, 1);
    for (const mine of mines) {
      mine.life -= dt;
      for (const kart of karts) {
        if (kart.id === mine.owner) continue;
        if (Math.hypot(kart.x - mine.x, kart.z - mine.z) < 1.8) {
          hitKart(kart, 1.1);
          mine.life = 0;
        }
      }
    }
    for (let i = mines.length - 1; i >= 0; i--) if (mines[i].life <= 0) mines.splice(i, 1);
  }

  function bumpKarts() {
    for (let i = 0; i < karts.length; i++) {
      for (let j = i + 1; j < karts.length; j++) {
        const a = karts[i], b = karts[j];
        const dx = b.x - a.x, dz = b.z - a.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.01 && d < 2.1) {
          const push = (2.1 - d) * 0.5;
          a.x -= dx / d * push; a.z -= dz / d * push;
          b.x += dx / d * push; b.z += dz / d * push;
          if (a.invincible > 0) hitKart(b);
          if (b.invincible > 0) hitKart(a);
        }
      }
    }
  }

  function syncView(view, dt) {
    const k = view.kart;
    view.mesh.root.position.set(k.x, k.y, k.z);
    view.mesh.root.rotation.y = k.yaw;
    view.mesh.root.rotation.z = k.drift > 0 ? -k.driftDir * 0.12 : 0;
    if (k.frog > 0) view.mesh.root.scaling.setAll(0.7);
    else view.mesh.root.scaling.setAll(1);
  }

  function followCamera(dt) {
    const k = player.kart;
    const back = 7.6, height = 3.3;
    const tx = k.x - Math.sin(k.yaw) * back;
    const tz = k.z - Math.cos(k.yaw) * back;
    const ty = k.y + height;
    camera.position.x += (tx - camera.position.x) * Math.min(1, dt * 6);
    camera.position.y += (ty - camera.position.y) * Math.min(1, dt * 6);
    camera.position.z += (tz - camera.position.z) * Math.min(1, dt * 6);
    camera.setTarget(new B.Vector3(k.x + Math.sin(k.yaw) * 6, k.y + 1.4, k.z + Math.cos(k.yaw) * 6));
    camera.fov = k.boost > 0 ? 1.02 : 0.9;
    const inCave = track.nearest(k.x, k.z, k.hint).sample.cave;
    scene.fogDensity = inCave ? 0.02 : (compact ? 0.0045 : 0.0032);
  }
}

function teleport(kart, track, t) {
  const p = track.at(track.length * t);
  kart.x = p.x; kart.y = p.y; kart.z = p.z;
  kart.yaw = Math.atan2(p.tx, p.tz);
  kart.hint = p.index;
  kart.progress = p.s;
  kart.nextGate = Math.min(7, Math.floor(t * 8) + 1);
  kart.checkpoint = kart.nextGate - 1;
}

function placePickups(scene, track) {
  const B = BABYLON;
  const coins = [], items = [], warps = [];
  const coinMat = new B.StandardMaterial("coin", scene);
  coinMat.diffuseColor = B.Color3.FromHexString("#e2b33a");
  coinMat.emissiveColor = B.Color3.FromHexString("#6a4a10");
  for (let i = 0; i < 28; i++) {
    const p = track.at((i + 0.5) / 28 * track.length);
    const mesh = B.MeshBuilder.CreateCylinder("coin", {height: 0.12, diameter: 0.7, tessellation: 10}, scene);
    mesh.material = coinMat;
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(p.x, p.y + 1.1, p.z);
    coins.push({x: p.x, y: p.y, z: p.z, mesh, taken: false});
  }
  const balloonColors = ["#3cb44a", "#d23b3b", "#e0c040"];
  [0.34, 0.62, 0.86].forEach((t, group) => {
    balloonColors.forEach((color, i) => {
      const p = track.at(track.length * t);
      const mesh = B.MeshBuilder.CreateSphere("balloon", {diameter: 1.3, segments: 8}, scene);
      const m = new B.StandardMaterial("balloon", scene);
      m.diffuseColor = B.Color3.FromHexString(color);
      mesh.material = m;
      const lat = (i - 1) * 2.2;
      mesh.position.set(p.x + p.nx * lat, p.y + 2.2, p.z + p.nz * lat);
      items.push({x: mesh.position.x, z: mesh.position.z, mesh, cool: 0, group});
    });
  });
  ["warp1", "mine", "crystal"].forEach(tag => {
    const p = track.samples.find(s => s.tag === tag);
    const ring = B.MeshBuilder.CreateTorus("warp", {diameter: 5, thickness: 0.28, tessellation: 16}, scene);
    const m = new B.StandardMaterial("warp", scene);
    m.diffuseColor = B.Color3.FromHexString("#3aa0ff");
    m.emissiveColor = B.Color3.FromHexString("#1a4f9a");
    ring.material = m;
    ring.position.set(p.x, p.y + 2.6, p.z);
    ring.rotation.y = Math.atan2(p.tx, p.tz);
    warps.push({x: p.x, z: p.z, mesh: ring, takenBy: new Set()});
  });
  return {coins, items, warps};
}

function buildHud(root) {
  const hud = document.createElement("div");
  hud.id = "hud";
  hud.innerHTML = `
    <div class="top">
      <div id="place">1ST</div>
      <div id="lap">LAP 1/3</div>
      <div id="clock">0:00.0</div>
    </div>
    <div id="banner"></div>
    <canvas id="map" width="140" height="140"></canvas>
    <div class="stats"><span id="coins">COINS 0</span><span id="item">ITEM —</span></div>
    <div id="touch">
      <div id="stick" aria-label="Steer"></div>
      <div class="pads">
        <button type="button" data-act="hop">HOP</button>
        <button type="button" data-act="fire">ITEM</button>
        <button type="button" data-act="brake">BRAKE</button>
        <button type="button" data-act="gas">GO</button>
      </div>
    </div>
    <div id="results" hidden></div>
    <p id="help">Arrows or WASD drive. Space hops and drifts. E fires. Phone: stick and buttons.</p>`;
  root.appendChild(hud);
  return hud;
}

function bindInput(hud) {
  const keys = new Set();
  addEventListener("keydown", e => { keys.add(e.code); if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault(); });
  addEventListener("keyup", e => keys.delete(e.code));
  const touch = {steer: 0, gas: false, brake: false, hop: false, fire: false};
  const stick = hud.querySelector("#stick");
  const setStick = e => {
    const r = stick.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 2 - 1;
    touch.steer = Math.max(-1, Math.min(1, x));
  };
  stick.addEventListener("pointerdown", e => { stick.setPointerCapture(e.pointerId); setStick(e); });
  stick.addEventListener("pointermove", e => { if (stick.hasPointerCapture(e.pointerId)) setStick(e); });
  stick.addEventListener("pointerup", () => { touch.steer = 0; });
  hud.querySelectorAll("[data-act]").forEach(btn => {
    const act = btn.dataset.act;
    const on = e => { e.preventDefault(); touch[act === "gas" ? "gas" : act] = true; };
    const off = () => { touch[act === "gas" ? "gas" : act] = false; };
    btn.addEventListener("pointerdown", on);
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointerleave", off);
  });
  return {keys, touch};
}

function readPlayerInput(input, params) {
  const keys = input.keys;
  let steer = 0, throttle = 0, brake = 0, hop = false, fire = false;
  if (keys.has("ArrowLeft") || keys.has("KeyA")) steer -= 1;
  if (keys.has("ArrowRight") || keys.has("KeyD")) steer += 1;
  if (keys.has("ArrowUp") || keys.has("KeyW")) throttle = 1;
  if (keys.has("ArrowDown") || keys.has("KeyS")) brake = 1;
  if (keys.has("Space")) hop = true;
  if (keys.has("KeyE") || keys.has("KeyF")) fire = true;
  const pad = navigator.getGamepads?.()[0];
  if (pad) {
    if (Math.abs(pad.axes[0]) > 0.15) steer = pad.axes[0];
    if (pad.buttons[7]?.value > 0.2 || pad.buttons[0]?.pressed) throttle = Math.max(throttle, pad.buttons[7]?.value || 1);
    if (pad.buttons[6]?.pressed || pad.buttons[1]?.pressed) brake = 1;
    if (pad.buttons[2]?.pressed || pad.buttons[5]?.pressed) hop = true;
    if (pad.buttons[3]?.pressed || pad.buttons[4]?.pressed) fire = true;
  }
  if (input.touch.gas) throttle = 1;
  if (input.touch.brake) brake = 1;
  if (Math.abs(input.touch.steer) > 0.08) steer = input.touch.steer;
  if (input.touch.hop) hop = true;
  if (input.touch.fire) fire = true;
  if (params.get("shot") === "race" || params.get("shot") === "cave") {
    throttle = 1;
  }
  return {throttle, brake, steer, hop, fire, seq: (readPlayerInput.seq = (readPlayerInput.seq || 0) + 1)};
}

function drawHud(hud, race, player, karts, track, pickups) {
  const place = ["", "1ST", "2ND", "3RD", "4TH", "5TH", "6TH"][player.place] || player.place;
  hud.querySelector("#place").textContent = place;
  hud.querySelector("#lap").textContent = "LAP " + Math.min(3, player.lap) + "/3";
  hud.querySelector("#clock").textContent = formatTime(race.time);
  hud.querySelector("#coins").textContent = "COINS " + player.coins;
  hud.querySelector("#item").textContent = "ITEM " + (player.item ? player.item.toUpperCase() : "—");
  const banner = hud.querySelector("#banner");
  if (race.phase === "count") banner.textContent = race.count > 2.2 ? "3" : race.count > 1.2 ? "2" : race.count > 0.2 ? "1" : "GO";
  else if (race.phase === "race") banner.textContent = race.time < 0.8 ? "GO" : "";
  else banner.textContent = "";
  drawMap(hud.querySelector("#map"), track, karts, player);
  const results = hud.querySelector("#results");
  if (race.phase === "results") {
    const medal = medalFor(player.place);
    results.hidden = false;
    const order = [...karts].sort((a, b) => a.place - b.place);
    results.innerHTML = `<h2>${medal.label}</h2><p>${place} · ${formatTime(player.finishTime || race.time)}</p><p>${medal.coins} coins</p><p class="note">Shown only. This demo does not change the park wallet.</p><ol>${order.map(k => `<li>${k.name} · ${k.finished ? formatTime(k.finishTime) : "racing"}</li>`).join("")}</ol><button type="button" id="again">Race again</button>`;
    results.querySelector("#again").onclick = () => location.reload();
  } else results.hidden = true;
  void pickups;
}

function drawMap(canvas, track, karts, player) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, 140, 140);
  ctx.fillStyle = "rgba(20,10,8,0.45)";
  ctx.fillRect(0, 0, 140, 140);
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const p of track.samples) {
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
    minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
  }
  const span = Math.max(maxX - minX, maxZ - minZ) || 1;
  const map = (x, z) => [16 + (x - minX) / span * 108, 124 - (z - minZ) / span * 108];
  ctx.strokeStyle = "#f4efe6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  track.samples.forEach((p, i) => {
    const [x, y] = map(p.x, p.z);
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.stroke();
  for (const kart of karts) {
    const [x, y] = map(kart.x, kart.z);
    ctx.fillStyle = kart === player ? "#ffe08a" : kart.color;
    ctx.beginPath();
    ctx.arc(x, y, kart === player ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function formatTime(t) {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return m + ":" + s.toFixed(1).padStart(4, "0");
}
