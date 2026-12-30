-- Founding Collection, alpha-period limited release. Existing row-locked economy enforces price and one purchase per account.
insert into vk_private.pin_catalog(id,price) values ('alpha-tester-pin',2000) on conflict(id) do nothing;
