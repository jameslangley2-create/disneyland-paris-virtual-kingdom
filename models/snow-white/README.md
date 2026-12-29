# Blanche-Neige et les Sept Nains – playable dark ride

A first-pass, original procedural reconstruction of Disneyland Paris's ride.
It follows documented Paris scene order and the 28 July 2026 finale changes,
but the track and scenery are **not a measured 1:1 survey**. The attraction's
3-D models, proportions, textures, signs and vehicle are constructed locally;
there is no downloaded Disney model, footage, recording, narration or music.
The 150-second ride duration reflects commonly reported ~2½-minute actual
travel time, not queue/loading time. No soundtrack is supplied.

## Scene reference

- [Official Disneyland Paris attraction description](https://www.disneylandparis.com/en-gb/attractions/disneyland-park/blanche-neige-et-les-sept-nains): mine cart, classic story and family dark ride.
- [Official Disneyland Paris July 2026 refurbishment](https://news.disneylandparis.com/en/whistle-while-you-work-behind-the-scenes-of-the-refurbishment-of-blanche-neige-et-les-sept-nains/): restored cottage, renewed painted figures and final scene's Snow White figure / Prince and horse mural.
- [Paris–California comparison](https://www.mickeymousepark.com/disneyland-article.aspx?FontSize=1&Ident=1973&Page=5): three-row French named mine cars, cottage opening, castle drawbridge, boulder and Paris happy ending.
- [Historical ride layout and Paris distinctions](https://en.wikipedia.org/wiki/Snow_White%27s_Enchanted_Wish#Disneyland_Park_(Paris)): Paris classic 1983-style sequence and Paris gem cart, not California's 2021 redesign.
- [Paris ride guide](https://julieears.com/us/attractions/blanche-neige-et-les-sept-nains/): approximate ride duration and scenes.

The scene progression is boarding, cottage, Queen at window/forest castle view,
gem mine, vultures/drawbridge, mirror transformation, dungeon, poison apple
cauldron, boat, scary woods, cottage door, cliff, happy finale and unload.

## Entry/controller API

`createSnowWhiteRide(scene, {reducedMotion,onComplete,onAbort})` builds a ride
on demand in a separately bounded backstage area (x760–806, z±35). All scenery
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
