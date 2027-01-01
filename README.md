# Disneyland Paris Virtual Kingdom

A browser-first 3D social exploration prototype inspired by the spirit of classic virtual theme-park worlds. The current public build is **0.3**; later visual-development passes are iterative work within this pre-release build, not a claim that the game is approaching 1.0.

## Online accounts, shared world and Character profile (pilot)

The guest game remains fully playable, using the same device-local progress and controls. Accounts are opt-in and **disabled until a dedicated authenticated Supabase project is configured**; the title screen's Accounts preview explains the setup state and does not request credentials while disabled.

Once provisioned, a registered player can sign in by email, confirm their account, reset their password and resume a separate cloud avatar, Park Coin wallet, purchases, pins/lanyard and discoveries from another device. New account profiles start with 250 Park Coins. Existing guest saves are preserved but not imported into the online economy: local save balances cannot be trusted as server currency.

The database owns all purchase prices, item ownership and one-time discovery/character greeting awards. Browser clients can never submit an arbitrary balance, item collection or reward amount. Avatar appearance and visible-pin selections are validated against account ownership.

The authenticated social pilot uses private database RPCs instead of the disabled legacy Realtime channel. Signed-in guests with completed characters can see nearby players in outdoor Esplanade, park and Disney Village zones, wave, use zone quick-chat with 17 approved phrases, request and accept friendships, block players and report chat. Player codes are opaque public IDs, never account IDs or email addresses. Character previews are cosmetic and remote movement is interpolated from updates about every 1.4–2.8 seconds. Closed interiors are not shared, and private messages, unrestricted chat, trading and player collisions are not included.

The Character menu now shows a live rotating full-body avatar, equipped slots, Park Coins and the first five displayed pins, with links to the full lanyard, wardrobe and appearance editor. Guest and authenticated saves remain separate. Nearby online players use the same authored articulated avatar and canonical wardrobe as the local player, including facial features, hairstyles, hats and clothing; farther players use the detailed rig at reduced visual complexity. The social RPC returns only allowlisted cosmetic values, not account identifiers, email, wallet or private inventory data. Resource cleanup and appearance changes are covered by tests/peer-avatar.mjs.

**Owner setup:** [Supabase deployment and security checklist](supabase/README.md), [browser account integration](online/README.md). Only a public project URL and publishable/anon key belong in `online/config.js`. Keep secret keys, database passwords and service-role credentials off the repository and out of the browser. Keep the legacy Realtime rollout disabled; require email confirmation and configure the published game's exact redirect URL. The separate social_enabled database setting gates the authenticated RPC pilot. Test on two independent signed-in devices before broader testing.

