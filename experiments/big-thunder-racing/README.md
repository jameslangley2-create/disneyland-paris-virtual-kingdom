# Big Thunder Mountain · private racing lab

**Private prototype, not a park land or a public game.** Based on VK Build 0047.
Original circuit inspired by Disneyland Paris's red sandstone island and western
mining settlement, not a reconstruction of the PS1 game's track, artwork,
soundtrack or exact assets. No real-money purchases, coins, pins, leaderboard
writes, accounts, production data or backend migration.

## Play design
- A free-steering track-relative mine-cart racer, with acceleration/brake,
  steering, banked corners, elevation, dark mine tunnels, trestle crossing,
  desert canyon, waterside run and mining-town start/finish.
- Three laps, continuous position display, starter countdown, sequential
  checkpoint gates and finish order. Server simulates acceleration, grip,
  lateral movement, wall scrape and cart contact, never trusts a claimed
  position or result. No lap shortcuts. Skill comes from maintaining speed
  through the curves and lining up the golden mine-track boost sections.
- Mobile hold-to-go/brake and left/right touch controls; desktop arrows/WASD.
  Use the existing VK cartoon guest model seated in the bespoke mine cart.
- Private local test server with actual independent clients. Join a named
  local race, ready and start with at least two players. Solo practice is
  labelled separately and may use Cast drivers. Session token enables
  reconnection, no account data transmitted or shared with production.
- The prototype uses HTTP JSON input + SSE snapshots instead of mutating the
  production Supabase architecture. This validates multiplayer mechanics
  privately; production matchmaking, relay, anti-abuse and auth are later
  work. Bind local loopback only. No public deployment or Frontierland portal.
- Original scenic geometry, material batching, texture budget and low-memory
  mobile mode. No music included.

The shared `track.mjs` is the only path/gradient source for client and server;
`race-core.mjs` has pure fixed-time mechanics for deterministic testing.
Server/browser implementation and regression commands will follow in later
private checkpoints.
