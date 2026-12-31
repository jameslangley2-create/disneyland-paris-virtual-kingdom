# Fort Comstock — Frontierland gateway teaser asset

A **closed construction teaser**. It does not open Frontierland, alter player progress, add a new zone or provide access to any future ride. The new hoarding is solid scenery in front of Fort Comstock on Central Plaza’s guest-left perimeter.

Based on James's supplied photograph of the Disneyland Paris entrance:
paired hewn crossbeams and tall pointed log supports; the existing rustic
angular lettering (hand traced as individual geometry, not a font);
four-board timber sign with end battens and pegs; two wide swung-open
pointed doors, stockade side walls, interlocked stacked log buildings and
shingle roofs; a raised bridge with palisade rails and warm forged lanterns.
All mesh geometry and four 512px textures are original; no photo pixels,
people, external game models or stock textures are embedded.

- `fort-comstock-gateway.glb`: portable glTF 2.0 mesh with normals, explicit
  UVs, four embedded textures, and material-batched meshes.
- `author_gateway.py`: original Blender 4.x authoring script. Run
  `blender -b -t 4 --python author_gateway.py -- fort-comstock-gateway.glb`.
  Optional second argument is a directory for contextual renders: ground,
  distant red-rock silhouettes, vegetation and lighting are render-only
  and never exported as part of the reusable landmark.
- `preview.html`: Babylon desktop/mobile orbit viewer. Choose eye-level,
  Append ?teaser=1 for a clean contextual presentation of the exact same model; only the standalone preview adds original scenic silhouettes and foliage.
  wide, hand-painted sign detail, or raised bridge. Serve from HTTP rather
  than opening a file URL so embedded texture loading works.
- `gateway-loader.js`: bounded loader for the authored GLB's explicit UVs and
  embedded textures. Uses existing Babylon.js, no additional dependencies.

The model is authored in Blender metres; X across, Y deeper into the fort,
Z up (exported to glTF +Y up, front toward +Z). Origin is at the gate
threshold. The central 4m corridor is visibly open, with bridge underside
above head height; future game scene must register actual collision boxes
for both side structures and the door panels.

The reference is a photograph rather than a survey: dimensions are
a game-scale approximation. Intended for a dedicated teaser or future
Fort Comstock arrival, not a claim of completed Frontierland geography.


The preview accepts `?teaser=1&closed=1`. Both the game and this view use the same `buildHoarding` module, nine cream-panel faces, two-tone metal uprights and solid returns. Four panels use UVs directly on James’s supplied reference photograph, retaining the actual Mickey, Goofy and Donald illustrations; the center uses an original project notice. The compact notice atlas is half the full resolution. The gate is visible over the 2.35m temporary wall. Existing paths and zone boundaries are preserved; `frontierlandTeaserBlocks` closes the construction footprint even without the asset download.
