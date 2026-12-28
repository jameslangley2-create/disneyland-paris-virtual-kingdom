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

## Virtual Kingdom 0.4 — visual transformation foundation

- Directional daylight with a browser-sized shadow map and soft percentage-closer filtering
- ACES tone mapping and adjusted exposure/contrast for a warmer, more cinematic presentation
- Ground shadow reception for the arrival hub, plaza and Main Street
- Additional architectural window framing and paving-joint detail to improve scale and definition
- Performance-conscious shadow casters focused on the player, buildings, trees and castle silhouettes

This is a visual-quality foundation built from procedural geometry; imported bespoke park models, high-resolution PBR texture sets and fully rigged character models remain future art-production work.

## Roadmap

- **0.3 — Player avatars:** first-run character creator, appearance choices and local browser saves; detailed clothing and full character rigging remain planned
- **0.4 — Visual transformation (in progress):** lighting, shadows, materials, architectural detail and a foundation for replacing procedural placeholders with bespoke assets
- **0.5 — Park expansion:** more themed lands, shops and collectible pins
- **0.6 — Activities:** ride-inspired mini-games and coin rewards
- **Later — Social world:** multiplayer and shared park experiences

## Notes

This is an original fan-made prototype and is not affiliated with, endorsed by, or sponsored by The Walt Disney Company or Disneyland Paris. Visuals are procedural placeholders; later releases can replace them with custom art and more detailed park environments.


## Current development — Main Street shop update

The current build adds contextual visits to four Main Street destinations: Café Belle, Discovery Arcade, Castle Gifts and Market Street Bakery. Each destination has its own collectible pin available for Park Coins. The Emporium remains available from the main toolbar with the Castle Discovery Pin.

- Walk close to a shopfront and select **VISIT SHOP**.
- Buy a shop pin with earned Park Coins and view it in the Pin Album.
- Coins, purchased pins and the first-discovery rewards are saved in the browser's local storage on that device/browser.
- This is local single-player progress for now; accounts and cloud synchronisation are not implemented.

The next development focus is giving the shops more convincing 3D interiors and then opening another themed park area. The world is still built from procedural Babylon.js geometry; imported high-detail character and environment assets are a later visual upgrade.


### Main Street interiors

The four Main Street shop buildings now use open-front ground-floor shells with visible interiors. Each has a furnished counter, display shelves, merchandise props, a shop sign, and warm interior lighting. The shopfront glass is translucent so the interiors can be seen from the street. Players can walk into the open shop spaces and use the nearby visit prompt to browse the shop's pin. These interiors are procedural Babylon.js geometry rather than imported art assets.
