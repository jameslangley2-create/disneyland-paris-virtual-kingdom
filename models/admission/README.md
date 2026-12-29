# Covered park admission and Main Street Station: first functional pass

Original game geometry, informed by the real Paris sequence: [hotel ground floor and walk-through admission](https://allears.net/2009/01/28/disneyland-hotel-disneyland-paris-park-entrance/) and [official Disneyland Paris railway design history](https://fans.disneylandparis.com/en/happy-train-part-3/), including the elevated station immediately behind admission. See also [Main Street Station design](https://www.designingdisney.com/parks/disneyland-paris/disneyland-park/main-street-usa/designing-main-street-usa-main-street-station/).

The covered concourse replaces the oversized double gates with six reader posts and five animated gate leaves, panelled ceiling, amber lanterns, chequered stone floor and decorative bilingual ticket/information windows. The existing free park-entry action opens all five lanes; there are no ticket purchases or real-money features. A compact, original Victorian station forms the first park-side vista with an elevated platform, iron columns and arched trusses, a slate-roof clock tower and three open ground-level passageways. It is a scenery shell, not a functioning train ride. Main Street shops, quests and the Emporium are unchanged. The map includes the station.

Shared collider data in `../fantasia-gardens/layout.js` matches ticket booths, readers, swinging lanes and station piers. A temporary closer camera under the roofed structures preserves the prior third-person zoom on exit. Static geometry is batched by material; animated gates are separately batched. No downloaded artwork or recordings. All signs and textures are original canvas drawings.

Test: `node tests/park-collision.mjs`
