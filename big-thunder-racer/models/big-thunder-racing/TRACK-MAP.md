# Big Thunder Mountain track map

Reference study for the standalone comparison demo of *Walt Disney World Quest: Magical Racing Tour* (Crystal Dynamics / Eidos, 2000). The demo recreates the **layout and racing beats** of the 3D console Big Thunder Mountain Railroad course. It does not copy the original meshes, textures, music, or HUD art.

## Sources

| Source | What it was used for | Confidence |
| --- | --- | --- |
| PlayStation longplay on the Internet Archive (`Walt Disney World Quest - Magical Racing Tour Longplay (PS1)`), frames sampled every 2 seconds from the first Big Thunder race | Corner order, landmarks, HUD, lap timing, item balloons, cave, bridge, arch jump | High for anything visible in those frames |
| Neoseeker FAQ v9.5, “Part 6A: Big Thunder Mountain Railroad” and the controls / weapons chapters | Trophy and shortcut descriptions, powerslide, coins, item list | Medium: written guide, not a video |
| GameFAQs GBC item FAQ by Merit_Celaire | Item names and coin cap of 10 | Medium; GBC rules differ from the 3D versions in places |
| In-game minimap on the start grid | Overall loop shape: start at the bottom, a left-hand bulge, return to the start straight | Medium: the minimap is small and low resolution |

Lap 1 of the sampled longplay runs about **1:37.7**. A published total-time record for the course is **3:24.8**, so a skilled three-lap race is a little over three minutes. The demo keeps the same section order and compresses the lap to roughly 55–75 seconds so a phone race stays short.

Racers in the sampled 3D race: **six karts** (the player plus five rivals). The HUD shows lap `1/3`, position, a coin counter, an item counter, and a white track outline minimap with coloured racer blips.

## Verified lap sequence

Times are race-clock times from the sampled longplay, lap 1. “Seen” means the landmark is visible in a sampled frame. “Guide” means the FAQ names it and the sampled frames did not clearly show it.

| Clock | Section | What the frames show | Status |
| --- | --- | --- | --- |
| 0:00 | Start grid | Checkered line, wooden mining town on the left, red mesas ahead, sunset sky, a “BIG THUNDER MOUNTAIN” banner. Six karts. | Seen |
| 0:04 | Opening straight | Wide dirt, cactus, timber fence, red rock wall on the right, small mine carts parked off the racing line | Seen |
| 0:10–0:12 | First bend | Railroad tracks, a teepee, wooden fence, then a **blue warp ring** over the rails | Seen |
| 0:16 | Mine front | Wooden building with a green door, cactus, another blue ring, rails | Seen |
| 0:20 | Crystal cut | Short dark passage with glowing green crystals and a blue ring, opening back to the sunset mesas | Seen |
| 0:22 | Item straight | Three Mickey-head balloons (green, red, yellow) across the canyon road. These are the item boxes. | Seen |
| 0:28–0:30 | Bridge and falls | Raised wooden bridge, cyan waterfall on the right, fence, coins down the centre | Seen |
| 0:34–0:40 | Canyon | Red spires, sparse grass, dirt road | Seen |
| 0:44–0:47 | Arch jump | Railroad on the left, natural rock arch, kart goes airborne under / through the arch | Seen |
| 0:51–0:53 | River | Reeds, water on the left, a dinosaur fossil set into the cliff | Seen |
| 0:57 | Wide pack straight | Mine building on the left, several karts abreast, rails | Seen |
| 1:01–1:05 | Cave mouth and mine | Green timber cave mouth, then a green-lit cave with rails and mine carts loaded with gold | Seen |
| 1:09–1:15 | Deep cave | Rails, green lamps, a rock column / stalagmite, other karts | Seen |
| 1:19–1:23 | Cave exit | Timber portal, green lamps, wooden fencing, rock arch beyond | Seen |
| 1:25–1:29 | Return rocks | Dirt, wooden building, arrow sign, teepee, item balloon | Seen |
| 1:33–1:37 | Finish straight | Town buildings left, barrels, rock wall right, rails, finish banner, back onto the start straight | Seen |

## Corners, jumps, tunnels

Verified from the frames, in race order:

1. Start straight through the mining town.
2. Slight right-hand opening onto the desert road.
3. Left-to-right bend past the teepee and the first blue ring.
4. Short crystal tunnel.
5. Climb onto the waterfall bridge.
6. Canyon corridor with a crest.
7. Jump through the rock arch. The kart is visibly airborne.
8. Drop toward the river and the fossil cliff.
9. Cave entrance, a darker interior with a rock column, then the timber exit.
10. Right-hand return through the rocks onto the town finish straight.

