# Treasure keys and Hidden Mickey quest
Migration 20261231224812 is additive and disabled by default using
`vk_private.online_settings.treasure_hunt_enabled`. Deploy current client
and migration together; enable only after release QA. No existing profiles,
wallets, Fireworks counters, keys, old receipts or pins are rewritten.

## Contracts
- Existing Fireworks qualifying key policy and Fireworks-only progress
  are unchanged. First completed Snow White (150s, existing 50 coins),
  Small World (227s, zero coins), and verified Safari V1/V2 completion
  each qualify for one additional bankable key per Europe/London day.
  Safari editions share a source. V2 zero-score terminal completion
  qualifies; aborted, expired, invalid, partial or early attempts do not.
  New completion receipts expose `keyAwarded` and `treasure`; a retry
  returns the original key award flag, never a second award.
- `vk_pirates_treasure_progress_v2()` supplies combined keys,
  `fireworksKeys`, `bonusKeys`, `earnedToday` source booleans,
  `dailyEarnedCount`, `dailyEarnLimit:4`, existing opening/availability
  fields and next UK midnight. `vk_pirates_treasure_open_v2(p_chest)`
  allows one opening/day among five chests with persistent original receipt.
  Debit Fireworks keys first, then bonus keys; unused keys carry forward.
  Odds remain 80% normal 100 coins, 18% rare 250 coins plus eligible unowned
  pin, 2% ultra pirate hat (already owned converts to rare).
- Legacy treasure RPCs use same ledger/balance/daily lock and old pin pool;
  new-series receipt pinId is null in legacy projections only. The actual
  awarded pin, profile and receipt remain intact for current clients.
- New chest-exclusive tradeable SKUs: Barn Dance, Plane Crazy, Skeleton
  Dance, Steamboat Willie (Chaser), Two Gun Mickey. These are only added
  to the current chest rare eligible pool, never to purchasable pins.
- `vk_hidden_mickey_progress()` and
  `vk_hidden_mickey_record(p_target_id)` return status, foundIds, count,
  total:20, newPins and canonical profile. The server target table holds
  20 stable IDs, zone and XZ. Record requires authenticated registered
  profile and own fresh room position (18s, same zone, within 7.5m).
  Unique discovery is permanent. At 10 award Barnyard Concert and at 20
  Steamboat Willie; both bound, with no coin rewards. Retry returns
  already_found and no new pins. Disabled responds with status disabled
  and the same shape.
- One active timed ride per account, 12min expiry, 10s cooldown. Cross-ride
  start returns other_ride_active and authenticated active ride/token.
- Profile row locks serialize reward, economy and receipt mutations.
  Unique daily source/token and chest/discovery primary keys independently
  guard duplicate credits. All tables and helper methods denied to
  anon/authenticated; only authenticated checked RPCs are exposed.

## Verification / limits
`PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/treasure-keys-hidden-mickey-db.mjs`
uses an in-memory synthetic test database, applies all preceding migrations
then the candidate, verifies historical balance preservation, disabled
gate, both timings and receipt retries, actual Safari and Fireworks replays,
combined keys, one opening, legacy receipt, bonus debit, UK summer midnight,
no duplicate reward, all 20 locations via actual room sync, exact milestones,
profile isolation and ACLs. Test-only clock aging and random overrides never
appear in the migration. No production account data is read or written.

Ride timing is server checked but does not establish that rendering occurred;
Hidden Mickey identity/proximity is checked against current room presence,
whose coordinates are client reported and bounds validated. This is not
server-authoritative movement or cryptographic proof of taking a photograph.
The actual mobile client camera/hit-testing and real production rollout
remain separate release validation.

## Two daily chest openings (V3, migration 20270101230249)
A registered guest can open up to two **different** physical chests per UK calendar day, spending exactly one banked key each. The four daily key sources, existing bank balances, historical payouts and normal/rare/ultra odds (80/18/2) are unchanged. The old ledger row becomes slot 1, and a smallint slot constraint (1–2) plus unique (user_id, opening_day, chest_number) independently limits spend. The authenticated opening function first locks the canonical profile, then checks the receipt and allowance, then updates the appropriate locked key counter, profile and receipt in a single transaction.

Use vk_pirates_treasure_progress_v3() for UI, and vk_pirates_treasure_open_v3(p_chest, p_day) with the London day returned by progress. Keep the same chest and day on an uncertain response; a committed receipt replays without spending again, including after midnight. A stale day without a stored receipt returns day_changed (no debit). The progress payload contains the two ordered receipts, daily slots used/remaining, and the currently affordable count (availableOpenings). V1/V2 endpoints and historical ride/Safari payloads remain one-opening compatible; those clients cannot accidentally spend a second key. The live UI freshly queries V3 on room entry and Pinbook load. No direct private-table access is granted.

Deploy the migration before its compatible new frontend. Do not drop slot 2 receipts if rolling back the UI: older clients still work against the additive database change. No production test writes are needed: the local SQL fixture applies all migrations, including the current Fireworks Magic migration, and verifies both key banks, two receipts, concurrency, UK DST, stale-day and retry behavior, old-client handling, and grants.
