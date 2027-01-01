-- Mickey Knight (Medieval Magic Collection), separately sold at Sir Mickey's.
-- Additive one-SKU purchase; no quantity cutoff, treasure entry or prior
-- ownership/price changes. Match the client registry's tradeable flag.
begin;
insert into vk_private.pin_catalog(id,price,sale_ends_at)
values ('medieval-magic-mickey-knight-pin',200,null)
on conflict(id) do nothing;
create or replace function vk_private.tradeable_pin(pin text) returns boolean
language sql immutable strict set search_path=pg_catalog as $$
 select pin in (
  'alpha-tester-pin','anniversary-25-chip-and-dale-pin','anniversary-25-donald-duck-pin',
  'anniversary-25-goofy-pin','anniversary-25-mickey-mouse-pin','anniversary-25-minnie-mouse-pin',
  'anniversary-25-stitch-pin','arcade-pin','bakery-pin',
  'cafe-pin','candy-palace-pin','caseys-hotdog-pin',
  'castle-holiday-pin','castle-pin','disney-co-toy-pin',
  'disneyland-hotel-pin','esmeralda-pin','fireworks-pin',
  'gifts-pin','halloween-pin','main-street-usa-pin',
  'mouse-icon-pin','storybook-store-pin','vmk-aladdin-pin',
  'vmk-alice-wonderland-pin','vmk-animal-kingdom-pin','vmk-autopia-pin',
  'vmk-california-adventure-pin','vmk-cinderella-pin','vmk-disney-mgm-studio-pin',
  'vmk-dumbo-pin','vmk-epcot-pin','vmk-fantasyland-castle-pin',
  'vmk-haunted-mansion-pin','vmk-hong-kong-fantasyland-pin','vmk-hong-kong-main-street-pin',
  'vmk-matterhorn-pin','vmk-nightmare-before-christmas-pin','vmk-pirates-caribbean-pin',
  'vmk-rocketship-pin','vmk-snow-white-pin','winter-pin',
  'hm-2019-barn-dance-pin','hm-2019-plane-crazy-pin','hm-2019-skeleton-dance-pin',
  'hm-2019-steamboat-willie-chaser-pin','hm-2019-two-gun-mickey-pin',
  'medieval-magic-mickey-knight-pin'
 )
$$;

revoke all on function vk_private.tradeable_pin(text) from public,anon,authenticated;
commit;
