# Paris Sleeping Beauty Castle and Central Plaza

The former generic block castle is replaced with an original, reference-led interpretation of Le Château de la Belle au Bois Dormant. It uses a compressed footprint centered near z=-77, a 43-unit asymmetrical silhouette, authored masonry and roof textures, pink stone Gothic tower bodies, blue curved spires, gilded finials, decorative tracery, a stained-glass rose window, round entrance turrets and a rocky foundation. The exterior is original game geometry, not a measured architectural survey, and no downloaded photographs, meshes or audio are embedded.

The Paris-specific inspiration draws on the [official restoration write-up](https://news.disneylandparis.com/en/chateau-renovation/), [castle inspirations](https://fans.disneylandparis.com/en/inspirations-for-sleeping-beauty-castle/) and [refurbished bridge](https://news.disneylandparis.com/en/sleeping-beauty-castle-bridge-refurbishment/). Central Plaza is based on its role as a [seasonal botanical crossroads](https://www.disneylandparis.com/en-int/attractions/disneyland-park/central-plaza-hub). Original flush compass medallions, stone plaza, four seasonal flower beds, ornate lamps, sittable benches, blue moat and stone bridge create a continuous main approach with the castle as the focal point.

The exterior portal now has open recessed doors and a castle tour action. Visitors can enter the separate playable stained-glass gallery, descend through a marked passage to the dragon cavern, return to the gallery or exit to Central Plaza. The exterior collision boundary remains intact; guests cannot enter the moat, tower foundations, future Fantasyland or unloaded terrain. Four readable lecterns retell the traditional fairy tale in original text. The grand staircase is scenic while the global player physics remains single-level. No new shop, quest, reward or soundtrack is introduced. Both arcades, Casey's and Donald's meet-and-greet remain accessible. Castle discovery uses its prior marker and reward. The full map location and bridge are updated; the older fallback castle remains only for recovery if the authored exterior fails.

QA: `node tests/park-boundary.mjs`, `node tests/main-street-navigation.mjs`, `node tests/disney-village.mjs`; Babylon model and collision checks in `tests/paris-castle-model.mjs` and `tests/castle-plaza.mjs`.

Interior inspiration: the [official gallery retrospective](https://fans.disneylandparis.com/en/once-upon-a-date-march-20-1993/) describes the tale told through windows, tapestries and books, while [the official dragon attraction page](https://www.disneylandparis.com/en-usd/attractions/disneyland-park/la-taniere-du-dragon) identifies the cavern beneath the castle. This first walkable interpretation compresses both rooms into isolated navigation space, with portal travel instead of real vertical levels. Architecture, glass motifs, tapestries and the animated dragon are original game art, not replicas of the official exhibit assets.

## Corrected Paris visitor circulation

Paris's two ground-floor shops sit off an enlarged central hall. Approaching
from the drawbridge, the left-hand stone staircase leads to the upper story
gallery, the left Merlin l'Enchanteur alcove displays crystal and curios, and
the right-hand La Boutique du Château retains its enterable Christmas shop
and shopkeeper. Three axial sections preserve the uninterrupted outdoor walk
into Fantasyland. The staircase has a reachable lower landing and an explicit
gallery action; the upper room remains a separate scene-space level for the
browser game's flat-floor locomotion. The gallery retains its story displays
and Castle Fireworks, with a downstairs return and an exit towards Fantasyland.

The dragon is a separate subterranean attraction: a paved path left of the
drawbridge leads to a signed cave entrance in the rocky west bank. Its return
door goes back to that path, never to the upper gallery. The route is protected
by low stone parapets, and the rest of the moat and unfinished castle slopes
remain blocked. The ground-floor doors, stair and display fixtures use shared
layout/collision data and the map shows both attractions separately.

Reference: [Disneyland Paris accessibility map and entrance guide](https://brochure.disneylandparis.com/HCP/EN/adlp/common/data/catalogue.pdf#page=1),
[official gallery history](https://fans.disneylandparis.com/en/once-upon-a-date-march-20-1993/),
[official castle shop tour](https://fans.disneylandparis.com/en/a-guided-tour-of-the-boutique-du-chateau/),
and [official Merlin shop and dragon staircase reference](https://fans.disneylandparis.com/en/fireside-at-disneyland-paris/).
The geometry is an original, compressed gameplay interpretation rather than
a measured reconstruction.


### Geometry and lighting repair

Entrance, vestibule, gallery hall junctions and rear exit share a single
pointed Gothic arch profile. Solid spandrels and reveals replace mismatched
arch openings. The stair landing has a fitted timber doorway with mounted
wayfinding; the hall has capped vault ends and beveled floor tiles. Cylindrical
stone UVs follow each tower circumference, and static castle meshes cast
shadows without receiving their own low-resolution mobile shadow map.
Existing walk lanes, doors, shop interactions and attraction rewards are unchanged.
