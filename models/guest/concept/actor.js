// Concept explorer overlay. The legacy guest rig stays available as a fallback
// and continues to own movement hooks the rest of the park already calls.
const containers = new WeakMap();
let loaderPromise;

function ensureLoader() {
  if (BABYLON.SceneLoader?.IsPluginForExtensionAvailable?.(".glb")) return Promise.resolve();
  if (!loaderPromise) {
    loaderPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.babylonjs.com/loaders/babylonjs.loaders.min.js";
      const timer = setTimeout(() => reject(new Error("Avatar loader timed out")), 10000);
      script.onload = () => {
        clearTimeout(timer);
        BABYLON.SceneLoader.IsPluginForExtensionAvailable(".glb") ? resolve() : reject(new Error("glTF loader unavailable"));
      };
      script.onerror = () => {
        clearTimeout(timer);
        reject(new Error("glTF loader failed"));
      };
      document.head.appendChild(script);
    }).catch((error) => {
      loaderPromise = null;
      throw error;
    });
  }
  return loaderPromise;
}

function loadContainer(scene, gender) {
  const file = gender === "female" ? "girl.glb" : "boy.glb";
  const key = file;
  if (!containers.has(scene)) containers.set(scene, new Map());
  const sceneCache = containers.get(scene);
  if (!sceneCache.has(key)) {
    const url = new URL("./" + file, import.meta.url);
    const task = ensureLoader().then(() => BABYLON.SceneLoader.LoadAssetContainerAsync(url.href, "", scene));
    sceneCache.set(key, task);
    task.catch(() => sceneCache.delete(key));
  }
  return sceneCache.get(key);
}

function clipName(name) {
  const hit = name.match(/(idle|walk|run)$/i);
  if (!hit) return name;
  return hit[0][0].toUpperCase() + hit[0].slice(1).toLowerCase();
}

export function attachConceptExplorer(scene, player, legacy, appearance) {
  if (!legacy?.root) return legacy;
  let look = { ...appearance };
  let entry = null;
  let host = null;
  let meshes = [];
  let clips = {};
  let current = null;
  let loading = false;
  let failed = false;
  let disposed = false;
  let loadedGender = null;
  const oldApply = legacy.apply?.bind(legacy);
  const oldPose = legacy.updatePose?.bind(legacy);
  const oldWave = legacy.wave?.bind(legacy);

  function showSlots() {
    const female = look.gender === "female";
    const face = ["concept", "round", "long", "heart", "soft"].includes(look.conceptFace) ? look.conceptFace : "concept";
    const hair = look.conceptHair || (female ? "bun" : "tousled");
    for (const mesh of meshes) {
      const name = mesh.name.replace(/^vk-concept-/, "").replace(/_primitive\d+$/, "");
      if (/^Face(Eyes|Brows|Mouth)?_/.test(name)) {
        mesh.setEnabled(name.endsWith("_" + face));
      } else if (name.startsWith("Hair_")) {
        mesh.setEnabled(name === "Hair_" + hair);
      } else if (name === "cap" || name.startsWith("cap.")) {
        mesh.setEnabled(false);
      }
    }
  }

  function play(name) {
    const clip = clips[name] || clips.Idle;
    if (!clip || current === name) return;
    if (current && clips[current]) clips[current].stop();
    current = name;
    clip.start(true, 1, clip.from, clip.to);
  }

  function cleanup() {
    if (!entry) return;
    for (const group of Object.values(clips)) group.stop();
    for (const mesh of meshes) {
      const index = legacy.meshes?.indexOf(mesh) ?? -1;
      if (index >= 0) legacy.meshes.splice(index, 1);
    }
    for (const group of entry.animationGroups) group.dispose();
    for (const skeleton of entry.skeletons) skeleton.dispose();
    host?.dispose(false, false);
    entry = null;
    host = null;
    meshes = [];
    clips = {};
    current = null;
  }

  function present() {
    const ready = !!entry && !failed && !disposed;
    legacy.root.setEnabled(!ready);
    host?.setEnabled(ready);
    if (ready) {
      showSlots();
      if (!current) play("Idle");
    }
  }

  function load() {
    const gender = look.gender === "female" ? "female" : "male";
    if (disposed) return;
    if (loading) return;
    if (entry && loadedGender === gender) {
      present();
      return;
    }
    if (entry) cleanup();
    loading = true;
    loadContainer(scene, gender).then((container) => {
      if (disposed || player.isDisposed?.() || legacy.root.isDisposed?.()) return;
      const wanted = look.gender === "female" ? "female" : "male";
      if (wanted !== gender) return;
      entry = container.instantiateModelsToScene((name) => "vk-concept-" + name, true, { doNotInstantiate: true });
      host = new BABYLON.TransformNode("concept-explorer", scene);
      host.parent = player;
      // Charmotion sources are 1 unit tall. Park guests are framed at roughly 3 scene units.
      host.scaling.setAll(2.85);
      // Blender export faces +Z; the park player faces local -Z after the usual spawn turn.
      host.rotation.y = Math.PI;
      for (const node of entry.rootNodes) node.parent = host;
      meshes = host.getChildMeshes();
      for (const mesh of meshes) {
        mesh.isPickable = false;
        mesh.receiveShadows = true;
        if (legacy.meshes) legacy.meshes.push(mesh);
      }
      clips = Object.fromEntries(entry.animationGroups.map((group) => [clipName(group.name), group]));
      loadedGender = gender;
      current = null;
      present();
    }).catch((error) => {
      failed = true;
      cleanup();
      if (!legacy.root.isDisposed?.()) legacy.root.setEnabled(true);
      console.warn("Concept explorer unavailable; using the previous avatar", error);
    }).finally(() => {
      loading = false;
      const wanted = look.gender === "female" ? "female" : "male";
      if (!disposed && !failed && loadedGender !== wanted) load();
    });
  }

  legacy.apply = (next) => {
    look = { ...next };
    oldApply?.(next);
    failed = false;
    load();
  };
  legacy.updatePose = (dt, speed, running, airborne, turn, seatHeight) => {
    oldPose?.(dt, speed, running, airborne, turn, seatHeight);
    if (!entry || failed) return;
    const action = airborne ? "Idle" : speed > 0.6 ? (running ? "Run" : "Walk") : "Idle";
    play(action);
    if (clips[action] && (action === "Walk" || action === "Run")) {
      clips[action].speedRatio = Math.max(0.7, Math.min(1.5, (speed || 1) / (action === "Run" ? 9 : 5.4)));
    }
  };
  legacy.wave = () => oldWave?.();
  legacy.disposeConcept = () => {
    disposed = true;
    cleanup();
  };
  load();
  return legacy;
}
