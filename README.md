# Disneyland Paris Virtual Kingdom

A browser-first 3D social exploration prototype inspired by the spirit of classic virtual theme-park worlds.

## Virtual Kingdom 0.3 — avatar customisation foundation

- First-visit character creator with character name and appearance choices
- Selectable hairstyles (classic, long, bun and spiky) and outfit silhouettes (adventurer sash, royal cape and collar)
- Simple 3D eye details, live appearance changes and a persistent My Avatar editor
- Appearance is saved locally in the browser; cloud/account saves and more detailed clothing remain future work

## Virtual Kingdom 0.2

- New arrival hub with welcome and guest-services kiosks, central fountain and landscaped planters
- Grand entrance gates with an explicit enter-park interaction; the player begins in the hub and cannot pass the gates until choosing to enter
- Updated hub-first welcome quest and mobile-friendly entrance prompt

## Virtual Kingdom 0.1

- Babylon.js 3D scene with a third-person follow camera
- Procedural Main Street-inspired park entrance and Sleeping Beauty Castle-inspired landmark
- Keyboard controls (WASD / arrow keys) and touch joystick
- Park Coins wallet, starting balance 250
- Emporium shop interface
- Castle Discovery pin purchase and pin album
- Discovery quest and responsive HUD

## Run locally

Because this project uses ES modules, serve the folder over HTTP rather than opening `index.html` directly.

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy with GitHub Pages

1. Open repository Settings → Pages.
2. Under Build and deployment, select Deploy from a branch.
3. Choose `main` and `/(root)`, then Save.
4. Wait for the Pages deployment to finish.

## Controls

- WASD / arrow keys: move
- Shift: move faster
- Touch devices: use the on-screen joystick
- Start in the arrival hub; approach the entrance and choose **Enter the Park**
- Walk to the castle and the Emporium to discover them

## Roadmap

- **0.3 — Player avatars (in progress):** expand customisation with more hairstyles, face options, wearable clothing models and improved walking/running animations
- **0.4 — Park expansion:** more themed lands, shops and collectible pins
- **0.5 — Activities:** ride-inspired mini-games and coin rewards
- **Later — Social world:** multiplayer and shared park experiences

## Notes

This is an original fan-made prototype and is not affiliated with, endorsed by, or sponsored by The Walt Disney Company or Disneyland Paris. Visuals are procedural placeholders; later releases can replace them with custom art and more detailed park environments.
