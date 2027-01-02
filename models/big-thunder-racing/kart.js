// Arcade kart step. Inputs are the only thing a remote peer needs to send.

export const ITEMS = ["acorn", "homing", "rocket", "teacup", "turbo", "star", "frog"];

export function createKart(spec) {
  return {
    id: spec.id,
    name: spec.name,
    kind: spec.kind,
    color: spec.color,
    x: spec.x, y: spec.y, z: spec.z,
    yaw: spec.yaw,
    speed: 0, vy: 0,
    steer: 0,
    lap: 1, checkpoint: 0, nextGate: 1, progress: 0,
    coins: 0, item: null, itemCount: 0,
    drift: 0, driftDir: 0, boost: 0, hop: 0,
    stun: 0, invincible: 0, frog: 0,
    finished: false, finishTime: 0, bump: false,
    hint: spec.hint || 0,
    warps: 0,
    place: spec.place || 1,
    input: {throttle: 0, brake: 0, steer: 0, hop: false, fire: false, seq: 0}
  };
}

export function snapshot(kart) {
  return {
    id: kart.id, kind: kart.kind,
    input: {...kart.input},
    x: kart.x, y: kart.y, z: kart.z, yaw: kart.yaw, speed: kart.speed, vy: kart.vy,
    lap: kart.lap, checkpoint: kart.checkpoint, progress: kart.progress,
    coins: kart.coins, item: kart.item, finished: kart.finished, finishTime: kart.finishTime,
    drift: kart.drift, boost: kart.boost, stun: kart.stun, invincible: kart.invincible, frog: kart.frog
  };
}

function topSpeed(kart) {
  const coin = Math.min(10, kart.coins);
  let speed = 15.1 + coin * 0.24 + (coin >= 10 ? 2.2 : 0);
  if (kart.boost > 0) speed += 6.2;
  if (kart.frog > 0) speed *= 0.45;
  return speed;
}

