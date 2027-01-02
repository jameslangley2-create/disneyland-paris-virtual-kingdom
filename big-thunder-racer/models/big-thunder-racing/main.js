import {buildTrack} from "./track.js";
import {buildWorld, buildKartMesh, buildRivalDriver} from "./world.js";
import {createKart, stepKart, hitKart, rankKarts, medalFor, snapshot, ITEMS} from "./kart.js";
import {stepAi, driveAi} from "./ai.js";
import {loadDriverStudio, readGuestLook, seatGuest, poseDriver} from "./driver.js";
import {createAudio} from "./audio.js";
import {openRaceChannel, makePeerId, cleanRoom, cleanRacerLabel, cleanPeerId, cleanStart} from "./net.js";

const RIVALS = [
  {name: "Red", color: "#c4332a", hat: "#3a2418", skin: "#c9845a", pants: "#3a2a22", bandana: "#f0d7a2", brim: 0.7, crown: 0.26},
  {name: "Hank", color: "#2a2622", hat: "#2c241c", skin: "#e0b089", pants: "#2c3a55", bandana: "#d9e4f0", brim: 0.62, crown: 0.2},
  {name: "Nell", color: "#1f7a4a", hat: "#d8c39a", skin: "#f0c7a4", pants: "#5a4030", bandana: "#f2c14e", brim: 0.74, crown: 0.18},
  {name: "Cody", color: "#8a241c", hat: "#1c1a18", skin: "#8d5a3c", pants: "#243044", bandana: "#e7e0d2", brim: 0.58, crown: 0.28},
  {name: "Mae", color: "#0f4f38", hat: "#5a3a22", skin: "#d7a07a", pants: "#4a3040", bandana: "#f0b4c8", brim: 0.68, crown: 0.22}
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
  audio.unlock();
  const look = readGuestLook();
  const studioPack = await loadDriverStudio();
  const roomCode = cleanRoom(params.get("room"));
  const peerId = makePeerId();
  const net = roomCode ? await openRaceChannel(roomCode, {id: peerId, name: "Guest", look}) : null;

  const race = {phase: net ? "lobby" : "count", time: 0, count: 3.2, warpsOpen: false, online: !!net};
  const karts = [];
  const views = [];
  const remoteInputs = new Map();
  const buffers = new Map();

  RIVALS.forEach((rival, i) => {
    const spawned = spawn("ai" + i, rival.name, "ai", rival.color, i, rival);
    karts.push(spawned.kart);
    views.push(spawned);
  });
  const player = spawn(net ? peerId : "you", "You", "player", "#1a1a1a", 4, "#c4a574");
  karts.push(player.kart);
  views.push(player);

  const guest = seatGuest(scene, player.mesh.seatNode, look, studioPack);
  const remoteLooks = new Map();
  const pickups = placePickups(scene, track);
  const shots = [];
  const mines = [];

  const hud = buildHud(root, roomCode);
  const input = bindInput(hud);
  if (net) wireLobby(hud, net, race);

  if (params.get("shot") === "race" || params.get("shot") === "boost") teleport(player.kart, track, 0.46);
  if (params.get("shot") === "cave") teleport(player.kart, track, 0.74);
  if (params.get("shot") === "canyon") {
    const canyon = track.samples.find(s => s.tag === "arch") || track.samples.find(s => s.tag === "canyon");
    teleport(player.kart, track, Math.max(0, canyon.s / track.length - 0.012));
  }
  if (params.get("shot") === "race" || params.get("shot") === "boost" || params.get("shot") === "cave" || params.get("shot") === "bridge" || params.get("shot") === "canyon") {
    race.phase = "race";
    race.count = 0;
    audio.start();
  }
  if (params.get("shot") === "bridge") {
    const bridge = track.samples.find(s => s.tag === "falls") || track.samples.find(s => s.tag === "bridge");
    teleport(player.kart, track, bridge.s / track.length);
  }
  if (params.get("shot") === "cave") {
    const cave = track.samples.find(s => s.tag === "cave");
    teleport(player.kart, track, cave.s / track.length);
  }
  if (params.get("shot") === "results") {
    race.phase = "results";
    race.time = 214;
    karts.forEach((k, i) => {
      k.finished = true;
      k.finishTime = k.kind === "player" ? 214 : 220 + i * 3;
      k.lap = 3;
      k.checkpoint = 24;
    });
  }

  let last = performance.now();
  let sendClock = 0;
  let snapClock = 0;
  let countArmed = false;
  let lastLap = player.kart.lap;
  let bumpCool = 0;
  let finishCued = false;
  let lastPlace = player.kart.place;
  let boostHeld = false;
  for (const view of views) view.smoke = makeSmoke(scene, compact);
  engine.runRenderLoop(() => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tick(dt);
    scene.render();
  });
  if (!compact) {
    const shadows = new B.ShadowGenerator(1024, world.sun);
    shadows.useBlurExponentialShadowMap = true;
    shadows.blurKernel = 8;
    for (const view of views) {
      view.mesh.root.getChildMeshes().forEach(mesh => shadows.addShadowCaster(mesh, false));
    }
    scene.meshes.forEach(mesh => {
      if (mesh.name === "ground" || mesh.name === "road") mesh.receiveShadows = true;
    });
  }
  addEventListener("resize", () => engine.resize());
  window.raceReady = true;
  window.raceShot = () => ({
    phase: race.phase,
    place: player.kart.place,
    lap: player.kart.lap,
    tag: track.nearest(player.kart.x, player.kart.z, player.kart.hint).sample.tag,
    peers: net ? net.peers().length : 0,
    host: net ? net.isHost() : false,
    remotes: views.filter(v => v.kart.kind === "remote").length,
    music: audio.status()
  });

  function spawn(id, name, kind, color, slot, look) {
    const start = track.at(track.length - 8 - slot * 4.2);
    const lane = (slot % 2 ? 1 : -1) * 1.8;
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
    let rider = null;
    if (kind !== "player") {
      rider = buildRivalDriver(scene, color, look?.hat || "#3a2418", look || {});
      rider.parent = mesh.seatNode;
      rider.position.y = 0.05;
      rider.scaling.setAll(1.05);
    }
    return {kart, mesh, rider, rig: null};
  }

  function tick(dt) {
    if (net) syncLobby();
    if (race.phase === "count") {
      if (!countArmed) {
        countArmed = true;
        audio.unlock();
        audio.blip("count");
      }
      const before = race.count;
      race.count -= dt;
      if (before > 2.2 && race.count <= 2.2) audio.blip("count");
      if (before > 1.2 && race.count <= 1.2) audio.blip("count");
      if (before > 0.2 && race.count <= 0.2) {
        audio.blip("go");
        audio.start();
      }
      if (race.count <= 0) race.phase = "race";
    }
    if (race.phase === "race") race.time += dt;

    const playerInput = readPlayerInput(input, params);
    const host = !net || net.isHost();
    if (net) {
      sendClock += dt;
      if (sendClock > 0.05) {
        sendClock = 0;
        net.sendInput(playerInput);
      }
      for (const packet of net.drainInputs()) remoteInputs.set(packet.id, packet);
      for (const snap of net.drainSnaps()) pushSnap(snap);
    }

    if (race.phase === "race" && host) {
      stepKart(player.kart, playerInput, dt, track, race);
      for (const view of views) {
        if (view.kart.kind === "remote") {
          const packet = remoteInputs.get(view.kart.id) || {throttle: 1, brake: 0, steer: 0, hop: false, fire: false};
          stepKart(view.kart, packet, dt, track, race);
        } else if (view.kart.kind === "ai") {
          stepAi(view.kart, track, karts, dt, race);
        }
      }
    } else if (race.phase === "race" && net && !host) {
      stepKart(player.kart, playerInput, dt, track, race);
      applyInterpolation();
      reconcile(player.kart);
    }

    if (race.phase === "race" && host) {
      collect(player.kart);
      for (const kart of karts) if (kart.kind !== "player") collect(kart);
      fireWeapons(dt);
      bumpKarts();
      if (player.kart.warps >= 3 && !race.warpsOpen) openWarps();
    }
    rankKarts(karts, track);
    for (const view of views) syncView(view, dt);
    poseDriver(guest, dt, player.kart);
    for (const rig of remoteLooks.values()) poseDriver(rig.rig, dt, rig.kart);
    if (params.get("shot") === "boost") player.kart.boost = 2;
    followCamera(dt);
    const near = track.nearest(player.kart.x, player.kart.z, player.kart.hint);
    world.setCave(!!near.sample.cave);
    world.update?.(dt);
    for (const coin of pickups.coins) {
      if (!coin.taken) coin.mesh.rotation.y += dt * 2.4;
    }
    world.dust.emitter = new B.Vector3(player.kart.x - Math.sin(player.kart.yaw) * 1.4, player.kart.y + 0.25, player.kart.z - Math.cos(player.kart.yaw) * 1.4);
    world.dust.emitRate = race.phase === "race" && player.kart.speed > 6 ? (compact ? 18 : 34) : 0;
    if (world.sparks) {
      world.sparks.emitter = new B.Vector3(player.kart.x, player.kart.y + 0.2, player.kart.z);
      world.sparks.emitRate = race.phase === "race" && player.kart.drift > 0 ? (compact ? 18 : 36) : 0;
    }
    audio.drive(player.kart.speed, player.kart.drift > 0, playerInput.throttle);
    bumpCool = Math.max(0, bumpCool - dt);
    if (player.kart.bump && bumpCool <= 0) {
      bumpCool = 0.28;
      audio.blip("wall");
    }
    if (player.kart.lap > lastLap && !player.kart.finished) {
      lastLap = player.kart.lap;
      audio.blip("lap");
    }
    if (player.kart.boost > 0 && !boostHeld) audio.blip("whistle");
    boostHeld = player.kart.boost > 0;
    if (race.phase === "race" && player.kart.place < lastPlace) audio.blip("whistle");
    lastPlace = player.kart.place;
    if (player.kart.finished && !finishCued) {
      finishCued = true;
      audio.blip("finish");
      audio.fadeOut();
    }
    drawHud(hud, race, player.kart, karts, track, net);
    if (net && host && race.phase === "race") {
      snapClock += dt;
      if (snapClock > 0.066) {
        snapClock = 0;
        net.sendSnap({
          t: race.time,
          phase: race.phase,
          warpsOpen: race.warpsOpen,
          karts: karts.map(snapshot)
        });
      }
    }
    if (race.phase === "race" && player.kart.finished) race.phase = "results";
    if (params.get("shot") === "results") {
      race.phase = "results";
      if (!finishCued) {
        finishCued = true;
        audio.fadeOut();
      }
    }
  }

  function syncLobby() {
    const start = net.takeStart();
    if (start && race.phase === "lobby") beginOnline(start);
    const lobby = hud.querySelector("#lobby");
    if (!lobby) return;
    if (race.phase !== "lobby") {
      lobby.hidden = true;
      return;
    }
    lobby.hidden = false;
    const peers = net.peers();
    renderPeerList(lobby.querySelector("#peers"), peers, net.id);
    const startBtn = lobby.querySelector("#start-room");
    startBtn.hidden = !net.isHost();
    startBtn.disabled = peers.length < 2;
    lobby.querySelector("#lobby-note").textContent = net.isHost()
      ? (peers.length < 2 ? "Waiting for another racer. Share this room code." : "You are the host. Start when everyone is here.")
      : "Waiting for the host to start.";
  }

  function beginOnline(start) {
    const clean = cleanStart(start);
    if (!clean) return;
    const humans = clean.peers;
    humans.forEach((peer, index) => {
      const peerId = cleanPeerId(peer?.id);
      if (!peerId || peerId === net.id) return;
      const rival = views.find(v => v.kart.kind === "ai");
      if (!rival) return;
      rival.kart.kind = "remote";
      rival.kart.id = peerId;
      rival.kart.name = cleanRacerLabel(peer.name, "Racer " + (index + 1));
      if (peer.look && typeof peer.look === "object" && studioPack) {
        try {
          rival.rig = seatGuest(scene, rival.mesh.seatNode, peer.look, studioPack);
          if (rival.rider) rival.rider.setEnabled(false);
          remoteLooks.set(peerId, {rig: rival.rig, kart: rival.kart});
        } catch (error) {
          console.warn("Remote guest skipped", error);
        }
      }
    });
    race.phase = "count";
    race.count = 3.2;
    race.time = 0;
  }

  function pushSnap(snap) {
    if (!snap?.karts) return;
    const now = performance.now();
    for (const row of snap.karts) {
      const id = cleanPeerId(row.id) || (/^(you|ai[0-9])$/.test(row.id) ? row.id : "");
      if (!id) continue;
      const list = buffers.get(id) || [];
      list.push({at: now, row});
      while (list.length > 8) list.shift();
      buffers.set(id, list);
    }
    if (snap.warpsOpen) openWarps();
    if (snap.phase === "race" && race.phase === "count") {
      race.phase = "race";
      audio.blip("go");
      audio.start();
    }
    race.time = snap.t ?? race.time;
  }

  function applyInterpolation() {
    const renderAt = performance.now() - 100;
    for (const view of views) {
      if (view.kart.kind === "player") continue;
      const list = buffers.get(view.kart.id);
      if (!list || list.length < 2) continue;
      let a = list[0], b = list[list.length - 1];
      for (let i = 0; i < list.length - 1; i++) {
        if (list[i].at <= renderAt && list[i + 1].at >= renderAt) {
          a = list[i];
          b = list[i + 1];
          break;
        }
      }
      const span = Math.max(1, b.at - a.at);
      const t = Math.max(0, Math.min(1, (renderAt - a.at) / span));
      const kart = view.kart;
      kart.x = a.row.x + (b.row.x - a.row.x) * t;
      kart.y = a.row.y + (b.row.y - a.row.y) * t;
      kart.z = a.row.z + (b.row.z - a.row.z) * t;
      kart.yaw = lerpAngle(a.row.yaw, b.row.yaw, t);
      kart.speed = b.row.speed;
      kart.lap = b.row.lap;
      kart.coins = b.row.coins;
      kart.item = b.row.item;
      kart.finished = b.row.finished;
      kart.finishTime = b.row.finishTime;
      kart.progress = b.row.progress;
    }
  }

  function reconcile(kart) {
    const list = buffers.get(kart.id) || buffers.get("you");
    const latest = list?.[list.length - 1]?.row;
    if (!latest) return;
    kart.lap = latest.lap;
    kart.coins = latest.coins;
    kart.finished = latest.finished;
    kart.finishTime = latest.finishTime;
    const err = Math.hypot(kart.x - latest.x, kart.z - latest.z);
    if (err > 1.6) {
      kart.x += (latest.x - kart.x) * 0.35;
      kart.z += (latest.z - kart.z) * 0.35;
      kart.yaw = lerpAngle(kart.yaw, latest.yaw, 0.35);
    }
  }

  function openWarps() {
    race.warpsOpen = true;
    world.rubble.pile.setEnabled(false);
    world.rubble.ramp.setEnabled(true);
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
          kart.item = rollItem(kart.place, karts.length);
          kart.itemCount = kart.item === "acorn" ? 3 : 1;
          if (kart.kind === "player") audio.blip("pop");
        }
      }
    }
    for (const warp of pickups.warps) {
      if (warp.takenBy.has(kart.id)) continue;
      if (Math.hypot(kart.x - warp.x, kart.z - warp.z) < 3.2) {
        warp.takenBy.add(kart.id);
        kart.warps++;
        kart.boost = Math.max(kart.boost, 0.4);
        if (kart.kind === "player") audio.blip("boost");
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
      if (kart.kind === "player") audio.blip(item === "turbo" ? "boost" : "launch");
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
          audio.blip("hit");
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
          audio.blip("hit");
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
    view.mesh.root.rotation.z = k.drift > 0 ? -k.driftDir * 0.16 : -k.steer * 0.04;
    view.mesh.root.scaling.setAll(k.frog > 0 ? 0.7 : 1);
    if (!view.blob) {
      const blob = B.MeshBuilder.CreateDisc("blob", {radius: 1.15, tessellation: 12}, scene);
      const blobMat = new B.StandardMaterial("blob", scene);
      blobMat.diffuseColor = new B.Color3(0.08, 0.04, 0.02);
      blobMat.alpha = 0.38;
      blobMat.specularColor = B.Color3.Black();
      blob.material = blobMat;
      blob.rotation.x = Math.PI / 2;
      blob.isPickable = false;
      view.blob = blob;
    }
    view.blob.position.set(k.x, k.y + 0.04, k.z);
    if (view.mesh.flames) {
      const lit = k.boost > 0;
      view.mesh.flames.forEach((flame, i) => {
        flame.setEnabled(lit);
        flame.scaling.y = lit ? 0.8 + Math.sin(performance.now() / 60 + i) * 0.25 : 1;
      });
    }
    if (view.mesh.wheelSteer) view.mesh.wheelSteer.rotation.z = -(k.steer || 0) * 0.6;
    if (view.mesh.wheels) {
      view.wheelAngle = (view.wheelAngle || 0) + k.speed * dt * 1.8;
      view.mesh.wheels.forEach(wheel => { wheel.rotation.x = view.wheelAngle; });
    }
    if (view.mesh.rods) {
      const angle = view.wheelAngle || 0;
      const throwY = Math.sin(angle) * 0.16;
      const throwZ = Math.cos(angle) * 0.1;
      view.mesh.rods.forEach(rod => {
        rod.position.y = 0.51 + throwY;
        rod.position.z = 0.08 + throwZ;
      });
    }
    if (view.smoke && view.mesh.stack) {
      const stack = view.mesh.stack.getAbsolutePosition();
      view.smoke.emitter = stack;
      const puff = k.boost > 0 ? (compact ? 22 : 40) : (Math.abs(k.speed) > 1 ? (compact ? 8 : 14) : 6);
      view.smoke.emitRate = puff;
    }
    if (view.rider && k.finished) view.rider.rotation.y = Math.sin(performance.now() / 180) * 0.4;
  }

  function followCamera(dt) {
    const k = player.kart;
    const gridView = race.phase === "count" || race.phase === "lobby" || params.get("shot") === "grid";
    const caveView = params.get("shot") === "cave";
    const bridgeView = params.get("shot") === "bridge";
    const finishView = race.phase === "results" || player.kart.finished;
    const boostPull = k.boost > 0 ? 1.1 : 0;
    const back = (finishView ? 9.2 : gridView ? (compact ? 11.2 : 10.2) : caveView ? 4.6 : bridgeView ? 9.4 : (compact ? 11.4 : 10.4)) + boostPull;
    const height = finishView ? 4.4 : gridView ? (compact ? 4.3 : 3.9) : caveView ? 2.2 : bridgeView ? 5.6 : (compact ? 4.8 : 4.5);
    const tx = k.x - Math.sin(k.yaw) * back;
    const tz = k.z - Math.cos(k.yaw) * back;
    const ty = k.y + height;
    const blend = (gridView || params.get("shot")) ? 1 : Math.min(1, dt * 6);
    camera.position.x += (tx - camera.position.x) * blend;
    camera.position.y += (ty - camera.position.y) * blend;
    camera.position.z += (tz - camera.position.z) * blend;
    const look = gridView ? 18 : caveView ? 10 : 11;
    camera.setTarget(new B.Vector3(k.x + Math.sin(k.yaw) * look, k.y + (gridView ? 1.7 : bridgeView ? 0.2 : 1.15), k.z + Math.cos(k.yaw) * look));
    camera.fov = gridView ? 0.88 : (k.boost > 0 ? 1.02 : 0.92);
  }
}

