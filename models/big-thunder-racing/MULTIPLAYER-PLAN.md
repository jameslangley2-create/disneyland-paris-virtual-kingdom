# Big Thunder racing multiplayer plan

The single-player demo already keeps race state in a form that can travel over a Supabase Realtime channel. Online play is not required for the demo. This note is the plan for adding it on the existing project `sqbziaeyyuswdrqxfmpd`.

## What is already sync-shaped

Each kart exposes a snapshot:

- `id`, `kind` (`player`, `ai`, `remote`)
- input: `throttle`, `brake`, `steer`, `hop`, `fire`, `seq`
- transform: `x`, `y`, `z`, `yaw`, `speed`, `vy`
- race: `lap`, `checkpoint`, `progress`, `coins`, `item`, `finished`, `finishTime`
- status flags: `drift`, `boost`, `stun`, `invincible`, `frog`

The local simulation reads only those inputs. A remote kart can be driven by the same `stepKart` function, or displayed from interpolated snapshots.

`models/big-thunder-racing/net.js` can open a channel named `big-thunder-race:<room>` with the publishable key already used by the park. The static demo does not join a room unless the page is opened with `?room=CODE`.

## Lobbies

1. A signed-in guest creates a room. The row lives in a new table, not in the park presence tables.
2. The host’s client writes `rooms` (`code`, `host_id`, `status`, `track`, `created_at`) and `room_members` (`room_id`, `user_id`, `slot`, `ready`, `look`).
3. Row Level Security: members can read their room; only the host can start it; a guest can update only their own `ready` and `look`.
4. Realtime channel `big-thunder-race:<code>` carries ephemeral traffic. The tables are the source of truth for who is in the lobby.
5. The host starts when at least two members are ready, or when the host starts a solo race. Empty slots stay AI only in offline play. An online race should not mix hidden AI with humans unless the lobby says so.
6. Looks are the same sanitised avatar record the park already stores. The race never accepts a model URL from the client.

Suggested room size: 2 to 6 karts, matching the console grid.

## Authority

Use a host-authoritative model first. It is simpler to ship on Realtime broadcast, and the park already trusts signed-in sessions more than anonymous peers.

- Each client sends inputs at 20 Hz: `{seq, throttle, brake, steer, hop, fire}`.
- The host simulates every kart at 60 Hz and broadcasts a snapshot at 15 Hz: transforms, lap, coins, item, and race clock.
- Clients predict their own kart from local inputs immediately.
- When a snapshot arrives, the local kart is reconciled if the error is larger than a small threshold. Small errors are blended over a few frames so the camera does not pop.
- Remote karts are drawn from a snapshot buffer about 100 ms in the past, interpolating position and yaw.
- If the host disconnects, the race pauses. A later version can elect the oldest remaining member and resume from the last snapshot. Do not let every client keep simulating alone.

A dedicated Edge Function can replace the host later. The snapshot shape should stay the same so the renderer does not care who produced it.

## Interpolation

- Store the last two host snapshots per kart.
- Render time = now - 100 ms.
- Lerp position, slerp yaw, and snap discrete events (item pickup, lap, hit) from the newer snapshot.
- If a snapshot is late, extrapolate along the last velocity for at most 150 ms, then freeze. Never extrapolate a lap count.

## Anti-cheat basics

The host, not the client, decides hits, coins, laps, and the finish order.

- Reject inputs with a bad sequence, a non-finite axis, or a send rate above 30 Hz.
- Clamp throttle, brake, and steer to -1..1.
- Ignore a claimed position, lap, or coin count from a non-host client.
- Lap credit requires the ordered checkpoints, the same rule the offline demo uses. Cutting the cave or the town does not count.
- Item use is accepted only if the host’s copy of that kart holds the item.
- Finish time is the host clock.
- Coin rewards stay display-only until a server function grants them. Any future grant must be a multiple of 50 and must be idempotent per race id.
- Rate-limit room creation per account.

This does not stop a modified host client. Ranked rewards should wait for an Edge Function or a locked server simulation.

## Rollout

1. Ship the offline demo and keep `snapshot()` stable.
2. Add lobby tables and a ready-up screen. No rewards.
3. Add host snapshots for two players on a private channel.
4. Add reconciliation and the 100 ms interpolation buffer.
5. Only then consider public matchmaking and server-side coin grants.

The offline demo’s `?room=` hook is a prototype of step 3. It is allowed to fail closed: if Realtime is unavailable, the race stays local.
