# Graphics demo — Main Street and castle approach

This is a separate visual-quality demo. The live game is unchanged unless the URL asks for the demo.

## Launch

Serve the repository over HTTP, then open either:

- `http://localhost:8000/gfx-demo.html`
- `http://localhost:8000/?gfxDemo=1`

Quality:

- High (desktop default): `gfx-demo.html?quality=high`
- Low (phone default): `gfx-demo.html?quality=low`

The demo pins Babylon.js **9.40.0**. It rebuilds the existing Town Square, Main Street, castle plaza and Sleeping Beauty Castle in an isolated scene, then applies HDR image-based lighting, PBR conversion, ACES tone mapping, bloom, FXAA, optional SSAO, cascaded shadows on High, a Paris-reference Emporium showpiece, replacement Main Street facades, street dressing, and a horse-drawn tram.

Enter the demo Emporium from the corner door or the **Enter Emporium** button. Inside, Margot keeps the live shopkeeper's placement, greeting and Emporium catalogue. Esmeralda keeps her greeting and fortune text. The demo plays the existing `audio/emporium-room-loop.mp3` and does not award coins, pins, or write the live save.

Walk with WASD, look with the mouse, hold Shift to run. Photo view hides the HUD and frames Main Street toward the castle.

## What this is not

This is not a survey-accurate Walkable Worlds replica, and it does not replace the live park. Geometry stays the current compressed Disneyland Paris / Virtual Kingdom layout. The gap that remains is mostly authored high-detail models, denser facade sculpture, and photoreal foliage.

## Credits

See [CREDITS.md](./CREDITS.md).
