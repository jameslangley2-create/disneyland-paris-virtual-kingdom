# Graphics demo — Main Street and castle approach

This is a separate visual-quality demo. The live game is unchanged unless the URL asks for the demo.

## Launch

Serve the repository over HTTP, then open either:

- `http://localhost:8000/gfx-demo.html`
- `http://localhost:8000/?gfxDemo=1`

Quality:

- High (desktop default): `gfx-demo.html?quality=high`
- Low (phone default): `gfx-demo.html?quality=low`

The demo pins Babylon.js **9.40.0**. It starts from the live Town Square, Main Street Station, Emporium, castle, trees, lamps, meet-and-greet characters, park guides and props, then adds HDR image-based lighting, ACES tone mapping, bloom, FXAA, optional SSAO, cascaded shadows on High, and a horse-drawn tram. It does not hide or replace a more detailed live model with a simpler one.

Enter the demo Emporium from the corner door or the **Enter Emporium** button. Inside, the live Emporium room, Margot and Esmeralda stay in place. The demo may add a hanging ship, cauldron and light beams. Margot keeps the live shopkeeper's placement, greeting and Emporium catalogue. Esmeralda keeps her greeting, fortune text and idle motion. The demo plays the existing `audio/emporium-room-loop.mp3` and does not award coins, pins, or write the live save.

Walk with WASD, look with the mouse, hold Shift to run. Photo view hides the HUD and frames Main Street toward the castle.

## What this is not

This is not a survey-accurate Walkable Worlds replica, and it does not replace the live park. Geometry stays the current compressed Disneyland Paris / Virtual Kingdom layout. The gap that remains is mostly authored high-detail models, denser facade sculpture, and photoreal foliage.

## Credits

See [CREDITS.md](./CREDITS.md).
