# Authentic pin artwork replacement — private review

This isolated review is based on live Build 0048 (`c0db263781b75d271e776dc53f08b767dfa0470a`). It implements the approved 25-row comparison's 15 eligible replacement designs, without changing any stable virtual pin IDs, ownership, tradeability, prices, shop placement, rarity, source of acquisition, reward threshold, daily key, or chest eligibility. There is no database migration. Existing in-game collection names and series stay familiar; the Pinbook and public guide identify the **actual reference artwork name, original series, and its relationship to the virtual reward**. Shop descriptions also name the actual art so a thematic souvenir is not misrepresented as an exact physical Disneyland Paris location pin. Fireworks Magic remains a decorative achievement pin, not a new gameplay ability.

## Exact retained artwork

All eight audited Main Street Memories group pins are unchanged: Disney & Co. Toy Shop, Boardwalk Candy Palace, Casey’s Hot Dogs, Storybook Store, Café Belle, Discovery Arcade, Market Street Bakery and the bespoke Main Street U.S.A. pin. The Enchanted Winter Main Street seasonal pin and original bespoke Alpha Tester founding badge are also unchanged. No other unaffected pin artwork, including the separate 2019 Hidden Mickey and VMK source collections, was altered.

## Exact replacement artwork

| Virtual item | Approved authentic reference |
| --- | --- |
| Castle Christmas | Fab 5, Christmas 2016 (DLP) |
| Disneyland Hotel | Hotel Facade, Disneyland Hotel (Paris), 2024 |
| Sleeping Beauty Castle | Soft Enamel Le Château de la Belle au Bois Dormant — Disneyland Paris Version |
| Castle Gifts | Pooh and Piglet with castle present Jumbo, Christmas 2019 (DLP), thematic |
| Classic Mouse Icon | DLP Mickey Mouse Icon Spinner |
| Castle Fireworks Spectacular | Mickey Mouse, Illuminations (DLP 2017) |
| Not-So-Spooky Castle | Pumpkin Castle ONLY, Halloween 2021 DLP Booster Set |
| Castle Treasure (retired reward) | Mickey Mouse with Skeleton Ghost, Pirates of the Caribbean – Legend of the Golden Pins, thematic |
| Castle Fireworks (first show) | Mickey and Minnie with Castle and Fireworks, Happily Ever After Fireworks Show, thematic |
| Character Master | Mickey Mouse Family (Fab 5), Mickey & Friends DLP 2006, thematic |
| Esmeralda the Fortune Teller | NPC – Esmeralda the Fortuneteller, original VMK |
| Bronze / Silver / Gold Fireworks Medal | Fireworks Remixed Bronze / Silver / Gold Pin, original VMK |
| Fireworks Champion | Fireworks Magic, original VMK decorative artwork only |

## Source handling and quality

`provenance.json` records the original public listing and direct image URL where available, exact source/image hashes, audited thumbnail dimensions, crop geometry and actual final asset hashes. Six physical photographs are verified larger versions of the exact approved Pin & Pop thumbnail (improved plant/castle/metal detail; same framing/content), not alternate pins. Four other physical references remain their exact audited smaller pictures. Five original VMK archival artworks were recovered without generative reconstruction from the original approved PDF review crop after the cloud workspace reset and remote archive access failure. Their original low-resolution game art is faithfully resampled, not presented as newly discovered high-resolution artwork.

`build-cutouts.py` uses hand-traced boundaries in audited source-pixel coordinates, scales the same traces for verified larger photographs, and removes only connected neutral paper or black felt background where appropriate. It strips packaging, fabric, wood and old VMK card frame, preserves true pin shape and interior enamel, and writes uniformly padded 512×512 transparent WebPs. The local VMK-style blue/gold collector card is rendered separately. No external runtime image request, no AI reconstruction of missing details, no invented or duplicated reference identities.

## Integration and verification

The runtime branch intentionally omits changes to `game.js`, to avoid conflicts with parallel approved work. On integration, advance game entry import cache keys for `models/pins/catalogue.js`, `ui/pinbook.js`, `ui/shop-catalogue.js`, and the Pin Trading module. Nested Pinbook, guide, trade and public-guide keys are advanced here. `ui/shop-catalogue.js` changes only the descriptive reference text for rows whose `artReference` exists; retain concurrently approved Sir Mickey’s merchandise and pin stock.

`tests/authentic-pin-replacement.mjs` compares an exact live 0048 worktree (`VK_BASELINE`) against this candidate: 61 stable IDs including retired, 15 art references, all unaffected art identical after SVG sequence/path normalization, all actual availability/price/offer/ownership/category/rarity/reward/trade metadata unchanged. Existing Pinbook, guide, Main Street, Alpha Tester, original VMK, Hidden Mickey and treasure protocol tests remain unchanged. The old retired-pin migration fixture also fails identically on the unmodified live baseline due to its historical order assertion; no SQL is changed here.

`tests/authentic-pin-review-browser.cjs` provides matched mobile screenshots of every audited Pinbook card/detail in both exact builds, through real production UI component and in optional `QA_FULL=1` actual park entry and Pinbook button. It uses synthetic local profiles only and blocks production services. Public guide and shop rendering are tested too. No deployment or production data writes are included; James requested matched in-game review before approval.

## Completed private visual review

On 1 January 2027, both exact live Build 0048 and staged review completed the real mobile game entry at 390×844 Chromium, clicked the real Open Pinbook control, and captured all 25 audited collected pins (15 replacements, 10 retained) in both card and detail states. All 15 genuine staged image files decoded to 512×512; reference names, source series, original virtual names, ownership and controls matched. No page errors or failed replacement asset requests were observed. All 100 paired screenshots and eight full viewport screenshots were saved, together with five review sheets generated from actual captured pixels. The separate production UI test also passed both versions, including the original 50-credit Castle shop item, unchanged ownership locks and actual public Pin Guide. The game review used an isolated synthetic inventory, not a live account; it is a real mobile viewport Chromium test, not a physical iPhone Safari test. No production deployment or database writes occurred.
