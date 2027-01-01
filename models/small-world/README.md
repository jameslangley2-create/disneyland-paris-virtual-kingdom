# Fantasyland east district — “it's a small world”

Original visitor-scale Babylon.js exterior and arrival plaza. It includes the full free boat experience described below and does not add music. It recreates the Paris attraction's distinctive colorful pastel approach rather than the predominantly white Californian facade.

Visual references:
- Disneyland Paris official attraction page: https://www.disneylandparis.com/en-gb/attractions/disneyland-park/its-a-small-world — international architectural silhouettes, moving ornaments and clock tower.
- Official Fans Corner photographs: https://fans.disneylandparis.com/en/the-small-world-of-richard-m-sherman/ — Paris sun/moon clock, gold and pastel geometric facade, globe/boat entrance sculpture.
- Disneyland Paris fan photo guide: https://www.dein-dlrp.de/en/disneyland-resort-paris/disneyland-park/fantasyland/its-a-small-world.html — pastel design, Paris-specific clock animation.
- DLP Guide: https://www.dlpguide.com/guidebook/disneyland-park/fantasyland/its-a-small-world/ — pathways, landscaping, globe landmark, boarding location.

All exterior models, painted motifs and typography are made from locally authored geometry and procedural textures. The sun/moon clock illustration is an original shape interpretation. No reference image, ride recording or song is embedded. The ride doors are scenic physical thresholds and the queue routes remain walkable.

## Shared world layout

- Visitor faces negative Z; this east district is to the right at negative X. Bounds x=-78..-31, z=-150..-93. Seam opening x=-31 and z=-116..-96.
- Small World facade x=-54,z=-141.7, width 37.4, depth 14.6, facing +Z, complete solid show-building footprint.
- Boarding point x=-42.7,z=-132.65; exit x=-65.8,z=-132.65. Boarding transfers visitors to the free boat ride; disembarking returns to the existing exit corridor.
- Independent Imports shop reserve x=-76..-66,z=-118..-105 remains free of Small World collision objects, landscaping and furniture.
- Shared ellipse/circle/box colliders exactly cover globe monument, ornamental lagoon, raised beds, posts, lamps and queue rails.
- The parent project must combine the east district envelope and central Fantasyland envelope before applying the obstacle predicates; do not apply the former central courtyard outer wall at the open seam.
- buildSmallWorldDistrict(scene,shadows,{reducedMotion:()=>false}={}) constructs the district. smallWorldObstacleBlocks, smallWorldContains, smallWorldWalks, smallWorldCameraRadius, nearSmallWorldBoarding and nearSmallWorldExit supply shared spatial data.
- Motion uses silent local geometry rotations, local clock hands and subtle water shimmer. Reduced-motion mode stops ornamental rotation/rocking and water shimmer; the two clock hands retain local-time display.
- Mobile LOD retains the same collision and layout. Geometry and navigation tests are in tests/small-world-district.mjs.


# It's a Small World · Virtual Kingdom

The Paris-inspired attraction is on guest-right of Fantasyland, in the existing
Small World district. Its clock tower, sun-and-moon face, plaza globe, canopies,
queue, lagoon and neighbouring Imports shop remain in their approved locations.
There is still no loading boundary between central Fantasyland and its plaza.

## Board and ride

Walk beneath the boarding canopy to the threshold at `(-42.7, -132.65)`, then
click **Board It's a Small World** or press **E**. This is a free scenic ride.
The first-person view sits inside an actual 3D pastel boat; tap the left and
right controls or drag the game canvas to look around. Escape or **Exit Ride**
returns to the park at the accessible exit corridor `(-65.8, -132.65)`.
Finishing takes 3 minutes 47 seconds (a condensed virtual adaptation). No
new points, pins, fees or leaderboards are introduced here; the existing verified first daily completion key is handled by the park game, never by the scenery. Aborted rides earn no key.

