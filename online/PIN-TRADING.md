# Multiplayer rooms and pin trading

This branch starts from Build 0045. It keeps the existing account system, social pilot, room names, chat, friends, public player codes and Pinbook. The room client uses a new heartbeat when available and can still play on the previous schema without trading.

## Player flow

1. Tap a nearby avatar or select **Friends → Online → View** for a player in the same room. Choose **Trade pins**.
2. The other player has 45 seconds to open the invitation and accept. Either player can decline or cancel. A player can only take part in one pending or active exchange at a time.
3. Each player chooses one to five distinct tradeable pins. Use **All pins**, **Open**, **Limited** or **Special** to filter your Pinbook. The last space in each offer shows how many of the five slots are filled. Tap an inventory pin again to withdraw it. Tap a pin in either offer to inspect its name and rarity.
4. Both players choose **Lock offer**, review the two lists, tick the checkbox and confirm separately. Editing or unlocking clears both locks and both confirmations. The × minimises the window. Use **Stop trading** to cancel the swap.
5. Each received pin goes into the Pinbook. A departed pin leaves the sender's lanyard, active slot and favourites. Unrelated items and balances stay unchanged.

Park chat is public across all connected zones, including players outside the trade. It uses the existing filtered composer and block list. Use **Open chat** to report or block someone. Return via the trade notification. Players can also send or accept a friend request while choosing pins.

The open exchange lasts five minutes. Worn pins can be traded. Credits, clothing, retired pins and bound rewards are excluded. A room change, explicit departure, expired presence, block, suspension or disabled pilot prevents completion. An interrupted connection can recover within the existing 18-second presence window. If the final response is lost, the next successful heartbeat checks the profile version and reloads the collection. A completed trade cannot execute twice.

## Integration

Apply `supabase/migrations/20261231203500_room_sync_pin_trades.sql` after the Build 0045 migrations in an isolated test database. The existing social gate must already be open for multiplayer. Trading starts disabled. To enable it on that database, run the following as the database owner.

```sql
update vk_private.online_settings set trading_enabled = true where id and social_enabled;
```

To turn off trading while keeping chat, profiles and multiplayer enabled, use the following command. It cancels pending exchanges and leaves completed swaps intact.

```sql
update vk_private.online_settings set trading_enabled = false where id;
```

- The browser only sends public player codes, trade IDs, revisions and offered catalogue IDs. The server derives account identities, validates the room and both collections, and locks both profiles in the same order for every operation.
- The state of the current exchange is included in `vk_social_room_sync`. Each browser session numbers requests so a late packet cannot overwrite a newer room within the same stream. The client waits at least 700 ms between ordinary movement updates and 2.6 s when idle. An open trade polls at 950 ms. Test traffic and database latency at the expected guest count before a wider rollout.
- The private ledger contains completed trades with account references and pin IDs. Public clients have no direct access. Account deletion cascades to the associated records. The database test checks the tradeable allowlist against the shared catalogue. Keep them aligned when adding or retiring pins.
- When integrating with later graphics changes, retain their current launcher and asset versions. Carry forward the social imports and event handlers in `game.js`, the trade stylesheet in `index.html` and the two rooftop arrival callbacks. Refresh the changed module URLs together.
- Ship the banner and local Latin WOFF2 files under `online/trading/` with the stylesheet. Anton and Nunito are from Fontsource and include their SIL Open Font Licences in that folder.

## Verification

Use Node 24 with the existing Babylon.js, Playwright and PGlite test dependencies. The two trade tests also use the `pg` package and a **disposable local PostgreSQL cluster** on the loopback interface. The fixture creates test roles if missing, creates a uniquely named database, loads all migrations, uses synthetic identities and drops the database on exit. It does not access the hosted project. Set `VK_LOCAL_PG_PORT` to that cluster's port.

```sh
node tests/room-recovery.mjs
node tests/social-presence.mjs
node tests/indoor-social.mjs
node tests/peer-avatar.mjs
node tests/park-directory-db.mjs
node tests/online-db.mjs
node tests/pin-trading-db.mjs
node tests/pin-trading-browser.mjs
```

For the full game smoke test, set `BABYLON_JS` to the local Babylon bundle and optionally `CHROMIUM_EXECUTABLE` to a local browser. The test runs the game with local account fixtures and a simulated partner. It checks the actual Emporium and Fireworks rooftop scenes, including avatar separation and removal, and tests an exchange completed by the partner.

```sh
TRADE_QA=1 node tests/park-directory-browser.cjs mobile
TRADE_QA=1 node tests/park-directory-browser.cjs desktop
```

For a hosted pilot, also check two independent sign-ins on different devices, one network interruption during confirmation, an old cached client and one account connected from two tabs. Each account has one shared presence, so concurrent tabs can still compete for that location.
