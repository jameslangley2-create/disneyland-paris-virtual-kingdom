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

Online co-op is deferred. The lobby stays in the code, and the menu hides it so a cruise cannot start from an unfinished room. `coop.js` can still host or join a 4-character room over the park topic `vk:world:park`, or BroadcastChannel on the standalone page. This branch does not apply `supabase/migrations/20270101213000_jungle_photo_safari.sql`.

## Controls

- Desktop: arrows or WASD, mouse aim, click or Space to shoot.
- Phone: hold steer buttons or drag, tap to shoot.
