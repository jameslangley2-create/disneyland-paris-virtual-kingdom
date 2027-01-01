# Jungle Cruise Photo Safari Demo

Playable comparison mode built **alongside** the existing Jungle Cruise Photo Safari. The current ride, dock, gallery portal and `models/jungle-cruise/` files are unchanged.

## Launch

Serve the repository over HTTP, then open:

```
http://localhost:8000/jungle-skipper-demo.html
```

The published preview keeps the same page and root redirect.

Optional query flags:

- `?debug=1` finish shortcut
- `?fast=1` quicker river for review
- `?autostart=1` skip the menu

## What this demo is

A modern remake of the Virtual Magic Kingdom Jungle Cruise photo safari. The boat drifts forward. Steer left and right, accelerate (burns fuel), or reverse to hang back for a photograph. Fuel cans and film rolls float in the channel. Rocks sit in rotating patterns and cost fuel on impact.

Animals appear in fixed spots: toucan, monkey, hippo, elephant, hyena, flamingo, crocodile, lion, rhino and snake. Tap or click to shoot. Timing and centering set Oops / OK / Good / Great / Awesome. Round 2 is faster with new placements.

## Controls

- Desktop: arrow keys or WASD to steer, reverse and accelerate. Mouse aims the viewfinder. Click or Space shoots.
- Phone: hold the on-screen buttons or drag the river to steer. Tap an animal to shoot.

## Stubbed

- Coin rewards are shown only (50 / 100 / 150 / 200). The live Park Coin wallet is not written.
- Co-op is a local stub: one player steers, the other photographs. Online rooms are not connected.
- The park avatar is not reused.

## Unchanged

Existing Jungle Cruise entry: castle gallery → Jungle Cruise Dock → Photo Safari.
