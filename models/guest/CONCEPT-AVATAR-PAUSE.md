# Concept avatar pause notes

Paused on 2027-01-01 to save weekly usage. Live game on `main` is unchanged.

## What’s done

- Owner decision recorded: drop Charmotion Theo/Mia, buy nothing, upgrade the current live avatar (`models/guest/stylised.js` and the existing rig, skeleton, and clothing system).
- New branch `cursor/live-avatar-concept-48f5` was created from latest `origin/main` (Build 0062). Charmotion files stay only on the older `cursor/concept-explorer-avatars-48f5` branch and are not part of this work.
- Inspected the live guest: `avatar.js` rig, `stylised.js` body fit, hair groups, wardrobe slots, lanyard, peer copies, and the unused `prototype-bespoke-adult-avatars` experiment. That prototype uses a separate skeleton, so it is reference only; clothing compatibility requires the current rig.
- Draft helper `models/guest/concept-explorer.js` sketches tousled boy hair, a high girl bun, an olive cropped explorer jacket, navy tee / black crop top, belt, pins, cargo extras, and chunky trainers on the existing joints. It is **not wired in**, not playable, and not a visual checkpoint.

## Next steps for the current-avatar upgrade

1. Wire `concept-explorer.js` into `createExplorer` so hair groups, outfit `explorer`, and shoes `chunky trainers` dress on the live rig. Keep existing clothes, shop items, multiplayer copies, and mannequins working.
2. Add a clearer girl body variant on the same skeleton without changing bone lengths or clothing bind space.
3. Push the face toward the concept: more expressive eyes, better head shape and features, improved materials and shading, while staying phone-safe.
4. Make the concept outfit a wearable set: olive cropped jacket with rolled sleeves, chevron and pins, navy tee or black crop top, lanyard, brown belt, olive cargo trousers or joggers, chunky trainers.
5. First visual checkpoint: front/side/back compares of concept vs upgraded vs current live, for boy and girl defaults. Do not merge until the owner approves a clear improvement.
6. Then the creator: girl or boy, 5 faces each, independent skin tone for every face, 8+ hairstyles with colours, and a creator screen with a rotating preview.
7. Keep Charmotion assets out of the final PR.
