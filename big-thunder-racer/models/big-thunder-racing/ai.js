import {stepKart} from "./kart.js";

export function driveAi(kart, track, karts, dt, race) {
  if (kart.finished || race.phase !== "race") {
    return {throttle: 0, brake: 0.2, steer: 0, hop: false, fire: false};
  }
  const look = 16 + kart.speed * 0.35;
  const target = track.at(kart.progress + look);
  const lane = ((kart.id.charCodeAt(kart.id.length - 1) % 3) - 1) * 1.6;
  const tx = target.x + target.nx * lane;
  const tz = target.z + target.nz * lane;
  const desired = Math.atan2(tx - kart.x, tz - kart.z);
  let diff = desired - kart.yaw;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const steer = Math.max(-1, Math.min(1, diff * 1.8));
  const sharp = Math.abs(diff) > 0.45;
  const hop = sharp && kart.speed > 12 && Math.sin(race.time * 1.7 + kart.place) > 0.2;
  const player = karts.find(other => other.kind === "player");
  const gap = player ? raceGap(player, kart, track.length) : 0;
  // Small catch-up when far behind, and a light ease-off when far ahead.
  const pace = gap > 55 ? 1 : gap < -70 ? 0.86 : 0.96;
  let fire = false;
  if (kart.item && race.time > 4) {
    const ahead = karts.find(other => other !== kart && other.place === kart.place - 1);
    if (kart.item === "teacup" || kart.item === "turbo" || kart.item === "star" || kart.item === "frog") fire = race.time % 3 < dt * 2;
    else if (ahead && Math.hypot(ahead.x - kart.x, ahead.z - kart.z) < 28) fire = true;
  }
  return {
    throttle: (sharp ? 0.72 : 1) * pace,
    brake: sharp && kart.speed > 18 ? 0.35 : 0,
    steer,
    hop,
    fire
  };
}

function raceGap(player, kart, length) {
  const playerDist = (player.lap - 1) * length + player.progress;
  const kartDist = (kart.lap - 1) * length + kart.progress;
  return playerDist - kartDist;
}

export function stepAi(kart, track, karts, dt, race) {
  const input = driveAi(kart, track, karts, dt, race);
  stepKart(kart, input, dt, track, race);
  return input;
}
