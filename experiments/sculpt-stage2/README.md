# Virtual Kingdom · Male sculpt — Step 2

This is an isolated, editable Blender clay sculpture, separate from the live browser avatar. It uses the MakeHuman CC0 continuous anatomy mesh as a starting point, then modifies the actual mesh with selected anatomical shape deltas, reference-led proportions and a baked T-pose. Eyes, carved brows and the independently sculpted hair clumps are distinct objects. The body material includes temporary sportswear-coloured coverage for clay review (not a final wardrobe mesh). The source anatomy remains editable and the Subdivision Surface modifier provides a high-resolution review surface; no game rig or animation has been added yet.

## Source and reproduction
- Blender 4.3+ with bundled NumPy.
- The base mesh, targets, skeleton joint and vertex-weight data come from MakeHuman's explicitly CC0 bundled assets, upstream commit `a8bc2d54ff0ac92e78ff71431b1023eda42bf482`. See the source files' license headers and [upstream license](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.md), section C. The source manifest contains exact files and SHA-256 checksums.
- Run `python fetch_source.py` if the included CC0 inputs are not already present.
- Optionally extract the reference pack as `avatar-sculpt-reference-v1` next to this directory so the reference view images are packed into the Blender file.
- Run `blender -b -t 5 --python-exit-code 1 -P sculpt.py` to reproduce the high-detail clay scene and orthographic review renders.
- `validate.py` verifies the editable source mesh and checks hand edges and coordinates; render comparison is a separate visual acceptance check.

## Next stages
The first anatomical sculpt is not a finished replica of the concept. The reference eye and facial proportions, curl flow and athletic body silhouette need further visual refinement before retopology. Optimize the hair as integrated game geometry with baked relief, create an animation-ready mesh and rig, and fit modular clothing. Keep the current prototype branch and main separate until the replacement is visibly better and tested. The wearable pin lanyard is an independent cosmetic accessory.