The cave is a real tunnel: the camera goes dark, rails stay on the floor, and the exit is a separate timber portal. The crystal cut near 0:20 is a second, shorter tunnel.

## Shortcuts and trophies

The FAQ uses Adventure Mode trophy spots as a map of the shortcuts. These were **not** all confirmed in the sampled frames, so the demo treats them as guide-sourced features.

| Guide note | Demo treatment |
| --- | --- |
| Trophy 1: tunnel in the wall on the right, near the beginning. Drive slowly. | The crystal cut stands in for this early tunnel. A slow side pocket is marked, but the exact trophy alcove was not visible in the frames. |
| Trophy 2: behind a teepee. | Teepees are placed on the first bend. The hiding spot behind a specific teepee is a guess. |
| Three blue warps open a rubble pile on the left, just after the third warp, with a ramp. | Implemented: three blue rings, then a left-hand rubble ramp that stays closed until all three rings are taken. |
| Trophy 4: on the bridge over the waterfall. Trophy 5: over the waterfall, far right. | The bridge and the cyan falls are in the frames. A right-edge drop over the falls is included as a risky line. |
| Trophy 6: near the TNT house, beside a boarded-up path. | A TNT shack and a boarded bypass are placed on the return rocks. The shack itself was not identified in the sampled frames. |
| Trophy 7: in the cave, right of a stalagmite, against the right wall. | The cave has a rock column. A tight right-wall line is the intended racing line through it. |
| Trophy 8: on exiting the cave, ramp right onto the wooden sidewalk and stay on it. | A raised wooden sidewalk on the right after the cave is a shortcut. |

A Dreamcast cheat page mentions “tiki houses” and a cave shortcut on Big Thunder. That description does not match the sampled Big Thunder race, so it is **not** used.

## Hazards

- **Mine carts.** Parked carts sit beside the opening road and inside the cave, some loaded with gold. The sampled frames do not show carts crossing the racing line. The demo keeps them as scenery and as a light bump hazard if a kart clips one. Moving carts are not claimed.
- **Trains.** Rails run beside and under the road for long stretches. No train was seen on the racing line in the sampled lap. Rails are scenery.
- **Water.** The bridge, the falls, and the river are drop risks. Leaving the road on those edges slows the kart.
- **Weapons.** Acorns, teacup mines, and the frog spell are race hazards once rivals start firing. See the handling notes below.

## Pickups

Seen in the frames:

- Gold coins sit on the racing line, often in short rows. The counter climbs through the lap and the HUD cap is 10.
- Item balloons are Mickey-head balloons in green, red, and yellow, placed in groups of three. The first clear group is the canyon straight around 0:22. Another balloon is visible on the return around 1:29.
- Blue warp rings appear early: one on the rail bend, one by the mine building, one in the crystal cut.

Guide-sourced, not counted frame by frame:

- Ten coins raise top speed. Hits knock coins away.
- Holding an acorn blocks most weapon hits.
- Item set: straight acorn, homing acorn, guided bottle rocket, teacup mine, turbo, invincibility, frog spell.

Lucky fairies are mentioned in the FAQ. None were identified in the sampled frames, so the demo leaves them out.

## Racing line

From the longplay, the fast line is:

1. Stay centred off the grid and take the coins on the opening straight.
2. Clip the blue rings without leaving the road.
3. Take the item balloons in the canyon rather than the extreme outside.
4. Hold the middle of the bridge, then jump the arch in a straight line.
5. After the river, set up the cave entrance on the right-centre so the rock column can be passed without scraping.
6. On the exit, the wooden sidewalk is the shorter line if the kart can climb it.
7. Brake slightly for the last rock bend, then drift onto the finish straight.

Powerslides are worth using on the teepee bend, the canyon esses, and the finish sweeper. The FAQ says a long slide turns the exhaust from green to pink, and releasing the hop then gives a stronger boost. The sampled HUD does not label that boost, but the exhaust colour change is the documented cue, and the demo follows it.

## What is still a reconstruction

The original course is a closed PS1 mesh. This demo rebuilds the **order of places** and the landmark types from the frames and the FAQ. Distances, exact corner radii, and the precise placement of every coin row are estimates. The TNT shack, the boarded path, and the rubble shortcut come from the written guide. Moving mine carts and trains are not part of the verified lap.