Local verification: `tests/online-db.mjs` uses actual PostgreSQL via PGlite with simulated Supabase identity; `tests/online-account.mjs` tests mock Auth and interface; `tests/multiplayer.mjs` exercises two mocked clients and real Babylon geometry; `tests/online-progress.mjs` tests normalization and serialized updates. The private social SQL test (tests/social-db.mjs) checks permissions, presence, chat, social graph, isolation and reports; tests/social-presence.mjs checks two client controllers and remote rendering lifecycle. A two-identity hosted rollback test also passed. Real independent devices still need a live field test. Free Supabase is suitable for a small initial pilot within its published limits; check [current pricing](https://supabase.com/pricing) before expanding.

## Fantasyland — Sleeping Beauty Castle passage and Snow White’s Scary Adventures

Walk directly over the bridge, through the vaulted castle passage, and into the first Fantasyland courtyard. The existing castle gallery and dragon remain optional side visits. Snow White’s attraction is on the visitor-left, as in Disneyland Paris; the themed facade and queue threshold lead to a guided 150-second ride through 14 scenes, including the cottage, mine, magic mirror, cauldron, forest, apple, cliff and revised happy finale. The track, original scenery and figures are procedural, reference-inspired recreations at compressed game scale, not surveyed one-to-one geometry. The ride plays no extracted original audio.

Complete the full ride to receive 50 Park Coins; exiting early awards nothing. Account rewards are server-timed, fixed-value and idempotent, with one active ride per authenticated player. Guest rewards remain separate and local. Outdoor social presence continues through the castle and courtyard; riders are hidden from outdoor peers. The minimap and full map include the new route.

See [ride design references](models/snow-white/README.md), [reward rollout/security](supabase/ride-rewards-README.md), and tests/fantasyland-route.mjs, tests/snow-white-ride.mjs and tests/ride-db.mjs. The reward gate requires the hosted migrations before activation.

## Main Street U.S.A. — VMK Shop of Fortunes redesign

The authentic Paris-inspired exterior now leads into an original 3D interpretation of the classic VMK Emporium: rich velvet curtains, twilight windows, an illuminated astrological rug, theatrical oversized fortune cards, gold-trimmed counter, curio shelves, blue teacup, miniature train, rocket and boat portals that tease future lands. A central fortune-telling cabinet features a bespoke animated clockwork Esmeralda. The shop uses the normal third-person follow camera with indoor collision limits. The room has a matching local map and dedicated original instrumental parlour-waltz loop, with no outdoor track overlap. The original vintage-inspired shop interface has Specials, Pins, Clothing, and a future Furnishings section.

Margot sells available pins and wearable items for Park Coins. Esmeralda retains her first-visit 40-coin reward and exclusive pin, then 20 coins every twelve hours. The authenticated reward uses the database clock and an atomic row lock; guest rewards remain local. Room transitions restore outdoor camera, lighting and audio. Teleporters currently preview future areas; they do not transport players to unfinished lands.

Visual references: [VMK Legacy room](https://www.vmklegacy.com/kb/rooms/43-emporium), [original VMK player guide](https://www.disboards.com/threads/vmk-players-guide.957598/), [VMK shopping](https://www.disneysonlineworlds.com/VMK%3A_Shopping), and [Paris Emporium interior](https://julieears.com/en/shops/emporium/). All 3D geometry, illustrations and room soundtrack are original, not extracted from VMK.

## Main Street U.S.A. — second visual pass, Casey’s Counter and photos

Distinct painted shop-display scenes, additional period street details, upgraded arcade exhibits and midpoint murals/mosaics. Casey’s Corner is now enterable through the marked Main Street door and contains a baseball-themed counter with Charlie, offering a collectible Casey’s Hot Dogs pin for 100 earned Park Coins. The closed façades elsewhere remain decorative. Three original placeholder character meet-and-greet figures (Mickey, Minnie and Donald) award 100 Park Coins each on the first greeting, and let visitors repeat a two-character photo pose and save their own PNG keepsake. The save records greeted character IDs without overwriting prior collectibles. No real-money transactions.

## Main Street U.S.A. — Paris façade and arcade pass

Town Square leads past the real-park-inspired shop rows towards a newly spaced Central Plaza and the existing work-in-progress castle. Visitor-left is Liberty Arcade (world +X), visitor-right is Discovery Arcade (world -X). Both run continuously behind the shops, with open ends and side-street connections. In the initial architecture pass, the majority of storefronts are decorative; the existing souvenir and wardrobe panels remain available near the corresponding storefronts. The castle, Emporium systems and quest design remain work in progress.

Sources for the overall layout: [Disneyland Paris Main Street U.S.A.](https://www.disneylandparis.com/en-gb/destinations/disneyland-park/main-street-usa), [official Disneyland Park overview](https://news.disneylandparis.com/en/disneyland-park-discovery/), and [official Walt’s history and Flower Street location](https://fans.disneylandparis.com/en/visit-of-walts-an-american-restaurant/). Architecture is original reference-inspired geometry at compressed game scale, not a measured replica or imported park photographs.

## Esplanade and guest update

[Enter the park](https://jameslangley2-create.github.io/disneyland-paris-virtual-kingdom/). Tap your character or press **G** to wave. Try **Wave** in the Character movement preview. Talk to Phoebe at Guest Services for a greeting, directions, the map and quests. The clock above her window shows Paris time.

The Fontaine des Étoiles has a Blender-built armillary sphere, fluted basins and gilded trim. Water flows in two shader passes. The simpler stone fountain stays in place if the model cannot load. Follow the terracotta inlays past the flower beds to the pin stall or open the illustrated Park News board. The Esplanade, gates and park keep the same route.

To rebuild the fountain with Blender 4.3 and run the two touch checks with Playwright, first serve the repository on localhost port 8000.

```sh
blender -b -t 2 --python-exit-code 1 -P models/esplanade/sculpt.py
node models/esplanade/check.mjs
node models/esplanade/check.mjs --missing-model
```

## Virtual Kingdom 0.3 foundation

- Added a title splash screen with Click to Play, creator credit and single-player / planned multiplayer status.
- The start button leads into character creation before entering the Esplanade.
- Character colour choices use readable names instead of hexadecimal colour codes.
- This is an early work-in-progress build by WeezyJim. Multiplayer is planned but is not currently available.

## Virtual Kingdom 0.7 — Esplanade visual overhaul (in progress)

- Reworked the Esplanade inner-courtyard paving with a denser cut-stone joint pattern.
- Added a radial stone-and-brass paving medallion around the central fountain, including fine radial inlays.
- Added layered fountain crown details and water highlights.
- Added clipped multi-tier topiary, individual multi-petal flower geometry and formal planting around the fountain and promenade.
- Added wall lanterns, brass fittings, and architectural cornice, pilaster, mullion and striped-canopy details to Guest Services and the pin-trading stall.
- Kept the upgrade in Babylon.js and procedural geometry so the current browser deployment remains intact. These are a visual-quality step, not a claim of photorealism; imported high-detail models and authored PBR texture sets remain the next major art-production step.

## Virtual Kingdom 0.6 — Main Street visual overhaul (in progress)

- Added procedural repeating surface maps for stone paving, limestone, brickwork, painted plaster, slate roofing and natural ground.
- Applied more detailed materials to the castle, park surfaces and Main Street facades instead of relying on flat colour alone.
- Added kerb stones to define the promenade and additional facade quoins and moulded architectural bands.
- Kept the work browser-native and procedural so it can be delivered through GitHub Pages without a large asset download.
- This is an important visual step, not photorealism yet: bespoke high-resolution PBR texture sets, authored 3D building assets, realistic glass and advanced lighting still need further work.

## Virtual Kingdom 0.3 — avatar customisation foundation

- First-visit character creator with character name and appearance choices
- Selectable hairstyles (classic, long, bun, spiky and curly) plus male/female character presentation and outfit silhouettes (adventurer sash, royal cape and collar)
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

## Virtual Kingdom 0.5 — park visual refresh (Build 0046)

- Main Street: authored architectural relief and window reveals, baked facade shadow shading, richer Victorian material details, original dimensional illuminated Emporium signs, bespoke Blender-authored Casey’s Corner storefront and canopy, and readable raised fascia signs.
- Arrival: expanded station forecourt with 16.95m gate-to-station separation (previously 13.95m), paved width up to 33.6m (previously 21.6m), height-aware camera clearance and gradual recovery after the gates. Town Square flagstaff no longer obscures the aligned Main Street camera.
- Fantasyland: compact sculptural foliage, original Snow White gilded sign and warm entry recess, original timed Queen cameo, richer cottage joinery and fractured mine scenery, and Small World regional lighting/material polish. Existing ride routes, timing and rewards are unchanged.
- No new playable land. Existing accounts, economy, social systems and all Build 0045 Fireworks features remain intact.
- Visual validation uses actual matched Babylon WebGL desktop and compact browser renders, an iPhone-sized Chromium full-game guest test (hotel visits and castle crossings), camera/navigation regressions and exact resource cleanup. Physical iPhone Safari testing remains outstanding.

## Virtual Kingdom 0.4 — visual transformation foundation

- Directional daylight with a browser-sized shadow map and soft percentage-closer filtering
- ACES tone mapping and adjusted exposure/contrast for a warmer, more cinematic presentation
- Ground shadow reception for the arrival hub, plaza and Main Street
- Additional architectural window framing and paving-joint detail to improve scale and definition
- Performance-conscious shadow casters focused on the player, buildings, trees and castle silhouettes

This is a visual-quality foundation built from procedural geometry; imported bespoke park models, high-resolution PBR texture sets and fully rigged character models remain future art-production work.

## Stylised-realistic avatar overhaul

- Replaced the original basic avatar shapes with a layered 3D character featuring shaped proportions, detailed face, expressive eyes, brows, ears, nose and smile.
- Added articulated arm and leg pivots, hands and fingers, layered shoes, tailored clothing details, buttons, pocket, belt and outfit accents.
- Male and female character presentation options are available in both first-time character creation and the Character panel; the selection is saved with the avatar.
- Hairstyle options now include classic, long, bun, spiky and curly styles.
- Existing colour names, outfit styles, local avatar saving, third-person camera and movement remain in place.
- This is a browser-generated Babylon.js prototype model. It is a substantial step beyond the old primitives, but not yet a bespoke artist-authored GLB character, advanced facial rig or final AAA-quality animation set.

## Roadmap

- **0.3 — Player avatars:** first-run character creator, appearance choices and local browser saves; the detailed stylised-realistic model and articulated limb pivots are now implemented; advanced rigging and bespoke GLB assets remain planned
- **0.6 — Main Street visual overhaul:** richer materials, facade detail and paving
- **0.7 — Esplanade visual overhaul (in progress):** detailed courtyard paving, fountain ornament, planting, lanterns and architectural trim
- **0.8 — Castle and entrance visual overhaul**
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


## World structure locked — VMK Esplanade → Disneyland Park gates → Disneyland Park

The world is organised into three connected stages:

1. **Virtual Kingdom Esplanade:** the player's social home base and starting location, inspired by the original VMK Esplanade. It contains the central fountain plaza, Guest Services, park-news board, pin-trading stall, landscaped perimeter and a broad processional promenade.
2. **Disneyland Park entrance gates:** a clear architectural threshold at the end of the Esplanade. The gates open when the player approaches and chooses to enter.
3. **Disneyland Park recreation:** the playable park begins beyond the gates, with Main Street U.S.A. and Sleeping Beauty Castle as the first major landmarks. Future lands expand from this park area, not from the Esplanade.

The previous Fantasia Gardens / Disneyland Hotel forecourt sequence has been removed from the hub-to-park route. The Esplanade is now the hub in its own right; the park gates lead directly into the park recreation. The zone map, contextual guidance and Quest Journal language follow this structure.

The Esplanade includes a covered, interactive pin-trading stall with a counter and enamel pin display; tapping it opens the player's lanyard. Quests remain accessible through the Quest Journal toolbar button, not a physical quest billboard. A large welcome billboard with an original Virtual Kingdom crest sits on the rear perimeter wall. The plaza is enclosed by themed stone walls, with a wide central opening leading into the park-gate promenade. These are foundations for future live social trading and richer quest/event functionality. The park-news board and Guest Services remain interactive.

The hub combines the fountain model with procedural Babylon.js geometry and materials. The 0.7 Esplanade art pass adds denser paving, fountain inlays, more detailed planting, wall lanterns and pavilion/stall architectural trim. No new park lands have been added in this rebuild. Visual asset quality, runtime testing on mobile/desktop and future social/multiplayer systems remain separate development tasks.

### Current player avatars

Players can choose a body and build, change skin tone, hair, facial features and accessories, and see the result in motion before entering the Esplanade. Returning guests can edit their look in **Character**. The wardrobe keeps the starter kit and earned clothing. The new rig supports blinking, smiles, idle motion, walking, running, turning, waving and jump landings.

See the [guest avatar guide](models/guest/README.md) for the 3D source, compatibility links and tests.

### Earlier explorer model

- Eye openings now follow the face mesh, with curved iris/pupil patches, finer lids and less prominent catchlights.
- Sculpted nose and orbital hollows are softened; the lip surface is seated on the head rather than made from separate raised tubes.
- Classic hair silhouette and ear proportions are reduced. The same appearance, wardrobe and movement APIs remain in place.
- Compare face and three-quarter view across skin tones, eye colours, both body types and each starter kit. Regression checks should include a fresh character creation, returning wardrobe, walk/run/jump and the offline mesh fallback.
- VMK Classic's looping D is now a flat cloth print conformed to the actual torso mesh; short sleeves are slimmer and retain the original ringer trim.
- Park Varsity has a finer zipper and pull, collar, pocket welts and smaller stitched crest; Explorer pockets and jacket trims sit against the actual curved garment. Low-contrast fabric grain removes distracting shoulder banding.
- Each starter kit now has a distinct shoe model: white trainers, red canvas high-tops and brown walking boots, with fitted collars, eyelets, lacing and toe details. They share the tested sole contact geometry so locomotion and saves remain compatible.
- Hair now uses a fine, directional fibre map with gentler sculpted grooves; eye whites have subtle lid and corner shading. Refined the varsity collar placement to reduce clipping.

### Arrival refinement and railway preview
Fantasia Gardens now has lower hotel-front seasonal plantings, fuller Floral Mickey planting and a camera boom that shortens around the garden and archway. The under-hotel concourse uses painted iron arches, warm hanging opal lights, colored stone inlays, brushed-metal ticket scanners and transparent opening gates. Louis plus Sophie and Hugo assist with the same free admission action, restricted to the valid entrance footprint. The wider lane remains open for guests.

An original compressed elevated Disneyland Railroad platform, sleepers, track and static steam locomotive are visible at Main Street Station; signage reserves a future ride update. The train is not yet operational. Shared outer navigation boundaries and visible garden rails around exposed future-development edges prevent walking into backstage or undeveloped terrain while keeping City Hall, Main Street, both covered arcades, the hotel and Casey's accessible. The garden route was refined against reference photographs of the Victorian hotel entrance and contemporary contactless gates, without embedding reference imagery.

### Town Square architecture and Storybook Store
Town Square features the original red-brick, blue-trimmed Storybook Store next to City Hall and the closed Main Street Transportation Company across the square. The Storybook Store is now a walk-in Victorian library with timber bookshelves, gilt-spine displays, brass chandeliers, gallery railing and reading table. Enter at the façade, speak to Clara at the counter and return to Town Square using the room's exit button or E. The two arcades remain connected around the new footprints. Clara’s exclusive Storybook Store open-book enamel pin costs 100 Park Coins, with guest and signed-in catalogue support. Tram rides are a future update. Each future enterable shop should have its own costumed host and authentic themed clothing or an exclusive shop pin. See [references and room controls](models/storybook/README.md).

### Disney Village first exterior pass
A signed continuous side promenade connects the Esplanade to a new, walkable Disney Village without requiring park admission. Original reference-led closed exteriors include World of Disney, Disney Style, Disney Glamour, Deco by Disney, Casa Giulia, LEGO Store, Disney Wonders and the relocated fictional Hard Rock Cafe teaser. Stone paving, contemporary landscaping, benches, street lamps, forward-looking lake scenery and a closed development boundary accompany the first pass. The full map includes the Village, the Esplanade soundtrack fades when leaving its original area, and all shop doors remain closed. See [Disney Village layout, reference sources and scope](models/disney-village/README.md).

### Character encounters and Character Master
Mickey, Minnie and Donald have improved sculpted mascot costumes with lighter mobile tessellation, joint-local idle/wave animation and stable photo poses. Realistic queue ropes, check-in signs and uniformed attendants guide visitors to each photo spot. The original 100-coin first-greeting rewards remain, and meeting all three grants a unique non-purchasable Character Master pin and wearable blue-and-pink Stitch ears. Guest and account saves are reconciled and the account reward transaction is server-authoritative. See [encounter design, controls and tests](models/meet-greets/README.md).

### Paris castle and Central Plaza focal-point pass
The original landmark silhouette replaces the placeholder with asymmetric pink Gothic towers, varied curved blue-slate roofs, gilded details, stained-glass rose window, stone entrance turrets and rocky foundations. New Central Plaza geometry adds formal seasonal landscaping, ornate lamps, benches, flush compass paving, a moat and a stone bridge. The castle portal is closed for now; the safe approach preserves Donald's queue and both covered passages. See [castle reference and scope notes](models/castle/README.md).

### Visual refinement pass
Main Street has authored tileable brick, worn limestone sidewalks, restored façade brick/clapboard detail and a subtler turf pattern. Desktop materials get aligned normal relief; compact/mobile uses the baked diffuse detail without additional texture sampling. Two non-pickable batched contact shadow meshes anchor kerbs, facades and lamps without changing collision or movement. Castle interiors and avatar appearance remain the same logical zones and outfit IDs; visuals are refined without new progression, rewards or areas.

### Castle seasonal shop and Castle Fireworks
- Visit La Boutique du Château from the castle passage for seasonal clothing and the Castle Christmas pin (125 Park Coins). All shops use the normal perspective third-person camera, with indoor collision limits and no mini-map; the outdoor camera returns upon exit.
- The opposite passage door leads upstairs to the gallery and the Castle Fireworks game. This original implementation draws on VMK's timing-and-shape-matching gameplay: five stages, 36 shells, a 75-second show, and keyboard, mouse or touch controls.
- Completing the show earns 25, 50, 75 or 100 Park Coins based on score, plus an exclusive Castle Fireworks pin on the first completed attempt. Guest records stay local; online protected reward RPCs, a server-validated replay and a public nickname-only best-score leaderboard persist account records. A replay validates timing and scoring, not proof of physical inputs; this is a pilot leaderboard, not a tamper-proof competition.

## Release 0.4 — Paris park experience

This is the current milestone for browser-first Virtual Kingdom, superseding the older exploratory roadmap entries above. The park uses original assets and a stylised, detailed 3D interpretation of Disneyland Paris, rather than a photogrammetric reproduction.

- **Paris approach:** Esplanade, Fantasia Gardens with a properly spaced floral portrait and pond, Disneyland Hotel lobby and admission, Railroad station, Town Square, Main Street and covered arcades, Central Plaza and walk-through castle to the first Fantasyland courtyard. Fences and existing routes remain bounded.
- **Shops:** enter Casey’s Corner, The Storybook Store, Emporium, La Boutique du Château, Disney & Co. and Boardwalk Candy Palace. Each uses a fixed VMK-inspired room-scale view; the minimap automatically stays hidden indoors and restores outside. The two new shops offer unique Toy Shop (85 Park Coins) and Candy Palace (80 Park Coins) enamel pins, with a curated wardrobe at Disney & Co.
- **Graphics:** Main Street gains actual-park inspired street trees, flush iron grates, flowering lantern baskets and deeper red brick tram bands; arrival garden and blossom canopy geometry has softer, more organic silhouettes. Existing material textures, landmark silhouettes and mobile quality modes remain.
- **Character encounters:** cast member check-in, marked queue checkpoints, classic photo poses, waves and synchronized dance. Repeats are free and preserve the first-greeting and Character Master reward rules.
- **Games:** Castle Fireworks (five stages, 75 seconds, performance-tier rewards, first-play prize and account leaderboard), and the Snow White ride (50 coins for full completion). Original artwork and game implementations, no extracted music.
- **Social:** account-based cloud saves, detailed remote player appearance, chat and friends pilot; registered player rewards are server-authoritative. Email confirmation delivery configuration remains separate from gameplay. Real-world player load and physical phone hardware performance remain to be validated.

References used for this release:
- [Official Main Street, U.S.A. overview](https://www.disneylandparis.com/en-gb/destinations/disneyland-park/main-street-usa)
- [Imagineering: Eddie Sotto on Main Street design](https://fans.disneylandparis.com/en/eddie-sotto-the-origins-of-main-street-u-s-a/)
- [Disney & Co.](https://www.disneylandparis.com/en-gb/shops/disneyland-park/disney-and-co) and [Boardwalk Candy Palace](https://www.disneylandparis.com/en-gb/shops/disneyland-park/boardwalk-candy-palace)
- [Official Paris character encounters](https://www.disneylandparis.com/en-gb/entertainment/characters-at-disneyland-paris)
- [VMK Legacy Emporium archive](https://www.vmklegacy.com/kb/rooms/43-emporium) and [VMK emote reference](https://www.disneysonlineworlds.com/VMK_Emotes)

### Bespoke models — asset library pass 1

A reusable Blender-to-GLB pipeline now supplements the procedural world. The first authored assets replace the Town Square bandstand, period lanterns in Town Square/Main Street/Central Plaza, and accessible Central Plaza timber benches. The assets include shaped lathed metal, open carved scrollwork, raised roof shingles, bevelled wooden boards and brass fixings, with individually named material meshes, imported vertex normals and a generated oak finish. They load without blocking the title screen and preserve the original models if any asset fails. Existing walkways, seats and room interactions remain unchanged. See [asset source, specifications and reference photos](models/bespoke/README.md).

### Bespoke Main Street Station and arrival courtyard

The original Main Street Station GLB replaces the earlier block-built structure with open arches, ornamental Victorian ironwork, stained glass, a broad entrance-side roof and a separate rear clock tower. The admissions-to-station distance is increased from 9.75 to 13.95 game units (43%), with a widened, open-air Station Plaza, decorative paving, side flower beds and period lights. Gate guides, collision, railway alignment, camera limits and maps follow the shared layout. All three portals remain accessible and the train remains a stationary scenic feature. See [station references and Blender sources](models/bespoke/README.md).

### Castle circulation correction

A widened ground-floor hall now sits between the entrance and Fantasyland
vestibules. The left staircase opens the gallery and the right seasonal
boutique remains accessible; a Merlin crystal-display alcove occupies the left
rear. The dragon cavern now has its own signed western entrance and return
path beside the drawbridge, entirely separate from the upstairs gallery.
The gallery's story displays, Fireworks game, and safe downstairs/ Fantasyland
exits remain accessible. See [castle references and layout](models/castle/README.md).

**Release checklist:** With every deployed update, refresh
[`models/esplanade/park-news.js`](models/esplanade/park-news.js) with the date,
headline, in-world poster teaser, and a concise player-facing description of
the actual new features. Bump the import cache version for the board and game
and verify the Gazette reader, so the board never advertises a stale release.

### Walkable Castle Fireworks rooftop

The bespoke rooftop is now an explorable fixed-camera 3D room with the guest's
custom avatar, tap/click-to-walk, desktop controls, a navigable mosaic terrace,
three traversable stairs and functional numbered game doors. A compact banner
retains Play, Instructions and High Scores, while the existing five-round
solo game and rewards remain exactly as before. The Park Gazette was refreshed.

### Castle Fireworks replay progression

The rooftop now has a personal-best and reward collection panel. Bronze,
silver and gold medal pins unlock at 11,000 / 19,000 / 27,000 points; ten gold
shows earn Fireworks Champion. Earn a Castle Key every time you reach
30,000 points, redeem for a fixed 25-coin chest and first-chest pin, and
replay directly after the result. Online rewards are validated server-side.

### Main Street shopfronts and proportions

The street-facing ground floor is taller relative to the authored guest avatar, while upper-floor forced perspective, building footprints, roof shapes and paths are preserved. Five Main Street shopfronts and the castle boutique use real 3D shelf merchandise and lit open-look portals to the playable rooms; Flora’s fashion display is scenic and keeps its doors closed. The product-specific displays include books, toys, candy jars, treats, fortune curios and seasonal gifts. Shop entry remains the existing E / tap interaction, not a walk through the collision boundary.

Reference: [Disneyland Paris visual merchandise shop-window process](https://news.disneylandparis.com/en/a-christmas-makeover-for-the-shop-windows-on-main-street-u-s-a/?lang=en&page=).

## Third-party character sources

The work-in-progress concept explorer avatars on this branch start from **Theo** and **Mia** by [Charmotion](https://github.com/charmotion/free-3d-game-characters), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original files are kept in `models/guest/concept/source/`.

These models have been modified: clothing and hair were recoloured, Theo’s hood was removed, Theo’s head was scaled down and the body lengthened, and concept jacket, cargo, trainer, lanyard, pin, belt, and hair pieces were added. The current girl pass still has broken hair and clothing textures and is not a finished restyle. The live park on `main` does not use these files.