The nine chapters are welcome aboard, Europe, Asia, Africa, Latin America,
North America, Oceania, the all-white celebration finale and unload. Original
handcrafted geometric dolls incorporate sculpted oversized cheeks, hairstyles,
costume-specific embroidery, moving head and arm poses. The room art uses
storybook landmark forms, theatre trims, village skylines, water, illuminated
ornaments, miniature animals and kinetic windmills/globes. These are stylized
representations, not exact physical-ride measurements.

## Performance

One additional **scene on the existing Babylon engine/context**, not another
WebGL canvas/engine. Only one themed room is resident; the dark tunnel curtain
covers replacement. Every previous room root and its geometry is disposed
before the next room builds. Shared vertex-color materials remain across
chapters, one compact original scenic wall texture plus one shared procedural pattern, no real-time shadows; the original park stays
idle until the boat ride exits. Geometry is material-batched with compact
profiles for touch/iPhone/low-capability devices. Actual rendered performance
should still be verified on physical Safari hardware.

## Reference-led art

* [Disneyland Paris official attraction page](https://www.disneylandparis.com/en-gb/attractions/disneyland-park/its-a-small-world/): boat journey, animated clock tower, dolls from across the world.
* [Disneyland Paris News: refurbishment and historic costumes](https://news.disneylandparis.com/en/the-attraction-its-a-small-world-gets-dazzling-new-costumes-from-february-2025/): distinct folk-costume textures, motion and the white finale.
* [Disneyland Paris official 2023 reopening](https://news.disneylandparis.com/en/disneyland-paris-presents-fans-with-whats-new-for-2023-and-beyond/): vibrant façade and global-unity theme.

All geometry is newly authored in local source. No music is bundled or fetched;
outdoor area ambience crossfades to silence while aboard.

## Validation

```sh
BABYLONJS_PATH=/path/to/babylon.js node tests/small-world-ride.mjs
BABYLON_JS=/path/to/babylon.js CHROMIUM_EXECUTABLE=/path/to/chromium QA_ARTIFACT_DIR=/tmp/small-world-qa node tests/small-world-ride-browser.cjs
# Actual park entry point (optional, heavier software rendering)
QA_FULL=1 BABYLON_JS=/path/to/babylon.js CHROMIUM_EXECUTABLE=/path/to/chromium QA_ARTIFACT_DIR=/tmp/small-world-qa node tests/small-world-ride-browser.cjs
```

The focused browser fixture renders the exact ride modules in real WebGL at
desktop, portrait phone and landscape phone viewports. The full-park fixture
uses the actual boarding button and checks free entry, exit and replay.


### Second art pass

Layered scenic backdrops, giant cut-paper floral foregrounds, modeled accordions,
guitars and drums, colour-washed lighting, moving reflected water glints, the
European bridge with an animated miniature red bus, lantern gates, other
regional overhead passage ornaments, world-celebration balloons and a rotating
white-and-gold finale carousel provide more dimensional show choreography.

### Scenic art pass

Eight original illustrated theatre murals are packaged as 1024×256 WebP assets
(approximately 700 KB total). They complement, never replace, the 3D sets.
Original uncompressed image masters are preserved on the native repository branch
`small-world-scenic-art-sources`, commit `a4453d40a6d01672e786cdc8dca4d2b09128d7`.
Each room has 24 modeled performers in compact mode, 28 in the finale, including
articulated foreground figures and animated rear chorus. Rooms have layered
stage trim, colored overhead ornaments, procedural moving water reflections,
regional costumes, illuminated decorations and original landmark-inspired sets.
Exactly one room's mural texture is resident at a time, and the geometric set
remains available without the artwork if it fails to load. No ride music or extracted theme-park assets are included. Reward logic is maintained separately by the park game.

NullEngine regression: nine chapters, 227 seconds, compact peak 126,319 vertices
/ 103 meshes; desktop 265,201 / 143; complete disposal and replay. Browser
fixture tests assert two or fewer active textures and less than 2.1 MiB of
estimated texture residency. Physical iPhone Safari testing remains necessary.

### Scenic hero overhaul

See [HERO-RIDE.md](HERO-RIDE.md) for the new authored national scene models, refreshed theatrical surround, proportionate panorama source crops, character finish, profile budgets and regression instructions.
