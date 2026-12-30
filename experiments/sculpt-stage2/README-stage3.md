# Step 3 • Traditional hairstyle and facial refinement
This is the isolated editable anatomical prototype, not the production browser avatar. James requested a mature, traditionally swept hairstyle and a more natural face after rejecting the curls. The continuous CC0 anatomical mesh remains intact. Corrected facial planes and brows, separate conforming iris caps, dark brown material study, and two fitted CC0 sculpted hair-card options replace the provisional hair study. The refined short04 study also adjusts the iris radius, hairline asymmetry, crown volume and roughness. The alternate short01 is a shorter sculpted hairstyle. The hair is real mesh geometry and alpha-mapped strands, not a painted 2D head.
 
## Reproduce
Use Blender and the existing Step 2 inputs in `source/`.
1. `blender -b -t 4 --python-exit-code 1 -P sculpt-classic-v3.py` produces `MaleBaseClassic-v3.blend`.
2. `python fetch_hair_options.py` selectively extracts the CC0 source hair from the official system assets archive; see checksums. Do not ship source images from the user's visual briefing.
3. `mkdir -p new-hair-assets renders-classic-short04 renders-classic-short01`.
4. `python ../anatomical-avatar/hair_asset.py source/base.obj source/hair-options/hair/short04/short04.mhclo --out new-hair-assets` (repeat for short01).
5. `blender -b MaleBaseClassic-v3.blend -t 4 --python-exit-code 1 -P fitted_hair_short04.py`. Repeat with short01 for the alternative.
6. `blender -b MaleClassicAuthoredShort04.blend -t 4 --python-exit-code 1 -P refine_classic.py`.
7. `blender -b Virtual-Kingdom-Male-Classic-Refined.blend -t 2 --python-exit-code 1 -P validate.py`.
The starter file and reference artwork are not required to inspect the packed editable final Blender file.
 
Next: approve the head/hairstyle before retopology, rigging, modular clothing and in-game animation. Keep all prototype work off live main. 
