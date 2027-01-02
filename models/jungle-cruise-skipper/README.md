# Jungle Cruise Photo Safari

Approved photo-safari gameplay, now with park art, the player's avatar, and a dock launch.

## Launch

Standalone share page:

```
http://localhost:8000/jungle-skipper-demo.html
```

In the park, board the Jungle Cruise at the castle gallery dock. Add `?legacyJungle=1` to open the previous V2 safari instead. The old files stay in `models/jungle-cruise/`.

## Rewards

Medals pay 50 / 100 / 150 / 200 Park Coins. Ranked park play uses `vk_jungle_safari_start` and `vk_jungle_safari_complete`: session token, 10-second cooldown, 30-minute expiry, one payout, score checked against the photo log. Apply `supabase/migrations/20270101213000_jungle_photo_safari.sql` before ranked coins can save. The standalone demo still shows the payout only.

## Avatar

`avatar-adapter.js` seats the current park explorer. If the concept explorer module is present, the adapter can use it.

## Co-op

The menu can host or join a 4-character room. One player steers and the other photographs. The steer client simulates the boat and animals and broadcasts state. The photo client sends shots. Both clients keep the same score and album.

Park rooms use the signed-in Supabase realtime client on the existing private topic `vk:world:park`, with the 4-character room code in each safari message. The live backend already authorizes that topic, so this branch does not add or apply a realtime migration. The standalone demo uses BroadcastChannel so two tabs on one computer can share a room, and joins the park topic when a signed-in client is present. Each ranked player starts and completes their own receipt, so both wallets can be paid after the migration is applied. This branch does not apply that migration.

## Controls

- Desktop: arrows or WASD, mouse aim, click or Space to shoot.
- Phone: hold steer buttons or drag, tap to shoot.
