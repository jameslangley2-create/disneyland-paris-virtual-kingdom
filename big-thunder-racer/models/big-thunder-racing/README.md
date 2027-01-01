# Big Thunder racing demo

Standalone comparison demo. It is not wired into the park, and it does not change `game.js`.

Open `big-thunder-demo.html` from the repository root with any static server. The standalone publish copy lives in `big-thunder-racer/`.

- Three laps on a reconstructed Big Thunder circuit.
- The driver is the saved park guest (`vk-avatar`) when that record exists, otherwise the default explorer.
- Keyboard, gamepad, and phone touch controls.
- Coin rewards on the results card are display-only: finish 50, bronze 100, silver 150, gold 200.

See `TRACK-MAP.md` for what was verified from the 2000 game, and `MULTIPLAYER-PLAN.md` for the Realtime plan.

`?shot=grid`, `?shot=race`, `?shot=cave`, and `?shot=results` are capture helpers. `?room=CODE` tries a Supabase Realtime channel and stays local if that channel cannot open.
