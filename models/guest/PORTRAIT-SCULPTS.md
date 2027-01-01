# Virtual Kingdom authored portrait meshes

These original portrait sculpts keep the project's stylized cartoon appearance
and existing articulated explorer rig. They are model geometry, not a flat
image placed over the avatar. The existing game clothes, hats, lanyard and
animations remain attached to that rig.

## Appearance compatibility

Account-facing face IDs are stable: `oval`, `round`, `angular`, `heart`,
`adventurer`, `charming`. The first three existing IDs are unchanged.
Each preset has its own original continuous skull shape and eye/brow/nose/
mouth recipe. A deliberate new Select Face choice atomically applies the
complete authored recipe, with neutral legacy modifiers and preset-specific
freckles (no earrings), while keeping skin/eye/hair colours, facial hair,
body/build and all wardrobe slots unchanged. Independent nose, eye shape,
eye size, brow, freckles and earrings selectors are no longer exposed; old
profiles retain all exact permitted cosmetic values on load and save until
explicit Face selection. No ID or database migration is needed.
Skin materials are calibrated independently in the fitting room and outdoor
park lighting, with selective bounce balancing deep and porcelain tones.
Eyes, sculpted eyelids, layered iris pigments, brow fibres and smile morphs
remain attached to editable-by-code meshes. Skin pigment highlights are
saturated before byte conversion to avoid coloured wraparound speckles.

Seven hair choices use real Blender-fused and decimated original sculpts:
Classic, Curly, Long, Layered Waves, Long Curls, Bob and Curly Bob.
Side Part and Ponytail use closed authored procedural meshes. The revised swept crown uses orderly, tapered overlapping locks and visible part; ringlets are tighter and connect into the hair mass.
A hard hat suppresses the exposed crown and displays the smaller safe
under-hat hair volume. A failed/unsupported baked asset falls back to the
same authored procedural geometry: no account look or apparel is lost.

## Rendering budget

Sculpted hair assets use original compact packed geometry with dedicated
mobile and desktop mesh LODs, no large bitmap atlases or remote CDN downloads.
Mobile coarse-pointer startup prepares only compact assets and caches at
most two recent selected portrait hairstyles in each avatar's GPU buffers;
desktop prepares both variants for ordinary guests and compact peers.
Asset loading is bounded by a 2.6-second startup wait; the optional native
gzip decoder falls back to procedural geometry if unavailable.
The CPU asset cache is shared, but Babylon meshes/materials remain
instance-owned, allowing room/merchant resources to be released independently.
A small original 128 px strand relief uses the existing hair material.
Mobile/compact face pigment maps use 256×256 instead of 512×512; desktop
retains a 512×512 map. Actual automatic creator rendering may use a crisper
small preview while the park loop is paused; explicit performance-resolution
selections remain respected. Optional lower-hair GPU morphs only affect
vertices below head-local Y=-.13, leave the skull and hats fixed, use no extra
triangles and are omitted for simple/distant guests. Each morph manager is
disposed with its mesh, including the original smile manager, so peers and
hairstyle cache eviction release their buffers.

## Editable artist source

The source geometry and scripts below are reproducible; high-poly Blender
working files are not necessary to load the web game.

1. Run `BABYLON_LOCAL_JS=/path/to/babylon.js node models/guest/export-portrait-source.mjs ./portrait-source classic curly long "layered waves" "long curls" bob "curly bob"`.
2. Run Blender 4.3+ headless: `blender --background --python models/guest/portrait-bake.py -- ./portrait-source ./portrait-source classic curly long layered-waves long-curls bob curly-bob`.
3. Run `python models/guest/pack-portrait-bake.py ./portrait-source models/guest/portrait-baked-assets classic curly long layered-waves long-curls bob curly-bob`.
4. To generate editable Blender shape keys, use `blender --background --python models/guest/portrait-head-blend.py -- ./portrait-source/heads-source.json ./portrait-heads.blend`.
5. To assemble the model library with each haircut, control volumes, bind head,
   desktop and compact meshes and original pigments:
   `blender --background --python models/guest/portrait-hair-project.py -- ./portrait-source ./portrait-hair-library.blend`.

Studio regression tests use Babylon NullEngine plus actual browser screenshots.
Run `BABYLON_LOCAL_JS=/path/to/babylon.js node tests/portrait-baked-assets.mjs`,
`node tests/avatar-portrait.mjs`, `node tests/portrait-phoebe.mjs`, and
the existing guest/wardrobe/neck/hats test suites with the same environment.
