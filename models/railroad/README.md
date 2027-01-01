# Disneyland Railroad — private fast-travel vertical slice

This is a transport upgrade between the two **existing playable lands**, not a map expansion, a coin/reward activity, a new server room or a replica of the full real park railway.

## Guest flow

- Main Street Station: walk from the western Town Square return staircase (−11.65, 22.12) up two genuine stone flights of 16 and 17 treads with a turning landing to the 5.88m platform alongside the parked locomotive, tender and coach. Speak to Henri, the conductor (−9.80, 23.43), by tapping him or the nearby Talk to Conductor action. Ground-level boarding is disabled; all three old station arches remain directly open, and the entire existing Minnie/Mickey backstage photo pad and queue layout remains unchanged.
- Fantasyland Station: a new low timber-and-stone storybook station on the southern Small World promenade, with the same locomotive, tender and passenger coach at (−66, −95.42). Six stone steps reach a 1.02m platform; speak to Émile, the conductor (−73.10, −98.04). Two displaced planters were repositioned outside the station and Imports footprint. Both destination arrivals are on their physical platforms facing the way down.
- The ticket offers the other playable land and shows Frontierland/Discoveryland as **closed future stations**. Travel is free.
- The parked trains use the same original model and materials as the short moving 4-4-0-inspired journey; static compact meshes and signs have their own low-cost LOD. On compact devices the station architecture and recognizable full-size far train silhouette appear at load. Within 22m of the platform, an owned scope transactionally replaces it with the exact detailed parked train and conductor; beyond 32m that detail is disposed and the far model restored. A destination arrival must successfully prepare the true near train/conductor before the guest can be placed. No distant paid allocations, phantom conductor prompt or leaked transition geometry. The original train scene has a moving 4-4-0-inspired engine, tender, seated guest wearing their actual current avatar, rotating wheel axles, steam, gardens/woodland, rail bridge and a genuine dark masonry tunnel. It uses a separate Babylon scene on the existing engine, not an image or a video. The reduced-motion preference holds the train still and shortens the fade.
- The real park loading overlay is railway-themed during the transfer; area scenery is built by the same staged ownership system as the ordinary Castle walk.
- Arrival commits only when the destination is genuinely active, station is present and arrival position is walkable and in the canonical outdoor park bounds. The normal camera and controls resume. The original departure position remains unchanged until that commit. A cancel or error returns to the safe actual active land.
- Real local account, coins, pins and inventory are not written by Railroad. Current avatar is copied only for its temporary rendered journey actor. Existing area music fades out/in with transit and respects preferences; there is no new soundtrack.
- Multiplayer uses the established canonical outdoor `park` room before and after; presence is hidden while riding/loading (same precedent as existing attractions). No invented server room or schema change. The Main Street platform is higher than the fixed outdoor RPC y cap: only a player standing on its exclusive authored staircase/platform floor above 3m sends the existing bounded wire height 3.0. An updated client restores the known physical floor when drawing that peer and applies normal collision at that height. Every other position retains its original y and validation; no server schema/write changes. An old cached client cannot draw this elevated floor correctly until refreshed.

## Zone memory and ownership

The original castle seam is unchanged. Fantasyland's existing staged scenery and new station are disposed on return. The train scene itself is disposed **before** the destination loads, on either success, cancellation or error.

The initial full park is not yet a wholly separate scene per land. Three safe front-only synchronous factories are now explicitly scoped at their *creation*, using existing room-owned resource snapshots:

1. Town Square streetscape (Storybook Store/Transportation Co).
2. Both Main Street covered arcades.
3. The raised railway stair/boarding structure, parked train, conductor and plaques (same exact lifecycle).

The shared cached shopfront plaque material and texture are prewarmed outside those scopes. Front static scopes are not released until the rear scene passes **all** existing staged and graphics guards. Before returning to Main Street, the runtime transactionally rebuilds those scopes in hidden stages while the rear remains usable. A rebuild failure disposes the partial front rebuild and retains the rear, rather than presenting a broken Main Street. World root references are replaced with valid new roots before controls resume. Hidden Mickey markers and public collision layouts are not destroyed or relocated.

The remaining front assets (including asynchronous bespoke GLBs, animated gardens, admissions gate state, shops, guest guides, shared skyline/castle/terrain, and cached material consumers) are **suspended, not all disposed**. Do not claim full memory unloading or a complete per-land partition.

Next architecture step: split the monolithic initial `makeScene` into data-owned Esplanade/admissions, Main Street, and shared castle/seam factories. Explicitly manage async bespoke asset ownership/material-cache lifetimes, on-render observers, stateful guide/gate/interaction registrations, and a reversible destination-stage transaction when leaving any land. A future actual server-side separation of public outdoor room namespaces requires a separate coordinated schema/protocol review; this vertical slice intentionally keeps the existing canonical public room.

## Verification

- `node tests/railroad-routes.mjs`: legal board and arrival coordinates, closed routes, real canonical position checks, duplicate prevention, both directions, asynchronous cancellation and full failure rollback.
- `NODE_PATH=... node tests/railroad-scene.mjs`: actual Babylon NullEngine station/model/seat/wheel/tunnel on both compact and desktop, geometry budget, exact disposal, explicit zone ownership and failure.
- `NODE_PATH=... node tests/railroad-front-static.mjs`: three actual front builders over multiple exact return cycles, shared cached plaque/castle assets survive, injected front rebuild failure leaves rear intact, existing two arcade marker anchors and actual valid photo sightlines retained.
- `BABYLON_JS=... CHROMIUM_EXECUTABLE=... NODE_PATH=... node tests/railroad-visual.cjs`: actual WebGL ride module and ticket UI in mobile/desktop, both directions.
- `node tests/railroad-station-detail-runtime.mjs`: actual far/near station allocation and disposal, full conductor/coach before boarding, two swaps each and zone teardown while true detail is active.
- `node tests/railroad-immersive-geometry.mjs`: real Babylon ray tests prove all 33/6 visible stair treads match movement height to 18mm, true shared coach doorway matches each platform floor, conductor remains beside the opening, mobile and desktop station geometry budgets.
- `node tests/railroad-immersive-station.mjs`: actual shared station layout, swept staircase routes, public-court flood-fill, old ride/shop/arcade access, conductor-only interaction and two independently authenticated mock transport clients with true rendered peer positions/collision on the high platform and wire-height limits.
- `QA_MODE=mobile BABYLON_JS=... CHROMIUM_EXECUTABLE=... NODE_PATH=... node tests/railroad-immersion-browser.cjs`: current authenticated local Enter Park entry point, physical joystick stairs, actual NPC pick, dialogue, ride/tunnel, rear staircase, cancellation, return and preserved profile. Desktop uses QA_MODE=desktop; optional QA_BASELINE_DIR points at an exact prior source checkout for matched before images. Old `railroad-browser.cjs` is the historical pre-lazy-entry fixture only. No production account/reward writes. Physical Safari/iPhone remains separate.

Exact mobile/browser resource counts may vary by asynchronous bespoke arrival and lazy cast construction; the deterministic ownership test asserts exact known asset allocations and release without falsely demanding fixed entire-scene counts when independent lazy assets load.
