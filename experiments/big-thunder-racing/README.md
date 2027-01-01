# Big Thunder Mountain · private racing lab

**Private prototype, not a park land or a public game.** Based on VK Build 0047.
Original circuit inspired by Disneyland Paris's red sandstone island and western
mining settlement, not a reconstruction of the PS1 game's track, artwork,
soundtrack or exact assets. No real-money purchases, coins, pins, leaderboard
writes, accounts, production data or backend migration.

## Play design
- A free-steering track-relative mine-cart racer, with acceleration/brake,
  steering, banked corners, elevation, dark mine tunnels, trestle crossing,
  desert canyon, waterside run and mining-town start/finish.
- Three laps, continuous position display, starter countdown, sequential
  checkpoint gates and finish order. Server simulates acceleration, grip,
  lateral movement, wall scrape and cart contact, never trusts a claimed
  position or result. No lap shortcuts. Skill comes from maintaining speed
  through the curves and lining up the golden mine-track boost sections.
- Mobile hold-to-go/brake and left/right touch controls; desktop arrows/WASD.
  Use the existing VK cartoon guest model seated in the bespoke mine cart.
- Private local test server with actual independent clients. Join a named
  local race, ready and start with at least two players. Solo practice is
  labelled separately and may use Cast drivers. Session token enables
  reconnection, no account data transmitted or shared with production.
- The prototype uses HTTP JSON input + SSE snapshots instead of mutating the
  production Supabase architecture. This validates multiplayer mechanics
  privately; production matchmaking, relay, anti-abuse and auth are later
  work. Bind local loopback only. No public deployment or Frontierland portal.
- Original scenic geometry, material batching, texture budget and low-memory
  mobile mode. No music included.

The shared `track.mjs` is the only path/gradient source for client and server;
`race-core.mjs` has pure fixed-time mechanics for deterministic testing.
Server/browser implementation and regression commands will follow in later
private checkpoints.

## Run the private lab

From the repository root with a local copy of the Babylon.js browser bundle:

```sh
BABYLON_JS=/path/to/babylon.js node experiments/big-thunder-racing/server.mjs
```

Open http://127.0.0.1:8765 in two independent browser windows. Use the same
room code and different nicknames, both ready, host starts. This is an actual
local two-client race, not a network deployment. The server deliberately
binds loopback only, requires session tokens, validates controls and does not
accept claimed distances/scores. It does not contact Supabase.

For a static private preview, serve the project root as ordinary static files
and open `experiments/big-thunder-racing/index.html`. The existing project's
Babylon CDN is loaded by the bootstrap; the same shared race simulation runs
entirely in the browser for Solo with Cast. Multiplayer is visibly disabled
unless the trusted local race server responds. No account or race API calls
in static practice (a harmless loopback capability probe is made only when
the origin is localhost). This is not live multiplayer.

## Source and browser regression

```sh
node experiments/big-thunder-racing/race-core.test.mjs
BABYLON_JS=/path/to/babylon.js node experiments/big-thunder-racing/server.test.mjs
BABYLON_JS=/path/to/babylon.js node experiments/big-thunder-racing/scenery.test.mjs
NODE_PATH=/path/to/node_modules BABYLON_JS=/path/to/babylon.js \
 CHROMIUM_EXECUTABLE=/path/to/chromium node experiments/big-thunder-racing/browser-smoke.cjs
# Same environment variables for:
# browser-static-practice.cjs, browser-multiplayer.cjs
```

Mobile emulation is Chromium WebGL, not a physical iPhone/Android device.
The lab has no rewards, account integration or production matchmaking. Actual
device profiling and a proper authenticated authoritative relay would be
required before opening Frontierland or publishing multiplayer.

## Optional race music

The audio configuration is empty unless an authorized user-provided file
is placed privately as `authorized-race-music.mp3`. The local server detects
it; an explicitly authorized private static preview may opt in with
`?authorizedAudio=1`. The file is ignored by Git and must never be placed
on a public branch or site without separate authorization. Music only starts at the green light, stops/reset
on finish or exit, pauses in a hidden tab and respects mute/volume. Missing
or blocked audio is silent; no commercial soundtrack is downloaded or
reconstructed. The lab works without music.

