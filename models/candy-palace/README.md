# Boardwalk Candy Palace
An authored walkable room inspired by the current Disneyland Paris confectionery, especially the 2025 refurbishment: illustrated Atlantic City backdrop behind the registers, candy-filled gilt columns, colourful dispenser wall, seashell terrazzo with wave mosaics, Victorian coral/teal details, candy jars, pastry counters and model balloons. The mural and all geometry, ornaments, textures and signs are original; no photographs, Disney illustrations, sponsorship artwork, recordings or real prices are embedded.

Reference for visual accuracy:
- [Disneyland Paris dining/shop listing](https://www.disneylandparis.com/en-gb/shops/disneyland-park/boardwalk-candy-palace)
- [Official Imagineering refurbishment preview](https://news.disneylandparis.com/en/a-sneak-peek-of-the-new-gourmet-experience-atboardwalk-candy-palace-before-it-reopens-on-april-11-2025/)
- [Official 2025 reopening photography](https://news.disneylandparis.com/en/mars-wrigley-and-disneyland-paris-strengthen-their-partnership-to-offer-a-new-gourmet-and-colorful-experience-to-the-boardwalk-candy-palaces-visitors/)
- [Independent interior photos](https://www.laughingplace.com/disney-parks/disneyland-paris-boardwalk-candy-palace/)

## Integration
- Import `buildCandyPalace` from room.js and `candyRoom, candyEntry, candyReturn, candyExit, candySpawn, nearCandyEntry, nearCandyExit, candyAttendant, candyBlocks, candyCameraRadius, drawCandyMap` from layout.js.
- Add lazy `world.candy` room record when Main Street exists, with `build:()=>buildCandyPalace(scene)`. Root name `boardwalk-candy-room`; starts disabled. Enter at existing facade walk-up (-11.7,2); spawn (600,6.35), return to same exterior point. Add to `shopLayouts`, `activeShopOverview`, `indoorRoom`, walking collision function, full map drawing and world return record exactly as castle boutique.
- Add candy attendant to pending guides; `candy:true,shopkeeper:true`. Add the candy flag to `guideInCurrentRoom`, `updateParkGuides` signature/visibility and call, and shopkeeper panel routing. Keeper becomes visible behind register at (600,-5.9), reachable from (600,-2.65) without passing through the counter. Use the established economy (new 80 coin candy-palace-pin is implemented by integrating parent).
- Use `beginShopOverview/endShopOverview` as existing castle boutique, automatically hiding the mini-map within room, preserving NPC closeups/full-room geometry and full-dock map. Add entry/exit button and E action. Disable legacy outdoor bakery shop popup when physical Candy Palace available; leave fallback when main street fails to load.
- Include candy when testing conflicting indoor transitions/teleports and castle actions; use `!indoorRoom()` wherever applicable. Do not add a new camera toggle.
- Validate: `BABYLON_LOCAL_JS=/path/to/babylon.js node models/candy-palace/verify.mjs`.

No remote writes; this model's installer is the game integrator.
