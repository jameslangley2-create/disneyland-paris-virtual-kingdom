# Casey's Corner hero architecture — staged 0.5 asset

Two original Blender-authored, material-batched glTF 2.0 assets replace the
old upper frontage/roof and the old outdoor canopy. The real ground-floor
display shelves, signs, shop doorway, indoor room, floor, staff, statue,
tables, chairs, rails and collision/auto-walk layout remain the established
playable version. No new land, shop or game mechanic.

References: [Disneyland Paris Imagineering’s July 2025 photographs of the
finished terrace](https://fans.disneylandparis.com/en/new-terrace-at-caseys-corner-architectural-lines-and-curveballs-at-play/)
and [official 2023 concept for the corner and terrace](https://fans.disneylandparis.com/en/disneyland-paris-launches-a-weatherproofing-plan-to-improve-the-guest-experience/).
The cream/ochre Victorian wood, recessed sashes, red/ivory awnings, projecting
squared mansard corner pavilion, brass-ringed C emblem, arch profiles,
gilded details, genuinely open turned spindle friezes, four shallow hipped
shingled roofs, decorative baseball fan rays and frosted light globes are
original 3D geometry inspired by these references. No photographic surfaces,
downloaded models, private people’s imagery or stock architectural packs
are embedded. The existing exact CASEY’S CORNER wording and shop entry sign
are retained. Terrace chair/table frame colors now echo the real burgundy
finish.

| Model | Geometry | Transfer |
|---|---:|---:|
| caseys-hero-facade.glb | 34,574 triangles, 14 material batches | 1,134,052 bytes |
| caseys-hero-canopy.glb | 42,188 triangles, 8 material batches | 1,053,976 bytes |

The same model source was optimized from 139,202 to 76,762 total triangles
using inexpensive hard-edged micro trim and single-profile lathed spindles;
the new canopy is approximately the same triangle count as the old canopy.
The bespoke upper facade replaces 4,876 fallback triangles, for a net
+29,698 at this specific landmark. Embedded material color and four shared,
small original runtime finish patterns give dimensional painted siding,
roof texture and glazing without large image files. Assets load asynchronously
through the existing bounded GLB decoder and atomically replace just their
own prior geometry after successful validation; the old scene remains
walkable if loading fails. No extra ground-level obstruction: all low
canopy geometry lies in the existing six post footprints, and the facade
stays within the exact 13–23 / -49–-41.6 building footprint.

Regenerate:
`PYTHONDONTWRITEBYTECODE=1 blender -b -t 4 --python models/bespoke/caseys/author_caseys.py`.
Visual QA: `tests/caseys-hero-visual.cjs`, exact GLB CPU/NullEngine QA:
`tests/caseys-hero-assets.mjs`.

Roof QA caught overlapping coplanar sheets and ambiguous isolated face normal inference. Staggered courses now have gaps and shallow graduated edges on a thin solid deck; the exporter explicitly enforces upward normals for isolated roof tiles. GLB tests verify the resulting roof normals, footprint and material/geometry budgets.
