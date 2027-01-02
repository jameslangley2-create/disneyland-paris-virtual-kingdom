# Big Thunder racing demo

Standalone comparison demo. It is not wired into the park, and it does not change `game.js`.

Open `big-thunder-demo.html` from the repository root with any static server. The standalone publish copy lives in `big-thunder-racer/`.

- Three laps on a reconstructed Big Thunder circuit.
- The driver is the saved park guest (`vk-avatar`) when that record exists, otherwise the default explorer.
- Keyboard, gamepad, and phone touch controls.
- Coin rewards on the results card are display-only: finish 50, bronze 100, silver 150, gold 200.
- Open `?room=CODE` in two to four browsers to race together. The lowest peer id is the host.

## Race music

The owner supplies the music. Drop one file at:

`audio/big-thunder-race.mp3`

That path is the `src` in `RACE_MUSIC` in `audio.js`. The same entry sets looping and volume:

```js
export const RACE_MUSIC = Object.freeze({
  src: "audio/big-thunder-race.mp3",
  volume: 0.42,
  loop: true
});
```

The path is resolved from the page, so the GitHub demo looks in the repository `audio/` folder and the published app looks in `big-thunder-racer/audio/`. If the file is missing, the short placeholder loop from the first demo keeps playing. Replacing the mp3 needs no code change. To change loudness or looping, edit `volume` or `loop` in that same entry.

Race music stays off during the countdown. It starts on GO, loops until the player finishes, and fades on the results screen.

Countdown beeps, the GO tone, engine, drift, boost, coin, balloon, item, wall, lap, and finish sounds are original synthesised effects, kept quieter than the music.

See `TRACK-MAP.md` for what was verified from the 2000 game.

`?shot=grid`, `?shot=race`, `?shot=bridge`, `?shot=cave`, `?shot=canyon`, and `?shot=results` are capture helpers.
