-- Fixed in-game catalogue price, not client-supplied; no grants or schema changes.
insert into vk_private.pin_catalog (id,price)
values ('storybook-store-pin',100)
on conflict (id) do nothing;
