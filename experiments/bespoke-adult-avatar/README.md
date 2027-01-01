# Virtual Kingdom — privately staged bespoke adult guest workshop

**Prototype only; do not replace the live avatar/NPC rollout or wardrobe.** This is a separate original pair of adult-proportion mesh designs inspired by the user's supplied male and female turnaround references. The sample olive explorer outfit is not a default outfit change, a new shop item, or a change to ownership data. No game economy, authentication, wardrobe IDs, or production site files are changed.

## What is really authored

- Separate male and female anatomical silhouettes and tailored garment surfaces, not scaled copies of an existing guest.
- Continuous portrait surfaces, sculpted cheek/temple/nose/chin and real almond eye apertures, eyelid rims, hazel-brown iris meshes and natural ear cartilage. Hair is a connected sculpt with a separate sweep/bun/tendrils, not external imagery or a helmet texture.
- Continuous torso/neck, articulated hands with five welded independent fingers, one forked cargo trouser mesh with a smoothly blended saddle, layered cuffs, sewn pockets, hardware, shaped trainer soles/laces and original enamel lanyard sample badges.
- One 40-bone humanoid hierarchy per guest, normalized skin weights, three actual reusable clips (idle, walk and wave). Both gender rigs use identical named joint hierarchy; proportions differ.
- Actual vertex colors and local-contact occlusion baked against the mesh, original packed fabric/hair normal maps and GLB materials. No external art/model dependencies.
- Desktop/local mobile/crowd triangle tiers with the same rig and appearance, separate wearable slots in mesh metadata. The compact crowd tier is intended for remote park guests, not the player's portrait close-ups.

## Reproduce (Blender 4.3)

From the repository root, using the native experiment branch:

```sh
blender -b -t 3 --python-exit-code 1 -P experiments/bespoke-adult-avatar/author.py -- \
  --out /tmp/vk-guests --gender both --lod all --render '' --threads 3
```

For each `male|female` / `desktop|mobile|crowd` Blend file, create the separately animated production-neutral test GLB:

```sh
blender -b /tmp/vk-guests/male-mobile.blend -t 2 --python-exit-code 1 \
  -P experiments/bespoke-adult-avatar/rig-test.py -- \
  --out /tmp/vk-guests/male-mobile-animated --threads 2
```

Repeat all six. The test actually evaluates skinned mesh vertex positions and edge distortion, and exports three independent animation groups. For front, side, rear and three-quarter turnarounds, render the stored authored `.blend`; `--relaxed` is an actual neutral skeletal arm pose, not retouching:

```sh
blender -b /tmp/vk-guests/male-desktop.blend -t 3 --python-exit-code 1 \
  -P experiments/bespoke-adult-avatar/render-existing.py -- \
  --out /tmp/vk-guests --gender male --lod desktop \
  --render front,side,rear,threequarter,head-front,head-side \
  --resolution 700 --samples 64 --threads 3 --relaxed
```

## Genuine runtime checks

Use Babylon 9.40.0 and its **matching** `babylonjs-loaders@9.40.0`. The isolated `nullengine-test.cjs` imports binary GLBs, verifies actual mesh triangles, 40 joints, normalized four-component vertex weights, vertex colours, embedded normal maps, and the three animations. `runtime-preview-test.cjs` loads real assets into cached asset containers, clones independent guest skeletons/animation groups, asserts shared geometry/materials, then disposes all clones and templates. `webgl-test.cjs` opens the real browser viewer across desktop and portrait mobile, renders the genuine mesh, tests animation positions and captures evidence with no live-game or account access.

```sh
npm install --prefix /tmp/vk-guest-deps babylonjs@9.40.0 babylonjs-loaders@9.40.0 playwright
export VK_BABYLON_LOADERS_DEPS=/tmp/vk-guest-deps/node_modules
node experiments/bespoke-adult-avatar/nullengine-test.cjs /tmp/vk-guests/*-animated.glb
node experiments/bespoke-adult-avatar/runtime-preview-test.cjs /tmp/vk-guests
# Set CHROME and PLAYWRIGHT if different from the runner defaults; the viewer
# serves local dependencies/GLBs only. The compact crowd asset uses the same
# test path, but a different LOD viewport.
BABYLON_DEPS=/tmp/vk-guest-deps/node_modules/babylonjs \
BABYLON_LOADERS=/tmp/vk-guest-deps/node_modules/babylonjs-loaders \
PLAYWRIGHT=/tmp/vk-guest-deps/node_modules/playwright \
node experiments/bespoke-adult-avatar/webgl-test.cjs /tmp/vk-guests /tmp/vk-guests/browser both
```

## Explicit legacy park material preview (private, tested)

The original GLBs preserve physically correct linear material colors. The existing Build0054 park uses older StandardMaterial-era daylight and no global PBR diffuse environment; a first actual synthetic park comparison exposed excessive darkness. The prototype adapter now exposes `enableLegacyParkLighting()` as an **opt-in private preview**. It applies one shared authored 4×4 cubemap and low-frequency diffuse irradiance ONLY to prototype PBR materials. Original GLBs and default standalone viewer are unchanged; no global scene light or environment is modified. On disposal, original material properties are restored before templates are disposed and the single shared probe released.

`runtime-lighting-test.cjs` verifies material-only ownership/restoration with real Babylon CPU materials (the test substitutes only texture allocation because NullEngine cannot allocate a raw cube texture). `park-context-test.cjs` uses a real local WebGL game scene, a synthetic account and an independent exact approved park checkout. Its matched old/current and new raw/corrected model screenshots verified actual brightness, same global lights/environment, one additional 4×4 texture, movement/wave, exact profile and coin preservation, original avatar restoration and zero remaining guest/probe roots. Set `VK_PARK_ROOT` to the exact local Build0054 source checkout and provide the local V31 assets directory; the fixture blocks external production requests and only exports temporary QA handles from the served response, never edits the game source. This remains model context proof, not actual production wardrobe integration or a physical Safari test.

## Integration after design approval — not yet done

1. Confirm both actual renders and style with James; keep current 0053 identity/wardrobe models available. Do not publish this prototype as a substitute default.
2. Author existing hair, clothing, skin-color, glasses, hats, and lanyard variants on the new modular proportions. Map **existing stable IDs** to mesh/material selections; preserve every ownership/appearance field and supply a compatibility fallback. Do not convert player inventories or force the sample olive outfit. The separate approved production lanyard utility `models/guest/lanyard-pins.js` accepts `{B,scene,parent,positions}`: attach to the bespoke chest/ribbon locator and expose `setLanyardPins(ids)` plus disposal. Replace the prototype sample enamel geometry with that existing ID-driven accessory only during an approved wardrobe integration; do not change actual owned/displayed pins.
3. Integrate the shared asset-cache approach and explicit local/remote/crowd LOD selection in the existing scene lifecycle. The independent prototype adapter is tested separately; it is not currently used by `game.js` or existing `avatar.js`. All gameplay camera, interaction poses, NPC uniforms, seating, dance, shop mannequins and multiplayer animations need regression coverage in the actual game before release.
4. Physical iPhone Safari, Android and desktop checks with multiple guests and current heavy zones are required. Isolated software-WebGL measurements are useful correctness evidence, not proof of live park FPS or universal device compatibility.

The delivered objects are authored stylized meshes and a substantial design/proportion iteration, not a claim of pixel-equivalence with the reference concept or a final live-ready wardrobe system.