### Arcade-feel iteration 2 (private)
The original 710-metre three-lap course layout and four checkpoint gates remain unchanged. This pass adds closer centered chase framing (with boost FOV), responsive steering and acceleration, stronger 36 m/s boost, denser layered sandstone formations and roadside parallax within the geometric clearance envelope, visible mine rails/wood sleepers, and corrected aspect-aware sky. No original commercial game code, scenery, track data, or music was reproduced. Authorized user-provided music remains local-only, optional, and excluded from Git and distribution.

### Existing VK driver appearance (private source integration)
The standalone preview no longer presents skin, jacket, or character-choice
selectors. It uses the existing saved guest look (vk-avatar) or a short-lived
same-origin park session handoff exported by avatar-bridge.mjs. A future approved
park launch can call writeRaceAvatarHandoff(sessionStorage, state.avatar) before
navigating to the private race route on the same origin. Logged-in park profiles
must supply that already-authorized appearance from their running game process;
no account/profile RPC, credentials, wallet, or inventory is read by this lab.
Separate-origin owner-only Sites preview uses an explicitly labelled default
preview look unless a synthetic QA/safe appearance fixture is supplied. It
cannot read live VK localStorage across origins. Existing outfit, hat, face,
hair, shoes, skin and facial details are preserved on real full VK drivers;
local Cast remain lightweight. Approved Build0049 avatar model dependencies
were reused verbatim from cfd5def52ca87543815b2f9eb6256cc9afaf5a59.

## Owner-local imported-course engine (original calibration, not PS1)
The original fallback route still works. The private route selector can also
load the wholly original synthetic figure-eight GLB fixture. The fixture has
a banked road, measured elevation, tunnel and true vertically-separated bridge
crossing. It is intentionally a technical calibration scene, not a commercial
Big Thunder replica or an attraction expansion.

The same immutable course configuration is compiled on the loopback authority
and browser from exact GLB+manifest bytes; no client-supplied position, time,
checkpoint or geometry can change race state. The manifest SHA and embedded GLB
SHA must match; a multiplayer room is locked to one course fingerprint.
Selected static road triangles are decoded into a spatial index; every route
sample, shoulder and midpoint is checked against actual surface altitude and
transverse bank. The closest correct elevation selects the proper bridge level.
The browser uses the official matching Babylon glTF loader, then ray-checks its
actual loaded road mesh against the authority before enabling play. External
mesh/texture URLs and compressed decoder-dependent geometry are rejected.

Run locally with matching Babylon 9.40 core and glTF loader bundles:
```
BABYLON_JS=/local/babylon.js BABYLON_LOADERS_JS=/local/babylonjs.loaders.js node experiments/big-thunder-racing/server.mjs
```
Open the printed loopback URL. Choose Original calibration course (or append
?course=synthetic-calibration). The source-only synthetic fixture can be
regenerated with Python synthetic-course/generate.py. No commercial disc/files
or soundtrack in source. For a future owner-supplied exact level, configure
VK_PRIVATE_COURSE_MANIFEST, VK_PRIVATE_COURSE_GLB and VK_PRIVATE_COURSE_ID using
an access-controlled local folder; explicitly validate the chosen road nodes,
route alignment, true start/checkpoint positions and branch geometry first.
The server exposes only the reviewed byte pair over loopback. No public assets.
The manifest schema is vk-race-course-v1, with id/name, cyclic LH points,
width, originIndex/reverse, laps, strictly ordered checkpoint fractions ending
at 1, contiguous section ranges, optional boost fractions/lanes, reviewed
roadNodes, exact GLB SHA256, and provenance. Optional handling fields are
bounded and immutable across server/client. A commercial game file is never
fetched, nor does this package contain the original PS1 course.

Arcade skill balance: neutral gas no longer pilots the perfect line. More
lateral drift at speed, physical steering and sustained wall scrub reward
steering through bends, braking, and boost line timing. Cast pace is fixed by
driver ID and course geometry, never race ranking. Run skill-balance.test.mjs
for deterministic gas-only vs digital competent driver trials across seeds.
The existing equipped VK avatar is unchanged. Private park-handoff.html
demonstrates same-origin appearance-only launch/return; no production account
queries, credentials, inventory, wallet, or park state copied. Existing
user-provided audio is optional and unchanged; no music in source.
