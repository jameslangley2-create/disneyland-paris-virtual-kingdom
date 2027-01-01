# Park community

## Preview

Open **Friends → Online → View** or tap a nearby avatar. The card shows five favourites, five wishes and a preview of the same fifteen-slot trade board used by the Lanyard editor. Tap a pin to inspect it or view all offers. A portrait uses the guest’s appearance colours. The star changes to arrows after the first completed trade. The gold number counts favourites.

**My card** is also available in Chat. Choose **Edit my card** to manage wishes, offers, invitations and room sharing. Set favourites in the Pinbook. **Trade history** shows the last 20 completed swaps for the signed-in account. Draft offers and cancelled trades are excluded.

On **Friends → Friends**, **Join friend** appears for a mutual friend who is online and sharing a supported room. The server rechecks consent when the button is pressed. A room change uses a public entrance. In the same room, the game looks for a free spot beside the visible avatar. A guest must already have park admission for gated destinations. Finish active trades, rides and other activities before travelling. Leave the separate rooftop lobby using its own exit.

The bottom composer and trading window send to the same filtered park-wide chat. All connected social rooms share the latest 30 visible messages from the past five minutes. Speech bubbles require a nearby avatar. Older clients still send only to their room. Apply the park_chat migration before publishing the new client. The first snapshot on entry populates the log without replaying bubbles. **Report** selects an actual recent message for moderation. **Ignore** uses the existing block list. Undo it under **Blocked**.

## Integration

The browser files and additive migration in [20270101014026_park_community.sql](../supabase/migrations/20270101014026_park_community.sql) belong together. The RPC uses the existing Build 0055 explicit lanyard trade offers; both migrations must be installed before the RPC is used. The migration does not enable either pilot. Apply it in migration order to a test database for review. The authenticated RPC is named `vk_community`.

| Action | Scope |
| --- | --- |
| card | Self, or an unblocked guest in the same active room |
| save | Own wishes, offers and preferences only |
| rooms | Mutual friends sharing a current room, with no coordinates |
| join | A single fresh location rechecked against friendship, sharing and active trade state |
| history | The caller’s completed trades, with blocked guest names hidden |

Room sharing defaults to off. New invitations default to on when trading is enabled. Changing either preference does not complete a trade. The existing exchange still checks ownership, revisions, both locks and both confirmations. Ownership changes remove obsolete pins from the shelves.

## Local verification

Use Node with Playwright, Babylon.js, pg and PGlite. The PostgreSQL suite creates temporary databases under a local postgres role. Set `VK_LOCAL_PG_PORT` to a disposable loopback cluster. The WebGL suite uses a separate in-memory database, synthetic account sessions and a local Babylon bundle. Set `BABYLON_JS` to that bundle and optionally `CHROMIUM_EXECUTABLE` and `QA_ARTIFACT_DIR`.

```sh
node tests/friend-travel.mjs
node tests/community-db.mjs
node tests/pin-trading-db.mjs
node tests/pin-trading-browser.mjs
node tests/social-presence.mjs
node tests/room-recovery.mjs
node tests/indoor-social.mjs
node tests/peer-avatar.mjs
node tests/retired-vmk-pins-db.mjs
TRADE_QA=1 node tests/park-directory-browser.cjs mobile
TRADE_QA=1 node tests/park-directory-browser.cjs desktop
```

The paired browser test uses two PostgreSQL sessions and substitutes lightweight rigs. The WebGL test separately exercises real scene changes and remote avatars with a scripted partner. Neither suite signs in to a hosted account.
