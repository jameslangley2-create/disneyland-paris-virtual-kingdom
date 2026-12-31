# Fireworks Stage 3: Discoveryland — original night vista

This is a theatre backdrop for the existing Castle Fireworks game, not a
new standalone park attraction. The current game rules, rounds, hit areas,
timing, audio, score and rewards are unchanged.

Original geometry is based on the retro-futuristic Discoveryland language:
* [Paris Imagineering: Space Mountain history](https://news.disneylandparis.com/en/space-mountain-relive-the-genesis-of-the-iconic-attraction-with-disneys-imagineers/)
* [Paris: Orbitron refurbishment and 12 rockets](https://news.disneylandparis.com/en/orbitron-the-refurbished-space-adventure/)
* [Paris: Discoveryland area overview](https://www.disneylandparis.com/en-ie/destinations/disneyland-park/discoveryland/)

The authored observatory detailing adds roof-mounted brass celestial motifs,
bronze stringcourses, decorative amber launch-ride lights, a lit crown, and
warm planetary-style plaza lanterns. The ornamental ride-launch barrel is
purely scenic: no projectile, weapon or functional launch mechanism exists.
The true moving 3D Orbitron has a circular bronze and verdigris boarding
platform, armillary globe, twelve radial flying machines, and individually
colored pods. Small details use existing low-resolution faceted mesh assets
and materials, not new large textures. The entire upper firework target sky
remains unobstructed.

## Low-GPU cache

The transparent wide and portrait WebPs retain the original renderer's
scenery with only the dynamic 12-cabin Orbitron omitted, not the stationary
platform or centerpiece. The matching row 2 of each variant in
`vistas/backdrops-v4/land-meta.json` contains two normalized 48-point rings
projected from the exact world-space 3D scene. The lightweight 2D renderer
draws colored cabins and supporting arms on these tracks at the same fixed
angular speed as the 3D Orbitron, with gentle lamp glints attached to
projected roof and barrel ornaments. It adds no particles to the target
sky. Reduced-motion mode stops rotation and glow variation. No per-frame
texture upload or new WebGL context is added by the cached animation.

## Integration

* `discoveryland-vista-v7.js` holds original Stage 3 geometry and motion.
* `discoveryland-cache-v7.js` handles Stage 3's normalized projected animation.
* Existing `land-scenery-v4.js` only changes discovery(), index-2 update,
  and exposes its metadata handle.
* Existing `show-scene-v4.js` only adds capture/metadata hooks and cache tags.
* Existing `night-backdrops-v4.js` only adds index-2 coloring/motion and cache tags.
* Preserve rows 0, 1, 3, 4 of shared land metadata and unrelated stage models.

Reproduce actual WebGL captures using:

```sh
BABYLON_FILE=/path/to/babylon.js CHROMIUM_EXECUTABLE=/path/to/chromium QA_ARTIFACT_DIR=/tmp/discovery-qa node tests/fireworks-discoveryland-browser.cjs
QA_ONLY_GAME=1 BABYLON_FILE=/path/to/babylon.js CHROMIUM_EXECUTABLE=/path/to/chromium QA_ARTIFACT_DIR=/tmp/discovery-game-qa node tests/fireworks-discoveryland-browser.cjs
```

The fixture uses the game modules in real WebGL, verifies the rotating
TransformNode, saves transparent source-canvas captures and exports normalized
projection data. The gameplay fixture uses the existing practice entry,
no accounts, no production backend, no fabricated scores.
