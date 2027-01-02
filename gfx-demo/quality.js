export const BABYLON_VERSION = "9.40.0";

export function detectQuality(search = location.search) {
  const forced = new URLSearchParams(search).get("quality");
  if (forced === "high" || forced === "low") return forced;
  const coarse = !!globalThis.matchMedia?.("(pointer: coarse)")?.matches;
  const narrow = (globalThis.innerWidth || 1280) < 820;
  const memory = navigator.deviceMemory;
  if (coarse || narrow || (Number.isFinite(memory) && memory > 0 && memory <= 4)) return "low";
  return "high";
}

export function qualityProfile(level) {
  const high = level === "high";
  return Object.freeze({
    level,
    high,
    hardwareScaling: high ? 1 : 1.45,
    shadowSize: high ? 1536 : 1024,
    cascaded: high,
    ssao: false,
    bloom: true,
    fxaa: true,
    samples: high ? 4 : 1,
    hdri: high ? "./gfx-demo/assets/hdri/kloofendal_2k.hdr" : "./gfx-demo/assets/hdri/kloofendal_1k.hdr",
    hdriSize: high ? 256 : 128,
    extraProps: high,
    foliageDensity: high ? 1 : 0.55,
    anisotropy: high ? 8 : 2,
    facadeLod: high ? "high" : "low",
    textureSize: high ? 1024 : 512,
  });
}
