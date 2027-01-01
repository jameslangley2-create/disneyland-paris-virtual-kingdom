// Seats the park guest in the kart. The concept explorer can replace the
// studio module later without changing kart code.

const DEFAULT_LOOK = {
  gender: "male", face: "oval", skin: "#f1c7a5", hair: "#503a32", hairStyle: "classic",
  eyes: "hazel", beard: "none", build: "athletic", outfitStyle: "field", outfit: "#63633d",
  bottoms: "cargo trousers", trousers: "#ac956a", shoes: "boots", hat: "safari", glasses: "none"
};

export function readGuestLook() {
  try {
    const raw = localStorage.getItem("vk-avatar");
    if (raw) return {...DEFAULT_LOOK, ...JSON.parse(raw)};
  } catch {}
  return {...DEFAULT_LOOK};
}

export async function loadDriverStudio() {
  const avatar = await import("../../avatar.js");
  let studio = null;
  try {
    studio = await import("../../models/guest/stylised.js");
  } catch (error) {
    console.warn("Stylised guest unavailable, using the classic rig", error);
    await avatar.prepareClassic();
  }
  // Optional overlay from the concept-avatar branch. Missing on main, and that is fine.
  let concept = null;
  try {
    concept = await import("../../models/guest/concept/actor.js");
  } catch {}
  return {avatar, studio, concept};
}

export function seatGuest(scene, seatNode, look, studioPack) {
  const rig = studioPack.avatar.createExplorer(scene, seatNode, look, false, studioPack.studio, {lanyard: false});
  if (studioPack.concept?.attachConceptExplorer) {
    try { studioPack.concept.attachConceptExplorer(scene, seatNode, rig, look); } catch (error) {
      console.warn("Concept explorer overlay skipped", error);
    }
  }
  seatNode.scaling.setAll(1.02);
  return rig;
}

export function poseDriver(rig, dt, kart) {
  if (!rig?.updatePose) return;
  const lean = (kart.steer || 0) * 0.7 + (kart.drift > 0 ? kart.driftDir * 0.45 : 0);
  rig.updatePose(dt, Math.abs(kart.speed || 0), false, (kart.y || 0) > 0.45, lean, 0.72);
  if (rig.root) {
    rig.root.rotation.z = kart.drift > 0 ? -kart.driftDir * 0.24 : -(kart.steer || 0) * 0.12;
    rig.root.rotation.x = kart.boost > 0 ? -0.1 : 0.04;
    if (kart.finished) {
      rig.root.rotation.y = Math.sin(performance.now() / 180) * 0.25;
      rig.root.position.y = 0.08 + Math.abs(Math.sin(performance.now() / 160)) * 0.12;
    }
  }
  if (kart.finished && !rig._waved) {
    rig._waved = true;
    rig.wave?.();
  }
}
