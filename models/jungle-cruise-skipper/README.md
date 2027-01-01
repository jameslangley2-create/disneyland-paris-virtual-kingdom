# Jungle Cruise Skipper Demo

Playable comparison mode built **alongside** the existing Jungle Cruise Photo Safari. The current ride, dock, gallery portal and `models/jungle-cruise/` files are unchanged.

## Launch

Serve the repository over HTTP, then open:

```
http://localhost:8000/jungle-skipper-demo.html
```

Optional query flags for review:

- `?debug=1` scene jump buttons
- `?jump=0.46` start a later stretch after pressing Start
- `?autostart=1&rehearse=1` skip the menu

## What this demo is

You skipper a launch along a spline river. The boat advances on its own; you steer left and right inside the channel. The trip is about four minutes and passes temple ruins, a hippo pool, an elephant bathing spot, a gorilla-raided camp, a waterfall, and a lagoon behind the falls.

- Joke stops show three pun cards. The laugh meter sets a tip.
- Hippos surface and must be scared off with the horn.
- Rare wildlife can be photographed into a five-page journal.
- Reward numbers live only in `rewards.js`. The end screen shows a demo payout and does not write the live Park Coin wallet.

## Stubbed

- Skipper Hat unlock is local to this demo save (`vk-jungle-skipper-demo`). It is not added to the wardrobe. The owner note is that the hat is meant to be bought with coins.
- No hook into guest or account currency, because another pass is rebalancing the economy.
- Night cruise and daily featured animal are not in this demo.
- The park avatar is not reused; a simple skipper figure stands at the helm while avatar work is in flight.

## Unchanged

Existing Jungle Cruise entry: castle gallery → Jungle Cruise Dock → Photo Safari.
