# Magical Shuttle arrival cinematic

A short in-engine cutscene that plays after the Esplanade loading screen and before gameplay controls.

The coach is original stylised geometry inspired by the Disneyland Paris Magical Shuttle: red-to-yellow body, shooting-star graphics, script lettering, castle mark, tinted windows and red wheels. It uses the guest’s current avatar through a small adapter so a later explorer rig can replace the live model without rewriting the scene.

## Preview

Local preview (guest lab is localhost-only):

```
http://localhost:8000/?guestLab=1&cinematic=1
```

`?cinematic=1` always replays. `?cinematic=0` never autoplays.

On a first park entry in a browser session the cutscene plays automatically. Skipping or finishing stores `vk-arrival-cinematic-v1:<guest|account id>` in `sessionStorage`, so a later login or a new tab session can play it again. Settings includes **Replay arrival cinematic**.

## Music

Set the owner track by dropping a file at:

`audio/arrival-cinematic.mp3`

The path lives in `ui/cinematic/policy.js` as `ARRIVAL_MUSIC_PATH`. If the file is missing, the scene still plays with brake-hiss and door cues.

## Shot list (about 16 seconds)

1. Fade in on the Esplanade drop-off as the Magical Shuttle rolls in.
2. Brake hiss and a full stop beside the arrival hub.
3. Doors open; the guest’s avatar steps down with a small bounce.
4. Walk onto the Esplanade.
5. Jump-cheer with arms up.
6. Coach pulls away; camera eases back to the normal third-person view.

Tap, click, Escape, Enter, Space or **Skip** ends the scene immediately and hands over control at the usual spawn `(0, 0, 123)`.
