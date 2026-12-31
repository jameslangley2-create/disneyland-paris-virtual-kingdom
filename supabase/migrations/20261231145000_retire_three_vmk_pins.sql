-- Permanently withdraw three decorative VMK SKUs without deleting the catalogue,
-- prior ownership, equipment settings, wallet or historical treasure openings.
begin;
update vk_private.pin_catalog set sale_ends_at='-infinity'::timestamptz
 where id in ('vmk-blank-pin','vmk-ring-box-blue-pin','vmk-ring-box-red-pin');
create or replace function vk_private.pirates_pin_pool(p vk_private.profiles) returns text[]
language sql stable set search_path=pg_catalog as $$
 select coalesce(array_agg(c.id order by c.id),'{}'::text[]) from vk_private.pin_catalog c
 where c.price=50 and (c.sale_ends_at is null or c.sale_ends_at>statement_timestamp()) and c.id in (
  'vmk-aladdin-pin','vmk-alice-wonderland-pin','vmk-autopia-pin','vmk-cinderella-pin','vmk-disney-mgm-studio-pin','vmk-animal-kingdom-pin','vmk-california-adventure-pin','vmk-dumbo-pin','vmk-epcot-pin','vmk-fantasyland-castle-pin','vmk-hong-kong-fantasyland-pin','vmk-hong-kong-main-street-pin','main-street-usa-pin','disney-co-toy-pin','candy-palace-pin','caseys-hotdog-pin','storybook-store-pin','castle-pin','cafe-pin','gifts-pin','bakery-pin')
 and not(c.id=any(p.pins)) and not(c.id=any(p.owned_items))
$$;
revoke all on function vk_private.pirates_pin_pool(vk_private.profiles) from public,anon,authenticated;
commit;
