# Castle Fireworks Remixed v4 (staged, not a live release)

The current v4 private playtest is a separate ruleset. The staged migration
`20261231055629_fireworks_v4_ranked_show.sql` depends on the earlier staged
`20261230223831_fireworks_multiplayer_matches.sql`, **which must also be reviewed
and authorized before any hosted migration**. V4 defaults **off**; this document
is not an instruction to change hosted settings. No production deployment is
part of the test. All historic v1 best scores, owned items, balances, earned
keys and perfect-show totals remain intact. The normal v1 game remains available.

## Protocol and server receipts

- 15 waves, 40 seconds of active simulation each (600,000 ms). Ten 2-second
  wave breaks and four 8-second level standings make a 652,000 ms wall-clock
  show. Every player may complete all five levels; no elimination mechanic.
- 360 seeded shells, 2/3/4/5/7 unlocked symbols, timed input based on the
  version-4 fixture and `models/fireworks/rules-v4.js`. Exact deterministic
  results are implemented independently in PostgreSQL and JavaScript. Every
  event is `{kind:'hit',id,t,type}` or `{kind:'all',t,type}`; no client-supplied
  score, combo, reward, rank or multiplier accepted. Explode All resolves all
  matching visible unattempted shells in ID order, with a 10-second active
  cooldown; no empty or repeated use.
- Correct flawless: 8 × current multiplier (starting at 1, adding .5 up to 3).
  Nonflawless attempted shots: 0/2/4/6 points and reset to 1. Skipping does not
  reset. One A/B/A combo earns 6 extra points per wave. Highest possible v4
  total is 8,690; a perfect run has all 360 flawless. Staged score thresholds:
  bronze 2,650, silver 4,590, gold 6,520, key 7,240. Reward amounts and the
  per-London-day shared key gate remain unchanged from v1: positive play below
  bronze 25 credits, bronze 50, silver 75, gold 100, zero score 0. Medal IDs,
  lifetime Perfect Shows and five-perfect-run Champion Hat remain shared.
- `fireworks_runs.protocol_version` distinguishes v1 and v4 protected ledger
  rows; `fireworks_v4_best` is a separate leaderboard with stage-score units.
  Legacy v1 best scores do not get reinterpreted. The v4 progress payload
  exposes both `best` (v4) and `legacyBest` with shared counters. Existing
  ownership/first-pin awards, perfect totals, balance and daily claim record
  remain canonical. The per-account profile lock and global unique active-run
  index are shared by both versions. Legacy wrappers reject v4 tokens and
  concurrent cross-version play; no new access to old account information.
- Multiplayer: 2–8 authenticated seats, a shared start/seed clock and 20-second
  waiting window (then solo fallback), stable opaque per-match/per-member IDs.
  No private reward/run token exposed. `status` returns own accepted replay,
  shared clock plus sanitized player nickname, look, rank, score, submission
  status and own marker. Mutual blocks and suspended profiles are omitted.
  Each wave checkpoint uses an immutable cumulative replay prefix, only current
  wave new input, and idempotent repeats. The scoring cut is `40,000*(r+1)`;
  submission is allowed in that wave's break plus a 3-second grace window.
  Missed cutoff cannot be backfilled later; the server's accepted prefix is
  authoritative. The final checkpoint (`finish`) only opens after 652 seconds.
  Match and solo expire 12 minutes after shared start. Reconnect repeats the
  canonical receipt, and duplicate finish never awards a second credit/key/pin.

## Authenticated endpoints (no live calls in private preview)

`vk_fireworks_v4_start()`, `vk_fireworks_v4_complete(p_token,p_events)`,
`vk_fireworks_v4_abort(p_token)`, `vk_fireworks_v4_progress()`,
`vk_fireworks_v4_leaderboard()`, `vk_fireworks_v4_match_join(p_request_id)`,
`vk_fireworks_v4_match_status(p_match_id)`,
`vk_fireworks_v4_match_checkpoint(p_match_id,p_token,p_round,p_events)`,
`vk_fireworks_v4_match_finish(p_match_id,p_token,p_events)`,
`vk_fireworks_v4_match_leave(p_match_id,p_token)`.

All are authenticated RPCs; the tables and private helpers have RLS/revoked
direct grants. `vk_fireworks_v4_match_status` has no token in its input because
it is scoped to the logged-in caller's own membership. V4 `start()` returns
`active_legacy` if another ruleset is active; legacy `start()` may return
`active_other_version` while v4 is active. No operation reveals an opposing
player's account UUID, auth metadata, wallet, inventory, private replay or
reward token. The staging adapter `online/fireworks-v4-transport.js` must be
imported and enabled separately by an authorized account-controller integration;
its default is disabled and it carries no credential, URL, SDK or network on
import. The existing v1 live controller is not modified.

This is replay/ledger validation and anti-backfill, not a claim that an
untrusted browser cannot automate a perfect game: deterministic public seed
and local event timestamps can be synthesized by a malicious client who waits
out the server windows. No cash prizes or real-money purchases. Highly
competitive anti-automation would require additional authoritative input
infrastructure; the casual park leaderboard should not make claims otherwise.

## Local QA (synthetic, disposable)

Use pinned `@electric-sql/pglite@0.6.4` and `pg@8.23.1`; no remote database
URL or Supabase service credentials. The V4 rules and fixture files come from
the separate protocol staging branch and should be present in the integrated
candidate. Run:

```bash
PGLITE_MODULE=/absolute/path/to/pglite/dist/index.js node tests/fireworks-v4-db.mjs
# Optional actual separate connections to a throwaway PostgreSQL on localhost only:
VK_LOCAL_PG_PORT=55439 PG_MODULE=/absolute/path/to/pg/lib/index.js node tests/fireworks-v4-concurrency.mjs
# Isolated two-tab playtest backend (root must be the private preview tree):
PGLITE_MODULE=/absolute/path/to/pglite/dist/index.js VK_PREVIEW_ROOT=/absolute/preview/root PORT=8789 node tests/fireworks-v4-fixture-server.mjs
# Visit http://127.0.0.1:8789/fireworks-v4-preview.html?fixture=v4
```

The local fixture listens only on loopback, creates synthetic in-memory
accounts, and sends no real profile or coin payout to the preview. Its
`/preview-api-v4/session` route returns a synthetic token, followed by
`join/status/checkpoint/finish/leave` scoped to that token. The private
production-style preview (without the explicit localhost fixture flag) must
not use it or make hosted reward RPCs. Backend verification tests compare v4
mixed actions to the independent JS fixture, historical account records,
14 wave checkpoints, 8-player finish receipts, gate state and privacy.
