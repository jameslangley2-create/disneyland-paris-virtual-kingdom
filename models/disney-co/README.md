# Disney & Co., Main Street U.S.A.

An original, compact 3D interpretation of the Paris toy shop's American
country-fair theme. The Pike County Fair arch, antique band-organ cabinet,
large striped balloon and wicker gondola, stained-glass windows, circus wagons,
carousel-style toy tables and teddy bears are newly modeled and painted in code.
No external photographs, meshes or audio are included; the organ is decorative.

Design references:
- [Disneyland Paris – Disney & Co.](https://www.disneylandparis.com/en-gb/shops/disneyland-park/disney-and-co)
- [Designing Disney – Designing Main Street U.S.A., Disney & Co.](https://www.designingdisney.com/parks/disneyland-paris/disneyland-park/main-street-usa/designing-main-street-usa-disney-co-shop/)
- [VMK Legacy – Emporium](https://www.vmklegacy.com/kb/rooms/43-emporium) for the historical fixed-room presentation, not for copied assets.
- [Disneys Online Worlds – VMK Shopping](https://www.disneysonlineworlds.com/VMK%3A_Shopping) for themed shop inventory/cash-register/pin conventions.

## Integration contract

Import `buildDisneyCoRoom(scene)` (disabled TransformNode root by default)
and the exports from `layout.js`. Keep the existing façade and use entrance
point (11.7,-37.25), return point (11.55,-37.25), and room center (550,0).
The outside predicate is `nearDisneyCoEntry(x,z)`, inside exit is
`nearDisneyCoExit(x,z)`. Spawn at `disneyCoSpawn`, use `disneyCoBlocks`
for room movement, `disneyCoCameraRadius` for ordinary follow camera if needed.
Use the shared `setShopCutaway(root,{...disneyCoRoom,id:'disneyco'},true)`
and `frameShopOverview` for fixed VMK-style camera. Four ceiling/chandelier
material batches have `classicHide:true`; the striped hot-air balloon remains
visible in the cutaway to preserve the shop silhouette. Restore cutaway on exit.

Instantiate `disneyCoKeeper` through the existing guest NPC rig and integrate
the catalog into the authoritative game/backend shop. The canonical IDs are
`disney-co-toy-pin` (85 Park Coins) plus existing purchasable clothing
`ears`, `roses`, `crimson`, `royal`. This module does not grant currency or
modify saved state. Existing player status, social isolation, map/HUD hiding,
and purchase policy remain root game responsibilities.

## Tests

`node tests/disney-co.mjs` checks exterior access, catalog, all walkable
routes, and shared overview framing. Set `VKBABYLON` to an installed Babylon
UMD path to additionally test actual desktop/mobile geometry, scoped lights,
and reversible cutaway.
