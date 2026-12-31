# Main Street's covered passages

Paris Disneyland Park uniquely has two covered pedestrian galleries behind
Main Street, U.S.A.'s shops. To the west, Liberty Arcade celebrates France and
the United States, Bartholdi and the Statue of Liberty. To the east, Discovery
Arcade showcases nineteenth-century invention and imagined technology. Both
feature vintage gas lanterns, ironwork and displays. This is a compressed
playable first interpretation, not a surveyed architectural reproduction.

Primary references:
- [Official Disneyland Paris description, west and east arcades](https://news.disneylandparis.com/en/disneyland-park-discovery/)
- [Official Main Street experience and gas-lit gallery architecture](https://www.disneylandparis.com/en-int/destinations/disneyland-park/main-street-usa)
- [Official Liberty Arcade attraction](https://www.disneylandparis.com/en-int/attractions/disneyland-park/liberty-arcade)
- [Official Discovery Arcade attraction](https://www.disneylandparis.com/en-int/attractions/disneyland-park/discovery-arcade)

The original model follows the photographed cast-iron green columns, ornate
bracket medallions, steep ribbed gable, warm globe lamps and rows of small
lightbulbs, terracotta encaustic diamond border and stained wooden cabinets.
Glazed-looking pale skylight panels are opaque/emissive for browser performance.
Liberty uses warm burgundy/cream walls; Discovery muted teal/cream. Repeating brick and encaustic textures use explicit metre-scale UV wrap, and framed original posters occupy otherwise empty bays.
The six displays in each passage use hand-painted original period engravings
and miniature sculpted exhibits (Liberty / torch and industrial-era inventions
such as the Ferris wheel, bulb, balloon and steam machine). No downloaded
images, audio, or official artwork is embedded. Shop entrances and the separate
Liberty Tableau are not yet individually playable; the continuous arcade
walkthroughs are accessible now, with no real-money payment.

## Integration API
- `buildMainStreetArcades(scene,shadows)` constructs the TransformNode
  `main-street-arcades` with child roots `liberty-arcade`, `discovery-arcade`.
- `arcadeMap` exports descriptors with name, id, center, half-width/depth,
  start/end and cross passage coordinates.
- `arcadeBlocks(x,z,pad=.34)` uses exactly the shared wall, pillar, portal and
  exhibit footprints from the geometry.
- `arcadeAt(x,z)` returns the covered-zone descriptor or null; `arcadeCovered`
  is a boolean alias. `arcadeCameraRadius(x,z,alpha,desired)` is a conservative
  side-wall cap for the short arcade camera.
- Facing the castle along -z, Liberty is +x (the visitor's left/west),
  Discovery -x. Each has center |x|27.5, z12 to -49, continuous exterior-to-
  exterior ground-level portals and inner-wall gap z=-20..-14 connecting to
  the street through the shop-row gap. Main Street's facade footprints are
  |x|13..23. No obstacle crosses a central aisle or the cross passage.

## Verification
`BABYLON_LOCAL_JS=/path/to/babylon.js node models/main-street/verify-arcades.mjs`
constructs both real modules using Babylon NullEngine and a test canvas,
checks finite geometry, mesh/triangle budgets, all footprint collisions,
full continuous walking paths including both end portals, the open
cross-passage and the camera containment helper. Run the actual preview via
the existing local game HTTP server at
`/models/main-street/arcades-preview.html`. The preview uses the same model
builder and allows inspection from within each gallery, not a mockup.

## Visual pass 2

Original historic and invention plates are now individually drawn, each display case has a subtle translucent pane and fine metal frame, and both midpoints feature distinct period murals, overhead Flower Street/Market Street signs and flush mosaic inlays. Liberty Court is visually marked but its separate historic Tableau remains future work. The decorative center wall panels have matching collision footprints; the route remains completely walkable. Reference: [Liberty Arcade and Liberty Court](https://www.dlpguide.com/guidebook/disneyland-park/main-street-usa/liberty-arcade/) and [Discovery Arcade](https://www.dlpguide.com/guidebook/disneyland-park/main-street-usa/discovery-arcade/).

### Discovery Arcade entrance signage

The two exterior Discovery Arcade portal signs are intentionally different.
At Town Square the dark bronze scalloped marquee uses curved cream lettering,
a physical gilded border and warm individual emissive bulb geometry. At
Central Plaza the cream/peach stepped board uses copper-red DISCOVERY and
widely spaced teal ARCADE lettering with carved-style decorative scrollwork.
Both are original procedural models, based on supplied Paris reference
photographs; the actual photographs are not embedded. Interior exhibit and
wayfinding signs and all Liberty Arcade signs remain unchanged.

The signs use two material batches, two generated texture maps (1024px
desktop/512px low-memory), no actual light sources, and no collision or
pickable surfaces at the portals. The existing walkable passage and layout
are unchanged. The NullEngine model and collision checks cover both ends;
`tests/discovery-marquee-browser.cjs` captures true WebGL before/after desktop
and mobile views from both existing approaches. Run with `BABYLON_JS`,
`CHROMIUM_EXECUTABLE`, optional `QA_BASELINE_DIR` and `QA_ARTIFACT_DIR`.