export function stepKart(kart, input, dt, track, race) {
  kart.input = {
    throttle: clamp(input.throttle, 0, 1),
    brake: clamp(input.brake, 0, 1),
    steer: clamp(input.steer, -1, 1),
    hop: !!input.hop,
    fire: !!input.fire,
    seq: input.seq || 0
  };
  if (kart.finished) {
    kart.speed *= Math.max(0, 1 - dt * 1.4);
  }
  kart.stun = Math.max(0, kart.stun - dt);
  kart.invincible = Math.max(0, kart.invincible - dt);
  kart.frog = Math.max(0, kart.frog - dt);
  kart.boost = Math.max(0, kart.boost - dt);
  kart.hop = Math.max(0, kart.hop - dt);

  const near = track.nearest(kart.x, kart.z, kart.hint);
  kart.hint = near.index;
  const onSidewalk = near.sample.tag === "sidewalk" && near.lat < -(near.sample.w - 0.4) && near.lat > -(near.sample.w + 4.2);
  const onRamp = race.warpsOpen && near.sample.tag === "warp3" && near.lat > near.sample.w && near.lat < near.sample.w + 8;
  const onRoad = Math.abs(near.lat) < near.sample.w + 1.4 || onSidewalk || onRamp;
  const grip = kart.drift > 0 ? 0.045 : onRoad ? 0.16 : 0.07;

  if (kart.stun <= 0 && !kart.finished && race.phase === "race") {
    const want = kart.input.throttle;
    const max = topSpeed(kart) * (onRoad ? (onSidewalk || onRamp ? 1.06 : 1) : 0.62);
    if (want > 0) kart.speed += (max - kart.speed) * Math.min(1, dt * (kart.boost > 0 ? 3.2 : 1.7));
    else kart.speed += (0 - kart.speed) * Math.min(1, dt * 0.8);
    if (kart.input.brake > 0) kart.speed -= kart.input.brake * 28 * dt;
    if (kart.speed < 0) kart.speed = Math.max(kart.speed, -6);

    const hopPressed = kart.input.hop && !kart._hopHeld;
    kart._hopHeld = kart.input.hop;
    if (hopPressed && kart.y <= near.sample.y + 0.35) {
      kart.vy = 5.4;
      kart.hop = 0.28;
      if (Math.abs(kart.input.steer) > 0.25 && kart.speed > 8) {
        kart.drift = 0.01;
        kart.driftDir = Math.sign(kart.input.steer);
      }
    }
    if (kart.drift > 0) {
      if (kart.input.hop && kart.speed > 7) {
        kart.drift += dt;
        kart.speed = Math.min(max + 1.5, kart.speed + 3.5 * dt);
      } else {
        if (kart.drift > 0.85) kart.boost = Math.max(kart.boost, 1.15);
        else if (kart.drift > 0.4) kart.boost = Math.max(kart.boost, 0.45);
        kart.drift = 0;
      }
    }
    const steer = kart.input.steer;
    const turn = steer * (kart.drift > 0 ? 2.4 : 1.7) * (kart.speed / 16) * dt;
    kart.yaw += turn * (kart.drift > 0 ? 1.15 : 1);
    kart.steer = steer;
  } else {
    kart._hopHeld = kart.input.hop;
    kart.speed *= Math.max(0, 1 - dt * 2);
  }

  const fx = Math.sin(kart.yaw), fz = Math.cos(kart.yaw);
  kart.x += fx * kart.speed * dt;
  kart.z += fz * kart.speed * dt;

  kart.vy -= 16 * dt;
  kart.y += kart.vy * dt;
  const ground = track.nearest(kart.x, kart.z, kart.hint);
  kart.hint = ground.index;
  const floor = ground.sample.y;
  if (kart.y <= floor) {
    kart.y = floor;
    kart.vy = 0;
  }

  // Soft walls. The road can be left, but the canyon and cave push back.
  const limit = ground.sample.w + (ground.sample.cave ? 1.1 : ground.sample.tag === "sidewalk" ? 4.4 : 3.4);
  kart.bump = false;
  if (Math.abs(ground.lat) > limit) {
    const push = Math.sign(ground.lat) * (Math.abs(ground.lat) - limit);
    kart.x -= ground.sample.nx * push;
    kart.z -= ground.sample.nz * push;
    kart.speed *= 0.92;
    kart.bump = push > 0.04;
  }

  // Progress and ordered checkpoints. A lap counts only after every gate.
  const prev = kart.progress;
  let s = ground.s;
  if (s < 20 && prev > track.length - 30) {
    // crossed the line forwards
  }
  kart.progress = s;
  const gateIndex = kart.nextGate % 8;
  const gate = track.checkpoints[gateIndex];
  if (Math.hypot(kart.x - gate.x, kart.z - gate.z) < 18) {
    kart.checkpoint++;
    if (gateIndex === 0) {
      if (kart.lap >= 3) {
        if (!kart.finished) {
          kart.finished = true;
          kart.finishTime = race.time;
        }
      } else {
        kart.lap++;
        kart.nextGate = 1;
      }
    } else kart.nextGate = gateIndex + 1;
  }
  kart._grip = grip;
  return kart;
}

export function hitKart(kart, power = 1) {
  if (kart.invincible > 0 || kart.finished) return false;
  if (kart.item === "acorn" || kart.item === "homing") {
    kart.item = null;
    kart.itemCount = 0;
    return false;
  }
  kart.stun = 0.9 * power;
  kart.speed *= 0.25;
  kart.coins = Math.max(0, kart.coins - 2);
  kart.drift = 0;
  return true;
}

function clamp(v, a, b) {
  v = Number(v);
  if (!Number.isFinite(v)) return 0;
  return Math.max(a, Math.min(b, v));
}

export function rankKarts(karts, track) {
  const scored = karts.map(k => ({
    k,
    score: k.finished ? (1000000 - k.finishTime) : (k.lap * 100000 + k.checkpoint * 2000 + k.progress)
  }));
  scored.sort((a, b) => b.score - a.score);
  scored.forEach((row, i) => { row.k.place = i + 1; });
  return scored.map(row => row.k);
}

export function medalFor(place) {
  if (place === 1) return {id: "gold", label: "Gold", coins: 200};
  if (place === 2) return {id: "silver", label: "Silver", coins: 150};
  if (place === 3) return {id: "bronze", label: "Bronze", coins: 100};
  return {id: "finish", label: "Finish", coins: 50};
}
