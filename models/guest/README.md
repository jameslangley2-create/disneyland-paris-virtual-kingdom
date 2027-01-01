# Guest avatars

Run the game from the repository root in a browser with WebGL enabled.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[Enter the park](http://127.0.0.1:8000/) to create a character or continue an existing visit. Use **Character** in the bottom menu to change a saved look. **Appearance** now has a single creation flow: body, build, one complete Select Face preset, skin, hairstyle and hair colour, eye colour and facial hair. **Wardrobe** remains available to returning characters. The separate nose, eye shape/size, brow, freckles and earrings controls are retired; their legacy stored values stay intact until a new complete Face is deliberately chosen. Clothes follow normal unlock and ownership rules.

Drag to turn the character, pinch or scroll to zoom, or choose **Turn**. Check layers while walking, running, jumping and waving. In the park, tap your character or press **G** to wave. Phoebe uses the same rig and greets you at the Guest Services window unless you turn on **Reduce motion**. Switching between bodies during first-time creation changes the suggested curls until you make your own choice. New characters start with Ivory skin and no earrings. Returning players retain their exact old choices until a new Face choice. The refreshed portrait uses authored six-face sculpt shapes, layered eye pigments, subtle eyelids, textured brow fibres, skin shading calibrated to both deep and light tones, seven revised original Blender hairstyles with compact LODs, lower-hair motion with fixed skull/hat anchors, tailored cloth and hands.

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

The loader expects tightly packed float positions and 16-bit unsigned indices. The game builds skin weights, facial targets, eyes, hair, clothing and movement at runtime. Both bodies share a skeleton and mesh layout. Six independent head shapes use compatible vertex order, allowing fitted eyelids and smile motion across them. The clothing fit applies to the torso and its seams, embroidery and fasteners together. Test fit from the back as well as the front.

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
