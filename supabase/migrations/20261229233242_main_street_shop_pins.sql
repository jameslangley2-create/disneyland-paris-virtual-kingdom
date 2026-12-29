-- Canonical fixed prices for the two new physical shop catalogues.
insert into vk_private.pin_catalog(id,price) values ('disney-co-toy-pin',85),('candy-palace-pin',80) on conflict (id) do nothing;
