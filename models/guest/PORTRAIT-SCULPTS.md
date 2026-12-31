# Virtual Kingdom authored portrait meshes

These original portrait sculpts keep the project's stylized cartoon appearance
and existing articulated explorer rig. They are model geometry, not a flat
image placed over the avatar. The existing game clothes, hats, lanyard and
animations remain attached to that rig.

## Appearance compatibility

Account-facing face IDs are stable: `oval`, `round`, `angular`, `heart`,
`adventurer`, `charming`. The first three existing IDs are unchanged.
Each preset has its own original continuous skull shape and eye/brow/nose/
mouth recipe; the existing cosmetic options and skin/hair swatches continue
to apply. No saved avatar is rewritten by loading the geometry. Skin materials
are calibrated independently in the fitting room and outdoor park lighting.
Eyes, facial pigments and morphs are attached to editable-by-code meshes.

Seven hair choices use real Blender-fused and decimated original sculpts:
Classic, Curly, Long, Layered Waves, Long Curls, Bob and Curly Bob.
Side Part and Ponytail use closed authored procedural meshes.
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
