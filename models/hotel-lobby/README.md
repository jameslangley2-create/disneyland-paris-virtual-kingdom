# Disneyland Hotel · Royal library first lobby

The hotel is now enterable through a separate clearly marked doorway on the
right-hand approach wing (world x=-33.2, z=55.15). This is a compressed game
interpretation of the real hotel, not a surveyed reproduction. The redesigned
royal lobby references the cream-and-gold multi-storey library and its original
crystal ribbon chandelier, Victorian architecture, blue velvet reception and
lounges. All geometry and canvas artwork is original; no downloaded photos,
official artwork or music were copied.

Reference sources:
- [Official Disneyland Paris opening announcement and lobby](https://news.disneylandparis.com/en/disneyland-paris-to-introduce-the-royally-reimagined-five-star-disneyland-hotel/)
- [Official behind-the-scenes chandelier and library](https://news.disneylandparis.com/en/behind-the-scenes-of-the-re-imagining-of-the-disneyland-hotel/)
- [Disneyland Hotel official visitor information](https://www.disneylandparis.com/en-gb/hotels/disneyland-hotel)

Walk up to the HOTEL LOBBY / Entrée Hôtel sign, at roughly x=-33.2, z=56.75.
Press E or tap **ENTER HOTEL LOBBY**. In the walkable room, explore the royal
library, reception desk, seating areas and suspended crystal cascade. The stairs
are a decorative first-pass upper-gallery façade: collision prevents walking up
a non-existent floor. A visible **RETURN TO GARDENS** action is available
throughout the room, and E also returns to the exterior doorway. No bookings,
hotel payment, room selection, elevator or shortcut into the park. The park-gate
state, character, inventory and wardrobe are unchanged.

The room is a separate physical space in the same Babylon scene (center x=160,
z=0), disabled until entry. It has independent collision and map drawing; the
camera transitions to a shorter zoom and is kept inside the outer walls. Fog and
the outside camera are restored on exit. Inputs are released on either crossing.
Furniture and door collisions derive from shared layout constants.

Tests:
- `node tests/hotel-lobby.mjs` checks the external approach with admission closed,
  reachability of reception/library/lounge and exit, furniture and wall
  collisions, camera containment and updated mini/full maps.
- `BABYLON_LOCAL_JS=/path/to/babylon.js node models/hotel-lobby/verify.mjs`
  constructs the actual geometry with a mocked canvas and Babylon NullEngine,
  verifying finite geometry, indices, batch budget and enable/disable lifecycle.
- `models/hotel-lobby/preview.html` is an isolated preview of the actual lobby
  module, not a screenshot mockup.

## Reception and keepsake pin

Élodie is a hotel receptionist in original burgundy, cream and gold formal
attire, stationed behind the reception desk. Her compact rig only builds
when the player enters the lobby, and is disabled outside. Guests can tap
her, use the nearby conversation button or press E. The Return to Gardens
button remains available while exploring; near reception E talks to Élodie.

She welcomes guests and explains the free park admission route. A unique
pink-hotel enamel illustration is available only through her conversation
for 200 earned Park Coins. It is marked Limited Edition without fake stock
counts, expiration, a countdown or real-money purchases. It uses the normal
pin catalog, collection, lanyard/backpack rules and save functions. Duplicate
purchases and insufficient funds leave the balance and inventory unchanged.

Tests (with a local Babylon UMD build): `tests/hotel-reception.mjs` and
`tests/hotel-reception-dialogue.mjs`. These check the compact model, desk
approach, collision and zone visibility, catalog art, price, transactional
guards, full lanyard, actual dialogue controller and save callback. Physical
mobile-device and integrated browser verification are the final smoke checks.
