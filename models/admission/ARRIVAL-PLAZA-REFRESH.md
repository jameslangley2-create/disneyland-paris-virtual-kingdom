# Station Plaza arrival expansion (0.5 graphics pass)

The Paris hotel, ticket scan lanes, Fantasia Gardens and Esplanade stay in
their existing positions. The complete original authored Main Street Station
and decorative railway move together from z=32.5 to z=29.5. No train gameplay,
new shop, ticket purchase or account/economy behavior is introduced.

| Shared game dimension | Previous | Revised |
|---|---:|---:|
| Admission line to front of station | 13.95m | 16.95m |
| Open hotel-to-station courtyard depth | 10.15m | 13.15m |
| Maximum actual paved/collidable width | 21.6m | 33.6m |

The old layout declared a 13.5m half-width, but the four actual perimeter
vertices all used 10.8m station half-width. Revised tapered paving, rail
boundary and collision share the same five edge samples. Four low flower
islands and their original Victorian lamps sit near the shoulders; the
center and three station approach lanes remain open. Flush limestone inlays
and a larger original railway medallion emphasize the pedestrian axis.
The two nearby Town Square lamps and Amélie's position shift to keep the
real train portal passage and City Hall approaches clear. All other
Town Square scenery remains in place.

## Camera

`arrival-camera.js` samples actual 3D boom clearance through the hotel and
three iron station arches. It knows the modeled portal widths, ceiling
beams, kiosk and chandelier clearance, existing station piers, elevated rail
deck, low planters/lamps and Town Square bandstand. It allows looking through
real openings instead of artificially blocking the whole facade plane.
Collision retraction is immediate; recovery eases out. A gentle framing lift
appears only out of doors. A separate directional composition cap ensures
that the overhead ticket signs do not fill the camera near the scanner
exit: the rear-facing boom is around 4m there and smoothly releases into
the 13m default as the guest walks across the plaza. Physical clearance
remains independent; frontal and side orbits remain free, and the cap
never overwrites the player’s preferred zoom. The player retains normal
drag/orbit and zoom.
Map station markers are drawn after the underlying Town Square paving.

## Evidence

`node tests/station-plaza.mjs` verifies dimensions, all three passageways,
clear side walk routes, centerline 13m camera clearance, 13,536 safe sampled
orbit rays, easing and actual map zone labels.
Existing entry controller, park collision, park boundary, Main Street
navigation, and Town Square streetscape regression tests remain applicable.
`tests/arrival-plaza-visual.cjs` uses the exact rendered park model modules
for matched before/after images, including a geometry-overview camera.
`tests/arrival-plaza-browser.cjs` uses the actual game guest-lab entry,
visible Park Pass button and physical keyboard/virtual-stick input; all
network requests are local or stubbed. Physical iPhone Safari hardware still
requires a separate check.
