# Alpha Tester · Founding Collection
Artwork approved by James on 30 December 2026. The original hard-enamel design is stored as a transparent, lossless WebP for all catalogue and inventory views.

The pin costs **2,000 earned Park Coins** at the Esplanade Pin Shop, one per account. Account purchases are debited using the existing row-locked server economy; guest purchases are local and never imported into accounts.

## Retirement
This is a limited **release period**, not a fixed edition count. The end of alpha is a project milestone rather than an arbitrary calendar date. When alpha ends, first withdraw the server purchase SKU:
```sql
delete from vk_private.pin_catalog where id='alpha-tester-pin';
```
Then set `ALPHA_TESTER_ON_SALE=false` in `alpha-tester.js`, remove the sale announcement, update cache versions, and redeploy. Do not remove the pin metadata, artwork, or any player's ownership. The server's catalogue check prevents stale clients from buying after retirement.
