# Online accounts and shared-world foundation

The browser still supports local guest play. A registered online account starts with 250 Park Coins, its own private avatar and inventory, and no imported guest wallet, collections, purchases, discoveries or rewards. Local guest data is not an authoritative account balance. Device-local rendering preferences, a position in the park, and exported photos are not synced.

## Deployment (project owner)
1. Use a dedicated Supabase project and apply `migrations/20261229160000_virtual_kingdom_online.sql` with the project's migration runner or SQL Editor as the privileged project database owner. Do not run it against unrelated production data. The migration creates the private schema, its data, functions and private Realtime policies in one transaction.
2. Enable email authentication with email confirmation. Configure HTTPS game URL as the Site URL and exact allowed redirect destination(s). Disable anonymous sign-ins; the database additionally denies JWTs marked anonymous.
3. In Realtime settings turn off **Allow public access**. The two supported private topics are `vk:world:esplanade` and `vk:world:park`. The browser must create private channels, authenticated Broadcast and Presence only. Never publish account data to Realtime or subscribe to profile table changes. This SQL intentionally grants neither anonymous Realtime subscriptions to these topics nor any public RPC execution.
4. Put only the project's public URL and publishable/anon key in the browser configuration (never the service-role key, secret key, database password or JWT secret). Review email rate limits, abuse controls, RLS, two-account functional testing and actual private-channel tests before enabling online access to the public.
5. Keep chat, direct messages, player trading, public email addresses and advertising disabled. A moderated launch requires privacy, moderation and abuse-handling design, especially given the game's potential young audience.

## API contract
All three RPCs are authenticated, use `auth.uid()` as the exclusive profile identity, have a fixed search path, and expose only a narrow server-controlled operation. No user ID, price, amount, balances or owned-item arrays are accepted.

- `vk_get_profile()` creates a default row idempotently and returns
  `{avatar, coins, pins, displayedPins, activePin, ownedItems, discoveries, meetGreetings, version}`. Avatar starts as null; collection fields are arrays.
- `vk_save_profile(p_avatar jsonb, p_displayed_pins text[], p_active_pin text)` returns that full profile. The avatar is sanitized from the actual creator choices and canonical wardrobe options; a valid starter choice is locked on first save, and an unequipped or purchased outfit can only be selected if owned. Unknown avatar fields are removed. Null avatar retains current avatar; null display array retains display selection; an empty array clears all displayed pins. A non-null display array is de-duplicated, filtered to owned pins, ordered and capped at 15. Active pin must be displayed or becomes null.
- `vk_economy_action(p_kind text, p_id text)` returns `{status, profile}`. Supported kinds: `buy_pin` + catalog pin ID, `buy_clothing` + raw clothing ID, `claim` + castle, emporium, mickey, minnie or donald. Status is purchased, claimed, owned, insufficient or invalid. Duplicate requests do not debit or award again. Purchases use server-owned prices, and failed requests return canonical state. Both discovery claims together unlock the hoodie; it cannot be bought for zero. Hotel costs 200 and Casey's 100. Existing wardrobe/economy catalogs match the game.

Transactions lock one profile row before mutations so competing devices cannot double-award or overspend. Version is monotonic on accepted mutations; stale response snapshots should be ignored when the browser has seen a higher version. Avatar and lanyard settings are last-writer-wins; the SQL never overwrites wallet or inventory from a snapshot. Writes survive session/device changes via the same account. The backend allows no direct table reads/writes by unprivileged roles; server-only catalog changes require an administrator migration.

## Security boundary and limits
The database prevents false balances, client pricing, duplicate rewards and duplicate purchases. This is the initial **multiplayer foundation**, not an authoritative game server: the registered client can still assert that it visited a discovery/greeting or visited a particular shop, and a private Broadcast/Presence participant can spoof its ephemeral movement/appearance messages. Finite reward allowlists and one-time claims cap direct reward inflation, but an authoritative simulation, event verification, abuse reporting, rate limiting, trust rules and moderation are still required before a shared competitive economy or trading can be enabled. Remote visuals must be treated as untrusted, size-checked ephemeral display data. Never include secrets or account profile fields beyond explicitly intended public avatar metadata in presence payloads.

## Local PostgreSQL test
```sh
# Install into a temporary directory, without altering this browser game's dependencies.
mkdir -p /tmp/vk-pgtest
npm install --prefix /tmp/vk-pgtest --no-save --ignore-scripts @electric-sql/pglite
PGLITE_MODULE=/tmp/vk-pgtest/node_modules/@electric-sql/pglite/dist/index.js node tests/online-db.mjs
```
The test runs the actual SQL migration under PostgreSQL WASM with simulated Supabase auth roles/JWT settings and Realtime topic function. It validates account isolation, permissions, catalog parity, starter immutability, avatar sanitization, one-time rewards, ownership and lanyard handling. PGlite runs a single database connection; duplicate requests are exercised, but separate concurrent connections and actual Supabase websocket policy behavior must be tested on a deployed project. No real accounts or Supabase service are needed for this local test.

## Owner administration (second migration)

Apply `migrations/20261229164000_virtual_kingdom_admin.sql` immediately after the first migration, before enabling online configuration. The owner dashboard is at `online/admin.html`; its browser code uses only the public key, an in-memory authentication session, and server-enforced administrator membership. No admin account or password is created by the code. First create and verify your own account in the app. In the Supabase Authentication > Users page copy **your own verified user UUID**, verify the email, and as the privileged database owner run:

```sql
insert into vk_private.administrators(user_id)
values ('REPLACE-WITH-YOUR-VERIFIED-ACCOUNT-UUID');
```

Never grant this membership based on a display name or unverified email. To revoke access, remove that exact UUID in the SQL Editor. No browser RPC can grant roles. Use a unique strong password and protect the Supabase/GitHub owner accounts with MFA; require step-up MFA for privileged changes before opening the game to the general public.

Admin-only functions support paginated account search, confirmed status, avatar nickname, wallet and pin counts, last sign-in, adjustments with required reason (±100,000 per change), park suspension/restoration, and an append-only chronological audit. They enforce authorization, row locks, profile version checks, idempotency and nonnegative balances. Other administrators cannot be changed from the panel. No passwords, tokens or secret keys are shown. No deletion or password-reset impersonation action is present.

Suspension blocks profile and economy RPCs and new authorized Realtime room joins. The official game checks canonical profile every 45 seconds during active play and disconnects its shared-world presence upon a suspension response. Existing private websocket permissions can be cached by the hosted Realtime service; a modified client might keep broadcasting until reauthorization. This is a pilot moderation foundation, not a guarantee of instant forced disconnect. Test actual websocket behavior, session revocation, MFA, rate limiting and privacy before a public launch.

Test locally: `PGLITE_MODULE=/tmp/vk-pgtest/node_modules/@electric-sql/pglite/dist/index.js node tests/admin-db.mjs`.

## Hosted account pilot
The dedicated hosted project has core account and admin migrations plus the eight Realtime policies applied in three recorded migrations (the hosted messages table already has RLS enabled, so omit its redundant ALTER TABLE). The fourth migration, `20261229184830_virtual_kingdom_multiplayer_rollout_gate.sql`, adds a protected global gate set to false until private-only Realtime has been verified. The browser configuration also leaves multiplayer disabled. Account and admin sign-in can be tested separately; no game presence/broadcast is sent in account-only mode. Before setting both gates true, disable public Realtime channel access in dashboard settings and verify public/anonymous joins are denied and consenting authenticated test accounts can connect. Keep guest saves separate. Initial built-in Auth email delivery is limited to project team addresses; configure proper SMTP and security/moderation before public registration.
