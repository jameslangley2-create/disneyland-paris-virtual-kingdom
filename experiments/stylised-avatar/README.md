# Stylised avatar preview

Serve the repository root over HTTP and open [the studio](http://localhost:8000/?avatarLab=studio). For example, start a local server from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Choose **Enter Park** to go to Character. Drag to rotate, choose **Face** or **Body** and use the movement selector to test a look. Enter the Esplanade to check the same character at game scale. Return to Character from the bottom bar.

## Preview scope

- The URL without a query keeps the regular model. The existing anatomical experiment still uses `?avatarLab=1`. Only `?avatarLab=studio` loads the new meshes and controls.
- A fresh studio session reads existing character, inventory and progress data on the same origin if available. The studio writes to `vk-avatar-studio`, `vk-inventory-studio` and `vk-progress-studio`. Graphics and input preferences remain shared. A failed model load still uses the separate save keys.
- The male and female variants share a base mesh, with changes to the face, body proportions and hair. Both use the game's existing animation, inventory, ownership and equipment systems. Switching between the two curly defaults picks the corresponding hairstyle. Both styles remain selectable.
- This is a first art pass. Check hair and headwear, waist and sleeve fit in motion, and frame rates on physical phones before changing the default.

## Source and testing

`sculpt.py` generates the five joint-local meshes in `stylised.glb` with Blender 4.3. To regenerate, run this in a fresh background process from the repository root.

```sh
blender -b -t 2 --python-exit-code 1 -P experiments/stylised-avatar/sculpt.py
```

The GLB contains geometry only. The game creates the skeletons, skin weights, clothing, face, materials and animation at runtime. The loader expects tightly packed float positions and unsigned 16-bit indices. Keep those settings if re-exporting.

Run the offline rig test with Node 20+ and a local Babylon.js UMD build, or install `babylonjs` and omit the environment variable.

```sh
BABYLON_LOCAL_JS=/path/to/babylon.js node experiments/stylised-avatar/verify.mjs
```

This tests both models and cycles through 576 combinations of body, build, face, skin tone and kit. It samples the other controls, checks skin weights, eyelids and morph targets and watches resource counts. It does not assess visual fit or GPU performance.

For a browser smoke test, check a fresh save and an existing character, switch kits or owned clothing, walk and jump, reopen Character and reload. Confirm the original save is unchanged. Block `stylised.glb` and repeat to check the standard model fallback.
