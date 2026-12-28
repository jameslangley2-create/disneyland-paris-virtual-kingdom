# Disneyland Paris Virtual Kingdom

A browser-first 3D social exploration prototype inspired by the spirit of classic virtual theme-park worlds.

## Virtual Kingdom 0.6 — Main Street visual overhaul (in progress)

- Added procedural repeating surface maps for stone paving, limestone, brickwork, painted plaster, slate roofing and natural ground.
- Applied more detailed materials to the castle, park surfaces and Main Street facades instead of relying on flat colour alone.
- Added kerb stones to define the promenade and additional facade quoins and moulded architectural bands.
- Kept the work browser-native and procedural so it can be delivered through GitHub Pages without a large asset download.
- This is an important visual step, not photorealism yet: bespoke high-resolution PBR texture sets, authored 3D building assets, realistic glass and advanced lighting still need further work.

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
- **0.6 — Main Street visual overhaul (in progress):** richer materials, facade detail, paving and realistic architectural assets
- **0.7 — Castle and entrance visual overhaul**
- **0.8 — Arrival hub visual overhaul**
- **0.9 — Shop interiors and atmosphere**
- **1.0 — Performance and visual polish**
- **Later — Park expansion and ride-inspired mini-games:** new themed lands and coin-reward activities
- **Later — Social world:** multiplayer and shared park experiences

## Notes

This is an original fan-made prototype and is not affiliated with, endorsed by, or sponsored by The Walt Disney Company or Disneyland Paris. Visuals are procedural placeholders; later releases can replace them with custom art and more detailed park environments.


## Current development — Main Street shop update

The current build adds contextual visits to four Main Street destinations: Café Belle, Discovery Arcade, Castle Gifts and Market Street Bakery. Each destination has its own collectible pin available for Park Coins. The Emporium remains available from the main toolbar with the Castle Discovery Pin.

- Walk close to a shopfront and select **VISIT SHOP**.
- Buy a shop pin with earned Park Coins and view it in the Pin Album.
- Coins, purchased pins and the first-discovery rewards are saved in the browser's local storage on that device/browser.
- This is local single-player progress for now; accounts and cloud synchronisation are not implemented.

The development focus has changed: we are prioritising visual quality in the arrival hub, Main Street and castle before expanding the park. The current 0.6 pass introduces procedural surface maps and extra architectural detailing. Bespoke high-resolution PBR assets and detailed 3D models remain future work.


### Main Street interiors

The four Main Street shop buildings now use open-front ground-floor shells with visible interiors. Each has a furnished counter, display shelves, merchandise props, a shop sign, and warm interior lighting. The shopfront glass is translucent so the interiors can be seen from the street. Players can walk into the open shop spaces and use the nearby visit prompt to browse the shop's pin. These interiors are procedural Babylon.js geometry rather than imported art assets.


## Virtual Kingdom — pin collecting foundation

The old generic pin album is being replaced with a VMK-inspired collectible system.

- Pins are individual enamel-style badge designs with a metallic rim, coloured enamel face, themed artwork, collection name, rarity and release label.
- The lanyard is a public display board with up to 15 visible pin slots, inspired by VMK's original 15-pin display.
- Players can choose which owned pins to display, remove pins back into storage and select one displayed pin as their active pin.
- The backpack stores collected pins that are not currently displayed and reserves a section for future park items and souvenirs.
- The pin catalogue is data-driven and includes core park/location designs, character-themed designs and seasonal/event designs (for example Halloween and winter releases).
- Existing locally saved pin purchases are migrated into the new pin inventory where possible.
- Inventory is saved locally in the browser using the `vk-inventory` key. It is not yet connected to an online player account.

### Pin system roadmap

1. **Collecting and display:** enamel badge artwork, pin catalogue, lanyard and backpack.
2. **Seasonal releases:** timed collections, event sets, limited editions and rarity.
3. **Pin abilities:** equip an active magic pin and trigger a defined ability with a cooldown.
4. **Trading:** player-to-player offers, trade confirmation and safe server-side ownership transfer. This requires the future multiplayer/account backend; it is not simulated as live trading in this single-player prototype.

The pin designs in this prototype are original fan-made interpretations and placeholders, not official Disney merchandise artwork.


