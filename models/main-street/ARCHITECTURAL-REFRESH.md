# Main Street architectural refresh — work in progress

The park's authored Paris layout, shop interaction coordinates, doorway heights and footprint remain unchanged. This is a new facade mesh-detail tier, not a new land or a copied photograph.

## Reference study
- Emporium / Flower Street, https://www.dein-dlrp.de/disneyland-resort-paris/disneyland-park/main-street-usa/emporium.html — cream cast-iron lace verandahs, diagonal spandrels, deeply framed arches, roof ridge cresting, blue-green mansard tower and white awnings.
- Walt's official exterior photo, https://www.disneylandparis.com/fr-fr/restaurants/parc-disneyland/walts-american-restaurant — tall salmon and cream paired casements, rounded cornices, recessed green awnings, cast-iron roof crests and an octagonal tower with red domed roof.
- Casey's corner from Disney's own Main Street story, https://fans.disneylandparis.com/en/close-up-on-the-movies-behind-main-street-usa/ — butter-yellow two-storey corner, detailed cream banding, repeated open arch supports and brown high mansard.
- All geometry and painted materials are drawn locally. The photographs inform shape and layering; no photo is copied into the game.

## Implementation and QA
- The new kit generates true horizontal moulding facets, reveal bands, raised stone keystones and narrow sash trim; ornamental verandah bays are open, lacy geometry; roof cresting consists of narrow wrought-iron diamonds and finials.
- The compact profile drops invisible/high-frequency ornament, uses fewer arch points and less cresting decoration. No additional textures or draw batches; 17 unchanged collision footprints.
- Before/after reference fixture uses the exact source models and camera in Babylon.js; it does not authenticate or access production. Final in-world testing is still required.
- Distinct landmark tower profiles: Casey’s tall square steep-roof pavilion and dormer; paneled octagonal Walt’s / Emporium towers with a blue-green mansard and cream ribs. Follow-up: shopfront glazing, shadows, and the existing skyline in wider street views.
