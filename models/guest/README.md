# Guest avatars

## Concept explorer sources (branch work in progress)

Boy and girl concept explorers on this branch start from Charmotion’s free **Theo** and **Mia** models, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), from [charmotion/free-3d-game-characters](https://github.com/charmotion/free-3d-game-characters). Credit: Theo and Mia by Charmotion.

Modification note: clothing and hair textures were recoloured toward the olive explorer concept; Theo’s hood was removed; Theo’s head was scaled down and the body lengthened toward a less chibi silhouette; olive jacket, cargo, trainer, belt, lanyard, and pin pieces were added. The current girl pass still has broken hair and clothing textures. Rebuild with:

```sh
blender -b -t 2 --python-exit-code 1 -P models/guest/concept/restyle.py
```

Run the game from the repository root in a browser with WebGL enabled.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[Enter the park](http://127.0.0.1:8000/) to create a character or continue an existing visit. Use **Character** in the bottom menu to change a saved look. **Appearance** includes the body, build, skin, hair and earrings. **Features** contains face and eye options, nose shapes, facial hair and freckles. **Wardrobe** appears after the starter kit is chosen. Clothes follow normal unlock and ownership rules.

Drag to turn the character, pinch or scroll to zoom, or choose **Turn**. Check layers while walking, running, jumping and waving. In the park, tap your character or press **G** to wave. Phoebe uses the same rig and greets you at the Guest Services window unless you turn on **Reduce motion**. Switching between bodies during first-time creation changes the suggested curls until you make your own choice. New characters start with Ivory skin and no earrings; both choices remain fully customisable. Returning players retain their selections. The second detail pass uses a more adult head-to-body ratio, subtler eyelids and smile, separate skin pore and freckle maps, and matte hair highlights. Earrings are independently selectable; hoops no longer force a second stud.

## Compatibility

| Launch path | Character | Storage |
| --- | --- | --- |
| [Game](http://127.0.0.1:8000/) | New guest model | Regular save |
| [Fitting room](http://127.0.0.1:8000/?avatarLab=studio) | Same model, opens Character on entry | Separate preview save |
| [Classic](http://127.0.0.1:8000/?avatarLab=classic) | Previous explorer | Regular save |
| [Anatomical test](http://127.0.0.1:8000/?avatarLab=1) | Earlier experimental head | Regular save |

The fitting room reads the existing save on the same origin when no preview save exists. It writes separate `vk-avatar-studio`, `vk-inventory-studio` and `vk-progress-studio` keys. Graphics and input preferences are shared. Normal play reads and writes the original keys and supplies defaults for missing fields. The game can use the built-in procedural explorer if a model is blocked or fails to build.

## Model and rig

The five meshes in `stylised.glb` use the same joint origins as the previous character. Run this from a fresh Blender 4.3 background process to rebuild the geometry.

```sh
blender -b -t 2 --python-exit-code 1 -P models/guest/sculpt.py
```

The loader expects tightly packed float positions and 16-bit unsigned indices. The game builds skin weights, facial targets, eyes, hair, clothing and movement at runtime. Both bodies share a skeleton and mesh layout. The second head shape uses the same vertex order, which allows the eyelids and smile to fit both. The clothing fit applies to the torso and its seams, embroidery and fasteners together. Test fit from the back as well as the front.

## Regression tests

With Node 20+ and a local Babylon.js UMD build, set `BABYLON_LOCAL_JS` to its absolute path. The rig checks can also use an installed `babylonjs` package. Browser checks require Playwright and Chromium and the server above.

```sh
node models/guest/verify.mjs
for mode in desktop mobile existing studio blocked construction classic
do
  node models/guest/browser-check.mjs "$mode" || exit 1
done
```

The rig checks exercise 576 combinations of body, build, face, skin tone and kit. They sample other controls, check weights, eyelids and morph targets, and verify that changing body and changing back restores the clothing. Browser checks cover character creation, editing, old saves, movement, fallback and isolation. The mobile check emulates a touch viewport. Validate performance and clothing fit on physical phones separately.

## Grooming and face detail pass 3
Six additional hairstyles: textured crop, taper fade (new short brown-haired default), slick back, layered waves, buzz cut and bald. Five additional facial-hair choices: heavy stubble, short boxed beard, circle beard, Van Dyke and handlebar moustache. Existing options remain. Individual tapered 3D facial hairs follow the shaped head with shared colour and a matching soft painted underlayer. Smaller iris and eye aperture, softer brow and cheek shading, and a more restrained expression reduce the doll-like look; this is still a stylised character rig, not a photorealistic scan. Saved colours, hair and accessories remain independent.

## Character materials pass 4
Subdued, more adult facial proportions, smaller ears with fitted jewellery, refined nose/cheek sculpt and quieter closed mouth. The 128px generated pore relief complements the existing skin tint; wool, denim twill and ribbing use original mipmapped weave and low-intensity normal maps for the player. Staff use the diffuse material variant to keep the rig lightweight. The default light-skinned, no-earring taper fade guest and all existing styles are retained.
