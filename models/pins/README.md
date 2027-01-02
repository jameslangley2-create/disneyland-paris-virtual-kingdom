# Alpha Tester · Founding Collection
Artwork approved by James on 30 December 2026. The original hard-enamel design is stored as a transparent, lossless WebP for all catalogue and inventory views.

The pin costs **2,000 earned Park Coins** at the Esplanade Pin Shop, one per account. Account purchases are debited using the existing row-locked server economy; guest purchases are local and never imported into accounts.

## Retirement
This is a limited **release period**, not a fixed edition count. The end of alpha is a project milestone rather than an arbitrary calendar date. When alpha ends, first withdraw the server purchase SKU:
```sql
delete from vk_private.pin_catalog where id='alpha-tester-pin';
```
Then set `ALPHA_TESTER_ON_SALE=false` in `alpha-tester.js`, remove the sale announcement, update cache versions, and redeploy. Do not remove the pin metadata, artwork, or any player's ownership. The server's catalogue check prevents stale clients from buying after retirement.

# VMK-inspired classic collectibles

The 21 names and historic categories came from the complete single table at [MyVMKs Wiki: Buyable Pins](https://myvmks.fandom.com/wiki/Buyable_Pins), accessed 30 December 2026. The 21 source pictures were downloaded through the normal public wiki page image links at James’s request. The original browser-delivered WebP files (108×132 or 110×133 pixels) are preserved byte-for-byte under `wiki-originals/`, with their original blue card glow and golden borders intact. `wiki-originals/sources.json` records the exact original image links, names, dimensions and SHA-256 checksums. No runtime hotlinks are used. Artwork is attributed to the original VMK/MyVMKs Wiki source; this project makes no claim of ownership or licensing rights. The wiki page labels community contributions CC-BY-SA unless otherwise noted; that does not independently establish rights to underlying game art. The source's historical resale amounts are not the Virtual Kingdom economy.

Thirteen ordinary rows are open edition at 50 Park Coins. Six rows marked retired in the source (Nightmare Before Christmas, Rocketship, Snow White, Haunted Mansion, Matterhorn, Pirates of the Caribbean) return as our 150-credit Special Collection, not as claims about current scarcity or a timed retirement. The two source magic ring boxes are 150-credit decorative collectibles: they have no opening mechanic or magic effect. Hong Kong Main Street USA is a separate SKU from our existing Paris Main Street U.S.A. pin. All 21 are purchasable in exactly one themed existing shop; the catalogue migration only adds SKUs and does not reprice or remove anything. Server authority remains `vk_private.pin_catalog` and `vk_economy_action`.

# Public Pin Collection Guide

`/pins.html` is a read-only public reference built from the same live game catalogue. `catalogue.js` is now the shared registry and art renderer for game shopping, player profile, lanyard/backpack and the guide. For future pins, add the pin in `catalogue.js` (or an imported collection like `buyable-collection.js`), and add its shop offer in `ui/shop-catalogue.js` or its `acquisition` metadata for a reward/unavailable item. The guide builds all entries and filters dynamically from that registry, `catalogueFor` and actual reward conditions; do not maintain a second list. Existing SQL catalogue migration workflow remains authoritative for purchases; verify guide/store price parity with the private `pin_catalog` before releasing.

The full Main Street arcades have no outdoor shopping prompt. The Discovery Arcade souvenir pin remains available at the Emporium for 150 Park Coins; the old Arcade, Café Belle, Castle Gifts and Market Street Bakery counters exist only in fallback layouts; `outdoorShopPoints` is shared with the game so the guide marks them accurately. Each source's exact artwork is reused in the guide. No player data or external runtime image requests occur. Bump `pins.html` module version and module imports when changing cached shared asset paths alongside the existing game release process.

## Original VMK dragon artwork
The existing `dragons-lair-pin` uses the original blue/gold VMK **Maleficent the Dragon** card without redrawing or recropping it. Historical reference: [Disney's Online Worlds archive](https://www.disneysonlineworlds.com/Maleficent_the_Dragon), [archived image](https://www.disneysonlineworlds.com/images/1/19/Dragonpin.jpg), accessed 1 January 2027. The preserved local JPEG is 109×130 pixels, 6,355 bytes; SHA-256 `1a1748b589cbe1aee157981c1a7f263f4bc6a1f48e5f439244dc775a4e8953eb`. No runtime hotlink is used and no copyright ownership is claimed. The Virtual Kingdom reward retains its existing Dragon's Lair name, collection, reward ID, grant/cooldown logic, ownership and trade eligibility.
