# Fantasyland Royal Gardens (private visual candidate)

The existing 71 × 41 m court is unchanged geographically. The design is intended to make the existing Paris/VMK-style zone feel as composed as Main Street instead of expanding it. Reference study: Disneyland Paris courtyard seen from the castle gallery, the landscaped Lancelot carousel and the renovated slate/rose setts (references are visual research, no downloaded photos are included):
- https://www.laughingplace.com/w/articles/2020/05/07/photo-tour-sleeping-beauty-castle-disneyland-paris/
- https://www.looopings.nl/weblog/19653/Fotos-Disneyland-Paris-fleurt-Fantasyland-op-met-nieuw-straatwerk.html
- https://www.disneyphotoblography.com/2019/08/overlooking-fantasyland.html

## Original authored assets

- Seven physically scaled flat promenades and carousel circulation ring with textured individual slate/rose/cream setts, narrow soldier courses, four heraldic rosette inlays. The central walkable Sword mosaic recalls the Paris octagonal field without adding stairs or new colliders. All path surfaces are above existing paving, below historic inlays, and are not pickable/collidable.
- Seven formal planted islands in previously empty surrounding court, each sharing its own conservative existing-style layout footprint. Clipped topiary and rich layered botanical arrays, original ground-bed rose/petunia atlas deliberately distinct from tree cherry blossoms; original sculpted fluted limestone urns and gold-trim iron lanterns at opposite ends. Existing horticultural and practical-light material batches are reused; no mobile point lights, shadow maps, new frame animation, or new visitor interactions.
- Existing Snow White, couture boutique, carousel, cottage, Sword/well, Small World seam, gallery portal ownership, rail approaches, benches and quest floor markers preserved. Small World and other areas are unchanged (formalCourt option is off by default in shared garden kit).
- Compact welded six-vertex ornament beads and closed-end low-memory slender rods preserve original carousel/roof silhouettes while removing duplicated vertices; desktop full original ornament geometry stays intact.

## Verification

Source baseline is live portal-only Build0053 `93527b447eb3fd5f86ebed0fdaceac8e20057df0` (not the held avatar candidate); no production deployment, accounts, database, reward, catalogue or audio changes. The former exterior Pirates/Jungle Cruise footprints now contain two landscaped beds and the north-side path runs toward the existing scenic Seven Dwarfs Cottage, not a fake opening. Both real ride portals remain upstairs in the castle gallery.

The exact outdoor Build0053 memory harness (including existing Railroad station and actual three Hidden Mickey inlays, excluding relocated gallery portals) passes strict 280k vertices/10,000,000 bytes at 275,282 vertices and 9,933,525 bytes, versus baseline 287,469 vertices and 10,024,661 bytes (baseline exceeds both limits). Two load/unload cycles return exact resource counts. Existing compact smaller timber and ceramic allocations retain the original logical artwork and UVs. Re-run after combined railway station update.

Existing older checks reproduced on unchanged Build0052: return camera radius expectation at Snow White; obsolete 12 vs 8 horses when old test expressly requests compact both times. Legacy outdoor portal targets are now out of date after Build0053. Current 0053-aware connected path tests pass all 17 named approach/return/seat/landmark points at 0.34 m and .50 m clearance, open north-side cottage promenade, unchanged seam, carousel loop and Snow White queue. All 20 Hidden Mickey legal geometry approaches pass including actual rear three inlay markers with full-contour raycast at both LODs; physical hosts remain real paving. Physical iPhone Safari has not been verified; actual WebGL and phone-sized Chromium review is separate.
