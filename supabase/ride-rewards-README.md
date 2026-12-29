# Snow White ride rewards (online pilot)
Run migration `20261229224251_snow_white_ride_rewards.sql` after existing account, admin and online settings migrations. It adds one private RLS-protected attempt ledger, one private authorization helper and three authenticated-only RPCs. No auth metadata, user passwords, social or Realtime settings are changed. The gate defaults **off**. Once matching 150-second frontend ride and database tests are verified, an authorized owner may enable this distinct feature:
```sql
update vk_private.online_settings set snow_white_rewards_enabled=true where id;
```
Revert to false to stop new starts, completions and aborts; active attempts eventually expire. Existing awarded coins remain.

## Client protocol
- `vk_ride_start(p_ride_id: "snow-white")` returns started/active, server-issued opaque UUID token, startedAt, expiresAt, serverNow and minDurationSeconds (150). Cooldown returns remainingSeconds. Store the token only for the current authenticated session. Never infer credit from this response. A repeated start while active returns the same token; it doesn't start another timer.
- `vk_ride_complete(p_ride_id: "snow-white", p_token: token)` returns completed, already_completed, too_early, expired, aborted or invalid. It returns the canonical current account profile on every normal result. Apply canonical profile through the existing version checks; don't increment the wallet on the client. On too_early wait remainingSeconds, then retry if still on the completed ride; an offline/failed completion can safely retry the same token. Never call complete on exit/abort.
- `vk_ride_abort(p_ride_id: "snow-white", p_token: token)` returns aborted, already_completed, expired or invalid. No wallet changes.
- Registered, nonsuspended users with a selected avatar only. Unknown/other-account token is invalid and reveals nothing about its owner; unconfigured/disabled/suspended RPCs return permission errors. One active ride per account. Expiry 12 minutes from server start; 10-second cooldown after an attempt ends. Terminal attempts retained at most 199 alongside the active attempt; history older than 30 days pruned on valid new starts. Deleted tokens are always invalid, never reusable.

The server measures elapsed time, locks the authenticated account row, and atomically increments 50 coins and marks an attempt completed. Duplicate calls and stale tokens never add coins twice. This is a timed pilot, **not** an authoritative ride simulation: gameplay location, path traversal and camera scenes cannot be proven from a browser, so a malicious client could wait 150 seconds and submit a completion without viewing the ride. No client-provided timestamps, duration or prices are trusted. For a competitive economy, enforce server-side ride progression rather than treating elapsed time as proof of travel. Guest rewards remain local; never import them into an online profile.

Local tests (actual PostgreSQL via PGlite; fixture controls stored timestamps to avoid waiting):
```sh
PGLITE_MODULE=/tmp/vk-ride-pg/node_modules/@electric-sql/pglite/dist/index.js node tests/ride-db.mjs
```
Test passes show role isolation, disabled/suspension gating, expiry, exact elapsed-time eligibility, fixed amount, duplicate protection, cooldown/abort, replayability and independent balances. PGlite uses one physical connection; separate concurrent connections/hosted latency and actual browser path are integration checks still required.
