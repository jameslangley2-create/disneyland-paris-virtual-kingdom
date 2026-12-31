# Pirates Treasure Room visual refresh

Original 3D scenery and procedural material artistry, built on live 0.5.
The playable circular flagstone floor, five numbered chest coordinates,
selection hitboxes, base and hinge pivots, animations, exit trigger and
return/entry rules are retained. All five identical animated treasure beds
are presentation only; no key, reward, chest-selection or account rules
were changed. The new vessel is shifted 0.55m farther out into the lagoon
to keep its entire low hull outside the playable island, and lowered 0.14m to sit naturally at water level. Low scenic shelves support casks and crates; the stamped decorative doubloons remain purely cosmetic.

## Art and performance
- A continuous twenty-layer sculpted damp cavern vault and ribs with closed
  ceiling replaces the disconnected large rock spheres. Coastal shelves
  and rock mineral-normal maps use original deterministic artwork.
- Water's curved caustic texture moves using the existing room update. Warm
  lantern glow and contact shadows accent the grey flagstones and brass
  compass inlay; park lights and sky are saved/dimmed and exactly restored.
- Fully connected galleon hull, actual strakes, closed stern and deck,
  captain's windows, carved crest, aged canvas and dock support beams.
  All scenery is non-pickable.
- Five matching bevelled oak chests, aged brass bands, raised framed
  fittings, dark gilt Roman plates, and individually modelled cosmetic
  gold stacks and jewels. Original click targets and hinges are untouched.
- Room-local texture/mesh/material/light ownership and idempotent dispose
  allow low-memory players to reclaim the room after a visit without
  releasing shared park artwork. Existing enable/reset API is retained.

Deterministic geometry totals (NullEngine with real Babylon):
| | Before (both profiles) | Compact refreshed | Desktop refreshed |
|---|---:|---:|---:|
| Child meshes | 292 | 241 | 249 |
| Vertices | 114,677 | 105,333 | 130,160 |
| Triangles | 135,352 | 114,500 | 151,380 |

Tests: `tests/pirates-hero-room.mjs` (two repeated lifetimes per profile,
exact five original picks/poses, geometry and collision guard, lighting
and shared-resource preservation), `tests/pirates-room.mjs` (original
gameplay and account-side rules), and `tests/pirates-hero-visual.cjs`
(actual Babylon builder, avatar, eye/overhead and opened-lid frames,
profile-specific resource lifecycle; local browser only).

Actual render review corrected the isolated chamfer UV projections, the closed-lid velvet lining, gemstone/window warmth, and the large natural cavern texture scale. For the shared integrated release, `tests/pirates-room-browser.cjs` exercises the actual Fantasyland portal, player walking, numbered guest chest UI and return, explicitly blocking account/reward traffic. Set `QA_REQUIRE_DISPOSE=1 QA_REQUIRE_LIGHTING=1` once the compact-exit and zone-light-session hooks are integrated.
