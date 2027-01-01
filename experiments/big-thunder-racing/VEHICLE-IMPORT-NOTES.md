# Owner-local original vehicle feasibility (before disc)

The public source project [WDWRacing-tools](https://github.com/ravenDS/WDWRacing-tools) documents PS1 DRM/VRM geometry and texture imports, including cars and characters. In `io_import_dfx/dfx_import.py`, `load_drm()` calls `extract_object_models()`, which yields `(ExtractedModel, obj_addr)` tuples. `_extract_single_object()` reads object descriptors, type/name pointers and submodels; vertices, polygons, bone hierarchy and animation metadata are separately parsed. Blender creates individual objects per extracted model and optional armatures. This is evidence of a feasible isolation workflow, **not proof that the actual Big Thunder racing vehicle is a separate mesh or has published seat/wheel socket data**.

The published [Soul Spiral PS1 filename lookup table](https://github.com/TheSerioliOfNosgoth/SoulSpiral-Official/blob/master/SoulSpiral/Resources/Hashes-DisneyRacing.txt) has 113 entries, with these relevant verified paths/hashes:

| Hash | Asset path | Meaning |
|---|---|---|
| 27B97221 | gk/level/thunder/thunder1/thunder1.drm | Big Thunder geometry archive |
| 27BA97A9 | gk/level/thunder/thunder1/thunder1.vrm | matching Big Thunder textures |
| 24A89906 | gk/level/select/select1/select1.drm | select1 geometry, secondary candidate only |
| 24A9BAD4 | gk/level/select/select1/select1.vrm | select1 textures |
| 24A8BAFE | gk/level/select/select2/select2.drm | select2 geometry, secondary candidate only |
| 24A9D92C | gk/level/select/select2/select2.vrm | select2 textures |

There is no separately named car/kart/vehicle/wheel asset in the table. No evidence of a specific driver or vehicle node name is present. The two select-level pairs are only possible fallback locations, not proven vehicle archives, and should be inspected only if needed after the owner supplies the disc. The existing selective Big Thunder pair extraction is sufficient as a first step. No `.snd`, `.smp`, `.bin` internal level file, soundtrack or commercial game data were fetched or inspected; no original assets are included here.

## With James's authorized PS1 BIN/CUE
1. Run previously prepared local selective Big Thunder DRM/VRM extraction. Keep the commercial files private, never push to the public repo. Run the GPL3 upstream importer separately with original notices, not copied into runtime. Inspect the imported object inventory and exact submesh geometry (name, source object pointer, submodel index, bones) alongside the running game's visual reference. Do not automatically classify by made-up names.
2. Identify the actual Big Thunder racing vehicle, not track-side mine carts or props. Verify whether the driver is a separate object, separate submesh, distinct skin/vertex group or inseparable. If separate, choose only vehicle/body/wheels; if combined, manually isolate the vehicle where there is a clean boundary, or report blocker. Do not retain original driver geometry or character animation.
3. Bake only the reviewed vehicle-only static triangle meshes to an embedded local GLB with named body, four wheel-pivot nodes and optional steering node. Center onto the existing cart origin, +Z forward and uniform metres; use explicit measured axle axes/radii, ground/contact height, and seat position. Review seat and hand placement with actual VK avatar (different body shapes/outfits), adjust pose manually if needed. A single baked mesh with inseparable wheel geometry does not satisfy dynamic wheel calibration; report/fallback rather than invent socket values.
4. Use opt-in `vehicle-calibration.mjs` with the reviewed GLB SHA and manifest. It refuses unexpected mesh names, original driver skin/animation, dependent external resources, and invalid wheel/seat transforms. The adapter is visual-only, wrapping the existing cart pose and physics inputs, and preserves the existing custom avatar. It is **not enabled in the current private Site** and not a claim of exact vehicle import. Run synthetic calibration test with `NODE_PATH=/path/to/node_modules node vehicle-calibration.test.mjs`. After owner disc extraction, validate actual GLB import, alignment, hands and steering, all driver appearances, camera fade, collision envelope, mobile frame rate and two-client consistency before enabling. Physics stays unchanged until a separately justified, tested tune.
