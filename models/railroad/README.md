# Disneyland Railroad — private fast-travel vertical slice

This is a transport upgrade between the two **existing playable lands**, not a map expansion, a coin/reward activity, a new server room or a replica of the full real park railway.

## Guest flow

- Main Street Station: grade-level board action at the west pier of the existing elevated station, at (-8.35, 24.85). The decorative high track remains non-walkable.
- Fantasyland Station: an original small storybook pavilion inside the existing Small World promenade, at (-67, -96), facing the legal path. The board point is (-67, -99.70).
- The ticket offers the other playable land and shows Frontierland/Discoveryland as **closed future stations**. Travel is free.
- The original train scene has a moving 4-4-0-inspired engine, tender, seated guest wearing their actual current avatar, rotating wheel axles, steam, gardens/woodland, rail bridge and a genuine dark masonry tunnel. It uses a separate Babylon scene on the existing engine, not an image or a video. The reduced-motion preference holds the train still and shortens the fade.
- The real park loading overlay is railway-themed during the transfer; area scenery is built by the same staged ownership system as the ordinary Castle walk.
- Arrival commits only when the destination is genuinely active, station is present and arrival position is walkable and in the canonical outdoor park bounds. The normal camera and controls resume. The original departure position remains unchanged until that commit. A cancel or error returns to the safe actual active land.
- Real local account, coins, pins and inventory are not written by Railroad. Current avatar is copied only for its temporary rendered journey actor. Existing area music fades out/in with transit and respects preferences; there is no new soundtrack.
- Multiplayer uses the established canonical outdoor `park` room before and after; presence is hidden while riding/loading (same precedent as existing attractions). No invented server room or schema change.

## Zone memory and ownership

The original castle seam is unchanged. Fantasyland's existing staged scenery and new station are disposed on return. The train scene itself is disposed **before** the destination loads, on either success, cancellation or error.

The initial full park is not yet a wholly separate scene per land. Three safe front-only synchronous factories are now explicitly scoped at their *creation*, using existing room-owned resource snapshots:

1. Town Square streetscape (Storybook Store/Transportation Co).
2. Both Main Street covered arcades.
3. The original decorative railway station details and plaques.

The shared cached shopfront plaque material and texture are prewarmed outside those scopes. Front static scopes are not released until the rear scene passes **all** existing staged and graphics guards. Before returning to Main Street, the runtime transactionally rebuilds those scopes in hidden stages while the rear remains usable. A rebuild failure disposes the partial front rebuild and retains the rear, rather than presenting a broken Main Street. World root references are replaced with valid new roots before controls resume. Hidden Mickey markers and public collision layouts are not destroyed or relocated.

The remaining front assets (including asynchronous bespoke GLBs, animated gardens, admissions gate state, shops, guest guides, shared skyline/castle/terrain, and cached material consumers) are **suspended, not all disposed**. Do not claim full memory unloading or a complete per-land partition.

Next architecture step: split the monolithic initial `makeScene` into data-owned Esplanade/admissions, Main Street, and shared castle/seam factories. Explicitly manage async bespoke asset ownership/material-cache lifetimes, on-render observers, stateful guide/gate/interaction registrations, and a reversible destination-stage transaction when leaving any land. A future actual server-side separation of public outdoor room namespaces requires a separate coordinated schema/protocol review; this vertical slice intentionally keeps the existing canonical public room.

## Verification

- `node tests/railroad-routes.mjs`: legal board and arrival coordinates, closed routes, real canonical position checks, duplicate prevention, both directions, asynchronous cancellation and full failure rollback.
- `NODE_PATH=... node tests/railroad-scene.mjs`: actual Babylon NullEngine station/model/seat/wheel/tunnel on both compact and desktop, geometry budget, exact disposal, explicit zone ownership and failure.
- `NODE_PATH=... node tests/railroad-front-static.mjs`: three actual front builders over multiple exact return cycles, shared cached plaque/castle assets survive, injected front rebuild failure leaves rear intact, existing two arcade marker anchors and actual valid photo sightlines retained.
- `BABYLON_JS=... CHROMIUM_EXECUTABLE=... NODE_PATH=... node tests/railroad-visual.cjs`: actual WebGL ride module and ticket UI in mobile/desktop, both directions.
- `QA_PROFILE=mobile QA_FAILURE=1 QA_ARCADE=1 BABYLON_JS=... CHROMIUM_EXECUTABLE=... NODE_PATH=... node tests/railroad-browser.cjs`: actual offline guest-lab park entry, station boarding, real trip, streamed rear, cancel, return, injected failed rear load, original castle seam, actual arcade approach and photo. No production account/reward writes. Desktop is the same test using QA_PROFILE=desktop (physical Safari/iPhone verification remains separate).

Exact mobile/browser resource counts may vary by asynchronous bespoke arrival and lazy cast construction; the deterministic ownership test asserts exact known asset allocations and release without falsely demanding fixed entire-scene counts when independent lazy assets load.
