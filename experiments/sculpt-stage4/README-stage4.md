# Virtual Kingdom avatar stage 4: animation-ready male prototype

This experimental avatar is derived from the editable, reference-led Step 3 sculpt. The full anatomical mesh is retained in the Blender master. The exact published CC0 MakeHuman joint definitions and original weights are mapped to 61 deforming bones with at most four normalized influences per vertex. Separate wardrobe meshes include a navy varsity jacket, straight-fit denim, trainers, a toggleable decorative pin lanyard and optional classic round-ear headwear. The rig has eight in-place animations: Idle, Walk, Run, Jump, Wave, Dance, Pose and Sit. The browser export is a standard GLB, baked PBR materials, skinned mesh and named clips. The body surfaces hidden by this specific wardrobe are omitted only in the GLB, preventing poke-through and reducing geometry. The full anatomical source remains in the editable Blender file for future outfits.

## Reproduce
- Start with the Step 3 editable `Virtual-Kingdom-Male-Classic-Refined.blend`.
- Place the stage 3 `sculpt-classic-v3.py`, `source-manifest.json`, `fetch_source.py` and `source/` beside these scripts. The pinned CC0 assets can be regenerated using `python fetch_source.py`.
- Blender 4.3+ commands (all in the same directory):
  - `blender -b Virtual-Kingdom-Male-Classic-Refined.blend -t 4 --python-exit-code 1 -P build_rig.py`
  - `blender -b Virtual-Kingdom-Avatar-Rigged.blend -t 4 --python-exit-code 1 -P polish_wardrobe.py`
  - `blender -b Virtual-Kingdom-Avatar-Rigged-Polished.blend -t 4 --python-exit-code 1 -P finish_rig.py`
  - `blender -b Virtual-Kingdom-Avatar-Rigged-Final.blend -t 4 --python-exit-code 1 -P extra_clips.py`
  - `blender -b Virtual-Kingdom-Avatar-Rigged-Complete.blend -t 3 --python-exit-code 1 -P optional_headwear.py`
  - `blender -b Virtual-Kingdom-Avatar-Rigged-Complete.blend -t 4 --python-exit-code 1 -P validate_rig.py`
  - `blender -b Virtual-Kingdom-Avatar-Rigged-Complete.blend -t 5 --python-exit-code 1 -P export_avatar.py`
The source and texture inputs are explicitly licensed CC0; the detailed license and exact source revision are in the Step 3 manifest. Mesh, outfit finishing, animation and integration changes are original to Virtual Kingdom.
The first avatar is intentionally limited to a compatible male classic/slick-back style, varsities, denim, trainers and round ears. Existing broader character choices need authoring before they can use this asset, and must keep their legacy visuals in the meantime.

## Verification
Skeletal weight normalization, finite vertex results, neutral geometry and edge-length changes over sampled poses are checked by `validate_rig.py`. Actual Babylon browser rendering, named animations and cosmetic visibility are tested using the local preview. Real mobile device performance requires playtesting.
