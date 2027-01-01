# Blanche-Neige et les Sept Nains – playable dark ride

An original stylized, reference-informed reconstruction of Disneyland Paris's ride.
It follows documented Paris scene order and the 28 July 2026 finale changes,
but the track and scenery are **not a measured 1:1 survey**. The attraction's
3-D models, proportions, textures, signs and vehicle are constructed locally,
with original generated scenic illustration textures for the theatrical flats.
There is no downloaded Disney model, footage, recording, narration or music.
The 150-second ride duration reflects commonly reported ~2½-minute actual
travel time, not queue/loading time. No soundtrack is supplied.

## Scene reference

- User visual reference: [2026 low-light Disneyland Paris ride POV](https://youtu.be/6u48TsfxT3o?is=7d8YdlGtoYX4rW16). Exact moving video frames were not accessible in development; the official refurbishment stills and published scene descriptions were used as visual references, without extracting video or audio.
- [Official Disneyland Paris attraction description](https://www.disneylandparis.com/en-gb/attractions/disneyland-park/blanche-neige-et-les-sept-nains): mine cart, classic story and family dark ride.
- [Official Disneyland Paris July 2026 refurbishment](https://news.disneylandparis.com/en/whistle-while-you-work-behind-the-scenes-of-the-refurbishment-of-blanche-neige-et-les-sept-nains/): restored cottage, renewed painted figures and final scene's Snow White figure / Prince and horse mural.
- [Paris–California comparison](https://www.mickeymousepark.com/disneyland-article.aspx?FontSize=1&Ident=1973&Page=5): three-row French named mine cars, cottage opening, castle drawbridge, boulder and Paris happy ending.
- [Historical ride layout and Paris distinctions](https://en.wikipedia.org/wiki/Snow_White%27s_Enchanted_Wish#Disneyland_Park_(Paris)): Paris classic 1983-style sequence and Paris gem cart, not California's 2021 redesign.
- [Paris ride guide](https://julieears.com/us/attractions/blanche-neige-et-les-sept-nains/): approximate ride duration and scenes.

The scene progression is boarding, cottage, Queen at window/forest castle view,
gem mine, vultures/drawbridge, mirror transformation, dungeon, poison apple
cauldron, boat, scary woods, cottage door, cliff, happy finale and unload.

## Interior art pass

- `characters.js`: original smooth profile/loft character bodies, bespoke
  face surfaces and rounded eye/lip details, individualized hair and headwear,
  articulated hands/arms, fabric and complexion textures, all seven distinct
  dwarfs, Snow White, Queen, witch, musical instruments, bouquet and apple.
- `details.js`: carved cottage timberwork, wash basin, stove, utensils,
  layered faceted mineral clusters, Gothic window, ornamented mirror,
  skeletons, feathered vultures, cauldron, wooden boat, haunted sculpted tree
  faces, cottage exterior, rocky cliff, arched bridge and woodland scenery.
- Original painterly stage backgrounds and alpha-cutout layers:
  `art/finale.webp`, `art/finale-edge.webp`, `art/peaceful.webp`,
  `art/forest.webp`, `art/mirror.webp`, `art/window.webp`,
  `art/foliage.webp`. Approximately 0.89 MiB total, optimized WebP. No
  external images, model downloads or remote art URLs are required.
- Stage-scoped warm/cool spot and fill lighting, soft contact shadows,
  selective jewel/cauldron halos, textured floor materials and curved,
  themed portal masks. No global bloom, strobe, camera shake, or audio.
- Static batches remain material-local, and articulated figure groups retain
  local transforms. Coarse-pointer mode lowers tessellation, rock and masonry
  detail, and density while preserving all story beats. Small distant figures
  use scale-appropriate geometry on both modes. Asset textures are shared.
- The ride's route, 150-second duration, vehicle path, camera position and
  target samples, scene order, abort/completion semantics and existing reward
  integration are unchanged.

### Regression checks

Run `node tests/snow-white-ride.mjs` with Babylon.js installed, or set
`BABYLONJS_PATH` to a locally installed Babylon.js UMD build. Set
`VK_COMPACT=1` to exercise the coarse-pointer geometry profile without a DOM.
The test verifies the same 14 sections and 150s track, exact pose samples,
finite mesh positions/normals/UVs and indices, desktop/mobile geometry
budgets, single completion, restart/abort, disabled lights and disposal.
The oriented car body clears the narrowed scenic end masks by at least
0.258m across all 28 stage entrances/exits.

## Entry/controller API

`createSnowWhiteRide(scene, {reducedMotion,onComplete,onAbort})` builds a ride
on demand in a separately bounded backstage area (x760–806, z±35). The live UI may instead await
`createSnowWhiteRideAsync(scene,{signal,onProgress,onComplete,onAbort})`: this
constructs real show stages one at a time, yields between them so loading UI
can paint real progress (initial materials, fourteen stages, final assembly),
and cancels/cleans up without starting the ride or requesting a reward. All scenery
and lights begin disabled. `start({reduceMotion})` resets the car and enables
the current and neighboring show scenes. `update(dt)` expects seconds, clamps
a frame to 0.1s, and does not advance when the caller stops ticking, allowing
tab-hidden and pause behavior. `pose()` supplies seat position, yaw,
cameraPosition, cameraTarget, scene title/id, elapsed, duration and progress.
`setReducedMotion(value)` removes ambient motion and reduces camera pans; no
strobe or violent camera shake is used. `abort()` hides the ride and never
calls completion. Upon reaching full duration, the ride disables itself and
calls completion exactly once. `dispose()` releases all owned assets.

The caller must handle entrance validation, camera and player restoration,
secure server-authorized ride reward, and UI. This module does not mutate
game state, park coins, auth or save data.

## Phase 2: theatrical show polish (candidate, 31 December 2026)

- Reference-led 2026 finale architecture: a sculpted **ride-through** stone arch, not the former low bridge alongside the track. The new continuous arched shell has carved voussoirs, raised vine relief, stone coping, flowers and the heroine's woodland tableau atop the deck. The original painted palace/Prince-and-horse artwork remains visible to the left. The car seats and route are unchanged; its view gently lifts towards the figure on approach and levels out before entering the arch. Reduced-motion mode lowers this gaze lift.
- Focused theatrical light for the elevated cottage heroine and the finale, colder saturated mine lighting and a gradual mirror colour reveal. Stage-scoped light inclusion remains local, with no global bloom, strobe, shadow-map or fog changes. Painted scenic art displays its own pigment rather than adding a white emissive tint.
- Larger faceted mineral veins, washbasin utensils and stacks of dishes, three-dimensional woodland animals at the blue cottage window, and the carved clock's small songbird. Existing scenic illustrations remain local assets and no copyrighted source music, film footage or ride models are fetched.
- Refined character eye shape/catchlights, complexion, bodice colouring, real curved eyelid blinks, and different restrained motions for musicians, miners, heroine and witch. Mining picks are anchored to the actual hand joint, and Dopey works with a pick instead of bringing a garden bouquet into the mine.
- Existing 150-second ride, all fourteen section IDs, unchanged rail samples, existing completion and cancellation semantics, account rewards and prior pin ownership remain separate. Tests check the new arch's swept-car clearance, smooth raised gaze, finite moving geometry, prop hierarchy and all existing route/resource-cleanup requirements. Desktop/mobile renders and real device stability must be reviewed before publishing.

Compact mode retains foreground characters at their prior mesh fidelity, but reduces tiny background shrub/ground prop density, secondary primitive tessellation and distant cliff actor tessellation. Seven scenic WebP images are decoded at a maximum 768-pixel long edge into stage-owned textures on compact devices (full size retained on desktop). The immediate locally drawn fallback and asset-ready/error metadata support cold loading, corrupt-file recovery and screenshot QA. Disposal cancels image callbacks and prevents stale canvas/texture updates. This cuts persistent decoded texture area by about half while preserving the original illustration and alpha silhouettes.

Matched portrait WebGL review led to an additional smooth first-reveal gaze towards the cottage heroine, Queen's balcony and mine worker, plus a more distinctly fractured, matte mineral rock profile and tileable painted ore fracture map. The mine worker receives a restrained warm spot among the cold blacklight colours. These retain the seated camera location and use cubic entrance/exit blends; tests check all three character bearings and the local gaze angular step.

The matched bridge approach also prompted an authentic upper woodland treatment: scenic forest painting behind the deck, an original low-cost painted blue-black ceiling of irregular leaf silhouettes and softly lit raised foliage/branches at the wings. All new upper flats are above the open track, with overhead plane clearance at 5.225m; no open-air sky sphere or global brightening is used. The previously verified heroine spot remains the focal light.

## 0.5 hero-scene sculpt and surface refresh (candidate)

Four hero tableaux receive original dimensioned set surfaces rather than new
story beats. The mine's separately floating rounded boulders are replaced by
continuous irregular fractured wall and overhead strata meshes with embedded
quartz seams, staged jewel clusters and detailed timber joinery. The dwarfs'
cottage has actual stringers and turned stair balusters, dimensional porcelain
bowl profiles, painted folk ceramics, carved cupboards and contact shading.
The eerie forest has bark-specific split-grain pigment, forked root shapes,
small bracket fungi and a dark hand-painted overhead canopy. The finale retains
the 2026-style open bridge and heroine pose, with chamfered individual stones,
lichen-and-ivy dressing, shaped flowers and a small scenic brook at the wings.

Six procedural authored albedo maps (oak, ashlar, bark, mineral, folk ceramic,
linen) are plane and cylinder UV compatible. Their surface normals are generated
from the same authored height field, with compact mode only using the mineral
normal map. The compact maps have a maximum 192px edge, and the desktop maps
384px. All assets are scene-owned and disposed by the existing lifecycle. The
mine retires older wall shapes without changing the established deterministic
random call sequence, so adjoining scenic arrangements remain stable.

The 150-second route, all fourteen existing story scenes, three curved themed
turns, actor positions, car and camera samples, entry/exit/reward logic and
music are not changed. Use `tests/snow-white-hero-visual.cjs` with
`QA_BASELINE_DIR` to capture paired actual seated views in compact and desktop
WebGL and measure geometry, decoded texture estimates, route poses and cleanup.

Actual compact WebGL review confirmed more continuous fractured mine scenery and carved cottage detail. The bridge faces now use separate planar dressed-face vertices and outward normals on the bevels to avoid false concavity under stage lights. The haunted-forest ceiling retains its restrained nocturnal palette, with a slightly more legible mirror-free bark rim at the actual first approach.

## Blue-hour exterior readability pass

The authentic curved Blanche-Neige attraction title keeps its original stone shape and French lettering. Arc-length atlas coordinates sharpen the gilded words, and a separate small letter-only emissive mask makes the entrance readable without lighting the whole plaque. The actual recessed arch and original walk-up ride trigger stay unchanged; a matte amber vault/backdrop and lantern materials suggest the practical interior light. The leaded Queen window has a restrained baked chamber glow, while the existing Queen cameo timing, reduced motion and visibility conditions remain unchanged. No dynamic lights or extra shadows were added. All new textures remain 256 px or less on compact devices.

## Overnight atelier graphics iteration (separate review candidate)

The original fourteen tableaux, rail path, 150-second timeline, camera
position/targets, three-row cart size, and authenticated Snow White award
(50 existing Park Coins and first daily Castle Key) remain intact. This
pass changes the scenery, lights, and visual staging only. The existing
Queen-to-witch change takes place slightly earlier *within the same
mirror tableau*, so both figures are visible in the same unaltered
seated camera. The existing two vultures and dungeon figures were
composed within their original scenes; no story beat or room was added.

- New purpose-built `show-architecture.js`: carved oak station frame,
  actual sloped boarded ceiling, terracotta side platforms, custom
  Gothic/radial-voussoir arch geometry, recessed iron-barred cell frames,
  rib-vault chambers, staggered stone courses, and continuous irregular
  cavern/cliff rock surfaces. No exterior or ride trajectory changes.
- Original directional pigment/relief maps in `hero-surfaces.js`: natural
  weathered limestone, straw, stucco, oak, bark, mineral surfaces, and
  painted cavern ripples. Compact keeps two small stone/mineral normal
  maps and shares the original scenic textures. The dark woodland
  overhead painting is shared between five tableaux.
- Original sculpted `show-vehicle.js` creates the weathered wooden
  three-row mine car with properly curved profiles, timber joint lines,
  leather/iron material finish, rounded edges, and namesake plaque
  inside the prior physical envelope. All new assets dispose with the
  ride; no global shadows, post-process effects, remote art, downloaded
  music, or additional render targets.
- Stage-local existing light groups have purpose-selected hero spots,
  practical forged lanterns, floor pigment and soft local color cues.
  Compact geometry remains under the established 1.1 million vertex
  guard, with distant walls using a lighter 34-vertex dressed stone
  profile and full 50-vertex bridge hero bevels kept.

QA entry points:
- `node tests/snow-white-ride.mjs` desktop; `VK_COMPACT=1` for compact,
  with `BABYLONJS_PATH` set to local Babylon.js if needed.
- `node tests/snow-white-hero-stone.mjs` and
  `node tests/snow-white-transitions.mjs` for face winding and all
  three continuously covered inter-room curves.
- `node tests/snow-white-overnight-geometry.mjs` for the actual
  oriented swept-body clearance and original local cart dimensions.
- `node tests/snow-white-overnight-visual.cjs` with local Babylon.js,
  Chromium, and exact `QA_BASELINE_DIR`. The 20 matched actual seated
  views span all 14 tableaux and several key reveals; comparative
  route/camera poses and exactly-once lifecycle are checked.
- `node tests/overnight-snow-white-browser.cjs mobile` (or desktop)
  uses the actual game entry and a local isolated PGlite fixture,
  never a hosted player account. Verifies cancellation, abort,
  completion, existing verified wallet and daily-key receipt.
- `node tests/treasure-keys-hidden-mickey-db.mjs` retains broader reward
  regression. No production migration or economy logic is changed.

Emulated compact WebGL and CPU geometry are not physical iPhone
benchmark results. The route is an original approximation, not a
surveyed one-to-one replica of the real Paris attraction.
