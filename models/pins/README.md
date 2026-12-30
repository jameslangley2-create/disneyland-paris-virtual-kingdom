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

The 21 names and historic categories came from the complete single table at [MyVMKs Wiki: Buyable Pins](https://myvmks.fandom.com/wiki/Buyable_Pins), accessed 30 December 2026. No third-party pin pictures or logos from the wiki are copied or hotlinked: `buyable-collection.js` contains individually hand-drawn original SVG enamel interpretations. The source's historical resale amounts are not the Virtual Kingdom economy.

Thirteen ordinary rows are open edition at 50 Park Coins. Six rows marked retired in the source (Nightmare Before Christmas, Rocketship, Snow White, Haunted Mansion, Matterhorn, Pirates of the Caribbean) return as our 200-credit Special Collection, not as claims about current scarcity or a timed retirement. The two source magic ring boxes are 200-credit decorative collectibles: they have no opening mechanic or magic effect. Hong Kong Main Street USA is a separate SKU from our existing Paris Main Street U.S.A. pin. All 21 are purchasable in exactly one themed existing shop; the catalogue migration only adds SKUs and does not reprice or remove anything. Server authority remains `vk_private.pin_catalog` and `vk_economy_action`.
