# Park guides — arrival staff

Camille greets guests at the Fantasia Gardens approach; Louis assists with
park admission under the central hotel canopy; Amélie welcomes admitted
guests beyond the station and explains Town Square. Their original navy/teal
uniforms are Cast Member-inspired rather than reproductions of real uniforms.

A guest can tap the guide, use a proximity button on touchscreens or press
**E**. Each interaction uses the existing conversation camera, full map,
focus handling and input release. There are no new quests, purchases or
changes to player appearance. Louis can help open the same free admission
gates **only** when the guest is in the existing valid admission footprint.
The hotel lobby is described when its separately loaded scene root exists.

The actors use the existing compact explorer rig, baked into visible
material batches; all unused clothing/face meshes and rig lights are
disposed. Nearby guides turn slightly towards visitors; reduced-motion mode
keeps them fixed, and distant actors are disabled. No actor is a shadow
caster or requires a live animation skeleton.

Coordinates and collision footprint are defined together in `layout.js`.
Run the checks with a local Babylon UMD dependency:

```sh
BABYLON_LOCAL_JS=/path/to/babylon.js node tests/park-guides.mjs
BABYLON_LOCAL_JS=/path/to/babylon.js node tests/park-guide-dialogue.mjs
node tests/park-collision.mjs
```

The tests cover model construction, disposal, visibility, shared collision,
route reachability, admission access guard, response labels, map return,
Escape and restoration of the existing Phoebe conversation. Mobile physical
device performance and actual integrated browser interaction remain to be
verified.

The integrated game constructs each compact guide only when a visitor approaches their area (with the station guide further gated by free admission). This reduces temporary avatar geometry on initial load. The underlying batch builder can also build all placements for automated verification.
