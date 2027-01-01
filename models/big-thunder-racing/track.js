// Closed Big Thunder circuit. Section order follows TRACK-MAP.md.
// Distances are a playable reconstruction, not a survey of the PS1 mesh.

// Rounded circuit, start at the south edge heading north through town.
// Scaled so a lap is long enough to show every landmark without folding over itself.
const RAW = [
  [0, 0, 0.0, 8.4, "start"],
  [0, 36, 0.0, 8.2, "town"],
  [2, 74, 0.1, 7.8, "desert"],
  [14, 108, 0.2, 7.4, "carts"],
  [40, 136, 0.3, 7.2, "teepee"],
  [74, 154, 0.4, 7.0, "warp1"],
  [112, 166, 0.5, 7.0, "mine"],
  [146, 184, 0.2, 6.6, "crystal"],
  [168, 214, 0.4, 6.8, "warp3"],
  [176, 252, 2.2, 7.0, "bridge"],
  [164, 290, 3.0, 6.8, "falls"],
  [132, 318, 1.6, 7.0, "canyon"],
  [90, 332, 0.8, 7.2, "items"],
  [46, 328, 1.8, 6.8, "crest"],
  [8, 308, 3.4, 6.6, "arch"],
  [-24, 276, 0.5, 7.0, "river"],
  [-52, 240, 0.3, 7.2, "fossil"],
  [-74, 200, 0.4, 7.4, "pack"],
  [-86, 158, 0.2, 6.8, "caveMouth"],
  [-84, 116, -0.2, 6.4, "cave"],
  [-68, 78, -0.3, 6.4, "column"],
  [-42, 48, 0.1, 6.6, "caveExit"],
  [-36, 18, 0.4, 6.8, "sidewalk"],
  [-28, -10, 0.3, 7.0, "tnt"],
  [-16, -36, 0.2, 7.4, "rocks"],
  [-2, -52, 0.1, 8.0, "finish"]
];

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

export function buildTrack(samplesPerSpan = 10) {
  // 1.22 stretches the lap toward the original minute-and-a-half pace without folding the circuit.
  const pts = RAW.map(([x, z, y, w, tag]) => ({x: x * 1.22, z: z * 1.22, y, w, tag}));
  const samples = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    for (let s = 0; s < samplesPerSpan; s++) {
      const t = s / samplesPerSpan;
      samples.push({
        x: catmull(p0.x, p1.x, p2.x, p3.x, t),
        y: catmull(p0.y, p1.y, p2.y, p3.y, t),
        z: catmull(p0.z, p1.z, p2.z, p3.z, t),
        w: catmull(p0.w, p1.w, p2.w, p3.w, t),
        tag: t < 0.5 ? p1.tag : p2.tag
      });
    }
  }
  let dist = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = samples[i], b = samples[(i + 1) % samples.length];
    const dx = b.x - a.x, dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    a.tx = dx / len;
    a.tz = dz / len;
    a.nx = -a.tz;
    a.nz = a.tx;
    a.s = dist;
    dist += Math.hypot(b.x - a.x, b.z - a.z, b.y - a.y);
  }
  const length = dist;
  const caveTags = new Set(["caveMouth", "cave", "column", "caveExit"]);
  for (const sample of samples) sample.cave = caveTags.has(sample.tag);

  function wrap(s) {
    const L = length;
    return ((s % L) + L) % L;
  }

  function at(s) {
    const d = wrap(s);
    let i = 0;
    while (i < samples.length - 1 && samples[i + 1].s <= d) i++;
    const a = samples[i], b = samples[(i + 1) % samples.length];
    const span = (b.s > a.s ? b.s - a.s : length - a.s) || 1;
    const t = Math.max(0, Math.min(1, (d - a.s) / span));
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
      tx: a.tx, tz: a.tz, nx: a.nx, nz: a.nz,
      w: a.w + (b.w - a.w) * t,
      tag: a.tag, cave: a.cave, s: d, index: i
    };
  }

  function nearest(x, z, hint = 0) {
    let best = hint % samples.length, bestD = Infinity;
    const span = 28;
    for (let k = -span; k <= span; k++) {
      const i = (hint + k + samples.length * 4) % samples.length;
      const p = samples[i];
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    // A large miss means the kart left the local window. Search the loop once.
    if (bestD > 80) {
      for (let i = 0; i < samples.length; i++) {
        const p = samples[i];
        const d = (p.x - x) ** 2 + (p.z - z) ** 2;
        if (d < bestD) { bestD = d; best = i; }
      }
    }
    const p = samples[best];
    const lat = (x - p.x) * p.nx + (z - p.z) * p.nz;
    return {sample: p, index: best, lat, dist: Math.sqrt(bestD), s: p.s};
  }

  const checkpoints = [];
  for (let i = 0; i < 8; i++) checkpoints.push(at((i / 8) * length));

  return {samples, length, at, nearest, wrap, checkpoints, points: pts};
}

export function shortcutPath(track) {
  // Left-hand rubble ramp, opened by the three blue warps. Guide-sourced.
  const start = track.at(track.length * 0.30);
  const end = track.at(track.length * 0.40);
  return {
    start, end,
    contains(x, z) {
      const mx = (start.x + end.x) / 2 - 16;
      const mz = (start.z + end.z) / 2;
      return Math.hypot(x - mx, z - mz) < 18;
    }
  };
}
