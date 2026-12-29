# Casey’s Corner – walkable room
Original geometry and canvas-painted surfaces inspired by the Paris park’s American ballpark counter-service restaurant. Red, cream and green Victorian decorative trim, brass globe lights, cream and dark tiled floor, hotdog menus, red banquettes, café tables, ball-and-bat exhibits, and window panels. Guest area central aisle is open from exit to the service counter; staff-only space is separated physically by continuous counters. Menu boards are original in-universe art without real prices, no copied restaurant photography or Disney illustrations.

References:
- [Disneyland Paris official dining page](https://www.disneylandparis.com/en-usd/dining/disneyland-park/caseys-corner): baseball-themed diner, hot dogs.
- [Disneyland Paris News: Victorian terrace design](https://fans.disneylandparis.com/en/new-terrace-at-caseys-corner-architectural-lines-and-curveballs-at-play/): baseball references, frosted globe lamps, brass and Victorian motifs.
- [Disneyland Paris News: inspiration in Main Street](https://fans.disneylandparis.com/en/close-up-on-the-movies-behind-main-street-usa/): Casey at the Bat baseball inspiration.
- [Disneyland Paris accessibility guide](https://brochure.disneylandparis.com/HCP/EN/bdlp/common/data/catalogue.pdf): counter service against baseball memorabilia.

The isolated room is at (210,0). The builder returns a disabled TransformNode; game's entry/exit controller toggles it and teleports to spawn (210,8) / return (11.7,-45.3). Cashier should stand at (210,-4), guest interaction near (210,-.6). Camera containment and map are exported from layout.js; actual pin economy and NPC live in game controller, not this model. Use `BABYLON_LOCAL_JS=/path/to/babylon.js node models/caseys/verify.mjs` for model/route validation.
