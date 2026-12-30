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
