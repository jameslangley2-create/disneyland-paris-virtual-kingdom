-- Original VMK-inspired catalogue, authoritative game prices.
-- Additive only; all existing prices and ownership remain unchanged.
insert into vk_private.pin_catalog(id,price) values
 ('vmk-aladdin-pin',50),
 ('vmk-alice-wonderland-pin',50),
 ('vmk-autopia-pin',50),
 ('vmk-blank-pin',50),
 ('vmk-cinderella-pin',50),
 ('vmk-disney-mgm-studio-pin',50),
 ('vmk-animal-kingdom-pin',50),
 ('vmk-california-adventure-pin',50),
 ('vmk-dumbo-pin',50),
 ('vmk-epcot-pin',50),
 ('vmk-fantasyland-castle-pin',50),
 ('vmk-hong-kong-fantasyland-pin',50),
 ('vmk-hong-kong-main-street-pin',50),
 ('vmk-nightmare-before-christmas-pin',200),
 ('vmk-rocketship-pin',200),
 ('vmk-snow-white-pin',200),
 ('vmk-haunted-mansion-pin',200),
 ('vmk-matterhorn-pin',200),
 ('vmk-pirates-caribbean-pin',200),
 ('vmk-ring-box-blue-pin',200),
 ('vmk-ring-box-red-pin',200)
on conflict(id) do nothing;
