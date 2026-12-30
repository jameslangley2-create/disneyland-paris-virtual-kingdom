# Jungle Cruise Photo Safari (development prototype)
Original VMK-inspired solo photography safari. Temporary boarding sign in Fantasyland, to be moved into future Adventureland.
- 72 seconds, 18 opportunities across 3 regions; 9 animals; 21 film exposures.
- Tap/click the centre of the wildlife during the gold viewfinder window. Flawless 1000, great 750, good 450.
- Steer using A/D, left/right, or the touch buttons; rocks cost 18 fuel, time drains fuel. Running out ends the expedition with no ranked earnings.
- 0 / 25 / 50 / 75 / 100 credits at scores of 0 / positive / 6000 / 10000 / 14000. Practice has no rewards.
- First successful ranked completion (positive score) unlocks the player-supplied Jungle Cruise collectible pin once; not buyable or eligible for the pirate chest.
- Ranked session uses server-generated seed, chronological input log, independent replay, elapsed-time check, authenticated ownership, 10-second cooldown, immutable receipt and verified profile balance. Best scores omit blocked or suspended players.
- The new production database migration is intentionally kept in `supabase/drafts/jungle_cruise_photo_safari.sql` until approved. Apply it first, verify server results, then move it to versioned migrations and deploy the client. This branch is not a live release. Without this migration, only practice is available.
- Tests: `node tests/jungle-cruise.mjs`; `PGLITE_MODULE=/path/to/pglite/dist/index.js node tests/jungle-cruise-db.mjs`.
