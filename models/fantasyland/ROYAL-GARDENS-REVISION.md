# Fantasyland Royal Gardens (private visual candidate)

The existing 71 × 41 m court is unchanged geographically. The design is intended to make the existing Paris/VMK-style zone feel as composed as Main Street instead of expanding it. Reference study: Disneyland Paris courtyard seen from the castle gallery, the landscaped Lancelot carousel and the renovated slate/rose setts (references are visual research, no downloaded photos are included):
- https://www.laughingplace.com/w/articles/2020/05/07/photo-tour-sleeping-beauty-castle-disneyland-paris/
- https://www.looopings.nl/weblog/19653/Fotos-Disneyland-Paris-fleurt-Fantasyland-op-met-nieuw-straatwerk.html
- https://www.disneyphotoblography.com/2019/08/overlooking-fantasyland.html

## Original authored assets

- Seven physically scaled flat promenades and carousel circulation ring with textured individual slate/rose/cream setts, narrow soldier courses, four heraldic rosette inlays. The central walkable Sword mosaic recalls the Paris octagonal field without adding stairs or new colliders. All path surfaces are above existing paving, below historic inlays, and are not pickable/collidable.
- Five formal planted islands in previously empty surrounding court, each sharing its own conservative existing-style layout footprint. Clipped topiary and rich layered botanical arrays, original ground-bed rose/petunia atlas deliberately distinct from tree cherry blossoms; original sculpted fluted limestone urns and gold-trim iron lanterns at opposite ends. Existing horticultural and practical-light material batches are reused; no mobile point lights, shadow maps, new frame animation, or new visitor interactions.
- Existing Snow White, couture boutique, carousel, cottage, Sword/well, Small World seam, ports, rail approaches, benches and quest floor markers preserved. Small World and other areas are unchanged (formalCourt option is off by default in shared garden kit).
- Compact welded six-vertex ornament beads and closed-end low-memory slender rods preserve original carousel/roof silhouettes while removing duplicated vertices; desktop full original ornament geometry stays intact.

## Verification

Source baseline is live Build0052 `44e6dc52009c968a218a9e9fb7462b2b2daee405`; no production deployment, accounts, database, reward, catalogue or audio changes. Existing strict 280k-vertex/10,000,000-byte compact no-instancing rear-land regression now passes at 271,295 vertices and 9,876,181 bytes versus baseline 287,858 vertices and 9,860,821 bytes (baseline failed vertex budget). Two load/unload cycles and staged actual builder ownership release return exact scene resource counts. This guard includes court, Small World district, temporary portal exteriors, Imports and Sir Mickey's, not the separate station or player; re-run after integration with other independent tracks.

Existing two stale checks reproduced on unchanged source: return camera radius expectation at Snow White; obsolete 12 vs 8 horses when old test expressly requests compact both times. Current connected path tests pass all 19 approach/return/seat/landmark points at 0.34 m and .50 m clearance, original reserved path points, 19 sampled metres of seam clear, carousel loop and Snow White queue unchanged. All 20 Hidden Mickey legal geometry approaches pass including actual rear three inlay markers with full-contour raycast at both LODs; physical hosts remain real paving. Physical iPhone Safari has not been verified; actual WebGL and phone-sized Chromium review is separate.
