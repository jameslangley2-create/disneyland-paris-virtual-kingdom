# Jungle Cruise Photo Safari V2 — isolated deterministic protocol

This is the new **private playtest** gameplay foundation, not an update to
the existing live game. Do not change V1 rules, production account data,
rankings, pin ownership, coin balances or reward thresholds with this module.
No production migration or payout is present.

## Route and art contract

The three cruises each start at the dock and visit five rooms, in this
order: dock → Elephant Bathing Pool → Tiki Tiki Tiki Island → Forbidden
Temple → Explorer's Tent → Lost Safari Party. After the third safari the
session completes and the final snapshot shows the dock. Neutral travel
is approximately 6m37s for the tested seeds; deliberately slowing to
catch late wildlife and steering to collect supplies gives ~7m06s in
the full-scoring legal-action test. Maximum run duration is 12 minutes.

Scene coordinates are Babylon left-handed world metres. Water is y=0.
Boat starts at x=.5, travels mainly +x with arbitrary steerable lateral z
relative to a piecewise-linear centreline. It cannot reverse into a
previous room. Its hull footprint is approximately 2.30m × 1.15m
(half-length/width 1150/575mm). Model origin is center hull, heading +x;
Babylon yaw is in radians. Water/bank geometry should extend roughly 3m
beyond each room seam. Avoid solid bridge posts, shore ornaments and props
within the navigable river. A bridge over water should be visually/physically
clear above y=2.7m. Only deterministic hazard footprints are authoritative.

| scene ID | Length | Half-width | Centreline z at x=0 /25/50/75/100% |
|---|---:|---:|---|
| dock | 12m | 4.8m | 0,0,0,0,0 |
| elephant | 32m | 5.4m | 0,-1.5,-1.3,.5,0 |
| tiki | 32m | 4.7m | 0,1.5,2.2,-.7,0 |
| temple | 32m | 4.3m | 0,-2.1,-1,1.2,0 |
| tent | 32m | 5.0m | 0,1.7,.8,-1.5,0 |
| safari | 32m | 5.2m | 0,-1.2,.8,2,0 |

Use exported `SCENE_LAYOUTS`, `riverCenter(scene,x)`, and
`bankY(scene,x,z)`. The common bank ground grade is
`min(.55, max(0,abs(z-riverCenter)-halfWidth)*.3)`, rounded to mm.
`HABITATS` gives the exact scenic wildlife anchors. Reserve their
sightlines to camera (negative z). Water species have small x drift
≤0.3m plus emerge/age for animation. Bank animals root at bankY,
perched toucan root uses specified absolute perchY, water root y=0.
Each animal's separate aimY is absolute world photo target height.
Dynamic wildlife/props must be placed from snapshot coordinates, never
invent alternative hit zones unrelated to rendering. Animal heading
is Babylon yaw ±π/2 facing toward water; water actors also use natural
emerge phase. Already-captured wildlife may remain visible until its
natural event closes, but cannot score again.

### Camera and reticle

Use `cameraForScene(scene)` directly. Target (L/2,1.1,0), position
target + (-14.4,32,-19.2). In the default left-handed Babylon scene
with y-up, this gives right=(.8,0,-.6) and screen-up=(.48,.6,.64),
so the boat goes screen right/up. Orthographic width 56m, height31.5m
(ordinary rooms); dock width32m, height18m. Set the ortho bounds before
render. Use a fixed 16:9 rendered/letterboxed view; a phone should
letterbox the world with steering and shutter independent of the rect.
Do not stretch or orbit the camera during ranked/practice motion.

All pointer/viewfinder coordinates are logical pixels in 1600×900
(`FRAME_WIDTH`, `FRAME_HEIGHT`), including on mobile. Convert
`u = round((clientX - playfieldRect.left)*1600/playfieldRect.width)`
and the equivalent v, only when within the actual rendered rect.
The reticle frame is 216×144 logical pixels. Use `projectPhoto(scene,x,y,z)`
for camera markers, which matches actual Babylon projection within
0.51 logical px in the NullEngine test.

Exact projection in mm and signed round-half-away-from-zero:
```
u = 800 + R((4*(x-L/2)-3*z)*1600, 5*cameraWidthMM)
v = 450 - R((12*(x-L/2)+15*(y-1100)+16*z)*1600,25*cameraWidthMM)
```

## Gameplay entry points

```js
import {createRun,advanceRun,applyAction,snapshot,previewPhoto,replay}
 from './rules-v2.js';
const run = createRun(seed);
const actions = [];
// Keep active time monotonic; freeze it while appropriately paused in
// private practice. Use current run.t for action timestamps.
advanceRun(run, elapsedActiveMillis); // floors to a 50ms tick
const view = snapshot(run);
const action = {kind:'drive',t:run.t,steer:0,throttle:100};
if (run.t-run.lastDrive >= 100) { applyAction(run,action); actions.push(action); }
const p = previewPhoto(run,u,v); // readiness, red centered focus, candidate
if (p.ready) {
 const shot = {kind:'photo',t:run.t,u,v};
 const result = applyAction(run,shot); actions.push(shot);
}
const verified = replay(seed,actions,run.t); // terminal or checkpoint result
```

Do not mutate internal run fields or trust client score/animal identity.
`createRun` begins at dock on cruise one, resets score/cooldowns/contacts.
`advanceRun` updates a fixed-step mutable run (does not clone) and stops
at completed/stalled/timeout. It never rewinds. `applyAction` validates
the schema/time, advances first to the action timestamp, then applies it;
returns a photo result or accepted drive. Invalid input throws; `tryReplay`
is a null-returning wrapper for invalid streams. A drive event should only
be logged on an input change, no faster than 100ms. Camera pointer movement
is free and not logged; photography costs film and logs one shot.

