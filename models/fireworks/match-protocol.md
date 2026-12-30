# Castle Fireworks: synchronized ranked match protocol

This is a **staged** feature. The migration `20261230223831_fireworks_multiplayer_matches.sql` adds `vk_private.online_settings.fireworks_match_enabled` with default **false**. Only enable after the approved staged playtest and release decision. The existing `fireworks_enabled` gate and account/suspension checks still apply. There is no production test account, service role key, or live database mutation in this branch.

## Match timing and input

- One authenticated player creates a 20-second waiting window.
- At two joined players the shared countdown is set to five seconds; up to eight can join before the authoritative start. If a player expressly withdraws before start and only one remains, countdown returns to the original waiting window. A solitary timed-out player receives `solo_fallback` and can use the original solo endpoint. Disconnecting is not withdrawing.
- All players use **the existing deterministic seed, 36 shells, 75,000 simulation milliseconds, scoring and reward tiers**. There is no elimination.
- A shared UTC `startsAt` and `serverNow` anchor the client to server time. Intermissions freeze simulation at active times 15,000, 29,000, 43,000, and 57,000ms for 4,000 wall milliseconds. Server wall break start offsets are 15,000, 33,000, 51,000, and 69,000ms. The full show ends after **91,000 wall milliseconds**. Hiding/reconnecting does not pause the shared clock.
- A checkpoint submits cumulative ordered events `[{id,t,type},...]`, exactly the existing deterministic replay shape. New events must lie within that checkpoint's active-round interval, the prior accepted prefix is immutable. The checkpoint opens at the server break time and closes after 4s plus 1s network grace. A missed round's events cannot be filled in afterward. Exact retries do not change scores. Reconnect with the returned `ownEvents` and play the remaining rounds; acknowledge lost unconfirmed rounds.
- The final submission after 91s accepts only the verified prefix plus last-round (57,000–75,000ms) events. Missing/invalid receipts, not client score or wallet data, determine outcome.

## Authenticated RPCs

Use `online/account.js` methods, which validate UUIDs, replay shape, exact server clock constants, distinct player IDs, own receipt and profile, and reject stale account responses.

| Function | Arguments |
| --- | --- |
| `vk_fireworks_match_join` | `p_request_id uuid` (safe retry ID; use `crypto.randomUUID()`) |
| `vk_fireworks_match_status` | `p_match_id uuid` (authenticated own membership required) |
| `vk_fireworks_match_checkpoint` | `p_match_id uuid,p_token uuid,p_round integer,p_events jsonb` (round 0–3) |
| `vk_fireworks_match_finish` | `p_match_id uuid,p_token uuid,p_events jsonb` |
| `vk_fireworks_match_leave` | `p_match_id uuid,p_token uuid default null` |

State fields: `status` / `phase` (`waiting`, `scheduled`, `playing`, `break`, `finished`, `solo_fallback`, `left`, `expired`), `matchId`, own opaque `token`, `seed`, `startsAt` / `startedAt`, `joinDeadline`, `serverNow`, `durationMs`, `wallDurationMs`, `intermissionMs`, `cuts`, `round`, `activeElapsedMs`, optional `breakEndsAt`, `players`, `ownEvents`, `submittedRound`, `score`, `ownStatus`. Player rows contain only opaque ID, sanitized nickname, verified score, state, submitted round, isSelf, finished. Cooldown / invalid / active_solo responses contain only status and relevant remaining time.

Checkpoint responses add `checkpointStatus`: `accepted`, `already_submitted`, `invalid`, `too_early`, `closed`. Finish retains the existing solo receipt (including `newPins`, `profile`, `progress`, `leaderboard`, exact award fields); adds `match` and `standings`. The result's `completed` and `already_completed` receipts are authoritative; a match phase of `finished` alone only means time has elapsed, **not** that rewards were granted. Do not claim coins locally.

The original solo start endpoint may return `active_multiplayer` plus the caller's match so a resumed account cannot open a competing ranked run. A waiting match that timed out permits solo play. Existing solo completion, abort, progression, leaderboard and 15s cooldown remain intact.

## Security and retention

- All match/member/request tables are in the private schema with RLS enabled and no anon/authenticated table privileges. Only limited authenticated RPCs are exposed, with explicit grants and fixed `pg_catalog` search paths. Account identity, suspension, blocked-peer filtering, existing wallet locks and reward gate remain authoritative.
- Matchmaking uses an advisory transaction lock plus a per-account profile lock; capacity and start timestamps are rechecked after any row-lock wait. One joined membership per user and one existing ranked reward run per user are enforced by partial unique indexes. Explicit pre-start departure doesn't break a perfect streak; active abandon/expiry does.
- The member token is distinct from the private reward ledger token, which is never returned by match APIs. Even possession of the latter cannot complete/abort via the old public solo endpoints. Only the verified match finish calls the existing private authoritative reward routine, so daily 30,000-point key, champion streak/hat, perfect lifetime count, medals, first-play pin and wallet transaction are shared with solo. A duplicate finish returns the existing receipt, never mints another payout.
- The verifier rejects impossible/duplicate/out-of-order/out-of-window events, forged client totals and retroactive modifications. As with the old ranked solo protocol, a public deterministic seed and client input log cannot prove a **human** clicked; this protects timing, replay validity, identity and payout integrity, but is not an anti-automation system.
- Checkpoint/finish use account and match membership locks; no other player's profile is locked by a caller. Requests, queue recycling and terminal history are bounded. Unreturned stale memberships are resolved when that account next requests match/solo/progress, preserving streak expiry.

## Local verification

`tests/fireworks-match-db.mjs` runs existing migrations and this migration on disposable PGlite with wholly synthetic accounts; it exercises actual SQL and account adapters, not production. `tests/fireworks-match-concurrency.mjs` optionally creates/drops a unique local database on an explicit **loopback-only** PostgreSQL port to exercise real multi-connection locking, 8+2 capacity, duplicate join/finish, held-lock late admission, and solo-vs-match races. No hosted database is supported by this test.