function wireLobby(hud, net, race) {
  const button = hud.querySelector("#start-room");
  button.onclick = () => {
    if (!net.isHost() || net.peers().length < 2) return;
    net.sendStart({peers: net.peers().map(peer => ({id: peer.id, name: peer.name, look: peer.look, at: peer.at})), at: Date.now()});
    race.phase = "lobby";
  };
}

function lerpAngle(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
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
  for (let i = 0; i < 36; i++) {
    const p = track.at((i + 0.5) / 36 * track.length);
    const onBridge = p.tag === "bridge" || p.tag === "falls";
    const mesh = B.MeshBuilder.CreateCylinder("coin", {height: 0.16, diameter: onBridge ? 1.15 : 0.7, tessellation: 12}, scene);
    mesh.material = coinMat;
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(p.x, p.y + 1.2, p.z);
    coins.push({x: p.x, y: p.y, z: p.z, mesh, taken: false});
  }
  coinMat.emissiveColor = B.Color3.FromHexString("#c4922a");
  for (const sample of track.samples) {
    if (sample.tag !== "bridge" && sample.tag !== "falls") continue;
    if (coins.some(coin => Math.hypot(coin.x - sample.x, coin.z - sample.z) < 3.2)) continue;
    const mesh = B.MeshBuilder.CreateCylinder("bridge-coin", {height: 0.16, diameter: 1.15, tessellation: 12}, scene);
    mesh.material = coinMat;
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(sample.x, sample.y + 1.25, sample.z);
    coins.push({x: sample.x, y: sample.y, z: sample.z, mesh, taken: false});
  }
  const balloonColors = ["#3cb44a", "#d23b3b", "#e0c040"];
  [0.34, 0.62, 0.86].forEach((t, group) => {
    balloonColors.forEach((color, i) => {
      const p = track.at(track.length * t);
      const mesh = B.MeshBuilder.CreateSphere("balloon", {diameter: 1.35, segments: 8}, scene);
      const m = new B.StandardMaterial("balloon", scene);
      m.diffuseColor = B.Color3.FromHexString(color);
      mesh.material = m;
      const lat = (i - 1) * 2.2;
      mesh.position.set(p.x + p.nx * lat, p.y + 2.3, p.z + p.nz * lat);
      items.push({x: mesh.position.x, z: mesh.position.z, mesh, cool: 0, group});
    });
  });
  ["warp1", "mine", "crystal"].forEach(tag => {
    const p = track.samples.find(s => s.tag === tag);
    const ring = B.MeshBuilder.CreateTorus("warp", {diameter: 5.2, thickness: 0.28, tessellation: 18}, scene);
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

function hudNode(tag, id, text) {
  const node = document.createElement(tag);
  if (id) node.id = id;
  if (text != null) node.textContent = text;
  return node;
}

function buildHud(root, roomCode) {
  const hud = hudNode("div", "hud");
  const top = hudNode("div");
  top.className = "top";
  top.append(hudNode("div", "place", "1ST"), hudNode("div", "lap", "LAP 1/3"), hudNode("div", "clock", "0:00.0"));
  const stats = hudNode("div");
  stats.className = "stats";
  stats.append(hudNode("span", "coins", "COINS x 0"), hudNode("span", "item", "ITEM x 0"));
  const touch = hudNode("div", "touch");
  const stick = hudNode("div", "stick");
  stick.setAttribute("aria-label", "Steer");
  const pads = hudNode("div");
  pads.className = "pads";
  for (const [act, label] of [["hop", "HOP"], ["fire", "ITEM"], ["brake", "BRAKE"], ["gas", "GO"]]) {
    const button = hudNode("button", "", label);
    button.type = "button";
    button.dataset.act = act;
    pads.appendChild(button);
  }
  touch.append(stick, pads);
  const lobby = hudNode("div", "lobby");
  lobby.hidden = !roomCode;
  const roomTitle = hudNode("h2", "", roomCode ? "Room " + roomCode : "Room");
  lobby.append(roomTitle, hudNode("p", "lobby-note", "Connecting…"), hudNode("ul", "peers"));
  const startRoom = hudNode("button", "start-room", "Start race");
  startRoom.type = "button";
  lobby.appendChild(startRoom);
  const map = hudNode("canvas", "map");
  map.width = 140;
  map.height = 140;
  const results = hudNode("div", "results");
  results.hidden = true;
  hud.append(
    hudNode("div", "portraits"),
    top,
    hudNode("div", "banner"),
    map,
    stats,
    touch,
    lobby,
    results,
    hudNode("p", "help", "Arrows or WASD drive. Space hops and drifts. E fires. Phone: stick and buttons. Add ?room=CODE for 2 to 4 players.")
  );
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
  if (["grid", "race", "boost", "cave", "bridge", "canyon"].includes(params.get("shot"))) {
    return {throttle: 0, brake: 1, steer: 0, hop: false, fire: false, seq: 0};
  }
  return {throttle, brake, steer, hop, fire, seq: (readPlayerInput.seq = (readPlayerInput.seq || 0) + 1)};
}

function drawHud(hud, race, player, karts, track, net) {
  const place = ["", "1ST", "2ND", "3RD", "4TH", "5TH", "6TH"][player.place] || player.place;
  hud.querySelector("#place").textContent = place;
  hud.querySelector("#lap").textContent = "LAP " + Math.min(3, player.lap) + "/3";
  hud.querySelector("#clock").textContent = formatTime(race.time);
  hud.querySelector("#coins").textContent = "COINS x " + player.coins;
  hud.querySelector("#item").textContent = "ITEM x " + (player.item ? player.itemCount : 0);
  drawPortraits(hud.querySelector("#portraits"), karts, player);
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
    results.replaceChildren();
    const title = document.createElement("h2");
    title.textContent = medal.label;
    const line = document.createElement("p");
    line.textContent = place + " · " + formatTime(player.finishTime || race.time);
    const coins = document.createElement("p");
    coins.textContent = medal.coins + " coins";
    const note = document.createElement("p");
    note.className = "note";
    note.textContent = "Shown only. This demo does not change the park wallet.";
    const podium = document.createElement("div");
    podium.className = "podium";
    [1, 0, 2].forEach(slot => {
      const kart = order[slot];
      if (!kart) return;
      const step = document.createElement("div");
      step.className = "podium-step place-" + (slot + 1);
      const rank = document.createElement("b");
      rank.textContent = String(slot + 1);
      const name = document.createElement("span");
      name.textContent = cleanRacerLabel(kart.name, "Racer " + (slot + 1));
      step.append(rank, name);
      podium.appendChild(step);
    });
    const list = document.createElement("ol");
    order.forEach((kart, index) => {
      const item = document.createElement("li");
      const label = cleanRacerLabel(kart.name, "Racer " + (index + 1));
      item.textContent = label + " · " + (kart.finished ? formatTime(kart.finishTime) : "racing");
      list.appendChild(item);
    });
    const again = document.createElement("button");
    again.type = "button";
    again.id = "again";
    again.textContent = "Race again";
    again.onclick = () => location.reload();
    results.append(title, line, coins, note, podium, list, again);
  } else results.hidden = true;
  void net;
}

function drawPortraits(root, karts, player) {
  if (!root) return;
  const order = [...karts].sort((a, b) => a.place - b.place).slice(0, 4);
  const key = order.map(k => k.id + k.place).join("|");
  if (root.dataset.key === key) return;
  root.dataset.key = key;
  root.replaceChildren();
  order.forEach((kart, index) => {
    const face = document.createElement("div");
    face.className = kart === player ? "face mine" : "face";
    face.style.setProperty("--kart", /^#[0-9a-fA-F]{6}$/.test(kart.color) ? kart.color : "#c4a574");
    const mark = document.createElement("i");
    const place = document.createElement("b");
    place.textContent = String(kart.place);
    const name = document.createElement("span");
    name.textContent = cleanRacerLabel(kart.name, "Racer " + (index + 1));
    face.append(mark, place, name);
    root.appendChild(face);
  });
}

function renderPeerList(list, peers, selfId) {
  if (!list) return;
  list.replaceChildren();
  if (!peers.length) {
    const item = document.createElement("li");
    item.textContent = "Connecting…";
    list.appendChild(item);
    return;
  }
  peers.forEach((peer, index) => {
    const item = document.createElement("li");
    item.textContent = peer.id === selfId ? "You" : cleanRacerLabel(peer.name, "Racer " + (index + 1));
    list.appendChild(item);
  });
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

function makeSmoke(scene, compact) {
  const ps = new BABYLON.ParticleSystem("loco-smoke", compact ? 12 : 24, scene);
  const tex = new BABYLON.DynamicTexture("smoke-tex", {width: 32, height: 32}, scene, false);
  const ctx = tex.getContext();
  const glow = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
  glow.addColorStop(0, "rgba(230,230,230,0.8)");
  glow.addColorStop(1, "rgba(180,180,180,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 32, 32);
  tex.update();
  ps.particleTexture = tex;
  ps.emitter = new BABYLON.Vector3(0, 2, 0);
  ps.minSize = 0.22;
  ps.maxSize = 0.62;
  ps.minLifeTime = 0.55;
  ps.maxLifeTime = 1.15;
  ps.emitRate = 6;
  ps.direction1 = new BABYLON.Vector3(-0.25, 1.4, -0.35);
  ps.direction2 = new BABYLON.Vector3(0.25, 2.6, 0.15);
  ps.color1 = new BABYLON.Color4(0.9, 0.9, 0.88, 0.7);
  ps.color2 = new BABYLON.Color4(0.62, 0.62, 0.6, 0.15);
  ps.gravity = new BABYLON.Vector3(0, 0.55, 0);
  ps.start();
  return ps;
}

function rollItem(place, total) {
  const back = place >= Math.max(3, total - 2);
  const lead = place <= 2;
  const bag = back
    ? ["turbo", "star", "rocket", "homing", "frog", "turbo"]
    : lead
      ? ["acorn", "teacup", "frog", "acorn", "homing", "teacup"]
      : ITEMS;
  return bag[(Math.random() * bag.length) | 0];
}

function formatTime(t) {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return m + ":" + s.toFixed(1).padStart(4, "0");
}