`snapshot` returns renderer-facing data:
- `status,t,finishedAt,scene,sceneIndex,roomIndex,sceneElapsedMs,lap,cruise`;
  lap is zero-based (3 means all cruises finished); cruise is one-based.
- `camera,boat:{x,y,z,heading,vx,vz,steer,throttle},sceneProgress`;
  velocities in m/s. Coordinates in metres and actual yaw in radians.
- `score,maxScore,film,maxFilm,fuel,fuelPercent,captured,photosTaken,
  canPhoto,lastPhoto,transitionCount`.
- `animals:[{id,habitat,species,x,y,z,aimY,emerge,ageMs,visible,captured,
  water,heading,u,v}]`, `props:[{id,kind,x,y,z,radius,collected,hit}]`;
  invisible animals are included so renderer can prepare their assets.
  Hide collected film/fuel, retain already-hit rock models in scenery.
- `collisions,supplies` counts. Final dock shows no active animals/props.

Driving control: steer +100 moves toward +z, captain's left/far bank
(screen left/up), −100 toward −z/right/near bank. Neutral throttle=0 is
forward 1.28m/s; +100 boosts to 2.36m/s; −67 detent is near stationary;
−100 reverses up to −0.64m/s. Both axes approach desired velocity, not
snap between lanes. Moving across the actual room triggers next scene,
not an arbitrary timer. Fuel decreases per elapsed tick plus boost and
manoeuvring. Shore, rock and visible aquatic critter collision costs
fuel and slows forward travel. Contact with a given prop/animal can only
be processed once in a session; prolonged shore scraping has a 1200ms
damage cooldown. Fuel/film pickups are spatial contacts, not clicks.

## Scoring, timing and fairness

Integer 50ms simulation step, max720,000 active ms; only exact multiple
of50 event timestamps, seed 1..2147483646, max8,000 total input actions.
Action schema is exact:
```
{kind:"drive", t, steer, throttle}  // integer [-100,100], 100ms cooldown
{kind:"photo", t, u, v}             // integer logical coords inclusive bounds,
                                  // 400ms cooldown, one film per attempt
```
No extra keys or declared target/score/owner accepted. Multiple same-tick
actions can be one drive and one photo; ordering in submitted event list
is authoritative for equal timestamps. Replay rejects malformed,
time-travel, future timestamps, too-fast actions, no-film attempts and
actions at/after a terminal transition. On expiry or out-of-fuel, score
earned so far is retained only in the isolated practice result.

Three cruises have 4, 5, 6 animals per wild room (5 wild rooms) giving
20+25+30=75 possible photographs. Perfect shot value per cruise is
1000/1100/1200, so 83,500 maximum for every seed. Awesome earns80%, Good60%,
Fair35%, Miss0. This is an explicit V2 balancing decision for strategic
play, not a claim of exact archived VMK point values. Timing, amount of
animal inside frame, target centering and visibility phase affect grade.
Small animals have narrower centered radius, and later cruises tighten
both timing/centering. Centered red viewfinder is independent of score;
use previewPhoto.focused, which requires a real valid candidate with
good coverage and visible phase. All non-miss shots capture exactly one
best animal (ties points, distance, lowest ID). Captured identities are
never scoreable again.

Seeded deterministic integer generation uses Park–Miller (mult48271,
mod2147483647). Each room selects required subset from fixed habitats
(always anchor0 plus lowest eight-habitat random ranks, then sort by
habitat order); fixed arrays in source govern timed emergence. Room
events use elapsed scene time (enter to exit), not boat position; a
skipper who races through can miss later animals. Last events on later
cruises can occur around 25s+, requiring a deliberate slow-down/reverse.
Every seed has same theoretical score, different selection/obstacles.

The source is canonical for exact fixed-point formulas, collision
ellipse, grade coverage, resource values and RNG sequence. All authoritative
math uses integer mm, integer time and logical pixels. R uses signed
round-half-away-from-zero (unlike JS Math.round on negatives); integer
floor conventions are explicit. Snapshot-only visual yaw uses floating
point and is not score authority. A future SQL/server implementation
must use parity fixtures and server-owned real elapsed time, authentication,
session ownership, one-use reward settlement and versioned rankings.
This V2 source contains no production database/economy changes. Keep
old scoreboard, historical results, prizes and player balances intact.

## Verification

```
node tests/jungle-v2-protocol.mjs
# Optional actual Babylon UMD path (matrix parity check)
BABYLON_JS=/path/to/babylon.js node tests/jungle-v2-protocol.mjs
```

Fixtures at `tests/fixtures/jungle-v2-protocol.json` contain exact valid
neutral/strong/mixed streams, expected results, strong legal-action
complete captures, supplies/collisions/transitions, and invalid streams
to reject. Generate only intentionally with UPDATE_FIXTURES=1; review
differences. Tests include 64 seeds' plan determinism, seven legally
steered complete 83,500 runs, 6m37s neutral duration, unsteered ideal-photo
film exhaustion (43,600), geometry/projection checks, actual reverse,
speed/fuel tradeoff, hit/duplicate/miss/focus/film and cooldown enforcement,
shore/fuel fail, legal hold through 12m cap and malformed/forged score
rejections. This is engine-neutral gameplay verification plus camera
matrix parity, not a claim the bespoke 3D scene art/UI finished or a
physical phone performance pass.
