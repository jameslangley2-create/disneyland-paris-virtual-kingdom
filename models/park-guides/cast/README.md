# Virtual Kingdom cast wardrobe
First authored cast wardrobe built from the 61-joint classic guest anatomical source and its licensed MakeHuman geometry. Uniform coat and tailored trousers share the current skeletal foundation, with separate lapels, shirt insert, brass buttons, badge, role-coloured scarf and polished shoes. Admission/hotel shoulder tabs, scanner belt unit, Casey's cap and apron, confectioner's apron, and the female-presenting bun/ponytail are switchable meshes. Each placement selects the role palette and appropriate accessories from `styles.js`. Only Idle and Wave are exported for fixed staff. The female cast variant is a first sculpt from the same rig, not a new player preset.

Source: MakeHuman CC0 anatomical base and shape targets, pinned revision `a8bc2d54ff0ac92e78ff71431b1023eda42bf482`; original avatar sculpt, tailoring and rig by Virtual Kingdom. Female morph uses `makehuman/data/targets/macrodetails/caucasian-female-young.target` and `caucasian-male-young.target` from that revision alongside `makehuman/data/3dobjs/base.obj`. Garment designs are original park-inspired uniform designs, not exact real-world cast costumes.

`build_cast.py` is the authoring/export script. Place it alongside the original editable `Virtual-Kingdom-Avatar-Rigged-Complete.blend`, `skin-base-baked.png`, and `source/{base.obj,caucasian-female-young.target,caucasian-male-young.target}`. Run Blender 4.3+ in background with the source opened:
```
blender -b Virtual-Kingdom-Avatar-Rigged-Complete.blend --python build_cast.py -- male
blender -b Virtual-Kingdom-Avatar-Rigged-Complete.blend --python build_cast.py -- female
```
The live runtime loads each asset on demand, clones the individual materials, disables the old compact avatar only after successful load, and pauses animation when out of view. Placement, picking, collision, prompts, shops and economy remain on the existing guide. Esmeralda's automaton and costumed meet-and-greet models are unchanged. Reduced Motion freezes the idle pose.
