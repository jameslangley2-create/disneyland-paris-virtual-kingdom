# Castle Fireworks online pilot

Apply migration `20261229232106_castle_fireworks.sql` after all existing migrations. It adds a private attempt ledger, a private personal-best table, a distinct boutique pin catalogue item (Castle Christmas, 125 coins), and independently switchable feature control. No changes to social, ride or existing reward enablement, auth or public table access. Online play defaults disabled: enable only after frontend/production account tests:

```sql
update vk_private.online_settings set fireworks_enabled=true where id;
```

Registered nonsuspended users with a completed character only. Guest scores/rewards stay local and cannot be imported.

- `vk_fireworks_start()`: status started/active + opaque token, seed, startedAt, expiresAt, durationMs (75000), serverNow; or cooldown + remainingSeconds. Retry returns existing token until completed, aborted or expired.
- `vk_fireworks_complete(p_token uuid,p_events jsonb)`: status completed/already_completed/too_early/invalid/aborted/expired and canonical profile; completed/already_completed also include score, tier, coinsAwarded, firstPinAwarded and leaderboard. On too_early wait remainingSeconds and retry the same token. Never increment coins locally. Completed retry repeats award details but never mutates the wallet again.
- `vk_fireworks_abort(p_token uuid)`: status aborted/already_completed/expired/invalid. No reward.
- `vk_fireworks_leaderboard()`: array of up to 20 visible unique personal bests, fields rank, id (opaque independent game UUID), nickname (canonical sanitized avatar name), score, tier, completedAt. Suspended/mutually blocked accounts omitted. No direct account UUID or email.

## Challenge
Seed 1..2147483646, Park-Miller `s=(s*48271)%2147483647`, four draws for every shell id 0..35. Target `2000+id*2000+(draw1%601)-300`, type `draw2%5`, draws 3/4 visual coordinates only. Log at most 36 `{id,t,type}` objects, integer elapsed milliseconds 0..75000, nondecreasing time, unique IDs, type 0..4. Active visual windows from target minus stage lead (1550/1850/2250/2550/2950 ms in groups of seven, last group eight), capped at zero, through target+700. Error ≤100/250/450/700ms scores 1000/800/500/200 if correct type; other valid taps zero. Gold ≥27000 earns 100 coins, silver ≥19000 earns 75, bronze ≥11000 earns 50, otherwise 25. First completion grants distinct exclusive `castle-fireworks-game-pin` (not a shop item, stored when display full); the existing shop `fireworks-pin` is unrelated. First-play award and fixed coin reward occur atomically with run completion.

## Security boundary
Profile locks and a unique active-run index enforce one active token, server-issued seed and timestamps, minimum 75s elapsed server time, 12-minute expiry, 15-second cooldown, and immutable terminal status. Last 199 terminal attempts (not older than 30 days) retained on each valid new start. Unknown/pruned tokens cannot pay. The SQL validates logs and recomputes scores, but a browser client is untrusted: a malicious client can synthesise valid timed logs from the public seed, wait 75 seconds and submit them. This is a casual pilot, not a cheat-proof competitive leaderboard. A fully competitive launch would need authoritative live input/event validation and anti-automation infrastructure. Never allow real-money prizes.

Run local PostgreSQL WASM tests using installed PGlite:
```sh
PGLITE_MODULE=/tmp/vk-fireworks-pg/node_modules/@electric-sql/pglite/dist/index.js node tests/fireworks-db.mjs
```
Fixture-controlled persisted server timestamps eliminate waiting. PGlite uses one connection; hosted latency and true multi-connection behavior require integration testing, while locking and unique constraints enforce the database invariant.

## Replay progression (2026-12-30)

Apply `20261230092956_fireworks_progression.sql` after the original migration.
Private per-account progression counts completed shows, gold shows, keys
earned and chests opened. Existing personal bests persist. The new
`vk_fireworks_progress()` RPC returns best, hasPlayed, shows, goldShows, keys,
chestsOpened and owned progression pin IDs. Complete returns these plus
newBest, keyAwarded and newPins. Existing completion protocol is unchanged.

Earn a key on every verified 30,000+ score, and earn non-purchasable medals
at 11,000, 19,000 and 27,000 points, including lower medals on a higher score.
Ten gold shows since release award the champion pin. The chest RPC
`vk_fireworks_open_chest(p_claim integer)` checks the sequential claim ordinal
(next = chestsOpened+1) under the existing profile lock. A repeated ordinal
returns already_claimed without another key deduction or payment. One key
opens a fixed 25-coin reward and distinctive first-chest pin. No real-money
purchase or random reward. RLS and revoked direct table access protect the
private counters; authenticated RPCs retain the existing feature and identity
guards. The database tests include duplicate completion and chest claims,
tier boundaries, no keys below 30,000, repeated play, and the champion.

## Participation rewards (2026-12-30)

Apply `20261230134633_fireworks_reward_participation.sql` after the progression
migration. The existing verified score controls the coins paid: zero score is
0, any positive score below bronze is 25, and bronze/silver/gold remain
50/75/100. At least one successful scored hit (200+ points) is required to
earn coins. The attempt ledger accepts the new 0-credit result without
rewriting historical awards. First-show pin, medals, chest, cooldown,
authentication, timing validation, and replay idempotency are unchanged.

## Fireworks Champion Hat (2026-12-30)
Apply `20261230151559_fireworks_champion_hat.sql` after the participation
migration. The locked-profile RPC counts only newly verified perfect ranked
runs; completion below 36,000 or active-to-aborted/expired status resets the
private bounded streak. The fifth perfect run grants the non-purchasable
`wear:fireworks-champion-hat` wardrobe entry once. Existing completed attempts
and personal bests are not backfilled. The canonical wardrobe sanitizer gates
equip by ownership, and the approved social cosmetic allowlist includes the
new style. No other currency, pin, key or medal reward changes.

## Pirates Treasure Room (2026-12-30)

The earliest server-verified ranked score of at least 30,000 each UK calendar day grants one Castle Key. `last_qualifying_key_day` is persisted independently of replay retention. The migration seeds the calendar marker from retained verified results and best records without changing existing keys, coins or ownership. Existing key balances appear in the Backpack. The old rooftop redemption RPC is retired without deleting the old treasure pin or ownership.

`vk_pirates_treasure_progress()` reads the signed-in guest’s day, balance and immutable opening receipt. `vk_pirates_treasure_open(p_chest integer)` takes only chest 1–5 and serializes with other account economy operations; it uses a secure server-side unbiased draw and a daily primary key. All chest choices have identical odds: 80% 100 coins, 18% 250 coins plus a randomly selected unowned standard eligible pin if available, 2% Pirate Treasure Hat (`wear:pirate-treasure-hat`); repeats of the owned hat convert to rare. No account can open twice in a UK calendar day, even after a lost response, and all previous rewards are retained. Existing legacy Castle Treasure pin is unavailable for new awards. The client cannot roll, debit, grant or reroll a prize. No paid chances or purchases.

The walkable room uses the private economy RPCs and shared room-scoped social presence; the same per-player chests remain available to other accounts. The 22-pin eligibility list in `models/pirates-treasure/protocol.js` mirrors the server allowlist; future changes require updating both.
