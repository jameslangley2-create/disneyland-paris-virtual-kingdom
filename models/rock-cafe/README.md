# Rock Café — future venue exterior

Original, fictional Virtual Kingdom venue teaser, not an actual Hard Rock Cafe opening announcement or official brand artwork. The 3D asset is a compact brick-and-limestone entertainment-district façade with stepped Deco architecture, sculpted generic electric guitar, bronze window frames, illuminated marquee, closed entrance, and temporary "opening soon" boards. No copyrighted music, images, or copied logo are included.

- Run the isolated browser preview via a local HTTP server at repository root: `python3 -m http.server 8000`, then open `http://localhost:8000/models/rock-cafe/preview.html`.
- Rebuild: `blender -b -t 2 --python-exit-code 1 -P models/rock-cafe/sculpt.py`.
- Verify: `node models/rock-cafe/verify.mjs`.
- Placement: call `await buildRockCafe(scene, shadows, { x, z, yaw })` from `cafe.js`. Front faces local negative Z; the exported footprint covers the shell, front boards and canopy. Register collision with the existing park collision system at the chosen site before enabling the venue. The model does not change any player save, economy, quest, shop or existing live map.
- Approved scenic placement: east of the Esplanade at x=55, z=104, yaw=π/2, facing the courtyard. Only the exterior background tree belt is opened for visibility. The existing perimeter prevents access; no shop or opening mechanics, quest, map marker, or park expansion yet.
