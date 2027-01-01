# Concept explorer avatars

Work-in-progress boy and girl player models for the concept turnaround look. These files stay on the draft branch and are not used by the live park on `main`.

## Source and licence

- Characters: **Theo** (boy) and **Mia** (girl) by Charmotion
- Source: https://github.com/charmotion/free-3d-game-characters
- Licence: [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)
- Original GLBs: `source/theo/theo.glb`, `source/mia/mia.glb`
- Licence text: `source/LICENSE-CC-BY-4.0.txt`

## Modifications

The Charmotion meshes are being restyled toward the olive explorer concept. Current work in progress:

- Clothing and hair recoloured
- Theo’s hood removed
- Theo’s head scaled down and body lengthened
- Olive jacket, pin, lanyard, belt, cargo, and trainer pieces added
- Hair and clothing shells are not yet replaced with concept-matching meshes
- The current girl export still has broken hair and clothing textures

Rebuild:

```sh
blender -b -t 2 --python-exit-code 1 -P models/guest/concept/restyle.py
```