### Toolbar and collectible pin artwork polish
- Bottom toolbar navigation now uses one central click handler with explicit routing for Emporium, Lanyard, Backpack, Map and My Avatar. The Emporium shortcut selects the Emporium shop directly; navigation clicks no longer bubble into other game controls.
- Toolbar targets have clearer mobile sizing, touch behaviour and keyboard focus states.
- Replaced emoji-centred pin placeholders with individually illustrated, original SVG enamel badge designs: castle, café cup, arcade entrance, gift box, bakery pastry, mouse-ear character icon, fireworks, Halloween castle and winter castle.
- Artwork includes layered metal rims, enamel gradients, raised outlines, highlights and themed illustration details. These are original fan-project designs, not official Disney artwork.


### Movement and control reliability pass
- Mobile has a dedicated virtual joystick on the left and separate Run and Jump buttons on the right. The joystick and action buttons support independent simultaneous touch pointers.
- Desktop movement uses W, A, S and D; Space triggers a jump. Shift remains an optional desktop run modifier.
- Movement is calculated relative to the current camera direction, with diagonal input normalised to avoid faster diagonal travel.
- Jump uses a simple gravity/grounded simulation. Controls reset on pointer cancellation, window blur and tab visibility changes to prevent stuck movement.
- This remains a browser prototype; device testing is still required to validate touch behaviour across real phones and desktop browsers.


### Zone map and quest journal foundation
- Added a persistent top-right mini-map for the current Arrival Hub and Main Street zone, with a live player marker and clickable shortcut to the full map.
- The Map toolbar button opens a larger illustrated map of the current zone. A zoom slider lets players zoom in and out; the zoomed-out setting frames the whole zone.
- Added a Quests toolbar entry and a starter Quest Journal that reflects the existing two discovery objectives. The journal is a foundation for future quest tracking, rewards and objectives.
- Map art is currently a lightweight procedural 2D illustration over the existing 3D zone, not a surveyed park map or live navigation path.


### Current-zone map detail pass
- Reworked the Arrival Hub/Main Street map with a clear courtyard, fountain, named park gates, promenade paths, individual shop markers, castle gardens and Sleeping Beauty Castle landmark.
- Added a north compass and a labelled future-expansion marker so the map can grow as new lands are built.
- The live player marker remains visible while the map updates; the zoomed-out view frames the whole current zone.
- This remains an illustrated schematic. The future expansion marker is a planning placeholder, not a playable area or a confirmed park layout.


## Arrival experience rebuild — Hub and pre-gates forecourt

The current development focus is now the complete arrival sequence, not park expansion. The new layout is designed as two connected spaces:

- **Arrival Hub:** enlarged courtyard with a prominent central tiered fountain, left-side Guest Services pavilion, interactive park-news billboard, benches, planters and warm lanterns. The player now spawns inside this larger hub.
- **Fantasia Gardens-inspired forecourt:** a broad landscaped transition with a reflecting pool, floral island, split pedestrian promenades, formal hedges, garden railings and gazebo structures.
- **Disneyland Hotel-inspired entrance:** a pink-and-cream Victorian facade with a central clock tower, red slate roofs, teal awnings, balconies and a central passage. The entrance approach includes a decorative park arch and stylised ticket-scanning lanes.
- **Interactive news:** the billboard can be clicked/tapped, and a contextual **READ PARK NEWS** prompt appears when the player approaches. It opens the in-game news panel, which is a foundation for future announcements and events.
- **Guest Services:** a distinct pavilion is positioned on the left side of the hub and reserved for future guest utilities.
- **Map:** the current-zone map now shows the expanded hub, Guest Services, news board, gardens, hotel entrance and Main Street.

The real-world references used for this layout are the Fantasia Gardens forecourt (central pond, floral display, paths, water features, themed planting, gazebos and poster displays) and the Disneyland Hotel entrance (Victorian pink facade, clock tower, teal awnings and park entry beneath the hotel). This is a fan-made, procedural interpretation rather than a one-to-one architectural replica. See the project research notes in the development conversation.

This is still procedural Babylon.js geometry and materials. It is a larger, more recognisable layout foundation; higher-detail custom models, PBR materials, animated water and performance testing remain later polish tasks.


## Arrival Hub restoration and enclosure pass

- Isolated the Arrival Hub scenery block so a hub-only graphics error cannot blank the Main Street and castle buildings.
- Added a formal low stone perimeter with capped walls, decorative piers, metal detailing and an open approach toward Fantasia Gardens.
- Added layered flower beds, clipped shrubs and seasonal-colour blooms around the inside edges of the walls.
- Guest Services is accessible by selecting its pavilion sign and through a contextual prompt when standing nearby. Its panel introduces park information and planned guest support utilities, with a shortcut to the zone map.
- The park-news billboard remains clickable and the READ PARK NEWS prompt remains available when nearby.
- The hub remains the current development focus; no new lands are being added until its visual layout is approved.
