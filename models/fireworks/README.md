# Castle Fireworks

A new, original, compact browser implementation of the classic VMK timing
game. The historical mechanic is preserved: select the matching shell type
with arrows/buttons, click or touch the shell at the white apex star, and
earn a timing-based score. Five progressively busier stages use original live 3D Fantasyland castle court, western terrace, Discoveryland observatory, mountain overlook and elevated castle balcony perspectives. A show retains 75,000 active milliseconds and 36 shells; four 4,000ms score intermissions make the shared wall clock 91,000ms. The staged multiplayer candidate supports 2–8 players with a solo fallback; it is not an exact reproduction of the old elimination tournament.

Reference: [archived VMK Castle Fireworks rules and Remixed guide](https://www.disneysonlineworlds.com/Castle_Fireworks_Remixed),
[original game timing discussion](https://www.vmkforums.com/forums/showthread.php?mode=hybrid&t=270),
and [archived newsletter](https://www.disneysonlineworlds.com/Newsletter_8_January_2007).
The art, symbols, effects, UI and source are original to Virtual Kingdom, including compact distance geometry derived from its own authored castle and carousel. No protected soundtrack or game assets are fetched or reproduced by this implementation. Existing project audio routing is unchanged. The original Remixed
"Explode All" and streak multiplier are not included in this first ranked
ruleset because the server validates a single attempt per shell.

## Rules and integration

Import createCastleFireworks from fireworks.js, load fireworks.css,
construct with host, startRun, completeRun, abortRun, getLeaderboard,
onOpen and onClose. ranked and reducedMotion may be booleans or functions;
open() shows instructions. close() aborts any unfinished token and removes
the overlay; destroy() also removes event handlers. setReducedMotion()
updates the burst appearance.
Keys: left/right or 1–5 select the type; click/tap the shell in the sky.

Server seed is integer 1..2147483646. Park–Miller multiplier 48271/modulus
2147483647, four draws per shell (time jitter, type, visual x and visual y).
36 shells target 2000 + id*2000 + seedDraw%601 - 300 ms. Each shell records
one visible attempt {id,t,type} in timestamp order. Recompute with
replayScore(seed, events); reject invalid or duplicate events.
Matching timing tolerance grades ≤100/250/450/700ms give 1000/800/500/200
points. Wrong or early misses give zero. Maximum 36,000. Prize thresholds:
gold 27,000+ →100 coins; silver 19,000+ →75; bronze 11,000+ →50; full
completion with at least one scored hit →25; zero score →0. A first successfully completed show may award the pin, even when no credits are earned.
No prizes or leaderboard entries on abort. All actual account/economy
changes belong to the caller and authenticated server; this module only
submits the replay and displays the result.

Solo shows pause on hidden tabs or explicit exit confirmation; shared matches keep the authoritative clock running while a player is hidden. Canvas input is independent of the decorative Babylon vista and samples the official clock again after a scenic render; DPR is capped. On low GPU performance the live background cadence/resolution adapts. Only software rasterizers, recovery mode, or a lost/unsupported context use the authentic cached 3D panorama/foreground layers with animated parallax, sky, colored reflection and live shell particles. The low-GPU badge identifies this fallback; normal hardware always uses live 3D. All actual assets are view-only locally until ranked replay submission.

## Rooftop arrival room

The gallery's actual staircase can now be climbed to the landing. Its door
opens a fixed-camera, bespoke Babylon.js 3D rooftop inspired by the classic
VMK lobby: rose-stone turrets, teal conical roofs, three illuminated Gothic
stairways, gold balustrades, compass-flower mosaic, and a twilight sky.
The banner offers Play, Solo Show, Instructions and High Scores; when the authenticated feature gate is enabled, Play uses the actual server queue, while Solo Show starts the existing solo path. The private standalone practice preview uses no real account, reward or leaderboard.
The 3D lobby renders on demand and disposes its separate engine upon Play or
exit. Unsupported WebGL uses the existing scenic fallback. All original
challenge, timing, score, leaderboard, prize, pin, abort and reward handling
remains intact.

### Walkable rooftop room

The fixed-camera arrival room now renders the player's actual custom avatar
and supports tap/click-to-walk (WASD or arrow keys on desktop). A shared
rooftop layout defines deck limits, posts, railings, towers and stair treads.
Route finding avoids fixtures and reaches all three violet-lit portals.
The actual stair surface raises the model to each landing; all numbered doors
offer the same Fireworks game and Play remains available on the banner. The actual rooftop social presence and the authoritative match count are separate. The real ranked queue never invents participants. The original score/reward, pin and leaderboard contracts are unchanged.

### Replay progression

- Finish a show, then replay directly from the results. Ranked players have
  the existing 15-second server cooldown shown as a countdown.
- First-play pin remains. Score thresholds 11,000 / 19,000 / 27,000 unlock
  bronze / silver / gold collectible medal pins (each unique).
- The first verified ranked show at 30,000 or higher each Europe/London
  calendar day earns one Castle Key. Previously banked keys remain owned.
  Redeem a key at the Pirates Treasure Room (temporary Fantasyland portal);
  one daily opening. The original rooftop chest and first-opening pin are
  retired; existing ownership is preserved.
- Ten gold shows (27,000+) since the progression release earn the Fireworks
  Champion pin. Personal best is retained across sessions; previous best
  scores count toward the medal collection on the next completed show.
- Backpack displays keys; all pins use the current lanyard/backpack system.
  Guest progress is stored locally, while signed-in progress is private
  and server-authoritative. Guest progress never transfers to an account.
- Scoring protocol and 75-second show are unchanged. The server derives all
  rewards from the validated replay, locks the account, and makes both run
  completion and daily chest claims idempotent. The casual leaderboard
  retains the existing browser-trust limitation documented in the backend.

## Fireworks Champion Hat
Five consecutive completed, server-verified perfect ranked runs (36,000
points; all 36 flawless hits) unlock the exclusive wardrobe item once.
A nonperfect ranked completion, abort or expiry resets the streak. A fresh
UI visit abandons any outstanding ranked token, rather than silently
restarting it. Practice/local preview cannot advance this reward. Existing
medals and coin awards are unchanged; daily key rules are documented above. The Rewards card and
Character Wardrobe show progress; the item remains owned after later resets.


## Staged synchronized matches (not enabled in production by this branch)

- Server candidate migration: `supabase/migrations/20261230223831_fireworks_multiplayer_matches.sql`.
  The feature gate defaults to off. No production schema/flag deployment is
  implied by this branch or its isolated visual preview.
- A private match contains 2–8 authenticated players, opaque membership
  tokens, a common randomly generated seed and UTC startsAt, and a 5-second
  countdown. With no second player within 20 seconds the queue returns the
  existing solo fallback. All players may complete all five rounds.
- Client RPC adapters: `fireworksMatchJoin(requestId)`,
  `fireworksMatchStatus(matchId)`, `fireworksMatchCheckpoint(matchId, token,
  round, events)`, `fireworksMatchFinish(matchId, token, events)`, and
  `fireworksMatchLeave(matchId, token)`. The server independently replays
  events, validates the current-round window and immutable previous prefix,
  computes all scores, and reuses the authenticated existing reward receipt.
  No client-supplied score or prize is accepted. This is a deterministic
  replay verifier, not proof of human hardware input.
- Score pauses are synchronized active cuts 15,000 / 29,000 / 43,000 /
  57,000ms, each four seconds; they do not modify shell timings or grade
  thresholds. Breaks show verified scores and tied ranks. Final standings
  refresh until all members are settled. No extra payout for winning; the
  existing daily key, medal, first-play pin, perfect-streak hat and lifetime
  perfect-show ranking remain.
- Private visual preview: `fireworks-preview.html`, served by the isolated
  `fireworks-preview-server.mjs` localhost development server, can use a
  local in-memory test match and never touches a production account.
  A static practice-only build may omit that server and local match transport.
- The actual staged SQL fixture and regression tests are in
  `tests/fireworks-match-fixture-server.mjs`,
  `tests/fireworks-match-db.mjs`, `tests/fireworks-match-concurrency.mjs`.
  Rules, exact time conversion, and authored geometry budget are verified by
  `tests/fireworks-rules.mjs`, `tests/fireworks-timeline.mjs` and
  `tests/fireworks-night-mesh.mjs`.

Optional browser regressions (local test only; install Playwright separately):
`VK_PREVIEW_DIST=/path/to/isolated/static/build node tests/fireworks-preview-browser.cjs mobile`
(or `desktop`) exercises actual rendered input, pause, all score breaks,
result and warm replay. Launch the private PGlite fixture bridge at port
8788 using its documented environment variables, then
`VK_BABYLON_JS=/path/to/local/babylon.js node tests/fireworks-match-browser.cjs`
exercises actual simultaneous browser clients and verified checkpoint/result
receipts. These use only synthetic local sessions; no production service.

For a software-only test host, set `VK_ACCESSIBLE=1` to validate the same
server clock and 2D input while both visible browsers use the supported
no-WebGL/reduced-motion path; normal hardware visuals remain unchanged.
