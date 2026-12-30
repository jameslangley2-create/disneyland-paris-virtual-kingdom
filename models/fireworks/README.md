# Castle Fireworks

A new, original, compact browser implementation of the classic VMK timing
game. The historical mechanic is preserved: select the matching shell type
with arrows/buttons, click or touch the shell at the white apex star, and
earn a timing-based score. Five progressively busier stages use illustrated
Fantasyland, Adventureland, Tomorrowland, Frontierland and Park View scenes.
The 75-second format is a short, solo ranked adaptation, not an exact
recreation of VMK's fifteen rounds / simultaneous-player tournament.

Reference: [archived VMK Castle Fireworks rules and Remixed guide](https://www.disneysonlineworlds.com/Castle_Fireworks_Remixed),
[original game timing discussion](https://www.vmkforums.com/forums/showthread.php?mode=hybrid&t=270),
and [archived newsletter](https://www.disneysonlineworlds.com/Newsletter_8_January_2007).
The art, symbols, effects, UI and all source are newly procedural; no Disney
music, game audio, assets or recordings are included. The original Remixed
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

The UI pauses on hidden tabs, has explicit exit confirmation while playing,
and supports local guest adapters with a nonshared personal best. Canvas
backdrops are cached and rebuilt only at resize/new stage; DPR is capped.

## Rooftop arrival room

The gallery's actual staircase can now be climbed to the landing. Its door
opens a fixed-camera, bespoke Babylon.js 3D rooftop inspired by the classic
VMK lobby: rose-stone turrets, teal conical roofs, three illuminated Gothic
stairways, gold balustrades, compass-flower mosaic, and a twilight sky.
The new banner offers Play, Instructions and High Scores; the game remains
a solo show at present, so the banner does not invent a multiplayer queue.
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
offer the same existing solo fireworks show. Play on the banner remains
available. The room is deliberately solo for now; it does not fake multiplayer
queues or remote avatars. Game rules, rewards, pins and leaderboard are unchanged.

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
