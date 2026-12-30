# Fantasyland east district — “it's a small world”

Original visitor-scale Babylon.js exterior and arrival plaza. It deliberately leaves the actual boat experience for a future release and does not add music. It recreates the Paris attraction's distinctive colorful pastel approach rather than the predominantly white Californian facade.

Visual references:
- Disneyland Paris official attraction page: https://www.disneylandparis.com/en-gb/attractions/disneyland-park/its-a-small-world — international architectural silhouettes, moving ornaments and clock tower.
- Official Fans Corner photographs: https://fans.disneylandparis.com/en/the-small-world-of-richard-m-sherman/ — Paris sun/moon clock, gold and pastel geometric facade, globe/boat entrance sculpture.
- Disneyland Paris fan photo guide: https://www.dein-dlrp.de/en/disneyland-resort-paris/disneyland-park/fantasyland/its-a-small-world.html — pastel design, Paris-specific clock animation.
- DLP Guide: https://www.dlpguide.com/guidebook/disneyland-park/fantasyland/its-a-small-world/ — pathways, landscaping, globe landmark, boarding location.

All models, painted motifs, typography and renderable surfaces are made from locally authored geometry and procedural textures. The sun/moon clock illustration is an original shape interpretation. No reference image, ride recording or song is embedded. Future ride doors remain scenic and the queue routes physically walkable.

## Shared world layout

- Visitor faces negative Z; this east district is to the right at negative X. Bounds x=-78..-31, z=-150..-93. Seam opening x=-31 and z=-111..-99.
- Small World facade x=-54,z=-141.7, width 37.4, depth 14.6, facing +Z, complete solid show-building footprint.
- Boarding point x=-42.7,z=-132.65; exit x=-65.8,z=-132.65. These are only scenic markers at present; the ride is closed.
- Independent Imports shop reserve x=-76..-66,z=-118..-105 remains free of Small World collision objects, landscaping and furniture.
- Shared ellipse/circle/box colliders exactly cover globe monument, ornamental lagoon, raised beds, posts, lamps and queue rails.
- The parent project must combine the east district envelope and central Fantasyland envelope before applying the obstacle predicates; do not apply the former central courtyard outer wall at the open seam.
- buildSmallWorldDistrict(scene,shadows,{reducedMotion:()=>false}={}) constructs the district. smallWorldObstacleBlocks, smallWorldContains, smallWorldWalks, smallWorldCameraRadius, nearSmallWorldBoarding and nearSmallWorldExit supply shared spatial data.
- Motion uses silent local geometry rotations, local clock hands and subtle water shimmer. Reduced-motion mode stops ornamental rotation/rocking and water shimmer; the two clock hands retain local-time display.
- Mobile LOD retains the same collision and layout. Geometry and navigation tests are in tests/small-world-district.mjs.
